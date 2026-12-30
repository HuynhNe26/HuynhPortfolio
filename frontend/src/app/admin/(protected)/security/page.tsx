import { redirect } from 'next/navigation';
import { ApiError, api } from '@/lib/api';
import { LoginSecurityPanel, type LoginSecurityReport } from '@/components/admin/login-security-panel';

export const dynamic = 'force-dynamic';

export default async function AdminSecurityPage() {
  let report: LoginSecurityReport = {
    logs: [],
    activeLockouts: [],
    summary: {
      totalSuccess: 0,
      totalFailed: 0,
      totalLockedEvents: 0,
      activeLockoutCount: 0,
      lastSuccessAt: null,
      lastSuccessEmail: null,
      lastSuccessIp: null,
      lastSuccessUserAgent: null,
    },
  };

  try {
    const fetched = await api<LoginSecurityReport>('/admin/login-logs', true);
    if (fetched) {
      report = fetched;
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
  }

  return <LoginSecurityPanel report={report} />;
}
