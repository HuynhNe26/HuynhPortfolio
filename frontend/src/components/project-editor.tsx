'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Project, ProjectFeature, ProjectLocalization, ScreenshotItem } from '@/lib/types';
import { getEditableProjectTranslation } from '@/lib/project-translations';
import { CLIENT_FRIENDLY_NARRATIVES } from '@/lib/case-study-content';
import {
  findInvalidBaseField,
  normalizeTranslation,
  PROJECT_LANGUAGES,
  ProjectLanguageFields,
  type ProjectLanguage,
  type ProjectText,
  type ProjectTextField,
} from './project-language-fields';

interface ProjectEditorProps {
  project?: Project;
}

function buildInitialViCopy(project?: Project): ProjectText {
  if (!project) {
    return {
      title: '',
      tagline: '',
      category: '',
      role: 'Lập trình viên Full-Stack',
      timeline: '',
      summary: '',
      problem: '',
      approach: '',
      outcome: '',
    };
  }

  const narrativeFallback = CLIENT_FRIENDLY_NARRATIVES[project.slug]?.vi;
  const isCustomDb = Boolean(project._id && !project._id.startsWith('default-'));

  return {
    title: project.title || '',
    tagline: narrativeFallback?.tagline || '',
    category: project.category || '',
    role: project.role || '',
    timeline: project.timeline || '',
    summary: project.summary || '',
    problem: (isCustomDb ? project.problem : narrativeFallback?.problem || project.problem) || '',
    approach: (isCustomDb ? project.approach : narrativeFallback?.approach || project.approach) || '',
    outcome: (isCustomDb ? project.outcome : narrativeFallback?.outcome || project.outcome) || '',
  };
}

function buildInitialLocaleTranslation(project: Project | undefined, locale: 'en' | 'zh'): ProjectLocalization {
  if (!project) return {};
  const existing = getEditableProjectTranslation(project, locale);
  const narrativeFallback = CLIENT_FRIENDLY_NARRATIVES[project.slug]?.[locale];

  return {
    ...existing,
    tagline: existing.tagline || narrativeFallback?.tagline || '',
    problem: existing.problem || narrativeFallback?.problem || '',
    approach: existing.approach || narrativeFallback?.approach || '',
    outcome: existing.outcome || narrativeFallback?.outcome || '',
  };
}

function buildInitialFeatures(project?: Project): ProjectFeature[] {
  if (project?.features && project.features.length > 0) {
    return project.features.map((f, idx) => ({
      id: f.id || `feat-${idx + 1}`,
      title: f.title || '',
      description: f.description || '',
      category: f.category || '',
      screenshotUrl: f.screenshotUrl || project.coverUrl || '',
      screenshotAlt: f.screenshotAlt || f.title || '',
    }));
  }

  if (project?.chapters && project.chapters.length > 0) {
    return project.chapters.map((ch, idx) => ({
      id: ch.id || `feat-${idx + 1}`,
      title: ch.title || '',
      description: ch.content || '',
      screenshotUrl: ch.screenshots?.[0]?.url || project.coverUrl || '',
      screenshotAlt: ch.screenshots?.[0]?.alt || ch.title || '',
    }));
  }

  return [
    {
      id: 'feat-1',
      title: '',
      description: '',
      screenshotUrl: '',
      screenshotAlt: '',
    },
  ];
}

export function ProjectEditor({ project }: ProjectEditorProps) {
  const router = useRouter();

  const [language, setLanguage] = useState<ProjectLanguage>('vi');
  const [copy, setCopy] = useState<ProjectText>(() => buildInitialViCopy(project));
  const [translations, setTranslations] = useState<Partial<Record<'en' | 'zh', ProjectLocalization>>>(() => ({
    en: buildInitialLocaleTranslation(project, 'en'),
    zh: buildInitialLocaleTranslation(project, 'zh'),
  }));

  const [features, setFeatures] = useState<ProjectFeature[]>(() => buildInitialFeatures(project));
  const [gallery, setGallery] = useState<ScreenshotItem[]>(() =>
    project?.gallery && project.gallery.length > 0
      ? project.gallery.map((g) => ({
          url: g.url || '',
          caption: g.caption || '',
          description: g.description || '',
          alt: g.alt || g.caption || '',
        }))
      : []
  );

  // Shared metadata across all 3 languages
  const [slug, setSlug] = useState(project?.slug || '');
  const [teamSize, setTeamSize] = useState(project?.teamSize ? String(project.teamSize) : '');
  const [status, setStatus] = useState<'Completed' | 'Ongoing'>(project?.status || 'Completed');
  const [year, setYear] = useState(project?.year ? String(project.year) : String(new Date().getFullYear()));
  const [themeColor, setThemeColor] = useState(project?.themeColor || '#2563EB');
  const [themeBg, setThemeBg] = useState(project?.themeBg || '#EFF6FF');
  const [technologies, setTechnologies] = useState(
    project?.technologies ? project.technologies.join(', ') : ''
  );
  const [coverUrl, setCoverUrl] = useState(project?.coverUrl || '');
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl || '');
  const [sourceUrl, setSourceUrl] = useState(project?.sourceUrl || '');
  const [reportUrl, setReportUrl] = useState(
    project?.reportUrl?.includes('/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/')
      ? ''
      : project?.reportUrl || ''
  );
  const [featured, setFeatured] = useState(project ? Boolean(project.featured) : true);
  const [published, setPublished] = useState(project ? Boolean(project.published) : true);
  const [underConstruction, setUnderConstruction] = useState(Boolean(project?.underConstruction));

  const [pending, setPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activeTranslation = language === 'vi' ? undefined : translations[language];
  const activeLangMeta = PROJECT_LANGUAGES.find((l) => l.code === language) || PROJECT_LANGUAGES[0];

  function updateCopy(field: ProjectTextField, value: string) {
    if (language === 'vi') {
      setCopy((curr) => ({ ...curr, [field]: value }));
    } else {
      setTranslations((curr) => ({
        ...curr,
        [language]: { ...curr[language], [field]: value },
      }));
    }
  }

  // ---------- FEATURES MANAGEMENT (SHARED SCREENSHOT + 3-LANGUAGE TEXT) ----------
  function handleAddFeature() {
    const nextIdx = features.length + 1;
    setFeatures((curr) => [
      ...curr,
      {
        id: `feat-${Date.now()}-${nextIdx}`,
        title: '',
        description: '',
        screenshotUrl: coverUrl || '',
        screenshotAlt: '',
      },
    ]);
  }

  function handleRemoveFeature(index: number) {
    setFeatures((curr) => curr.filter((_, idx) => idx !== index));
    setTranslations((curr) => {
      const next = { ...curr };
      for (const loc of ['en', 'zh'] as const) {
        if (next[loc]?.features) {
          next[loc] = {
            ...next[loc],
            features: next[loc]!.features!.filter((_, idx) => idx !== index),
          };
        }
      }
      return next;
    });
  }

  function handleMoveFeature(index: number, direction: 'up' | 'down') {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= features.length) return;

    const swap = <T,>(arr: T[]): T[] => {
      const cloned = [...arr];
      const tmp = cloned[index];
      cloned[index] = cloned[target];
      cloned[target] = tmp;
      return cloned;
    };

    setFeatures((curr) => swap(curr));
    setTranslations((curr) => {
      const next = { ...curr };
      for (const loc of ['en', 'zh'] as const) {
        const list = Array.from({ length: features.length }, (_, i) =>
          next[loc]?.features?.[i] ?? { title: '', description: '' }
        );
        next[loc] = { ...next[loc], features: swap(list) };
      }
      return next;
    });
  }

  function handleUpdateFeatureScreenshot(index: number, url: string) {
    setFeatures((curr) =>
      curr.map((item, idx) => (idx === index ? { ...item, screenshotUrl: url } : item))
    );
  }

  function handleUpdateFeatureText(index: number, field: 'title' | 'description', value: string) {
    if (language === 'vi') {
      setFeatures((curr) =>
        curr.map((item, idx) =>
          idx === index
            ? {
                ...item,
                [field]: value,
                ...(field === 'title' ? { screenshotAlt: value } : {}),
              }
            : item
        )
      );
    } else {
      setTranslations((curr) => {
        const existingList = Array.from({ length: features.length }, (_, i) => ({
          title: curr[language]?.features?.[i]?.title ?? '',
          description: curr[language]?.features?.[i]?.description ?? '',
        }));
        existingList[index] = { ...existingList[index], [field]: value };
        return {
          ...curr,
          [language]: {
            ...curr[language],
            features: existingList,
          },
        };
      });
    }
  }

  // ---------- GALLERY MANAGEMENT (SHARED IMAGE URL + 3-LANGUAGE CAPTION) ----------
  function handleAddGalleryItem() {
    setGallery((curr) => [...curr, { url: '', caption: '', alt: '' }]);
  }

  function handleRemoveGalleryItem(index: number) {
    setGallery((curr) => curr.filter((_, idx) => idx !== index));
    setTranslations((curr) => {
      const next = { ...curr };
      for (const loc of ['en', 'zh'] as const) {
        if (next[loc]?.gallery) {
          next[loc] = {
            ...next[loc],
            gallery: next[loc]!.gallery!.filter((_, idx) => idx !== index),
          };
        }
      }
      return next;
    });
  }

  function handleUpdateGalleryUrl(index: number, url: string) {
    setGallery((curr) => curr.map((g, idx) => (idx === index ? { ...g, url } : g)));
  }

  function handleUpdateGalleryCaption(index: number, caption: string) {
    if (language === 'vi') {
      setGallery((curr) =>
        curr.map((g, idx) => (idx === index ? { ...g, caption, alt: caption } : g))
      );
    } else {
      setTranslations((curr) => {
        const list = Array.from({ length: gallery.length }, (_, i) => ({
          url: gallery[i]?.url || '',
          caption: curr[language]?.gallery?.[i]?.caption ?? '',
        }));
        list[index] = { ...list[index], caption };
        return {
          ...curr,
          [language]: {
            ...curr[language],
            gallery: list,
          },
        };
      });
    }
  }

  // ---------- SUBMIT ----------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const invalidField = findInvalidBaseField(copy);
    if (invalidField) {
      setLanguage('vi');
      setErrorMsg(`${invalidField.label} cần ít nhất ${invalidField.minimum} ký tự ở bản Tiếng Việt.`);
      return;
    }

    if (!slug.trim()) {
      setErrorMsg('Vui lòng nhập đường dẫn URL Slug cho dự án.');
      return;
    }

    const formattedTechnologies = technologies
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (formattedTechnologies.length === 0) {
      setErrorMsg('Vui lòng nhập ít nhất một công nghệ sử dụng (phân cách bằng dấu phẩy).');
      return;
    }

    const cleanedFeatures = features
      .filter((f) => f.title.trim() || f.description.trim())
      .map((f, idx) => ({
        id: f.id || `feat-${idx + 1}`,
        title: f.title.trim() || `Tính năng ${idx + 1}`,
        description: f.description.trim() || copy.summary.trim(),
        category: f.category?.trim() || undefined,
        screenshotUrl: f.screenshotUrl?.trim() || coverUrl.trim() || undefined,
        screenshotAlt: (f.screenshotAlt || f.title).trim() || undefined,
      }));

    const cleanedGallery = gallery
      .filter((g) => g.url.trim())
      .map((g, idx) => ({
        url: g.url.trim(),
        caption: g.caption.trim() || `${copy.title.trim()} — Màn hình ${idx + 1}`,
        alt: (g.alt || g.caption || copy.title).trim(),
        description: g.description?.trim() || undefined,
      }));

    const summary = copy.summary.trim();
    const payload = {
      title: copy.title.trim(),
      slug: slug.trim(),
      category: copy.category.trim(),
      role: copy.role.trim(),
      timeline: copy.timeline.trim() || undefined,
      teamSize: teamSize ? Number(teamSize) : undefined,
      status,
      year: Number(year),
      technologies: formattedTechnologies,
      themeColor: themeColor.trim() || '#2563EB',
      themeBg: themeBg.trim() || '#EFF6FF',
      summary,
      problem: copy.problem.trim() || summary,
      approach: copy.approach.trim() || summary,
      outcome: copy.outcome.trim() || summary,
      coverUrl: coverUrl.trim() || undefined,
      liveUrl: liveUrl.trim() || undefined,
      sourceUrl: sourceUrl.trim() || undefined,
      reportUrl: reportUrl.trim() || undefined,
      featured,
      published,
      underConstruction,
      order: project?.order,
      storytellingStyle: 'product-showcase',
      chapters: project?.chapters ?? [],
      features: cleanedFeatures,
      gallery: cleanedGallery,
      translations: {
        en: normalizeTranslation(translations.en ?? {}, cleanedFeatures, cleanedGallery),
        zh: normalizeTranslation(translations.zh ?? {}, cleanedFeatures, cleanedGallery),
      },
    };

    const isEdit = Boolean(project && project._id && !project._id.startsWith('default-'));
    const endpoint = isEdit ? `/api/admin/projects/${project!._id}` : '/api/admin/projects';
    const method = isEdit ? 'PUT' : 'POST';

    setPending(true);
    try {
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Không thể lưu dự án. Vui lòng kiểm tra lại thông tin.');
      }

      setSuccessMsg('Đã lưu dự án và toàn bộ nội dung 3 ngôn ngữ (VI / EN / ZH) thành công!');
      setTimeout(() => {
        router.push('/admin/projects');
        router.refresh();
      }, 750);
    } catch (err: any) {
      setErrorMsg(err.message || 'Lỗi lưu dự án.');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="project-editor-container">
      <div className="editor-nav-back">
        <Link className="text-link" href="/admin/projects">
          ← Quay lại Danh sách Dự án
        </Link>
        {slug && (
          <a
            href={`/projects/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
            style={{ marginLeft: 'auto', fontWeight: 700 }}
          >
            Xem trang chi tiết ngoài web ↗
          </a>
        )}
      </div>

      <div className="editor-page-heading">
        <h1>{project ? `Chỉnh sửa Dự án: ${copy.title || project.title}` : 'Thêm Dự Án Mới'}</h1>
        <p className="muted">
          Giao diện biên tập mới khớp 1-1 với trang giới thiệu sản phẩm cho khách hàng, hỗ trợ chỉnh sửa trọn vẹn 3 ngôn ngữ (Tiếng Việt • English • 中文).
        </p>
      </div>

      {errorMsg && (
        <div className="alert-box error" role="alert">
          <span className="alert-icon">⚠️</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="alert-box success" role="alert">
          <span className="alert-icon">✓</span>
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="project-editor-form">
        {/* STICKY 3-LANGUAGE SWITCHER BAR */}
        <div className="admin-lang-sticky-bar">
          <div className="admin-lang-bar-info">
            <span className="admin-lang-badge">{activeLangMeta.short}</span>
            <div>
              <strong>Đang biên tập: {activeLangMeta.label}</strong>
              <span>
                {language === 'vi'
                  ? 'Ngôn ngữ gốc bắt buộc. Các ô ở tiếng Anh / tiếng Trung nếu để trống sẽ tự dùng bản Tiếng Việt.'
                  : 'Nhập bản dịch cho ngôn ngữ này (có hiển thị chữ Tiếng Việt mờ bên dưới để đối chiếu).'}
              </span>
            </div>
          </div>

          <div className="project-language-toolbar" role="group" aria-label="Chọn ngôn ngữ chỉnh sửa">
            {PROJECT_LANGUAGES.map(({ code, short, label }) => (
              <button
                key={code}
                type="button"
                lang={code === 'zh' ? 'zh-CN' : code}
                aria-pressed={language === code}
                onClick={() => setLanguage(code)}
              >
                <span className="lang-pill-code">{short}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* KHỐI 1: NỘI DUNG MÔ TẢ & 3 THẺ GIÁ TRỊ THEO NGÔN NGỮ */}
        <section className="form-panel editor-card">
          <h2 className="editor-section-title">
            1. Giới thiệu Dự án &amp; Câu chuyện Khách hàng ({activeLangMeta.label})
          </h2>
          <p className="muted">
            Viết ngắn gọn, rõ ràng để khách hàng hoặc nhà tuyển dụng đọc hiểu ngay sản phẩm giải quyết vấn đề gì.
          </p>

          <ProjectLanguageFields
            language={language}
            copy={language === 'vi' ? copy : activeTranslation ?? {}}
            baseCopy={copy}
            onChange={updateCopy}
          />
        </section>

        {/* KHỐI 2: CÁC CHỨC NĂNG CHÍNH KÈM ẢNH CHỤP MÀN HÌNH */}
        <section className="form-panel editor-card">
          <div className="chapters-manager-header">
            <div>
              <h2 className="editor-section-title">
                2. Các Chức Năng Chính &amp; Ảnh Giao Diện ({activeLangMeta.label})
              </h2>
              <p className="muted">
                Mỗi mục dưới đây sẽ hiển thị thành một tab chức năng kèm ảnh màn hình lớn trên trang chi tiết dự án. Đường dẫn ảnh dùng chung cho cả 3 ngôn ngữ.
              </p>
            </div>

            <button type="button" className="button button-pro-primary" onClick={handleAddFeature}>
              <span>+ Thêm Chức Năng</span>
            </button>
          </div>

          <div className="admin-feature-cards-list">
            {features.map((baseFeat, idx) => {
              const locFeat = language === 'vi' ? baseFeat : activeTranslation?.features?.[idx];
              const titleVal = language === 'vi' ? baseFeat.title : locFeat?.title ?? '';
              const descVal = language === 'vi' ? baseFeat.description : locFeat?.description ?? '';

              return (
                <div key={baseFeat.id || idx} className="admin-feature-edit-card">
                  <div className="admin-feature-card-top">
                    <span className="admin-feat-num">Chức năng {String(idx + 1).padStart(2, '0')}</span>
                    <div className="chapter-card-actions">
                      <button
                        type="button"
                        className="btn-action-mini"
                        onClick={() => handleMoveFeature(idx, 'up')}
                        disabled={idx === 0}
                      >
                        ↑ Lên
                      </button>
                      <button
                        type="button"
                        className="btn-action-mini"
                        onClick={() => handleMoveFeature(idx, 'down')}
                        disabled={idx === features.length - 1}
                      >
                        ↓ Xuống
                      </button>
                      <button
                        type="button"
                        className="btn-action-mini delete"
                        onClick={() => handleRemoveFeature(idx)}
                      >
                        🗑 Xóa
                      </button>
                    </div>
                  </div>

                  <div className="admin-feature-card-grid">
                    <div className="admin-feature-inputs">
                      <div className="field">
                        <label>Tên chức năng ({activeLangMeta.short})</label>
                        <input
                          type="text"
                          maxLength={200}
                          value={titleVal}
                          placeholder={
                            language === 'vi'
                              ? 'VD: Đặt lịch hẹn 6 bước chuẩn múi giờ khách hàng'
                              : baseFeat.title
                          }
                          onChange={(e) => handleUpdateFeatureText(idx, 'title', e.target.value)}
                        />
                      </div>

                      <div className="field">
                        <label>Mô tả hoạt động dễ hiểu ({activeLangMeta.short})</label>
                        <textarea
                          rows={3}
                          maxLength={10000}
                          value={descVal}
                          placeholder={
                            language === 'vi'
                              ? 'Giải thích ngắn gọn khách hàng thao tác thế nào và nhận được tiện ích gì...'
                              : baseFeat.description
                          }
                          onChange={(e) => handleUpdateFeatureText(idx, 'description', e.target.value)}
                        />
                      </div>

                      <div className="field">
                        <label>Đường dẫn ảnh màn hình minh họa (Dùng chung 3 ngôn ngữ)</label>
                        <input
                          type="text"
                          value={baseFeat.screenshotUrl || ''}
                          placeholder="VD: /projects/wedding-hien-huy-hero.png hoặc https://..."
                          onChange={(e) => handleUpdateFeatureScreenshot(idx, e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="admin-feature-thumb-box">
                      {baseFeat.screenshotUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={baseFeat.screenshotUrl}
                          alt={baseFeat.title || `Preview ${idx + 1}`}
                          className="admin-feature-thumb-img"
                        />
                      ) : (
                        <div className="admin-feature-thumb-empty">Chưa có ảnh</div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* KHỐI 3: THƯ VIỆN ẢNH GIAO DIỆN BỔ SUNG */}
        <section className="form-panel editor-card">
          <div className="chapters-manager-header">
            <div>
              <h2 className="editor-section-title">
                3. Thư Viện Ảnh Giao Diện Bổ Sung ({gallery.length} ảnh)
              </h2>
              <p className="muted">
                Các màn hình phụ hiển thị ở mục Thư viện giao diện (khách bấm vào có thể phóng to xem toàn màn hình).
              </p>
            </div>

            <button type="button" className="button button-pro-secondary" onClick={handleAddGalleryItem}>
              <span>+ Thêm Ảnh Giao Diện</span>
            </button>
          </div>

          {gallery.length > 0 && (
            <div className="admin-gallery-edit-list">
              {gallery.map((item, idx) => {
                const captionVal =
                  language === 'vi'
                    ? item.caption
                    : activeTranslation?.gallery?.[idx]?.caption ?? '';

                return (
                  <div key={idx} className="admin-gallery-row">
                    <div className="admin-gallery-mini-preview">
                      {item.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.url} alt={item.caption || `Screen ${idx + 1}`} />
                      ) : (
                        <span>Ảnh {idx + 1}</span>
                      )}
                    </div>

                    <div className="field">
                      <label>Đường dẫn ảnh (URL / /projects/...)</label>
                      <input
                        type="text"
                        value={item.url}
                        placeholder="/projects/ten-anh.png"
                        onChange={(e) => handleUpdateGalleryUrl(idx, e.target.value)}
                      />
                    </div>

                    <div className="field">
                      <label>Chú thích ảnh ({activeLangMeta.short})</label>
                      <input
                        type="text"
                        value={captionVal}
                        placeholder={language === 'vi' ? 'Mô tả ngắn màn hình này' : item.caption}
                        onChange={(e) => handleUpdateGalleryCaption(idx, e.target.value)}
                      />
                    </div>

                    <button
                      type="button"
                      className="btn-action-mini delete"
                      onClick={() => handleRemoveGalleryItem(idx)}
                      title="Xóa ảnh này"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* KHỐI 4: CÀI ĐẶT CHUNG, LIÊN KẾT & TRẠNG THÁI */}
        <section className="form-panel editor-card">
          <h2 className="editor-section-title">4. Liên Kết, Công Nghệ &amp; Chế Độ Hiển Thị</h2>
          <p className="muted">Áp dụng chung cho cả 3 ngôn ngữ Tiếng Việt, Tiếng Anh và Tiếng Trung.</p>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="slug">Đường dẫn URL Slug *</label>
              <input
                id="slug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                placeholder="VD: wedding-hien-huy"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="status">Trạng thái dự án</label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Completed' | 'Ongoing')}
                className="select-field"
              >
                <option value="Completed">Đã hoàn thành (Completed)</option>
                <option value="Ongoing">Đang phát triển (Ongoing)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="year">Năm thực hiện *</label>
              <input
                id="year"
                type="number"
                min="2000"
                max="2100"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="teamSize">Quy mô nhóm (Để trống hoặc 1 = Làm độc lập)</label>
              <input
                id="teamSize"
                type="number"
                min="1"
                max="100"
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                placeholder="VD: 1"
              />
            </div>

            <div className="field span-full">
              <label htmlFor="technologies">Danh sách Công nghệ sử dụng (Phân cách bằng dấu phẩy) *</label>
              <input
                id="technologies"
                type="text"
                value={technologies}
                onChange={(e) => setTechnologies(e.target.value)}
                placeholder="VD: React 19, Next.js 16, Node.js, PostgreSQL (Neon)"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="coverUrl">Ảnh bìa chính (Cover Image URL)</label>
              <input
                id="coverUrl"
                type="text"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="VD: /projects/wedding-hien-huy-hero.png"
              />
            </div>

            <div className="field">
              <label htmlFor="liveUrl">Link Website thực tế (Live URL)</label>
              <input
                id="liveUrl"
                type="text"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="VD: https://weddinghienhuy.netlify.app"
              />
            </div>

            <div className="field">
              <label htmlFor="sourceUrl">Link GitHub (Để trống nếu chưa công khai)</label>
              <input
                id="sourceUrl"
                type="text"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="VD: https://github.com/HuynhNe26/..."
              />
            </div>

            <div className="field">
              <label htmlFor="reportUrl">Link Tài liệu / Báo cáo (Tùy chọn)</label>
              <input
                id="reportUrl"
                type="text"
                value={reportUrl}
                onChange={(e) => setReportUrl(e.target.value)}
                placeholder="Để trống nếu không hiển thị nút Báo cáo"
              />
            </div>

            <div className="field">
              <label htmlFor="themeColor">Màu điểm nhấn dự án (Hex)</label>
              <div className="color-input-wrap">
                <input
                  type="color"
                  value={themeColor.startsWith('#') && themeColor.length === 7 ? themeColor : '#2563EB'}
                  onChange={(e) => setThemeColor(e.target.value)}
                  className="color-picker-native"
                />
                <input
                  id="themeColor"
                  type="text"
                  value={themeColor}
                  onChange={(e) => setThemeColor(e.target.value)}
                  placeholder="#2563EB"
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="themeBg">Màu nền nhạt (Hex)</label>
              <div className="color-input-wrap">
                <input
                  type="color"
                  value={themeBg.startsWith('#') && themeBg.length === 7 ? themeBg : '#EFF6FF'}
                  onChange={(e) => setThemeBg(e.target.value)}
                  className="color-picker-native"
                />
                <input
                  id="themeBg"
                  type="text"
                  value={themeBg}
                  onChange={(e) => setThemeBg(e.target.value)}
                  placeholder="#EFF6FF"
                />
              </div>
            </div>
          </div>

          <div className="admin-toggles-grid">
            <label className="admin-toggle-card">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <div>
                <strong>Hiển thị nổi bật ngoài Trang chủ</strong>
                <span>Đưa dự án lên lưới Dự án tiêu biểu ở trang chủ.</span>
              </div>
            </label>

            <label className="admin-toggle-card">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              <div>
                <strong>Công khai dự án (Public)</strong>
                <span>Tắt nếu bạn muốn lưu nháp hoàn toàn trong Admin.</span>
              </div>
            </label>

            <label className="admin-toggle-card is-wip-toggle">
              <input
                type="checkbox"
                checked={underConstruction}
                onChange={(e) => setUnderConstruction(e.target.checked)}
              />
              <div>
                <strong>Chế độ &ldquo;Trang đang được hoàn thiện&rdquo;</strong>
                <span>Khi bật, khách bấm Xem chi tiết sẽ thấy thông báo đang cập nhật thay vì trang chi tiết.</span>
              </div>
            </label>
          </div>
        </section>

        {/* NÚT LƯU HOÀN TẤT */}
        <div className="editor-submit-bar">
          <Link href="/admin/projects" className="button button-pro-secondary">
            Hủy bỏ
          </Link>
          <button
            type="submit"
            className="button button-pro-primary large"
            disabled={pending}
          >
            <span>{pending ? 'Đang lưu dự án...' : 'Lưu Dự Án (Cả 3 Ngôn Ngữ)'}</span>
            <span aria-hidden="true">✓</span>
          </button>
        </div>
      </form>
    </div>
  );
}
