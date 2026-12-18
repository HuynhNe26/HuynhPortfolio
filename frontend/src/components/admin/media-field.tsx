'use client';

import { useId, useRef, useState } from 'react';
import type { MediaAsset } from '@/lib/types';
import styles from './media-field.module.css';

const MAX_IMAGE_BYTES = 2_621_440; // 2.5 MB

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx < 0) {
        reject(new Error('Không thể đọc dữ liệu ảnh.'));
        return;
      }
      resolve(result.slice(commaIdx + 1));
    };
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh từ thiết bị.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImage(file: File, altText = ''): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Ảnh vượt quá dung lượng tối đa 2,5 MB.');
  }
  if (file.size < 12) {
    throw new Error('Tệp ảnh không hợp lệ.');
  }

  const data = await fileToBase64(file);
  const response = await fetch('/api/admin/media', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data,
      filename: (file.name || 'image').slice(0, 255),
      altText: altText.trim().slice(0, 300),
    }),
  });

  const payload = (await response.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!response.ok || !payload?.url) {
    throw new Error(payload?.error || 'Tải ảnh lên thất bại.');
  }

  return payload.url;
}

export interface MediaFieldProps {
  label: string;
  value: string;
  alt?: string;
  placeholder?: string;
  accept?: string;
  onChange: (url: string) => void;
  onBusyChange?: (busy: boolean) => void;
}

function canPreviewUrl(raw: string): boolean {
  const trimmed = raw.trim();
  return trimmed.startsWith('/') || /^https?:\/\/.+/i.test(trimmed);
}

export function MediaField({
  label,
  value,
  alt = '',
  placeholder = 'https://... hoặc /projects/...',
  accept = 'image/png,image/jpeg,image/webp,image/gif',
  onChange,
  onBusyChange,
}: MediaFieldProps) {
  const isPdfOnly = accept === 'application/pdf';
  const isPdfValue = isPdfOnly || /\.pdf(\?|$)/i.test(value.trim());
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [previewBroken, setPreviewBroken] = useState(false);
  const [error, setError] = useState('');

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    onBusyChange?.(true);
    setError('');
    try {
      const uploadedUrl = await uploadImage(file, alt);
      setPreviewBroken(false);
      onChange(uploadedUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tải ảnh lên thất bại.');
    } finally {
      setUploading(false);
      onBusyChange?.(false);
    }
  }

  async function toggleLibrary() {
    const nextOpen = !libraryOpen;
    setLibraryOpen(nextOpen);
    setError('');
    if (!nextOpen) return;

    setLoadingLibrary(true);
    try {
      const response = await fetch('/api/admin/media', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('Không thể tải thư viện ảnh.');
      }
      const list = (await response.json()) as MediaAsset[];
      setAssets(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể tải thư viện ảnh.');
    } finally {
      setLoadingLibrary(false);
    }
  }

  const showPreview = canPreviewUrl(value) && !previewBroken;

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
        <div className={styles.toolbar}>
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept={accept}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              void handleFileSelect(file);
            }}
          />
          <button
            type="button"
            className={styles.btn}
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? 'Đang tải lên…' : isPdfOnly ? 'Tải PDF từ máy' : 'Tải từ máy'}
          </button>
          {!isPdfOnly && (
            <button
              type="button"
              className={styles.btn}
              aria-expanded={libraryOpen}
              disabled={uploading}
              onClick={() => void toggleLibrary()}
            >
              {libraryOpen ? 'Đóng thư viện' : 'Chọn từ thư viện'}
            </button>
          )}
          {value.trim() && (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnDanger}`}
              disabled={uploading}
              onClick={() => {
                setPreviewBroken(false);
                onChange('');
              }}
            >
              {isPdfOnly ? 'Xóa PDF' : 'Xóa ảnh'}
            </button>
          )}
        </div>
      </div>

      <input
        id={inputId}
        type="text"
        className={styles.input}
        value={value}
        maxLength={2048}
        placeholder={placeholder}
        onChange={(event) => {
          setPreviewBroken(false);
          onChange(event.target.value);
        }}
      />

      {showPreview && (
        <div className={styles.previewBox}>
          {isPdfValue ? (
            <div
              className={styles.previewThumb}
              style={{ display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: '13px', color: '#dc2626', background: '#fef2f2' }}
            >
              PDF
            </div>
          ) : (
            <img
              src={value}
              alt={alt || label}
              className={styles.previewThumb}
              onError={() => setPreviewBroken(true)}
            />
          )}
          <div className={styles.previewMeta}>
            <span className={styles.previewHint}>
              {isPdfValue ? (
                <a href={value} target="_blank" rel="noreferrer" style={{ color: 'var(--a-blue)', textDecoration: 'none' }}>
                  Mở xem tệp PDF ↗
                </a>
              ) : (
                alt || 'Xem trước hình ảnh'
              )}
            </span>
            <span className={styles.previewUrl}>{value}</span>
          </div>
        </div>
      )}

      {libraryOpen && (
        <div className={styles.libraryPanel}>
          {loadingLibrary ? (
            <p className={styles.libraryEmpty}>Đang tải thư viện ảnh…</p>
          ) : assets.length > 0 ? (
            <div className={styles.libraryGrid}>
              {assets.map((asset) => (
                <button
                  key={asset._id}
                  type="button"
                  className={styles.libraryItem}
                  aria-pressed={value === asset.url}
                  onClick={() => {
                    setPreviewBroken(false);
                    onChange(asset.url);
                    setLibraryOpen(false);
                  }}
                >
                  <img src={asset.url} alt={asset.altText || asset.filename} />
                  <span>{asset.altText || asset.filename || asset.url}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className={styles.libraryEmpty}>
              Thư viện chưa có ảnh nào. Hãy bấm &ldquo;Tải từ máy&rdquo; để tải ảnh mới lên (tối đa 2,5 MB).
            </p>
          )}
        </div>
      )}

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
