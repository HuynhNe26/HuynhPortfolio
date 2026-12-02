import React from 'react';
import type { ProjectFeature, ProjectLocalization, ScreenshotItem } from '@/lib/types';

export const PROJECT_LANGUAGES = [
  { code: 'vi', short: 'VN', label: 'Tiếng Việt (Gốc)' },
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'zh', short: 'CN', label: '中文 (简体)' },
] as const;

export type ProjectLanguage = (typeof PROJECT_LANGUAGES)[number]['code'];
export type TranslationLanguage = Exclude<ProjectLanguage, 'vi'>;

export interface ProjectText {
  title: string;
  tagline: string;
  category: string;
  role: string;
  timeline: string;
  summary: string;
  problem: string;
  approach: string;
  outcome: string;
}

export type ProjectTextField = keyof ProjectText;

const requiredViFields: Array<{ key: ProjectTextField; label: string; minimum: number }> = [
  { key: 'title', label: 'Tên dự án', minimum: 2 },
  { key: 'category', label: 'Lĩnh vực / Phân loại', minimum: 2 },
  { key: 'role', label: 'Vai trò đảm nhiệm', minimum: 2 },
  { key: 'summary', label: 'Mô tả tổng quan đầu trang', minimum: 10 },
];

export function findInvalidBaseField(copy: ProjectText) {
  return requiredViFields.find(({ key, minimum }) => copy[key].trim().length < minimum);
}

export function ProjectLanguageFields({
  language,
  copy,
  baseCopy,
  onChange,
}: {
  language: ProjectLanguage;
  copy: Partial<ProjectText>;
  baseCopy: ProjectText;
  onChange: (key: ProjectTextField, value: string) => void;
}) {
  const isVi = language === 'vi';

  return (
    <div id="project-language-fields" lang={language === 'zh' ? 'zh-CN' : language}>
      <div className="form-grid">
        <div className="field span-full">
          <label htmlFor="project-title" lang="vi">
            Tên dự án hiển thị {isVi ? '*' : '(Tùy chọn)'}
          </label>
          <input
            id="project-title"
            type="text"
            maxLength={200}
            required={isVi}
            value={copy.title ?? ''}
            placeholder={isVi ? 'VD: Website Đặt Lịch & Quản Trị Tiệm Nail Fashion Nail Morley' : baseCopy.title}
            onChange={(e) => onChange('title', e.target.value)}
          />
        </div>

        <div className="field span-full">
          <label htmlFor="project-tagline" lang="vi">
            Câu điểm nhấn ngắn (1 dòng ngay dưới tiêu đề giúp khách nắm ý chính)
          </label>
          <input
            id="project-tagline"
            type="text"
            maxLength={300}
            value={copy.tagline ?? ''}
            placeholder={
              isVi
                ? 'VD: Xem bảng giá minh bạch & đặt lịch hẹn tự động 24/7 cho khách hàng tại Úc.'
                : baseCopy.tagline
            }
            onChange={(e) => onChange('tagline', e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="project-category" lang="vi">
            Lĩnh vực / Phân loại sản phẩm {isVi ? '*' : ''}
          </label>
          <input
            id="project-category"
            type="text"
            maxLength={150}
            required={isVi}
            value={copy.category ?? ''}
            placeholder={isVi ? 'VD: Website Thương mại & Quản trị' : baseCopy.category}
            onChange={(e) => onChange('category', e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="project-role" lang="vi">
            Vai trò của bạn {isVi ? '*' : ''}
          </label>
          <input
            id="project-role"
            type="text"
            maxLength={150}
            required={isVi}
            value={copy.role ?? ''}
            placeholder={isVi ? 'VD: Lập trình viên Full-Stack' : baseCopy.role}
            onChange={(e) => onChange('role', e.target.value)}
          />
        </div>

        <div className="field span-full">
          <label htmlFor="project-timeline" lang="vi">
            Thời gian thực hiện
          </label>
          <input
            id="project-timeline"
            type="text"
            maxLength={150}
            value={copy.timeline ?? ''}
            placeholder={isVi ? 'VD: 09/2026 – 11/2026' : baseCopy.timeline}
            onChange={(e) => onChange('timeline', e.target.value)}
          />
        </div>

        <div className="field span-full">
          <label htmlFor="project-summary" lang="vi">
            Mô tả tổng quan đầu trang (2–3 câu dễ hiểu cho khách hàng) {isVi ? '*' : ''}
          </label>
          <textarea
            id="project-summary"
            rows={3}
            maxLength={3000}
            required={isVi}
            value={copy.summary ?? ''}
            placeholder={
              isVi
                ? 'Giới thiệu ngắn gọn sản phẩm này làm gì, phục vụ đối tượng nào và gồm những phần chính gì...'
                : baseCopy.summary
            }
            onChange={(e) => onChange('summary', e.target.value)}
          />
        </div>
      </div>

      {/* 3 THẺ CÂU CHUYỆN DỰ ÁN: NHU CẦU -> GIẢI PHÁP -> HIỆU QUẢ */}
      <div className="admin-value-cards-box">
        <div className="admin-sub-heading">
          <strong>Ba thẻ tóm tắt giá trị cho khách hàng (Nhu cầu → Giải pháp → Hiệu quả)</strong>
          <span>Hiển thị thành 3 cột trực quan ngay dưới phần mở đầu trang chi tiết dự án.</span>
        </div>

        <div className="admin-three-cards-grid">
          <div className="field admin-story-card-field">
            <label htmlFor="project-problem" lang="vi">
              01. Nhu cầu thực tế (Khách gặp vấn đề gì?)
            </label>
            <textarea
              id="project-problem"
              rows={4}
              maxLength={50000}
              value={copy.problem ?? ''}
              placeholder={
                isVi
                  ? 'Trước khi có website/phần mềm, khách hàng hoặc người dùng gặp bất tiện gì?'
                  : baseCopy.problem
              }
              onChange={(e) => onChange('problem', e.target.value)}
            />
          </div>

          <div className="field admin-story-card-field">
            <label htmlFor="project-approach" lang="vi">
              02. Giải pháp mình xây dựng (Đã làm những gì?)
            </label>
            <textarea
              id="project-approach"
              rows={4}
              maxLength={50000}
              value={copy.approach ?? ''}
              placeholder={
                isVi
                  ? 'Mình đã thiết kế giao diện và xây dựng các luồng xử lý ra sao để giải quyết triệt để?'
                  : baseCopy.approach
              }
              onChange={(e) => onChange('approach', e.target.value)}
            />
          </div>

          <div className="field admin-story-card-field">
            <label htmlFor="project-outcome" lang="vi">
              03. Hiệu quả mang lại (Giá trị thực tế đạt được)
            </label>
            <textarea
              id="project-outcome"
              rows={4}
              maxLength={50000}
              value={copy.outcome ?? ''}
              placeholder={
                isVi
                  ? 'Sản phẩm giúp khách hàng tiết kiệm thời gian, tăng uy tín và vận hành thuận tiện thế nào?'
                  : baseCopy.outcome
              }
              onChange={(e) => onChange('outcome', e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function normalizeTranslation(
  draft: ProjectLocalization,
  baseFeatures: ProjectFeature[],
  baseGallery: ScreenshotItem[]
): ProjectLocalization {
  const out: ProjectLocalization = {};
  const textKeys: Array<keyof ProjectText> = [
    'title',
    'tagline',
    'category',
    'role',
    'timeline',
    'summary',
    'problem',
    'approach',
    'outcome',
  ];

  for (const key of textKeys) {
    const val = draft[key]?.trim();
    if (val) out[key] = val;
  }

  if (draft.features && draft.features.length > 0) {
    const cleanedFeatures = baseFeatures.map((baseFeat, idx) => {
      const locFeat = draft.features?.[idx];
      return {
        title: locFeat?.title?.trim() || baseFeat.title.trim(),
        description: locFeat?.description?.trim() || baseFeat.description.trim(),
        screenshotUrl: baseFeat.screenshotUrl || undefined,
        category: baseFeat.category || undefined,
      };
    });
    if (cleanedFeatures.some((f) => f.title || f.description)) {
      out.features = cleanedFeatures;
    }
  }

  if (draft.gallery && draft.gallery.length > 0 && baseGallery.length > 0) {
    const cleanedGallery = baseGallery.map((baseItem, idx) => {
      const locItem = draft.gallery?.[idx];
      return {
        url: baseItem.url,
        caption: locItem?.caption?.trim() || baseItem.caption,
        description: locItem?.description?.trim() || baseItem.description,
        alt: locItem?.alt?.trim() || baseItem.alt || baseItem.caption,
      };
    });
    if (cleanedGallery.length > 0) {
      out.gallery = cleanedGallery;
    }
  }

  if (draft.chapters && Object.keys(draft.chapters).length > 0) {
    out.chapters = draft.chapters;
  }

  return out;
}
