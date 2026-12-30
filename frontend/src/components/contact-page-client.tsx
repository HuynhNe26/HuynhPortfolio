'use client';

import React, { useEffect } from 'react';
import { ApiForm, Field } from '@/components/forms';
import { useLanguage } from '@/context/language-context';
import { buildProductOrderMessage } from '@/lib/product-order';

export function ContactPageClient({ email, phone }: { email: string; phone: string }) {
  const { t, lang } = useLanguage();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const product = params.get('product')?.trim();
      if (!product) return;

      const messageEl = document.getElementById('message') as HTMLTextAreaElement | null;
      if (messageEl) {
        messageEl.value = buildProductOrderMessage(product, lang);
      }
      const nameEl = document.getElementById('name') as HTMLInputElement | null;
      if (nameEl) {
        nameEl.focus();
      }
    } catch {
      // ignore URL errors
    }
  }, [lang]);

  return (
    <main id="main-content" className="container section contact-page">
      <div className="page-intro">
        <p className="eyebrow">{t('contactPage.eyebrow')}</p>
        <h1>
          {lang === 'vi' ? (
            <>
              Cùng nhau xây dựng sản phẩm
              <br />
              chất lượng vượt trội<span className="brand-dot">.</span>
            </>
          ) : (
            <>
              Let’s build something
              <br />
              exceptional together<span className="brand-dot">.</span>
            </>
          )}
        </h1>
        <p>{t('contactPage.desc')}</p>
        <p className="hh-contact-reply-note" style={{ marginTop: '12px' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <span>{t('bento.contact.replyNote')}</span>
        </p>
        <div className="contact-channels-group">
          <a
            href={'mailto:' + email}
            className="contact-channel-card"
            title={lang === 'vi' ? 'Gửi email trực tiếp' : 'Send direct email'}
          >
            <div className="channel-icon-badge" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </div>
            <div className="channel-info">
              <span className="channel-label">{t('contactPage.directChannel')}</span>
              <span className="channel-val">{email}</span>
            </div>
            <div className="channel-arrow" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </div>
          </a>

          <a
            href={'tel:' + phone.replace(/\s+/g, '')}
            className="contact-channel-card"
            title={lang === 'vi' ? 'Gọi điện thoại hoặc kết nối Zalo' : 'Direct Call or Zalo'}
          >
            <div className="channel-icon-badge" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </div>
            <div className="channel-info">
              <span className="channel-label">{t('contactPage.phoneDirect')}</span>
              <span className="channel-val">{phone}</span>
            </div>
            <div className="channel-arrow" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </div>
          </a>
        </div>
      </div>

      <div className="form-panel">
        <h2>{t('contactPage.formTitle')}</h2>
        <p className="muted">{t('contactPage.formSubtitle')}</p>
        <ApiForm endpoint="/api/contact" submitLabel={t('contactPage.fieldSubmit')}>
          <Field label={t('contactPage.fieldName')} name="name" required minLength={1} maxLength={100} autoComplete="name" />
          <Field label={t('contactPage.fieldEmail')} name="email" type="email" required maxLength={254} autoComplete="email" />
          <Field label={t('contactPage.fieldMsg')} name="message" multiline required minLength={1} maxLength={5000} />
          <label className="hh-privacy-consent">
            <input type="checkbox" name="privacyConsent" value="true" required />
            <span>
              {lang === 'vi'
                ? 'Tôi đồng ý bảo mật thông tin — thông tin của tôi chỉ dùng để phản hồi liên hệ và cam kết không chia sẻ cho bên thứ ba.'
                : 'I agree to the privacy policy — my contact details will only be used to reply to my inquiry and never shared with third parties.'}
            </span>
          </label>
          <div className="honeypot" aria-hidden="true">
            <label htmlFor="_gotcha_fax">
              Leave this field empty
            </label>
            <input id="_gotcha_fax" name="_gotcha_fax" tabIndex={-1} autoComplete="new-password" />
          </div>
        </ApiForm>
      </div>
    </main>
  );
}
