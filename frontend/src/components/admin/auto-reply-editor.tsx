'use client';

import { useState, type FormEvent } from 'react';
import { AdminTopbarActions } from './admin-topbar-actions';
import { useRouter } from 'next/navigation';
import {
  AUTO_REPLY_ACCENT_PRESETS,
  AUTO_REPLY_PLACEHOLDERS,
  DEFAULT_AUTO_REPLY_CONFIG,
  interpolatePreview,
  type AutoReplyAdminPayload,
  type AutoReplyConfig,
} from '@/lib/auto-reply';
import styles from './auto-reply-editor.module.css';

export function AutoReplyEditor({ initial }: { initial: AutoReplyAdminPayload }) {
  const router = useRouter();
  const normalizedInitial: AutoReplyConfig = {
    ...DEFAULT_AUTO_REPLY_CONFIG,
    ...initial.config,
  };

  const [snapshot, setSnapshot] = useState<AutoReplyConfig>(normalizedInitial);
  const [form, setForm] = useState<AutoReplyConfig>(normalizedInitial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [copiedToken, setCopiedToken] = useState('');

  const [testEmail, setTestEmail] = useState(initial.emailStatus.contactTo || '');
  const [testing, setTesting] = useState(false);
  const [testMessage, setTestMessage] = useState('');
  const [testError, setTestError] = useState('');

  const dirty = JSON.stringify(form) !== JSON.stringify(snapshot);
  const accent = /^#[0-9a-fA-F]{6}$/.test(form.accentColor) ? form.accentColor : '#2563EB';

  async function saveConfig(next: AutoReplyConfig, customNote?: string) {
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload: AutoReplyConfig = {
        ...next,
        senderName: next.senderName.trim(),
        replyTo: next.replyTo.trim(),
        subject: next.subject.trim(),
        greetingVi: next.greetingVi.trim(),
        bodyVi: next.bodyVi.trim(),
        closingVi: next.closingVi.trim(),
        greetingEn: next.greetingEn.trim(),
        bodyEn: next.bodyEn.trim(),
        closingEn: next.closingEn.trim(),
        signatureName: next.signatureName.trim(),
        signatureTitle: next.signatureTitle.trim(),
        footerNoteVi: next.footerNoteVi.trim(),
        footerNoteEn: next.footerNoteEn.trim(),
        accentColor: accent,
      };
      const res = await fetch('/api/admin/auto-reply', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const fields = Object.values((data.fields ?? {}) as Record<string, string[]>).flat();
        throw new Error(fields[0] || data.error || 'Không thể lưu cấu hình email tự động.');
      }
      setForm(payload);
      setSnapshot(payload);
      setMessage(customNote || data.message || 'Đã lưu mẫu email phản hồi tự động thành công.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;
    await saveConfig(form);
  }

  async function handleSendTest() {
    if (!testEmail.trim() || testing) return;
    setTesting(true);
    setTestError('');
    setTestMessage('');
    try {
      const res = await fetch('/api/admin/auto-reply/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmail: testEmail.trim(),
          config: { ...form, accentColor: accent },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const fields = Object.values((data.fields ?? {}) as Record<string, string[]>).flat();
        throw new Error(fields[0] || data.error || 'Không thể gửi email test.');
      }
      setTestMessage(data.message || `Đã gửi email test tới ${testEmail.trim()}.`);
    } catch (err) {
      setTestError(err instanceof Error ? err.message : 'Không thể gửi email test.');
    } finally {
      setTesting(false);
    }
  }

  function handleCopyToken(token: string) {
    try {
      void navigator.clipboard?.writeText(token);
      setCopiedToken(token);
      window.setTimeout(() => setCopiedToken(''), 1400);
    } catch {
      // ignore clipboard errors
    }
  }

  const previewSubject = interpolatePreview(form.subject || DEFAULT_AUTO_REPLY_CONFIG.subject);
  const previewGreetingVi = interpolatePreview(form.greetingVi);
  const previewBodyViBlocks = interpolatePreview(form.bodyVi)
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  const previewClosingVi = interpolatePreview(form.closingVi);
  const previewGreetingEn = interpolatePreview(form.greetingEn);
  const previewBodyEnBlocks = interpolatePreview(form.bodyEn)
    .split(/\r?\n\s*\r?\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  const previewClosingEn = interpolatePreview(form.closingEn);

  return (
    <form id="admin-auto-reply-form" onSubmit={handleSubmit} className={styles.page}>
      <AdminTopbarActions>
        {dirty && <span className="hh-topbar-status is-dirty">● Chưa lưu</span>}
        {!dirty && message && !error && <span className="hh-topbar-status is-saved">✓ Đã lưu</span>}
        <button
          type="button"
          className="hh-topbar-btn hh-topbar-btn-ghost"
          disabled={saving}
          onClick={() => {
            const reset = { ...DEFAULT_AUTO_REPLY_CONFIG };
            setForm(reset);
            setError('');
            setMessage('Đã nạp lại mẫu mặc định — bấm "Lưu mẫu email" để áp dụng.');
          }}
        >
          Khôi phục mẫu
        </button>
        <button
          type="submit"
          form="admin-auto-reply-form"
          className="hh-topbar-btn hh-topbar-btn-save"
          disabled={!dirty || saving}
        >
          {saving ? 'Đang lưu…' : 'Lưu mẫu email'}
        </button>
      </AdminTopbarActions>

      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>CHĂM SÓC KHÁCH HÀNG TỰ ĐỘNG</p>
          <h1 className={styles.title}>Email Tự động Gửi lại Khách</h1>
          <p className={styles.subtitle}>
            Tùy chỉnh tiêu đề, nội dung song ngữ, chữ ký, màu thương hiệu và bật/tắt email xác nhận tự động gửi ngay sau khi khách điền form liên hệ.
          </p>
        </div>
      </div>

      {!initial.emailStatus.hasEmailKey && (
        <div className={styles.noticeWarn} role="status">
          <strong>Chưa phát hiện RESEND_API_KEY trên máy chủ</strong>
          Bạn vẫn có thể soạn và lưu sẵn mẫu email tại đây; khi cấu hình khóa <code>RESEND_API_KEY</code>, hệ thống sẽ tự động gửi mẫu này cho mọi khách liên hệ.
        </div>
      )}

      {initial.emailStatus.hasEmailKey && initial.emailStatus.testSender && (
        <div className={styles.noticeWarn} role="status">
          <strong>Đang dùng địa chỉ gửi thử nghiệm ({initial.emailStatus.sender})</strong>
          Địa chỉ <code>@resend.dev</code> chỉ gửi được tới email đăng ký tài khoản Resend. Để gửi tự động cho mọi khách hàng, hãy cấu hình <code>CONTACT_FROM</code> theo domain đã xác minh trên Resend.
        </div>
      )}

      {error && (
        <p className={styles.alertError} role="alert">
          {error}
        </p>
      )}
      {message && !error && (
        <p className={styles.alertSuccess} role="status">
          {message}
        </p>
      )}

      <div className={styles.workspace}>
        {/* LEFT COLUMN: FULL TEMPLATE EDITOR */}
        <div className={styles.editorCol}>
          <section className={styles.card}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div>
                <h2 className={styles.cardTitle}>Trạng thái &amp; Thông tin người gửi</h2>
                <p className={styles.cardHint}>Bật/tắt gửi phản hồi tự động và cấu hình tiêu đề hiển thị trong hộp thư khách.</p>
              </div>
              <span className={form.enabled ? styles.activeBadge : styles.disabledBadge}>
                {form.enabled ? 'Đang bật tự động' : 'Đang tắt'}
              </span>
            </div>

            <label className={`${styles.toggleRow} ${form.enabled ? styles.toggleRowActive : ''}`}>
              <div>
                <strong>Tự động gửi email xác nhận cho khách sau khi gửi form</strong>
                <span>Khách điền form liên hệ ở trang chủ hoặc /contact sẽ nhận ngay email theo mẫu bên dưới.</span>
              </div>
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                style={{ width: '20px', height: '20px', flexShrink: 0, accentColor: 'var(--a-blue)' }}
              />
            </label>

            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label htmlFor="ar-sender">Tên hiển thị người gửi</label>
                <input
                  id="ar-sender"
                  maxLength={120}
                  value={form.senderName}
                  onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                  placeholder="Nguyễn Hoàng Huynh"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="ar-reply-to">Email Reply-To (tùy chọn)</label>
                <input
                  id="ar-reply-to"
                  type="email"
                  maxLength={254}
                  value={form.replyTo}
                  onChange={(e) => setForm({ ...form, replyTo: e.target.value })}
                  placeholder="nguyenhoanghuynh.vn@gmail.com"
                />
                <span className={styles.fieldHelp}>Nếu điền, khách bấm Reply sẽ trả lời thẳng về email này.</span>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="ar-subject">Tiêu đề Email (Subject) *</label>
              <input
                id="ar-subject"
                required
                minLength={2}
                maxLength={240}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>

            <div className={styles.tokensBar}>
              <span className={styles.tokensLabel}>Biến động (bấm để copy):</span>
              {AUTO_REPLY_PLACEHOLDERS.map((item) => (
                <button
                  key={item.token}
                  type="button"
                  className={styles.tokenBtn}
                  onClick={() => handleCopyToken(item.token)}
                  title={`Sao chép ${item.token}`}
                >
                  <code>{item.token}</code>
                  <span>{copiedToken === item.token ? 'Đã copy!' : item.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className={styles.card}>
            <div>
              <h2 className={styles.cardTitle}>Nội dung Tiếng Việt</h2>
              <p className={styles.cardHint}>Xuống dòng 2 lần để tách đoạn văn gọn đẹp trong email HTML.</p>
            </div>

            <div className={styles.field}>
              <label htmlFor="ar-greeting-vi">Lời chào mở đầu</label>
              <input
                id="ar-greeting-vi"
                maxLength={240}
                value={form.greetingVi}
                onChange={(e) => setForm({ ...form, greetingVi: e.target.value })}
                placeholder="Xin chào {name},"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="ar-body-vi">Nội dung phản hồi chính *</label>
              <textarea
                id="ar-body-vi"
                required
                rows={5}
                maxLength={5000}
                value={form.bodyVi}
                onChange={(e) => setForm({ ...form, bodyVi: e.target.value })}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="ar-closing-vi">Lời kết</label>
              <textarea
                id="ar-closing-vi"
                rows={2}
                maxLength={1000}
                value={form.closingVi}
                onChange={(e) => setForm({ ...form, closingVi: e.target.value })}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="ar-footer-vi">Ghi chú nhỏ cuối email (Tiếng Việt)</label>
              <input
                id="ar-footer-vi"
                maxLength={400}
                value={form.footerNoteVi}
                onChange={(e) => setForm({ ...form, footerNoteVi: e.target.value })}
              />
            </div>
          </section>

          <section className={styles.card}>
            <label className={`${styles.toggleRow} ${form.includeEnglish ? styles.toggleRowActive : ''}`}>
              <div>
                <strong>Kèm bản song ngữ Tiếng Anh</strong>
                <span>Bật nếu bạn có khách quốc tế; tắt nếu chỉ muốn gửi gọn 100% bằng Tiếng Việt.</span>
              </div>
              <input
                type="checkbox"
                checked={form.includeEnglish}
                onChange={(e) => setForm({ ...form, includeEnglish: e.target.checked })}
                style={{ width: '20px', height: '20px', flexShrink: 0, accentColor: 'var(--a-blue)' }}
              />
            </label>

            {form.includeEnglish && (
              <>
                <div className={styles.field}>
                  <label htmlFor="ar-greeting-en">Opening Greeting (English)</label>
                  <input
                    id="ar-greeting-en"
                    maxLength={240}
                    value={form.greetingEn}
                    onChange={(e) => setForm({ ...form, greetingEn: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="ar-body-en">Main Body (English)</label>
                  <textarea
                    id="ar-body-en"
                    rows={4}
                    maxLength={5000}
                    value={form.bodyEn}
                    onChange={(e) => setForm({ ...form, bodyEn: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="ar-closing-en">Closing Note (English)</label>
                  <textarea
                    id="ar-closing-en"
                    rows={2}
                    maxLength={1000}
                    value={form.closingEn}
                    onChange={(e) => setForm({ ...form, closingEn: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="ar-footer-en">Footer Note (English)</label>
                  <input
                    id="ar-footer-en"
                    maxLength={400}
                    value={form.footerNoteEn}
                    onChange={(e) => setForm({ ...form, footerNoteEn: e.target.value })}
                  />
                </div>
              </>
            )}
          </section>

          <section className={styles.card}>
            <div>
              <h2 className={styles.cardTitle}>Chữ ký, Khung tóm tắt &amp; Màu thương hiệu</h2>
              <p className={styles.cardHint}>Tùy chỉnh phần chữ ký cuối thư và màu viền nhận diện của email.</p>
            </div>

            <label className={`${styles.toggleRow} ${form.includeSubmittedInfo ? styles.toggleRowActive : ''}`}>
              <div>
                <strong>Đính kèm khung tóm tắt nội dung khách vừa gửi</strong>
                <span>Hiển thị lại Họ tên, Email, SĐT, Thời gian &amp; Lời nhắn để khách dễ đối chiếu.</span>
              </div>
              <input
                type="checkbox"
                checked={form.includeSubmittedInfo}
                onChange={(e) => setForm({ ...form, includeSubmittedInfo: e.target.checked })}
                style={{ width: '20px', height: '20px', flexShrink: 0, accentColor: 'var(--a-blue)' }}
              />
            </label>

            <div className={styles.twoCol}>
              <div className={styles.field}>
                <label htmlFor="ar-sig-name">Tên chữ ký</label>
                <input
                  id="ar-sig-name"
                  maxLength={150}
                  value={form.signatureName}
                  onChange={(e) => setForm({ ...form, signatureName: e.target.value })}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="ar-sig-title">Chức danh / Thương hiệu</label>
                <input
                  id="ar-sig-title"
                  maxLength={200}
                  value={form.signatureTitle}
                  onChange={(e) => setForm({ ...form, signatureTitle: e.target.value })}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label>Màu nhấn email</label>
              <div className={styles.colorRow}>
                {AUTO_REPLY_ACCENT_PRESETS.map((preset) => (
                  <button
                    key={preset.color}
                    type="button"
                    className={`${styles.colorSwatch} ${accent.toLowerCase() === preset.color.toLowerCase() ? styles.colorSwatchActive : ''}`}
                    style={{ background: preset.color }}
                    onClick={() => setForm({ ...form, accentColor: preset.color })}
                    title={preset.label}
                    aria-label={preset.label}
                  />
                ))}
                <input
                  type="color"
                  className={styles.colorPicker}
                  value={accent}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  aria-label="Chọn màu nhấn tùy chỉnh"
                />
                <span className={styles.fieldHelp}>{accent.toUpperCase()}</span>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: LIVE EMAIL PREVIEW + TEST SENDER */}
        <div className={styles.previewCol}>
          <section className={styles.card}>
            <div>
              <h2 className={styles.cardTitle}>Xem trước Email thực tế</h2>
              <p className={styles.cardHint}>Cập nhật ngay khi bạn gõ (hiển thị với dữ liệu khách mẫu: Nguyễn Minh Anh).</p>
            </div>

            <div className={styles.previewShell}>
              <div className={styles.previewMeta}>
                <div className={styles.previewSubject}>{previewSubject}</div>
                <div>
                  <strong>Từ:</strong> {form.senderName || 'Portfolio'} &lt;{initial.emailStatus.sender.replace(/.*<|>/g, '')}&gt;
                </div>
                <div>
                  <strong>Đến:</strong> Nguyễn Minh Anh &lt;minhanh.client@gmail.com&gt;
                </div>
                {form.replyTo && (
                  <div>
                    <strong>Reply-To:</strong> {form.replyTo}
                  </div>
                )}
              </div>

              <div className={styles.previewBodyWrap}>
                <div className={styles.previewPaper} style={{ borderTopColor: accent }}>
                  {previewGreetingVi && <p className={styles.previewGreeting}>{previewGreetingVi}</p>}
                  {previewBodyViBlocks.map((block, i) => (
                    <p key={`vi-${i}`} className={styles.previewPara}>
                      {block}
                    </p>
                  ))}

                  {form.includeEnglish && (previewGreetingEn || previewBodyEnBlocks.length > 0) && (
                    <div className={styles.previewEnBlock}>
                      {previewGreetingEn && <p className={styles.previewGreeting}>{previewGreetingEn}</p>}
                      {previewBodyEnBlocks.map((block, i) => (
                        <p key={`en-${i}`} className={styles.previewPara}>
                          {block}
                        </p>
                      ))}
                    </div>
                  )}

                  {form.includeSubmittedInfo && (
                    <div className={styles.previewInfoBox}>
                      <p className={styles.previewInfoLabel} style={{ color: accent }}>
                        {form.includeEnglish ? 'THÔNG TIN LIÊN HỆ | CONTACT INFORMATION' : 'THÔNG TIN BẠN ĐÃ GỬI'}
                      </p>
                      <p>
                        <strong>• Họ và tên{form.includeEnglish ? ' (Full Name)' : ''}:</strong> Nguyễn Minh Anh
                      </p>
                      <p>
                        <strong>• Email:</strong> minhanh.client@gmail.com
                      </p>
                      <p>
                        <strong>• Số điện thoại{form.includeEnglish ? ' (Phone)' : ''}:</strong> 0909 123 456
                      </p>
                      <p>
                        <strong>• Thời gian{form.includeEnglish ? ' (Time)' : ''}:</strong> 23/12/2026 09:30
                      </p>
                      <p>
                        <strong>• Lời nhắn{form.includeEnglish ? ' (Message)' : ''}:</strong>
                        <br />
                        Xin chào Nguyễn Hoàng Huynh, tôi quan tâm đến sản phẩm Fashion Nail Morley và muốn được tư vấn xây dựng website tương tự cho cửa hàng của mình.
                      </p>
                    </div>
                  )}

                  <hr className={styles.previewHr} />

                  {previewClosingVi && <p className={styles.previewPara}>{previewClosingVi}</p>}
                  {form.includeEnglish && previewClosingEn && (
                    <p className={styles.previewPara}>{previewClosingEn}</p>
                  )}

                  <p style={{ margin: '10px 0 0', fontSize: '13px' }}>
                    {form.includeEnglish ? 'Trân trọng | Best regards,' : 'Trân trọng,'}
                    <br />
                    {form.signatureName && <strong>{form.signatureName}</strong>}
                    {form.signatureName && form.signatureTitle && <br />}
                    {form.signatureTitle && <span style={{ color: '#64748B' }}>{form.signatureTitle}</span>}
                  </p>

                  {(form.footerNoteVi || (form.includeEnglish && form.footerNoteEn)) && (
                    <>
                      <hr className={styles.previewHr} />
                      {form.footerNoteVi && (
                        <p className={styles.previewFooterNote}>{interpolatePreview(form.footerNoteVi)}</p>
                      )}
                      {form.includeEnglish && form.footerNoteEn && (
                        <p className={styles.previewFooterNote}>{interpolatePreview(form.footerNoteEn)}</p>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className={styles.card}>
            <div>
              <h2 className={styles.cardTitle}>Gửi Email Test về hộp thư của bạn</h2>
              <p className={styles.cardHint}>
                Kiểm tra giao diện hiển thị thực tế trên Gmail / Outlook theo đúng nội dung bạn vừa soạn.
              </p>
            </div>

            <div className={styles.field}>
              <div className={styles.testRow}>
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="Nhập email nhận test..."
                  aria-label="Địa chỉ email nhận test"
                />
                <button
                  type="button"
                  className="button button-outline"
                  disabled={testing || !testEmail.trim() || !initial.emailStatus.hasEmailKey}
                  onClick={() => void handleSendTest()}
                >
                  {testing ? 'Đang gửi…' : 'Gửi test ngay'}
                </button>
              </div>
            </div>

            {testError && (
              <p className={styles.alertError} role="alert">
                {testError}
              </p>
            )}
            {testMessage && !testError && (
              <p className={styles.alertSuccess} role="status">
                {testMessage}
              </p>
            )}
          </section>
        </div>
      </div>
    </form>
  );
}
