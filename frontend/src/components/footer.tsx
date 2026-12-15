'use client';

import Link from 'next/link';
import type { Profile } from '@/lib/types';
import { profileName } from '@/lib/profile-copy';
import { useLanguage } from '@/context/language-context';
import { smoothScrollToTop } from '@/lib/smooth-scroll';

export function Footer({ profile }: { profile: Pick<Profile, 'name' | 'phone' | 'email' | 'githubUrl' | 'linkedinUrl'> }) {
  const { t, lang } = useLanguage();
  const displayName = profileName(profile.name, lang);

  return (
    <footer className="site-footer">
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
            <Link href="/projects"><span className="hh-lang-text">{t('nav.projects')}</span></Link>
            <Link href="/#education"><span className="hh-lang-text">{t('nav.education')}</span></Link>
            <Link href="/contact"><span className="hh-lang-text">{t('nav.contact')}</span></Link>
          </div>

          <div className="footer-links-col">
            <span className="footer-col-title">{lang === 'vi' ? 'Kết nối & Trực tiếp' : 'Connect & Direct'}</span>
            {profile.phone && <a href={'tel:' + profile.phone.replace(/\s+/g, '')}>{profile.phone}</a>}
            {profile.email && <a href={'mailto:' + profile.email}>Email ↗</a>}
            {profile.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}
            {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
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
            aria-label="Back to top"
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
