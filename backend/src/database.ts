import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import pg from 'pg';
import type { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { seedMissingContent } from '../scripts/portfolio-data.ts';
import type { ProjectInput } from './models.ts';
import { WEDDING_DAY_DEMO_POPUP_ITEM } from './popup-defaults.ts';
import { insertProjectIfMissing, projectValues } from './project-record.ts';

const dynamicImport = new Function('u', 'return import(u)') as (url: string) => Promise<Record<string, unknown>>;

async function loadOptionalProjectSeed(
  scriptFilename: string,
  exportName: string
): Promise<ProjectInput | null> {
  if (process.env.NODE_ENV === 'production') return null;
  try {
    const segs = ['..', 'scripts', scriptFilename];
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const candidates = [
      path.join(dir, ...segs),
      path.join(process.cwd(), 'backend', 'scripts', scriptFilename),
      path.join(process.cwd(), '..', 'backend', 'scripts', scriptFilename),
    ];
    const target = candidates.find((p) => fs.existsSync(p));
    if (!target) return null;
    const mod = await dynamicImport(pathToFileURL(target).href);
    const value = mod?.[exportName];
    return value && typeof value === 'object' ? (value as ProjectInput) : null;
  } catch {
    return null;
  }
}

const { Pool: PgPool } = pg;

type GlobalDbState = {
  pool?: Pool;
  initialized?: Promise<void>;
};

const globalDb = globalThis as typeof globalThis & { __hhDbState?: GlobalDbState };
const dbState: GlobalDbState = (globalDb.__hhDbState ??= {});

const REQUIRED_MIGRATIONS = [
  'portfolio-editor-v1',
  'portfolio-bilingual-cms-v2',
  'portfolio-multi-event-invitation-coming-soon-v3',
  'portfolio-hide-renthouse-github-v4',
  'portfolio-profile-location-vi-v5',
  'portfolio-upcoming-projects-ongoing-v6',
  'portfolio-visit-analytics-v7',
  'portfolio-seasonal-themes-v8',
  'portfolio-auto-reply-v9',
  'portfolio-login-security-v10',
  'portfolio-ai-search-v11',
  'portfolio-wedding-day-demo-v12',
  'portfolio-vietplate-coming-soon-v13',
  'portfolio-huytran-drop-portfolio-preview-v14',
  'portfolio-seo-projects-contact-only-v15',
  'portfolio-single-page-anchors-v16',
  'portfolio-clear-self-liveurl-v17',
];

export const projectColumnsMigration = `ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS tagline TEXT,
  ADD COLUMN IF NOT EXISTS project_type VARCHAR(16),
  ADD COLUMN IF NOT EXISTS storytelling_style VARCHAR(100),
  ADD COLUMN IF NOT EXISTS report_url TEXT,
  ADD COLUMN IF NOT EXISTS features JSONB,
  ADD COLUMN IF NOT EXISTS gallery JSONB,
  ADD COLUMN IF NOT EXISTS translations JSONB,
  ADD COLUMN IF NOT EXISTS under_construction BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS detail_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS coming_soon BOOLEAN NOT NULL DEFAULT FALSE`;

export class DatabaseConfigurationError extends Error {
  constructor() {
    super('Add DATABASE_URL to backend/.env to enable PostgreSQL (Neon).');
    this.name = 'DatabaseConfigurationError';
  }
}

function resolveDatabaseConnectionString(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.NETLIFY_DATABASE_URL ||
    process.env.NETLIFY_DATABASE_URL_UNPOOLED ||
    process.env.POSTGRES_URL
  )?.trim();
}

export function isDatabaseConfigured(): boolean {
  return Boolean(resolveDatabaseConnectionString());
}

export function getDatabaseUrl(): string {
  const url = resolveDatabaseConnectionString();
  if (!url) {
    throw new DatabaseConfigurationError();
  }
  return url;
}

function getConnectionPool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new DatabaseConfigurationError();
  }

  if (!dbState.pool) {
    const connectionString = getDatabaseUrl();
    const isLocal = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

    dbState.pool = new PgPool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000,
      keepAlive: true,
    });

    dbState.pool.on('error', (err) => {
      console.error('Unexpected error on idle PostgreSQL client:', err);
    });
  }

  return dbState.pool;
}

export async function getPool(): Promise<Pool> {
  const activePool = getConnectionPool();

  if (!dbState.initialized) {
    dbState.initialized = initializeSchema(activePool).catch((err) => {
      dbState.initialized = undefined;
      throw err;
    });
  }

  await dbState.initialized;
  return activePool;
}

function isTransientConnectionError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg = String((err as { message?: string }).message || '').toLowerCase();
  const code = String((err as { code?: string }).code || '');
  return (
    msg.includes('timeout') ||
    msg.includes('terminated') ||
    msg.includes('connection') ||
    msg.includes('econnreset') ||
    code === '57P01' ||
    code === '08006' ||
    code === '08003'
  );
}

export async function query<T extends QueryResultRow = any>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  try {
    const currentPool = await getPool();
    return await currentPool.query<T>(text, params);
  } catch (err) {
    if (isTransientConnectionError(err)) {
      // Reset stale serverless pool on Neon scale-to-zero wake-up and retry once
      dbState.pool = undefined;
      dbState.initialized = undefined;
      const freshPool = await getPool();
      return await freshPool.query<T>(text, params);
    }
    throw err;
  }
}

/**
 * Fast-path query that skips full 10-table DDL/seed initialization on serverless cold starts
 * unless the target table does not exist yet (42P01). Ideal for latency-sensitive endpoints like POST /api/contact.
 */
export async function fastQuery<T extends QueryResultRow = any>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const rawPool = getConnectionPool();
  try {
    return await rawPool.query<T>(text, params);
  } catch (err) {
    const pgCode = (err as { code?: string })?.code;
    if (pgCode === '42P01') {
      const fullPool = await getPool();
      return await fullPool.query<T>(text, params);
    }
    if (isTransientConnectionError(err)) {
      dbState.pool = undefined;
      dbState.initialized = undefined;
      const retryPool = getConnectionPool();
      return await retryPool.query<T>(text, params);
    }
    throw err;
  }
}

export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>,
  { initialize = true } = {}
): Promise<T> {
  const currentPool = initialize ? await getPool() : getConnectionPool();
  const client = await currentPool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    const v8Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-seasonal-themes-v8') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v8Migration.rowCount) {
      await client.query(`
        ALTER TABLE site_settings
          ADD COLUMN IF NOT EXISTS seasonal_config JSONB;
      `);
    }
    const v9Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-auto-reply-v9') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v9Migration.rowCount) {
      await client.query(`
        ALTER TABLE site_settings
          ADD COLUMN IF NOT EXISTS auto_reply_config JSONB;
      `);
    }
    const v10Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-login-security-v10') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v10Migration.rowCount) {
      await client.query(`
        CREATE TABLE IF NOT EXISTS admin_login_lockouts (
          lock_key VARCHAR(128) PRIMARY KEY,
          key_type VARCHAR(16) NOT NULL,
          label VARCHAR(255) NOT NULL DEFAULT '',
          failed_attempts INT NOT NULL DEFAULT 0,
          lock_level INT NOT NULL DEFAULT 0,
          locked_until TIMESTAMPTZ,
          last_failed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_admin_login_lockouts_until ON admin_login_lockouts(locked_until);
        CREATE TABLE IF NOT EXISTS admin_login_logs (
          id SERIAL PRIMARY KEY,
          email VARCHAR(255) NOT NULL DEFAULT '',
          status VARCHAR(24) NOT NULL,
          reason VARCHAR(255) NOT NULL DEFAULT '',
          ip_address VARCHAR(128) NOT NULL DEFAULT '',
          user_agent TEXT NOT NULL DEFAULT '',
          failed_attempts INT NOT NULL DEFAULT 0,
          lock_seconds INT NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_admin_login_logs_created_at ON admin_login_logs(created_at DESC);
      `);
    }
    const v11Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-ai-search-v11') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v11Migration.rowCount) {
      await client.query(`
        ALTER TABLE site_settings
          ADD COLUMN IF NOT EXISTS ai_search_config JSONB;
      `);
    }
    const v12Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-wedding-day-demo-v12') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v12Migration.rowCount) {
      const weddingDaySeed = await loadOptionalProjectSeed('wedding-day-project.ts', 'weddingDayDemoProject');
      if (weddingDaySeed) {
        await insertProjectIfMissing(client, weddingDaySeed);
      }
      const settingsRes = await client.query<{ id: string; popup_items: unknown }>(
        "SELECT id, popup_items FROM site_settings WHERE id IN ('settings', 'default') ORDER BY id DESC LIMIT 1"
      );
      const settingsRow = settingsRes.rows[0];
      if (settingsRow && Array.isArray(settingsRow.popup_items)) {
        const hasPopup = settingsRow.popup_items.some(
          (item: any) => item && typeof item === 'object' && item.id === WEDDING_DAY_DEMO_POPUP_ITEM.id
        );
        if (!hasPopup) {
          const nextItems = [WEDDING_DAY_DEMO_POPUP_ITEM, ...settingsRow.popup_items];
          await client.query(
            'UPDATE site_settings SET popup_items = $1::jsonb, updated_at = NOW() WHERE id = $2',
            [JSON.stringify(nextItems), settingsRow.id]
          );
        }
      }
    }
    const v13Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-vietplate-coming-soon-v13') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v13Migration.rowCount) {
      const huyTranSeed = await loadOptionalProjectSeed('huytran-bienso-project.ts', 'huyTranBiensoProject');
      if (huyTranSeed) {
        await insertProjectIfMissing(client, huyTranSeed);
      }
    }
    const v14Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-huytran-drop-portfolio-preview-v14') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v14Migration.rowCount) {
      const huyTranSeed = await loadOptionalProjectSeed('huytran-bienso-project.ts', 'huyTranBiensoProject');
      const existingLegacy = await client.query<{ id: number }>(
        "SELECT id FROM projects WHERE slug = 'vietplate-3d-showroom' LIMIT 1"
      );
      if (huyTranSeed && existingLegacy.rows.length > 0) {
        const vals = projectValues(huyTranSeed);
        await client.query(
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
            features = $25::jsonb,
            gallery = $26::jsonb,
            translations = $27::jsonb,
            under_construction = $28,
            updated_at = $29,
            project_type = $30,
            tagline = $31,
            detail_enabled = $32,
            coming_soon = $33
          WHERE id = $34`,
          [...vals, existingLegacy.rows[0].id]
        );
      } else if (huyTranSeed) {
        await insertProjectIfMissing(client, huyTranSeed);
      }

      const settingsRows = await client.query<{ id: string; popup_items: unknown; popup_video_url: string | null }>(
        "SELECT id, popup_items, popup_video_url FROM site_settings WHERE id IN ('settings', 'default')"
      );
      for (const row of settingsRows.rows) {
        const nextVideoUrl =
          !row.popup_video_url || row.popup_video_url.includes('portfolio-preview.mp4')
            ? '/videos/colorbox-preview.mp4'
            : row.popup_video_url;
        if (Array.isArray(row.popup_items)) {
          const filtered = row.popup_items.filter(
            (item: any) => !(item && typeof item === 'object' && item.id === 'new-interface-2027')
          );
          await client.query(
            'UPDATE site_settings SET popup_items = $1::jsonb, popup_video_url = $2, updated_at = NOW() WHERE id = $3',
            [JSON.stringify(filtered), nextVideoUrl, row.id]
          );
        } else {
          await client.query(
            'UPDATE site_settings SET popup_video_url = $1, updated_at = NOW() WHERE id = $2',
            [nextVideoUrl, row.id]
          );
        }
      }
    }
    const v15Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-seo-projects-contact-only-v15') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v15Migration.rowCount) {
      await client.query(
        `UPDATE site_settings
         SET
           site_title = 'Nguyễn Hoàng Huynh | Dự án Thực tế & Liên hệ Thiết kế Website',
           seo_description = 'Khám phá các dự án thực tế & sản phẩm web Full-Stack do Nguyễn Hoàng Huynh phát triển: Showroom 3D Biển Số Đấu Giá Huy Trần, Thiệp Cưới Song Ngữ Luke & Khôi, Fashion Nail Morley, ExamPlatform AI, Ticket Concert Agentic RAG, COLORBOX. Liên hệ trực tiếp để tư vấn & đặt làm website theo yêu cầu.',
           updated_at = NOW()
         WHERE id IN ('settings', 'default')`
      );
    }
    const v16Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-single-page-anchors-v16') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v16Migration.rowCount) {
      const settingsRows = await client.query<{ id: string; popup_items: unknown }>(
        "SELECT id, popup_items FROM site_settings WHERE id IN ('settings', 'default')"
      );
      for (const row of settingsRows.rows) {
        if (!Array.isArray(row.popup_items)) continue;
        const nextItems = row.popup_items.map((item: any) => {
          if (!item || typeof item !== 'object') return item;
          if (item.ctaHref === '/contact') return { ...item, ctaHref: '/#contact' };
          if (item.ctaHref === '/projects') return { ...item, ctaHref: '/#projects' };
          return item;
        });
        await client.query(
          'UPDATE site_settings SET popup_items = $1::jsonb, updated_at = NOW() WHERE id = $2',
          [JSON.stringify(nextItems), row.id]
        );
      }
    }
    const v17Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-clear-self-liveurl-v17') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v17Migration.rowCount) {
      await client.query(
        `UPDATE projects
         SET live_url = '', updated_at = NOW()
         WHERE slug = 'nh-huynh-portfolio' OR live_url ILIKE '%huynhportfolio.com%'`
      );
      await client.query(
        `UPDATE site_settings
         SET canonical_url = '', updated_at = NOW()
         WHERE canonical_url ILIKE '%huynhportfolio.com%'`
      );
    }
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function initializeSchema(activePool: Pool): Promise<void> {
  // Fast check: if all migrations have already been applied, skip heavy DDL & transaction round-trips.
  try {
    const existing = await activePool.query<{ name: string }>(
      'SELECT name FROM portfolio_migrations WHERE name = ANY($1::text[])',
      [REQUIRED_MIGRATIONS]
    );
    if (existing.rows.length >= REQUIRED_MIGRATIONS.length) {
      return;
    }
  } catch {
    // Table may not exist yet — proceed with full schema initialization below.
  }

  await activePool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id VARCHAR(64) PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash VARCHAR(64) PRIMARY KEY,
      admin_id VARCHAR(64) NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

    CREATE TABLE IF NOT EXISTS profiles (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      title VARCHAR(255),
      headline VARCHAR(500),
      introduction TEXT,
      biography TEXT,
      date_of_birth VARCHAR(100),
      hometown VARCHAR(255),
      email VARCHAR(255),
      phone VARCHAR(100),
      location VARCHAR(255),
      availability VARCHAR(255),
      skills JSONB NOT NULL DEFAULT '[]'::jsonb,
      skills_categorized JSONB NOT NULL DEFAULT '{}'::jsonb,
      education JSONB NOT NULL DEFAULT '[]'::jsonb,
      certificates JSONB NOT NULL DEFAULT '[]'::jsonb,
      avatar_url TEXT,
      resume_url TEXT,
      github_url TEXT,
      linkedin_url TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE profiles
      ADD COLUMN IF NOT EXISTS hidden_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

    CREATE TABLE IF NOT EXISTS portfolio_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS projects (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      tagline TEXT,
      slug VARCHAR(255) UNIQUE NOT NULL,
      summary TEXT NOT NULL,
      category VARCHAR(100) NOT NULL,
      role VARCHAR(100) NOT NULL,
      team_size INT,
      timeline VARCHAR(100),
      status VARCHAR(50) DEFAULT 'Completed',
      year INT NOT NULL,
      technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
      theme_color VARCHAR(50),
      theme_bg VARCHAR(50),
      problem TEXT NOT NULL,
      approach TEXT NOT NULL,
      outcome TEXT NOT NULL,
      cover_url TEXT,
      live_url TEXT,
      source_url TEXT,
      report_url TEXT,
      featured BOOLEAN NOT NULL DEFAULT false,
      published BOOLEAN NOT NULL DEFAULT true,
      display_order INT NOT NULL DEFAULT 0,
      storytelling_style VARCHAR(100),
      chapters JSONB NOT NULL DEFAULT '[]'::jsonb,
      features JSONB,
      gallery JSONB,
      translations JSONB,
      under_construction BOOLEAN NOT NULL DEFAULT false,
      detail_enabled BOOLEAN NOT NULL DEFAULT false,
      coming_soon BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);
    CREATE INDEX IF NOT EXISTS idx_projects_published_featured ON projects(published, featured, display_order, created_at DESC);
    ${projectColumnsMigration};

    CREATE TABLE IF NOT EXISTS rate_limits (
      id VARCHAR(128) PRIMARY KEY,
      count INT NOT NULL DEFAULT 1,
      expires_at TIMESTAMPTZ NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_rate_limits_expires_at ON rate_limits(expires_at);

    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'unread',
      delivery VARCHAR(50) NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);

    CREATE TABLE IF NOT EXISTS media_assets (
      id SERIAL PRIMARY KEY,
      url TEXT NOT NULL,
      filename VARCHAR(255) NOT NULL,
      format VARCHAR(50),
      bytes INT,
      alt TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE media_assets ADD COLUMN IF NOT EXISTS image_data BYTEA;
    CREATE INDEX IF NOT EXISTS idx_media_assets_created_at ON media_assets(created_at DESC);

    CREATE TABLE IF NOT EXISTS site_settings (
      id VARCHAR(64) PRIMARY KEY,
      site_title VARCHAR(255) NOT NULL,
      seo_description TEXT NOT NULL,
      canonical_url TEXT,
      contact_email VARCHAR(255),
      public_visibility BOOLEAN NOT NULL DEFAULT true,
      popup_enabled BOOLEAN NOT NULL DEFAULT true,
      popup_delay_seconds INT NOT NULL DEFAULT 1,
      popup_auto_advance_seconds INT NOT NULL DEFAULT 7,
      popup_video_url TEXT NOT NULL DEFAULT '/videos/portfolio-preview.mp4',
      popup_items JSONB,
      seasonal_config JSONB,
      auto_reply_config JSONB,
      ai_search_config JSONB,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE site_settings
      ADD COLUMN IF NOT EXISTS popup_enabled BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS popup_delay_seconds INT NOT NULL DEFAULT 1,
      ADD COLUMN IF NOT EXISTS popup_auto_advance_seconds INT NOT NULL DEFAULT 7,
      ADD COLUMN IF NOT EXISTS popup_video_url TEXT NOT NULL DEFAULT '/videos/portfolio-preview.mp4',
      ADD COLUMN IF NOT EXISTS popup_items JSONB,
      ADD COLUMN IF NOT EXISTS seasonal_config JSONB,
      ADD COLUMN IF NOT EXISTS auto_reply_config JSONB,
      ADD COLUMN IF NOT EXISTS ai_search_config JSONB;

    CREATE TABLE IF NOT EXISTS site_visits (
      visitor_key VARCHAR(64) PRIMARY KEY,
      first_path VARCHAR(255) NOT NULL DEFAULT '/',
      visit_date DATE NOT NULL DEFAULT (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_site_visits_date ON site_visits(visit_date);
    CREATE INDEX IF NOT EXISTS idx_site_visits_created_at ON site_visits(created_at DESC);

    CREATE TABLE IF NOT EXISTS site_visit_daily_stats (
      visit_date DATE PRIMARY KEY,
      total_visits INT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS admin_login_lockouts (
      lock_key VARCHAR(128) PRIMARY KEY,
      key_type VARCHAR(16) NOT NULL,
      label VARCHAR(255) NOT NULL DEFAULT '',
      failed_attempts INT NOT NULL DEFAULT 0,
      lock_level INT NOT NULL DEFAULT 0,
      locked_until TIMESTAMPTZ,
      last_failed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_admin_login_lockouts_until ON admin_login_lockouts(locked_until);

    CREATE TABLE IF NOT EXISTS admin_login_logs (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL DEFAULT '',
      status VARCHAR(24) NOT NULL,
      reason VARCHAR(255) NOT NULL DEFAULT '',
      ip_address VARCHAR(128) NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      failed_attempts INT NOT NULL DEFAULT 0,
      lock_seconds INT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_admin_login_logs_created_at ON admin_login_logs(created_at DESC);
  `);

  // Apply once, including on existing databases. Later restarts must respect deletions.
  const client = await activePool.connect();
  try {
    await client.query('BEGIN');
    const migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-editor-v1') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (migration.rowCount) {
      await client.query(`
        ALTER TABLE projects
          ALTER COLUMN category TYPE VARCHAR(150),
          ALTER COLUMN role TYPE VARCHAR(150),
          ALTER COLUMN timeline TYPE VARCHAR(150)
      `);
      await seedMissingContent(client);
      await client.query(
        "UPDATE projects SET cover_url = '/projects/vk-digital-hero.png' WHERE slug = 'vk-digital-hub' AND COALESCE(cover_url,'') = ''"
      );
    }

    const v2Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-bilingual-cms-v2') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v2Migration.rowCount) {
      await client.query(`
        ALTER TABLE projects ADD COLUMN IF NOT EXISTS tagline TEXT;
        UPDATE projects
          SET translations = translations - 'zh'
          WHERE translations IS NOT NULL AND translations ? 'zh';
        UPDATE projects
          SET report_url = ''
          WHERE report_url LIKE '%1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms%';
        UPDATE projects
          SET live_url = ''
          WHERE live_url LIKE 'http://localhost%' OR live_url LIKE 'http://127.0.0.1%';
        UPDATE projects
          SET project_type = CASE
            WHEN slug IN ('wedding-hien-huy', 'fashion-nail-morley', 'vk-digital-hub', 'examplatform-ai') THEN 'real'
            ELSE 'academic'
          END
          WHERE project_type IS NULL;
      `);
    }
    const v3Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-multi-event-invitation-coming-soon-v3') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v3Migration.rowCount) {
      await client.query(`
        ALTER TABLE projects ADD COLUMN IF NOT EXISTS coming_soon BOOLEAN NOT NULL DEFAULT FALSE;
      `);
      const multiEventSeed = await loadOptionalProjectSeed('portfolio-data.ts', 'multiEventInvitationProject');
      if (multiEventSeed) {
        await insertProjectIfMissing(client, multiEventSeed);
      }
    }

    const v4Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-hide-renthouse-github-v4') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v4Migration.rowCount) {
      await client.query(
        "UPDATE projects SET source_url = '', updated_at = NOW() WHERE slug = 'rent-house-smart-management'"
      );
    }

    const v5Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-profile-location-vi-v5') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v5Migration.rowCount) {
      await client.query(`
        UPDATE profiles
        SET
          location = CASE
            WHEN location = 'Đồng Nai & Ho Chi Minh City, Vietnam' THEN 'Đồng Nai & TP. Hồ Chí Minh, Việt Nam'
            ELSE location
          END,
          translations = jsonb_set(
            COALESCE(translations, '{}'::jsonb),
            '{en}',
            jsonb_build_object('location', 'Dong Nai & Ho Chi Minh City, Vietnam') || COALESCE(translations -> 'en', '{}'::jsonb)
          ),
          updated_at = NOW()
        WHERE id = 'owner'
      `);
    }

    const v6Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-upcoming-projects-ongoing-v6') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v6Migration.rowCount) {
      await client.query(`
        UPDATE projects
        SET status = 'Ongoing', updated_at = NOW()
        WHERE slug IN (
          'ticket-concert-agentic-rag',
          'colorbox-event-lighting',
          'nh-huynh-portfolio',
          'examplatform-ai',
          'multi-event-digital-invitation'
        )
      `);
    }

    const v7Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-visit-analytics-v7') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v7Migration.rowCount) {
      await client.query(`
        CREATE TABLE IF NOT EXISTS site_visit_daily_stats (
          visit_date DATE PRIMARY KEY,
          total_visits INT NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_site_visits_created_at ON site_visits(created_at DESC);
        UPDATE site_visits
        SET visit_date = (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
        INSERT INTO site_visit_daily_stats (visit_date, total_visits, updated_at)
        SELECT (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS d, COUNT(*)::int, NOW()
        FROM site_visits
        GROUP BY d
        ON CONFLICT (visit_date) DO UPDATE
          SET total_visits = GREATEST(site_visit_daily_stats.total_visits, EXCLUDED.total_visits),
              updated_at = NOW();
        DELETE FROM site_visits
        WHERE visit_date < ((NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - INTERVAL '29 days')::date;
        DELETE FROM site_visit_daily_stats
        WHERE visit_date < (date_trunc('month', (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date) - INTERVAL '1 month')::date;
      `);
    }
    const v8Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-seasonal-themes-v8') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v8Migration.rowCount) {
      await client.query(`
        ALTER TABLE site_settings
          ADD COLUMN IF NOT EXISTS seasonal_config JSONB;
      `);
    }
    const v9Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-auto-reply-v9') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v9Migration.rowCount) {
      await client.query(`
        ALTER TABLE site_settings
          ADD COLUMN IF NOT EXISTS auto_reply_config JSONB;
      `);
    }
    const v10Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-login-security-v10') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v10Migration.rowCount) {
      await client.query(`
        CREATE TABLE IF NOT EXISTS admin_login_lockouts (
          lock_key VARCHAR(128) PRIMARY KEY,
          key_type VARCHAR(16) NOT NULL,
          label VARCHAR(255) NOT NULL DEFAULT '',
          failed_attempts INT NOT NULL DEFAULT 0,
          lock_level INT NOT NULL DEFAULT 0,
          locked_until TIMESTAMPTZ,
          last_failed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_admin_login_lockouts_until ON admin_login_lockouts(locked_until);
        CREATE TABLE IF NOT EXISTS admin_login_logs (
          id SERIAL PRIMARY KEY,
          email VARCHAR(255) NOT NULL DEFAULT '',
          status VARCHAR(24) NOT NULL,
          reason VARCHAR(255) NOT NULL DEFAULT '',
          ip_address VARCHAR(128) NOT NULL DEFAULT '',
          user_agent TEXT NOT NULL DEFAULT '',
          failed_attempts INT NOT NULL DEFAULT 0,
          lock_seconds INT NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_admin_login_logs_created_at ON admin_login_logs(created_at DESC);
      `);
    }
    const v11Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-ai-search-v11') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v11Migration.rowCount) {
      await client.query(`
        ALTER TABLE site_settings
          ADD COLUMN IF NOT EXISTS ai_search_config JSONB;
      `);
    }
    const v12Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-wedding-day-demo-v12') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v12Migration.rowCount) {
      const weddingDaySeed = await loadOptionalProjectSeed('wedding-day-project.ts', 'weddingDayDemoProject');
      if (weddingDaySeed) {
        await insertProjectIfMissing(client, weddingDaySeed);
      }
      const settingsRes = await client.query<{ id: string; popup_items: unknown }>(
        "SELECT id, popup_items FROM site_settings WHERE id IN ('settings', 'default') ORDER BY id DESC LIMIT 1"
      );
      const settingsRow = settingsRes.rows[0];
      if (settingsRow && Array.isArray(settingsRow.popup_items)) {
        const hasPopup = settingsRow.popup_items.some(
          (item: any) => item && typeof item === 'object' && item.id === WEDDING_DAY_DEMO_POPUP_ITEM.id
        );
        if (!hasPopup) {
          const nextItems = [WEDDING_DAY_DEMO_POPUP_ITEM, ...settingsRow.popup_items];
          await client.query(
            'UPDATE site_settings SET popup_items = $1::jsonb, updated_at = NOW() WHERE id = $2',
            [JSON.stringify(nextItems), settingsRow.id]
          );
        }
      }
    }
    const v13Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-vietplate-coming-soon-v13') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v13Migration.rowCount) {
      const huyTranSeed = await loadOptionalProjectSeed('huytran-bienso-project.ts', 'huyTranBiensoProject');
      if (huyTranSeed) {
        await insertProjectIfMissing(client, huyTranSeed);
      }
    }
    const v14Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-huytran-drop-portfolio-preview-v14') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v14Migration.rowCount) {
      const huyTranSeed = await loadOptionalProjectSeed('huytran-bienso-project.ts', 'huyTranBiensoProject');
      const existingLegacy = await client.query<{ id: number }>(
        "SELECT id FROM projects WHERE slug = 'vietplate-3d-showroom' LIMIT 1"
      );
      if (huyTranSeed && existingLegacy.rows.length > 0) {
        const vals = projectValues(huyTranSeed);
        await client.query(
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
            features = $25::jsonb,
            gallery = $26::jsonb,
            translations = $27::jsonb,
            under_construction = $28,
            updated_at = $29,
            project_type = $30,
            tagline = $31,
            detail_enabled = $32,
            coming_soon = $33
          WHERE id = $34`,
          [...vals, existingLegacy.rows[0].id]
        );
      } else if (huyTranSeed) {
        await insertProjectIfMissing(client, huyTranSeed);
      }

      const settingsRows = await client.query<{ id: string; popup_items: unknown; popup_video_url: string | null }>(
        "SELECT id, popup_items, popup_video_url FROM site_settings WHERE id IN ('settings', 'default')"
      );
      for (const row of settingsRows.rows) {
        const nextVideoUrl =
          !row.popup_video_url || row.popup_video_url.includes('portfolio-preview.mp4')
            ? '/videos/colorbox-preview.mp4'
            : row.popup_video_url;
        if (Array.isArray(row.popup_items)) {
          const filtered = row.popup_items.filter(
            (item: any) => !(item && typeof item === 'object' && item.id === 'new-interface-2027')
          );
          await client.query(
            'UPDATE site_settings SET popup_items = $1::jsonb, popup_video_url = $2, updated_at = NOW() WHERE id = $3',
            [JSON.stringify(filtered), nextVideoUrl, row.id]
          );
        } else {
          await client.query(
            'UPDATE site_settings SET popup_video_url = $1, updated_at = NOW() WHERE id = $2',
            [nextVideoUrl, row.id]
          );
        }
      }
    }
    const v15Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-seo-projects-contact-only-v15') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v15Migration.rowCount) {
      await client.query(
        `UPDATE site_settings
         SET
           site_title = 'Nguyễn Hoàng Huynh | Dự án Thực tế & Liên hệ Thiết kế Website',
           seo_description = 'Khám phá các dự án thực tế & sản phẩm web Full-Stack do Nguyễn Hoàng Huynh phát triển: Showroom 3D Biển Số Đấu Giá Huy Trần, Thiệp Cưới Song Ngữ Luke & Khôi, Fashion Nail Morley, ExamPlatform AI, Ticket Concert Agentic RAG, COLORBOX. Liên hệ trực tiếp để tư vấn & đặt làm website theo yêu cầu.',
           updated_at = NOW()
         WHERE id IN ('settings', 'default')`
      );
    }
    const v16Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-single-page-anchors-v16') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v16Migration.rowCount) {
      const settingsRows = await client.query<{ id: string; popup_items: unknown }>(
        "SELECT id, popup_items FROM site_settings WHERE id IN ('settings', 'default')"
      );
      for (const row of settingsRows.rows) {
        if (!Array.isArray(row.popup_items)) continue;
        const nextItems = row.popup_items.map((item: any) => {
          if (!item || typeof item !== 'object') return item;
          if (item.ctaHref === '/contact') return { ...item, ctaHref: '/#contact' };
          if (item.ctaHref === '/projects') return { ...item, ctaHref: '/#projects' };
          return item;
        });
        await client.query(
          'UPDATE site_settings SET popup_items = $1::jsonb, updated_at = NOW() WHERE id = $2',
          [JSON.stringify(nextItems), row.id]
        );
      }
    }
    const v17Migration = await client.query(
      "INSERT INTO portfolio_migrations (name) VALUES ('portfolio-clear-self-liveurl-v17') ON CONFLICT DO NOTHING RETURNING name"
    );
    if (v17Migration.rowCount) {
      await client.query(
        `UPDATE projects
         SET live_url = '', updated_at = NOW()
         WHERE slug = 'nh-huynh-portfolio' OR live_url ILIKE '%huynhportfolio.com%'`
      );
      await client.query(
        `UPDATE site_settings
         SET canonical_url = '', updated_at = NOW()
         WHERE canonical_url ILIKE '%huynhportfolio.com%'`
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function closeDatabase(): Promise<void> {
  if (dbState.pool) {
    await dbState.pool.end();
    dbState.pool = undefined;
    dbState.initialized = undefined;
  }
}
