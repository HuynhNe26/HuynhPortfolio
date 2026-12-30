import { redirect } from 'next/navigation';
import { ApiError, api } from '@/lib/api';
import { VisitsAnalytics, type VisitAnalyticsData } from '@/components/admin/visits-analytics';

export const dynamic = 'force-dynamic';

function shiftDateString(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function buildEmptyFallback(): VisitAnalyticsData {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const currentMonth = today.slice(0, 7);
  const [y, m] = currentMonth.split('-').map(Number);
  const prevDt = new Date(Date.UTC(y, m - 2, 1));
  const previousMonth = `${prevDt.getUTCFullYear()}-${String(prevDt.getUTCMonth() + 1).padStart(2, '0')}`;
  return {
    today,
    currentMonth,
    previousMonth,
    retention: { detailDays: 30, monthlySummaryMonths: 2 },
    summary: {
      todayVisits: 0,
      last30DaysVisits: 0,
      currentMonthVisits: 0,
      previousMonthVisits: 0,
      twoMonthsTotalVisits: 0,
    },
    monthlyDailyStats: [],
    recent30Days: Array.from({ length: 30 }, (_, idx) => ({
      date: shiftDateString(today, -idx),
      totalVisits: 0,
      visits: [],
    })),
  };
}

export default async function AdminVisitsPage() {
  let data: VisitAnalyticsData;
  try {
    data = await api<VisitAnalyticsData>('/admin/visits', true);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
    data = buildEmptyFallback();
  }
  return <VisitsAnalytics data={data} />;
}
