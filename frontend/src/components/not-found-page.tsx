'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useLanguage } from '@/context/language-context';
import styles from './not-found-page.module.css';

const messages = {
  vi: {
    title: 'Không tìm thấy trang',
    description: 'Đường dẫn có thể đã thay đổi hoặc trang đã được gỡ bỏ.',
    home: 'Về trang chủ',
    projects: 'Xem dự án',
  },
  en: {
    title: 'Page not found',
    description: 'This page may have moved or been removed.',
    home: 'Back to home',
    projects: 'View projects',
  },
};

export function NotFoundContent() {
  const { lang } = useLanguage();
  const copy = messages[lang];

  return (
    <div className={styles.content}>
      <div className={styles.artwork}>
        <Image src="/404-compass.svg" alt="404" width={840} height={336} loading="eager" />
      </div>
      <h1 className={styles.title}>{copy.title}</h1>
      <p className={styles.description}>{copy.description}</p>
      <div className={styles.actions}>
        <Link href="/" className="hh-btn-primary">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 12H4m7-7-7 7 7 7" />
          </svg>
          <span>{copy.home}</span>
        </Link>
        <Link href="/#projects" className="hh-btn-secondary">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span>{copy.projects}</span>
        </Link>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <main id="main-content" className={styles.page}>
      <NotFoundContent />
    </main>
  );
}
