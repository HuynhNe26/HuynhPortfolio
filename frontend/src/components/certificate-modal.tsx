'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { useLanguage } from '@/context/language-context';
import type { CertificateItem } from '@/lib/types';
import styles from './profile-credentials.module.css';

interface CertificateModalProps {
  onClose: () => void;
  certificate: CertificateItem;
}

export function CertificateModal({ onClose, certificate }: CertificateModalProps) {
  const { lang } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog?.showModal();
    return () => {
      dialog?.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog className={styles.dialog} ref={ref} aria-label={certificate.name}
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="cert-modal-card">
        <div className="cert-modal-header">
          <h3 className="cert-modal-title">{certificate.name}</h3>
          <button type="button" className="cert-modal-close" onClick={onClose}
            aria-label={lang === 'vi' ? 'Đóng' : 'Close'}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        {certificate.imageUrl && (
          <div className="cert-modal-image-wrap">
            <Image src={certificate.imageUrl} alt={certificate.name} width={1200}
              height={900} unoptimized className="cert-modal-image" />
          </div>
        )}
        <div className="cert-modal-footer">
          <span>{[certificate.issuer, certificate.issueDate, certificate.score].filter(Boolean).join(' · ')}</span>
          {certificate.pdfUrl && (
            <a href={certificate.pdfUrl} target="_blank" rel="noopener noreferrer" className="hh-cert-view-link">
              {lang === 'vi' ? 'Xem PDF ↗' : 'View PDF ↗'}
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
