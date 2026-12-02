import type { PoolClient } from 'pg';
import { isDatabaseConfigured, query } from './database.ts';
import { HttpError } from './errors.ts';
import type { MediaAsset, Project, ProjectInput, SiteSettings, SiteSettingsInput } from './models.ts';

function parseId(value: string): number {
  const parsed = parseInt(value, 10);
  if (isNaN(parsed) || parsed <= 0) {
    throw new HttpError(400, 'Invalid record identifier.');
  }
  return parsed;
}

function mapProjectRow(row: any): Project {
  return {
    _id: String(row.id),
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    category: row.category,
    role: row.role,
    teamSize: row.team_size ? Number(row.team_size) : undefined,
    timeline: row.timeline || undefined,
    status: row.status || undefined,
    year: Number(row.year),
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
    themeColor: row.theme_color || undefined,
    themeBg: row.theme_bg || undefined,
    problem: row.problem,
    approach: row.approach,
    outcome: row.outcome,
    coverUrl: row.cover_url || '',
    liveUrl: row.live_url || '',
    sourceUrl: row.source_url || '',
    reportUrl: row.report_url || '',
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    underConstruction: Boolean(row.under_construction),
    order: row.display_order !== null && row.display_order !== undefined ? Number(row.display_order) : 0,
    storytellingStyle: row.storytelling_style || undefined,
    chapters: Array.isArray(row.chapters) ? row.chapters : [],
    features: Array.isArray(row.features) ? row.features : undefined,
    gallery: Array.isArray(row.gallery) ? row.gallery : undefined,
    translations: row.translations ?? undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

const EXCLUDED_PROJECT_SLUGS = ['skyroute-aviation-ops', 'medicare-ai-triage'];

export async function listProjects(includeDrafts = false): Promise<Project[]> {
  const sql = includeDrafts
    ? `SELECT * FROM projects WHERE slug <> ALL($1::text[]) ORDER BY featured DESC, display_order ASC, created_at DESC LIMIT 200`
    : `SELECT * FROM projects WHERE published = true AND slug <> ALL($1::text[]) ORDER BY featured DESC, display_order ASC, created_at DESC LIMIT 200`;

  const result = await query(sql, [EXCLUDED_PROJECT_SLUGS]);
  return result.rows.map(mapProjectRow);
}

export async function getProjectById(id: string): Promise<Project> {
  const numId = parseId(id);
  const result = await query('SELECT * FROM projects WHERE id = $1', [numId]);
  if (result.rows.length === 0) {
    throw new HttpError(404, 'Project not found.');
  }
  return mapProjectRow(result.rows[0]);
}

export async function getProjectBySlug(slug: string): Promise<Project> {
  if (EXCLUDED_PROJECT_SLUGS.includes(slug)) {
    throw new HttpError(404, 'Project not found.');
  }
  const result = await query(
    'SELECT * FROM projects WHERE slug = $1 AND published = true',
    [slug]
  );
  if (result.rows.length === 0) {
    throw new HttpError(404, 'Project not found.');
  }
  return mapProjectRow(result.rows[0]);
}

function projectValues(input: ProjectInput) {
  return [
    input.title,
    input.slug,
    input.summary,
    input.category,
    input.role,
    input.teamSize ?? null,
    input.timeline ?? null,
    input.status ?? 'Completed',
    input.year,
    JSON.stringify(input.technologies),
    input.themeColor ?? null,
    input.themeBg ?? null,
    input.problem,
    input.approach,
    input.outcome,
    input.coverUrl ?? '',
    input.liveUrl ?? '',
    input.sourceUrl ?? '',
    input.reportUrl ?? '',
    input.featured,
    input.published,
    input.order ?? null,
    JSON.stringify(input.chapters ?? []),
    input.storytellingStyle ?? null,
    input.features === undefined ? null : JSON.stringify(input.features),
    input.gallery === undefined ? null : JSON.stringify(input.gallery),
    input.translations === undefined ? null : JSON.stringify(input.translations),
    Boolean(input.underConstruction),
    new Date(),
  ];
}

const insertProjectSql = `INSERT INTO projects (
  title, slug, summary, category, role, team_size, timeline, status, year,
  technologies, theme_color, theme_bg, problem, approach, outcome,
  cover_url, live_url, source_url, report_url, featured, published, display_order,
  chapters, storytelling_style, features, gallery, translations, under_construction, created_at, updated_at
) VALUES (
  $1, $2, $3, $4, $5, $6, $7, $8, $9,
  $10::jsonb, $11, $12, $13, $14, $15,
  $16, $17, $18, $19, $20, $21, COALESCE($22, 0),
  $23::jsonb, $24, $25::jsonb, $26::jsonb, $27::jsonb, $28, $29, $29
)`;

export async function insertProjectIfMissing(client: PoolClient, input: ProjectInput): Promise<boolean> {
  const result = await client.query(
    `${insertProjectSql} ON CONFLICT (slug) DO NOTHING`,
    projectValues(input)
  );
  return result.rowCount === 1;
}

export async function saveProject(input: ProjectInput, id?: string): Promise<Project> {
  const values = projectValues(input);

  if (id) {
    const result = await query(
      `UPDATE projects SET
        title = $1,
        slug = $2,
        summary = $3,
        category = $4,
        role = $5,
        team_size = $6,
        timeline = $7,
        status = $8,
        year = $9,
        technologies = $10::jsonb,
        theme_color = $11,
        theme_bg = $12,
        problem = $13,
        approach = $14,
        outcome = $15,
        cover_url = $16,
        live_url = $17,
        source_url = $18,
        report_url = $19,
        featured = $20,
        published = $21,
        display_order = COALESCE($22, display_order),
        chapters = $23::jsonb,
        storytelling_style = $24,
        features = COALESCE($25::jsonb, features),
        gallery = COALESCE($26::jsonb, gallery),
        translations = COALESCE($27::jsonb, translations),
        under_construction = $28,
        updated_at = $29
      WHERE id = $30
      RETURNING *`,
      [...values, parseId(id)]
    );

    if (result.rows.length === 0) {
      throw new HttpError(404, 'Project not found.');
    }
    return mapProjectRow(result.rows[0]);
  }

  const result = await query(
    `${insertProjectSql}
     ON CONFLICT (slug) DO UPDATE SET
       title = EXCLUDED.title,
       summary = EXCLUDED.summary,
       category = EXCLUDED.category,
       role = EXCLUDED.role,
       team_size = EXCLUDED.team_size,
       timeline = EXCLUDED.timeline,
       status = EXCLUDED.status,
       year = EXCLUDED.year,
       technologies = EXCLUDED.technologies,
       theme_color = EXCLUDED.theme_color,
       theme_bg = EXCLUDED.theme_bg,
       problem = EXCLUDED.problem,
       approach = EXCLUDED.approach,
       outcome = EXCLUDED.outcome,
       cover_url = EXCLUDED.cover_url,
       live_url = EXCLUDED.live_url,
       source_url = EXCLUDED.source_url,
       report_url = EXCLUDED.report_url,
       featured = EXCLUDED.featured,
       published = EXCLUDED.published,
       display_order = COALESCE($22, projects.display_order),
       chapters = EXCLUDED.chapters,
       storytelling_style = EXCLUDED.storytelling_style,
       features = COALESCE(EXCLUDED.features, projects.features),
       gallery = COALESCE(EXCLUDED.gallery, projects.gallery),
       translations = COALESCE(EXCLUDED.translations, projects.translations),
       under_construction = EXCLUDED.under_construction,
       updated_at = EXCLUDED.updated_at
     RETURNING *`,
    values
  );
  return mapProjectRow(result.rows[0]);
}

export async function deleteProject(id: string): Promise<{ message: string }> {
  const numId = parseId(id);
  const result = await query('DELETE FROM projects WHERE id = $1', [numId]);
  if ((result.rowCount ?? 0) === 0) {
    throw new HttpError(404, 'Project not found.');
  }
  return { message: 'Project deleted successfully.' };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isDatabaseConfigured()) {
    return {
      _id: 'settings',
      siteTitle: 'Nguyễn Hoàng Huynh — Full-Stack Developer Portfolio',
      seoDescription: 'Personal developer portfolio and interactive project case studies of Nguyễn Hoàng Huynh.',
      canonicalUrl: 'https://huynhportfolio.com',
      contactEmail: 'nguyenhoanghuynh.vn@gmail.com',
      publicVisibility: true,
      updatedAt: new Date(),
    };
  }

  const result = await query('SELECT * FROM site_settings WHERE id = $1', ['settings']);
  if (result.rows.length === 0) {
    return {
      _id: 'settings',
      siteTitle: 'Nguyễn Hoàng Huynh — Full-Stack Developer Portfolio',
      seoDescription: 'Personal developer portfolio and interactive project case studies of Nguyễn Hoàng Huynh.',
      canonicalUrl: 'https://huynhportfolio.com',
      contactEmail: 'nguyenhoanghuynh.vn@gmail.com',
      publicVisibility: true,
      updatedAt: new Date(),
    };
  }

  const row = result.rows[0];
  return {
    _id: 'settings',
    siteTitle: row.site_title,
    seoDescription: row.seo_description,
    canonicalUrl: row.canonical_url || '',
    contactEmail: row.contact_email || '',
    publicVisibility: Boolean(row.public_visibility),
    updatedAt: new Date(row.updated_at),
  };
}

export async function saveSiteSettings(input: SiteSettingsInput): Promise<{ message: string }> {
  const now = new Date();
  await query(
    `INSERT INTO site_settings (id, site_title, seo_description, canonical_url, contact_email, public_visibility, updated_at)
     VALUES ('settings', $1, $2, $3, $4, $5, $6)
     ON CONFLICT (id) DO UPDATE SET
       site_title = EXCLUDED.site_title,
       seo_description = EXCLUDED.seo_description,
       canonical_url = EXCLUDED.canonical_url,
       contact_email = EXCLUDED.contact_email,
       public_visibility = EXCLUDED.public_visibility,
       updated_at = EXCLUDED.updated_at`,
    [
      input.siteTitle,
      input.seoDescription,
      input.canonicalUrl ?? '',
      input.contactEmail ?? '',
      Boolean(input.publicVisibility),
      now,
    ]
  );
  return { message: 'Site settings updated successfully.' };
}

export async function listMediaAssets(): Promise<MediaAsset[]> {
  if (!isDatabaseConfigured()) {
    return [];
  }

  const result = await query('SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 100');
  return result.rows.map((row) => ({
    _id: String(row.id),
    url: row.url,
    filename: row.filename,
    altText: row.alt || '',
    format: row.format || undefined,
    bytes: row.bytes ? Number(row.bytes) : undefined,
    createdAt: new Date(row.created_at),
  }));
}

export async function saveMediaAsset(input: Omit<MediaAsset, '_id' | 'createdAt'>): Promise<MediaAsset> {
  const now = new Date();
  const result = await query(
    `INSERT INTO media_assets (url, filename, format, bytes, alt, created_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      input.url,
      input.filename,
      input.format ?? null,
      input.bytes ?? null,
      input.altText ?? '',
      now,
    ]
  );

  const row = result.rows[0];
  return {
    _id: String(row.id),
    url: row.url,
    filename: row.filename,
    altText: row.alt || '',
    format: row.format || undefined,
    bytes: row.bytes ? Number(row.bytes) : undefined,
    createdAt: new Date(row.created_at),
  };
}

export async function deleteMediaAsset(id: string): Promise<{ message: string }> {
  const numId = parseId(id);
  const result = await query('DELETE FROM media_assets WHERE id = $1', [numId]);
  if ((result.rowCount ?? 0) === 0) {
    throw new HttpError(404, 'Media asset not found.');
  }
  return { message: 'Media asset deleted successfully.' };
}
