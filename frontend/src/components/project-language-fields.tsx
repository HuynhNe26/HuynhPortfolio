import { useId } from 'react';
import type { Draft, Language, Pair } from './project-editor-data';
import styles from './project-editor.module.css';

export function EditorField({
  label, value, onChange, rows, language = 'vi', full = false, hint, id, ...props
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  id?: string;
  rows?: number;
  language?: Language;
  full?: boolean;
  hint?: string;
  placeholder?: string;
  maxLength?: number;
  type?: 'text' | 'number';
  min?: number;
  max?: number;
}) {
  const uid = useId();
  const field = {
    ...props,
    value,
    id: id ?? uid,
    lang: language,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value),
  };
  return (
    <div className={full ? 'field ' + styles.full : 'field'}>
      <label htmlFor={field.id}>{label}</label>
      {hint && <small style={{ display: 'block', marginBottom: '4px', color: 'var(--a-muted)', lineHeight: 1.45 }}>{hint}</small>}
      {rows ? <textarea rows={rows} {...field} /> : <input {...field} />}
    </div>
  );
}

export function localizedFields<T extends Record<string, string>>(
  item: Pair<T>,
  language: Language,
  onChange: (text: T) => void,
) {
  return function localizedField(
    key: keyof T,
    label: string,
    maxLength: number,
    rows?: number,
    placeholder?: string,
    id?: string
  ) {
    const viSource = item.vi[key]?.trim();
    const enHint = language === 'en' && viSource
      ? `Bản Tiếng Việt: ${viSource.length > 140 ? viSource.slice(0, 140) + '…' : viSource}`
      : undefined;
    return (
      <EditorField
        id={id}
        language={language}
        label={language === 'en' ? `${label} (English)` : label}
        hint={enHint}
        rows={rows}
        maxLength={maxLength}
        placeholder={language === 'en' ? (viSource || 'Nhập bản dịch tiếng Anh (bỏ trống sẽ dùng bản Tiếng Việt)') : placeholder}
        value={item[language][key]}
        onChange={(value) => onChange({ ...item[language], [key]: value })}
      />
    );
  };
}

export function ProjectLanguageFields({ draft, language, onChange }: {
  draft: Draft;
  language: Language;
  onChange: (value: Partial<Draft>) => void;
}) {
  const vi = language === 'vi';
  const field = localizedFields(draft.text, language, (next) => {
    onChange({ text: { ...draft.text, [language]: next } });
  });
  return (
    <>
      <section className="admin-card form-stack">
        <h2>{vi ? 'Thông tin giới thiệu dự án (Tiếng Việt)' : 'Thông tin giới thiệu dự án (Tiếng Anh — English)'}</h2>
        {field('title', vi ? 'Tên dự án *' : 'Tên dự án', 200, undefined, 'Tên hiển thị trên thẻ dự án và trang chi tiết', 'project-title')}
        {field('tagline', 'Dòng giới thiệu ngắn dưới tiêu đề (Tagline)', 300, 2, 'Một câu ngắn gọn nêu bật giá trị cốt lõi của sản phẩm', 'project-tagline')}
        {field('summary', vi ? 'Mô tả tổng quan *' : 'Mô tả tổng quan', 3000, 4, 'Sản phẩm phục vụ ai và giải quyết bài toán thực tế gì?', 'project-summary')}
        <div className="form-grid">
          {field('category', vi ? 'Lĩnh vực sản phẩm *' : 'Lĩnh vực sản phẩm', 150, undefined, 'Ví dụ: Thương mại điện tử / Ứng dụng AI', 'project-category')}
          {field('role', vi ? 'Vai trò đảm nhiệm *' : 'Vai trò đảm nhiệm', 150, undefined, 'Lập trình viên Full-Stack', 'project-role')}
        </div>
        {field('timeline', 'Thời gian thực hiện', 150, undefined, 'Ví dụ: Tháng 08/2025 – Tháng 04/2026', 'project-timeline')}
      </section>

      <section className="admin-card form-stack">
        <h2>{vi ? 'Tóm tắt dự án trong 30 giây (Tiếng Việt)' : 'Tóm tắt dự án trong 30 giây (English)'}</h2>
        <small>Ba mục này hiển thị nổi bật ngay bên dưới màn hình giới thiệu sản phẩm để khách hàng dễ hiểu bạn đã làm gì.</small>
        {field('problem', '01. Nhu cầu thực tế / Bài toán ban đầu', 50000, 3, 'Khách hàng hoặc người dùng từng gặp khó khăn gì trước khi có hệ thống?')}
        {field('approach', '02. Giải pháp xây dựng & Cách triển khai', 50000, 3, 'Bạn đã thiết kế giao diện, quy trình và hệ thống kỹ thuật như thế nào?')}
        {field('outcome', '03. Hiệu quả & Giá trị mang lại', 50000, 3, 'Trải nghiệm và kết quả thực tế đạt được sau khi hoàn thiện sản phẩm?')}
      </section>
    </>
  );
}
