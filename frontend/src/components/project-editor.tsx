'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { MediaField } from '@/components/admin/media-field';
import { skillIcons } from '@/lib/skill-icons';
import { STORYTELLING_MODES_CATALOG, type Project } from '@/lib/types';
import { TechIcon } from './tech-icon';
import { chapter, feature, initialDraft, photo, projectPayload, slugify, validUrl, type Draft, type Language } from './project-editor-data';
import { EditorField, ProjectLanguageFields } from './project-language-fields';
import { Chapters, Features, Photos } from './project-editor-media';
import { ProjectPreview } from './project-editor-preview';
import { AdminTopbarActions } from '@/components/admin/admin-topbar-actions';
import styles from './project-editor.module.css';

const sections = {
  overview: 'Tổng quan & Liên kết',
  features: 'Chức năng & Ảnh',
  gallery: 'Thư viện giao diện',
  chapters: 'Chương nâng cao',
  settings: 'Giao diện & SEO',
} as const;
type Section = keyof typeof sections;
type Change = (value: Partial<Draft>) => void;
const suggestions = Object.values(skillIcons).flat();

function countEnglishProgress(draft: Draft): { done: number; total: number } {
  const keys = ['title', 'summary', 'category', 'role', 'problem', 'approach', 'outcome'] as const;
  const total = keys.filter((k) => Boolean(draft.text.vi[k].trim())).length || keys.length;
  const done = keys.filter((k) => Boolean(draft.text.en[k].trim())).length;
  return { done, total };
}

function validate(draft: Draft, publish: boolean): [Section, string] | undefined {
  const { title, summary, category, role } = draft.text.vi;
  if (title.trim().length < 2) return ['overview', 'Nhập tên dự án bằng Tiếng Việt (tối thiểu 2 ký tự).'];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug) || draft.slug.length < 2) {
    return ['overview', 'Đường dẫn (slug) cần ít nhất 2 ký tự, chỉ dùng chữ thường không dấu, chữ số và dấu gạch ngang.'];
  }
  if (publish && summary.trim().length < 10) return ['overview', 'Mô tả tổng quan Tiếng Việt cần ít nhất 10 ký tự.'];
  if (publish && (category.trim().length < 2 || role.trim().length < 2)) {
    return ['overview', 'Lĩnh vực và vai trò trong bản Tiếng Việt cần ít nhất 2 ký tự mỗi mục.'];
  }
  const techs = draft.technologies.split(',').map((t) => t.trim()).filter(Boolean);
  if (publish && !techs.length) return ['overview', 'Chọn hoặc nhập ít nhất một công nghệ trước khi xuất bản.'];
  if (techs.length > 100 || techs.some((t) => t.length > 100)) return ['overview', 'Tối đa 100 công nghệ, mỗi tên tối đa 100 ký tự.'];
  const year = Number(draft.year);
  if (!Number.isInteger(year) || year < 1990 || year > 2100) return ['overview', 'Năm thực hiện phải từ 1990 đến 2100.'];
  if (draft.teamSize && (!Number.isInteger(+draft.teamSize) || +draft.teamSize < 1 || +draft.teamSize > 500)) {
    return ['overview', 'Quy mô nhóm cần từ 1 đến 500 thành viên.'];
  }
  if (draft.order && !Number.isInteger(+draft.order)) return ['overview', 'Thứ tự hiển thị phải là số nguyên.'];
  if (draft.coverUrl && !validUrl(draft.coverUrl)) return ['overview', 'Đường dẫn ảnh bìa chưa đúng định dạng HTTPS hoặc /.'];
  if (draft.liveUrl && !validUrl(draft.liveUrl)) return ['overview', 'Link Website / Demo cần bắt đầu bằng https:// hoặc /.'];
  if (draft.sourceUrl && !validUrl(draft.sourceUrl)) return ['overview', 'Link mã nguồn GitHub cần bắt đầu bằng https://.'];
  if (draft.hasReportUrl && draft.reportUrl && !validUrl(draft.reportUrl)) {
    return ['overview', 'Link Báo cáo cần bắt đầu bằng https:// hoặc đường dẫn nội bộ /.'];
  }
  for (const [index, item] of draft.features.entries()) {
    if (publish && (!item.vi.title.trim() || !item.vi.description.trim())) {
      return ['features', 'Bổ sung tên và mô tả Tiếng Việt cho chức năng số ' + (index + 1) + '.'];
    }
    if (item.showImage && item.url && !validUrl(item.url)) {
      return ['features', 'Kiểm tra đường dẫn ảnh của chức năng số ' + (index + 1) + '.'];
    }
  }
  const invalidPhoto = (item: { url: string }) => (publish || item.url.trim()) && !validUrl(item.url);
  const index = draft.gallery.findIndex(invalidPhoto);
  if (index >= 0) return ['gallery', 'Bổ sung đường dẫn hợp lệ hoặc xóa ảnh giao diện số ' + (index + 1) + '.'];
  for (const [i, chapter] of draft.chapters.entries()) {
    const name = 'Chương thứ ' + (i + 1);
    if (!chapter.number.trim()) return ['chapters', name + ' cần số thứ tự chương.'];
    if (publish && (!chapter.vi.title.trim() || !chapter.vi.content.trim())) {
      return ['chapters', name + ' cần tiêu đề và nội dung Tiếng Việt.'];
    }
    if (chapter.photos.some(invalidPhoto)) return ['chapters', name + ' có đường dẫn ảnh chưa hợp lệ.'];
    if ([chapter.vi, chapter.en].some((item) => item.technicalNotes.split('\n').some((line) => line.length > 1000))) {
      return ['chapters', name + ' có dòng ghi chú dài hơn 1.000 ký tự.'];
    }
  }
}

function ProjectLinksCard({ draft, update }: { draft: Draft; update: Change }) {
  return (
    <section className="admin-card form-stack">
      <h2>Liên kết Sản phẩm &amp; Báo cáo</h2>
      <small>Để trống liên kết nào bạn muốn tự động ẩn nút trên thẻ dự án và trang chi tiết.</small>

      <EditorField
        label="Website thực tế / Bản Demo (tùy chọn)"
        maxLength={2048}
        placeholder="https://..."
        value={draft.liveUrl}
        onChange={(liveUrl) => update({ liveUrl })}
      />

      <EditorField
        label="Mã nguồn GitHub (tùy chọn)"
        maxLength={2048}
        placeholder="https://github.com/..."
        value={draft.sourceUrl}
        onChange={(sourceUrl) => update({ sourceUrl })}
      />

      <div
        style={{
          padding: '13px 14px',
          borderRadius: '12px',
          border: '1px solid var(--a-border)',
          background: 'var(--a-bg)',
          display: 'grid',
          gap: '10px',
        }}
      >
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={draft.hasReportUrl}
            onChange={(event) =>
              update({
                hasReportUrl: event.target.checked,
                reportUrl: event.target.checked ? draft.reportUrl : '',
              })
            }
          />
          <span>
            Đính kèm liên kết Báo cáo dự án (PDF / Google Docs / Slide)
            <small style={{ display: 'block', fontWeight: 400, marginTop: '2px' }}>
              {draft.hasReportUrl
                ? 'Nút "Xem báo cáo" sẽ hiển thị trên thẻ dự án và trang chi tiết.'
                : 'Đang tắt — nút "Xem báo cáo" sẽ được ẩn hoàn toàn.'}
            </small>
          </span>
        </label>

        {draft.hasReportUrl && (
          <>
            <EditorField
              label="Đường dẫn Báo cáo dự án"
              maxLength={2048}
              placeholder="https://docs.google.com/... hoặc /reports/bao-cao.pdf"
              value={draft.reportUrl}
              onChange={(reportUrl) => update({ reportUrl, hasReportUrl: true })}
            />
            {validUrl(draft.reportUrl) && (
              <div>
                <a
                  href={draft.reportUrl.trim()}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.back}
                  style={{ fontSize: '12.5px' }}
                >
                  Kiểm tra liên kết báo cáo ↗
                </a>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function ProjectDetails({ draft, update, onBusyChange }: {
  draft: Draft; update: Change; onBusyChange: (busy: boolean) => void;
}) {
  const selected = draft.technologies.split(',').map((tech) => tech.trim()).filter(Boolean);
  const generated = slugify(draft.text.vi.title);
  return (
    <div className="form-stack">
      <section className="admin-card form-stack">
        <h2>Phân loại &amp; Trạng thái dự án</h2>
        <div className="field">
          <label htmlFor="project-slug">Đường dẫn (Slug) *</label>
          <div className={styles.slug}>
            <span>/projects/</span>
            <input id="project-slug" maxLength={120} value={draft.slug}
              onChange={(e) => update({ slug: e.target.value })} placeholder="ten-du-an" />
            <button type="button" disabled={!generated || draft.slug === generated}
              onClick={() => update({ slug: generated })}>Tạo từ tên</button>
          </div>
        </div>
        <div className={styles.two}>
          <div className="field">
            <label htmlFor="project-type">Nhóm dự án</label>
            <select id="project-type" value={draft.projectType} onChange={(e) => update({ projectType: e.target.value as Draft['projectType'] })}>
              <option value="real">Dự án thực tế / Khách hàng</option>
              <option value="academic">Dự án học tập / Nghiên cứu</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="project-status">Tiến độ</label>
            <select id="project-status" value={draft.status} onChange={(e) => update({ status: e.target.value as Draft['status'] })}>
              <option value="Completed">Đã hoàn thành</option>
              <option value="Ongoing">Đang phát triển</option>
            </select>
          </div>
          <EditorField label="Năm thực hiện *" type="number" min={1990} max={2100} value={draft.year} onChange={(year) => update({ year })} />
          <EditorField label="Quy mô nhóm (1 = Độc lập)" type="number" min={1} max={500} value={draft.teamSize} onChange={(teamSize) => update({ teamSize })} />
        </div>
        <EditorField label="Thứ tự ưu tiên hiển thị (số nhỏ lên trước)" type="number" value={draft.order} onChange={(order) => update({ order })} />
        <label className={styles.check}>
          <input type="checkbox" checked={draft.featured} onChange={(event) => update({ featured: event.target.checked })} />
          Đánh dấu Dự án nổi bật trên Trang chủ
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={draft.comingSoon} onChange={(event) => update({ comingSoon: event.target.checked })} />
          Chế độ &ldquo;Sắp ra mắt&rdquo; — Ẩn toàn bộ nút xem sản phẩm &amp; khóa trang chi tiết cho đến khi chính thức ra mắt
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={draft.detailEnabled} onChange={(event) => update({ detailEnabled: event.target.checked })} />
          Bật trang mô tả chi tiết dự án (/projects/{draft.slug || '...'}) — Tắt đi sẽ chỉ hiển thị link Web &amp; GitHub
        </label>
        <label className={styles.check}>
          <input type="checkbox" checked={draft.underConstruction} onChange={(event) => update({ underConstruction: event.target.checked })} />
          Hiển thị thông báo &ldquo;Đang hoàn thiện nội dung&rdquo; trên trang chi tiết
        </label>
      </section>

      <section className="admin-card form-stack">
        <MediaField label="Ảnh bìa & Màn hình đại diện dự án" value={draft.coverUrl} alt={draft.text.vi.title} onBusyChange={onBusyChange}
          onChange={(coverUrl) => update({ coverUrl })} />
      </section>

      <ProjectLinksCard draft={draft} update={update} />

      <section className="admin-card form-stack">
        <EditorField label="Công nghệ sử dụng *" rows={3} placeholder="React.js, Next.js, TypeScript, PostgreSQL (Neon)" value={draft.technologies}
          onChange={(technologies) => update({ technologies })} />
        <small>Ngăn cách bằng dấu phẩy hoặc bấm chọn nhanh icon công nghệ bên dưới ({selected.length} đã chọn).</small>
        <details className={styles.picker} open>
          <summary>Chọn nhanh từ danh sách Icon công nghệ</summary>
          <div className={styles.actions}>
            {suggestions.map((name) => {
              const active = selected.includes(name);
              return (
                <button key={name} type="button" aria-pressed={active} onClick={() => {
                  const next = active ? selected.filter((tech) => tech !== name) : [...selected, name];
                  update({ technologies: next.join(', ') });
                }}>
                  <TechIcon name={name} />{name}
                </button>
              );
            })}
          </div>
        </details>
      </section>
    </div>
  );
}

function ProjectSettings({ draft, update }: { draft: Draft; update: Change }) {
  return (
    <div className={styles.columns}>
      <div className="form-stack">
        <ProjectLinksCard draft={draft} update={update} />
        <section className="admin-card form-stack">
          <h2>Xem trước kết quả tìm kiếm SEO</h2>
          <div className={styles.searchPreview}>
            <small>/projects/{draft.slug || 'ten-du-an'}</small>
            <strong>{draft.text.vi.title || 'Tên dự án Tiếng Việt'}</strong>
            <span>{draft.text.vi.summary || 'Mô tả tổng quan dự án sẽ hiển thị tại đây…'}</span>
          </div>
        </section>
      </div>

      <section className="admin-card form-stack">
        <h2>Phong cách Trình bày &amp; Màu sắc</h2>
        <div className="field">
          <label htmlFor="storytelling">Bố cục trang chi tiết</label>
          <select id="storytelling" value={draft.storytellingStyle} onChange={(e) => update({ storytellingStyle: e.target.value })}>
            <option value="product-showcase">Giới thiệu sản phẩm trực quan (Khuyên dùng)</option>
            {STORYTELLING_MODES_CATALOG.map((item) => <option value={item.id} key={item.id}>{item.titleVi}</option>)}
            {draft.storytellingStyle !== 'product-showcase' && !STORYTELLING_MODES_CATALOG.some((item) => item.id === draft.storytellingStyle) &&
              <option value={draft.storytellingStyle}>{draft.storytellingStyle}</option>}
          </select>
        </div>
        {(['themeColor', 'themeBg'] as const).map((key) => (
          <label key={key} className={styles.color}>
            <input type="color" value={draft[key]} onChange={(e) => update({ [key]: e.target.value })} />
            {key === 'themeColor' ? 'Màu nhấn chủ đạo' : 'Màu nền nhấn nhẹ'}
            <code>{draft[key]}</code>
          </label>
        ))}
      </section>
    </div>
  );
}

export function ProjectEditor({ project }: { project?: Project }) {
  const router = useRouter();
  const [draft, setDraft] = useState(() => initialDraft(project));
  const [language, setLanguage] = useState<Language>('vi');
  const [section, setSection] = useState<Section>('overview');
  const [preview, setPreview] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const editor = useRef<HTMLDivElement>(null);
  const busy = uploading || saving;
  const enProgress = countEnglishProgress(draft);

  useEffect(() => {
    if (!dirty && !busy) return;
    const unload = (event: BeforeUnloadEvent) => event.preventDefault();
    function navigate(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link || link.target === '_blank' || event.ctrlKey || event.metaKey || event.shiftKey || link.hash) return;
      if (busy || !window.confirm('Rời trang và bỏ các thay đổi chưa lưu?')) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', navigate, true);
    return () => {
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', navigate, true);
    };
  }, [dirty, busy]);

  function update(patch: Partial<Draft>) {
    if (patch.text && !project && draft.slug === slugify(draft.text.vi.title)) {
      patch.slug = slugify(patch.text.vi.title);
    }
    setDraft((current) => ({ ...current, ...patch }));
    setDirty(true);
    setError('');
  }

  function show(next: Section) {
    setPreview(false);
    setSection(next);
    editor.current?.scrollIntoView({ block: 'start' });
  }

  async function save(publish: boolean) {
    if (busy) return;
    const problem = validate(draft, publish);
    if (problem) {
      setLanguage('vi');
      show(problem[0]);
      setError(problem[1]);
      return;
    }
    if (!publish && project?.published && !window.confirm('Chuyển dự án về bản nháp và ẩn khỏi portfolio công khai?')) return;
    setSaving(true);
    setError('');
    const id = project?._id && !project._id.startsWith('default-') ? project._id : undefined;
    try {
      const response = await fetch('/api/admin/projects' + (id ? '/' + encodeURIComponent(id) : ''), {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectPayload(draft, publish)),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const fields = Object.values((data.fields ?? {}) as Record<string, string[]>).flat();
        if (response.status === 409) throw new Error('Đường dẫn (slug) này đã tồn tại. Vui lòng chọn đường dẫn khác.');
        throw new Error(fields[0] || data.error || 'Không thể lưu dự án. Vui lòng thử lại.');
      }
      setDirty(false);
      router.push('/admin/projects');
      router.refresh();
    } catch (err) {
      setSaving(false);
      setError(err instanceof Error ? err.message : 'Không thể kết nối đến máy chủ.');
      editor.current?.scrollIntoView({ block: 'start' });
    }
  }

  return (
    <div className={'admin-page ' + styles.editor} ref={editor}>
      <AdminTopbarActions>
        {dirty && <span className="hh-topbar-status is-dirty">● Chưa lưu</span>}
        {project?.published && draft.slug && draft.detailEnabled && !draft.comingSoon && (
          <Link href={`/projects/${draft.slug}`} target="_blank" rel="noreferrer" className="hh-topbar-btn hh-topbar-btn-ghost">
            Xem trang ↗
          </Link>
        )}
        <button type="button" className="hh-topbar-btn hh-topbar-btn-ghost" disabled={busy} onClick={() => setPreview(!preview)}>
          {preview ? 'Quay lại sửa' : 'Xem trước'}
        </button>
        <button type="button" className="hh-topbar-btn hh-topbar-btn-ghost" disabled={busy} onClick={() => save(false)}>
          {project?.published ? 'Chuyển về nháp' : 'Lưu nháp'}
        </button>
        <button type="button" className="hh-topbar-btn hh-topbar-btn-save" disabled={busy} onClick={() => save(true)}>
          {saving ? 'Đang lưu…' : uploading ? 'Đang tải ảnh…' : project?.published ? 'Lưu & Cập nhật' : 'Xuất bản dự án'}
        </button>
      </AdminTopbarActions>

      <div className="admin-header">
        <div>
          <Link className={styles.back} href="/admin/projects">← Quay lại danh sách dự án</Link>
          <h1>{project ? 'Chỉnh sửa Dự án (VI / EN)' : 'Thêm Dự án mới (VI / EN)'}</h1>
          <p>
            {project
              ? `Đang biên tập: ${draft.text.vi.title || project.title}`
              : 'Nhập thông tin Tiếng Việt (bắt buộc các mục *) và chuyển sang tab English để bổ sung bản dịch tiếng Anh.'}
          </p>
        </div>
      </div>

      <fieldset disabled={busy} className={styles.body}>
        <div className={styles.toolbar}>
          <div className={styles.tabs} role="group" aria-label="Các phần của dự án">
            {(Object.keys(sections) as Section[]).map((key) => (
              <button type="button" key={key} aria-pressed={!preview && section === key} onClick={() => show(key)}>
                {sections[key]}
                {key !== 'overview' && key !== 'settings' && <span>{draft[key].length}</span>}
              </button>
            ))}
          </div>
          <div className={styles.languages} role="group" aria-label="Ngôn ngữ biên tập">
            <button type="button" aria-pressed={language === 'vi'} onClick={() => setLanguage('vi')}>
              🇻🇳 Tiếng Việt (VI)
            </button>
            <button type="button" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>
              🇬🇧 English ({enProgress.done}/{enProgress.total})
            </button>
          </div>
        </div>

        {error && <div className={styles.feedback} role="alert">{error}</div>}

        {language === 'en' && section !== 'settings' && !preview && (
          <small>
            Đang biên tập bản <strong>English (EN)</strong>: Các ô bỏ trống sẽ tự động hiển thị nội dung Tiếng Việt để không bao giờ bị khuyết thông tin. Hình ảnh, thứ tự và liên kết dùng chung cho cả 2 ngôn ngữ.
          </small>
        )}

        {preview ? (
          <ProjectPreview draft={draft} language={language} />
        ) : (
          <>
            {section === 'overview' && (
              <div className={styles.columns}>
                <div className="form-stack">
                  <ProjectLanguageFields draft={draft} language={language} onChange={update} />
                  <section className="admin-card form-stack">
                    <h2>Mở rộng nội dung dự án</h2>
                    <small>
                      Bấm dấu <strong>+</strong> để thêm nhanh mục bài viết/chương mới, chức năng kèm ảnh minh họa hoặc ảnh giao diện cho dự án.
                    </small>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        className="button button-outline"
                        onClick={() => {
                          update({ chapters: [...draft.chapters, chapter(draft.chapters.length)] });
                          show('chapters');
                        }}
                      >
                        + Thêm mục nội dung mới ({draft.chapters.length})
                      </button>
                      <button
                        type="button"
                        className="button button-outline"
                        onClick={() => {
                          update({ features: [...draft.features, feature()] });
                          show('features');
                        }}
                      >
                        + Thêm chức năng &amp; ảnh ({draft.features.length})
                      </button>
                      <button
                        type="button"
                        className="button button-outline"
                        onClick={() => {
                          update({ gallery: [...draft.gallery, photo()] });
                          show('gallery');
                        }}
                      >
                        + Thêm ảnh giao diện ({draft.gallery.length})
                      </button>
                    </div>
                  </section>
                </div>
                <ProjectDetails draft={draft} update={update} onBusyChange={setUploading} />
              </div>
            )}
            {section === 'settings' && <ProjectSettings draft={draft} update={update} />}
            {section === 'features' && (
              <Features
                items={draft.features}
                onChange={(features) => update({ features })}
                language={language}
                onBusyChange={setUploading}
              />
            )}
            {section === 'gallery' && (
              <Photos
                items={draft.gallery}
                onChange={(gallery) => update({ gallery })}
                language={language}
                onBusyChange={setUploading}
              />
            )}
            {section === 'chapters' && (
              <Chapters
                items={draft.chapters}
                onChange={(chapters) => update({ chapters })}
                language={language}
                onBusyChange={setUploading}
              />
            )}
          </>
        )}

        <div className={styles.row}>
          <button type="button" className={styles.back} onClick={() => editor.current?.scrollIntoView({ behavior: 'smooth' })}>
            ↑ Về đầu trang
          </button>
          <span role="status">
            {uploading ? 'Đang tải ảnh lên…' : saving ? 'Đang lưu vào cơ sở dữ liệu…' : dirty ? '● Có thay đổi chưa lưu' : ''}
          </span>
        </div>
      </fieldset>
    </div>
  );
}
