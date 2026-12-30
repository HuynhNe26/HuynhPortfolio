'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';
import { AdminTopbarActions } from './admin-topbar-actions';
import {
  DEFAULT_AI_SEARCH_CONFIG,
  mergeAiSearchConfig,
  type AiFaqItem,
  type AiSearchConfig,
} from '@/lib/ai-search';
import styles from './admin-workspace.module.css';

export interface SiteSettingsFormValues {
  siteTitle: string;
  seoDescription: string;
  canonicalUrl?: string;
  contactEmail?: string;
  publicVisibility: boolean;
  aiSearchConfig?: AiSearchConfig;
}

const AI_CRAWLER_TOGGLES: Array<{
  key: 'allowOpenAI' | 'allowPerplexity' | 'allowClaude' | 'allowGoogleAI' | 'allowOtherAI';
  name: string;
  bots: string;
}> = [
  {
    key: 'allowOpenAI',
    name: 'ChatGPT Search & OpenAI',
    bots: 'OAI-SearchBot, ChatGPT-User, GPTBot',
  },
  {
    key: 'allowPerplexity',
    name: 'Perplexity AI',
    bots: 'PerplexityBot, Perplexity-User',
  },
  {
    key: 'allowClaude',
    name: 'Claude & Anthropic',
    bots: 'ClaudeBot, Claude-Web, anthropic-ai',
  },
  {
    key: 'allowGoogleAI',
    name: 'Google Gemini & AI Overviews',
    bots: 'Google-Extended, GoogleOther',
  },
  {
    key: 'allowOtherAI',
    name: 'Các trình tìm kiếm AI khác',
    bots: 'Applebot-Extended, DuckAssistBot, Meta AI, Amazonbot',
  },
];

export function SettingsEditor({ initialSettings }: { initialSettings: SiteSettingsFormValues }) {
  const router = useRouter();
  const normalizedInitial: SiteSettingsFormValues = useMemo(
    () => ({
      siteTitle: initialSettings.siteTitle,
      seoDescription: initialSettings.seoDescription,
      canonicalUrl: initialSettings.canonicalUrl || '',
      contactEmail: initialSettings.contactEmail || '',
      publicVisibility: Boolean(initialSettings.publicVisibility),
      aiSearchConfig: mergeAiSearchConfig(initialSettings.aiSearchConfig),
    }),
    [initialSettings]
  );

  const [snapshot, setSnapshot] = useState<SiteSettingsFormValues>(normalizedInitial);
  const [form, setForm] = useState<SiteSettingsFormValues>(normalizedInitial);
  const [servicesText, setServicesText] = useState(
    (normalizedInitial.aiSearchConfig?.aiServices || []).join('\n')
  );
  const [keywordsText, setKeywordsText] = useState(
    (normalizedInitial.aiSearchConfig?.aiKeywords || []).join(', ')
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const ai: AiSearchConfig = useMemo(
    () => mergeAiSearchConfig(form.aiSearchConfig),
    [form.aiSearchConfig]
  );

  function updateAi(patch: Partial<AiSearchConfig>) {
    setForm((prev) => ({
      ...prev,
      aiSearchConfig: {
        ...mergeAiSearchConfig(prev.aiSearchConfig),
        ...patch,
      },
    }));
  }

  function updateFaq(index: number, patch: Partial<AiFaqItem>) {
    const nextFaqs = ai.aiFaqs.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    updateAi({ aiFaqs: nextFaqs });
  }

  function addFaq() {
    if (ai.aiFaqs.length >= 15) return;
    updateAi({
      aiFaqs: [...ai.aiFaqs, { question: '', answer: '' }],
    });
  }

  function removeFaq(index: number) {
    updateAi({
      aiFaqs: ai.aiFaqs.filter((_, idx) => idx !== index),
    });
  }

  function parseLines(raw: string): string[] {
    return raw
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-•*]\s*/, '').trim())
      .filter(Boolean);
  }

  function parseKeywords(raw: string): string[] {
    return raw
      .split(/[,\r\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  const normalizedDraft: SiteSettingsFormValues = useMemo(
    () => ({
      ...form,
      aiSearchConfig: {
        ...ai,
        aiServices: parseLines(servicesText),
        aiKeywords: parseKeywords(keywordsText),
      },
    }),
    [form, ai, servicesText, keywordsText]
  );

  const dirty = JSON.stringify(normalizedDraft) !== JSON.stringify(snapshot);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setError('');
    setSaved(false);

    const cleanedServices = parseLines(servicesText).slice(0, 20);
    const cleanedKeywords = parseKeywords(keywordsText).slice(0, 40);
    const cleanedFaqs = ai.aiFaqs
      .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
      .filter((f) => f.question.length >= 2 && f.answer.length >= 2)
      .slice(0, 15);

    const nextAiConfig: AiSearchConfig = {
      enabled: ai.enabled,
      allowOpenAI: ai.allowOpenAI,
      allowPerplexity: ai.allowPerplexity,
      allowClaude: ai.allowClaude,
      allowGoogleAI: ai.allowGoogleAI,
      allowOtherAI: ai.allowOtherAI,
      aiSummaryVi: ai.aiSummaryVi.trim(),
      aiSummaryEn: ai.aiSummaryEn.trim(),
      aiServices: cleanedServices,
      aiKeywords: cleanedKeywords,
      aiFaqs: cleanedFaqs,
    };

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
          aiSearchConfig: nextAiConfig,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const fields = Object.values((data.fields ?? {}) as Record<string, string[]>).flat();
        throw new Error(fields[0] || data.error || 'Không thể lưu cài đặt SEO & AI Search.');
      }
      const nextSavedState: SiteSettingsFormValues = {
        siteTitle: form.siteTitle.trim(),
        seoDescription: form.seoDescription.trim(),
        canonicalUrl: (form.canonicalUrl || '').trim(),
        contactEmail: (form.contactEmail || '').trim(),
        publicVisibility: Boolean(form.publicVisibility),
        aiSearchConfig: nextAiConfig,
      };
      setForm(nextSavedState);
      setServicesText(cleanedServices.join('\n'));
      setKeywordsText(cleanedKeywords.join(', '));
      setSnapshot(nextSavedState);
      setSaved(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form id="admin-settings-form" onSubmit={handleSubmit} className={styles.page}>
      <AdminTopbarActions>
        {dirty && <span className="hh-topbar-status is-dirty">● Chưa lưu</span>}
        {!dirty && saved && <span className="hh-topbar-status is-saved">✓ Đã lưu</span>}
        {dirty && (
          <button
            type="button"
            className="hh-topbar-btn hh-topbar-btn-ghost"
            disabled={saving}
            onClick={() => {
              setForm(snapshot);
              setServicesText((snapshot.aiSearchConfig?.aiServices || []).join('\n'));
              setKeywordsText((snapshot.aiSearchConfig?.aiKeywords || []).join(', '));
              setError('');
              setSaved(false);
            }}
          >
            Hoàn tác
          </button>
        )}
        <button
          type="submit"
          form="admin-settings-form"
          className="hh-topbar-btn hh-topbar-btn-save"
          disabled={!dirty || saving}
        >
          {saving ? 'Đang lưu…' : 'Lưu cài đặt'}
        </button>
      </AdminTopbarActions>

      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>CẤU HÌNH HỆ THỐNG, SEO &amp; AI SEARCH</p>
          <h1>Cài đặt &amp; SEO (Google + AI)</h1>
          <p className={styles.subtitle}>
            Quản lý tiêu đề tìm kiếm Google, mô tả chia sẻ mạng xã hội, tên miền chính thức và tối ưu hiển thị trên các trình tìm kiếm AI (ChatGPT, Perplexity, Gemini, Claude).
          </p>
        </div>
      </div>

      {error && (
        <p className={styles.alertError} role="alert">
          {error}
        </p>
      )}
      {!dirty && saved && (
        <p className={styles.alertSuccess} role="status">
          Đã lưu cài đặt SEO &amp; tối ưu Trình tìm kiếm AI thành công.
        </p>
      )}

      {/* ROW 1: CLASSIC SEO + DOMAIN / VISIBILITY */}
      <div className={styles.sectionGrid}>
        <section className="admin-card form-stack">
          <div>
            <h2 className={styles.cardTitle}>Thông tin SEO Google &amp; Mạng xã hội</h2>
            <p className={styles.cardHint}>
              Hiển thị trên thanh tiêu đề trình duyệt, kết quả tìm kiếm Google và thẻ xem trước khi chia sẻ link qua Zalo / Facebook.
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
                Cấu hình đường dẫn chuẩn SEO và hộp thư nhận thông báo khi có khách gửi form liên hệ.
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

            <div>
              <Link href="/admin/auto-reply" className="button button-outline">
                Tùy chỉnh Email tự động gửi lại khách →
              </Link>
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
                    ? 'Khách truy cập và công cụ tìm kiếm có thể xem đầy đủ trang web.'
                    : 'Các trang công khai đang tạm ẩn dữ liệu từ cơ sở dữ liệu.'}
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

      {/* ROW 2: AI SEARCH OPTIMIZATION (GEO / AEO) */}
      <section className="admin-card form-stack">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div>
            <h2 className={styles.cardTitle}>Tối ưu Trình tìm kiếm AI (GEO / AEO)</h2>
            <p className={styles.cardHint}>
              Kiểm soát quyền quét của các bot AI trong <code>/robots.txt</code>, tùy chỉnh hồ sơ dữ liệu chuẩn tại <code>/llms.txt</code> &amp; <code>/llms-full.txt</code> và bộ Hỏi–Đáp <code>FAQPage JSON-LD</code> để ChatGPT, Perplexity, Gemini, Claude phát hiện và giới thiệu đúng dịch vụ của bạn.
            </p>
          </div>
          <button
            type="button"
            className="button button-outline"
            onClick={() => {
              const reset = mergeAiSearchConfig(DEFAULT_AI_SEARCH_CONFIG);
              updateAi(reset);
              setServicesText(reset.aiServices.join('\n'));
              setKeywordsText(reset.aiKeywords.join(', '));
            }}
          >
            Khôi phục mẫu AI mặc định
          </button>
        </div>

        {/* Direct Live Verification Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#475569' }}>Kiểm tra trực tiếp:</span>
          <a href="/robots.txt" target="_blank" rel="noreferrer" className={styles.smallBtn}>
            /robots.txt ↗
          </a>
          <a href="/llms.txt" target="_blank" rel="noreferrer" className={styles.smallBtn}>
            /llms.txt ↗
          </a>
          <a href="/llms-full.txt" target="_blank" rel="noreferrer" className={styles.smallBtn}>
            /llms-full.txt ↗
          </a>
          <a href="/sitemap.xml" target="_blank" rel="noreferrer" className={styles.smallBtn}>
            /sitemap.xml ↗
          </a>
        </div>

        <label className={styles.switchRow}>
          <div>
            <strong>
              {ai.enabled
                ? 'Đang bật Tối ưu Trình tìm kiếm AI (llms.txt + AI Bots + FAQ JSON-LD)'
                : 'Đang tắt lập chỉ mục cho Trình tìm kiếm AI'}
            </strong>
            <span>
              {ai.enabled
                ? 'Các công cụ tìm kiếm AI được phép đọc /llms.txt, /llms-full.txt và Schema FAQ để trích dẫn chính xác về bạn.'
                : 'Tất cả bot tìm kiếm AI sẽ bị chặn lập chỉ mục trong robots.txt và llms.txt.'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={ai.enabled}
            onChange={(e) => updateAi({ enabled: e.target.checked })}
            style={{ width: '20px', height: '20px', accentColor: 'var(--a-blue)' }}
          />
        </label>

        {/* Per-AI Crawler Allowlist */}
        <div>
          <strong style={{ display: 'block', fontSize: '13.5px', color: '#0B0F17', marginBottom: '8px' }}>
            Cho phép từng trình tìm kiếm AI lập chỉ mục (robots.txt)
          </strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
            {AI_CRAWLER_TOGGLES.map((bot) => (
              <label key={bot.key} className={styles.switchRow} style={{ opacity: ai.enabled ? 1 : 0.55 }}>
                <div>
                  <strong>{bot.name}</strong>
                  <span>{bot.bots}</span>
                </div>
                <input
                  type="checkbox"
                  disabled={!ai.enabled}
                  checked={ai[bot.key]}
                  onChange={(e) => updateAi({ [bot.key]: e.target.checked })}
                  style={{ width: '19px', height: '19px', accentColor: 'var(--a-blue)' }}
                />
              </label>
            ))}
          </div>
        </div>

        {/* AI Identity Summaries */}
        <div className={styles.sectionGrid}>
          <div className="field">
            <label>
              Đoạn tóm tắt định danh cho AI trích dẫn (Tiếng Việt)
              <textarea
                rows={4}
                maxLength={2000}
                value={ai.aiSummaryVi}
                onChange={(e) => updateAi({ aiSummaryVi: e.target.value })}
                placeholder="Mô tả ngắn gọn, giàu thông tin xác thực về bạn, chuyên môn và dịch vụ bạn cung cấp..."
              />
            </label>
          </div>

          <div className="field">
            <label>
              AI Citation Summary (English)
              <textarea
                rows={4}
                maxLength={2000}
                value={ai.aiSummaryEn}
                onChange={(e) => updateAi({ aiSummaryEn: e.target.value })}
                placeholder="Concise, verifiable identity & service summary for global AI search engines..."
              />
            </label>
          </div>
        </div>

        {/* AI Services & Keywords */}
        <div className={styles.sectionGrid}>
          <div className="field">
            <label>
              Danh sách Dịch vụ chính để AI giới thiệu (mỗi dòng 1 dịch vụ)
              <textarea
                rows={5}
                value={servicesText}
                onChange={(e) => setServicesText(e.target.value)}
                placeholder={'Thiết kế website doanh nghiệp trọn gói\nHệ thống đặt lịch salon / dịch vụ\nTích hợp trợ lý AI Agentic RAG'}
              />
            </label>
          </div>

          <div className="field">
            <label>
              Từ khóa &amp; Cụm từ khách hàng hay hỏi AI (cách nhau bằng dấu phẩy)
              <textarea
                rows={5}
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="Nguyễn Hoàng Huynh, Nhận làm website TP.HCM, Thiết kế thiệp cưới điện tử, AI Agentic RAG..."
              />
            </label>
          </div>
        </div>

        {/* AI FAQ Manager (Feeds both Schema.org FAQPage JSON-LD & /llms-full.txt) */}
        <div className="form-stack">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
            <div>
              <strong style={{ display: 'block', fontSize: '14px', color: '#0B0F17' }}>
                Bộ Hỏi – Đáp chuẩn cho AI Answer Engines ({ai.aiFaqs.length}/15)
              </strong>
              <span style={{ fontSize: '12px', color: '#64748B' }}>
                Tự động xuất ra Schema.org <code>FAQPage</code> JSON-LD trên trang chủ và mục FAQ trong <code>/llms-full.txt</code>.
              </span>
            </div>
            <button
              type="button"
              className="button button-outline"
              disabled={ai.aiFaqs.length >= 15}
              onClick={addFaq}
            >
              + Thêm câu hỏi AI
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {ai.aiFaqs.map((faq, idx) => (
              <div
                key={idx}
                style={{
                  padding: '14px 16px',
                  borderRadius: '12px',
                  background: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                  <strong style={{ fontSize: '12.5px', color: '#1D4ED8' }}>Câu hỏi #{idx + 1}</strong>
                  <button
                    type="button"
                    className={styles.smallBtn}
                    onClick={() => removeFaq(idx)}
                  >
                    Xóa
                  </button>
                </div>

                <div className="field">
                  <label>
                    Câu hỏi khách có thể hỏi AI
                    <input
                      maxLength={300}
                      value={faq.question}
                      onChange={(e) => updateFaq(idx, { question: e.target.value })}
                      placeholder="VD: Nguyễn Hoàng Huynh nhận thiết kế những loại website nào?"
                    />
                  </label>
                </div>

                <div className="field">
                  <label>
                    Câu trả lời chuẩn để AI trích dẫn
                    <textarea
                      rows={3}
                      maxLength={1500}
                      value={faq.answer}
                      onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                      placeholder="Câu trả lời ngắn gọn, rõ ràng kèm thông tin liên hệ hoặc dự án thực tế..."
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </form>
  );
}
