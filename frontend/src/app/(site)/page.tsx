import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getPublicProfile, getPublicProjects, projectListItem } from '@/lib/api';
import { defaultProfile, type Profile } from '@/lib/types';
import { HeroShowcase } from '@/components/hero-showcase';
import { AboutMeSection, SkillsEducationContact } from '@/components/about-me-bento';
import { FeaturedProjectsGrid } from '@/components/featured-projects-grid';
import { ProfilePageJsonLd, ProjectsCollectionJsonLd } from '@/components/seo-json-ld';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: `${siteConfig.name} — Full-Stack Web Developer & Software Engineer | Portfolio`,
  description: siteConfig.description,
  alternates: {
    canonical: '/',
    languages: {
      'vi-VN': '/',
      'en-US': '/',
      'zh-CN': '/',
      'x-default': '/',
    },
  },
  openGraph: {
    type: 'website',
    title: siteConfig.title,
    description: siteConfig.description,
    url: '/',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: siteConfig.title,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    creator: '@HuynhNe26',
    images: ['/og-image.png'],
  },
};

function HomeHero({ profile }: { profile: Profile }) {
  return (
    <HeroShowcase
      name={profile.name}
      avatarUrl={profile.avatarUrl || '/avatar.jpg'}
      email={profile.email}
      githubUrl={profile.githubUrl || 'https://github.com/HuynhNe26'}
      linkedinUrl={profile.linkedinUrl || ''}
    />
  );
}

async function HomeProfile() {
  const profile = await getPublicProfile();
  return (
    <>
      <HomeHero profile={profile} />
      <AboutMeSection email={profile.email} resumeUrl={profile.resumeUrl} />
    </>
  );
}

async function HomeProjects() {
  const projects = (await getPublicProjects()).map(projectListItem);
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
  return <SkillsEducationContact email={profile.email} />;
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
