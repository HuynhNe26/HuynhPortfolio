'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import type { MediaAsset } from '@/lib/types';
import { uploadImage } from './media-field';
import styles from './admin-workspace.module.css';

function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return 'Liên kết ngoài';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibrary({ initialAssets }: { initialAssets: MediaAsset[] }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [extUrl, setExtUrl] = useState('');
  const [extAlt, setExtAlt] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAlt, setEditAlt] = useState('');
  const [editFilename, setEditFilename] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function refreshAssets() {
    const res = await fetch('/api/admin/media', { cache: 'no-store' });
    if (res.ok) {
      const list = (await res.json()) as MediaAsset[];
      setAssets(Array.isArray(list) ? list : []);
    }
    router.refresh();
  }

  async function handleFiles(files: File[]) {
    if (!files.length) return;
    setUploading(true);
    setError('');
    setNotice('');
    let uploadedCount = 0;
    const failures: string[] = [];

    try {
      for (const [idx, file] of files.entries()) {
        setUploadStatus(`Đang tải lên ${idx + 1}/${files.length}: ${file.name}…`);
        try {
          await uploadImage(file, file.name.replace(/\.[^.]+$/, ''));
          uploadedCount++;
        } catch (err) {
          failures.push(`${file.name}: ${err instanceof Error ? err.message : 'Thất bại'}`);
        }
      }
      await refreshAssets();
      if (uploadedCount > 0) {
        setNotice(`Đã tải lên thành công ${uploadedCount} hình ảnh vào thư viện.`);
      }
      if (failures.length > 0) {
        setError(failures.join(' · '));
      }
    } finally {
      setUploading(false);
      setUploadStatus('');
    }
  }

  async function handleRegisterUrl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!extUrl.trim() || uploading) return;
    setUploading(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: extUrl.trim(),
          altText: extAlt.trim(),
          filename: extAlt.trim() || extUrl.trim().split('/').pop() || 'external-image',
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const fields = Object.values((data.fields ?? {}) as Record<string, string[]>).flat();
        throw new Error(fields[0] || data.error || 'Không thể lưu liên kết hình ảnh.');
      }
      setExtUrl('');
      setExtAlt('');
      await refreshAssets();
      setNotice('Đã thêm liên kết hình ảnh vào thư viện.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveEdit(asset: MediaAsset) {
    setBusyId(asset._id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/media/${encodeURIComponent(asset._id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: editFilename.trim() || asset.filename || 'image',
          altText: editAlt.trim(),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Không thể cập nhật thông tin ảnh.');
      }
      setAssets((current) =>
        current.map((item) =>
          item._id === asset._id
            ? { ...item, filename: editFilename.trim() || item.filename, altText: editAlt.trim() }
            : item
        )
      );
      setEditingId(null);
      setNotice('Đã cập nhật chú thích / tên tệp ảnh.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(asset: MediaAsset) {
    if (!window.confirm(`Xóa ảnh "${asset.altText || asset.filename}" khỏi thư viện?`)) return;
    setBusyId(asset._id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/admin/media/${encodeURIComponent(asset._id)}`, {
        method: 'DELETE',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Không thể xóa ảnh này.');
      }
      setAssets((current) => current.filter((item) => item._id !== asset._id));
      setNotice('Đã xóa hình ảnh khỏi thư viện.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setBusyId(null);
    }
  }

  async function copyUrl(asset: MediaAsset) {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset._id);
      setTimeout(() => setCopiedId((curr) => (curr === asset._id ? null : curr)), 1800);
    } catch {
      setError('Không thể sao chép tự động. Đường dẫn: ' + asset.url);
    }
  }

  const term = search.trim().toLowerCase();
  const filtered = assets.filter((item) => {
    if (!term) return true;
    return (
      (item.altText || '').toLowerCase().includes(term) ||
      (item.filename || '').toLowerCase().includes(term) ||
      item.url.toLowerCase().includes(term)
    );
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>KHO LƯU TRỮ HÌNH ẢNH</p>
          <h1>Thư viện Hình ảnh ({assets.length})</h1>
          <p className={styles.subtitle}>
            Tải ảnh trực tiếp từ máy lên cơ sở dữ liệu hoặc lưu đường dẫn ảnh ngoài để dùng chung cho ảnh bìa, ảnh chức năng dự án và chứng chỉ.
          </p>
        </div>
      </div>

      <div className={styles.uploadGrid}>
        <section className="admin-card form-stack">
          <div>
            <h2 className={styles.cardTitle}>Tải ảnh trực tiếp từ máy</h2>
            <p className={styles.cardHint}>
              Hỗ trợ chọn một hoặc nhiều ảnh cùng lúc (PNG, JPG, WebP, GIF — tối đa 2,5 MB mỗi ảnh).
            </p>
          </div>

          <div className={styles.dropZone}>
            <input
              ref={fileInputRef}
              type="file"
              hidden
              multiple
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(event) => {
                const selected = Array.from(event.target.files ?? []);
                event.target.value = '';
                void handleFiles(selected);
              }}
            />
            <button
              type="button"
              className="button button-dark"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploading ? uploadStatus || 'Đang tải ảnh lên…' : '+ Chọn ảnh từ máy tính'}
            </button>
            <p>Ảnh sau khi tải lên có thể chọn ngay trong trình sửa dự án hoặc chứng chỉ.</p>
          </div>
        </section>

        <section className="admin-card form-stack">
          <div>
            <h2 className={styles.cardTitle}>Thêm ảnh từ liên kết có sẵn</h2>
            <p className={styles.cardHint}>
              Dán đường dẫn HTTPS (Cloudinary, CDN…) hoặc đường dẫn nội bộ bắt đầu bằng <code>/</code>.
            </p>
          </div>

          <form onSubmit={handleRegisterUrl} className="form-stack">
            <div className="field">
              <label>
                Đường dẫn ảnh *
                <input
                  required
                  value={extUrl}
                  onChange={(e) => setExtUrl(e.target.value)}
                  placeholder="https://res.cloudinary.com/... hoặc /projects/..."
                />
              </label>
            </div>
            <div className="field">
              <label>
                Chú thích / Mô tả ảnh (Alt)
                <input
                  value={extAlt}
                  maxLength={300}
                  onChange={(e) => setExtAlt(e.target.value)}
                  placeholder="Ví dụ: Giao diện đặt vé hòa nhạc trực tuyến"
                />
              </label>
            </div>
            <div>
              <button type="submit" className="button button-outline" disabled={uploading || !extUrl.trim()}>
                Lưu vào thư viện
              </button>
            </div>
          </form>
        </section>
      </div>

      {error && <p className={styles.alertError} role="alert">{error}</p>}
      {notice && <p className={styles.alertSuccess} role="status">{notice}</p>}

      <div className={styles.controlsBar}>
        <strong style={{ fontSize: '15px', color: 'var(--a-ink)' }}>
          Danh sách hình ảnh đã lưu ({filtered.length})
        </strong>
        <input
          type="search"
          className={styles.searchInput}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên ảnh, chú thích hoặc URL…"
          aria-label="Tìm hình ảnh"
        />
      </div>

      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <h3>Chưa có hình ảnh nào trong thư viện</h3>
          <p>Hãy bấm &ldquo;+ Chọn ảnh từ máy tính&rdquo; ở trên để tải ảnh đầu tiên lên hệ thống.</p>
        </div>
      ) : (
        <div className={styles.mediaGrid}>
          {filtered.map((asset) => {
            const isEditing = editingId === asset._id;
            const isBusy = busyId === asset._id;
            return (
              <article key={asset._id} className={styles.mediaCard}>
                <div className={styles.mediaPreview}>
                  <img src={asset.url} alt={asset.altText || asset.filename} />
                  <span className={styles.mediaBadge}>
                    {asset.format ? asset.format.toUpperCase() + ' · ' : ''}
                    {formatBytes(asset.bytes)}
                  </span>
                </div>

                <div className={styles.mediaBody}>
                  {isEditing ? (
                    <div className="form-stack">
                      <div className="field">
                        <label>
                          Tên tệp
                          <input
                            value={editFilename}
                            maxLength={255}
                            onChange={(e) => setEditFilename(e.target.value)}
                          />
                        </label>
                      </div>
                      <div className="field">
                        <label>
                          Chú thích (Alt)
                          <input
                            value={editAlt}
                            maxLength={300}
                            onChange={(e) => setEditAlt(e.target.value)}
                          />
                        </label>
                      </div>
                      <div className={styles.actionRow}>
                        <button
                          type="button"
                          className={styles.smallBtn}
                          disabled={isBusy}
                          onClick={() => setEditingId(null)}
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          className={`${styles.smallBtn} ${styles.primarySmallBtn}`}
                          disabled={isBusy}
                          onClick={() => void handleSaveEdit(asset)}
                        >
                          Lưu
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <strong style={{ fontSize: '13.5px', color: 'var(--a-ink)', overflowWrap: 'anywhere' }}>
                        {asset.altText || asset.filename || 'Hình ảnh chưa đặt chú thích'}
                      </strong>
                      <span className={styles.mediaUrl} title={asset.url}>
                        {asset.url}
                      </span>
                      <div className={styles.actionRow} style={{ justifyContent: 'flex-start', marginTop: 'auto' }}>
                        <button
                          type="button"
                          className={styles.smallBtn}
                          onClick={() => void copyUrl(asset)}
                        >
                          {copiedId === asset._id ? '✓ Đã chép' : 'Chép link'}
                        </button>
                        <button
                          type="button"
                          className={styles.smallBtn}
                          onClick={() => {
                            setEditingId(asset._id);
                            setEditFilename(asset.filename || '');
                            setEditAlt(asset.altText || '');
                          }}
                        >
                          Sửa chú thích
                        </button>
                        <button
                          type="button"
                          className={`${styles.smallBtn} ${styles.dangerSmallBtn}`}
                          disabled={isBusy}
                          onClick={() => void handleDelete(asset)}
                        >
                          Xóa
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
