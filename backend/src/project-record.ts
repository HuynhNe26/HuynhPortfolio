import type { PoolClient } from 'pg';
import type { ProjectInput } from './models.ts';

export function projectValues(input: ProjectInput) {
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
    input.projectType ?? null,
    input.tagline ?? null,
    Boolean(input.detailEnabled),
    Boolean(input.comingSoon),
  ];
}

export const insertProjectSql = `INSERT INTO projects (
  title, slug, summary, category, role, team_size, timeline, status, year,
  technologies, theme_color, theme_bg, problem, approach, outcome,
  cover_url, live_url, source_url, report_url, featured, published, display_order,
  chapters, storytelling_style, features, gallery, translations, under_construction, created_at, updated_at, project_type, tagline, detail_enabled, coming_soon
) VALUES (
  $1, $2, $3, $4, $5, $6, $7, $8, $9,
  $10::jsonb, $11, $12, $13, $14, $15,
  $16, $17, $18, $19, $20, $21, COALESCE($22, 0),
  $23::jsonb, $24, $25::jsonb, $26::jsonb, $27::jsonb, $28, $29, $29, $30, $31, $32, $33
)`;

export async function insertProjectIfMissing(client: PoolClient, input: ProjectInput): Promise<boolean> {
  const result = await client.query(
    `${insertProjectSql} ON CONFLICT (slug) DO NOTHING`,
    projectValues(input)
  );
  return result.rowCount === 1;
}
