'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/language-context';
import { isLocalImage } from '@/lib/is-local-image';
import type { Profile } from '@/lib/types';
import { profileCopy } from '@/lib/profile-copy';
import { GithubIcon, LinkedinIcon } from './social-icons';

export function HeroShowcase({ profile }: { profile: Profile }) {
  const { t, lang } = useLanguage();
  const { email, githubUrl, linkedinUrl } = profile;
  const { name, title, introduction } = profileCopy(profile, lang);
  const [first, ...rest] = name.split(/\s+/);
  const avatarUrl = profile.avatarUrl || '/avatar.jpg';
  const gpa = profile.education?.find((item) => item.gpa)?.gpa;
  const [isSettled, setIsSettled] = useState(false);

  useEffect(() => {
    // Lock hero section after initial entrance finishes (1.05s)
    // so toggling dark/light mode or re-rendering never re-triggers entrance animations
    const timer = setTimeout(() => {
      setIsSettled(true);
    }, 1050);
    return () => clearTimeout(timer);
  }, []);

  const scrollToSection = (e: React.MouseEvent, sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      try {
        history.pushState(null, '', `/#${sectionId}`);
      } catch {}
    }
  };

  const scrollToWork = (e: React.MouseEvent) => {
    e.preventDefault();
    const target = document.getElementById('about') || document.getElementById('projects') || document.getElementById('work');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className={`hh-hero-section ${isSettled ? 'hh-hero-settled' : ''}`}>
      <div className="hh-hero-ambient-spotlight" aria-hidden="true" />
      <div className="container hh-hero-container">
        {/* HERO TOP: 2 COLUMNS (LEFT CONTENT, RIGHT PORTRAIT) */}
        <div className="hh-hero-grid">
          {/* LEFT COLUMN: HEADLINE, BIO, BUTTONS, SOCIALS */}
          <div className="hh-hero-left">
            <div className="hh-role-pill">
              <span className="hh-role-pill-text">{title}</span>
            </div>

            <div className="hh-hero-name-wrap">
              <div className="hh-name-glow-aura" aria-hidden="true" />
              <h1 className="hh-hero-name" aria-label={name}>
                {rest.length > 0 && <><span className="hh-name-first">{first}</span><br /></>}
                <span className="hh-name-highlight">{rest.length ? rest.join(' ') : first}</span>
              </h1>
            </div>

            <p className="hh-hero-bio">
              {introduction}
            </p>

            <div className="hh-hero-actions">
              <Link
                href="/#projects"
                className="hh-btn-primary"
                onClick={(e) => scrollToSection(e, 'projects')}
              >
                <span className="hh-lang-text">{t('hero.viewProjects')}</span>
              </Link>
              <Link
                href="/#contact"
                className="hh-btn-secondary"
                onClick={(e) => scrollToSection(e, 'contact')}
              >
                <span className="hh-lang-text">{t('hero.contactMe')}</span>
              </Link>
            </div>

            {/* SOCIAL LINKS */}
            <div className="hh-hero-socials">
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hh-social-icon-btn"
                  aria-label="GitHub Profile"
                >
                  <GithubIcon />
                </a>
              )}
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hh-social-icon-btn"
                  aria-label="LinkedIn Profile"
                >
                  <LinkedinIcon />
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="hh-social-icon-btn"
                  aria-label="Send Email"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: CINEMATIC PORTRAIT & HANDWRITTEN REPEAT MANIFESTO */}
          <div className="hh-hero-right">
            <div className="hh-portrait-frame">
              <div className="hh-portrait-ambient-glow" aria-hidden="true" />
              <Image
                src={avatarUrl}
                alt={name}
                width={520}
                height={620}
                className="hh-portrait-photo"
                sizes="(max-width: 414px) calc(100vw - 24px), 390px"
                preload
                unoptimized={!isLocalImage(avatarUrl)}
              />

              {/* HANDWRITTEN OVERLAY MOTTO: Build Learn Improve Repeat */}
              <div className="hh-handwritten-motto" aria-hidden="true">
                <span className="motto-line">Build</span>
                <span className="motto-line">Learn</span>
                <span className="motto-line">Improve</span>
                <span className="motto-line">Repeat</span>
              </div>
            </div>
          </div>
        </div>

        {/* HERO BOTTOM: STATS BAR & SCROLL HINT */}
        <div className="hh-hero-bottom-bar">
          <div className="hh-metrics-group">
            {gpa && (
              <div className="hh-metric-item">
                <strong className="hh-metric-number">{gpa.replace(/\s+/g, '')}</strong>
                <span className="hh-metric-name">{t('hero.stats.gpa')}</span>
              </div>
            )}
            <div className="hh-metric-item">
              <strong className="hh-metric-number">5+</strong>
              <span className="hh-metric-name">{t('hero.stats.projects')}</span>
            </div>
            <div className="hh-metric-item">
              <strong className="hh-metric-number">4</strong>
              <span className="hh-metric-name">{t('hero.stats.learning')}</span>
            </div>
            <div className="hh-metric-item">
              <strong className="hh-metric-number">∞</strong>
              <span className="hh-metric-name">{t('hero.stats.passion')}</span>
            </div>
          </div>

          <a href="#work" onClick={scrollToWork} className="hh-scroll-hint" aria-label="Scroll to explore projects">
            <span className="hh-scroll-circle">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M19 12l-7 7-7-7" />
              </svg>
            </span>
            <span className="hh-scroll-text">{t('hero.scrollHint')}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
