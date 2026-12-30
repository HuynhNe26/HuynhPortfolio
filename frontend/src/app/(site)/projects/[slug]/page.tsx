import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import './case-study.css';
import { getProjectBySlug, getPublicSettings, projectListItem, publicContent } from '@/lib/api';
import { ProjectShowcaseDetail } from '@/components/project-showcase-detail';
import { ProjectUnderConstruction } from '@/components/project-under-construction';
import { BreadcrumbsJsonLd, ProjectJsonLd } from '@/components/seo-json-ld';
import { getSiteUrl } from '@/lib/site-config';

const fetchProject = cache(async (slug: string) => {
  const project = await getProjectBySlug(slug);
  if (!project || !project.detailEnabled || project.comingSoon) {
    notFound();
  }
  return project;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const settings = await getPublicSettings();
  if (settings?.publicVisibility === false) return { robots: { index: false, follow: false } };
  const project = await fetchProject((await params).slug);
  const siteUrl = settings?.canonicalUrl?.replace(/\/$/, '') || getSiteUrl();
  const canonicalUrl = `/projects/${project.slug}`;
  const fullCover = project.coverUrl
    ? project.coverUrl.startsWith('http')
      ? project.coverUrl
      : `${siteUrl}${project.coverUrl}`
    : `${siteUrl}/og-image.png`;
  const isWip = Boolean(project.underConstruction);

  return {
    title: isWip
      ? `${project.title} — Đang cập nhật chi tiết | Nguyễn Hoàng Huynh`
      : `${project.title} — Chi tiết Dự án | Nguyễn Hoàng Huynh`,
    description: project.summary,
    robots: {
      index: !isWip,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'vi-VN': canonicalUrl,
        'en-US': canonicalUrl,
        'x-default': canonicalUrl,
      },
    },
    openGraph: {
      type: 'article',
      title: `${project.title} | Nguyễn Hoàng Huynh`,
      description: project.summary,
      url: canonicalUrl,
      publishedTime: project.createdAt,
      modifiedTime: project.updatedAt || project.createdAt,
      authors: ['Nguyễn Hoàng Huynh'],
      tags: project.technologies,
      images: [
        {
          url: fullCover,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} — Nguyễn Hoàng Huynh`,
      description: project.summary,
      images: [fullCover],
      creator: '@HuynhNe26',
    },
  };
}

export default async function ProjectStory({ params }: { params: Promise<{ slug: string }> }) {
  const project = await fetchProject((await params).slug);

  if (project.underConstruction) {
    return (
      <main
        id="main-content"
        className="case-study-wip-page"
        data-project-slug={project.slug}
      >
        <BreadcrumbsJsonLd
          items={[
            { name: 'Trang chủ', url: '/' },
            { name: 'Dự án', url: '/projects' },
            { name: project.title, url: `/projects/${project.slug}` },
          ]}
        />
        <ProjectUnderConstruction project={projectListItem(project)} />
      </main>
    );
  }

  const { projects } = await publicContent();
  const visibleProjects = projects.filter((p) => !p.underConstruction && !p.comingSoon && p.detailEnabled);
  const currentIndex = visibleProjects.findIndex((p) => p.slug === project.slug);
  const prevProject = currentIndex > 0 ? projectListItem(visibleProjects[currentIndex - 1]) : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < visibleProjects.length - 1
      ? projectListItem(visibleProjects[currentIndex + 1])
      : null;

  return (
    <main id="main-content" data-project-slug={project.slug}>
      <ProjectJsonLd project={project} />
      <BreadcrumbsJsonLd
        items={[
          { name: 'Trang chủ', url: '/' },
          { name: 'Dự án', url: '/projects' },
          { name: project.title, url: `/projects/${project.slug}` },
        ]}
      />
      <ProjectShowcaseDetail
        project={project}
        prevProject={prevProject}
        nextProject={nextProject}
      />
    </main>
  );
}
