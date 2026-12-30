'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import styles from './login-security.module.css';

export interface LoginLogEntry {
  id: number;
  email: string;
  status: 'success' | 'failed' | 'locked';
  reason: string;
  ipAddress: string;
  userAgent: string;
  failedAttempts: number;
  lockSeconds: number;
  createdAt: string;
}

export interface ActiveLockoutEntry {
  lockKey: string;
  keyType: string;
  label: string;
  failedAttempts: number;
  lockLevel: number;
  lockedUntil: string;
  retryAfterSeconds: number;
  lastFailedAt: string;
}

export interface LoginSecurityReport {
  logs: LoginLogEntry[];
  activeLockouts: ActiveLockoutEntry[];
  summary: {
    totalSuccess: number;
    totalFailed: number;
    totalLockedEvents: number;
    activeLockoutCount: number;
    lastSuccessAt: string | null;
    lastSuccessEmail: string | null;
    lastSuccessIp: string | null;
    lastSuccessUserAgent: string | null;
  };
}

type StatusFilter = 'all' | 'success' | 'failed' | 'locked';

function formatVnDateTime(iso: string | null): string {
  if (!iso) return 'Chưa có dữ liệu';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(d);
}

function summarizeDevice(ua: string): string {
  if (!ua || ua === 'Unknown') return 'Không rõ thiết bị';
  const browser = /Edg\//i.test(ua)
    ? 'Edge'
    : /Chrome\//i.test(ua) && !/Chromium/i.test(ua)
      ? 'Chrome'
      : /Firefox\//i.test(ua)
        ? 'Firefox'
        : /Safari\//i.test(ua)
          ? 'Safari'
          : /curl|PowerShell|Postman/i.test(ua)
            ? 'API / CLI'
            : 'Trình duyệt khác';
  const os = /Windows/i.test(ua)
    ? 'Windows'
    : /iPhone|iPad|iOS/i.test(ua)
      ? 'iOS'
      : /Android/i.test(ua)
        ? 'Android'
        : /Mac OS X|Macintosh/i.test(ua)
          ? 'macOS'
          : /Linux/i.test(ua)
            ? 'Linux'
            : 'OS khác';
  return `${browser} · ${os}`;
}

function formatDuration(sec: number): string {
  if (sec < 60) return `${sec} giây`;
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return r > 0 ? `${m} phút ${r} giây` : `${m} phút`;
}

export function LoginSecurityPanel({ report }: { report: LoginSecurityReport }) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return report.logs.filter((row) => {
      if (filter !== 'all' && row.status !== filter) return false;
      if (!q) return true;
      return (
        row.email.toLowerCase().includes(q) ||
        row.ipAddress.toLowerCase().includes(q) ||
        row.reason.toLowerCase().includes(q) ||
        summarizeDevice(row.userAgent).toLowerCase().includes(q)
      );
    });
  }, [report.logs, filter, search]);

  async function handleUnlock(lockKey: string) {
    setBusyKey(lockKey);
    setError('');
    setMessage('');
    try {
      const res = await fetch('/api/admin/login-logs/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lockKey }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Không thể mở khóa.');
      }
      setMessage(data.message || 'Đã mở khóa thành công.');
      startRefresh(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setBusyKey(null);
    }
  }

  const tabs: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: 'all', label: 'Tất cả', count: report.logs.length },
    { id: 'success', label: 'Thành công', count: report.logs.filter((l) => l.status === 'success').length },
    { id: 'failed', label: 'Thất bại', count: report.logs.filter((l) => l.status === 'failed').length },
    { id: 'locked', label: 'Bị khóa', count: report.logs.filter((l) => l.status === 'locked').length },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>BẢO MẬT &amp; NHẬT KÝ HỆ THỐNG</p>
          <h1 className={styles.title}>Đăng nhập Hệ thống &amp; Chống Dò Mật khẩu</h1>
          <p className={styles.subtitle}>
            Theo dõi chính xác ngày giờ đăng nhập quản trị, phát hiện các lần nhập sai và quản lý cơ chế tự động khóa tăng dần được ràng buộc trực tiếp trong cơ sở dữ liệu PostgreSQL.
          </p>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className="button button-outline"
            disabled={refreshing}
            onClick={() => startRefresh(() => router.refresh())}
          >
            {refreshing ? 'Đang cập nhật…' : 'Làm mới nhật ký'}
          </button>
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

      {/* KPI SUMMARY */}
      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Đăng nhập thành công gần nhất</span>
          <strong className={styles.kpiValueSmall}>{formatVnDateTime(report.summary.lastSuccessAt)}</strong>
          <span className={styles.kpiSub}>
            {report.summary.lastSuccessEmail
              ? `${report.summary.lastSuccessEmail} · IP ${report.summary.lastSuccessIp}`
              : 'Ghi nhận tự động từ lần đăng nhập tiếp theo'}
          </span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Lượt đăng nhập thành công</span>
          <strong className={styles.kpiValue}>{report.summary.totalSuccess}</strong>
          <span className={styles.kpiSub}>Tổng hợp từ lịch sử hệ thống</span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Lần sai mật khẩu / bị chặn</span>
          <strong className={styles.kpiValue}>
            {report.summary.totalFailed + report.summary.totalLockedEvents}
          </strong>
          <span className={styles.kpiSub}>
            {report.summary.totalFailed} lần sai · {report.summary.totalLockedEvents} lần bị khóa
          </span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Đang bị khóa trong DB</span>
          <strong className={styles.kpiValue} style={{ color: report.activeLockouts.length > 0 ? '#DC2626' : '#059669' }}>
            {report.activeLockouts.length}
          </strong>
          <span className={styles.kpiSub}>
            {report.activeLockouts.length > 0 ? 'Đang bị chặn đăng nhập trên máy chủ' : 'An toàn — không có phiên bị khóa'}
          </span>
        </div>
      </div>

      {/* PROTECTION POLICY + ACTIVE LOCKOUTS */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Cơ chế Khóa Bảo mật Database (Backend)</h2>
            <p className={styles.cardHint}>
              Ràng buộc đồng thời theo IP + Cookie bảo mật HttpOnly + Email trong PostgreSQL — không thể xóa bằng localStorage/sessionStorage hay đổi trang.
            </p>
          </div>
          {report.activeLockouts.length > 0 && (
            <button
              type="button"
              className="button button-outline"
              disabled={busyKey !== null}
              onClick={() => void handleUnlock('__all__')}
            >
              {busyKey === '__all__' ? 'Đang mở khóa…' : 'Mở khóa tất cả'}
            </button>
          )}
        </div>

        <div className={styles.policyStrip}>
          <strong>Quy tắc tự động:</strong>
          <span className={styles.policyChip}>Sai 5 lần → Khóa 30 giây</span>
          <span>→</span>
          <span className={styles.policyChip}>Sai tiếp → 1 phút</span>
          <span>→</span>
          <span className={styles.policyChip}>Sai tiếp → 2 phút</span>
          <span>→</span>
          <span className={styles.policyChip}>Sai tiếp → 5 phút</span>
        </div>

        {report.activeLockouts.length > 0 && (
          <div className={styles.lockoutList}>
            {report.activeLockouts.map((item) => (
              <div key={item.lockKey} className={styles.lockoutRow}>
                <div className={styles.lockoutInfo}>
                  <strong>
                    {item.label} (Cấp khóa {item.lockLevel}/4 · {item.failedAttempts} lần sai)
                  </strong>
                  <span>
                    Còn khoảng {formatDuration(item.retryAfterSeconds)} · Mở lại lúc{' '}
                    {formatVnDateTime(item.lockedUntil)}
                  </span>
                </div>
                <button
                  type="button"
                  className="button button-outline"
                  disabled={busyKey !== null}
                  onClick={() => void handleUnlock(item.lockKey)}
                >
                  {busyKey === item.lockKey ? 'Đang mở…' : 'Mở khóa ngay'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* LOGIN HISTORY TABLE */}
      <section className={styles.card}>
        <div className={styles.cardHead}>
          <div>
            <h2 className={styles.cardTitle}>Nhật ký Ngày &amp; Giờ Đăng nhập Admin</h2>
            <p className={styles.cardHint}>
              Hiển thị theo giờ Việt Nam (UTC+7), tự động lưu 500 bản ghi gần nhất.
            </p>
          </div>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.tabs} role="tablist" aria-label="Lọc trạng thái đăng nhập">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                className={`${styles.tab} ${filter === tab.id ? styles.tabActive : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                <span>{tab.label}</span>
                <span>({tab.count})</span>
              </button>
            ))}
          </div>

          <input
            type="search"
            className={styles.searchInput}
            placeholder="Tìm theo email, IP, trình duyệt…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Tìm nhật ký đăng nhập"
          />
        </div>

        {filteredLogs.length === 0 ? (
          <div className={styles.emptyState}>
            Chưa có bản ghi đăng nhập nào khớp bộ lọc.
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Ngày &amp; Giờ (UTC+7)</th>
                  <th>Tài khoản (Email)</th>
                  <th>Trạng thái</th>
                  <th>Địa chỉ IP</th>
                  <th>Thiết bị / Trình duyệt</th>
                  <th>Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((row) => (
                  <tr key={row.id}>
                    <td className={styles.timeCell}>{formatVnDateTime(row.createdAt)}</td>
                    <td><strong>{row.email || '—'}</strong></td>
                    <td>
                      {row.status === 'success' ? (
                        <span className={styles.badgeSuccess}>Thành công</span>
                      ) : row.status === 'locked' ? (
                        <span className={styles.badgeLocked}>Bị khóa</span>
                      ) : (
                        <span className={styles.badgeFailed}>Thất bại</span>
                      )}
                    </td>
                    <td className={styles.ipCell}>{row.ipAddress || '—'}</td>
                    <td title={row.userAgent}>{summarizeDevice(row.userAgent)}</td>
                    <td>{row.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
