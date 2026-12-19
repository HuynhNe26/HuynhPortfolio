import pg from 'pg';
import type { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { seedMissingContent } from '../scripts/portfolio-data.ts';

const { Pool: PgPool } = pg;

let pool: Pool | undefined;
let initialized: Promise<void> | undefined;

export const projectColumnsMigration = `ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS tagline TEXT,
  ADD COLUMN IF NOT EXISTS project_type VARCHAR(16),
  ADD COLUMN IF NOT EXISTS storytelling_style VARCHAR(100),
  ADD COLUMN IF NOT EXISTS report_url TEXT,
  ADD COLUMN IF NOT EXISTS features JSONB,
  ADD COLUMN IF NOT EXISTS gallery JSONB,
  ADD COLUMN IF NOT EXISTS translations JSONB,
  ADD COLUMN IF NOT EXISTS under_construction BOOLEAN NOT NULL DEFAULT FALSE`;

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

  if (!pool) {
    const connectionString = getDatabaseUrl();
    const isLocal = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

    pool = new PgPool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 15000,
      keepAlive: true,
    });

    pool.on('error', (err) => {
      console.error('Unexpected error on idle PostgreSQL client:', err);
    });
  }

  return pool;
}

export async function getPool(): Promise<Pool> {
  const activePool = getConnectionPool();

  if (!initialized) {
    initialized = initializeSchema(activePool).catch((err) => {
      initialized = undefined;
      throw err;
    });
  }

  await initialized;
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
      pool = undefined;
      initialized = undefined;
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
      pool = undefined;
      initialized = undefined;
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
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS site_visits (
      visitor_key VARCHAR(64) PRIMARY KEY,
      first_path VARCHAR(255) NOT NULL DEFAULT '/',
      visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_site_visits_date ON site_visits(visit_date);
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
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
    initialized = undefined;
  }
}
