'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Language } from '@/context/language-context';
import { profileCopy } from '@/lib/profile-copy';
import type { Profile, ProfileCopy } from '@/lib/types';
import { MediaField } from './media-field';
import { ProfileSectionForm } from './profile-section-form';
import styles from './profile-editor.module.css';

type SharedFields = Required<Pick<Profile, 'email' | 'phone' | 'avatarUrl' | 'githubUrl' | 'linkedinUrl'>>;
type Draft = ProfileCopy & SharedFields & { translations: { en: ProfileCopy } };

const languages = { vi: 'Tiếng Việt', en: 'English' } as const;
const fields = {
  headline: { label: 'Tiêu đề định vị', min: 5, max: 200, rows: 2 },
  introduction: { label: 'Giới thiệu ngắn', min: 10, max: 1000, rows: 4 },
  biography: { label: 'Tiểu sử chi tiết', min: 20, max: 6000, rows: 8 },
  name: { label: 'Họ và tên', min: 2, max: 100 },
  title: { label: 'Chức danh chuyên môn', min: 2, max: 120 },
  dateOfBirth: { label: 'Ngày sinh', min: 0, max: 50 },
  hometown: { label: 'Quê quán', min: 0, max: 100 },
  location: { label: 'Khu vực sinh sống / làm việc', min: 0, max: 100 },
  availability: { label: 'Trạng thái công việc', min: 0, max: 150 },
  resumeUrl: { label: 'Đường dẫn CV (PDF)', min: 0, max: 2048 },
} satisfies Record<keyof ProfileCopy, { label: string; min: number; max: number; rows?: number }>;

function draftFrom(profile: Profile): Draft {
  return {
    ...profileCopy(profile, 'vi'),
    translations: { en: profileCopy(profile, 'en') },
    email: profile.email ?? '',
    phone: profile.phone ?? '',
    avatarUrl: profile.avatarUrl ?? '',
    githubUrl: profile.githubUrl ?? '',
    linkedinUrl: profile.linkedinUrl ?? '',
  };
}

function changedFields<T extends Record<string, string>>(current: T, saved: T) {
  return Object.fromEntries(Object.entries(current).filter(([key, value]) => value !== saved[key]));
}

export function ProfileEditor({ initialProfile }: { initialProfile: Profile }) {
  const [language, setLanguage] = useState<Language>('vi');
  const [form, setForm] = useState(() => draftFrom(initialProfile));
  const copy = language === 'vi' ? form : form.translations.en;

  function setText(key: keyof ProfileCopy, value: string) {
    setForm(current => language === 'vi'
      ? { ...current, [key]: value }
      : { ...current, translations: { en: { ...current.translations.en, [key]: value } } });
  }

  function setShared(key: keyof SharedFields, value: string) {
    setForm(current => ({ ...current, [key]: value }));
  }

  function preparePatch(current: Draft, snapshot: Draft): Partial<Profile> {
    // Browser validation only covers the visible edition. Reveal errors in the other one too.
    for (const lang of ['vi', 'en'] as const) {
      const content = lang === 'vi' ? current : current.translations.en;
      for (const key of Object.keys(fields) as (keyof ProfileCopy)[]) {
        const { label, min } = fields[key];
        if (content[key].trim().length < min) {
          setLanguage(lang);
          throw new Error(`Bản ${languages[lang]} cần ít nhất ${min} ký tự ở mục “${label}”.`);
        }
      }
    }

    // Save both copies together the first time, including the original English SQL content.
    if (!initialProfile.translations?.en) return current;
    const { translations, ...base } = current;
    const en = changedFields(translations.en, snapshot.translations.en);
    return {
      ...changedFields(base, snapshot),
      ...(Object.keys(en).length ? { translations: { en } } : {}),
    };
  }

  function field(key: keyof ProfileCopy, placeholder?: string) {
    const spec = fields[key];
    const props = {
      lang: language,
      name: `${language}.${key}`,
      required: spec.min > 0,
      minLength: spec.min,
      maxLength: spec.max,
      value: copy[key],
      placeholder,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setText(key, event.target.value),
    };
    return (
      <div className="field">
        <label>
          {spec.label}{spec.min > 0 && ' *'}
          {'rows' in spec ? <textarea {...props} rows={spec.rows} /> : <input {...props} />}
        </label>
      </div>
    );
  }

  return (
    <ProfileSectionForm
      title="Hồ sơ & Giới thiệu cá nhân"
      subtitle="Chỉnh sửa nội dung hiển thị trên Trang chủ và trang Về tôi."
      changes={form}
      preparePatch={preparePatch}
      onReset={setForm}
    >
      <div className={styles.editor}>
        <div className={styles.toolbar}>
          <div className={styles.languages} role="group" aria-label="Ngôn ngữ biên tập">
            {(['vi', 'en'] as const).map(lang => (
              <button
                key={lang}
                type="button"
                aria-pressed={language === lang}
                onClick={() => setLanguage(lang)}
              >
                <span aria-hidden="true">{lang.toUpperCase()}</span>
                {languages[lang]}
              </button>
            ))}
          </div>
          <p>Chuyển ngôn ngữ vẫn giữ bản nháp. Bấm <strong>Lưu thay đổi</strong> để lưu cả hai bản.</p>
        </div>

        <div className={styles.columns}>
          <section className="admin-card form-stack">
            <div className={styles.heading}>
              <h2>Giới thiệu bản thân</h2>
              <span>{language.toUpperCase()}</span>
            </div>
            {field('headline')}
            {field('introduction')}
            {field('biography')}
          </section>

          <section className="admin-card form-stack">
            <div className={styles.heading}>
              <h2>Thông tin cá nhân &amp; CV</h2>
              <span>{language.toUpperCase()}</span>
            </div>
            <div className="form-grid">
              {field('name')}
              {field('title')}
              {field('dateOfBirth', language === 'vi' ? '26/08/2005' : 'August 26, 2005')}
              {field('hometown')}
            </div>
            {field('location')}
            {field('availability', 'Để trống để ẩn trạng thái')}
            {field('resumeUrl', language === 'vi' ? '/cv/Ho-so-VI.pdf' : '/cv/Resume-EN.pdf')}
          </section>
        </div>

        <section className="admin-card form-stack">
          <div className={styles.heading}>
            <h2>Ảnh đại diện &amp; liên hệ</h2>
            <span>Dùng chung cho VI và EN</span>
          </div>
          <div className={styles.shared}>
            <MediaField
              label="Ảnh đại diện"
              alt={form.name}
              value={form.avatarUrl}
              placeholder="/avatar.jpg hoặc https://…"
              onChange={value => setShared('avatarUrl', value)}
            />
            <div className="form-grid">
              <div className="field">
                <label>Email liên hệ
                  <input type="email" name="email" maxLength={254} value={form.email} onChange={e => setShared('email', e.target.value)} />
                </label>
              </div>
              <div className="field">
                <label>Số điện thoại
                  <input type="tel" name="phone" maxLength={50} value={form.phone} onChange={e => setShared('phone', e.target.value)} />
                </label>
              </div>
              <div className="field">
                <label>GitHub URL
                  <input name="githubUrl" maxLength={2048} value={form.githubUrl} onChange={e => setShared('githubUrl', e.target.value)} />
                </label>
              </div>
              <div className="field">
                <label>LinkedIn URL
                  <input name="linkedinUrl" maxLength={2048} value={form.linkedinUrl} onChange={e => setShared('linkedinUrl', e.target.value)} />
                </label>
              </div>
            </div>
          </div>
        </section>

        <nav className={styles.related} aria-label="Các mục hồ sơ liên quan">
          <strong>Quản lý thêm</strong>
          <Link href="/admin/skills">Kỹ năng &amp; Icon →</Link>
          <Link href="/admin/education">Học vấn →</Link>
          <Link href="/admin/certificates">Chứng chỉ →</Link>
        </nav>
      </div>
    </ProfileSectionForm>
  );
}
