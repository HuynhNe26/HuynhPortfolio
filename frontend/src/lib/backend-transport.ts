import 'server-only';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { BackendRequest, BackendResponse } from '../../../backend/src/server';

let devEnvLoaded = false;

function ensureDevBackendEnv(): void {
  if (devEnvLoaded || process.env.NODE_ENV === 'production') return;
  devEnvLoaded = true;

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
  const { handleRequest } = await import('../../../backend/src/server');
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
  let body: string | undefined;
  let headersSent = false;
  const headers = new Headers();
  const outgoing: BackendResponse = {
    get headersSent() {
      return headersSent;
    },
    setHeader(name, value) {
      headers.set(name, value);
    },
    writeHead(code, outputHeaders) {
      status = code;
      for (const [name, value] of Object.entries(outputHeaders)) {
        headers.set(name, value);
      }
      headersSent = true;
    },
    end(content) {
      body = content;
    },
  };

  request.signal?.throwIfAborted();
  await handleRequest(incoming, outgoing);
  return new Response(body, { status, headers });
}

function isLocalhostUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url);
}

export async function requestBackend(path: string, init?: RequestInit): Promise<Response> {
  ensureDevBackendEnv();

  const configuredUrl = process.env.BACKEND_URL?.trim().replace(/\/+$/, '');
  const isProdOrNetlify =
    process.env.NODE_ENV === 'production' || process.env.NETLIFY === 'true';

  // Use remote BACKEND_URL if set (except ignore localhost URLs in production/Netlify)
  if (configuredUrl && !(isProdOrNetlify && isLocalhostUrl(configuredUrl))) {
    try {
      return await fetch(`${configuredUrl}${path}`, init);
    } catch (err) {
      // In local development, if standalone backend port 4000 isn't running, fall through to embedded handler!
      if (isProdOrNetlify || !isLocalhostUrl(configuredUrl)) {
        throw err;
      }
    }
  }

  const databaseConfigured = Boolean((process.env.DATABASE_URL || process.env.POSTGRES_URL)?.trim());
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
      { error: 'Database is not configured yet.', code: 'DATABASE_NOT_CONFIGURED' },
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
