'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Profile } from '@/lib/types';
import { profileName } from '@/lib/profile-copy';
import { useLanguage } from '@/context/language-context';
import { smoothScrollToTop } from '@/lib/smooth-scroll';
import { GithubIcon, LinkedinIcon } from './social-icons';

export function Footer({ profile }: { profile: Pick<Profile, 'name' | 'phone' | 'email' | 'githubUrl' | 'linkedinUrl' | 'translations'> }) {
  const pathname = usePathname();
  const { t, lang } = useLanguage();
  const displayName = profileName(profile.name, lang, profile.translations?.en?.name);

  const handleSectionLink = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
        try {
          history.pushState(null, '', `/#${sectionId}`);
        } catch {}
      }
    }
  };
  const channels = [
    {
      name: 'Facebook',
      url: 'https://www.facebook.com/hoanghuynh.nguyen.92775',
      icon: (
        <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
          <path d="M22.5 12a10.5 10.5 0 1 0-12.14 10.37v-7.34H7.69V12h2.67V9.69c0-2.63 1.57-4.09 3.97-4.09 1.15 0 2.35.21 2.35.21v2.58h-1.32c-1.3 0-1.71.81-1.71 1.64V12h2.91l-.47 3.03h-2.44v7.34A10.5 10.5 0 0 0 22.5 12Z" />
        </svg>
      ),
    },
    { name: 'Zalo · 0937569205', url: 'https://zalo.me/0937569205', icon: <span className="footer-zalo">Zalo</span> },
    { name: 'GitHub', url: profile.githubUrl, icon: <GithubIcon /> },
    { name: 'LinkedIn', url: profile.linkedinUrl, icon: <LinkedinIcon /> },
  ];

  return (
    <footer className="site-footer">
      <svg className="footer-wordmark" aria-hidden="true" viewBox="0 0 1200 170" preserveAspectRatio="none">
        <text x="4" y="158" textLength="1192" lengthAdjust="spacingAndGlyphs">HOÀNG HUYNH</text>
      </svg>
      <div className="footer-top-accent-line" aria-hidden="true" />
      <div className="container footer-content">
        <div className="footer-top-grid">
          <div className="footer-brand-col">
            <Link className="footer-brand" href="/">
              <div className="footer-brand-badge">HH</div>
              <span className="footer-brand-name">
                {displayName}
              </span>
            </Link>
            <p className="footer-tagline">
              {t('footer.tagline')}
            </p>
          </div>

          <div className="footer-links-col">
            <span className="footer-col-title">{lang === 'vi' ? 'Điều hướng' : 'Navigation'}</span>
            <Link href="/"><span className="hh-lang-text">{t('nav.home')}</span></Link>
            <Link href="/about"><span className="hh-lang-text">{t('nav.about')}</span></Link>
            <Link href="/#projects" onClick={(e) => handleSectionLink(e, 'projects')}>
              <span className="hh-lang-text">{t('nav.projects')}</span>
            </Link>
            <Link href="/#contact" onClick={(e) => handleSectionLink(e, 'contact')}>
              <span className="hh-lang-text">{t('nav.contact')}</span>
            </Link>
          </div>

          <div className="footer-contact">
            {(profile.phone || profile.email) && (
              <div className="footer-links-col">
                <span className="footer-col-title">{lang === 'vi' ? 'Liên hệ & kết nối' : 'Get in touch'}</span>
                {profile.phone && (
                  <a href={'tel:' + profile.phone.replace(/\s+/g, '')}>
                    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M5 3h3l2 5-2.5 2.5a15 15 0 0 0 6 6L16 14l5 2v3a2 2 0 0 1-2.2 2A18 18 0 0 1 3 5.2 2 2 0 0 1 5 3Z" />
                    </svg>
                    {profile.phone}
                  </a>
                )}
                {profile.email && (
                  <a href={'mailto:' + profile.email}>
                    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="2" y="4" width="20" height="16" rx="3" />
                      <path d="m3 6 9 7 9-7" />
                    </svg>
                    {profile.email}
                  </a>
                )}
              </div>
            )}
            <div>
              <span className="footer-col-title">{lang === 'vi' ? 'Kênh truyền thông' : 'Social media'}</span>
              <div className="footer-channels">
                {channels.map(({ name, url, icon }) => url && (
                  <a key={name} href={url} aria-label={name} title={name} target="_blank" rel="noopener noreferrer">
                    {icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <div className="footer-copyright">
            © {new Date().getFullYear()}{' '}
            {displayName}
            . {t('footer.rights')}
          </div>
          <a
            href="#top"
            className="footer-top-link"
            aria-label={t('footer.top')}
            onClick={(e) => {
              e.preventDefault();
              smoothScrollToTop();
              try {
                if (window.location.hash) {
                  history.pushState(null, '', window.location.pathname);
                }
              } catch {}
            }}
          >
            <span className="hh-lang-text">{t('footer.top')}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
