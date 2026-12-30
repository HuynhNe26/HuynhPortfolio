import type { Metadata } from 'next';
import { getPublicProfile, getPublicSettings } from '@/lib/api';
import { Footer } from '@/components/footer';
import { FooterRevealWrapper } from '@/components/footer-reveal-wrapper';
import { Header } from '@/components/header';
import { ProjectLoadingProvider } from '@/components/project-loading-overlay';
import { VisitTracker } from '@/components/visit-tracker';
import { LanyardBadgeIntro } from '@/components/lanyard-badge-intro';
import { AnnouncementPopup } from '@/components/announcement-popup';
import { SeasonalAtmosphere } from '@/components/seasonal-atmosphere';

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

  const introEnabled = settings?.seasonalConfig?.enableIntroBadge !== false;

  return (
    <FooterRevealWrapper footer={<Footer profile={profile} />}>
      <ProjectLoadingProvider>
        {introEnabled && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{var h=location.hash;if(location.pathname==='/'&&(!h||h==='#home'||h==='#top')&&window.scrollY<=120&&!sessionStorage.getItem('hh_intro_badge_seen_v2')){document.documentElement.dataset.hhIntroActive='true';setTimeout(function(){if(document.documentElement.dataset.hhIntroActive==='true'&&!sessionStorage.getItem('hh_intro_badge_seen_v2')){delete document.documentElement.dataset.hhIntroActive;}},1200);}}catch(e){}})();`,
            }}
          />
        )}
        <VisitTracker />
        <LanyardBadgeIntro
          enabled={introEnabled}
          name={profile.name}
          englishName={profile.translations?.en?.name}
          roleVi={profile.title}
          roleEn={profile.translations?.en?.title}
          avatarUrl={profile.avatarUrl || '/avatar.jpg'}
          gpa={profile.education?.find((item) => item.gpa)?.gpa}
        />
        <SeasonalAtmosphere seasonalConfig={settings?.seasonalConfig} />
        <AnnouncementPopup
          enabled={settings?.popupEnabled ?? true}
          delaySeconds={settings?.popupDelaySeconds ?? 1}
          autoAdvanceSeconds={settings?.popupAutoAdvanceSeconds ?? 7}
          videoUrl={settings?.popupVideoUrl || '/videos/colorbox-preview.mp4'}
          brandName={profile.name}
          englishName={profile.translations?.en?.name}
          items={settings?.popupItems}
          seasonalConfig={settings?.seasonalConfig}
        />
        <Header name={profile.name} englishName={profile.translations?.en?.name} />
        {children}
      </ProjectLoadingProvider>
    </FooterRevealWrapper>
  );
}
