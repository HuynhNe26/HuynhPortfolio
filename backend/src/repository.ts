import { insertProjectSql, projectValues } from './project-record.ts';
export { insertProjectIfMissing } from './project-record.ts';
import { query } from './database.ts';
import { HttpError } from './errors.ts';
import { DEFAULT_POPUP_ITEMS } from './popup-defaults.ts';
import { DEFAULT_AUTO_REPLY_CONFIG, mergeAutoReplyConfig } from './auto-reply.ts';
import { DEFAULT_AI_SEARCH_CONFIG, mergeAiSearchConfig } from './ai-search.ts';
import type { PopupSettingsInput, Project, ProjectInput, SiteSettings, SiteSettingsInput } from './models.ts';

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
    comingSoon: Boolean(row.coming_soon),
    detailEnabled: Boolean(row.detail_enabled),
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
        tagline = $31,
        detail_enabled = $32,
        coming_soon = $33
      WHERE id = $34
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
    popupEnabled: true,
    popupDelaySeconds: 1,
    popupAutoAdvanceSeconds: 7,
    popupVideoUrl: '/videos/colorbox-preview.mp4',
    seasonalConfig: { mode: 'auto', enableParticles: true, enableBanner: true, enablePopup: true, enableIntroBadge: true, customEffects: [] },
    autoReplyConfig: { ...DEFAULT_AUTO_REPLY_CONFIG },
    aiSearchConfig: mergeAiSearchConfig(DEFAULT_AI_SEARCH_CONFIG),
    popupItems: DEFAULT_POPUP_ITEMS.map((item) => ({
      ...item,
      enabled: item.enabled ?? true,
      dateBadgeVi: item.dateBadgeVi ?? '',
      dateBadgeEn: item.dateBadgeEn ?? '',
      videoUrl: item.videoUrl ?? '',
      imageUrl: item.imageUrl ?? '',
      imageUrlVi: item.imageUrlVi ?? '',
      imageUrlEn: item.imageUrlEn ?? '',
      ctaLabelVi: item.ctaLabelVi ?? '',
      ctaLabelEn: item.ctaLabelEn ?? '',
      ctaHref: item.ctaHref ?? '',
    })),
    updatedAt: new Date(0),
  };
  return {
    _id: 'settings',
    siteTitle: row.site_title,
    seoDescription: row.seo_description,
    canonicalUrl: row.canonical_url === 'https://huynhportfolio.com' ? '' : row.canonical_url || '',
    contactEmail: row.contact_email || '',
    publicVisibility: Boolean(row.public_visibility),
    popupEnabled: row.popup_enabled === undefined || row.popup_enabled === null ? true : Boolean(row.popup_enabled),
    popupDelaySeconds: Number.isFinite(Number(row.popup_delay_seconds)) ? Number(row.popup_delay_seconds) : 1,
    popupAutoAdvanceSeconds: Number.isFinite(Number(row.popup_auto_advance_seconds)) && Number(row.popup_auto_advance_seconds) >= 3
      ? Number(row.popup_auto_advance_seconds)
      : 7,
    popupVideoUrl: row.popup_video_url || '/videos/colorbox-preview.mp4',
    seasonalConfig:
      row.seasonal_config && typeof row.seasonal_config === 'object'
        ? { enableParticles: true, enableBanner: true, enablePopup: true, enableIntroBadge: true, customEffects: [], ...row.seasonal_config }
        : { mode: 'auto', enableParticles: true, enableBanner: true, enablePopup: true, enableIntroBadge: true, customEffects: [] },
    autoReplyConfig: mergeAutoReplyConfig(row.auto_reply_config),
    aiSearchConfig: mergeAiSearchConfig(row.ai_search_config),
    popupItems: Array.isArray(row.popup_items)
      ? row.popup_items
      : DEFAULT_POPUP_ITEMS.map((item) => ({
          ...item,
          enabled: item.enabled ?? true,
          dateBadgeVi: item.dateBadgeVi ?? '',
          dateBadgeEn: item.dateBadgeEn ?? '',
          videoUrl: item.videoUrl ?? '',
          imageUrl: item.imageUrl ?? '',
          imageUrlVi: item.imageUrlVi ?? '',
          imageUrlEn: item.imageUrlEn ?? '',
          ctaLabelVi: item.ctaLabelVi ?? '',
          ctaLabelEn: item.ctaLabelEn ?? '',
          ctaHref: item.ctaHref ?? '',
        })),
    updatedAt: new Date(row.updated_at),
  };
}

export async function saveSiteSettings(input: SiteSettingsInput): Promise<{ message: string }> {
  const now = new Date();
  const hasPopupItems = Array.isArray(input.popupItems);
  const hasSeasonalConfig = Boolean(input.seasonalConfig && typeof input.seasonalConfig === 'object');
  const hasAutoReplyConfig = Boolean(input.autoReplyConfig && typeof input.autoReplyConfig === 'object');
  const hasAiSearchConfig = Boolean(input.aiSearchConfig && typeof input.aiSearchConfig === 'object');
  const autoAdvanceParam =
    typeof input.popupAutoAdvanceSeconds === 'number' ? input.popupAutoAdvanceSeconds : null;
  await query(
    `INSERT INTO site_settings (
       id, site_title, seo_description, canonical_url, contact_email, public_visibility,
       popup_enabled, popup_delay_seconds, popup_auto_advance_seconds, popup_video_url, popup_items, seasonal_config, auto_reply_config, ai_search_config, updated_at
     )
     VALUES ('settings', $1, $2, $3, $4, $5, $6, $7, COALESCE($8::int, 7), $9, $10::jsonb, $11::jsonb, $12::jsonb, $13::jsonb, $14)
     ON CONFLICT (id) DO UPDATE SET
       site_title = EXCLUDED.site_title,
       seo_description = EXCLUDED.seo_description,
       canonical_url = EXCLUDED.canonical_url,
       contact_email = EXCLUDED.contact_email,
       public_visibility = EXCLUDED.public_visibility,
       popup_enabled = COALESCE($15::boolean, site_settings.popup_enabled),
       popup_delay_seconds = COALESCE($16::int, site_settings.popup_delay_seconds),
       popup_auto_advance_seconds = COALESCE($8::int, site_settings.popup_auto_advance_seconds),
       popup_video_url = COALESCE($17::text, site_settings.popup_video_url),
       popup_items = COALESCE(EXCLUDED.popup_items, site_settings.popup_items),
       seasonal_config = COALESCE(EXCLUDED.seasonal_config, site_settings.seasonal_config),
       auto_reply_config = COALESCE(EXCLUDED.auto_reply_config, site_settings.auto_reply_config),
       ai_search_config = COALESCE(EXCLUDED.ai_search_config, site_settings.ai_search_config),
       updated_at = EXCLUDED.updated_at`,
    [
      input.siteTitle,
      input.seoDescription,
      input.canonicalUrl ?? '',
      input.contactEmail ?? '',
      Boolean(input.publicVisibility),
      input.popupEnabled ?? true,
      input.popupDelaySeconds ?? 1,
      autoAdvanceParam,
      input.popupVideoUrl || '/videos/colorbox-preview.mp4',
      hasPopupItems ? JSON.stringify(input.popupItems) : null,
      hasSeasonalConfig ? JSON.stringify(input.seasonalConfig) : null,
      hasAutoReplyConfig ? JSON.stringify(input.autoReplyConfig) : null,
      hasAiSearchConfig ? JSON.stringify(input.aiSearchConfig) : null,
      now,
      typeof input.popupEnabled === 'boolean' ? input.popupEnabled : null,
      typeof input.popupDelaySeconds === 'number' ? input.popupDelaySeconds : null,
      input.popupVideoUrl ? input.popupVideoUrl : null,
    ]
  );
  return { message: 'Site settings updated successfully.' };
}

export async function savePopupSettings(input: PopupSettingsInput): Promise<{ message: string; popup: PopupSettingsInput }> {
  const now = new Date();
  const current = await getSiteSettings();
  const primaryVideoUrl =
    input.popupVideoUrl ||
    input.popupItems.find((item) => item.videoUrl)?.videoUrl ||
    current.popupVideoUrl ||
    '/videos/colorbox-preview.mp4';

  await query(
    `INSERT INTO site_settings (
       id, site_title, seo_description, canonical_url, contact_email, public_visibility,
       popup_enabled, popup_delay_seconds, popup_auto_advance_seconds, popup_video_url, popup_items, updated_at
     )
     VALUES ('settings', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11)
     ON CONFLICT (id) DO UPDATE SET
       popup_enabled = EXCLUDED.popup_enabled,
       popup_delay_seconds = EXCLUDED.popup_delay_seconds,
       popup_auto_advance_seconds = EXCLUDED.popup_auto_advance_seconds,
       popup_video_url = EXCLUDED.popup_video_url,
       popup_items = EXCLUDED.popup_items,
       updated_at = EXCLUDED.updated_at`,
    [
      current.siteTitle,
      current.seoDescription,
      current.canonicalUrl ?? '',
      current.contactEmail ?? '',
      Boolean(current.publicVisibility),
      Boolean(input.popupEnabled),
      input.popupDelaySeconds,
      input.popupAutoAdvanceSeconds ?? 7,
      primaryVideoUrl,
      JSON.stringify(input.popupItems),
      now,
    ]
  );

  return {
    message: 'Đã lưu cấu hình & danh sách Popup thành công.',
    popup: {
      popupEnabled: Boolean(input.popupEnabled),
      popupDelaySeconds: input.popupDelaySeconds,
      popupAutoAdvanceSeconds: input.popupAutoAdvanceSeconds ?? 7,
      popupVideoUrl: primaryVideoUrl,
      popupItems: input.popupItems,
    },
  };
}

export async function saveSeasonalConfig(
  seasonalConfig: NonNullable<SiteSettingsInput['seasonalConfig']>
): Promise<{ message: string; seasonalConfig: NonNullable<SiteSettingsInput['seasonalConfig']> }> {
  const now = new Date();
  const current = await getSiteSettings();
  await query(
    `INSERT INTO site_settings (
       id, site_title, seo_description, canonical_url, contact_email, public_visibility,
       popup_enabled, popup_delay_seconds, popup_auto_advance_seconds, popup_video_url, popup_items, seasonal_config, updated_at
     )
     VALUES ('settings', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12)
     ON CONFLICT (id) DO UPDATE SET
       seasonal_config = EXCLUDED.seasonal_config,
       updated_at = EXCLUDED.updated_at`,
    [
      current.siteTitle,
      current.seoDescription,
      current.canonicalUrl ?? '',
      current.contactEmail ?? '',
      Boolean(current.publicVisibility),
      current.popupEnabled ?? true,
      current.popupDelaySeconds ?? 1,
      current.popupAutoAdvanceSeconds ?? 7,
      current.popupVideoUrl || '/videos/colorbox-preview.mp4',
      JSON.stringify(current.popupItems ?? []),
      JSON.stringify(seasonalConfig),
      now,
    ]
  );

  return {
    message: 'Đã lưu cấu hình giao diện lễ hội thành công.',
    seasonalConfig,
  };
}

export async function saveAutoReplyConfig(
  autoReplyConfig: NonNullable<SiteSettingsInput['autoReplyConfig']>
): Promise<{ message: string; autoReplyConfig: NonNullable<SiteSettingsInput['autoReplyConfig']> }> {
  const now = new Date();
  const current = await getSiteSettings();
  await query(
    `INSERT INTO site_settings (
       id, site_title, seo_description, canonical_url, contact_email, public_visibility,
       popup_enabled, popup_delay_seconds, popup_auto_advance_seconds, popup_video_url, popup_items, seasonal_config, auto_reply_config, updated_at
     )
     VALUES ('settings', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12::jsonb, $13)
     ON CONFLICT (id) DO UPDATE SET
       auto_reply_config = EXCLUDED.auto_reply_config,
       updated_at = EXCLUDED.updated_at`,
    [
      current.siteTitle,
      current.seoDescription,
      current.canonicalUrl ?? '',
      current.contactEmail ?? '',
      Boolean(current.publicVisibility),
      current.popupEnabled ?? true,
      current.popupDelaySeconds ?? 1,
      current.popupAutoAdvanceSeconds ?? 7,
      current.popupVideoUrl || '/videos/colorbox-preview.mp4',
      JSON.stringify(current.popupItems ?? []),
      JSON.stringify(current.seasonalConfig ?? null),
      JSON.stringify(autoReplyConfig),
      now,
    ]
  );

  return {
    message: 'Đã lưu mẫu email phản hồi tự động thành công.',
    autoReplyConfig,
  };
}
