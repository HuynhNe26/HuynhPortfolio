'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  DEFAULT_SEASONAL_CONFIG,
  SEASONAL_HOLIDAYS,
  buildSeasonalPopupContent,
  formatRangeVi,
  getDisplayYearForHoliday,
  getEffectiveHolidayRange,
  getVietnamDateParts,
  resolveActiveHoliday,
  type SeasonalConfig,
  type SeasonalHolidayId,
  type SeasonalMode,
  type SeasonalScheduleOverride,
} from '@/lib/seasonal-themes';
import {
  CUSTOM_EFFECTS_CATALOG,
  CUSTOM_EFFECT_CATEGORIES,
  sanitizeCustomEffects,
  type CustomEffectCategory,
  type CustomEffectId,
} from '@/lib/custom-effects';
import type { PopupAnnouncementItem } from '@/lib/popup-defaults';
import { SeasonalAtmosphere } from '@/components/seasonal-atmosphere';
import { CustomEffectsOverlay } from '@/components/custom-effects-overlay';
import { AdminTopbarActions } from './admin-topbar-actions';
import { LanyardBadgeIntro } from '@/components/lanyard-badge-intro';
import { AnnouncementPopup } from '@/components/announcement-popup';
import styles from './seasonal-manager.module.css';

export function SeasonalManager({
  initialConfig,
  brandName = 'Nguyễn Hoàng Huynh',
  englishName,
  avatarUrl = '/avatar.jpg',
  roleVi = 'Lập trình viên Web',
  roleEn = 'Web Developer',
  gpa = '3.1/4.0',
}: {
  initialConfig: SeasonalConfig;
  brandName?: string;
  englishName?: string;
  avatarUrl?: string;
  roleVi?: string;
  roleEn?: string;
  gpa?: string;
}) {
  const router = useRouter();
  const normalizedInitial: SeasonalConfig = {
    ...DEFAULT_SEASONAL_CONFIG,
    ...initialConfig,
    customEffects: sanitizeCustomEffects(initialConfig?.customEffects),
  };

  const [snapshot, setSnapshot] = useState<SeasonalConfig>(normalizedInitial);
  const [config, setConfig] = useState<SeasonalConfig>(normalizedInitial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [previewId, setPreviewId] = useState<SeasonalHolidayId | null>(null);
  const [previewCustomEffects, setPreviewCustomEffects] = useState(false);
  const [previewIntroBadge, setPreviewIntroBadge] = useState(false);
  const [effectCategory, setEffectCategory] = useState<'all' | CustomEffectCategory>('all');
  const [popupPreviewId, setPopupPreviewId] = useState<SeasonalHolidayId | null>(null);
  const [editingWishId, setEditingWishId] = useState<SeasonalHolidayId | null>(null);

  const vnParts = useMemo(() => getVietnamDateParts(), []);
  const activeResolved = useMemo(() => resolveActiveHoliday(config), [config]);
  const autoResolved = useMemo(
    () => resolveActiveHoliday({ ...config, mode: 'auto' }),
    [config]
  );

  const dirty = JSON.stringify(config) !== JSON.stringify(snapshot);

  async function persistConfig(next: SeasonalConfig, successNote?: string) {
    setSaving(true);
    setError('');
    setMessage('');
    const payload: SeasonalConfig = {
      mode: next.mode || 'auto',
      enableParticles: next.enableParticles !== false,
      enableBanner: next.enableBanner !== false,
      enablePopup: next.enablePopup !== false,
      enableIntroBadge: next.enableIntroBadge !== false,
      customEffects: sanitizeCustomEffects(next.customEffects),
      ...(next.schedules && Object.keys(next.schedules).length > 0
        ? { schedules: next.schedules }
        : {}),
    };

    try {
      const res = await fetch('/api/admin/seasonal', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Không thể lưu cấu hình giao diện lễ hội.');
      }
      setConfig(payload);
      setSnapshot(payload);
      setMessage(successNote || data.message || 'Đã lưu cấu hình giao diện lễ hội.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setSaving(false);
    }
  }

  function setModeImmediate(mode: SeasonalMode, note: string) {
    const next: SeasonalConfig = { ...config, mode };
    setConfig(next);
    void persistConfig(next, note);
  }

  function toggleGlobalOption(
    key: 'enableParticles' | 'enableBanner' | 'enablePopup' | 'enableIntroBadge',
    checked: boolean
  ) {
    const next: SeasonalConfig = { ...config, [key]: checked };
    setConfig(next);
    void persistConfig(
      next,
      key === 'enableParticles'
        ? checked
          ? 'Đã bật hiệu ứng tuyết / hoa rơi 3D.'
          : 'Đã tắt hiệu ứng tuyết / hoa rơi 3D.'
        : key === 'enablePopup'
          ? checked
            ? 'Đã bật Popup chúc mừng ngày lễ.'
            : 'Đã tắt Popup chúc mừng ngày lễ.'
          : key === 'enableIntroBadge'
            ? checked
              ? 'Đã bật màn mở đầu thẻ đeo nhân viên 3D.'
              : 'Đã tắt màn mở đầu thẻ đeo nhân viên 3D.'
            : checked
              ? 'Đã bật cảnh trang trí 3D.'
              : 'Đã tắt cảnh trang trí 3D.'
    );
  }

  function toggleCustomEffect(id: CustomEffectId, checked: boolean) {
    const current = sanitizeCustomEffects(config.customEffects);
    const nextList = checked
      ? Array.from(new Set<CustomEffectId>([...current, id]))
      : current.filter((item) => item !== id);
    const next: SeasonalConfig = { ...config, customEffects: nextList };
    setConfig(next);
    const def = CUSTOM_EFFECTS_CATALOG.find((item) => item.id === id);
    void persistConfig(
      next,
      checked
        ? `Đã bật hiệu ứng: ${def?.nameVi ?? id}.`
        : `Đã tắt hiệu ứng: ${def?.nameVi ?? id}.`
    );
  }

  function clearAllCustomEffects() {
    const next: SeasonalConfig = { ...config, customEffects: [] };
    setConfig(next);
    setPreviewCustomEffects(false);
    void persistConfig(next, 'Đã tắt toàn bộ 20 hiệu ứng tùy chọn.');
  }

  const activeCustomEffects = sanitizeCustomEffects(config.customEffects);
  const filteredEffects = useMemo(
    () =>
      effectCategory === 'all'
        ? CUSTOM_EFFECTS_CATALOG
        : CUSTOM_EFFECTS_CATALOG.filter((item) => item.category === effectCategory),
    [effectCategory]
  );

  function updateHolidaySchedule(
    id: SeasonalHolidayId,
    patch: Partial<SeasonalScheduleOverride>,
    saveImmediately = false
  ) {
    const prevSchedules = config.schedules ?? {};
    const prevItem = prevSchedules[id] ?? {};
    const next: SeasonalConfig = {
      ...config,
      schedules: {
        ...prevSchedules,
        [id]: {
          ...prevItem,
          ...patch,
        },
      },
    };
    setConfig(next);
    if (saveImmediately) {
      const holiday = SEASONAL_HOLIDAYS.find((h) => h.id === id);
      const msg =
        patch.popupEnabled !== undefined
          ? patch.popupEnabled
            ? `Đã bật Popup chúc mừng cho ${holiday?.nameVi ?? id}.`
            : `Đã tắt Popup chúc mừng cho ${holiday?.nameVi ?? id}.`
          : patch.enabled === false
            ? `Đã tắt tự động cho ${holiday?.nameVi ?? id}.`
            : `Đã bật tự động cho ${holiday?.nameVi ?? id}.`;
      void persistConfig(next, msg);
    }
  }

  const previewHoliday = previewId
    ? SEASONAL_HOLIDAYS.find((h) => h.id === previewId) ?? null
    : null;

  const popupPreviewItem: PopupAnnouncementItem | null = useMemo(() => {
    if (!popupPreviewId) return null;
    const holiday = SEASONAL_HOLIDAYS.find((h) => h.id === popupPreviewId);
    if (!holiday) return null;
    const override = config.schedules?.[holiday.id];
    const lookupYear = holiday.id === 'tet' && vnParts.month === 12 ? vnParts.year + 1 : vnParts.year;
    const displayYear = getDisplayYearForHoliday(holiday.id, vnParts);
    const range = getEffectiveHolidayRange(holiday, lookupYear, override);
    const content = buildSeasonalPopupContent(holiday, displayYear, override, range);
    return {
      id: `preview-seasonal-${holiday.id}`,
      enabled: true,
      mediaType: 'seasonal',
      seasonalHolidayId: holiday.id,
      seasonalYear: displayYear,
      badgeVi: `${holiday.icon} ${content.badgeVi}`,
      badgeEn: `${holiday.icon} ${content.badgeEn}`,
      dateBadgeVi: '',
      dateBadgeEn: '',
      titleVi: content.titleVi,
      titleEn: content.titleEn,
      descVi: content.descVi,
      descEn: content.descEn,
      ctaLabelVi: content.ctaLabelVi,
      ctaLabelEn: content.ctaLabelEn,
      ctaHref: '',
    };
  }, [popupPreviewId, config.schedules, vnParts]);

  return (
    <div className={styles.page}>
      {/* Live interactive preview overlay inside Admin */}
      {previewHoliday && (
        <>
          <SeasonalAtmosphere
            previewOverride
            seasonalConfig={{
              mode: previewHoliday.id,
              enableParticles: config.enableParticles !== false,
              enableBanner: config.enableBanner !== false,
              customEffects: activeCustomEffects,
            }}
          />
          <div className={styles.previewBar} role="status">
            <span>
              Đang xem thử trực tiếp: {previewHoliday.icon} {previewHoliday.nameVi}
            </span>
            <button
              type="button"
              className={styles.previewCloseBtn}
              onClick={() => setPreviewId(null)}
            >
              Đóng xem thử
            </button>
          </div>
        </>
      )}

      {/* Standalone live preview for the 20 custom effects inside Admin */}
      {!previewHoliday && previewCustomEffects && activeCustomEffects.length > 0 && (
        <>
          <CustomEffectsOverlay effects={activeCustomEffects} />
          <div className={styles.previewBar} role="status">
            <span>
              Đang xem thử trực tiếp {activeCustomEffects.length} hiệu ứng tùy chọn
            </span>
            <button
              type="button"
              className={styles.previewCloseBtn}
              onClick={() => setPreviewCustomEffects(false)}
            >
              Đóng xem thử
            </button>
          </div>
        </>
      )}

      {/* Live Lanyard Staff Badge Intro preview inside Admin */}
      {previewIntroBadge && (
        <LanyardBadgeIntro
          enabled
          previewMode
          name={brandName}
          englishName={englishName}
          roleVi={roleVi}
          roleEn={roleEn}
          avatarUrl={avatarUrl}
          gpa={gpa}
          onPreviewDone={() => setPreviewIntroBadge(false)}
        />
      )}

      {/* Live Holiday Popup preview modal inside Admin */}
      {popupPreviewItem && (
        <AnnouncementPopup
          enabled
          delaySeconds={0}
          brandName={brandName}
          englishName={englishName}
          items={[popupPreviewItem]}
          previewMode
          previewLang="vi"
          initialSlideIndex={0}
          onPreviewClose={() => setPopupPreviewId(null)}
        />
      )}

      <AdminTopbarActions>
        {dirty && <span className="hh-topbar-status is-dirty">● Chưa lưu</span>}
        {!dirty && message && !error && <span className="hh-topbar-status is-saved">✓ Đã lưu</span>}
        {config.schedules && Object.keys(config.schedules).length > 0 && (
          <button
            type="button"
            className="hh-topbar-btn hh-topbar-btn-ghost"
            disabled={saving}
            onClick={() => {
              const next: SeasonalConfig = {
                mode: config.mode,
                enableParticles: config.enableParticles,
                enableBanner: config.enableBanner,
                enablePopup: config.enablePopup,
                enableIntroBadge: config.enableIntroBadge,
                customEffects: activeCustomEffects,
              };
              setConfig(next);
              void persistConfig(next, 'Đã khôi phục toàn bộ mốc ngày lễ & lời chúc mặc định.');
            }}
          >
            Khôi phục mặc định
          </button>
        )}
        <button
          type="button"
          className="hh-topbar-btn hh-topbar-btn-save"
          disabled={!dirty || saving}
          onClick={() => void persistConfig(config)}
        >
          {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
        </button>
      </AdminTopbarActions>

      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>GIAO DIỆN THEO MÙA &amp; NGÀY LỄ</p>
          <h1 className={styles.title}>Quản lý Giao diện Lễ hội</h1>
          <p className={styles.subtitle}>
            Chủ động bật/tắt bất kỳ giao diện ngày lễ nào ngay lập tức, xem thử hiệu ứng 3D trực tiếp hoặc để hệ thống tự động chuyển đổi khi đến ngày (giờ Việt Nam UTC+7).
          </p>
        </div>
      </div>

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

      {/* MASTER CONTROL PANEL */}
      <section className={styles.masterCard}>
        <div className={styles.statusBar}>
          <div className={styles.statusLeft}>
            <span className={styles.statusEmoji} aria-hidden="true">
              {config.mode === 'off' ? '⏸️' : activeResolved ? activeResolved.holiday.icon : '✨'}
            </span>
            <div>
              <span className={styles.statusTitle}>
                {config.mode === 'off'
                  ? 'Đang tắt toàn bộ giao diện lễ hội'
                  : config.mode === 'auto'
                    ? activeResolved
                      ? `Tự động — Đang bật: ${activeResolved.holiday.nameVi}`
                      : 'Tự động — Hôm nay dùng giao diện tiêu chuẩn'
                    : activeResolved
                      ? `Đang ghim thủ công: ${activeResolved.holiday.nameVi}`
                      : 'Đang ghim giao diện lễ'}
              </span>
              <span className={styles.statusSub}>
                Hôm nay (UTC+7): {String(vnParts.day).padStart(2, '0')}/{String(vnParts.month).padStart(2, '0')}/{vnParts.year}
                {autoResolved && config.mode !== 'auto'
                  ? ` · Theo lịch hôm nay là ${autoResolved.holiday.icon} ${autoResolved.holiday.nameVi}`
                  : ''}
              </span>
            </div>
          </div>

          <div className={styles.modeGroup} role="group" aria-label="Chế độ tổng">
            <button
              type="button"
              disabled={saving}
              className={`${styles.modeBtn} ${config.mode === 'auto' ? styles.modeBtnActive : ''}`}
              onClick={() => setModeImmediate('auto', 'Đã chuyển sang chế độ tự động theo lịch ngày lễ.')}
            >
              Tự động theo lịch
            </button>
            <button
              type="button"
              disabled={saving}
              className={`${styles.modeBtn} ${config.mode === 'off' ? styles.modeBtnDangerActive : ''}`}
              onClick={() => setModeImmediate('off', 'Đã tắt toàn bộ giao diện lễ hội trên trang công khai.')}
            >
              Tắt toàn bộ
            </button>
          </div>
        </div>

        <div className={styles.togglesRow}>
          <label className={styles.toggleCard}>
            <div>
              <strong>Hiệu ứng chuyển động 3D (tuyết, hoa đào/mai, pháo giấy…)</strong>
              <span>Bật/tắt lớp tuyết 3D parallax, ném cục tuyết và cánh hoa rơi theo cuộn trang.</span>
            </div>
            <input
              type="checkbox"
              disabled={saving}
              checked={config.enableParticles !== false}
              onChange={(e) => toggleGlobalOption('enableParticles', e.target.checked)}
              style={{ width: '20px', height: '20px', accentColor: 'var(--a-blue)' }}
            />
          </label>

          <label className={styles.toggleCard}>
            <div>
              <strong>Trang trí cảnh 3D</strong>
              <span>Người tuyết, cành thông, đèn lồng Tết, trăng Trung Thu…</span>
            </div>
            <input
              type="checkbox"
              disabled={saving}
              checked={config.enableBanner !== false}
              onChange={(e) => toggleGlobalOption('enableBanner', e.target.checked)}
              style={{ width: '20px', height: '20px', accentColor: 'var(--a-blue)' }}
            />
          </label>

          <label className={styles.toggleCard}>
            <div>
              <strong>Popup chúc mừng ngày lễ</strong>
              <span>Tự động hiện thiệp chúc mừng riêng của từng dịp lễ khi khách vào trang.</span>
            </div>
            <input
              type="checkbox"
              disabled={saving}
              checked={config.enablePopup !== false}
              onChange={(e) => toggleGlobalOption('enablePopup', e.target.checked)}
              style={{ width: '20px', height: '20px', accentColor: 'var(--a-blue)' }}
            />
          </label>

          <div className={`${styles.toggleCard} ${config.enableIntroBadge !== false ? styles.effectToggleActive : ''}`}>
            <label htmlFor="toggle-intro-badge" className={styles.introToggleLabel}>
              <div>
                <strong>🪪 Màn mở đầu thẻ đeo nhân viên 3D</strong>
                <span>Thẻ đeo có ảnh của bạn rớt xuống, bị kéo khớp vào ô ảnh Hero rồi mới hiện Popup &amp; hiệu ứng.</span>
              </div>
            </label>
            <div className={styles.introToggleControls}>
              <button
                type="button"
                className={styles.btn}
                onClick={() => setPreviewIntroBadge(true)}
              >
                Xem thử
              </button>
              <input
                id="toggle-intro-badge"
                type="checkbox"
                disabled={saving}
                checked={config.enableIntroBadge !== false}
                onChange={(e) => toggleGlobalOption('enableIntroBadge', e.target.checked)}
                aria-label="Bật hoặc tắt màn mở đầu thẻ đeo nhân viên 3D"
                style={{ width: '20px', height: '20px', accentColor: 'var(--a-blue)', cursor: 'pointer' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 20 CUSTOMIZABLE EFFECTS PANEL (WORKS ON DEFAULT & ALL HOLIDAY THEMES) */}
      <section className={styles.masterCard} aria-label="20 hiệu ứng tùy chọn cho mọi giao diện">
        <div className={styles.effectsHeader}>
          <div>
            <div className={styles.effectsTitleRow}>
              <h2 className={styles.effectsHeading}>20 Hiệu ứng Tùy chọn cho Mọi Giao diện</h2>
              <span className={`${styles.statusBadge} ${activeCustomEffects.length > 0 ? styles.badgeLive : styles.badgeOff}`}>
                Đang bật {activeCustomEffects.length} / {CUSTOM_EFFECTS_CATALOG.length}
              </span>
            </div>
            <p className={styles.effectsSub}>
              Bật/tắt tùy ý từng hiệu ứng (có thể kết hợp nhiều hiệu ứng cùng lúc). Chạy được trên cả giao diện thường lẫn tất cả giao diện ngày lễ.
            </p>
          </div>

          <div className={styles.effectsActions}>
            <button
              type="button"
              className={`${styles.btn} ${previewCustomEffects ? styles.btnPrimary : ''}`}
              disabled={activeCustomEffects.length === 0}
              onClick={() => setPreviewCustomEffects((prev) => !prev)}
            >
              {previewCustomEffects ? 'Đang xem thử (Tắt)' : 'Xem thử hiệu ứng đang bật'}
            </button>
            <button
              type="button"
              className={styles.btn}
              disabled={saving || activeCustomEffects.length === 0}
              onClick={clearAllCustomEffects}
            >
              Tắt tất cả
            </button>
          </div>
        </div>

        <div className={styles.categoryTabs} role="tablist" aria-label="Nhóm hiệu ứng">
          {CUSTOM_EFFECT_CATEGORIES.map((cat) => {
            const countInCat =
              cat.id === 'all'
                ? activeCustomEffects.length
                : CUSTOM_EFFECTS_CATALOG.filter(
                    (e) => e.category === cat.id && activeCustomEffects.includes(e.id)
                  ).length;
            const active = effectCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`${styles.categoryTab} ${active ? styles.categoryTabActive : ''}`}
                onClick={() => setEffectCategory(cat.id)}
              >
                <span>{cat.labelVi}</span>
                {countInCat > 0 && <span className={styles.categoryCount}>{countInCat}</span>}
              </button>
            );
          })}
        </div>

        <div className={styles.effectsGrid}>
          {filteredEffects.map((effect) => {
            const checked = activeCustomEffects.includes(effect.id);
            return (
              <label
                key={effect.id}
                className={`${styles.toggleCard} ${styles.effectToggleCard} ${checked ? styles.effectToggleActive : ''}`}
              >
                <div className={styles.effectInfo}>
                  <span className={styles.effectIcon} aria-hidden="true">
                    {effect.icon}
                  </span>
                  <div className={styles.effectText}>
                    <strong>{effect.nameVi}</strong>
                    <span>{effect.descVi}</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  disabled={saving}
                  checked={checked}
                  onChange={(e) => toggleCustomEffect(effect.id, e.target.checked)}
                  style={{ width: '20px', height: '20px', flexShrink: 0, accentColor: 'var(--a-blue)' }}
                />
              </label>
            );
          })}
        </div>
      </section>

      {/* ALL 10 HOLIDAY CARDS */}
      <div className={styles.grid}>
        {SEASONAL_HOLIDAYS.map((holiday) => {
          const override = config.schedules?.[holiday.id];
          const autoEnabled = override?.enabled !== false;
          const popupEnabled = override?.popupEnabled !== false;
          const lookupYear = holiday.id === 'tet' && vnParts.month === 12 ? vnParts.year + 1 : vnParts.year;
          const greetingYear = getDisplayYearForHoliday(holiday.id, vnParts);
          const range = getEffectiveHolidayRange(holiday, lookupYear, override);
          const popupContent = buildSeasonalPopupContent(holiday, greetingYear, override, range);
          const isEditingWish = editingWishId === holiday.id;
          const isPinned = config.mode === holiday.id;
          const isActiveLive = activeResolved?.holiday.id === holiday.id;

          return (
            <article
              key={holiday.id}
              className={`${styles.holidayCard} ${isActiveLive ? styles.holidayCardActive : ''} ${!autoEnabled && !isPinned ? styles.holidayCardDisabled : ''}`}
            >
              <div className={styles.accentBar} style={{ background: holiday.accentLight }} />
              <div className={styles.cardBody}>
                <div className={styles.cardTop}>
                  <div className={styles.cardIdentity}>
                    <span className={styles.cardIcon} aria-hidden="true">
                      {holiday.icon}
                    </span>
                    <div>
                      <h2 className={styles.cardName}>{holiday.nameVi}</h2>
                      <p className={styles.cardGreeting}>{holiday.greetingVi(greetingYear)}</p>
                    </div>
                  </div>

                  {isPinned ? (
                    <span className={`${styles.statusBadge} ${styles.badgePinned}`}>Đang ghim bật</span>
                  ) : isActiveLive ? (
                    <span className={`${styles.statusBadge} ${styles.badgeLive}`}>Đang hiển thị</span>
                  ) : autoEnabled ? (
                    <span className={`${styles.statusBadge} ${styles.badgeAuto}`}>Tự động bật</span>
                  ) : (
                    <span className={`${styles.statusBadge} ${styles.badgeOff}`}>Đã tắt lịch</span>
                  )}
                </div>

                <div className={styles.scheduleRow}>
                  <div>
                    <strong>Mốc tự động:</strong> {formatRangeVi(range)}
                    {holiday.isLunar && ` (Âm lịch ${lookupYear})`}
                  </div>
                  <div className={styles.dateInputs}>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      className={styles.dateInput}
                      value={range.startDay}
                      onChange={(e) =>
                        updateHolidaySchedule(holiday.id, {
                          startDay: Math.max(1, Math.min(31, Number(e.target.value) || 1)),
                        })
                      }
                      aria-label={`Ngày bắt đầu ${holiday.nameVi}`}
                    />
                    <span>/</span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      className={styles.dateInput}
                      value={range.startMonth}
                      onChange={(e) =>
                        updateHolidaySchedule(holiday.id, {
                          startMonth: Math.max(1, Math.min(12, Number(e.target.value) || 1)),
                        })
                      }
                      aria-label={`Tháng bắt đầu ${holiday.nameVi}`}
                    />
                    <span>→</span>
                    <input
                      type="number"
                      min={1}
                      max={31}
                      className={styles.dateInput}
                      value={range.endDay}
                      onChange={(e) =>
                        updateHolidaySchedule(holiday.id, {
                          endDay: Math.max(1, Math.min(31, Number(e.target.value) || 1)),
                        })
                      }
                      aria-label={`Ngày kết thúc ${holiday.nameVi}`}
                    />
                    <span>/</span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      className={styles.dateInput}
                      value={range.endMonth}
                      onChange={(e) =>
                        updateHolidaySchedule(holiday.id, {
                          endMonth: Math.max(1, Math.min(12, Number(e.target.value) || 1)),
                        })
                      }
                      aria-label={`Tháng kết thúc ${holiday.nameVi}`}
                    />
                  </div>
                </div>

                <p className={styles.wishPreview} title={popupContent.descVi}>
                  <strong>Popup chúc:</strong> {popupContent.descVi}
                </p>

                {isEditingWish && (
                  <div className={styles.wishEditor}>
                    <label className={styles.wishField}>
                      Tiêu đề Popup (Tiếng Việt)
                      <input
                        maxLength={240}
                        value={override?.popupTitleVi ?? holiday.popupTitleVi(greetingYear)}
                        onChange={(e) =>
                          updateHolidaySchedule(holiday.id, { popupTitleVi: e.target.value })
                        }
                      />
                    </label>
                    <label className={styles.wishField}>
                      Lời chúc Popup (Tiếng Việt)
                      <textarea
                        rows={3}
                        maxLength={1200}
                        value={override?.popupMessageVi ?? holiday.popupMessageVi(greetingYear)}
                        onChange={(e) =>
                          updateHolidaySchedule(holiday.id, { popupMessageVi: e.target.value })
                        }
                      />
                    </label>
                    <label className={styles.wishField}>
                      Tiêu đề Popup (English)
                      <input
                        maxLength={240}
                        value={override?.popupTitleEn ?? holiday.popupTitleEn(greetingYear)}
                        onChange={(e) =>
                          updateHolidaySchedule(holiday.id, { popupTitleEn: e.target.value })
                        }
                      />
                    </label>
                    <label className={styles.wishField}>
                      Lời chúc Popup (English)
                      <textarea
                        rows={2}
                        maxLength={1200}
                        value={override?.popupMessageEn ?? holiday.popupMessageEn(greetingYear)}
                        onChange={(e) =>
                          updateHolidaySchedule(holiday.id, { popupMessageEn: e.target.value })
                        }
                      />
                    </label>
                  </div>
                )}

                <div className={styles.cardActions}>
                  <div className={styles.switchesPair}>
                    <label className={styles.enableSwitch}>
                      <input
                        type="checkbox"
                        disabled={saving}
                        checked={autoEnabled}
                        onChange={(e) => updateHolidaySchedule(holiday.id, { enabled: e.target.checked }, true)}
                        style={{ width: '17px', height: '17px', accentColor: 'var(--a-blue)' }}
                      />
                      <span>Bật theo lịch</span>
                    </label>

                    <label className={styles.enableSwitch}>
                      <input
                        type="checkbox"
                        disabled={saving}
                        checked={popupEnabled}
                        onChange={(e) =>
                          updateHolidaySchedule(holiday.id, { popupEnabled: e.target.checked }, true)
                        }
                        style={{ width: '17px', height: '17px', accentColor: 'var(--a-blue)' }}
                      />
                      <span>Popup chúc lễ</span>
                    </label>
                  </div>

                  <div className={styles.actionGroup}>
                    <button
                      type="button"
                      className={styles.btn}
                      onClick={() => setEditingWishId(isEditingWish ? null : holiday.id)}
                    >
                      {isEditingWish ? 'Đóng sửa lời chúc' : 'Sửa lời chúc'}
                    </button>

                    <button
                      type="button"
                      className={styles.btn}
                      onClick={() => setPopupPreviewId(holiday.id)}
                    >
                      Xem Popup
                    </button>

                    <button
                      type="button"
                      className={styles.btn}
                      onClick={() => setPreviewId(previewId === holiday.id ? null : holiday.id)}
                    >
                      {previewId === holiday.id ? 'Đóng cảnh 3D' : 'Xem cảnh 3D'}
                    </button>

                    {isPinned ? (
                      <button
                        type="button"
                        disabled={saving}
                        className={`${styles.btn} ${styles.btnPinned}`}
                        onClick={() =>
                          setModeImmediate('auto', `Đã bỏ ghim ${holiday.nameVi}, quay lại tự động theo lịch.`)
                        }
                      >
                        Bỏ ghim (về tự động)
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={saving}
                        className={`${styles.btn} ${styles.btnPrimary}`}
                        onClick={() =>
                          setModeImmediate(
                            holiday.id,
                            `Đã bật ngay giao diện ${holiday.nameVi} trên toàn trang công khai!`
                          )
                        }
                      >
                        Bật ngay
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
