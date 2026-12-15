import { insertProjectSql, projectValues } from './project-record.ts';
export { insertProjectIfMissing } from './project-record.ts';
import { query } from './database.ts';
import { HttpError } from './errors.ts';
import type { Project, ProjectInput, SiteSettings, SiteSettingsInput } from './models.ts';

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
    tagline: row.tagline || undefined,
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
    reportUrl: row.report_url?.includes('/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/') ? '' : row.report_url || '',
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    underConstruction: Boolean(row.under_construction),
    order: row.display_order !== null && row.display_order !== undefined ? Number(row.display_order) : 0,
    storytellingStyle: row.storytelling_style || undefined,
    chapters: Array.isArray(row.chapters) ? row.chapters : undefined,
    features: Array.isArray(row.features) ? row.features : undefined,
    gallery: Array.isArray(row.gallery) ? row.gallery : undefined,
    translations: row.translations?.en ? { en: row.translations.en } : row.translations && !Object.keys(row.translations).length ? {} : undefined,
    projectType: row.project_type ?? undefined,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

const EXCLUDED_PROJECT_SLUGS = ['skyroute-aviation-ops', 'medicare-ai-triage'];

export async function listProjects(includeDrafts = false): Promise<Project[]> {
  const sql = includeDrafts
    ? `SELECT * FROM projects WHERE slug <> ALL($1::text[]) ORDER BY featured DESC, display_order ASC, created_at DESC`
    : `SELECT * FROM projects WHERE published = true AND slug <> ALL($1::text[]) ORDER BY featured DESC, display_order ASC, created_at DESC`;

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

export async function saveProject(input: ProjectInput, id?: string): Promise<Project> {
  if (EXCLUDED_PROJECT_SLUGS.includes(input.slug)) throw new HttpError(409, 'Đường dẫn này không khả dụng.');
  const values = projectValues({ ...input, translations: input.translations ?? {} });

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
        updated_at = $29,
        project_type = $30,
        tagline = $31
      WHERE id = $32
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
  const result = await query("SELECT * FROM site_settings WHERE id IN ('settings','default') ORDER BY id DESC LIMIT 1");
  const row = result.rows[0];
  if (!row) return {
    _id: 'settings',
    siteTitle: 'Nguyễn Hoàng Huynh | Lập trình viên Full-Stack',
    seoDescription: 'Lập trình viên Full-Stack Nguyễn Hoàng Huynh. Khám phá các dự án, kỹ năng và kinh nghiệm phát triển ứng dụng web.',
    canonicalUrl: '',
    contactEmail: '',
    publicVisibility: true,
    updatedAt: new Date(0),
  };
  return {
    _id: 'settings',
    siteTitle: row.site_title,
    seoDescription: row.seo_description,
    canonicalUrl: row.canonical_url === 'https://huynhportfolio.com' ? '' : row.canonical_url || '',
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
