import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site-config';
import { getPublicProjects, getPublicSettings } from '@/lib/api';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getPublicSettings();
  if (settings?.publicVisibility === false) return [];
  const base = settings?.canonicalUrl?.replace(/\/$/, '') || getSiteUrl();
  const now = new Date();

  const buildAlternates = (routePath: string) => {
    const fullUrl = routePath === '/' ? base : `${base}${routePath}`;
    return {
      languages: {
        'vi-VN': fullUrl,
        'en-US': fullUrl,
      },
    };
  };

  // Single-page portfolio entry containing both Projects (#projects) and Contact (#contact)
  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
      alternates: buildAlternates('/'),
    },
  ];

  // Include active public project detail pages when enabled
  const validProjects = (await getPublicProjects()).filter(
    (project) => !project.underConstruction && !project.comingSoon && project.detailEnabled
  );

  const projectEntries: MetadataRoute.Sitemap = validProjects.map((p) => ({
    url: `${base}/projects/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.85,
    alternates: buildAlternates(`/projects/${p.slug}`),
  }));

  return [...staticEntries, ...projectEntries];
}
