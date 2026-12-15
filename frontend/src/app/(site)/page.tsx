import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getPublicProfile, getPublicProjects, getPublicSettings, projectListItem } from '@/lib/api';
import { defaultProfile, type Profile } from '@/lib/types';
import { HeroShowcase } from '@/components/hero-showcase';
import { AboutMeSection, SkillsEducationContact } from '@/components/about-me-bento';
import { FeaturedProjectsGrid } from '@/components/featured-projects-grid';
import { ProfilePageJsonLd, ProjectsCollectionJsonLd } from '@/components/seo-json-ld';
import { siteConfig } from '@/lib/site-config';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const title = settings?.siteTitle || siteConfig.title;
  const description = settings?.seoDescription || siteConfig.description;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: '/',
      languages: {
        'vi-VN': '/',
        'en-US': '/',
        'x-default': '/',
      },
    },
    openGraph: {
      type: 'profile',
      siteName: siteConfig.name,
      title,
      description,
      url: '/',
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@HuynhNe26',
      images: ['/og-image.png'],
    },
  };
}

function HomeHero({ profile }: { profile: Profile }) {
  return <HeroShowcase profile={profile} />;
}

async function HomeProfile() {
  const profile = await getPublicProfile();
  return (
    <>
      <HomeHero profile={profile} />
      <AboutMeSection profile={profile} />
    </>
  );
}

async function HomeProjects() {
  const projects = (await getPublicProjects()).filter((project) => project.featured).map(projectListItem);
  const cards = projects.map(({ features, ...project }) => project);
  return (
    <>
      <ProjectsCollectionJsonLd projects={projects} path="/" />
      <FeaturedProjectsGrid projects={cards} />
    </>
  );
}

async function HomeSkills() {
  const profile = await getPublicProfile();
  return <SkillsEducationContact profile={profile} />;
}

export default function Home() {
  return (
    <main id="main-content" className="hh-home-root">
      <ProfilePageJsonLd path="/" />
      <Suspense fallback={<HomeHero profile={defaultProfile} />}>
        <HomeProfile />
      </Suspense>
      <Suspense>
        <HomeProjects />
      </Suspense>
      <Suspense>
        <HomeSkills />
      </Suspense>
    </main>
  );
}
