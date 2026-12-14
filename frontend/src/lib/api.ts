import 'server-only';
import { unstable_cache } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { requestBackend } from './backend-transport';
import type { Profile, Project, ProjectListItem, ProjectLocalization } from './types';
import { defaultProfile, defaultProjects } from './types';

export const PROFILE_CACHE_TAG = 'portfolio-public-profile-v3';
export const PROJECTS_CACHE_TAG = 'portfolio-public-projects-v3';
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
      signal: AbortSignal.timeout(authenticated ? 5000 : 2500),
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

function resolveLiveUrl(dbLiveUrl?: string, fallbackLiveUrl?: string): string {
  const trimmed = dbLiveUrl?.trim() || '';
  if (!trimmed || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(trimmed)) {
    return fallbackLiveUrl || '';
  }
  return trimmed;
}

export const getPublicProfile = cache(async (): Promise<Profile> => {
  await connection();
  try {
    const profile = await cachedProfile();
    return profile
      ? { ...profile, resumeUrl: profile.resumeUrl || defaultProfile.resumeUrl }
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
    fetchedProjects = [];
  }

  const seenSlugs = new Set(fetchedProjects.map((project) => project.slug));
  const missingDefaults = defaultProjects.filter((project) => !seenSlugs.has(project.slug));

  return [...fetchedProjects, ...missingDefaults]
    .filter((project) => !EXCLUDED_PROJECT_SLUGS.has(project.slug))
    .map((project) => {
      const fallback = defaultProjects.find((item) => item.slug === project.slug);
      return {
        ...project,
        coverUrl: project.coverUrl?.trim() || fallback?.coverUrl || '',
        liveUrl: resolveLiveUrl(project.liveUrl, fallback?.liveUrl),
      };
    })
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
      zh: projectListTranslation(translations.zh),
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
    const project = await cachedProject(slug);
    return {
      ...fallback,
      ...project,
      coverUrl: project.coverUrl?.trim() || fallback?.coverUrl || '',
      liveUrl: resolveLiveUrl(project.liveUrl, fallback?.liveUrl),
      gallery: project.gallery?.length ? project.gallery : fallback?.gallery,
      features: project.features?.length ? project.features : fallback?.features,
      chapters: project.chapters?.length ? project.chapters : fallback?.chapters,
    };
  } catch (error) {
    if (fallback) return fallback;
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function requireAdmin(): Promise<void> {
  try {
    await api('/auth/session', true);
  } catch {
    redirect('/admin/login');
  }
}
