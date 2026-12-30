import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';
import { Writable } from 'node:stream';
import { closeDatabase } from '../src/database.js';
import { DEFAULT_POPUP_ITEMS } from '../src/popup-defaults.js';
import { handleRequest, server } from '../src/server.js';
import { popupSettingsSchema } from '../src/validation.js';

const base = 'http://localhost';

before(() => {
  delete process.env.DATABASE_URL;
  delete process.env.NETLIFY_DATABASE_URL;
  delete process.env.NETLIFY_DATABASE_URL_UNPOOLED;
  delete process.env.POSTGRES_URL;
  delete process.env.MONGODB_URI;
  process.env.APP_URL = 'http://localhost:3000';
});

after(async () => {
  server.close();
  await closeDatabase();
});

async function request(url: string, init: RequestInit = {}) {
  const incoming = new IncomingMessage(new Socket());
  incoming.url = new URL(url).pathname;
  incoming.method = init.method || 'GET';
  incoming.headers = Object.fromEntries(new Headers(init.headers).entries());
  incoming.push(init.body ? Buffer.from(String(init.body)) : null);
  if (init.body) incoming.push(null);

  const chunks: Buffer[] = [];
  const res = new ServerResponse(incoming);
  res.assignSocket(
    Object.assign(new Writable({
      write(chunk, _encoding, callback) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        callback();
      },
    }), {
      remoteAddress: '127.0.0.1',
      destroy() {},
      cork() {},
      uncork() {},
    }) as unknown as Socket
  );

  await handleRequest(incoming, res);
  const raw = Buffer.concat(chunks).toString('utf8');
  const body = raw.includes('\r\n\r\n') ? raw.split('\r\n\r\n').slice(1).join('\r\n\r\n') : '';
  return {
    status: res.statusCode,
    json: async () => JSON.parse(body),
  };
}

test('DEFAULT_POPUP_ITEMS marks all video slides as Giao diện dự kiến and limits mystery reveal to ExamPlatform only', () => {
  assert.equal(DEFAULT_POPUP_ITEMS.length, 6);

  const videoSlides = DEFAULT_POPUP_ITEMS.filter((item) => item.mediaType === 'video');
  assert.equal(videoSlides.length, 3);
  for (const slide of videoSlides) {
    assert.match(slide.badgeVi, /Giao diện dự kiến/i);
    assert.match(slide.badgeEn, /Expected Interface/i);
    assert.match(slide.titleVi, /dự kiến/i);
    assert.ok(slide.videoUrl && slide.videoUrl.startsWith('/videos/'));
  }

  const examMystery = DEFAULT_POPUP_ITEMS.find((item) => item.id === 'mystery-examplatform-redesign');
  assert.ok(examMystery, 'Expected ExamPlatform mystery reveal slide');
  assert.equal(examMystery.mediaType, 'image');
  assert.match(examMystery.titleVi, /ExamPlatform/);
  assert.doesNotMatch(`${examMystery.titleVi} ${examMystery.descVi}`, /TicketConcert|COLORBOX/i);
  assert.doesNotMatch(`${examMystery.titleEn} ${examMystery.descEn}`, /TicketConcert|COLORBOX/i);
  assert.equal(examMystery.imageUrlVi, '/images/mystery-examplatform-teaser-vi.jpg');
  assert.equal(examMystery.imageUrlEn, '/images/mystery-examplatform-teaser-en.jpg');
});

test('popupSettingsSchema validates DEFAULT_POPUP_ITEMS including query strings and rejects unsafe URLs', () => {
  const validPayload = {
    popupEnabled: true,
    popupDelaySeconds: 1,
    popupAutoAdvanceSeconds: 7,
    popupVideoUrl: '/videos/portfolio-preview.mp4?v=2',
    popupItems: DEFAULT_POPUP_ITEMS,
  };
  const parsed = popupSettingsSchema.safeParse(validPayload);
  assert.equal(parsed.success, true);

  for (const badUrl of ['javascript:alert(1)', 'http://insecure.example/video.mp4', '//evil.example/x.png']) {
    const bad = popupSettingsSchema.safeParse({
      ...validPayload,
      popupItems: [
        {
          ...DEFAULT_POPUP_ITEMS[0],
          videoUrl: badUrl,
        },
      ],
    });
    assert.equal(bad.success, false, `Should reject unsafe URL: ${badUrl}`);
  }

  const outOfRange = popupSettingsSchema.safeParse({
    ...validPayload,
    popupAutoAdvanceSeconds: 1,
  });
  assert.equal(outOfRange.success, false);
});

test('admin popup endpoints require authentication', async () => {
  assert.equal((await request(`${base}/api/admin/popup`)).status, 401);
  const putRes = await request(`${base}/api/admin/popup`, {
    method: 'PUT',
    headers: {
      Origin: 'http://localhost:3000',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      popupEnabled: true,
      popupDelaySeconds: 1,
      popupAutoAdvanceSeconds: 7,
      popupVideoUrl: '/videos/portfolio-preview.mp4',
      popupItems: DEFAULT_POPUP_ITEMS,
    }),
  });
  assert.equal(putRes.status, 401);
});
