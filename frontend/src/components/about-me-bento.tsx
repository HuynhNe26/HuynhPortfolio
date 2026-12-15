'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { TechIcon } from '@/components/tech-icon';
import { useLanguage } from '@/context/language-context';
import { ProfileCredentials, useCredentials } from '@/components/profile-credentials';
import { getVisibleSkills } from '@/lib/profile-content';
import { profileName, profileText } from '@/lib/profile-copy';
import type { Profile } from '@/lib/types';

export function AboutMeSection({ profile }: { profile: Profile }) {
  const { t, lang } = useLanguage();
  const { email, phone, resumeUrl } = profile;
  const name = profileName(profile.name, lang);
  const school = useCredentials(profile).education[0];

  return (
    <section id="about" data-section="about" className="hh-about-section">
      <div className="container">
        {/* ABOUT ME HERO CARD + PHOTO WITH FLOATING BADGES */}
        <div className="hh-bento-card hh-about-card">
          <div className="hh-about-left">
            <div className="hh-eyebrow-pill">
              <span className="hh-avatar-icon">👤</span>
              <span>{t('bento.about.eyebrow')}</span>
            </div>

            <h2 className="hh-about-heading">
              {t('bento.about.heading1')}
              <br />
              {t('bento.about.heading2')}
            </h2>

            <p className="hh-about-text">
              {profileText(profile, 'introduction') || t('bento.about.bio')}
            </p>

            <ul className="hh-about-info-list">
              {profile.dateOfBirth && (
                <li>
                  <span className="info-icon" aria-hidden="true">🎂</span>
                  <span>{profileText(profile, 'dateOfBirth') || '26/08/2005'}</span>
                </li>
              )}
              {profile.location && (
                <li>
                  <span className="info-icon" aria-hidden="true">📍</span>
                  <span>{profileText(profile, 'location') || (lang === 'vi' ? 'Đồng Nai & TP. Hồ Chí Minh, Việt Nam' : 'Dong Nai & Ho Chi Minh City, Vietnam')}</span>
                </li>
              )}
              {phone && (
                <li>
                  <span className="info-icon" aria-hidden="true">📞</span>
                  <a href={`tel:${phone.replace(/\s+/g, '')}`}>{phone}</a>
                </li>
              )}
              {email && (
                <li>
                  <span className="info-icon" aria-hidden="true">✉️</span>
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              )}
            </ul>

            {resumeUrl && (
              <div className="hh-about-actions">
                <a href={resumeUrl} download className="hh-btn-download-cv">
                  <span>{t('bento.about.downloadCv')}</span>
                  <span aria-hidden="true">↓</span>
                </a>
              </div>
            )}
          </div>

          <div className="hh-about-right">
            <div className="hh-about-photo-wrapper">
              <Image
                src="/about-developer-studio.jpg"
                alt={lang === 'en' ? `${name}’s development workspace` : `Không gian làm việc của ${name}`}
                width={480}
                height={520}
                className="hh-about-photo"
                loading="lazy"
                decoding="async"
              />

              {school && (
                <div className="hh-floating-badge badge-top-right">
                  <span className="badge-icon">🎓</span>
                  <div className="badge-text">
                    <strong>{school.major || t('bento.edu.title')}</strong>
                    <span>{school.institution}</span>
                  </div>
                </div>
              )}

              {/* FLOATING BADGE 2: Passionate about Web Development */}
              <div className="hh-floating-badge badge-bottom-right">
                <span className="badge-heart-icon">💖</span>
                <div className="badge-text">
                  <span>{t('bento.badge.passionate')}</span>
                  <strong>{t('bento.badge.passionateSub')}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * 2. SKILLS, EDUCATION & CONTACT BENTO
 * Placed below Featured Projects
 */
export function SkillsEducationContact({ profile }: { profile: Profile }) {
  const { t, lang } = useLanguage();
  const [activeSkillCat, setActiveSkillCat] = useState('all');
  const credentials = useCredentials(profile);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formPending, setFormPending] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  const groups = getVisibleSkills(profile);
  const current = groups.find(({ id }) => id === activeSkillCat);
  const skillTabs = [
    { id: 'all', label: t('bento.skills.all') },
    ...groups.map(group => ({ id: group.id, label: group[lang] })),
  ];
  const filteredSkills = current?.names ?? Array.from(new Set(groups.flatMap(group => group.names)));

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormPending(true);
    setFormError('');
    setFormSuccess(false);

    try {
      const payload = JSON.stringify({
        name: formName.trim(),
        email: formEmail.trim(),
        message: formMessage.trim(),
      });
      let res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });
      if (res.status >= 502 && res.status <= 504) {
        await new Promise((r) => setTimeout(r, 700));
        res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        });
      }

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const firstFieldErr =
          data?.fields && typeof data.fields === 'object'
            ? Object.values(data.fields as Record<string, string[]>).flat()[0]
            : undefined;
        throw new Error(
          firstFieldErr ||
            (data?.error && data.error !== 'Please check the highlighted fields.' ? data.error : '') ||
            (lang === 'vi'
              ? 'Không thể gửi tin nhắn. Vui lòng kiểm tra lại họ tên, email và nội dung.'
              : 'Unable to send message. Please check your details and try again.')
        );
      }

      setFormSuccess(true);
      setFormName('');
      setFormEmail('');
      setFormMessage('');
    } catch (err: unknown) {
      const fallbackErr =
        lang === 'vi'
          ? 'Lỗi gửi tin nhắn.'
          : 'Failed to send message.';
      setFormError(err instanceof Error ? err.message : fallbackErr);
    } finally {
      setFormPending(false);
    }
  };

  return (
    <section className="hh-bento-section">
      <div className="container hh-bento-grid-container">
        {groups.length > 0 && (
          <div id="skills" data-section="skills" className="hh-bento-card hh-skills-card">
            <span id="experience" className="sr-only" aria-hidden="true" />
            <div className="hh-skills-header">
              <div>
                <h3 className="hh-skills-title">{t('bento.skills.title')}</h3>
                <p className="hh-skills-subtitle">{t('bento.skills.subtitle')}</p>
              </div>
              <div className="hh-skills-filter-tabs" role="group" aria-label={t('bento.skills.title')}>
                {skillTabs.map(cat => {
                  const active = (current?.id ?? 'all') === cat.id;
                  return (
                    <button key={cat.id} type="button" aria-pressed={active}
                      className={`hh-skill-tab ${active ? 'active' : ''}`} onClick={() => setActiveSkillCat(cat.id)}>
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="hh-skills-icons-grid">
              {filteredSkills.map(name => (
                <div key={name} className="hh-skill-icon-tile" style={{ overflowWrap: 'anywhere' }}>
                  <div className="skill-icon-box" aria-hidden="true">
                    <TechIcon name={name} className="skill-svg-icon" />
                  </div>
                  <span className="skill-tile-name">{name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <ProfileCredentials {...credentials} />

        {/* ROW 3: GET IN TOUCH CONTACT CARD */}
        <div id="contact" className="hh-bento-card hh-contact-card">
          <div className="hh-contact-intro">
            <div className="hh-eyebrow-pill">
              <span>{t('bento.contact.eyebrow')}</span>
            </div>
            <h3 className="hh-contact-title">{t('bento.contact.title')}</h3>
            <p className="hh-contact-desc">
              {t('bento.contact.desc')}
            </p>
          </div>

          <form onSubmit={handleSendMessage} className="hh-contact-form">
            {formSuccess && (
              <div className="hh-form-alert success">
                {t('bento.contact.success')}
              </div>
            )}
            {formError && (
              <div className="hh-form-alert error">
                ⚠️ {formError}
              </div>
            )}

            <div className="hh-form-field">
              <input
                type="text"
                placeholder={t('bento.contact.namePlaceholder')}
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
              />
            </div>

            <div className="hh-form-field">
              <input
                type="email"
                placeholder={t('bento.contact.emailPlaceholder')}
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                required
              />
            </div>

            <div className="hh-form-field">
              <textarea
                rows={4}
                placeholder={t('bento.contact.msgPlaceholder')}
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="hh-btn-send-message" disabled={formPending}>
              <span>{formPending ? t('bento.contact.sending') : t('bento.contact.sendBtn')}</span>
              <svg className="send-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export function AboutMeBento({ profile }: { profile: Profile }) {
  return (
    <>
      <AboutMeSection profile={profile} />
      <SkillsEducationContact profile={profile} />
    </>
  );
}
