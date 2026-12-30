import 'server-only';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { BackendRequest, BackendResponse } from '../../../backend/src/server';

type GlobalTransportState = {
  devEnvLoaded: boolean;
  localBackendDownUntil: number;
  embeddedHandler?: (req: BackendRequest, res: BackendResponse) => Promise<void>;
};

const globalTransport = globalThis as typeof globalThis & { __hhTransportState?: GlobalTransportState };
const transportState: GlobalTransportState = (globalTransport.__hhTransportState ??= {
  devEnvLoaded: false,
  localBackendDownUntil: 0,
});

// Reset stale dev caches whenever this module reloads via HMR
if (process.env.NODE_ENV !== 'production') {
  transportState.localBackendDownUntil = 0;
  transportState.embeddedHandler = undefined;
}

function isConnectionRefusedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: string; cause?: { code?: string }; message?: string };
  const code = e.code || e.cause?.code || '';
  if (code === 'ECONNREFUSED' || code === 'ENOTFOUND' || code === 'EHOSTUNREACH') {
    return true;
  }
  const msg = String(e.message || '').toLowerCase();
  return msg.includes('econnrefused');
}

function ensureDevBackendEnv(): void {
  if (transportState.devEnvLoaded || process.env.NODE_ENV === 'production') return;
  transportState.devEnvLoaded = true;

  const candidates = [
    resolve(process.cwd(), '../backend/.env'),
    resolve(process.cwd(), 'backend/.env'),
  ];

  for (const envPath of candidates) {
    if (!existsSync(envPath)) continue;
    try {
      const raw = readFileSync(envPath, 'utf8');
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
      break;
    } catch {
      // ignore local .env read errors
    }
  }
}

async function embeddedRequest(path: string, init?: RequestInit): Promise<Response> {
  ensureDevBackendEnv();
  const handleRequest =
    process.env.NODE_ENV === 'production'
      ? (transportState.embeddedHandler ??= (await import('../../../backend/src/server')).handleRequest)
      : (await import('../../../backend/src/server')).handleRequest;
  const request = new Request(`http://localhost${path}`, init);
  const incoming: BackendRequest = {
    method: request.method,
    url: path,
    headers: Object.fromEntries(request.headers.entries()),
    async *[Symbol.asyncIterator]() {
      if (request.body) {
        const body = await request.arrayBuffer();
        yield new Uint8Array(body);
      }
    },
  };

  let status = 200;
  let body: BodyInit | undefined;
  let headersSent = false;
  const headers = new Headers();
  const outgoing: BackendResponse = {
    get headersSent() {
      return headersSent;
    },
    setHeader(name, value) {
      if (Array.isArray(value)) {
        for (const item of value) {
          headers.append(name, item);
        }
      } else if (name.toLowerCase() === 'set-cookie') {
        headers.append(name, value);
      } else {
        headers.set(name, value);
      }
    },
    writeHead(code, outputHeaders) {
      status = code;
      for (const [name, value] of Object.entries(outputHeaders)) {
        headers.set(name, value);
      }
      headersSent = true;
    },
    end(content) {
      body = content instanceof Uint8Array ? new Uint8Array(content) : content;
    },
  };

  request.signal?.throwIfAborted();
  await handleRequest(incoming, outgoing);
  return new Response(body, { status, headers });
}

function isLocalhostUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(url);
}

function isNetlifyRuntime(): boolean {
  return Boolean(
    process.env.NETLIFY ||
      process.env.NETLIFY_LOCAL ||
      process.env.SITE_ID ||
      process.env.SITE_NAME ||
      process.env.DEPLOY_URL ||
      process.env.DEPLOY_PRIME_URL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME
  );
}

function shouldBypassExternalBackend(configuredUrl: string, init?: RequestInit, isProdOrNetlify?: boolean): boolean {
  if (isProdOrNetlify && isLocalhostUrl(configuredUrl)) {
    return true;
  }

  // When running full-stack on Netlify, frontend & backend share the same Next.js serverless runtime.
  // Ignore BACKEND_URL unless EXTERNAL_BACKEND_URL is explicitly opted in.
  if (isNetlifyRuntime() && !process.env.EXTERNAL_BACKEND_URL?.trim()) {
    return true;
  }

  try {
    const targetHost = new URL(configuredUrl).host.toLowerCase();

    // Prevent proxying to dead placeholder or self-hosted Netlify domains
    if (targetHost.endsWith('.netlify.app')) {
      return true;
    }

    const requestHeaders = new Headers(init?.headers);
    const incomingHost = (
      requestHeaders.get('x-forwarded-host') ||
      requestHeaders.get('host') ||
      ''
    ).toLowerCase();
    if (incomingHost && targetHost === incomingHost) {
      return true;
    }

    const incomingOrigin = requestHeaders.get('origin');
    if (incomingOrigin) {
      try {
        if (new URL(incomingOrigin).host.toLowerCase() === targetHost) {
          return true;
        }
      } catch {
        // ignore invalid origin
      }
    }

    for (const selfRaw of [
      process.env.APP_URL,
      process.env.NEXT_PUBLIC_SITE_URL,
      process.env.URL,
      process.env.DEPLOY_PRIME_URL,
      process.env.DEPLOY_URL,
    ]) {
      if (!selfRaw) continue;
      try {
        if (new URL(selfRaw).host.toLowerCase() === targetHost) {
          return true;
        }
      } catch {
        // ignore
      }
    }
  } catch {
    return true;
  }

  return false;
}

function hasConfiguredDatabase(): boolean {
  return Boolean(
    (
      process.env.DATABASE_URL ||
      process.env.NETLIFY_DATABASE_URL ||
      process.env.NETLIFY_DATABASE_URL_UNPOOLED ||
      process.env.POSTGRES_URL
    )?.trim()
  );
}

export async function requestBackend(path: string, init?: RequestInit): Promise<Response> {
  ensureDevBackendEnv();

  const configuredUrl = (
    process.env.EXTERNAL_BACKEND_URL ||
    process.env.BACKEND_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const isProdOrNetlify = process.env.NODE_ENV === 'production' || isNetlifyRuntime();

  // Only call an external backend URL when explicitly external and not self/Netlify/localhost-in-prod
  if (configuredUrl && !shouldBypassExternalBackend(configuredUrl, init, isProdOrNetlify)) {
    const isLocalTarget = isLocalhostUrl(configuredUrl);
    const hasExplicitExternal = Boolean(process.env.EXTERNAL_BACKEND_URL?.trim());
    const skipDeadLocal = isLocalTarget && !hasExplicitExternal && Date.now() < transportState.localBackendDownUntil;

    if (!skipDeadLocal) {
      // Rewrite localhost -> 127.0.0.1 to avoid Windows IPv6 ::1 fallback stalls
      const fetchBase = isLocalTarget
        ? configuredUrl
            .replace(/^(https?:\/\/)localhost(?::|\/|$)/i, '$1127.0.0.1:')
            .replace(/127\.0\.0\.1:(\/|$)/, '127.0.0.1$1')
        : configuredUrl;
      try {
        const upstream = await fetch(`${fetchBase}${path}`, init);
        const contentType = upstream.headers.get('content-type') || '';
        // If upstream returned a non-JSON 404 (e.g. a dead host page), fall back to embedded backend
        if (!(upstream.status === 404 && !contentType.includes('application/json'))) {
          return upstream;
        }
      } catch (err) {
        // Only cache as unavailable when the local port actually refused TCP connection
        if (isLocalTarget && !hasExplicitExternal && isConnectionRefusedError(err)) {
          transportState.localBackendDownUntil = Date.now() + 15_000;
        }
        // Fall through to embedded handler when standalone backend isn't reachable
        if (hasExplicitExternal) {
          throw err;
        }
      }
    }
  }

  const databaseConfigured = hasConfiguredDatabase();
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());

  if (!databaseConfigured && !isProdOrNetlify) {
    try {
      return await fetch(`http://127.0.0.1:4000${path}`, init);
    } catch {
      if (resendConfigured || path.startsWith('/api/auth/') || path === '/api/health') {
        return embeddedRequest(path, init);
      }
    }
  }

  if (!databaseConfigured && !resendConfigured && path.split('?')[0] !== '/api/health') {
    return Response.json(
      {
        error:
          'Hệ thống chưa được cấu hình biến môi trường DATABASE_URL (hoặc RESEND_API_KEY) trên Netlify.',
        code: 'DATABASE_NOT_CONFIGURED',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const signal = init?.signal;
  signal?.throwIfAborted();
  const pending = embeddedRequest(path, init);
  if (!signal) {
    return pending;
  }

  let abort = () => {};
  try {
    return await Promise.race([
      pending,
      new Promise<never>((_, reject) => {
        abort = () => reject(signal.reason);
        signal.addEventListener('abort', abort, { once: true });
        if (signal.aborted) {
          abort();
        }
      }),
    ]);
  } finally {
    signal.removeEventListener('abort', abort);
  }
}
