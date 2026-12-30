'use client';

import { useRouter } from 'next/navigation';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { AnnouncementPopup } from '@/components/announcement-popup';
import { AdminTopbarActions } from './admin-topbar-actions';
import {
  DEFAULT_POPUP_ITEMS,
  MONTHLY_POPUP_BANNERS,
  PRESET_POPUP_IMAGES,
  PRESET_POPUP_VIDEOS,
  type PopupAnnouncementItem,
  type PopupSettings,
} from '@/lib/popup-defaults';
import { getVideoPosterUrl, resolveOptimizedVideoUrl } from '@/lib/video-media';
import ws from './admin-workspace.module.css';
import styles from './popup-manager.module.css';

interface PopupManagerProps {
  initialSettings: PopupSettings;
  brandName: string;
  englishName?: string;
}

function normalizeItems(items: PopupAnnouncementItem[]): PopupAnnouncementItem[] {
  return items.map((item, idx) => {
    const mediaType: 'video' | 'image' =
      item.mediaType === 'video' || (!item.mediaType && Boolean(item.videoUrl))
        ? 'video'
        : 'image';
    return {
      id: item.id || `popup-slide-${idx + 1}`,
      enabled: item.enabled !== false,
      mediaType,
      badgeVi: item.badgeVi ?? '',
      badgeEn: item.badgeEn ?? '',
      dateBadgeVi: item.dateBadgeVi ?? '',
      dateBadgeEn: item.dateBadgeEn ?? '',
      titleVi: item.titleVi ?? '',
      titleEn: item.titleEn ?? '',
      descVi: item.descVi ?? '',
      descEn: item.descEn ?? '',
      videoUrl: mediaType === 'video' ? (item.videoUrl ?? '') : '',
      imageUrl: mediaType === 'image' ? (item.imageUrl ?? '') : '',
      imageUrlVi: mediaType === 'image' ? (item.imageUrlVi ?? '') : '',
      imageUrlEn: mediaType === 'image' ? (item.imageUrlEn ?? '') : '',
      ctaLabelVi: item.ctaLabelVi ?? '',
      ctaLabelEn: item.ctaLabelEn ?? '',
      ctaHref: item.ctaHref ?? '',
    };
  });
}

function createNewSlide(mediaType: 'video' | 'image'): PopupAnnouncementItem {
  const stamp = Date.now().toString(36);
  if (mediaType === 'video') {
    return {
      id: `popup-video-${stamp}`,
      enabled: true,
      mediaType: 'video',
      badgeVi: '🎬 Giao diện dự kiến',
      badgeEn: '🎬 Expected Interface',
      dateBadgeVi: '📅 Dự kiến ra mắt: 10/01/2027',
      dateBadgeEn: '📅 Expected Launch: Jan 10, 2027',
      titleVi: 'Thông báo giao diện dự kiến mới',
      titleEn: 'Upcoming Expected Interface Preview',
      descVi: 'Xem trước video giao diện dự kiến sắp ra mắt.',
      descEn: 'Watch a preview of the upcoming expected interface.',
      videoUrl: '/videos/colorbox-preview.mp4',
      imageUrl: '',
      imageUrlVi: '',
      imageUrlEn: '',
      ctaLabelVi: 'Liên hệ ngay',
      ctaLabelEn: 'Contact Now',
      ctaHref: '/#contact',
    };
  }
  return {
    id: `popup-image-${stamp}`,
    enabled: true,
    mediaType: 'image',
    badgeVi: '✨ Thông báo mới',
    badgeEn: '✨ New Announcement',
    dateBadgeVi: '',
    dateBadgeEn: '',
    titleVi: 'Tiêu đề thông báo mới',
    titleEn: 'New Announcement Title',
    descVi: 'Nhập mô tả chi tiết cho thông báo của bạn.',
    descEn: 'Enter details for this announcement.',
    videoUrl: '',
    imageUrl: '/images/mystery-examplatform-teaser-vi.jpg',
    imageUrlVi: '',
    imageUrlEn: '',
    ctaLabelVi: 'Liên hệ ngay',
    ctaLabelEn: 'Contact Now',
    ctaHref: '/contact',
  };
}

export function PopupManager({ initialSettings, brandName, englishName }: PopupManagerProps) {
  const router = useRouter();
  const normalizedInitial: PopupSettings = {
    popupEnabled: initialSettings.popupEnabled ?? true,
    popupDelaySeconds: initialSettings.popupDelaySeconds ?? 1,
    popupAutoAdvanceSeconds: initialSettings.popupAutoAdvanceSeconds ?? 7,
    popupVideoUrl: initialSettings.popupVideoUrl || '/videos/colorbox-preview.mp4',
    popupItems: normalizeItems(initialSettings.popupItems ?? DEFAULT_POPUP_ITEMS),
  };

  const [snapshot, setSnapshot] = useState<PopupSettings>(normalizedInitial);
  const [form, setForm] = useState<PopupSettings>(normalizedInitial);
  const [expandedId, setExpandedId] = useState<string | null>(normalizedInitial.popupItems[0]?.id ?? null);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewSlideIndex, setPreviewSlideIndex] = useState(0);
  const [previewLang, setPreviewLang] = useState<'vi' | 'en'>('vi');
  const [monthlyGallerySlideId, setMonthlyGallerySlideId] = useState<string | null>(null);
  const [monthlyGalleryMode, setMonthlyGalleryMode] = useState<'titled' | 'clean'>('titled');
  const [syncDateBadgeOnPick, setSyncDateBadgeOnPick] = useState(true);

  const dirty = JSON.stringify(form) !== JSON.stringify(snapshot);
  const activeSlides = form.popupItems.filter((item) => item.enabled !== false);
  const videoCount = form.popupItems.filter((item) => item.mediaType === 'video').length;
  const imageCount = form.popupItems.length - videoCount;

  function updateSlide(index: number, patch: Partial<PopupAnnouncementItem>) {
    setForm((prev) => {
      const next = [...prev.popupItems];
      next[index] = { ...next[index], ...patch };
      return { ...prev, popupItems: next };
    });
    setSavedMsg('');
  }

  function moveSlide(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= form.popupItems.length) return;
    setForm((prev) => {
      const next = [...prev.popupItems];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, popupItems: next };
    });
    setSavedMsg('');
  }

  function duplicateSlide(index: number) {
    const source = form.popupItems[index];
    if (!source) return;
    const copy: PopupAnnouncementItem = {
      ...source,
      id: `${source.id.slice(0, 40)}-${Date.now().toString(36)}`,
      titleVi: `${source.titleVi} (Bản sao)`,
      titleEn: source.titleEn ? `${source.titleEn} (Copy)` : '',
    };
    setForm((prev) => {
      const next = [...prev.popupItems];
      next.splice(index + 1, 0, copy);
      return { ...prev, popupItems: next };
    });
    setExpandedId(copy.id);
    setSavedMsg('');
  }

  function removeSlide(index: number) {
    const item = form.popupItems[index];
    if (!item) return;
    if (!window.confirm(`Xóa slide "${item.titleVi || item.id}" khỏi danh sách Popup?`)) return;
    setForm((prev) => ({
      ...prev,
      popupItems: prev.popupItems.filter((_, idx) => idx !== index),
    }));
    if (expandedId === item.id) setExpandedId(null);
    setSavedMsg('');
  }

  function addSlide(mediaType: 'video' | 'image') {
    if (form.popupItems.length >= 20) {
      setError('Tối đa 20 slide trong một Popup.');
      return;
    }
    const slide = createNewSlide(mediaType);
    setForm((prev) => ({ ...prev, popupItems: [...prev.popupItems, slide] }));
    setExpandedId(slide.id);
    setError('');
    setSavedMsg('');
  }

  function resetToDefaults() {
    if (!window.confirm('Khôi phục toàn bộ danh sách slide Popup về cấu hình mặc định (bao gồm Portfolio, Thiệp mời, COLORBOX, TicketConcert, ExamPlatform và Tháng 02/2027)?')) {
      return;
    }
    const defaults = normalizeItems(DEFAULT_POPUP_ITEMS);
    setForm((prev) => ({
      ...prev,
      popupEnabled: true,
      popupDelaySeconds: 1,
      popupAutoAdvanceSeconds: 7,
      popupItems: defaults,
    }));
    setExpandedId(defaults[0]?.id ?? null);
    setError('');
    setSavedMsg('');
  }

  async function handleImageUpload(
    slideIndex: number,
    field: 'imageUrl' | 'imageUrlVi' | 'imageUrlEn',
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 2_500_000) {
      setError('Ảnh tải lên không được vượt quá 2,5 MB.');
      return;
    }
    const uploadKey = `${slideIndex}:${field}`;
    setUploadingKey(uploadKey);
    setError('');
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const raw = String(reader.result || '');
          const idx = raw.indexOf(',');
          resolve(idx >= 0 ? raw.slice(idx + 1) : raw);
        };
        reader.onerror = () => reject(new Error('Không thể đọc tệp hình ảnh.'));
        reader.readAsDataURL(file);
      });

      const response = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          altText: form.popupItems[slideIndex]?.titleVi || file.name,
          data: base64,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.url) {
        throw new Error(data?.error || 'Không thể tải ảnh lên thư viện.');
      }
      updateSlide(slideIndex, { [field]: data.url });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải ảnh lên.');
    } finally {
      setUploadingKey(null);
    }
  }

  function openPreviewAtSlide(slideId?: string) {
    if (activeSlides.length === 0) {
      setError('Không có slide nào đang bật để xem trước.');
      return;
    }
    const targetIdx = slideId ? activeSlides.findIndex((s) => s.id === slideId) : 0;
    setPreviewSlideIndex(targetIdx >= 0 ? targetIdx : 0);
    setPreviewOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const cleanedItems = normalizeItems(form.popupItems).map((item, idx) => ({
      ...item,
      id: item.id.trim() || `popup-slide-${idx + 1}`,
      badgeVi: item.badgeVi.trim(),
      badgeEn: item.badgeEn.trim(),
      dateBadgeVi: (item.dateBadgeVi || '').trim(),
      dateBadgeEn: (item.dateBadgeEn || '').trim(),
      titleVi: item.titleVi.trim(),
      titleEn: item.titleEn.trim(),
      descVi: item.descVi.trim(),
      descEn: item.descEn.trim(),
      videoUrl: item.mediaType === 'video' ? (item.videoUrl || '').trim() : '',
      imageUrl: item.mediaType === 'image' ? (item.imageUrl || '').trim() : '',
      imageUrlVi: item.mediaType === 'image' ? (item.imageUrlVi || '').trim() : '',
      imageUrlEn: item.mediaType === 'image' ? (item.imageUrlEn || '').trim() : '',
      ctaLabelVi: (item.ctaLabelVi || '').trim(),
      ctaLabelEn: (item.ctaLabelEn || '').trim(),
      ctaHref: (item.ctaHref || '').trim(),
    }));

    const missingTitleIndex = cleanedItems.findIndex((item) => !item.titleVi);
    if (missingTitleIndex >= 0) {
      setError(`Slide #${missingTitleIndex + 1} chưa có tiêu đề tiếng Việt.`);
      setExpandedId(cleanedItems[missingTitleIndex].id);
      return;
    }

    setSaving(true);
    setError('');
    setSavedMsg('');
    try {
      const payload: PopupSettings = {
        popupEnabled: Boolean(form.popupEnabled),
        popupDelaySeconds: Math.max(0, Math.min(60, Math.round(Number(form.popupDelaySeconds) || 0))),
        popupAutoAdvanceSeconds: Math.max(3, Math.min(60, Math.round(Number(form.popupAutoAdvanceSeconds) || 7))),
        popupVideoUrl:
          cleanedItems.find((item) => item.mediaType === 'video' && item.videoUrl)?.videoUrl ||
          form.popupVideoUrl ||
          '/videos/colorbox-preview.mp4',
        popupItems: cleanedItems,
      };

      const response = await fetch('/api/admin/popup', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const fieldErrors = Object.values((data.fields ?? {}) as Record<string, string[]>).flat();
        throw new Error(fieldErrors[0] || data.error || 'Không thể lưu cấu hình Popup.');
      }

      setForm(payload);
      setSnapshot(payload);
      setSavedMsg('Đã lưu cấu hình & danh sách Popup. Website công khai sẽ hiển thị ngay lập tức!');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form id="admin-popup-form" onSubmit={handleSubmit} className={ws.page}>
      <AdminTopbarActions>
        {dirty && <span className="hh-topbar-status is-dirty">● Chưa lưu</span>}
        {!dirty && savedMsg && <span className="hh-topbar-status is-saved">✓ Đã lưu</span>}
        <button
          type="button"
          className="hh-topbar-btn hh-topbar-btn-ghost"
          onClick={() => openPreviewAtSlide()}
          disabled={activeSlides.length === 0}
        >
          Xem trước ({previewLang.toUpperCase()})
        </button>
        {dirty && (
          <button
            type="button"
            className="hh-topbar-btn hh-topbar-btn-ghost"
            disabled={saving}
            onClick={() => {
              setForm(snapshot);
              setError('');
              setSavedMsg('');
            }}
          >
            Hoàn tác
          </button>
        )}
        <button
          type="submit"
          form="admin-popup-form"
          className="hh-topbar-btn hh-topbar-btn-save"
          disabled={!dirty || saving}
        >
          {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
        </button>
      </AdminTopbarActions>

      <div className={ws.header}>
        <div>
          <p className={ws.eyebrow}>QUẢN TRỊ POPUP THÔNG BÁO</p>
          <h1>Quản lý Popup &amp; Slide giới thiệu</h1>
          <p className={ws.subtitle}>
            Bật/tắt popup, điều chỉnh thời gian hiển thị, sắp xếp thứ tự, chỉnh sửa nội dung song ngữ VI/EN và gắn video hoặc hình ảnh cho từng slide. Dữ liệu này đồng bộ trực tiếp với cả Popup và mục &quot;Thông báo mới nhất&quot; dưới phần Về bản thân trên trang chủ (tự động ẩn khi tắt hoặc không có thông báo).
          </p>
        </div>

        <div className={ws.headerActions}>
          <div className={styles.previewLangBar} aria-label="Chọn ngôn ngữ xem trước">
            <button
              type="button"
              className={`${styles.previewLangBtn} ${previewLang === 'vi' ? styles.previewLangBtnActive : ''}`}
              onClick={() => setPreviewLang('vi')}
            >
              VI
            </button>
            <button
              type="button"
              className={`${styles.previewLangBtn} ${previewLang === 'en' ? styles.previewLangBtnActive : ''}`}
              onClick={() => setPreviewLang('en')}
            >
              EN
            </button>
          </div>
          <button
            type="button"
            className="button button-outline"
            onClick={resetToDefaults}
            disabled={saving}
          >
            Khôi phục mặc định
          </button>
        </div>
      </div>

      {error && <p className={ws.alertError} role="alert">{error}</p>}
      {savedMsg && !dirty && <p className={ws.alertSuccess} role="status">{savedMsg}</p>}

      <div className={ws.metricsBar}>
        <div className={ws.metricBox}>
          <strong>{form.popupEnabled ? 'Đang bật' : 'Đang tắt'}</strong>
          <span>Trạng thái Popup công khai</span>
        </div>
        <div className={ws.metricBox}>
          <strong>{activeSlides.length} / {form.popupItems.length}</strong>
          <span>Slide đang hiển thị</span>
        </div>
        <div className={ws.metricBox}>
          <strong>{videoCount}</strong>
          <span>Slide Video dự kiến</span>
        </div>
        <div className={ws.metricBox}>
          <strong>{imageCount}</strong>
          <span>Slide Hình ảnh</span>
        </div>
      </div>

      <section className="admin-card form-stack">
        <div>
          <h2 className={ws.cardTitle}>Cấu hình hiển thị chung</h2>
          <p className={ws.cardHint}>
            Điều chỉnh hành vi bật/tắt, độ trễ khi khách mở trang và thời lượng tự chuyển đối với các slide hình ảnh.
          </p>
        </div>

        <label className={ws.switchRow}>
          <div>
            <strong>{form.popupEnabled ? 'Đang bật Popup thông báo trên trang công khai' : 'Đang tắt Popup thông báo'}</strong>
            <span>
              {form.popupEnabled
                ? 'Khách truy cập vào trang sẽ thấy Popup lần lượt phát các slide đang bật.'
                : 'Popup sẽ không tự mở khi khách truy cập Portfolio.'}
            </span>
          </div>
          <input
            type="checkbox"
            checked={form.popupEnabled}
            onChange={(e) => {
              setForm({ ...form, popupEnabled: e.target.checked });
              setSavedMsg('');
            }}
            style={{ width: '20px', height: '20px', accentColor: 'var(--a-blue)' }}
          />
        </label>

        <div className={styles.globalGrid}>
          <div className="field">
            <label>
              Thời gian trễ trước khi mở Popup (giây · 0–60)
              <input
                type="number"
                min={0}
                max={60}
                value={form.popupDelaySeconds}
                onChange={(e) => {
                  setForm({
                    ...form,
                    popupDelaySeconds: Math.max(0, Math.min(60, Number(e.target.value) || 0)),
                  });
                  setSavedMsg('');
                }}
              />
            </label>
          </div>

          <div className="field">
            <label>
              Tự chuyển slide hình ảnh sau (giây · 3–60)
              <input
                type="number"
                min={3}
                max={60}
                value={form.popupAutoAdvanceSeconds}
                onChange={(e) => {
                  setForm({
                    ...form,
                    popupAutoAdvanceSeconds: Math.max(3, Math.min(60, Number(e.target.value) || 7)),
                  });
                  setSavedMsg('');
                }}
              />
            </label>
          </div>
        </div>
      </section>

      <div className={styles.addSlideBar}>
        <div>
          <strong style={{ display: 'block', fontSize: '15px', color: 'var(--a-ink)', marginBottom: '2px' }}>
            Danh sách Slide Popup ({form.popupItems.length})
          </strong>
          <p>Dùng nút ↑ ↓ để đổi thứ tự hiển thị lần lượt. Bấm &quot;Chỉnh sửa&quot; trên từng slide để đổi tiêu đề, nhãn, video hoặc hình ảnh.</p>
        </div>
        <div className={ws.headerActions}>
          <button type="button" className={`${ws.smallBtn} ${ws.primarySmallBtn}`} onClick={() => addSlide('video')}>
            + Thêm slide Video
          </button>
          <button type="button" className={ws.smallBtn} onClick={() => addSlide('image')}>
            + Thêm slide Hình ảnh
          </button>
        </div>
      </div>

      {form.popupItems.length === 0 ? (
        <div className={ws.emptyState}>
          <h3>Chưa có slide Popup nào</h3>
          <p>Bấm &quot;+ Thêm slide Video&quot;, &quot;+ Thêm slide Hình ảnh&quot; hoặc &quot;Khôi phục mặc định&quot; để bắt đầu.</p>
        </div>
      ) : (
        <div className={styles.slideList}>
          {form.popupItems.map((slide, index) => {
            const isExpanded = expandedId === slide.id;
            const isVideo = slide.mediaType === 'video';
            const previewImage = slide.imageUrlVi || slide.imageUrl || slide.imageUrlEn;
            const isHidden = slide.enabled === false;

            return (
              <article
                key={slide.id}
                className={`${styles.slideCard} ${isExpanded ? styles.slideCardExpanded : ''} ${isHidden ? styles.slideCardHidden : ''}`}
              >
                <div className={styles.slideSummary}>
                  <div className={styles.slideThumb}>
                    {isVideo && slide.videoUrl ? (
                      getVideoPosterUrl(slide.videoUrl) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          className={styles.slideThumbMedia}
                          src={getVideoPosterUrl(slide.videoUrl)}
                          alt={slide.titleVi}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <video
                          className={styles.slideThumbMedia}
                          src={resolveOptimizedVideoUrl(slide.videoUrl)}
                          controlsList="nodownload"
                          onContextMenu={(e) => e.preventDefault()}
                          muted
                          playsInline
                          preload="none"
                        />
                      )
                    ) : !isVideo && previewImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className={styles.slideThumbMedia} src={previewImage} alt={slide.titleVi} />
                    ) : (
                      <span className={styles.slideThumbFallback}>Chưa gắn media</span>
                    )}
                    <span className={styles.slideOrderBadge}>#{index + 1}</span>
                  </div>

                  <div className={styles.slideMeta}>
                    <div className={ws.badgeRow}>
                      <span className={`${ws.pill} ${isVideo ? ws.pillViolet : ws.pillBlue}`}>
                        {isVideo ? '🎬 Video' : '🖼️ Hình ảnh'}
                      </span>
                      {slide.dateBadgeVi && <span className={ws.pill}>{slide.dateBadgeVi}</span>}
                    </div>
                    <h3 className={styles.slideTitle}>{slide.titleVi || '(Chưa đặt tiêu đề)'}</h3>
                    <p className={styles.slideDescPreview}>{slide.descVi || 'Chưa có mô tả'}</p>
                  </div>

                  <div className={ws.projectPrimaryActions}>
                    <div className={ws.reorderPair} role="group" aria-label="Sắp xếp slide">
                      <button
                        type="button"
                        className={ws.reorderBtn}
                        onClick={() => moveSlide(index, -1)}
                        disabled={index === 0}
                        title="Đưa lên trước"
                        aria-label="Đưa slide lên trước"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className={ws.reorderBtn}
                        onClick={() => moveSlide(index, 1)}
                        disabled={index === form.popupItems.length - 1}
                        title="Đưa xuống sau"
                        aria-label="Đưa slide xuống sau"
                      >
                        ↓
                      </button>
                    </div>
                    <button
                      type="button"
                      className={`${ws.smallBtn} ${ws.primarySmallBtn}`}
                      onClick={() => setExpandedId(isExpanded ? null : slide.id)}
                    >
                      {isExpanded ? 'Thu gọn' : 'Chỉnh sửa'}
                    </button>
                  </div>
                </div>

                <div className={styles.slideControlBar}>
                  <button
                    type="button"
                    className={`${ws.quickToggle} ${!isHidden ? ws.quickToggleOnGreen : ''}`}
                    style={{ maxWidth: '240px' }}
                    aria-pressed={!isHidden}
                    onClick={() => updateSlide(index, { enabled: isHidden })}
                  >
                    <span className={ws.quickToggleText}>
                      <span className={ws.quickToggleLabel}>Trạng thái slide</span>
                      <span className={ws.quickToggleState}>{isHidden ? 'Đang tạm ẩn' : 'Đang hiển thị'}</span>
                    </span>
                    <span className={ws.toggleTrack} aria-hidden="true" />
                  </button>

                  <div className={styles.slideSubActions}>
                    {!isHidden && (
                      <button
                        type="button"
                        className={ws.smallBtn}
                        onClick={() => openPreviewAtSlide(slide.id)}
                      >
                        Xem thử Popup
                      </button>
                    )}
                    <button
                      type="button"
                      className={ws.smallBtn}
                      onClick={() => duplicateSlide(index)}
                    >
                      Nhân bản
                    </button>
                    <button
                      type="button"
                      className={`${ws.smallBtn} ${ws.dangerSmallBtn}`}
                      onClick={() => removeSlide(index)}
                    >
                      Xóa
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className={styles.slideEditor}>
                    <div className={styles.editorSection}>
                      <div className={styles.editorSectionTitle}>
                        <span>1. Loại nội dung &amp; Nguồn Media (Video / Hình ảnh)</span>
                        <div className={styles.mediaTypeRow}>
                          <button
                            type="button"
                            className={`${styles.presetChip} ${isVideo ? styles.presetChipActive : ''}`}
                            onClick={() =>
                              updateSlide(index, {
                                mediaType: 'video',
                                videoUrl: slide.videoUrl || '/videos/colorbox-preview.mp4',
                              })
                            }
                          >
                            🎬 Video (MP4 / HTTPS)
                          </button>
                          <button
                            type="button"
                            className={`${styles.presetChip} ${!isVideo ? styles.presetChipActive : ''}`}
                            onClick={() =>
                              updateSlide(index, {
                                mediaType: 'image',
                                imageUrl:
                                  slide.imageUrl ||
                                  slide.imageUrlVi ||
                                  '/images/mystery-examplatform-teaser-vi.jpg',
                              })
                            }
                          >
                            🖼️ Hình ảnh (Song ngữ / Chung)
                          </button>
                        </div>
                      </div>

                      {isVideo ? (
                        <>
                          <div className="field">
                            <label>
                              Đường dẫn Video (nội bộ `/videos/...` hoặc URL `https://...`)
                              <input
                                value={slide.videoUrl || ''}
                                onChange={(e) => updateSlide(index, { videoUrl: e.target.value })}
                                placeholder="/videos/colorbox-preview.mp4"
                              />
                            </label>
                          </div>
                          <div className={styles.presetRow}>
                            <span style={{ fontSize: '12px', color: 'var(--a-muted)', fontWeight: 600 }}>Chọn nhanh video có sẵn:</span>
                            {PRESET_POPUP_VIDEOS.map((preset) => (
                              <button
                                key={preset.url}
                                type="button"
                                className={`${styles.presetChip} ${slide.videoUrl === preset.url ? styles.presetChipActive : ''}`}
                                onClick={() => updateSlide(index, { videoUrl: preset.url })}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                          {slide.videoUrl && (
                            <div className={styles.inlinePreviewWrap}>
                              <video
                                key={slide.videoUrl}
                                className={styles.inlinePreviewMedia}
                                src={resolveOptimizedVideoUrl(slide.videoUrl)}
                                poster={getVideoPosterUrl(slide.videoUrl)}
                                controls
                                controlsList="nodownload"
                                onContextMenu={(e) => e.preventDefault()}
                                muted
                                playsInline
                                preload="metadata"
                              />
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="field">
                            <label>
                              Ảnh hiển thị chung (dùng cho cả VI &amp; EN nếu không đặt ảnh riêng)
                              <input
                                value={slide.imageUrl || ''}
                                onChange={(e) => updateSlide(index, { imageUrl: e.target.value })}
                                placeholder="/images/reference-invitation-home.png"
                              />
                            </label>
                          </div>
                          <div className={styles.uploadRow}>
                            <label className={styles.uploadBtn}>
                              {uploadingKey === `${index}:imageUrl` ? 'Đang tải ảnh…' : '↑ Tải ảnh chung lên'}
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/gif"
                                disabled={Boolean(uploadingKey)}
                                onChange={(e) => handleImageUpload(index, 'imageUrl', e)}
                              />
                            </label>
                            <button
                              type="button"
                              className={`${styles.presetChip} ${monthlyGallerySlideId === slide.id ? styles.presetChipActive : ''}`}
                              onClick={() =>
                                setMonthlyGallerySlideId(monthlyGallerySlideId === slide.id ? null : slide.id)
                              }
                            >
                              🎨 {monthlyGallerySlideId === slide.id ? 'Đóng kho ảnh 12 tháng' : 'Chọn mẫu 12 tháng (01 → 12)'}
                            </button>
                            {PRESET_POPUP_IMAGES.map((preset) => (
                              <button
                                key={preset.url}
                                type="button"
                                className={`${styles.presetChip} ${slide.imageUrl === preset.url ? styles.presetChipActive : ''}`}
                                onClick={() => updateSlide(index, { imageUrl: preset.url, imageUrlVi: '', imageUrlEn: '' })}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>

                          {monthlyGallerySlideId === slide.id && (
                            <div className={styles.monthlyGalleryBox}>
                              <div className={styles.monthlyGalleryHead}>
                                <div className={styles.monthlyModeTabs} role="tablist" aria-label="Loại ảnh tháng">
                                  <button
                                    type="button"
                                    role="tab"
                                    aria-selected={monthlyGalleryMode === 'titled'}
                                    className={`${styles.monthlyModeBtn} ${monthlyGalleryMode === 'titled' ? styles.monthlyModeBtnActive : ''}`}
                                    onClick={() => setMonthlyGalleryMode('titled')}
                                  >
                                    Sắp ra mắt theo tháng (VI + EN)
                                  </button>
                                  <button
                                    type="button"
                                    role="tab"
                                    aria-selected={monthlyGalleryMode === 'clean'}
                                    className={`${styles.monthlyModeBtn} ${monthlyGalleryMode === 'clean' ? styles.monthlyModeBtnActive : ''}`}
                                    onClick={() => setMonthlyGalleryMode('clean')}
                                  >
                                    Nền 3D sạch không chữ (12 mẫu)
                                  </button>
                                </div>

                                {monthlyGalleryMode === 'titled' && (
                                  <label className={styles.monthlySyncToggle}>
                                    <input
                                      type="checkbox"
                                      checked={syncDateBadgeOnPick}
                                      onChange={(e) => setSyncDateBadgeOnPick(e.target.checked)}
                                      style={{ accentColor: 'var(--a-blue)' }}
                                    />
                                    <span>Tự đổi nhãn ngày dự kiến theo tháng chọn</span>
                                  </label>
                                )}
                              </div>

                              <div className={styles.monthlyGrid}>
                                {MONTHLY_POPUP_BANNERS.map((banner) => {
                                  const thumbUrl = monthlyGalleryMode === 'titled' ? banner.urlVi : banner.bgUrl;
                                  const isSelected =
                                    monthlyGalleryMode === 'titled'
                                      ? slide.imageUrlVi === banner.urlVi || slide.imageUrl === banner.urlVi
                                      : slide.imageUrl === banner.bgUrl;

                                  return (
                                    <button
                                      key={`${monthlyGalleryMode}-${banner.code}`}
                                      type="button"
                                      className={`${styles.monthlyTile} ${isSelected ? styles.monthlyTileActive : ''}`}
                                      onClick={() => {
                                        if (monthlyGalleryMode === 'titled') {
                                          updateSlide(index, {
                                            imageUrl: banner.urlVi,
                                            imageUrlVi: banner.urlVi,
                                            imageUrlEn: banner.urlEn,
                                            ...(syncDateBadgeOnPick
                                              ? {
                                                  dateBadgeVi: banner.dateBadgeVi,
                                                  dateBadgeEn: banner.dateBadgeEn,
                                                }
                                              : {}),
                                          });
                                        } else {
                                          updateSlide(index, {
                                            imageUrl: banner.bgUrl,
                                            imageUrlVi: '',
                                            imageUrlEn: '',
                                          });
                                        }
                                      }}
                                    >
                                      <div className={styles.monthlyThumbWrap}>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                          src={thumbUrl}
                                          alt={banner.labelVi}
                                          loading="lazy"
                                          className={styles.monthlyThumb}
                                        />
                                        <span className={styles.monthlyCodeBadge}>T{banner.code}</span>
                                      </div>
                                      <div className={styles.monthlyTileMeta}>
                                        <strong>{monthlyGalleryMode === 'titled' ? banner.labelVi : `Nền 3D #${banner.code}`}</strong>
                                        <span>{banner.themeVi}</span>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          <div className={styles.bilingualGrid}>
                            <div className="field">
                              <label>
                                Ảnh riêng Tiếng Việt (tùy chọn)
                                <input
                                  value={slide.imageUrlVi || ''}
                                  onChange={(e) => updateSlide(index, { imageUrlVi: e.target.value })}
                                  placeholder="/images/mystery-examplatform-teaser-vi.jpg"
                                />
                              </label>
                              <div className={styles.uploadRow} style={{ marginTop: '6px' }}>
                                <label className={styles.uploadBtn}>
                                  {uploadingKey === `${index}:imageUrlVi` ? 'Đang tải…' : '↑ Tải ảnh VI'}
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    disabled={Boolean(uploadingKey)}
                                    onChange={(e) => handleImageUpload(index, 'imageUrlVi', e)}
                                  />
                                </label>
                              </div>
                            </div>

                            <div className="field">
                              <label>
                                Ảnh riêng English (tùy chọn)
                                <input
                                  value={slide.imageUrlEn || ''}
                                  onChange={(e) => updateSlide(index, { imageUrlEn: e.target.value })}
                                  placeholder="/images/mystery-examplatform-teaser-en.jpg"
                                />
                              </label>
                              <div className={styles.uploadRow} style={{ marginTop: '6px' }}>
                                <label className={styles.uploadBtn}>
                                  {uploadingKey === `${index}:imageUrlEn` ? 'Đang tải…' : '↑ Tải ảnh EN'}
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    disabled={Boolean(uploadingKey)}
                                    onChange={(e) => handleImageUpload(index, 'imageUrlEn', e)}
                                  />
                                </label>
                              </div>
                            </div>
                          </div>

                          {previewImage && (
                            <div className={styles.inlinePreviewWrap}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img className={styles.inlinePreviewMedia} src={previewImage} alt={slide.titleVi} />
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    <div className={styles.editorSection}>
                      <h4 className={styles.editorSectionTitle}>2. Nội dung hiển thị Song ngữ (Tiếng Việt · English)</h4>

                      <div className={styles.bilingualGrid}>
                        <div className="field">
                          <label>
                            Nhãn Badge (VI)
                            <input
                              maxLength={140}
                              value={slide.badgeVi}
                              onChange={(e) => updateSlide(index, { badgeVi: e.target.value })}
                              placeholder="🎬 Giao diện dự kiến · COLORBOX"
                            />
                          </label>
                        </div>
                        <div className="field">
                          <label>
                            Badge Label (EN)
                            <input
                              maxLength={140}
                              value={slide.badgeEn}
                              onChange={(e) => updateSlide(index, { badgeEn: e.target.value })}
                              placeholder="🎬 Expected Interface · COLORBOX"
                            />
                          </label>
                        </div>
                      </div>

                      <div className={styles.bilingualGrid}>
                        <div className="field">
                          <label>
                            Nhãn thời gian / Mốc dự kiến (VI)
                            <input
                              maxLength={140}
                              value={slide.dateBadgeVi || ''}
                              onChange={(e) => updateSlide(index, { dateBadgeVi: e.target.value })}
                              placeholder="📅 Dự kiến ra mắt: 10/01/2027"
                            />
                          </label>
                        </div>
                        <div className="field">
                          <label>
                            Expected Date Badge (EN)
                            <input
                              maxLength={140}
                              value={slide.dateBadgeEn || ''}
                              onChange={(e) => updateSlide(index, { dateBadgeEn: e.target.value })}
                              placeholder="📅 Expected Launch: Jan 10, 2027"
                            />
                          </label>
                        </div>
                      </div>

                      <div className={styles.bilingualGrid}>
                        <div className="field">
                          <label>
                            Tiêu đề Popup (VI) *
                            <input
                              required
                              maxLength={240}
                              value={slide.titleVi}
                              onChange={(e) => updateSlide(index, { titleVi: e.target.value })}
                              placeholder="Giao diện COLORBOX dự kiến — Ra mắt 10/01/2027!"
                            />
                          </label>
                        </div>
                        <div className="field">
                          <label>
                            Popup Title (EN)
                            <input
                              maxLength={240}
                              value={slide.titleEn}
                              onChange={(e) => updateSlide(index, { titleEn: e.target.value })}
                              placeholder="Expected COLORBOX Interface — Launching Jan 10, 2027!"
                            />
                          </label>
                        </div>
                      </div>

                      <div className={styles.bilingualGrid}>
                        <div className="field">
                          <label>
                            Mô tả chi tiết (VI)
                            <textarea
                              rows={3}
                              maxLength={1200}
                              value={slide.descVi}
                              onChange={(e) => updateSlide(index, { descVi: e.target.value })}
                            />
                          </label>
                        </div>
                        <div className="field">
                          <label>
                            Description (EN)
                            <textarea
                              rows={3}
                              maxLength={1200}
                              value={slide.descEn}
                              onChange={(e) => updateSlide(index, { descEn: e.target.value })}
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className={styles.editorSection}>
                      <h4 className={styles.editorSectionTitle}>3. Nút hành động (CTA)</h4>
                      <div className={styles.globalGrid}>
                        <div className="field">
                          <label>
                            Chữ trên nút (VI)
                            <input
                              maxLength={80}
                              value={slide.ctaLabelVi || ''}
                              onChange={(e) => updateSlide(index, { ctaLabelVi: e.target.value })}
                              placeholder="Liên hệ ngay"
                            />
                          </label>
                        </div>
                        <div className="field">
                          <label>
                            Button Label (EN)
                            <input
                              maxLength={80}
                              value={slide.ctaLabelEn || ''}
                              onChange={(e) => updateSlide(index, { ctaLabelEn: e.target.value })}
                              placeholder="Contact Now"
                            />
                          </label>
                        </div>
                        <div className="field">
                          <label>
                            Đường dẫn khi bấm nút
                            <input
                              maxLength={2048}
                              value={slide.ctaHref || ''}
                              onChange={(e) => updateSlide(index, { ctaHref: e.target.value })}
                              placeholder="/contact"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {previewOpen && (
        <AnnouncementPopup
          enabled
          delaySeconds={0}
          autoAdvanceSeconds={form.popupAutoAdvanceSeconds}
          videoUrl={form.popupVideoUrl}
          brandName={brandName}
          englishName={englishName}
          items={form.popupItems}
          previewMode
          previewLang={previewLang}
          initialSlideIndex={previewSlideIndex}
          onPreviewClose={() => setPreviewOpen(false)}
        />
      )}
    </form>
  );
}
