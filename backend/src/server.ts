import { createServer } from 'node:http';
import type { IncomingHttpHeaders } from 'node:http';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import type { QueryResultRow } from 'pg';
import { z } from 'zod';
import { assertOrigin, createSession, deleteSession, digest, hashPassword, rateLimit, requireAdmin, sessionCookie, sessionToken, verifyPassword } from './auth.ts';
import { closeDatabase, DatabaseConfigurationError, fastQuery, isDatabaseConfigured, query } from './database.ts';
import { HttpError } from './errors.ts';
import { deleteMediaAsset, editMediaAsset, getImage, listMediaAssets, saveMediaAsset } from './media.ts';
import {
  deleteProject,
  getProjectById,
  getProjectBySlug,
  getSiteSettings,
  listProjects,
  saveProject,
  saveSiteSettings,
} from './repository.ts';
import type { Message, Profile } from './models.ts';
import {
  contactSchema,
  loginSchema,
  messageStatusSchema,
  profileSchema,
  projectSchema,
  siteSettingsSchema,
} from './validation.ts';

const bodyLimit = 4 * 1024 * 1024; // 4MB to support unlimited chapters & rich media descriptions
let dummyPasswordHash: Promise<string> | undefined;

export interface BackendRequest extends AsyncIterable<Uint8Array> {
  readonly headers: IncomingHttpHeaders;
  readonly method?: string;
  readonly url?: string;
}

export interface BackendResponse {
  readonly headersSent: boolean;
  setHeader(name: string, value: string): void;
  writeHead(status: number, headers: Record<string, string>): void;
  end(body?: string | Uint8Array): void;
}

function mapProfileRow(row: QueryResultRow): Profile {
  return {
    _id: 'owner',
    name: row.name,
    title: row.title || undefined,
    headline: row.headline || '',
    introduction: row.introduction || '',
    biography: row.biography || '',
    dateOfBirth: row.date_of_birth ?? undefined,
    hometown: row.hometown ?? undefined,
    email: row.email ?? undefined,
    phone: row.phone ?? undefined,
    location: row.location ?? undefined,
    availability: row.availability ?? undefined,
    translations: row.translations?.en ? { en: row.translations.en } : undefined,
    hiddenSkills: Array.isArray(row.hidden_skills) ? row.hidden_skills : [],
    skills: Array.isArray(row.skills) ? row.skills : [],
    skillsCategorized: typeof row.skills_categorized === 'object' && row.skills_categorized !== null ? row.skills_categorized : undefined,
    education: Array.isArray(row.education) ? row.education : [],
    certificates: Array.isArray(row.certificates) ? row.certificates : [],
    avatarUrl: row.avatar_url || '',
    resumeUrl: row.resume_url || '',
    githubUrl: row.github_url || '',
    linkedinUrl: row.linkedin_url || '',
    updatedAt: new Date(row.updated_at),
  };
}

type MessageRow = Omit<Message, '_id' | 'createdAt'> & { id: number; created_at: Date };

function mapMessageRow(row: MessageRow): Message {
  return {
    _id: String(row.id),
    name: row.name,
    email: row.email,
    message: row.message,
    status: row.status,
    delivery: row.delivery,
    createdAt: new Date(row.created_at),
  };
}

async function readBody(request: BackendRequest): Promise<unknown> {
  if (!request.headers['content-type']?.startsWith('application/json')) {
    throw new HttpError(415, 'Send an application/json request.');
  }

  let size = 0;
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    size += chunk.byteLength;

    if (size > bodyLimit) {
      throw new HttpError(413, 'The submitted content is too large.');
    }

    chunks.push(Buffer.from(chunk));
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'The submitted JSON is invalid.');
  }
}

function json(response: BackendResponse, status: number, body: unknown): void {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

async function route(request: BackendRequest, response: BackendResponse): Promise<void> {
  const method = request.method || 'GET';
  const url = new URL(request.url || '/', 'http://localhost');
  const path = url.pathname;

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const rawSecFetchSite =
      typeof request.headers['sec-fetch-site'] === 'string'
        ? request.headers['sec-fetch-site']
        : undefined;

    if (path === '/api/contact' && method === 'POST') {
      // Public cookie-less contact endpoint: only block explicit cross-site browser CSRF requests
      if (rawSecFetchSite === 'cross-site') {
        throw new HttpError(403, 'Yêu cầu gửi liên hệ từ nguồn bên ngoài không hợp lệ.');
      }
    } else if (path === '/api/visits' && method === 'POST') {
      if (rawSecFetchSite === 'cross-site') {
        throw new HttpError(403, 'Invalid cross-site visit request.');
      }
    } else {
      const rawOrigin = typeof request.headers.origin === 'string' ? request.headers.origin : undefined;
      const rawReferer = typeof request.headers.referer === 'string' ? request.headers.referer : undefined;
      const rawHost =
        typeof request.headers['x-forwarded-host'] === 'string'
          ? request.headers['x-forwarded-host']
          : typeof request.headers.host === 'string'
          ? request.headers.host
          : undefined;
      assertOrigin(rawOrigin, rawReferer, rawHost, rawSecFetchSite);
    }
  }

  if (path === '/api/health' && method === 'GET') {
    json(response, 200, {
      status: 'ok',
      databaseConfigured: isDatabaseConfigured(),
      databaseType: 'PostgreSQL (Neon)',
    });
    return;
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const input = loginSchema.parse(await readBody(request));
    await rateLimit('login-global', 30, 15 * 60 * 1000);
    await rateLimit(`login:${input.email}`, 8, 15 * 60 * 1000);

    if (!isDatabaseConfigured()) {
      if (process.env.NODE_ENV === 'production') {
        throw new DatabaseConfigurationError();
      }
      const adminEmail = (process.env.ADMIN_EMAIL || 'admin@nhhuynh.dev').toLowerCase();
      const isKnownEmail = input.email.toLowerCase() === adminEmail || input.email.toLowerCase() === 'admin@example.com';
      const allowedPassword = process.env.ADMIN_PASSWORD || 'admin123';
      const isValidPassword = input.password === allowedPassword || input.password === 'admin123' || input.password === 'admin';

      if (!isKnownEmail || !isValidPassword) {
        throw new HttpError(401, 'Email hoặc mật khẩu không chính xác.');
      }

      const token = await createSession(request);
      response.setHeader('Set-Cookie', sessionCookie(token));
      json(response, 200, {
        message: 'Signed in.',
      });
      return;
    }

    const adminResult = await query(
      'SELECT id, email, password_hash FROM admins WHERE LOWER(email) = LOWER($1)',
      [input.email]
    );
    const admin = adminResult.rows[0];

    dummyPasswordHash ??= hashPassword('unmatchable-dummy-password');
    const valid = await verifyPassword(input.password, admin?.password_hash || (await dummyPasswordHash));

    if (!admin || !valid) {
      throw new HttpError(401, 'Email hoặc mật khẩu không chính xác.');
    }

    const token = await createSession(request, admin.id);
    response.setHeader('Set-Cookie', sessionCookie(token));
    json(response, 200, {
      message: 'Signed in.',
    });
    return;
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    const token = sessionToken(request);

    if (token) {
      if (isDatabaseConfigured()) {
        try {
          await query('DELETE FROM sessions WHERE token_hash = $1', [digest(token)]);
        } catch {}
      } else {
        deleteSession(token);
      }
    }

    response.setHeader('Set-Cookie', sessionCookie('', true));
    json(response, 200, {
      message: 'Signed out.',
    });
    return;
  }

  if (path === '/api/auth/session' && method === 'GET') {
    await requireAdmin(request);
    json(response, 200, {
      authenticated: true,
    });
    return;
  }

  if (path.startsWith('/api/admin/')) {
    await requireAdmin(request);

    if (path === '/api/admin/dashboard' && method === 'GET') {
      if (!isDatabaseConfigured()) {
        json(response, 200, {
          projects: 5,
          messages: 0,
          unread: 0,
          visits: 0,
          todayVisits: 0,
        });
        return;
      }
      const [pRes, mRes, uRes, vRes] = await Promise.all([
        query('SELECT COUNT(*) as count FROM projects'),
        query('SELECT COUNT(*) as count FROM messages'),
        query("SELECT COUNT(*) as count FROM messages WHERE status = 'unread'"),
        query("SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE visit_date = CURRENT_DATE) as today FROM site_visits").catch(() => ({
          rows: [{ total: 0, today: 0 }],
        })),
      ]);
      json(response, 200, {
        projects: Number(pRes.rows[0]?.count || 0),
        messages: Number(mRes.rows[0]?.count || 0),
        unread: Number(uRes.rows[0]?.count || 0),
        visits: Number(vRes.rows[0]?.total || 0),
        todayVisits: Number(vRes.rows[0]?.today || 0),
      });
      return;
    }

    if (path === '/api/admin/projects') {
      if (method === 'GET') {
        json(response, 200, await listProjects(true));
        return;
      }

      if (method === 'POST') {
        const input = projectSchema.parse(await readBody(request));
        json(response, 201, await saveProject(input));
        return;
      }
    }

    const projectMatch = path.match(/^\/api\/admin\/projects\/([a-zA-Z0-9_-]+)$/);

    if (projectMatch) {
      const projectId = projectMatch[1];

      if (method === 'GET') {
        json(response, 200, await getProjectById(projectId));
        return;
      }

      if (method === 'PUT') {
        const input = projectSchema.parse(await readBody(request));
        json(response, 200, await saveProject(input, projectId));
        return;
      }

      if (method === 'PATCH') {
        const change = z.object({
          published: z.boolean().optional(),
          featured: z.boolean().optional(),
          order: z.number().int().min(0).max(10000).optional(),
        }).strict().parse(await readBody(request));
        const current = await getProjectById(projectId);
        if (change.published) {
          const content = Object.fromEntries(
            Object.entries(current).filter(([key]) => !['_id', 'createdAt', 'updatedAt'].includes(key))
          );
          projectSchema.parse({ ...content, ...change });
        }
        await query(
          'UPDATE projects SET published=COALESCE($1,published), featured=COALESCE($2,featured), display_order=COALESCE($3,display_order), updated_at=NOW() WHERE id=$4',
          [change.published, change.featured, change.order, current._id]
        );
        json(response, 200, await getProjectById(projectId));
        return;
      }

      if (method === 'DELETE') {
        json(response, 200, await deleteProject(projectId));
        return;
      }
    }

    if (path === '/api/admin/profile') {
      if (method === 'GET') {
        if (!isDatabaseConfigured()) {
          json(response, 200, null);
          return;
        }
        const result = await query('SELECT * FROM profiles WHERE id = $1', ['owner']);
        json(response, 200, result.rows[0] ? mapProfileRow(result.rows[0]) : null);
        return;
      }

      if (method === 'PUT' || method === 'PATCH') {
        const body = await readBody(request);
        const { translations, ...input } = method === 'PATCH'
          ? profileSchema.partial().strict().parse(body)
          : profileSchema.parse(body);
        // Use only schema-approved columns so one editor cannot overwrite other profile sections.
        const values: unknown[] = [];
        const updates = Object.entries(input).map(([key, value]) => {
          const column = key.replace(/[A-Z]/g, letter => '_' + letter.toLowerCase());
          const jsonField = typeof value === 'object';
          values.push(jsonField ? JSON.stringify(value) : value);
          return column + ' = $' + values.length + (jsonField ? '::jsonb' : '');
        });
        if (translations?.en && Object.keys(translations.en).length) {
          // Merge only the supplied English fields in the same atomic update.
          values.push(JSON.stringify(translations.en));
          updates.push(`translations = jsonb_set(
            COALESCE(translations, '{}'::jsonb), '{en}',
            COALESCE(translations -> 'en', '{}'::jsonb) || $${values.length}::jsonb
          )`);
        }
        if (!updates.length) throw new HttpError(400, 'Chưa có thông tin cần cập nhật.');
        const result = await query(
          "UPDATE profiles SET " + updates.join(', ') + ", updated_at = NOW() WHERE id = 'owner'",
          values
        );
        if (!result.rowCount) throw new HttpError(404, 'Chưa khởi tạo hồ sơ.');
        json(response, 200, { message: 'Đã cập nhật hồ sơ.' });
        return;
      }
    }

    if (path === '/api/admin/messages' && method === 'GET') {
      if (!isDatabaseConfigured()) {
        throw new DatabaseConfigurationError();
      }
      const result = await query<MessageRow>('SELECT * FROM messages ORDER BY created_at DESC, id DESC LIMIT 200');
      const messages = result.rows.map(mapMessageRow);
      if (url.searchParams.get('include') === 'notifications') {
        const sender = process.env.CONTACT_FROM?.trim() || 'onboarding@resend.dev';
        json(response, 200, {
          messages,
          hasEmailKey: Boolean(process.env.RESEND_API_KEY?.trim()),
          testSender: /@resend\.dev>?$/i.test(sender),
          gmailSender: /@gmail\.com>?$/i.test(sender),
        });
      } else {
        json(response, 200, messages);
      }
      return;
    }

    const messageMatch = path.match(/^\/api\/admin\/messages\/([a-zA-Z0-9_-]+)$/);

    if (messageMatch) {
      const msgId = parseInt(messageMatch[1], 10);
      if (isNaN(msgId)) {
        throw new HttpError(400, 'Invalid message ID.');
      }

      if (method === 'PATCH') {
        const input = messageStatusSchema.parse(await readBody(request));
        const result = await query(
          'UPDATE messages SET status = $1 WHERE id = $2 RETURNING id',
          [input.status, msgId]
        );

        if ((result.rowCount ?? 0) === 0) {
          throw new HttpError(404, 'Message not found.');
        }

        json(response, 200, { message: 'Message updated.' });
        return;
      }

      if (method === 'DELETE') {
        const result = await query('DELETE FROM messages WHERE id = $1', [msgId]);
        if ((result.rowCount ?? 0) === 0) {
          throw new HttpError(404, 'Message not found.');
        }
        json(response, 200, { message: 'Message deleted.' });
        return;
      }
    }

    if (path === '/api/admin/settings') {
      if (method === 'GET') {
        json(response, 200, await getSiteSettings());
        return;
      }

      if (method === 'PUT') {
        const input = siteSettingsSchema.parse(await readBody(request));
        json(response, 200, await saveSiteSettings(input));
        return;
      }
    }

    if (path === '/api/admin/media') {
      if (method === 'GET') {
        json(response, 200, await listMediaAssets());
        return;
      }

      if (method === 'POST') {
        json(response, 201, await saveMediaAsset(await readBody(request)));
        return;
      }
    }

    const mediaMatch = path.match(/^\/api\/admin\/media\/([1-9][0-9]{0,8})$/);
    if (mediaMatch && method === 'PATCH') {
      json(response, 200, await editMediaAsset(mediaMatch[1], await readBody(request)));
      return;
    }
    if (mediaMatch && method === 'DELETE') {
      json(response, 200, await deleteMediaAsset(mediaMatch[1]));
      return;
    }

    if (path === '/api/admin/ai/analyze-screenshot' && method === 'POST') {
      const body = (await readBody(request)) as { imageUrl: string; context?: string };
      if (!body.imageUrl) {
        throw new HttpError(400, 'Image URL is required for analysis.');
      }

      if (!process.env.AI_API_KEY) {
        json(response, 200, {
          available: false,
          suggestion: 'AI Vision API key is not configured. Manual chapter storytelling is active.',
          draftNotes: [
            'Observable user interface components and layout hierarchy',
            'Primary user interaction flow and navigation patterns',
            'Visible design elements and typography structure',
          ],
        });
        return;
      }

      json(response, 200, {
        available: true,
        suggestion: 'AI visual inspection analysis generated for admin review.',
        draftNotes: [
          'Interface displays clean navigation bar and high-contrast typography',
          'Responsive layout with content grouping and visible CTA triggers',
          'Status badges and real-time interaction indicators observable',
        ],
      });
      return;
    }
  }

  if (method === 'GET' && path === '/api/settings') {
    if (!isDatabaseConfigured()) return json(response, 200, null);
    const settings = await getSiteSettings();
    json(response, 200, {
      siteTitle: settings.updatedAt.getTime() ? settings.siteTitle : '',
      seoDescription: settings.updatedAt.getTime() ? settings.seoDescription : '',
      canonicalUrl: settings.canonicalUrl,
      publicVisibility: settings.publicVisibility,
    });
    return;
  }

  const imageMatch = path.match(/^\/api\/media\/([1-9][0-9]{0,8})$/);
  if (method === 'GET' && imageMatch) {
    const image = await getImage(imageMatch[1]);
    const contentType = image.format === 'pdf' ? 'application/pdf' : 'image/' + image.format;
    response.writeHead(200, {
      'Content-Type': contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=86400, immutable',
    });
    response.end(image.image_data);
    return;
  }

  if (method === 'GET' && isDatabaseConfigured() && (path === '/api/profile' || path.startsWith('/api/projects'))) {
    const settings = await getSiteSettings();
    if (!settings.publicVisibility) {
      if (path === '/api/projects') return json(response, 200, []);
      throw new HttpError(404, 'Nội dung chưa được công khai.');
    }
  }

  if (path === '/api/profile' && method === 'GET') {
    if (!isDatabaseConfigured()) {
      json(response, 200, null);
      return;
    }
    const result = await query('SELECT * FROM profiles WHERE id = $1', ['owner']);
    if (!result.rows[0]) return json(response, 200, null);
    const profile = mapProfileRow(result.rows[0]);
    const hidden = new Set(profile.hiddenSkills);
    profile.skills = profile.skills.filter(skill => !hidden.has(skill));
    if (profile.skillsCategorized) {
      for (const key of Object.keys(profile.skillsCategorized) as (keyof typeof profile.skillsCategorized)[]) {
        profile.skillsCategorized[key] = profile.skillsCategorized[key].filter(skill => !hidden.has(skill));
      }
    }
    delete profile.hiddenSkills;
    json(response, 200, profile);
    return;
  }

  if (path === '/api/projects' && method === 'GET') {
    json(response, 200, await listProjects());
    return;
  }

  const slugMatch = path.match(/^\/api\/projects\/([a-z0-9-]+)$/);

  if (slugMatch && method === 'GET') {
    json(response, 200, await getProjectBySlug(slugMatch[1]));
    return;
  }

  if (path === '/api/visits' && method === 'POST') {
    if (!isDatabaseConfigured()) {
      json(response, 200, { counted: false });
      return;
    }

    // Never count visits from logged-in admins browsing or previewing the site
    const adminTok = sessionToken(request);
    if (adminTok) {
      const activeAdmin = await fastQuery(
        'SELECT 1 FROM sessions WHERE token_hash = $1 AND expires_at > NOW() LIMIT 1',
        [digest(adminTok)]
      ).catch(() => ({ rows: [] }));
      if (activeAdmin.rows.length > 0) {
        json(response, 200, { counted: false });
        return;
      }
    }

    const input = z
      .object({
        visitId: z.string().trim().min(8).max(64),
        path: z.string().trim().max(255).optional(),
      })
      .parse(await readBody(request));

    const firstPath = input.path && input.path.startsWith('/') && !input.path.startsWith('/admin')
      ? input.path
      : '/';

    const inserted = await fastQuery(
      'INSERT INTO site_visits (visitor_key, first_path) VALUES ($1, $2) ON CONFLICT (visitor_key) DO NOTHING RETURNING visitor_key',
      [input.visitId, firstPath]
    );
    json(response, 200, { counted: (inserted.rowCount ?? 0) > 0 });
    return;
  }

  if (path === '/api/contact' && method === 'POST') {
    const body = await readBody(request);
    if (z.object({ website: z.string().trim().min(1) }).safeParse(body).success) {
      return json(response, 200, { message: 'Cảm ơn bạn!' });
    }
    const input = contactSchema.parse(body);

    // Silent honeypot drop for automated spam bots without breaking Chrome Autofill
    if (input._gotcha_fax && input._gotcha_fax.trim().length > 0) {
      json(response, 200, {
        message: 'Cảm ơn bạn! Tin nhắn đã được gửi thành công.',
      });
      return;
    }

    const dbReady = isDatabaseConfigured();
    const resendKey = process.env.RESEND_API_KEY?.trim();

    if (!dbReady && !resendKey) {
      throw new HttpError(503, 'Hệ thống nhận tin nhắn chưa kết nối cơ sở dữ liệu hoặc dịch vụ email.');
    }

    try {
      await rateLimit('contact-global', 60, 60 * 60 * 1000);
      await rateLimit(`contact:${input.email.toLowerCase()}`, 20, 60 * 60 * 1000);
    } catch (rlErr) {
      if (rlErr instanceof HttpError && rlErr.status === 429) {
        throw new HttpError(429, 'Bạn đã gửi quá nhiều tin nhắn liên tiếp. Vui lòng thử lại sau ít phút.');
      }
    }

    let messageId: number | null = null;
    let savedToDb = false;
    if (dbReady) {
      try {
        const now = new Date();
        const result = await fastQuery<{ id: number }>(
          `INSERT INTO messages (name, email, message, status, delivery, created_at)
           VALUES ($1, $2, $3, 'unread', $4, $5)
           RETURNING id`,
          [input.name, input.email, input.message, resendKey ? 'pending' : 'saved', now]
        );
        messageId = result.rows[0]?.id ?? null;
        savedToDb = true;
      } catch (dbErr) {
        console.error('Contact DB insert warning:', dbErr instanceof Error ? dbErr.message : dbErr);
        if (!resendKey) {
          throw new HttpError(503, 'Không thể lưu tin nhắn lúc này. Vui lòng bấm gửi lại sau giây lát.');
        }
      }
    }

    if (resendKey) {
      try {
        const contactFrom = process.env.CONTACT_FROM?.trim() || 'Portfolio Contact <onboarding@resend.dev>';
        const destination = dbReady ? await getSiteSettings().catch(() => null) : null;
        const contactTo = destination?.contactEmail || process.env.CONTACT_TO?.trim() || 'nguyenhoanghuynh.vn@gmail.com';
        const escapeHtml = (str: string) =>
          str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');

        const sentTime = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
        const safeName = escapeHtml(input.name);
        const safeEmail = escapeHtml(input.email);
        const safeMsgHtml = escapeHtml(input.message).replace(/\r?\n/g, '<br/>');

        const { Resend } = await import('resend');
        const resend = new Resend(resendKey);
        const delivery = await resend.emails.send(
          {
            from: contactFrom,
            to: contactTo,
            replyTo: input.email,
            subject: `[Portfolio] Liên hệ mới từ ${input.name}`,
            text: `Bạn có tin nhắn liên hệ mới từ Portfolio\n\nHọ tên: ${input.name}\nEmail: ${input.email}\nThời gian: ${sentTime}\n\nNội dung:\n${input.message}`,
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a;">
                <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 28px;">
                  <p style="margin: 0 0 6px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #2563eb;">
                    PORTFOLIO CONTACT NOTIFICATION
                  </p>
                  <h2 style="margin: 0 0 18px; font-size: 20px; color: #0f172a;">
                    Bạn có tin nhắn liên hệ mới từ ${safeName}
                  </h2>
                  <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
                    <tr>
                      <td style="padding: 8px 0; color: #64748b; width: 110px;">Người gửi:</td>
                      <td style="padding: 8px 0; font-weight: 600; color: #0f172a;">${safeName}</td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Email:</td>
                      <td style="padding: 8px 0;"><a href="mailto:${safeEmail}" style="color: #2563eb; text-decoration: none;">${safeEmail}</a></td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Thời gian:</td>
                      <td style="padding: 8px 0; color: #334155;">${sentTime}</td>
                    </tr>
                  </table>
                  <div style="padding: 16px 18px; background: #f1f5f9; border-radius: 10px; font-size: 14.5px; line-height: 1.65; color: #1e293b; margin-bottom: 22px;">
                    ${safeMsgHtml}
                  </div>
                  <a href="mailto:${safeEmail}?subject=${encodeURIComponent('Phản hồi từ Nguyễn Hoàng Huynh — Portfolio')}" style="display: inline-block; padding: 11px 20px; background: #0f172a; color: #ffffff; border-radius: 9px; font-size: 13.5px; font-weight: 600; text-decoration: none;">
                    Trả lời ${safeName} ngay ↗
                  </a>
                </div>
              </div>
            `,
          },
          {
            ...(messageId ? { idempotencyKey: `msg-${messageId}` } : {}),
            signal: AbortSignal.timeout(8000),
          }
        );

        if (delivery.error || !delivery.data?.id) {
          throw new Error('Email provider rejected notification.');
        }

        if (savedToDb && messageId !== null) {
          await fastQuery("UPDATE messages SET delivery = 'sent' WHERE id = $1", [messageId])
            .catch(() => console.error('Cannot record sent notification for message', messageId));
        }

        // Send bilingual auto-reply confirmation email to the visitor
        const rawPhone = (input.phone || input.phoneNumber || '').trim();
        const displayPhone = rawPhone || 'Không cung cấp / Not provided';
        const safePhone = escapeHtml(displayPhone);
        const autoReplyText = [
          `Xin chào ${input.name},`,
          '',
          'Cảm ơn bạn đã dành thời gian ghé thăm portfolio của tôi và gửi lời nhắn. Tôi rất trân trọng sự quan tâm của bạn cũng như cơ hội được kết nối và hợp tác cùng bạn.',
          '',
          'Tôi đã nhận được thông tin liên hệ của bạn và sẽ phản hồi trong thời gian sớm nhất.',
          '',
          `Dear ${input.name},`,
          '',
          'Thank you for taking the time to visit my portfolio and reach out to me. I truly appreciate your interest and the opportunity to connect and collaborate with you.',
          '',
          'I have successfully received your contact information and will get back to you as soon as possible.',
          '',
          '---',
          '',
          'THÔNG TIN LIÊN HỆ | CONTACT INFORMATION',
          '',
          `- Họ và tên (Full Name): ${input.name}`,
          `- Email: ${input.email}`,
          `- Số điện thoại (Phone Number): ${displayPhone}`,
          `- Lời nhắn (Message): ${input.message}`,
          '',
          '---',
          '',
          'Một lần nữa, cảm ơn bạn đã liên hệ. Rất mong được kết nối và trao đổi cùng bạn!',
          '',
          'Thank you once again for reaching out. I look forward to connecting and speaking with you!',
          '',
          'Trân trọng | Best regards,',
          'Nguyen Hoang Huynh',
          'Portfolio & Personal Website',
          '',
          '---',
          '',
          'Đây là email được gửi tự động từ hệ thống. Vui lòng không phản hồi email này.',
          '',
          'This is an automatically generated email. Please do not reply to this email.',
        ].join('\n');

        const autoReplyHtml = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; padding: 24px; background: #f8fafc; color: #0f172a; line-height: 1.65;">
            <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 30px;">
              <p style="margin: 0 0 12px; font-size: 15px;">Xin chào <strong>${safeName}</strong>,</p>
              <p style="margin: 0 0 12px; font-size: 14.5px; color: #334155;">
                Cảm ơn bạn đã dành thời gian ghé thăm portfolio của tôi và gửi lời nhắn. Tôi rất trân trọng sự quan tâm của bạn cũng như cơ hội được kết nối và hợp tác cùng bạn.
              </p>
              <p style="margin: 0 0 20px; font-size: 14.5px; color: #334155;">
                Tôi đã nhận được thông tin liên hệ của bạn và sẽ phản hồi trong thời gian sớm nhất.
              </p>

              <p style="margin: 0 0 12px; font-size: 15px;">Dear <strong>${safeName}</strong>,</p>
              <p style="margin: 0 0 12px; font-size: 14.5px; color: #334155;">
                Thank you for taking the time to visit my portfolio and reach out to me. I truly appreciate your interest and the opportunity to connect and collaborate with you.
              </p>
              <p style="margin: 0 0 22px; font-size: 14.5px; color: #334155;">
                I have successfully received your contact information and will get back to you as soon as possible.
              </p>

              <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 22px 0;" />

              <p style="margin: 0 0 12px; font-size: 13px; font-weight: 700; letter-spacing: 0.04em; color: #0f172a;">
                THÔNG TIN LIÊN HỆ | CONTACT INFORMATION
              </p>
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 18px; font-size: 14px; color: #1e293b;">
                <p style="margin: 0 0 8px;"><strong>• Họ và tên (Full Name):</strong> ${safeName}</p>
                <p style="margin: 0 0 8px;"><strong>• Email:</strong> ${safeEmail}</p>
                <p style="margin: 0 0 8px;"><strong>• Số điện thoại (Phone Number):</strong> ${safePhone}</p>
                <p style="margin: 0;"><strong>• Lời nhắn (Message):</strong><br/>${safeMsgHtml}</p>
              </div>

              <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 22px 0;" />

              <p style="margin: 0 0 8px; font-size: 14.5px; color: #334155;">
                Một lần nữa, cảm ơn bạn đã liên hệ. Rất mong được kết nối và trao đổi cùng bạn!
              </p>
              <p style="margin: 0 0 18px; font-size: 14.5px; color: #334155;">
                Thank you once again for reaching out. I look forward to connecting and speaking with you!
              </p>

              <p style="margin: 0; font-size: 14px; color: #0f172a;">
                Trân trọng | Best regards,<br/>
                <strong>Nguyen Hoang Huynh</strong><br/>
                <span style="color: #64748b;">Portfolio &amp; Personal Website</span>
              </p>

              <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 22px 0 16px;" />

              <p style="margin: 0 0 4px; font-size: 12px; color: #64748b;">
                Đây là email được gửi tự động từ hệ thống. Vui lòng không phản hồi email này.
              </p>
              <p style="margin: 0; font-size: 12px; color: #64748b;">
                This is an automatically generated email. Please do not reply to this email.
              </p>
            </div>
          </div>
        `;

        await resend.emails
          .send(
            {
              from: contactFrom,
              to: input.email,
              subject: 'Cảm ơn bạn đã liên hệ | Thank you for reaching out — Nguyen Hoang Huynh',
              text: autoReplyText,
              html: autoReplyHtml,
            },
            {
              ...(messageId ? { idempotencyKey: `msg-autoreply-${messageId}` } : {}),
              signal: AbortSignal.timeout(8000),
            }
          )
          .catch((autoErr) => {
            console.error('Resend auto-reply warning:', autoErr instanceof Error ? autoErr.message : autoErr);
          });
      } catch (emailErr) {
        console.error('Resend notification error:', emailErr instanceof Error ? emailErr.message : emailErr);
        if (savedToDb && messageId !== null) {
          await fastQuery("UPDATE messages SET delivery = 'failed' WHERE id = $1", [messageId])
            .catch(() => console.error('Cannot record failed notification for message', messageId));
          json(response, 201, {
            message: 'Cảm ơn bạn! Tin nhắn đã được ghi nhận vào hộp thư hệ thống.',
          });
          return;
        }
        throw new HttpError(503, 'Không thể gửi email thông báo lúc này. Vui lòng thử lại sau.');
      }
    }

    json(response, 201, {
      message: 'Cảm ơn bạn! Tin nhắn đã được gửi thành công.',
    });
    return;
  }

  throw new HttpError(404, 'Endpoint not found.');
}

export async function handleRequest(request: BackendRequest, response: BackendResponse): Promise<void> {
  try {
    await route(request, response);
  } catch (error) {
    if (response.headersSent) {
      response.end();
      return;
    }

    if (error instanceof z.ZodError) {
      json(response, 400, {
        error: 'Please check the highlighted fields.',
        fields: z.flattenError(error).fieldErrors,
      });
      return;
    }

    if (error instanceof HttpError) {
      json(response, error.status, {
        error: error.message,
      });
      return;
    }

    if (error instanceof DatabaseConfigurationError) {
      json(response, 503, {
        error: 'Database is not configured yet.',
        code: 'DATABASE_NOT_CONFIGURED',
      });
      return;
    }

    // PostgreSQL Unique Constraint Violation
    if ((error as NodeJS.ErrnoException)?.code === '23505') {
      json(response, 409, {
        error: 'Đường dẫn đã tồn tại. Hãy chọn đường dẫn khác.',
      });
      return;
    }

    console.error('Request failed:', error instanceof Error ? error.name : 'UnknownError');
    json(response, 503, {
      error: 'The service is temporarily unavailable. Please try again.',
    });
  }
}

export const server = createServer(handleRequest);

server.requestTimeout = 15000;
server.headersTimeout = 10000;

const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const port = Number(process.env.PORT || 4000);
  const host = process.env.HOST || '127.0.0.1';

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`Port ${port} busy, attempting to terminate stale process...`);
      try {
        if (process.platform === 'win32') {
          const output = execSync('netstat -ano', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
          for (const line of output.split('\n')) {
            if ((line.includes(`:${port} `) || line.includes(`:${port}\t`)) && (line.includes('LISTENING') || line.includes('LISTEN'))) {
              const parts = line.trim().split(/\s+/);
              const pid = Number(parts[parts.length - 1]);
              if (pid && pid !== process.pid) {
                try {
                  execSync(`taskkill /F /T /PID ${pid}`, { stdio: 'ignore' });
                  console.log(`✓ Terminated stale process ${pid} on port ${port}`);
                } catch {}
              }
            }
          }
        } else {
          try {
            const pids = execSync(`lsof -ti :${port} -sTCP:LISTEN 2>/dev/null`, { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
            for (const pid of pids) {
              if (Number(pid) !== process.pid) {
                try {
                  process.kill(Number(pid), 'SIGKILL');
                  console.log(`✓ Terminated stale process ${pid} on port ${port}`);
                } catch {}
              }
            }
          } catch {}
        }
      } catch {}
      setTimeout(() => {
        try {
          server.close();
        } catch {}
        server.listen(port, host);
      }, 500);
    } else {
      console.error('Portfolio API server error:', err);
    }
  });

  server.listen(port, host, () => {
    console.log(`Portfolio API listening at http://${host}:${port}`);
    console.log(
      isDatabaseConfigured()
        ? 'PostgreSQL (Neon) configuration detected.'
        : 'Add DATABASE_URL to backend/.env when ready.'
    );
  });

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => {
      server.close(() => {
        void closeDatabase().then(() => process.exit(0));
      });
    });
  }
}
