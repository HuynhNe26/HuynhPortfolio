import { revalidateTag } from 'next/cache';
import { PROFILE_CACHE_TAG, PROJECTS_CACHE_TAG, SETTINGS_CACHE_TAG } from '@/lib/api';
import { requestBackend } from '@/lib/backend-transport';
import { defaultProfile, defaultProjects } from '@/lib/types';

export const runtime = 'nodejs';

function publicFallback(path: string[]) {
  const headers = { 'Cache-Control': 'no-store' };
  if (path[0] === 'projects' && path.length === 1) {
    return Response.json(defaultProjects, { headers });
  }
  if (path[0] === 'projects' && path.length === 2) {
    const found = defaultProjects.find((project) => project.slug === path[1] || project._id === path[1]);
    if (found) return Response.json(found, { headers });
  }
  if (path[0] === 'profile' && path.length === 1) {
    return Response.json(defaultProfile, { headers });
  }
  if (path[0] === 'auth' && path[1] === 'session') {
    return Response.json({ authenticated: false }, { headers });
  }
}

async function proxy(request: Request, context: { params: Promise<{ path: string[]; }>; }) {
  const { path } = await context.params;
  const allowed = ['auth', 'admin', 'contact', 'projects', 'profile', 'health', 'media', 'settings', 'visits'];

  if (!allowed.includes(path[0]) || path.some((part) => !/^[a-zA-Z0-9-]+$/.test(part))) {
    return Response.json({
      error: 'Endpoint not found.'
    }, {
      status: 404
    });
  }

  const headers = new Headers();

  for (const key of [
    'content-type',
    'cookie',
    'host',
    'x-forwarded-host',
    'x-forwarded-proto',
    'x-forwarded-for',
    'x-real-ip',
    'x-nf-client-connection-ip',
    'cf-connecting-ip',
    'user-agent',
    'referer',
    'sec-fetch-site',
  ]) {
    const value = request.headers.get(key);

    if (value) {
      headers.set(key, value);
    }
  }

  // Derive and forward client origin to backend for CSRF validation
  const rawOriginHeader = request.headers.get('origin');
  let origin = rawOriginHeader && rawOriginHeader !== 'null' ? rawOriginHeader : null;
  if (!origin) {
    const referer = request.headers.get('referer');
    if (referer) {
      try {
        origin = new URL(referer).origin;
      } catch {
        // ignore
      }
    }
  }
  if (!origin) {
    const host = request.headers.get('host');
    const proto = request.headers.get('x-forwarded-proto') || 'http';
    if (host) {
      origin = `${proto}://${host}`;
    }
  }
  if (!origin && process.env.APP_URL) {
    try {
      origin = new URL(process.env.APP_URL).origin;
    } catch {
      // ignore
    }
  }
  if (!origin) {
    origin = 'http://localhost:3000';
  }

  headers.set('origin', origin);

  let body: Uint8Array | undefined;

  if (request.method !== 'GET' && request.body) {
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;

    while (true) {
      const result = await reader.read();

      if (result.done) {
        break;
      }

      size += result.value.byteLength;

      if (size > 4 * 1024 * 1024) {
        await reader.cancel();
        return Response.json({
          error: 'The submitted content is too large.'
        }, {
          status: 413
        });
      }

      chunks.push(result.value);
    }

    body = Buffer.concat(chunks);
  }

  try {
    const reqUrl = new URL(request.url);
    const joinedPath = path.join('/');
    let forwardedSearch = '';
    if (request.method === 'GET' && joinedPath === 'admin/messages' && reqUrl.searchParams.get('include') === 'notifications') {
      forwardedSearch = '?include=notifications';
    } else if (request.method === 'GET' && joinedPath === 'auth/login-status') {
      const emailParam = reqUrl.searchParams.get('email');
      if (emailParam) {
        forwardedSearch = `?email=${encodeURIComponent(emailParam)}`;
      }
    }
    const upstream = await requestBackend('/api/' + joinedPath + forwardedSearch, {
      method: request.method,
      headers,
      body: body as BodyInit | undefined,
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });
    if (upstream.status === 503 && request.method === 'GET') {
      const fallback = publicFallback(path);
      if (fallback) return fallback;
    }
    if (upstream.ok && request.method !== 'GET' && path[0] === 'admin') {
      if (path[1] === 'projects') revalidateTag(PROJECTS_CACHE_TAG, { expire: 0 });
      if (path[1] === 'profile') revalidateTag(PROFILE_CACHE_TAG, { expire: 0 });
      if (path[1] === 'settings' || path[1] === 'popup' || path[1] === 'seasonal' || path[1] === 'auto-reply') {
        for (const tag of [SETTINGS_CACHE_TAG, PROFILE_CACHE_TAG, PROJECTS_CACHE_TAG]) revalidateTag(tag, { expire: 0 });
      }
    }
    const responseHeaders = new Headers({
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    if (upstream.ok && path[0] === 'media') {
      responseHeaders.set('Content-Type', upstream.headers.get('content-type') || 'application/octet-stream');
      responseHeaders.set('X-Content-Type-Options', 'nosniff');
      responseHeaders.set('Cache-Control', 'public, max-age=86400, immutable');
    }
    const setCookies =
      typeof upstream.headers.getSetCookie === 'function'
        ? upstream.headers.getSetCookie()
        : [];
    if (setCookies.length > 0) {
      for (const c of setCookies) {
        responseHeaders.append('set-cookie', c);
      }
    } else {
      const cookie = upstream.headers.get('set-cookie');
      if (cookie) {
        responseHeaders.set('set-cookie', cookie);
      }
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch {
    if (request.method === 'GET') {
      const fallback = publicFallback(path);
      if (fallback) return fallback;
    }

    return Response.json({
      error: 'The service is temporarily unavailable. Please try again later.'
    }, {
      status: 503
    });
  }
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE };
