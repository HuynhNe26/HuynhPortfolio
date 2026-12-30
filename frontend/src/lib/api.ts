import 'server-only';
import { unstable_cache } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { requestBackend } from './backend-transport';
import type { Profile, Project, ProjectListItem, ProjectLocalization } from './types';
import type { PopupAnnouncementItem } from './popup-defaults';
import type { SeasonalConfig } from './seasonal-themes';
import type { AiSearchConfig } from './ai-search';
import { defaultProfile, defaultProjects } from './types';

export const PROFILE_CACHE_TAG = 'portfolio-public-profile-v3';
export const PROJECTS_CACHE_TAG = 'portfolio-public-projects-v4';
const CACHE_SECONDS = 60;

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T>(path: string, authenticated = false): Promise<T> {
  const headers: Record<string, string> = {};
  if (authenticated) {
    headers.Cookie = (await cookies()).toString();
  }

  let response: Response;
  try {
    response = await requestBackend('/api' + path, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(authenticated ? 15000 : 7000),
    });
  } catch {
    throw new ApiError(503, 'The content service is unavailable.');
  }

  if (!response.ok) {
    throw new ApiError(response.status, 'Unable to load this content.');
  }

  return response.json() as Promise<T>;
}

const EXCLUDED_PROJECT_SLUGS = new Set(['skyroute-aviation-ops', 'medicare-ai-triage']);

const cachedProfile = unstable_cache(
  () => api<Profile | null>('/profile'),
  [PROFILE_CACHE_TAG],
  { tags: [PROFILE_CACHE_TAG], revalidate: CACHE_SECONDS },
);

const cachedProjects = unstable_cache(
  () => api<Project[]>('/projects'),
  [PROJECTS_CACHE_TAG, 'list'],
  { tags: [PROJECTS_CACHE_TAG], revalidate: CACHE_SECONDS },
);

const cachedProject = unstable_cache(
  (slug: string) => api<Project>('/projects/' + encodeURIComponent(slug)),
  [PROJECTS_CACHE_TAG, 'detail'],
  { tags: [PROJECTS_CACHE_TAG], revalidate: CACHE_SECONDS },
);

export const SETTINGS_CACHE_TAG = 'portfolio-public-settings';
export type PortfolioSettings = {
  siteTitle: string;
  seoDescription: string;
  canonicalUrl?: string;
  publicVisibility: boolean;
  contactEmail?: string;
  popupEnabled?: boolean;
  popupDelaySeconds?: number;
  popupAutoAdvanceSeconds?: number;
  popupVideoUrl?: string;
  popupItems?: PopupAnnouncementItem[];
  seasonalConfig?: SeasonalConfig;
  aiSearchConfig?: AiSearchConfig;
};

export const getPublicSettings = cache(unstable_cache(
  async () => api<PortfolioSettings | null>('/settings').catch(() => null),
  [SETTINGS_CACHE_TAG], { tags: [SETTINGS_CACHE_TAG], revalidate: CACHE_SECONDS },
));

export function resolveProject(project: Project): Project {
  const original = defaultProjects.find((item) => item.slug === project.slug);
  // A missing column is legacy data. Explicit empty lists and links are editorial choices.
  return {
    ...project,
    gallery: project.gallery ?? original?.gallery ?? [],
    features: project.features ?? original?.features ?? [],
    chapters: project.chapters ?? original?.chapters ?? [],
    liveUrl: project.liveUrl ?? '',
    coverUrl: project.coverUrl || original?.coverUrl || '',
  };
}

export type AdminDashboardCounts = {
  projects: number;
  messages: number;
  unread: number;
  media: number;
  visits: number;
  todayVisits: number;
};

export const getAdminDashboard = cache(async (): Promise<AdminDashboardCounts> =>
  api<AdminDashboardCounts>('/admin/dashboard', true)
);

export const getAdminProjects = cache(async () =>
  (await api<Project[]>('/admin/projects', true)).map(resolveProject)
);

export const getPublicProfile = cache(async (): Promise<Profile> => {
  await connection();
  try {
    const profile = await cachedProfile();
    return profile
      ? { ...defaultProfile, ...profile }
      : defaultProfile;
  } catch {
    return defaultProfile;
  }
});

export const getPublicProjects = cache(async (): Promise<Project[]> => {
  await connection();
  let fetchedProjects: Project[];
  try {
    fetchedProjects = await cachedProjects();
  } catch {
    fetchedProjects = defaultProjects;
  }

  return fetchedProjects
    .filter((project) => project.published && !EXCLUDED_PROJECT_SLUGS.has(project.slug))
    .map(resolveProject)
    .sort((first, second) => {
      const orderDifference = (first.order ?? 99) - (second.order ?? 99);
      if (orderDifference !== 0) return orderDifference;
      return Number(second.slug === 'wedding-hien-huy') - Number(first.slug === 'wedding-hien-huy');
    });
});

function projectListTranslation(translation?: ProjectLocalization) {
  if (!translation) return undefined;
  const { title, summary, category, role, timeline, features } = translation;
  return { title, summary, category, role, timeline, features };
}

export function projectListItem(project: Project): ProjectListItem {
  const { chapters, gallery, problem, approach, outcome, translations, ...item } = project;
  return {
    ...item,
    translations: translations && {
      en: projectListTranslation(translations.en),
    },
  };
}

export async function publicContent() {
  const [profile, projects] = await Promise.all([getPublicProfile(), getPublicProjects()]);
  return { profile, projects, unavailable: false };
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (EXCLUDED_PROJECT_SLUGS.has(slug)) {
    return null;
  }

  await connection();
  const fallback = defaultProjects.find((project) => project.slug === slug);
  try {
    return resolveProject(await cachedProject(slug));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    if (fallback?.published) return fallback;
    throw error;
  }
}

export const requireAdmin = cache(async (): Promise<void> => {
  try {
    await api('/auth/session', true);
  } catch {
    redirect('/admin/login');
  }
});
