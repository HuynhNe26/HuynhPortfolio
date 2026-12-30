import Image from 'next/image';
import { validUrl, type Draft, type Language, type Pair, type Photo } from './project-editor-data';
import styles from './project-editor.module.css';

function PreviewImage({ url, alt, caption, description }: {
  url: string; alt: string; caption?: string; description?: string;
}) {
  if (!validUrl(url)) return null;
  return (
    <figure>
      <Image src={url.trim()} width={1280} height={720} unoptimized alt={alt || caption || ''} />
      {(caption || description) && <figcaption>{caption}{description && <p>{description}</p>}</figcaption>}
    </figure>
  );
}

export function ProjectPreview({ draft, language }: { draft: Draft; language: Language }) {
  function local<T extends Record<string, string>>(pair: Pair<T>) {
    const text = { ...pair.vi };
    for (const key in text) text[key] = pair[language][key].trim() ? pair[language][key] : pair.vi[key];
    return text;
  }
  const vi = language === 'vi';
  const text = local(draft.text);
  const photos = (items: Photo[]) => (
    <div className={styles.photos}>
      {items.map((item) => <PreviewImage key={item.id} url={item.url} {...local(item)} />)}
    </div>
  );
  const activeReport = draft.hasReportUrl ? draft.reportUrl : '';
  const links = [
    [draft.liveUrl, vi ? 'Xem website thực tế' : 'Visit Live Website'],
    [draft.sourceUrl, vi ? 'Mã nguồn GitHub' : 'GitHub Source'],
    [activeReport, vi ? 'Xem tài liệu báo cáo' : 'View Project Report'],
  ];

  return (
    <article className={'admin-card form-stack ' + styles.preview} lang={language}>
      {draft.comingSoon && (
        <small>
          {vi
            ? '⏳ Chế độ Sắp ra mắt đang bật — toàn bộ nút xem & trang chi tiết sẽ bị ẩn trên website công khai cho đến khi bạn tắt chế độ này.'
            : '⏳ Coming Soon mode is ON — all action buttons and the detail page stay hidden publicly until launched.'}
        </small>
      )}
      {draft.underConstruction && <small>{vi ? 'Trang chi tiết đang được hoàn thiện.' : 'This project page is under construction.'}</small>}
      <header style={{ backgroundColor: draft.themeBg, color: draft.themeColor }}>
        <span>{[text.category, text.timeline || draft.year, text.role].filter(Boolean).join(' · ')}</span>
        <h2>{text.title || (vi ? 'Tên dự án' : 'Project title')}</h2>
        {text.tagline && <p style={{ margin: '6px 0 0', fontWeight: 500 }}>{text.tagline}</p>}
      </header>
      <p>{text.summary}</p>
      <div className={styles.actions}>
        {links.filter(([url]) => validUrl(url)).map(([url, name]) => (
          <a key={name} className="button button-outline" href={url.trim()} target="_blank" rel="noreferrer">{name} ↗</a>
        ))}
      </div>
      <PreviewImage url={draft.coverUrl} alt={text.title} />
      {(['problem', 'approach', 'outcome'] as const).map((key, i) => text[key] && (
        <section key={key}>
          <h3>{(vi ? ['01. Nhu cầu thực tế', '02. Giải pháp xây dựng', '03. Hiệu quả mang lại'] : ['01. Client & User Need', '02. What Was Built', '03. Real-World Impact'])[i]}</h3>
          <p>{text[key]}</p>
        </section>
      ))}
      {draft.features.map((item) => {
        const f = local(item);
        return (
          <section key={item.id}>
            {f.category && <small>{f.category}</small>}
            <h3>{f.title}</h3>
            <p>{f.description}</p>
            {item.showImage && (
              <PreviewImage url={item.url} alt={f.screenshotAlt || f.title} caption={f.screenshotCaption} />
            )}
          </section>
        );
      })}
      {photos(draft.gallery)}
      {draft.chapters.map((item) => {
        const c = local(item);
        return (
          <section key={item.id}>
            <h3>{item.number} · {c.title}</h3>
            <p>{c.content}</p>
            {photos(item.photos)}
            <p>{c.technicalNotes}</p>
          </section>
        );
      })}
      <small>{draft.technologies}</small>
    </article>
  );
}
