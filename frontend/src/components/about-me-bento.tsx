'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useLanguage } from '@/context/language-context';
import { useCredentials } from '@/components/profile-credentials';
import { profileCopy } from '@/lib/profile-copy';
import { revealOnScroll } from '@/lib/reveal-on-scroll';
import {
  PREFILL_PRODUCT_ORDER_EVENT,
  buildProductOrderMessage,
  type ProductOrderPayload,
} from '@/lib/product-order';
import type { Profile } from '@/lib/types';

export function AboutMeSection({ profile }: { profile: Profile }) {
  const { t, lang } = useLanguage();
  const { email, phone } = profile;
  const { name, introduction, dateOfBirth, location, resumeUrl } = profileCopy(profile, lang);
  const school = useCredentials(profile).education[0];

  return (
    <section id="about" data-section="about" className="hh-about-section">
      <div className="container">
        {/* ABOUT ME HERO CARD + PHOTO WITH FLOATING BADGES */}
        <div ref={revealOnScroll} className="hh-bento-card hh-about-card">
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
              {introduction}
            </p>

            <ul className="hh-about-info-list">
              {dateOfBirth && (
                <li>
                  <span className="info-icon" aria-hidden="true">🎂</span>
                  <span>{dateOfBirth}</span>
                </li>
              )}
              {location && (
                <li>
                  <span className="info-icon" aria-hidden="true">📍</span>
                  <span>{location}</span>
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
 * 2. CONTACT SECTION
 * Placed below Featured Projects
 */
export function SkillsEducationContact({ profile }: { profile: Profile }) {
  const { email, phone } = profile;
  const { t, lang } = useLanguage();
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [formPending, setFormPending] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState('');
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const applyOrderPrefill = (title: string) => {
      if (!title.trim()) return;
      setFormMessage(buildProductOrderMessage(title, lang));
      setFormSuccess(false);
      setFormError('');
      window.setTimeout(() => {
        nameInputRef.current?.focus();
      }, 420);
    };

    const onPrefillOrder = (event: Event) => {
      const custom = event as CustomEvent<ProductOrderPayload>;
      if (custom.detail?.title) {
        applyOrderPrefill(custom.detail.title);
      }
    };

    window.addEventListener(PREFILL_PRODUCT_ORDER_EVENT, onPrefillOrder);

    try {
      const params = new URLSearchParams(window.location.search);
      const product = params.get('product');
      if (product) {
        applyOrderPrefill(product);
      }
    } catch {
      // ignore URL errors
    }

    return () => window.removeEventListener(PREFILL_PRODUCT_ORDER_EVENT, onPrefillOrder);
  }, [lang]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privacyConsent) {
      setFormError(
        lang === 'vi'
          ? 'Vui lòng đánh dấu đồng ý bảo mật thông tin trước khi gửi.'
          : 'Please agree to the privacy policy before submitting.'
      );
      return;
    }
    setFormPending(true);
    setFormError('');
    setFormSuccess(false);

    try {
      const payload = JSON.stringify({
        name: formName.trim(),
        email: formEmail.trim(),
        message: formMessage.trim(),
        privacyConsent: true,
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
      setPrivacyConsent(false);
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
        {/* GET IN TOUCH CONTACT CARD */}
        <div ref={revealOnScroll} id="contact" className="hh-bento-card hh-contact-card">
          <div className="hh-contact-intro">
            <div className="hh-eyebrow-pill">
              <span>{t('bento.contact.eyebrow')}</span>
            </div>
            <h3 className="hh-contact-title">{t('bento.contact.title')}</h3>
            <p className="hh-contact-desc">
              {t('bento.contact.desc')}
            </p>
            <p className="hh-contact-reply-note">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              <span>{t('bento.contact.replyNote')}</span>
            </p>

            {(email || phone) && (
              <div className="hh-contact-channels">
                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="contact-channel-card"
                    title={lang === 'vi' ? 'Gửi email trực tiếp' : 'Send direct email'}
                  >
                    <div className="channel-icon-badge" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="4" width="20" height="16" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </div>
                    <div className="channel-info">
                      <span className="channel-label">{t('contactPage.directChannel')}</span>
                      <span className="channel-val">{email}</span>
                    </div>
                    <div className="channel-arrow" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </div>
                  </a>
                )}

                {phone && (
                  <a
                    href={`tel:${phone.replace(/\s+/g, '')}`}
                    className="contact-channel-card"
                    title={lang === 'vi' ? 'Gọi điện thoại hoặc kết nối Zalo' : 'Direct Call or Zalo'}
                  >
                    <div className="channel-icon-badge" aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </div>
                    <div className="channel-info">
                      <span className="channel-label">{t('contactPage.phoneDirect')}</span>
                      <span className="channel-val">{phone}</span>
                    </div>
                    <div className="channel-arrow" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </div>
                  </a>
                )}
              </div>
            )}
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
                ref={nameInputRef}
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
                rows={5}
                placeholder={t('bento.contact.msgPlaceholder')}
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
                required
              />
            </div>

            <label className="hh-privacy-consent">
              <input
                type="checkbox"
                checked={privacyConsent}
                onChange={(e) => setPrivacyConsent(e.target.checked)}
                required
              />
              <span>
                {lang === 'vi'
                  ? 'Tôi đồng ý bảo mật thông tin — thông tin của tôi chỉ dùng để phản hồi liên hệ và cam kết không chia sẻ cho bên thứ ba.'
                  : 'I agree to the privacy policy — my contact details will only be used to reply to my inquiry and never shared with third parties.'}
              </span>
            </label>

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
