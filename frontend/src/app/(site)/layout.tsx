import type { Metadata } from 'next';
import { getPublicProfile, getPublicSettings } from '@/lib/api';
import { Footer } from '@/components/footer';
import { FooterRevealWrapper } from '@/components/footer-reveal-wrapper';
import { Header } from '@/components/header';
import { ProjectLoadingProvider } from '@/components/project-loading-overlay';
import { VisitTracker } from '@/components/visit-tracker';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  if (settings?.publicVisibility === false) return { robots: { index: false, follow: false } };
  return settings?.canonicalUrl ? { metadataBase: new URL(settings.canonicalUrl) } : {};
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, profile] = await Promise.all([getPublicSettings(), getPublicProfile()]);
  if (settings?.publicVisibility === false) {
    return (
      <main id="main-content" className="error-page">
        <h1>Portfolio đang được cập nhật</h1>
        <p lang="en">The portfolio is temporarily unavailable.</p>
      </main>
    );
  }

  return (
    <FooterRevealWrapper footer={<Footer profile={profile} />}>
      <ProjectLoadingProvider>
        <VisitTracker />
        <Header name={profile.name} englishName={profile.translations?.en?.name} />
        {children}
      </ProjectLoadingProvider>
    </FooterRevealWrapper>
  );
}
