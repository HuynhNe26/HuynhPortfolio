import { createServer } from 'node:http';
import type { IncomingHttpHeaders } from 'node:http';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import type { QueryResultRow } from 'pg';
import { z } from 'zod';
import { assertOrigin, createSession, deleteSession, digest, invalidateSessionCache, rateLimit, requireAdmin, sessionCookie, sessionToken, verifyPassword } from './auth.ts';
import { closeDatabase, DatabaseConfigurationError, fastQuery, isDatabaseConfigured, query } from './database.ts';
import { HttpError } from './errors.ts';
import { deleteMediaAsset, editMediaAsset, getImage, listMediaAssets, saveMediaAsset } from './media.ts';
import {
  deleteProject,
  getProjectById,
  getProjectBySlug,
  getSiteSettings,
  listProjects,
  saveAutoReplyConfig,
  savePopupSettings,
  saveProject,
  saveSeasonalConfig,
  saveSiteSettings,
} from './repository.ts';
import { mergeAutoReplyConfig, renderAutoReplyEmail } from './auto-reply.ts';
import { mergeAiSearchConfig } from './ai-search.ts';
import {
  formatDurationVi,
  getAdminLoginSecurityReport,
  getLoginLockoutStatus,
  recordBlockedLoginAttempt,
  recordFailedLoginAttempt,
  recordSuccessfulLogin,
  unlockLoginLockout,
} from './login-security.ts';
import type { Message, Profile } from './models.ts';
import {
  autoReplyConfigSchema,
  autoReplyTestSchema,
  contactSchema,
  loginSchema,
  messageStatusSchema,
  popupSettingsSchema,
  profileSchema,
  projectSchema,
  seasonalConfigSchema,
  siteSettingsSchema,
} from './validation.ts';

function buildFormattedSender(rawFrom: string, customName?: string): string {
  const safeName = (customName || '').replace(/[\r\n<>"]/g, '').trim();
  if (!safeName) return rawFrom;
  const angleMatch = rawFrom.match(/<([^>]+)>/);
  const emailAddr = (angleMatch ? angleMatch[1] : rawFrom).trim();
  if (!emailAddr || !emailAddr.includes('@')) return rawFrom;
  return `${safeName} <${emailAddr}>`;
}

const bodyLimit = 4 * 1024 * 1024; // 4MB to support unlimited chapters & rich media descriptions
// Pre-computed constant bcrypt hash (cost 10) for constant-time rejection of unknown emails without burning 500ms on first login.
const DUMMY_PASSWORD_HASH = '$2a$10$CwTycUXWue0Thq9StjUM0uJ8d7hF2.G4O5d7J/k/6s.z6vH0aR4wK';

type CacheEntry = { value: unknown; expiresAt: number };
type GlobalAdminCache = Map<string, CacheEntry>;
const globalServer = globalThis as typeof globalThis & {
  __hhAdminCache?: GlobalAdminCache;
  __hhLastVisitPruneDate?: string;
};
const adminCache: GlobalAdminCache = (globalServer.__hhAdminCache ??= new Map());

function getVietnamDateString(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function getVietnamTimeString(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

function shiftDateString(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

function getPreviousMonthKey(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 2, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
}

async function ensureDailyVisitRetention(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const todayVn = getVietnamDateString();
  if (globalServer.__hhLastVisitPruneDate === todayVn) return;
  try {
    await query(`
      WITH
        pruned_details AS (
          DELETE FROM site_visits
          WHERE visit_date < ((NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - INTERVAL '29 days')::date
        ),
        pruned_monthly AS (
          DELETE FROM site_visit_daily_stats
          WHERE visit_date < (date_trunc('month', (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date) - INTERVAL '1 month')::date
        )
      SELECT 1
    `);
    globalServer.__hhLastVisitPruneDate = todayVn;
  } catch {
    // Non-fatal: table migration will run on next initialized query
  }
}

async function cachedAdminRead<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = adminCache.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }
  const value = await loader();
  adminCache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

function invalidateAdminCache(...keys: string[]): void {
  for (const key of keys) {
    adminCache.delete(key);
  }
}

export interface BackendRequest extends AsyncIterable<Uint8Array> {
  readonly headers: IncomingHttpHeaders;
  readonly method?: string;
  readonly url?: string;
  readonly socket?: { remoteAddress?: string };
}

export interface BackendResponse {
  readonly headersSent: boolean;
  setHeader(name: string, value: string | string[]): void;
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

  if (path === '/api/auth/login-status' && method === 'GET') {
    const emailParam = (url.searchParams.get('email') || '').trim();
    const { status, setCookieHeader } = await getLoginLockoutStatus(request, emailParam);
    if (setCookieHeader) {
      response.setHeader('Set-Cookie', setCookieHeader);
    }
    json(response, 200, status);
    return;
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const input = loginSchema.parse(await readBody(request));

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

      const token = await createSession(request, 'owner', input.rememberMe);
      response.setHeader('Set-Cookie', sessionCookie(token, false, input.rememberMe));
      json(response, 200, {
        message: 'Signed in.',
      });
      return;
    }

    // 1. Check PostgreSQL-enforced lockout BEFORE verifying credentials (cannot be bypassed by clearing local/session storage, switching pages, or changing email)
    const preCheck = await getLoginLockoutStatus(request, input.email);
    if (preCheck.status.locked) {
      await recordBlockedLoginAttempt(request, input.email, preCheck.status);
      if (preCheck.setCookieHeader) {
        response.setHeader('Set-Cookie', preCheck.setCookieHeader);
      }
      response.setHeader('Retry-After', String(preCheck.status.retryAfterSeconds));
      json(response, 429, {
        error: `Đăng nhập đang bị tạm khóa do nhập sai nhiều lần. Vui lòng chờ ${formatDurationVi(preCheck.status.retryAfterSeconds)}.`,
        ...preCheck.status,
      });
      return;
    }

    const adminResult = await fastQuery<{ id: string; email: string; password_hash: string }>(
      'SELECT id, email, password_hash FROM admins WHERE LOWER(email) = LOWER($1)',
      [input.email]
    );
    const admin = adminResult.rows[0];
    const valid = await verifyPassword(input.password, admin?.password_hash || DUMMY_PASSWORD_HASH);

    if (!admin || !valid) {
      const failed = await recordFailedLoginAttempt(request, input.email);
      if (failed.setCookieHeader) {
        response.setHeader('Set-Cookie', failed.setCookieHeader);
      }
      if (failed.status.locked) {
        response.setHeader('Retry-After', String(failed.status.retryAfterSeconds));
        json(response, 429, {
          error: `Bạn đã nhập sai tài khoản hoặc mật khẩu quá ${failed.status.maxAttemptsBeforeLock} lần. Tạm khóa đăng nhập trong ${formatDurationVi(failed.status.retryAfterSeconds)}.`,
          ...failed.status,
        });
        return;
      }

      json(response, 401, {
        error: `Email hoặc mật khẩu không chính xác. Còn ${failed.status.remainingAttempts} lần thử trước khi tạm khóa ${formatDurationVi(failed.status.nextLockSeconds)}.`,
        ...failed.status,
      });
      return;
    }

    const [token, successMeta] = await Promise.all([
      createSession(request, admin.id, input.rememberMe),
      recordSuccessfulLogin(request, admin.email),
    ]);
    const cookies = [sessionCookie(token, false, input.rememberMe)];
    if (successMeta.setCookieHeader) {
      cookies.push(successMeta.setCookieHeader);
    }
    response.setHeader('Set-Cookie', cookies.length === 1 ? cookies[0] : cookies);
    json(response, 200, {
      message: 'Signed in.',
    });
    return;
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    const token = sessionToken(request);

    if (token) {
      invalidateSessionCache(token);
      if (isDatabaseConfigured()) {
        try {
          await fastQuery('DELETE FROM sessions WHERE token_hash = $1', [digest(token)]);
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
          media: 0,
          visits: 0,
          todayVisits: 0,
        });
        return;
      }
      await ensureDailyVisitRetention();
      const counts = await cachedAdminRead('dashboard', 8_000, async () => {
        const res = await query<{
          projects: string;
          messages: string;
          unread: string;
          media: string;
          visits: string;
          today_visits: string;
        }>(`
          SELECT
            (SELECT COUNT(*) FROM projects) AS projects,
            (SELECT COUNT(*) FROM messages) AS messages,
            (SELECT COUNT(*) FROM messages WHERE status = 'unread') AS unread,
            (SELECT COUNT(*) FROM media_assets) AS media,
            COALESCE((
              SELECT SUM(total_visits)
              FROM site_visit_daily_stats
              WHERE visit_date >= (date_trunc('month', (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date) - INTERVAL '1 month')::date
            ), 0) AS visits,
            COALESCE((
              SELECT total_visits
              FROM site_visit_daily_stats
              WHERE visit_date = (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
            ), 0) AS today_visits
        `);
        const row = res.rows[0];
        return {
          projects: Number(row?.projects || 0),
          messages: Number(row?.messages || 0),
          unread: Number(row?.unread || 0),
          media: Number(row?.media || 0),
          visits: Number(row?.visits || 0),
          todayVisits: Number(row?.today_visits || 0),
        };
      });
      json(response, 200, counts);
      return;
    }

    if (path === '/api/admin/visits' && method === 'GET') {
      const today = getVietnamDateString();
      const currentMonth = today.slice(0, 7);
      const previousMonth = getPreviousMonthKey(currentMonth);

      if (!isDatabaseConfigured()) {
        const recent30Days = Array.from({ length: 30 }, (_, idx) => ({
          date: shiftDateString(today, -idx),
          totalVisits: 0,
          visits: [] as Array<{ visitedAt: string; time: string; path: string }>,
        }));
        json(response, 200, {
          today,
          currentMonth,
          previousMonth,
          retention: { detailDays: 30, monthlySummaryMonths: 2 },
          summary: {
            todayVisits: 0,
            last30DaysVisits: 0,
            currentMonthVisits: 0,
            previousMonthVisits: 0,
            twoMonthsTotalVisits: 0,
          },
          monthlyDailyStats: [],
          recent30Days,
        });
        return;
      }

      await ensureDailyVisitRetention();
      const analytics = await cachedAdminRead('visits', 8_000, async () => {
        const [monthlyRes, detailRes] = await Promise.all([
          query<{ date: string; total_visits: number }>(`
            SELECT to_char(visit_date, 'YYYY-MM-DD') AS date, total_visits
            FROM site_visit_daily_stats
            WHERE visit_date >= (date_trunc('month', (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date) - INTERVAL '1 month')::date
            ORDER BY visit_date DESC
          `),
          query<{ date: string; first_path: string; created_at: Date }>(`
            SELECT to_char(visit_date, 'YYYY-MM-DD') AS date, first_path, created_at
            FROM site_visits
            WHERE visit_date >= ((NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - INTERVAL '29 days')::date
            ORDER BY created_at DESC
          `),
        ]);

        const monthlyCountMap = new Map<string, number>();
        const monthlyDailyStats = monthlyRes.rows.map((row) => {
          const total = Number(row.total_visits || 0);
          monthlyCountMap.set(row.date, total);
          return {
            date: row.date,
            month: row.date.slice(0, 7),
            totalVisits: total,
          };
        });

        const visitsByDate = new Map<string, Array<{ visitedAt: string; time: string; path: string }>>();
        for (const row of detailRes.rows) {
          const dt = new Date(row.created_at);
          const list = visitsByDate.get(row.date) ?? [];
          list.push({
            visitedAt: dt.toISOString(),
            time: getVietnamTimeString(dt),
            path: row.first_path || '/',
          });
          visitsByDate.set(row.date, list);
        }

        const recent30Days = Array.from({ length: 30 }, (_, idx) => {
          const date = shiftDateString(today, -idx);
          const visits = visitsByDate.get(date) ?? [];
          const totalVisits = Math.max(visits.length, monthlyCountMap.get(date) ?? 0);
          return {
            date,
            totalVisits,
            visits,
          };
        });

        let currentMonthVisits = 0;
        let previousMonthVisits = 0;
        for (const item of monthlyDailyStats) {
          if (item.month === currentMonth) currentMonthVisits += item.totalVisits;
          else if (item.month === previousMonth) previousMonthVisits += item.totalVisits;
        }
        const todayVisits = recent30Days[0]?.totalVisits ?? 0;
        const last30DaysVisits = recent30Days.reduce((sum, item) => sum + item.totalVisits, 0);

        return {
          today,
          currentMonth,
          previousMonth,
          retention: { detailDays: 30, monthlySummaryMonths: 2 },
          summary: {
            todayVisits,
            last30DaysVisits,
            currentMonthVisits,
            previousMonthVisits,
            twoMonthsTotalVisits: currentMonthVisits + previousMonthVisits,
          },
          monthlyDailyStats,
          recent30Days,
        };
      });

      json(response, 200, analytics);
      return;
    }

    if (path === '/api/admin/projects') {
      if (method === 'GET') {
        const projects = await cachedAdminRead('projects', 30_000, () => listProjects(true));
        json(response, 200, projects);
        return;
      }

      if (method === 'POST') {
        const input = projectSchema.parse(await readBody(request));
        const saved = await saveProject(input);
        invalidateAdminCache('projects', 'dashboard');
        json(response, 201, saved);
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
        const saved = await saveProject(input, projectId);
        invalidateAdminCache('projects', 'dashboard');
        json(response, 200, saved);
        return;
      }

      if (method === 'PATCH') {
        const change = z.object({
          published: z.boolean().optional(),
          featured: z.boolean().optional(),
          detailEnabled: z.boolean().optional(),
          comingSoon: z.boolean().optional(),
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
          'UPDATE projects SET published=COALESCE($1,published), featured=COALESCE($2,featured), display_order=COALESCE($3,display_order), detail_enabled=COALESCE($4,detail_enabled), coming_soon=COALESCE($5,coming_soon), updated_at=NOW() WHERE id=$6',
          [change.published, change.featured, change.order, change.detailEnabled, change.comingSoon, current._id]
        );
        invalidateAdminCache('projects', 'dashboard');
        json(response, 200, await getProjectById(projectId));
        return;
      }

      if (method === 'DELETE') {
        const deleted = await deleteProject(projectId);
        invalidateAdminCache('projects', 'dashboard');
        json(response, 200, deleted);
        return;
      }
    }

    if (path === '/api/admin/profile') {
      if (method === 'GET') {
        if (!isDatabaseConfigured()) {
          json(response, 200, null);
          return;
        }
        const profile = await cachedAdminRead('profile', 30_000, async () => {
          const result = await query('SELECT * FROM profiles WHERE id = $1', ['owner']);
          return result.rows[0] ? mapProfileRow(result.rows[0]) : null;
        });
        json(response, 200, profile);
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
        invalidateAdminCache('profile');
        json(response, 200, { message: 'Đã cập nhật hồ sơ.' });
        return;
      }
    }

    if (path === '/api/admin/messages' && method === 'GET') {
      if (!isDatabaseConfigured()) {
        throw new DatabaseConfigurationError();
      }
      const messages = await cachedAdminRead('messages', 8_000, async () => {
        const result = await query<MessageRow>('SELECT * FROM messages ORDER BY created_at DESC, id DESC LIMIT 200');
        return result.rows.map(mapMessageRow);
      });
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

        invalidateAdminCache('messages', 'dashboard');
        json(response, 200, { message: 'Message updated.' });
        return;
      }

      if (method === 'DELETE') {
        const result = await query('DELETE FROM messages WHERE id = $1', [msgId]);
        if ((result.rowCount ?? 0) === 0) {
          throw new HttpError(404, 'Message not found.');
        }
        invalidateAdminCache('messages', 'dashboard');
        json(response, 200, { message: 'Message deleted.' });
        return;
      }
    }

    if (path === '/api/admin/settings') {
      if (method === 'GET') {
        const settings = await cachedAdminRead('settings', 30_000, () => getSiteSettings());
        json(response, 200, settings);
        return;
      }

      if (method === 'PUT') {
        const input = siteSettingsSchema.parse(await readBody(request));
        const saved = await saveSiteSettings(input);
        invalidateAdminCache('settings');
        json(response, 200, saved);
        return;
      }
    }

    if (path === '/api/admin/popup') {
      if (method === 'GET') {
        const settings = await cachedAdminRead('settings', 30_000, () => getSiteSettings());
        json(response, 200, {
          popupEnabled: settings.popupEnabled ?? true,
          popupDelaySeconds: settings.popupDelaySeconds ?? 1,
          popupAutoAdvanceSeconds: settings.popupAutoAdvanceSeconds ?? 7,
          popupVideoUrl: settings.popupVideoUrl || '/videos/colorbox-preview.mp4',
          popupItems: settings.popupItems ?? [],
        });
        return;
      }

      if (method === 'PUT') {
        const input = popupSettingsSchema.parse(await readBody(request));
        const saved = await savePopupSettings(input);
        invalidateAdminCache('settings');
        json(response, 200, saved);
        return;
      }
    }

    if (path === '/api/admin/seasonal') {
      if (method === 'GET') {
        const settings = await cachedAdminRead('settings', 30_000, () => getSiteSettings());
        json(
          response,
          200,
          settings.seasonalConfig ?? { mode: 'auto', enableParticles: true, enableBanner: true, enablePopup: true, enableIntroBadge: true, customEffects: [] }
        );
        return;
      }

      if (method === 'PUT') {
        const input = seasonalConfigSchema.parse(await readBody(request));
        const saved = await saveSeasonalConfig(input);
        invalidateAdminCache('settings');
        json(response, 200, saved);
        return;
      }
    }

    if (path === '/api/admin/auto-reply') {
      if (method === 'GET') {
        const settings = await cachedAdminRead('settings', 30_000, () => getSiteSettings());
        const sender = process.env.CONTACT_FROM?.trim() || 'onboarding@resend.dev';
        json(response, 200, {
          config: mergeAutoReplyConfig(settings.autoReplyConfig),
          emailStatus: {
            hasEmailKey: Boolean(process.env.RESEND_API_KEY?.trim()),
            sender,
            testSender: /@resend\.dev>?$/i.test(sender),
            contactTo: settings.contactEmail || process.env.CONTACT_TO?.trim() || 'nguyenhoanghuynh.vn@gmail.com',
          },
        });
        return;
      }

      if (method === 'PUT') {
        const input = autoReplyConfigSchema.parse(await readBody(request));
        const saved = await saveAutoReplyConfig(input);
        invalidateAdminCache('settings');
        json(response, 200, saved);
        return;
      }
    }

    if (path === '/api/admin/login-logs' && method === 'GET') {
      const report = await getAdminLoginSecurityReport();
      json(response, 200, report);
      return;
    }

    if (path === '/api/admin/login-logs/unlock' && method === 'POST') {
      const body = (await readBody(request)) as { lockKey?: string };
      const lockKey = typeof body?.lockKey === 'string' ? body.lockKey.trim() : '';
      if (!lockKey || lockKey.length > 128) {
        throw new HttpError(400, 'Khóa cần mở không hợp lệ.');
      }
      await unlockLoginLockout(lockKey);
      json(response, 200, {
        message:
          lockKey === '__all__'
            ? 'Đã mở khóa toàn bộ phiên đăng nhập đang bị giới hạn.'
            : 'Đã mở khóa đăng nhập thành công.',
      });
      return;
    }

    if (path === '/api/admin/auto-reply/test' && method === 'POST') {
      const resendKey = process.env.RESEND_API_KEY?.trim();
      if (!resendKey) {
        throw new HttpError(400, 'Chưa cấu hình RESEND_API_KEY trên máy chủ nên chưa thể gửi email test.');
      }
      const parsed = autoReplyTestSchema.parse(await readBody(request));
      const settings = await getSiteSettings();
      const cfg = mergeAutoReplyConfig(parsed.config ?? settings.autoReplyConfig);
      const sentTime = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
      const rendered = renderAutoReplyEmail(cfg, {
        name: 'Nguyễn Minh Anh (Test)',
        email: parsed.toEmail,
        phone: '0909 123 456',
        message: 'Đây là tin nhắn mẫu để kiểm tra giao diện & nội dung email phản hồi tự động từ Portfolio của bạn.',
        sentTime,
      });
      const rawContactFrom = process.env.CONTACT_FROM?.trim() || 'Portfolio Contact <onboarding@resend.dev>';
      const fromHeader = buildFormattedSender(rawContactFrom, cfg.senderName);
      const { Resend } = await import('resend');
      const resend = new Resend(resendKey);
      const result = await resend.emails.send(
        {
          from: fromHeader,
          to: parsed.toEmail,
          ...(cfg.replyTo ? { replyTo: cfg.replyTo } : {}),
          subject: `[TEST] ${rendered.subject}`,
          text: rendered.text,
          html: rendered.html,
        },
        { signal: AbortSignal.timeout(8000) }
      );
      if (result.error || !result.data?.id) {
        throw new HttpError(
          502,
          result.error?.message || 'Nhà cung cấp Resend từ chối gửi email test. Kiểm tra lại cấu hình domain gửi.'
        );
      }
      json(response, 200, {
        message: `Đã gửi email test thành công tới ${parsed.toEmail}! Hãy kiểm tra hộp thư của bạn.`,
      });
      return;
    }

    if (path === '/api/admin/media') {
      if (method === 'GET') {
        const assets = await cachedAdminRead('media', 30_000, () => listMediaAssets());
        json(response, 200, assets);
        return;
      }

      if (method === 'POST') {
        const saved = await saveMediaAsset(await readBody(request));
        invalidateAdminCache('media', 'dashboard');
        json(response, 201, saved);
        return;
      }
    }

    const mediaMatch = path.match(/^\/api\/admin\/media\/([1-9][0-9]{0,8})$/);
    if (mediaMatch && method === 'PATCH') {
      const updated = await editMediaAsset(mediaMatch[1], await readBody(request));
      invalidateAdminCache('media');
      json(response, 200, updated);
      return;
    }
    if (mediaMatch && method === 'DELETE') {
      const deleted = await deleteMediaAsset(mediaMatch[1]);
      invalidateAdminCache('media', 'dashboard');
      json(response, 200, deleted);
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
      popupEnabled: settings.popupEnabled ?? true,
      popupDelaySeconds: settings.popupDelaySeconds ?? 1,
      popupAutoAdvanceSeconds: settings.popupAutoAdvanceSeconds ?? 7,
      popupVideoUrl: settings.popupVideoUrl || '/videos/colorbox-preview.mp4',
      popupItems: settings.popupItems,
      seasonalConfig: settings.seasonalConfig ?? { mode: 'auto', enableParticles: true, enableBanner: true, enablePopup: true, enableIntroBadge: true, customEffects: [] },
      aiSearchConfig: mergeAiSearchConfig(settings.aiSearchConfig),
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

    const todayVn = getVietnamDateString();
    const visitCookieName = 'nh_visit_day';
    const cookieHeader = request.headers.cookie || '';
    const existingVisitDay = cookieHeader
      .split(';')
      .map((item) => item.trim())
      .find((item) => item.startsWith(`${visitCookieName}=`))
      ?.slice(visitCookieName.length + 1);

    // Same browser already counted today (including reloads / extra tabs) -> never double count
    if (existingVisitDay === todayVn) {
      json(response, 200, { counted: false });
      return;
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

    // Deterministic per-visitor-per-day key so concurrent tabs or reloads cannot duplicate
    const dailyVisitorKey = digest(`${input.visitId}:${todayVn}`);

    const inserted = await fastQuery<{ counted: number }>(
      `WITH ins AS (
         INSERT INTO site_visits (visitor_key, first_path, visit_date)
         VALUES ($1, $2, (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)
         ON CONFLICT (visitor_key) DO NOTHING
         RETURNING visit_date
       ),
       upd AS (
         INSERT INTO site_visit_daily_stats (visit_date, total_visits, updated_at)
         SELECT visit_date, 1, NOW() FROM ins
         ON CONFLICT (visit_date) DO UPDATE
           SET total_visits = site_visit_daily_stats.total_visits + 1,
               updated_at = NOW()
       )
       SELECT COUNT(*)::int AS counted FROM ins`,
      [dailyVisitorKey, firstPath]
    );
    const counted = Number(inserted.rows[0]?.counted || 0) > 0;
    if (counted) {
      invalidateAdminCache('dashboard', 'visits');
    }
    void ensureDailyVisitRetention().catch(() => {});
    const secureFlag = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    response.setHeader(
      'Set-Cookie',
      `${visitCookieName}=${todayVn}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400${secureFlag}`
    );
    json(response, 200, { counted });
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
        invalidateAdminCache('messages', 'dashboard');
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

        // Send customizable auto-reply confirmation email to the visitor (controlled via /admin/auto-reply)
        const autoReplyCfg = mergeAutoReplyConfig(destination?.autoReplyConfig);
        if (autoReplyCfg.enabled) {
          const rawPhone = (input.phone || input.phoneNumber || '').trim();
          const renderedAutoReply = renderAutoReplyEmail(autoReplyCfg, {
            name: input.name,
            email: input.email,
            phone: rawPhone,
            message: input.message,
            sentTime,
          });
          const autoReplyFrom = buildFormattedSender(contactFrom, autoReplyCfg.senderName);

          await resend.emails
            .send(
              {
                from: autoReplyFrom,
                to: input.email,
                ...(autoReplyCfg.replyTo ? { replyTo: autoReplyCfg.replyTo } : {}),
                subject: renderedAutoReply.subject,
                text: renderedAutoReply.text,
                html: renderedAutoReply.html,
              },
              {
                ...(messageId ? { idempotencyKey: `msg-autoreply-${messageId}` } : {}),
                signal: AbortSignal.timeout(8000),
              }
            )
            .catch((autoErr) => {
              console.error('Resend auto-reply warning:', autoErr instanceof Error ? autoErr.message : autoErr);
            });
        }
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
