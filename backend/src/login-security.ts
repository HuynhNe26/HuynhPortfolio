import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';
import { digest } from './auth.ts';
import { fastQuery, isDatabaseConfigured } from './database.ts';

export const MAX_ATTEMPTS_BEFORE_LOCK = 5;
// Escalating cooldown ladder in seconds: 30s -> 1m -> 2m -> 5m (stays 5m thereafter)
export const LOCKOUT_LADDER_SECONDS = [30, 60, 120, 300] as const;
const STALE_RESET_HOURS = 24;
const GUARD_COOKIE_NAME = 'nh_login_guard';
const GUARD_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

type RequestLike = {
  headers: IncomingHttpHeaders;
  socket?: { remoteAddress?: string };
};

export interface LoginLockoutStatus {
  locked: boolean;
  retryAfterSeconds: number;
  lockedUntil: string | null;
  lockLevel: number;
  failedAttempts: number;
  remainingAttempts: number;
  maxAttemptsBeforeLock: number;
  nextLockSeconds: number;
}

export interface AdminLoginLogItem {
  id: number;
  email: string;
  status: 'success' | 'failed' | 'locked';
  reason: string;
  ipAddress: string;
  userAgent: string;
  failedAttempts: number;
  lockSeconds: number;
  createdAt: string;
}

export interface ActiveLockoutItem {
  lockKey: string;
  keyType: string;
  label: string;
  failedAttempts: number;
  lockLevel: number;
  lockedUntil: string;
  retryAfterSeconds: number;
  lastFailedAt: string;
}

function guardSecret(): string {
  return (
    process.env.SESSION_SECRET?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    'huynh-portfolio-login-guard-secret-v1'
  );
}

function signGuardId(id: string): string {
  return createHmac('sha256', guardSecret()).update(id).digest('hex').slice(0, 32);
}

export function extractClientIp(request: RequestLike): string {
  const candidates = [
    request.headers['x-nf-client-connection-ip'],
    request.headers['cf-connecting-ip'],
    request.headers['x-real-ip'],
    request.headers['x-forwarded-for'],
    request.socket?.remoteAddress,
  ];
  for (const raw of candidates) {
    const str = Array.isArray(raw) ? raw[0] : raw;
    if (!str) continue;
    const first = str.split(',')[0]?.trim();
    if (!first) continue;
    const normalized = first.replace(/^::ffff:/i, '');
    if (normalized) return normalized.slice(0, 120);
  }
  return '127.0.0.1';
}

export function extractUserAgent(request: RequestLike): string {
  const raw = request.headers['user-agent'];
  const ua = Array.isArray(raw) ? raw[0] : raw;
  return (ua || 'Unknown').trim().slice(0, 500);
}

/**
 * Reads or mints an HMAC-signed HttpOnly browser guard cookie so client JS
 * cannot tamper with or clear it via localStorage/sessionStorage/document.cookie.
 */
export function resolveGuardDeviceToken(request: RequestLike): {
  deviceId: string;
  setCookieHeader?: string;
} {
  const cookieHeader = request.headers.cookie || '';
  const parts = cookieHeader.split(';').map((c) => c.trim());
  const rawCookie = parts
    .find((c) => c.startsWith(`${GUARD_COOKIE_NAME}=`))
    ?.slice(GUARD_COOKIE_NAME.length + 1);

  if (rawCookie) {
    const dot = rawCookie.indexOf('.');
    if (dot > 0) {
      const id = rawCookie.slice(0, dot);
      const sig = rawCookie.slice(dot + 1);
      if (/^[a-f0-9]{32}$/.test(id) && /^[a-f0-9]{32}$/.test(sig)) {
        const expected = signGuardId(id);
        const a = Buffer.from(sig, 'hex');
        const b = Buffer.from(expected, 'hex');
        if (a.length === b.length && timingSafeEqual(a, b)) {
          return { deviceId: id };
        }
      }
    }
  }

  const newId = randomBytes(16).toString('hex');
  const sig = signGuardId(newId);
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  const setCookieHeader = `${GUARD_COOKIE_NAME}=${newId}.${sig}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${GUARD_COOKIE_MAX_AGE}${secure}`;
  return { deviceId: newId, setCookieHeader };
}

export function formatDurationVi(seconds: number): string {
  const s = Math.max(1, Math.ceil(seconds));
  if (s < 60) return `${s} giây`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return rem > 0 ? `${mins} phút ${rem} giây` : `${mins} phút`;
}

function durationForLevel(level: number): number {
  const idx = Math.max(0, Math.min(LOCKOUT_LADDER_SECONDS.length - 1, level - 1));
  return LOCKOUT_LADDER_SECONDS[idx];
}

function buildLockKeys(
  ip: string,
  deviceId: string,
  email?: string
): Array<{ lockKey: string; keyType: 'ip' | 'device' | 'email'; label: string }> {
  const list: Array<{ lockKey: string; keyType: 'ip' | 'device' | 'email'; label: string }> = [
    { lockKey: `ip:${digest(ip)}`, keyType: 'ip', label: `IP ${ip}` },
    { lockKey: `device:${digest(deviceId)}`, keyType: 'device', label: `Thiết bị (${ip})` },
  ];
  const cleanEmail = (email || '').trim().toLowerCase();
  if (cleanEmail) {
    list.push({ lockKey: `email:${digest(cleanEmail)}`, keyType: 'email', label: cleanEmail });
  }
  return list;
}

export async function getLoginLockoutStatus(
  request: RequestLike,
  email?: string
): Promise<{ status: LoginLockoutStatus; setCookieHeader?: string; ip: string; deviceId: string }> {
  const ip = extractClientIp(request);
  const { deviceId, setCookieHeader } = resolveGuardDeviceToken(request);

  const unlockedDefault: LoginLockoutStatus = {
    locked: false,
    retryAfterSeconds: 0,
    lockedUntil: null,
    lockLevel: 0,
    failedAttempts: 0,
    remainingAttempts: MAX_ATTEMPTS_BEFORE_LOCK,
    maxAttemptsBeforeLock: MAX_ATTEMPTS_BEFORE_LOCK,
    nextLockSeconds: LOCKOUT_LADDER_SECONDS[0],
  };

  if (!isDatabaseConfigured()) {
    return { status: unlockedDefault, setCookieHeader, ip, deviceId };
  }

  const keys = buildLockKeys(ip, deviceId, email).map((k) => k.lockKey);

  const result = await fastQuery<{
    failed_attempts: number;
    lock_level: number;
    locked_until: Date | null;
    retry_after_seconds: number;
    is_stale: boolean;
  }>(
    `SELECT
       failed_attempts,
       lock_level,
       locked_until,
       CASE
         WHEN locked_until IS NOT NULL AND locked_until > NOW()
         THEN CEIL(EXTRACT(EPOCH FROM (locked_until - NOW())))::int
         ELSE 0
       END AS retry_after_seconds,
       (last_failed_at < NOW() - INTERVAL '${STALE_RESET_HOURS} hours') AS is_stale
     FROM admin_login_lockouts
     WHERE lock_key = ANY($1::text[])`,
    [keys]
  );

  let maxRetry = 0;
  let maxLockedUntil: Date | null = null;
  let maxLevel = 0;
  let maxFailed = 0;

  for (const row of result.rows) {
    if (row.is_stale && (!row.locked_until || row.retry_after_seconds <= 0)) {
      continue;
    }
    const retry = Math.max(0, Number(row.retry_after_seconds) || 0);
    if (retry > maxRetry) {
      maxRetry = retry;
      maxLockedUntil = row.locked_until ? new Date(row.locked_until) : null;
    }
    maxLevel = Math.max(maxLevel, Number(row.lock_level) || 0);
    maxFailed = Math.max(maxFailed, Number(row.failed_attempts) || 0);
  }

  const locked = maxRetry > 0;
  const remainingAttempts =
    maxLevel > 0 ? 0 : Math.max(0, MAX_ATTEMPTS_BEFORE_LOCK - maxFailed);
  const nextLevel = maxLevel + 1;

  return {
    status: {
      locked,
      retryAfterSeconds: maxRetry,
      lockedUntil: maxLockedUntil ? maxLockedUntil.toISOString() : null,
      lockLevel: maxLevel,
      failedAttempts: maxFailed,
      remainingAttempts,
      maxAttemptsBeforeLock: MAX_ATTEMPTS_BEFORE_LOCK,
      nextLockSeconds: durationForLevel(nextLevel),
    },
    setCookieHeader,
    ip,
    deviceId,
  };
}

/**
 * Atomically increments failed attempts in PostgreSQL across IP, HttpOnly device, and Email keys.
 * Ladder: 5 wrong attempts -> lock 30s (level 1), next wrong -> 1m (level 2), next -> 2m (level 3), next+ -> 5m (level 4).
 */
export async function recordFailedLoginAttempt(
  request: RequestLike,
  email: string
): Promise<{ status: LoginLockoutStatus; setCookieHeader?: string; ip: string }> {
  const ip = extractClientIp(request);
  const ua = extractUserAgent(request);
  const { deviceId, setCookieHeader } = resolveGuardDeviceToken(request);

  if (!isDatabaseConfigured()) {
    return {
      status: {
        locked: false,
        retryAfterSeconds: 0,
        lockedUntil: null,
        lockLevel: 0,
        failedAttempts: 1,
        remainingAttempts: MAX_ATTEMPTS_BEFORE_LOCK - 1,
        maxAttemptsBeforeLock: MAX_ATTEMPTS_BEFORE_LOCK,
        nextLockSeconds: LOCKOUT_LADDER_SECONDS[0],
      },
      setCookieHeader,
      ip,
    };
  }

  const targets = buildLockKeys(ip, deviceId, email);
  const keys = targets.map((t) => t.lockKey);

  // Read highest current active state across all tracked keys so changing email/cookies cannot reset escalation
  const existing = await fastQuery<{
    failed_attempts: number;
    lock_level: number;
    is_stale: boolean;
  }>(
    `SELECT
       failed_attempts,
       lock_level,
       (last_failed_at < NOW() - INTERVAL '${STALE_RESET_HOURS} hours') AS is_stale
     FROM admin_login_lockouts
     WHERE lock_key = ANY($1::text[])`,
    [keys]
  );

  let prevFailed = 0;
  let prevLevel = 0;
  for (const row of existing.rows) {
    if (row.is_stale) continue;
    prevFailed = Math.max(prevFailed, Number(row.failed_attempts) || 0);
    prevLevel = Math.max(prevLevel, Number(row.lock_level) || 0);
  }

  const nextFailed = prevFailed + 1;
  let nextLevel = prevLevel;
  let lockSeconds = 0;

  if (prevLevel > 0) {
    // Already crossed the 5-attempt threshold previously -> escalate immediately: 1m -> 2m -> 5m
    nextLevel = Math.min(LOCKOUT_LADDER_SECONDS.length, prevLevel + 1);
    lockSeconds = durationForLevel(nextLevel);
  } else if (nextFailed >= MAX_ATTEMPTS_BEFORE_LOCK) {
    // Reached 5 failed attempts -> trigger Level 1 lockout (30s)
    nextLevel = 1;
    lockSeconds = durationForLevel(1);
  }

  const lockedUntil = lockSeconds > 0 ? new Date(Date.now() + lockSeconds * 1000) : null;

  await Promise.all(
    targets.map((t) =>
      fastQuery(
        `INSERT INTO admin_login_lockouts (
           lock_key, key_type, label, failed_attempts, lock_level, locked_until, last_failed_at, updated_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
         ON CONFLICT (lock_key) DO UPDATE SET
           label = EXCLUDED.label,
           failed_attempts = EXCLUDED.failed_attempts,
           lock_level = EXCLUDED.lock_level,
           locked_until = EXCLUDED.locked_until,
           last_failed_at = NOW(),
           updated_at = NOW()`,
        [t.lockKey, t.keyType, t.label, nextFailed, nextLevel, lockedUntil]
      )
    )
  );

  const reason =
    lockSeconds > 0
      ? `Sai tài khoản/mật khẩu lần thứ ${nextFailed} — khóa tạm ${formatDurationVi(lockSeconds)}`
      : `Sai email hoặc mật khẩu (lần ${nextFailed}/${MAX_ATTEMPTS_BEFORE_LOCK})`;

  await appendLoginLog({
    email,
    status: lockSeconds > 0 ? 'locked' : 'failed',
    reason,
    ipAddress: ip,
    userAgent: ua,
    failedAttempts: nextFailed,
    lockSeconds,
  });

  return {
    status: {
      locked: lockSeconds > 0,
      retryAfterSeconds: lockSeconds,
      lockedUntil: lockedUntil ? lockedUntil.toISOString() : null,
      lockLevel: nextLevel,
      failedAttempts: nextFailed,
      remainingAttempts: nextLevel > 0 ? 0 : Math.max(0, MAX_ATTEMPTS_BEFORE_LOCK - nextFailed),
      maxAttemptsBeforeLock: MAX_ATTEMPTS_BEFORE_LOCK,
      nextLockSeconds: durationForLevel(Math.min(LOCKOUT_LADDER_SECONDS.length, nextLevel + 1)),
    },
    setCookieHeader,
    ip,
  };
}

export async function recordBlockedLoginAttempt(
  request: RequestLike,
  email: string,
  status: LoginLockoutStatus
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const ip = extractClientIp(request);
  const ua = extractUserAgent(request);
  await appendLoginLog({
    email,
    status: 'locked',
    reason: `Đang bị khóa (cấp ${status.lockLevel}) — còn ${formatDurationVi(status.retryAfterSeconds)}`,
    ipAddress: ip,
    userAgent: ua,
    failedAttempts: status.failedAttempts,
    lockSeconds: status.retryAfterSeconds,
  });
}

export async function recordSuccessfulLogin(
  request: RequestLike,
  email: string
): Promise<{ setCookieHeader?: string }> {
  const ip = extractClientIp(request);
  const ua = extractUserAgent(request);
  const { deviceId, setCookieHeader } = resolveGuardDeviceToken(request);

  if (!isDatabaseConfigured()) {
    return { setCookieHeader };
  }

  const keys = buildLockKeys(ip, deviceId, email).map((k) => k.lockKey);

  await Promise.all([
    fastQuery('DELETE FROM admin_login_lockouts WHERE lock_key = ANY($1::text[])', [keys]),
    appendLoginLog({
      email,
      status: 'success',
      reason: 'Đăng nhập hệ thống thành công',
      ipAddress: ip,
      userAgent: ua,
      failedAttempts: 0,
      lockSeconds: 0,
    }),
  ]);

  return { setCookieHeader };
}

async function appendLoginLog(entry: {
  email: string;
  status: 'success' | 'failed' | 'locked';
  reason: string;
  ipAddress: string;
  userAgent: string;
  failedAttempts: number;
  lockSeconds: number;
}): Promise<void> {
  try {
    await fastQuery(
      `INSERT INTO admin_login_logs (
         email, status, reason, ip_address, user_agent, failed_attempts, lock_seconds, created_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
      [
        entry.email.slice(0, 254),
        entry.status,
        entry.reason.slice(0, 250),
        entry.ipAddress.slice(0, 120),
        entry.userAgent.slice(0, 500),
        entry.failedAttempts,
        entry.lockSeconds,
      ]
    );
    // Keep table lean: retain latest 500 audit records
    await fastQuery(
      `DELETE FROM admin_login_logs
       WHERE id NOT IN (
         SELECT id FROM admin_login_logs ORDER BY created_at DESC LIMIT 500
       )`
    ).catch(() => {});
  } catch (err) {
    console.error('Failed to record admin login log:', err instanceof Error ? err.message : err);
  }
}

export async function getAdminLoginSecurityReport(): Promise<{
  logs: AdminLoginLogItem[];
  activeLockouts: ActiveLockoutItem[];
  summary: {
    totalSuccess: number;
    totalFailed: number;
    totalLockedEvents: number;
    activeLockoutCount: number;
    lastSuccessAt: string | null;
    lastSuccessEmail: string | null;
    lastSuccessIp: string | null;
    lastSuccessUserAgent: string | null;
  };
}> {
  if (!isDatabaseConfigured()) {
    return {
      logs: [],
      activeLockouts: [],
      summary: {
        totalSuccess: 0,
        totalFailed: 0,
        totalLockedEvents: 0,
        activeLockoutCount: 0,
        lastSuccessAt: null,
        lastSuccessEmail: null,
        lastSuccessIp: null,
        lastSuccessUserAgent: null,
      },
    };
  }

  const [logsRes, lockoutsRes, statsRes] = await Promise.all([
    fastQuery<{
      id: number;
      email: string;
      status: 'success' | 'failed' | 'locked';
      reason: string;
      ip_address: string;
      user_agent: string;
      failed_attempts: number;
      lock_seconds: number;
      created_at: Date;
    }>(
      `SELECT id, email, status, reason, ip_address, user_agent, failed_attempts, lock_seconds, created_at
       FROM admin_login_logs
       ORDER BY created_at DESC
       LIMIT 150`
    ),
    fastQuery<{
      lock_key: string;
      key_type: string;
      label: string;
      failed_attempts: number;
      lock_level: number;
      locked_until: Date;
      retry_after_seconds: number;
      last_failed_at: Date;
    }>(
      `SELECT
         lock_key,
         key_type,
         label,
         failed_attempts,
         lock_level,
         locked_until,
         CEIL(EXTRACT(EPOCH FROM (locked_until - NOW())))::int AS retry_after_seconds,
         last_failed_at
       FROM admin_login_lockouts
       WHERE locked_until IS NOT NULL AND locked_until > NOW()
       ORDER BY locked_until DESC`
    ),
    fastQuery<{
      total_success: number;
      total_failed: number;
      total_locked: number;
    }>(
      `SELECT
         COUNT(*) FILTER (WHERE status = 'success')::int AS total_success,
         COUNT(*) FILTER (WHERE status = 'failed')::int AS total_failed,
         COUNT(*) FILTER (WHERE status = 'locked')::int AS total_locked
       FROM admin_login_logs`
    ),
  ]);

  const logs: AdminLoginLogItem[] = logsRes.rows.map((r) => ({
    id: Number(r.id),
    email: r.email || '',
    status: r.status,
    reason: r.reason || '',
    ipAddress: r.ip_address || '',
    userAgent: r.user_agent || '',
    failedAttempts: Number(r.failed_attempts) || 0,
    lockSeconds: Number(r.lock_seconds) || 0,
    createdAt: new Date(r.created_at).toISOString(),
  }));

  const activeLockouts: ActiveLockoutItem[] = lockoutsRes.rows.map((r) => ({
    lockKey: r.lock_key,
    keyType: r.key_type,
    label: r.label,
    failedAttempts: Number(r.failed_attempts) || 0,
    lockLevel: Number(r.lock_level) || 0,
    lockedUntil: new Date(r.locked_until).toISOString(),
    retryAfterSeconds: Math.max(1, Number(r.retry_after_seconds) || 1),
    lastFailedAt: new Date(r.last_failed_at).toISOString(),
  }));

  const lastSuccess = logs.find((l) => l.status === 'success') ?? null;
  const counts = statsRes.rows[0];

  return {
    logs,
    activeLockouts,
    summary: {
      totalSuccess: Number(counts?.total_success ?? 0),
      totalFailed: Number(counts?.total_failed ?? 0),
      totalLockedEvents: Number(counts?.total_locked ?? 0),
      activeLockoutCount: activeLockouts.length,
      lastSuccessAt: lastSuccess?.createdAt ?? null,
      lastSuccessEmail: lastSuccess?.email ?? null,
      lastSuccessIp: lastSuccess?.ipAddress ?? null,
      lastSuccessUserAgent: lastSuccess?.userAgent ?? null,
    },
  };
}

export async function unlockLoginLockout(lockKey: string): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (lockKey === '__all__') {
    await fastQuery('DELETE FROM admin_login_lockouts');
    return;
  }
  await fastQuery('DELETE FROM admin_login_lockouts WHERE lock_key = $1', [lockKey]);
}
