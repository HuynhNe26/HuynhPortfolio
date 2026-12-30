import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getPublicProfile, getPublicProjects, getPublicSettings, projectListItem } from '@/lib/api';
import { defaultProfile, type Profile } from '@/lib/types';
import { HeroShowcase } from '@/components/hero-showcase';
import { AboutMeSection, SkillsEducationContact } from '@/components/about-me-bento';
import { LatestAnnouncementsSection } from '@/components/latest-announcements';
import { FeaturedProjectsGrid } from '@/components/featured-projects-grid';
import { ContactPageJsonLd, FaqJsonLd, ProjectsCollectionJsonLd } from '@/components/seo-json-ld';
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
      type: 'website',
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
  const [profile, settings] = await Promise.all([getPublicProfile(), getPublicSettings()]);
  return (
    <>
      <FaqJsonLd aiSearchConfig={settings?.aiSearchConfig} />
      <HomeHero profile={profile} />
      <AboutMeSection profile={profile} />
      <LatestAnnouncementsSection
        enabled={settings?.popupEnabled ?? true}
        autoAdvanceSeconds={settings?.popupAutoAdvanceSeconds ?? 7}
        videoUrl={settings?.popupVideoUrl || '/videos/colorbox-preview.mp4'}
        brandName={profile.name}
        englishName={profile.translations?.en?.name}
        items={settings?.popupItems}
      />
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
  return (
    <>
      <ContactPageJsonLd />
      <SkillsEducationContact profile={profile} />
    </>
  );
}

export default function Home() {
  return (
    <main id="main-content" className="hh-home-root">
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
