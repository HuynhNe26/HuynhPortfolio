import { CLIENT_FRIENDLY_NARRATIVES } from '@/lib/case-study-content';
import { getEditableProjectTranslation, getLocalizedProject, isPublicLiveUrl, isRealWorldProject } from '@/lib/project-translations';
import { defaultProjects, type Project, type ProjectChapterLocalization, type ProjectFeature, type ProjectLocalization, type ScreenshotItem } from '@/lib/types';

export type Language = 'vi' | 'en';
export type Pair<T> = Record<Language, T>;
export type Text = Pick<
  Project,
  'title' | 'category' | 'summary' | 'role' | 'timeline' | 'problem' | 'approach' | 'outcome'
> & { tagline: string };
type PhotoText = Required<Omit<ScreenshotItem, 'url'>>;
type FeatureText = Required<Omit<ProjectFeature, 'id' | 'screenshotUrl'>>;
type ChapterText = { title: string; content: string; technicalNotes: string };

// Keep translations paired with their source rows as the author inserts, moves, and deletes items.
export type Photo = Pair<PhotoText> & { id: string; url: string };
export type Feature = Pair<FeatureText> & { id: string; url: string; showImage: boolean };
export type Chapter = Pair<ChapterText> & { id: string; number: string; photos: Photo[] };

function photoText(item?: Partial<PhotoText>): PhotoText {
  return { alt: item?.alt ?? '', caption: item?.caption ?? '', description: item?.description ?? '' };
}

export function photo(url = '', id: string = crypto.randomUUID(), vi?: Partial<PhotoText>, en?: Partial<PhotoText>): Photo {
  return { id, url, vi: photoText(vi), en: photoText(en) };
}

function featureText(item?: Partial<ProjectFeature>): FeatureText {
  return {
    title: item?.title ?? '',
    description: item?.description ?? '',
    category: item?.category ?? '',
    screenshotAlt: item?.screenshotAlt ?? '',
    screenshotCaption: item?.screenshotCaption ?? '',
  };
}

export function feature(id: string = crypto.randomUUID(), vi?: ProjectFeature, en?: Partial<ProjectFeature>, defaultShowImage = true): Feature {
  const url = vi?.screenshotUrl ?? '';
  return {
    id,
    url,
    showImage: Boolean(url) || defaultShowImage,
    vi: featureText(vi),
    en: featureText(en),
  };
}

function chapterText(item?: ProjectChapterLocalization): ChapterText {
  return { title: item?.title ?? '', content: item?.content ?? '', technicalNotes: item?.technicalNotes?.join('\n') ?? '' };
}

export function chapter(index: number, vi?: NonNullable<Project['chapters']>[number], en?: ProjectChapterLocalization): Chapter {
  return {
    id: vi?.id || crypto.randomUUID(),
    number: vi?.number || String(index + 1).padStart(2, '0'),
    vi: chapterText(vi),
    en: chapterText(en),
    photos: vi?.screenshots?.map((item, i) => photo(item.url, 'photo-' + i, item, en?.screenshots?.[i])) ?? [],
  };
}

function projectText(item?: Partial<Text>): Text {
  return {
    title: item?.title ?? '',
    tagline: item?.tagline ?? '',
    summary: item?.summary ?? '',
    category: item?.category ?? '',
    role: item?.role ?? '',
    timeline: item?.timeline ?? '',
    problem: item?.problem ?? '',
    approach: item?.approach ?? '',
    outcome: item?.outcome ?? '',
  };
}

export function initialDraft(project?: Project) {
  const defaultMatch = project ? defaultProjects.find((p) => p.slug === project.slug) : undefined;
  const en = project ? getEditableProjectTranslation(project, 'en') : {};
  const fallback = project ? CLIENT_FRIENDLY_NARRATIVES[project.slug] : undefined;
  const hasCustomTranslations = Boolean(project?.translations && Object.keys(project.translations).length > 0);
  const localizedVi = project && !hasCustomTranslations ? getLocalizedProject(project, 'vi') : undefined;

  const vi = projectText({
    ...project,
    ...localizedVi,
    tagline: project?.tagline ?? (!hasCustomTranslations ? fallback?.vi.tagline ?? '' : ''),
  });
  if (!project) vi.role = 'Lập trình viên Full-Stack';

  const translated = projectText({
    ...en,
    tagline: en.tagline ?? (!hasCustomTranslations ? fallback?.en.tagline ?? '' : ''),
  });

  for (const key of ['problem', 'approach', 'outcome'] as const) {
    if (!hasCustomTranslations && fallback?.vi[key]) vi[key] = fallback.vi[key];
    if (!hasCustomTranslations && fallback?.en[key]) translated[key] ||= fallback.en[key];
  }

  const rawReportUrl = project?.reportUrl?.includes('/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/')
    ? ''
    : (project?.reportUrl ?? '');

  const sourceFeatures = (project?.features && project.features.length > 0)
    ? project.features
    : (defaultMatch?.features ?? localizedVi?.features ?? []);

  const localizedFeaturesVi = localizedVi?.features ?? [];
  const mergedViFeatures: ProjectFeature[] = sourceFeatures.map((item, idx) => {
    const locItem = localizedFeaturesVi[idx];
    return {
      ...item,
      title: (!hasCustomTranslations && locItem?.title) ? locItem.title : item.title,
      description: (!hasCustomTranslations && locItem?.description) ? locItem.description : item.description,
    };
  });

  const sourceGallery = (project?.gallery && project.gallery.length > 0)
    ? project.gallery
    : (defaultMatch?.gallery ?? []);

  return {
    text: { vi, en: translated },
    slug: project?.slug ?? '',
    projectType: project?.projectType ?? (project && !isRealWorldProject(project.slug) ? 'academic' : 'real'),
    status: project?.status ?? 'Completed',
    year: String(project?.year ?? new Date().getFullYear()),
    order: String(project?.order ?? ''),
    teamSize: String(project?.teamSize ?? ''),
    technologies: project?.technologies?.join(', ') ?? '',
    themeColor: project?.themeColor || '#2563eb',
    themeBg: project?.themeBg || '#eff6ff',
    storytellingStyle: project?.storytellingStyle || 'product-showcase',
    coverUrl: project?.coverUrl || defaultMatch?.coverUrl || '',
    liveUrl: isPublicLiveUrl(project?.liveUrl) ? (project?.liveUrl ?? '') : '',
    sourceUrl: isPublicLiveUrl(project?.sourceUrl) ? (project?.sourceUrl ?? '') : '',
    hasReportUrl: Boolean(rawReportUrl.trim()),
    reportUrl: rawReportUrl,
    featured: project?.featured ?? false,
    underConstruction: project?.underConstruction ?? false,
    comingSoon: project?.comingSoon ?? false,
    detailEnabled: project?.detailEnabled ?? false,
    features: mergedViFeatures.map((item, i) => {
      const translatedFeat = en.features?.some((f) => f.id)
        ? en.features.find((f) => f.id === item.id)
        : en.features?.[i];
      return feature(item.id || 'feat-' + i, item, translatedFeat, Boolean(item.screenshotUrl));
    }),
    gallery: sourceGallery.map((item, i) => photo(item.url, 'photo-' + i, item, en.gallery?.[i])),
    chapters: (project?.chapters ?? []).map((item, i) => chapter(i, item, en.chapters?.[item.id])),
  };
}

export type Draft = ReturnType<typeof initialDraft>;

export function slugify(title: string) {
  return title.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').slice(0, 120).replace(/^-|-$/g, '');
}

export function validUrl(value: string) {
  const url = value.trim();
  if (url.length > 2048) return false;
  if (/^\/(?!\/)[A-Za-z0-9_\-./%]+$/.test(url)) return !url.split('/').includes('..');
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

const split = (value: string, separator: string) => value.split(separator).map((item) => item.trim()).filter(Boolean);
const optional = (value: string) => value.trim() || undefined;

function screenshot(item: Photo, lang: Language) {
  return {
    url: item.url.trim(),
    caption: item[lang].caption.trim(),
    description: optional(item[lang].description),
    alt: item[lang].alt.trim(),
  };
}

export function projectPayload(draft: Draft, published: boolean) {
  const { text, hasReportUrl, features, gallery, chapters, ...shared } = draft;
  const localized = (lang: Language) => features.map(({ id, url, showImage, vi, en }) => {
    const item = lang === 'vi' ? vi : en;
    const activeUrl = showImage ? optional(url) : undefined;
    return {
      id,
      screenshotUrl: activeUrl,
      title: item.title.trim(),
      description: item.description.trim(),
      category: optional(item.category),
      screenshotAlt: activeUrl ? optional(item.screenshotAlt) : undefined,
      screenshotCaption: activeUrl ? optional(item.screenshotCaption) : undefined,
    };
  });

  const en: ProjectLocalization = {
    tagline: optional(text.en.tagline),
    features: features.some((item) => Object.values(item.en).some(optional)) ? localized('en') : undefined,
    gallery: gallery.some((item) => Object.values(item.en).some(optional)) ? gallery.map((item) => screenshot(item, 'en')) : undefined,
    chapters: Object.fromEntries(chapters.map(({ id, en: chEn, photos }) => {
      const notes = split(chEn.technicalNotes, '\n');
      return [id, {
        title: optional(chEn.title),
        content: optional(chEn.content),
        technicalNotes: notes.length ? notes : undefined,
        screenshots: photos.map(({ en: phEn }) => ({
          caption: optional(phEn.caption),
          alt: optional(phEn.alt),
          description: optional(phEn.description),
        })),
      }];
    })),
  };
  for (const key of ['title', 'summary', 'category', 'role', 'timeline', 'problem', 'approach', 'outcome'] as const) {
    en[key] = optional(text.en[key]);
  }

  const finalReportUrl = hasReportUrl ? shared.reportUrl.trim() : '';

  return {
    ...shared,
    title: text.vi.title.trim(),
    tagline: optional(text.vi.tagline),
    summary: text.vi.summary.trim(),
    category: text.vi.category.trim(),
    role: text.vi.role.trim(),
    timeline: optional(text.vi.timeline),
    problem: text.vi.problem.trim(),
    approach: text.vi.approach.trim(),
    outcome: text.vi.outcome.trim(),
    published,
    slug: shared.slug.trim(),
    year: Number(shared.year),
    order: shared.order ? Number(shared.order) : undefined,
    teamSize: shared.teamSize ? Number(shared.teamSize) : undefined,
    technologies: split(shared.technologies, ','),
    coverUrl: shared.coverUrl.trim(),
    liveUrl: shared.liveUrl.trim(),
    sourceUrl: shared.sourceUrl.trim(),
    reportUrl: finalReportUrl,
    features: localized('vi'),
    gallery: gallery.map((item) => screenshot(item, 'vi')),
    chapters: chapters.map(({ id, number, vi, photos }) => ({
      id,
      number,
      title: vi.title,
      content: vi.content,
      technicalNotes: split(vi.technicalNotes, '\n'),
      screenshots: photos.map((item) => screenshot(item, 'vi')),
    })),
    translations: { en },
  };
}
