'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useLanguage } from '@/context/language-context';
import { certificateRecord, educationRecord } from '@/lib/profile-content';
import { defaultProfile, type CertificateItem, type Profile } from '@/lib/types';
import { CertificateModal } from './certificate-modal';
import styles from './profile-credentials.module.css';

export function useCredentials(profile: Profile) {
  const { lang, t } = useLanguage();
  const school = defaultProfile.education[0];
  const certificate = defaultProfile.certificates[0];
  const education = (profile.education ?? []).map(educationRecord).map(item => ({
    ...item,
    institution: item.institution === school.institution ? t('bento.edu.school') : item.institution,
    major: item.major === school.major ? t('bento.edu.major') : item.major,
    degree:
      item.degree === school.degree
        ? lang === 'vi'
          ? 'Đã tốt nghiệp — Cử nhân Công nghệ Thông tin'
          : 'Graduated — Bachelor of Information Technology'
        : item.degree,
    period: item.period === school.period ? t('bento.edu.period') : item.period,
    note:
      item.note === school.note
        ? lang === 'vi'
          ? school.note
          : 'Graduated in Information Technology • Built a solid foundation in structured software engineering, database design, and end-to-end full-stack web development.'
        : item.note,
  }));
  const certificates = (profile.certificates ?? []).map(certificateRecord).map(item => ({
    ...item,
    name: item.name === certificate.name && lang === 'vi' ? 'TOEIC Nghe & Đọc' : item.name,
    issueDate: item.issueDate === certificate.issueDate ? t('bento.cert.date') : item.issueDate,
  }));
  return { education, certificates };
}

type Records = ReturnType<typeof useCredentials>;

export function ProfileCredentials({ education, certificates, detailed = false }: Records & { detailed?: boolean }) {
  const { lang, t } = useLanguage();
  const [preview, setPreview] = useState<CertificateItem>();
  const vi = lang === 'vi';
  if (!education.length && !certificates.length) return null;

  return (
    <div id="education" className={detailed ? styles.detailed : 'hh-bento-subgrid-2'}>
      {education.length > 0 && (
        <section className={detailed ? 'about-section-block' : 'hh-bento-card hh-edu-card'}>
          {detailed ? (
            <>
              <p className="eyebrow">{vi ? '02 / HỌC VẤN & BẰNG CẤP' : '02 / EDUCATION & TRAINING'}</p>
              <h2>{vi ? 'Quá trình học tập' : 'Academic background'}</h2>
            </>
          ) : <div className="hh-card-top-row"><h3>{t('bento.edu.title')}</h3></div>}
          <div className={styles.entries}>
            {education.map((item, index) => (
              <article key={index} className="hh-edu-item">
                <div className="hh-edu-logo" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5zM6 12v5c3 3 9 3 12 0v-5" />
                  </svg>
                </div>
                <div className="hh-edu-details">
                  <h4>{item.institution}</h4>
                  {item.major && <p className="edu-major">{item.major}</p>}
                  {item.degree && <p className="edu-major">{item.degree}</p>}
                  {detailed && item.note && <p className="edu-major preserve-lines">{item.note}</p>}
                  <div className="edu-meta">
                    {item.period && <span>{item.period}</span>}
                    {item.gpa && <span className="gpa-highlight">GPA {item.gpa}</span>}
                  </div>
                  {item.verificationUrl && (
                    <a className="hh-cert-view-link" href={item.verificationUrl} target="_blank" rel="noopener noreferrer">
                      {vi ? 'Xem chứng nhận ↗' : 'View credential ↗'}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {certificates.length > 0 && (
        <section className={detailed ? 'about-section-block' : 'hh-bento-card hh-cert-card'}>
          {detailed ? (
            <>
              <p className="eyebrow">{vi ? '03 / CHỨNG CHỈ' : '03 / CREDENTIALS'}</p>
              <h2>{vi ? 'Chứng chỉ và kết quả' : 'Certificates and results'}</h2>
            </>
          ) : <div className="hh-card-top-row"><h3>{t('bento.cert.title')}</h3></div>}
          <div className={styles.entries}>
            {certificates.map((item, index) => (
              <article key={index} className="hh-cert-interactive-box">
                {item.imageUrl && (
                  <button className={`hh-cert-thumb-preview ${styles.thumbnail}`} type="button"
                    aria-label={`${vi ? 'Xem ảnh' : 'Preview'} ${item.name}`} onClick={() => setPreview(item)}>
                    <Image src={item.imageUrl} alt={item.name} width={160} height={115}
                      unoptimized className="hh-cert-thumb-img" />
                    <span className="hh-cert-thumb-overlay" aria-hidden="true">
                      <span className="cert-zoom-btn">{vi ? 'Phóng to' : 'Zoom'}</span>
                    </span>
                  </button>
                )}
                <div className="hh-edu-details">
                  <h4>{item.name}</h4>
                  {item.issuer && <p className="edu-major">{item.issuer}</p>}
                  <div className="edu-meta">
                    {item.issueDate && <span>{item.issueDate}</span>}
                    {item.score && <span className="score-highlight">{vi ? 'Điểm' : 'Score'} {item.score}</span>}
                  </div>
                  <div className={styles.links}>
                    {item.pdfUrl && (
                      <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer" className="hh-cert-view-link">
                        {vi ? 'Xem PDF ↗' : 'View PDF ↗'}
                      </a>
                    )}
                    {item.verificationUrl && item.verificationUrl !== item.pdfUrl && (
                      <a href={item.verificationUrl} target="_blank" rel="noopener noreferrer" className="hh-cert-view-link">
                        {vi ? 'Xác thực ↗' : 'Verify ↗'}
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {preview && <CertificateModal certificate={preview} onClose={() => setPreview(undefined)} />}
    </div>
  );
}
