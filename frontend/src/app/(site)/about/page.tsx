import type { Metadata } from 'next';
import { getPublicProfile } from '@/lib/api';
import { AboutPageClient } from '@/components/about-page-client';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: `Về tôi | ${siteConfig.name}`,
  robots: {
    index: false,
    follow: true,
    noarchive: true,
    googleBot: {
      index: false,
      follow: true,
      noimageindex: true,
    },
  },
};

export default async function AboutPage() {
  const profile = await getPublicProfile();
  return <AboutPageClient profile={profile} />;
}
