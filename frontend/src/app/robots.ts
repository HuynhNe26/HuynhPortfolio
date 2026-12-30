import type { MetadataRoute } from 'next';
import { getPublicSettings } from '@/lib/api';
import { mergeAiSearchConfig } from '@/lib/ai-search';
import { getSiteUrl } from '@/lib/site-config';

const PUBLIC_ALLOW = [
  '/',
  '/llms.txt',
  '/llms-full.txt',
  '/projects/',
  '/og-image.png',
  '/icon.svg',
];

const PRIVATE_DISALLOW = ['/admin', '/admin/', '/api', '/api/', '/_next/', '/private/'];

const CORE_SEO_PATHS = ['/'];
const AI_ALLOW_PATHS = ['/', '/llms.txt', '/llms-full.txt'];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getPublicSettings().catch(() => null);
  const base = settings?.canonicalUrl?.replace(/\/$/, '') || getSiteUrl();
  const ai = mergeAiSearchConfig(settings?.aiSearchConfig);

  const botGroups: Array<{ allowed: boolean; bots: string[] }> = [
    { allowed: ai.enabled && ai.allowOpenAI, bots: ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot'] },
    { allowed: ai.enabled && ai.allowPerplexity, bots: ['PerplexityBot', 'Perplexity-User'] },
    { allowed: ai.enabled && ai.allowClaude, bots: ['ClaudeBot', 'Claude-Web', 'anthropic-ai'] },
    { allowed: ai.enabled && ai.allowGoogleAI, bots: ['Google-Extended', 'GoogleOther'] },
    { allowed: ai.enabled && ai.allowOtherAI, bots: ['Applebot-Extended', 'DuckAssistBot', 'Meta-ExternalAgent', 'Amazonbot'] },
  ];

  const aiRules: MetadataRoute.Robots['rules'] = botGroups.flatMap((group) =>
    group.bots.map((bot) =>
      group.allowed
        ? { userAgent: bot, allow: AI_ALLOW_PATHS, disallow: PRIVATE_DISALLOW }
        : { userAgent: bot, disallow: '/' }
    )
  );

  return {
    rules: [
      {
        userAgent: '*',
        allow: ai.enabled ? PUBLIC_ALLOW : PUBLIC_ALLOW.filter((p) => !p.startsWith('/llms')),
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: 'Googlebot',
        allow: ai.enabled ? AI_ALLOW_PATHS : CORE_SEO_PATHS,
        disallow: ['/admin', '/admin/', '/api', '/api/'],
      },
      {
        userAgent: 'Googlebot-Image',
        allow: [
          '/',
          '/projects/',
          '/og-image.png',
          '/icon.svg',
        ],
        disallow: ['/admin', '/admin/', '/certificates/', '/cv/'],
      },
      {
        userAgent: 'Bingbot',
        allow: ai.enabled ? AI_ALLOW_PATHS : CORE_SEO_PATHS,
        disallow: ['/admin', '/admin/', '/api', '/api/'],
      },
      {
        userAgent: 'Applebot',
        allow: ai.enabled ? AI_ALLOW_PATHS : CORE_SEO_PATHS,
        disallow: ['/admin', '/admin/', '/api', '/api/'],
      },
      ...aiRules,
      {
        userAgent: 'Baiduspider',
        allow: CORE_SEO_PATHS,
        disallow: ['/admin', '/admin/', '/api', '/api/'],
      },
      {
        userAgent: 'YandexBot',
        allow: CORE_SEO_PATHS,
        disallow: ['/admin', '/admin/', '/api', '/api/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
