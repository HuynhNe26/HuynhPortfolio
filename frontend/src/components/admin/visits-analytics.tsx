'use client';

import { useMemo, useState } from 'react';
import styles from './visits-analytics.module.css';

export interface VisitTimestampEntry {
  visitedAt: string;
  time: string;
  path: string;
}

export interface VisitDayDetail {
  date: string;
  totalVisits: number;
  visits: VisitTimestampEntry[];
}

export interface MonthlyDailyStat {
  date: string;
  month: string;
  totalVisits: number;
}

export interface VisitAnalyticsData {
  today: string;
  currentMonth: string;
  previousMonth: string;
  retention: {
    detailDays: number;
    monthlySummaryMonths: number;
  };
  summary: {
    todayVisits: number;
    last30DaysVisits: number;
    currentMonthVisits: number;
    previousMonthVisits: number;
    twoMonthsTotalVisits: number;
  };
  monthlyDailyStats: MonthlyDailyStat[];
  recent30Days: VisitDayDetail[];
}

const WEEKDAYS_VI = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

function formatDateVi(ymd: string): string {
  const [y, m, d] = ymd.split('-');
  return `${d}/${m}/${y}`;
}

function formatMonthVi(ym: string): string {
  const [y, m] = ym.split('-');
  return `Tháng ${Number(m)}/${y}`;
}

function getWeekdayLabel(ymd: string, today: string): string {
  if (ymd === today) return 'Hôm nay';
  const [ty, tm, td] = today.split('-').map(Number);
  const yesterdayDt = new Date(Date.UTC(ty, tm - 1, td - 1));
  const yesterday = `${yesterdayDt.getUTCFullYear()}-${String(yesterdayDt.getUTCMonth() + 1).padStart(2, '0')}-${String(yesterdayDt.getUTCDate()).padStart(2, '0')}`;
  if (ymd === yesterday) return 'Hôm qua';
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return WEEKDAYS_VI[dt.getUTCDay()] || '';
}

function getDaysInMonth(ym: string): string[] {
  const [y, m] = ym.split('-').map(Number);
  const daysCount = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: daysCount }, (_, i) => {
    const day = String(i + 1).padStart(2, '0');
    return `${y}-${String(m).padStart(2, '0')}-${day}`;
  });
}

function formatPathLabel(path: string): string {
  if (!path || path === '/') return '/ (Trang chủ)';
  if (path === '/about') return '/about (Về tôi)';
  if (path === '/projects') return '/projects (Dự án)';
  if (path === '/contact') return '/contact (Liên hệ)';
  return path;
}

export function VisitsAnalytics({ data }: { data: VisitAnalyticsData }) {
  const [selectedMonth, setSelectedMonth] = useState<string>(data.currentMonth);
  const [onlyWithVisits, setOnlyWithVisits] = useState(false);

  const firstActiveDate = useMemo(
    () => data.recent30Days.find((d) => d.totalVisits > 0)?.date ?? data.today,
    [data.recent30Days, data.today]
  );
  const [selectedDate, setSelectedDate] = useState<string>(firstActiveDate);

  const dailyStatMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of data.monthlyDailyStats) {
      map.set(row.date, row.totalVisits);
    }
    return map;
  }, [data.monthlyDailyStats]);

  const recent30Map = useMemo(() => {
    const map = new Map<string, VisitDayDetail>();
    for (const day of data.recent30Days) {
      map.set(day.date, day);
    }
    return map;
  }, [data.recent30Days]);

  const monthDays = useMemo(() => {
    const dates = getDaysInMonth(selectedMonth);
    return dates.map((date) => ({
      date,
      dayNum: Number(date.slice(8, 10)),
      totalVisits: dailyStatMap.get(date) ?? 0,
    }));
  }, [selectedMonth, dailyStatMap]);

  const maxMonthVisits = useMemo(
    () => Math.max(1, ...monthDays.map((d) => d.totalVisits)),
    [monthDays]
  );

  const filtered30Days = useMemo(
    () => (onlyWithVisits ? data.recent30Days.filter((d) => d.totalVisits > 0) : data.recent30Days),
    [data.recent30Days, onlyWithVisits]
  );

  const selectedDayDetail = recent30Map.get(selectedDate);
  const selectedDaySummaryCount = dailyStatMap.get(selectedDate) ?? selectedDayDetail?.totalVisits ?? 0;
  const isBeyond30Days = !selectedDayDetail;

  return (
    <div className={styles.wrap}>
      <div className="hh-dash-head">
        <div>
          <h1>Thống kê Lượt xem Trang web</h1>
          <p>Theo dõi tổng lượt xem từng ngày theo tháng và chi tiết mốc thời gian truy cập của khách.</p>
          <div className={styles.policyRow}>
            <span className={styles.policyBadge}>
              Chi tiết mốc giờ: lưu {data.retention.detailDays} ngày gần nhất (tự động xóa ngày 31)
            </span>
            <span className={`${styles.policyBadge} ${styles.policyBadgeViolet}`}>
              Tổng lượt xem từng ngày: lưu tối đa {data.retention.monthlySummaryMonths} tháng
            </span>
          </div>
        </div>
      </div>

      <div className={styles.statGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Lượt xem hôm nay</span>
          <strong className={styles.statValue}>{data.summary.todayVisits}</strong>
          <span className={styles.statSub}>{formatDateVi(data.today)}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>30 ngày gần nhất</span>
          <strong className={styles.statValue}>{data.summary.last30DaysVisits}</strong>
          <span className={styles.statSub}>Lưu đầy đủ mốc giờ truy cập</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{formatMonthVi(data.currentMonth)}</span>
          <strong className={styles.statValue}>{data.summary.currentMonthVisits}</strong>
          <span className={styles.statSub}>Tháng hiện tại</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>{formatMonthVi(data.previousMonth)}</span>
          <strong className={styles.statValue}>{data.summary.previousMonthVisits}</strong>
          <span className={styles.statSub}>Tháng trước (tối đa 2 tháng)</span>
        </div>
      </div>

      {/* SECTION 1: MONTHLY DAILY TOTALS (MAX 2 MONTHS) */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Tổng lượt xem từng ngày trong tháng</h2>
            <p className={styles.cardDesc}>
              Bấm vào cột bất kỳ để xem chi tiết mốc thời gian truy cập của ngày đó (trong phạm vi 30 ngày gần nhất).
            </p>
          </div>
          <div className={styles.monthTabs} role="tablist" aria-label="Chọn tháng thống kê">
            <button
              type="button"
              role="tab"
              aria-selected={selectedMonth === data.currentMonth}
              className={`${styles.monthTab} ${selectedMonth === data.currentMonth ? styles.monthTabActive : ''}`}
              onClick={() => setSelectedMonth(data.currentMonth)}
            >
              <span>{formatMonthVi(data.currentMonth)}</span>
              <span className={styles.monthTabCount}>{data.summary.currentMonthVisits}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={selectedMonth === data.previousMonth}
              className={`${styles.monthTab} ${selectedMonth === data.previousMonth ? styles.monthTabActive : ''}`}
              onClick={() => setSelectedMonth(data.previousMonth)}
            >
              <span>{formatMonthVi(data.previousMonth)}</span>
              <span className={styles.monthTabCount}>{data.summary.previousMonthVisits}</span>
            </button>
          </div>
        </div>

        <div className={styles.chartScroll}>
          <div className={styles.chartGrid}>
            {monthDays.map((item) => {
              const heightPct = item.totalVisits > 0
                ? Math.max(10, Math.round((item.totalVisits / maxMonthVisits) * 100))
                : 3;
              const isSelected = item.date === selectedDate;
              const isToday = item.date === data.today;
              return (
                <button
                  key={item.date}
                  type="button"
                  className={`${styles.barCol} ${isSelected ? styles.barColSelected : ''} ${isToday ? styles.barColToday : ''}`}
                  onClick={() => setSelectedDate(item.date)}
                  title={`${formatDateVi(item.date)}: ${item.totalVisits} lượt xem`}
                >
                  <span className={styles.barCount}>{item.totalVisits > 0 ? item.totalVisits : ''}</span>
                  <span className={styles.barTrack}>
                    <span
                      className={`${styles.barFill} ${item.totalVisits > 0 ? styles.barFillHasData : ''}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </span>
                  <span className={styles.barDay}>{item.dayNum}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 2: 30 RECENT DAYS + EXACT VISIT TIMESTAMPS */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Chi tiết 30 ngày gần nhất &amp; mốc thời gian vào xem</h2>
            <p className={styles.cardDesc}>
              Mỗi lượt truy cập mới được ghi nhận kèm giờ chính xác (giờ Việt Nam) và trang đích; dữ liệu từ ngày thứ 31 trở về trước tự động xóa mỗi ngày.
            </p>
          </div>
          <div className={styles.filterRow}>
            <button
              type="button"
              className={`${styles.filterBtn} ${!onlyWithVisits ? styles.filterBtnActive : ''}`}
              onClick={() => setOnlyWithVisits(false)}
            >
              Tất cả 30 ngày
            </button>
            <button
              type="button"
              className={`${styles.filterBtn} ${onlyWithVisits ? styles.filterBtnActive : ''}`}
              onClick={() => setOnlyWithVisits(true)}
            >
              Chỉ ngày có lượt xem
            </button>
          </div>
        </div>

        <div className={styles.detailLayout}>
          <div className={styles.daysPanel}>
            <div className={styles.daysList}>
              {filtered30Days.length === 0 ? (
                <div className={styles.emptyState}>Chưa có ngày nào ghi nhận lượt xem trong 30 ngày gần nhất.</div>
              ) : (
                filtered30Days.map((day) => {
                  const isActive = day.date === selectedDate;
                  return (
                    <button
                      key={day.date}
                      type="button"
                      className={`${styles.dayRow} ${isActive ? styles.dayRowActive : ''}`}
                      onClick={() => setSelectedDate(day.date)}
                    >
                      <span className={styles.dayMeta}>
                        <span className={styles.dayDate}>{formatDateVi(day.date)}</span>
                        <span className={styles.dayWeekday}>{getWeekdayLabel(day.date, data.today)}</span>
                      </span>
                      <span className={`${styles.dayPill} ${day.totalVisits > 0 ? styles.dayPillHasVisits : ''}`}>
                        {day.totalVisits} lượt
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className={styles.timelinePanel}>
            <div className={styles.timelineHead}>
              <div>
                <h3 className={styles.timelineTitle}>
                  Mốc thời gian truy cập — {formatDateVi(selectedDate)}
                </h3>
              </div>
              <div className={styles.timelineMeta}>
                <span>Giờ VN (UTC+7)</span>
                <span className={styles.timelineCountBadge}>{selectedDaySummaryCount} lượt xem</span>
              </div>
            </div>

            {isBeyond30Days ? (
              <div className={styles.emptyState}>
                Ngày <strong>{formatDateVi(selectedDate)}</strong> nằm ngoài phạm vi 30 ngày gần nhất nên các mốc giờ chi tiết đã được hệ thống tự động dọn dẹp. Tổng lượt xem của ngày này vẫn được lưu trong thống kê tháng (<strong>{selectedDaySummaryCount} lượt</strong>).
              </div>
            ) : selectedDayDetail.visits.length === 0 ? (
              <div className={styles.emptyState}>
                {selectedDaySummaryCount > 0
                  ? `Ngày ${formatDateVi(selectedDate)} ghi nhận tổng ${selectedDaySummaryCount} lượt xem.`
                  : `Không có lượt truy cập nào được ghi nhận trong ngày ${formatDateVi(selectedDate)}.`}
              </div>
            ) : (
              <ul className={styles.timelineList}>
                {selectedDayDetail.visits.map((entry, idx) => (
                  <li key={`${entry.visitedAt}-${idx}`} className={styles.timelineItem}>
                    <span className={styles.timelineIdx}>#{selectedDayDetail.visits.length - idx}</span>
                    <span className={styles.timelineTime}>{entry.time}</span>
                    <span className={styles.timelinePath} title={entry.path}>
                      {formatPathLabel(entry.path)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
