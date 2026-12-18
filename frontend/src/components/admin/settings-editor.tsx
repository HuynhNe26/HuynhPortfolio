'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import styles from './admin-workspace.module.css';

export interface SiteSettingsFormValues {
  siteTitle: string;
  seoDescription: string;
  canonicalUrl?: string;
  contactEmail?: string;
  publicVisibility: boolean;
}

export function SettingsEditor({ initialSettings }: { initialSettings: SiteSettingsFormValues }) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<SiteSettingsFormValues>(initialSettings);
  const [form, setForm] = useState<SiteSettingsFormValues>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const dirty = JSON.stringify(form) !== JSON.stringify(snapshot);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteTitle: form.siteTitle.trim(),
          seoDescription: form.seoDescription.trim(),
          canonicalUrl: (form.canonicalUrl || '').trim(),
          contactEmail: (form.contactEmail || '').trim(),
          publicVisibility: Boolean(form.publicVisibility),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const fields = Object.values((data.fields ?? {}) as Record<string, string[]>).flat();
        throw new Error(fields[0] || data.error || 'Không thể lưu cài đặt hệ thống.');
      }
      setSnapshot(form);
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.page}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>CẤU HÌNH HỆ THỐNG &amp; SEO</p>
          <h1>Cài đặt Website &amp; SEO</h1>
          <p className={styles.subtitle}>
            Quản lý tiêu đề tìm kiếm Google, mô tả chia sẻ mạng xã hội, email nhận liên hệ và trạng thái hiển thị công khai của portfolio.
          </p>
        </div>
        <div className={styles.headerActions}>
          {dirty && (
            <button
              type="button"
              className="button button-outline"
              disabled={saving}
              onClick={() => {
                setForm(snapshot);
                setError('');
                setSaved(false);
              }}
            >
              Hoàn tác
            </button>
          )}
          <button type="submit" className="button button-dark" disabled={!dirty || saving}>
            {saving ? 'Đang lưu…' : 'Lưu cài đặt'}
          </button>
        </div>
      </div>

      {error && <p className={styles.alertError} role="alert">{error}</p>}
      {!dirty && saved && <p className={styles.alertSuccess} role="status">Đã lưu cài đặt hệ thống thành công.</p>}

      <div className={styles.sectionGrid}>
        <section className="admin-card form-stack">
          <div>
            <h2 className={styles.cardTitle}>Thông tin SEO &amp; Tìm kiếm</h2>
            <p className={styles.cardHint}>
              Hiển thị trên thanh tiêu đề trình duyệt, kết quả Google và thẻ xem trước khi gửi link qua Zalo / Facebook.
            </p>
          </div>

          <div className="field">
            <label>
              Tiêu đề Website (SEO Title) *
              <input
                required
                minLength={2}
                maxLength={150}
                value={form.siteTitle}
                onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
              />
            </label>
          </div>

          <div className="field">
            <label>
              Mô tả SEO (Meta Description — tối đa 300 ký tự) *
              <textarea
                required
                rows={4}
                minLength={10}
                maxLength={300}
                value={form.seoDescription}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              />
            </label>
          </div>

          <div className={styles.seoPreview}>
            <small>{form.canonicalUrl || 'https://hoanghuynh-portfolio.netlify.app'}</small>
            <strong>{form.siteTitle || 'Tiêu đề Website'}</strong>
            <p>{form.seoDescription || 'Mô tả hiển thị trên công cụ tìm kiếm Google…'}</p>
          </div>
        </section>

        <div className="form-stack">
          <section className="admin-card form-stack">
            <div>
              <h2 className={styles.cardTitle}>Tên miền &amp; Nhận thông báo</h2>
              <p className={styles.cardHint}>
                Cấu hình đường dẫn chuẩn SEO và hộp thư nhận email khi có khách gửi tin nhắn.
              </p>
            </div>

            <div className="field">
              <label>
                Tên miền chính thức (Canonical HTTPS URL)
                <input
                  maxLength={2048}
                  value={form.canonicalUrl || ''}
                  onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
                  placeholder="https://hoanghuynh-portfolio.netlify.app"
                />
              </label>
            </div>

            <div className="field">
              <label>
                Email nhận thông báo liên hệ
                <input
                  type="email"
                  maxLength={254}
                  value={form.contactEmail || ''}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  placeholder="nguyenhoanghuynh.vn@gmail.com"
                />
              </label>
            </div>
          </section>

          <section className="admin-card form-stack">
            <div>
              <h2 className={styles.cardTitle}>Chế độ hiển thị công khai</h2>
              <p className={styles.cardHint}>
                Tắt công tắc này nếu bạn muốn tạm ẩn danh sách dự án và hồ sơ để bảo trì nội dung.
              </p>
            </div>

            <label className={styles.switchRow}>
              <div>
                <strong>{form.publicVisibility ? 'Đang công khai Portfolio' : 'Đang tạm ẩn Portfolio'}</strong>
                <span>
                  {form.publicVisibility
                    ? 'Khách truy cập có thể xem đầy đủ dự án và thông tin giới thiệu.'
                    : 'Các trang công khai sẽ tạm ẩn dữ liệu từ cơ sở dữ liệu.'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={form.publicVisibility}
                onChange={(e) => setForm({ ...form, publicVisibility: e.target.checked })}
                style={{ width: '20px', height: '20px', accentColor: 'var(--a-blue)' }}
              />
            </label>
          </section>
        </div>
      </div>
    </form>
  );
}
