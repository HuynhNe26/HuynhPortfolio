'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import type { Message } from '@/lib/types';
import styles from './admin-workspace.module.css';

type StatusFilter = 'all' | 'unread' | 'read' | 'archived';

const STATUS_LABELS: Record<Message['status'], string> = {
  unread: 'Chưa đọc',
  read: 'Đã đọc',
  archived: 'Lưu trữ',
};

export type Inbox = {
  messages: Message[];
  hasEmailKey: boolean;
  gmailSender: boolean;
  testSender: boolean;
};

const DELIVERY_LABELS: Record<Message['delivery'], string> = {
  saved: 'Chưa gửi email',
  pending: 'Đang gửi email',
  sent: 'Đã gửi qua Resend',
  failed: 'Gửi email thất bại',
};

export function MessagesManager({ inbox }: { inbox: Inbox | null }) {
  const router = useRouter();
  const messages = inbox?.messages ?? [];
  const [refreshing, startRefresh] = useTransition();
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (busyId || refreshing) return;
    const refreshVisible = () => {
      if (document.visibilityState === 'visible') startRefresh(() => router.refresh());
    };
    const timer = window.setInterval(refreshVisible, 30_000);
    document.addEventListener('visibilitychange', refreshVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshVisible);
    };
  }, [busyId, refreshing, router]);

  const unreadCount = messages.filter((m) => m.status === 'unread').length;
  const readCount = messages.filter((m) => m.status === 'read').length;
  const archivedCount = messages.filter((m) => m.status === 'archived').length;

  async function updateStatus(msg: Message, status: Message['status']) {
    setBusyId(msg._id);
    setError('');
    try {
      const res = await fetch(`/api/admin/messages/${encodeURIComponent(msg._id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Không thể cập nhật trạng thái tin nhắn.');
      }
      startRefresh(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setBusyId(null);
    }
  }

  async function deleteMessage(msg: Message) {
    if (!window.confirm(`Xóa tin nhắn của "${msg.name}" (${msg.email})?`)) return;
    setBusyId(msg._id);
    setError('');
    try {
      const res = await fetch(`/api/admin/messages/${encodeURIComponent(msg._id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Không thể xóa tin nhắn.');
      }
      startRefresh(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối máy chủ.');
    } finally {
      setBusyId(null);
    }
  }

  const term = search.trim().toLowerCase();
  const filtered = messages.filter((m) => {
    if (filter !== 'all' && m.status !== filter) return false;
    if (!term) return true;
    return (
      m.name.toLowerCase().includes(term) ||
      m.email.toLowerCase().includes(term) ||
      m.message.toLowerCase().includes(term)
    );
  });

  const tabs: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: 'all', label: 'Tất cả', count: messages.length },
    { id: 'unread', label: 'Chưa đọc', count: unreadCount },
    { id: 'read', label: 'Đã đọc', count: readCount },
    { id: 'archived', label: 'Lưu trữ', count: archivedCount },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>LIÊN HỆ TỪ KHÁCH HÀNG &amp; NHÀ TUYỂN DỤNG</p>
          <h1>Hộp thư Liên hệ</h1>
          <p className={styles.subtitle}>
            200 tin gần nhất từ trang chủ và trang Liên hệ. Tự cập nhật sau mỗi 30 giây.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/admin/auto-reply" className="button button-outline">
            Tùy chỉnh Email tự động →
          </Link>
          <button
            type="button"
            className={styles.smallBtn}
            disabled={refreshing || busyId !== null}
            onClick={() => startRefresh(() => router.refresh())}
          >
            {refreshing ? 'Đang cập nhật…' : 'Làm mới'}
          </button>
        </div>
      </div>

      {inbox && (!inbox.hasEmailKey || inbox.gmailSender || inbox.testSender) && (
        <div className={styles.notice} role="status">
          <strong>Thông báo email</strong>
          {!inbox.hasEmailKey && <p>Tin vẫn được lưu tại đây. Máy chủ cần RESEND_API_KEY để tự gửi thông báo.</p>}
          {inbox.gmailSender && <p>Hãy đổi CONTACT_FROM sang địa chỉ thuộc tên miền đã xác minh trên Resend.</p>}
          {inbox.testSender && <p>Địa chỉ gửi thử của Resend chỉ gửi được tới email đăng ký tài khoản Resend.</p>}
        </div>
      )}

      {!inbox ? (
        <p className={styles.alertError} role="alert">Không tải được hộp thư. Hãy thử làm mới.</p>
      ) : (
        <>
          <div className={styles.controlsBar}>
            <div className={`${styles.filterTabs} ${styles.inboxTabs}`} role="group" aria-label="Bộ lọc tin nhắn">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={styles.filterTab}
                  aria-pressed={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                  <span className={styles.filterCount}>{tab.count}</span>
                </button>
              ))}
            </div>

            <input
              type="search"
              className={styles.searchInput}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên, email hoặc nội dung…"
              aria-label="Tìm tin nhắn"
            />
          </div>

          {error && <p className={styles.alertError} role="alert">{error}</p>}

          {filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>Chưa có tin nhắn nào trong mục này</h3>
              <p>Các yêu cầu hợp tác hoặc liên hệ tuyển dụng gửi từ biểu mẫu website sẽ xuất hiện tại đây.</p>
            </div>
          ) : (
            <div className={styles.messageList}>
              {filtered.map((msg) => {
                const isBusy = busyId !== null || refreshing;
                return (
                  <article
                    key={msg._id}
                    className={`${styles.messageCard} ${msg.status === 'unread' ? styles.messageUnread : ''}`}
                  >
                    <div className={styles.messageHead}>
                      <div className={styles.messageSender}>
                        <h3>{msg.name}</h3>
                        <a href={`mailto:${msg.email}`}>{msg.email}</a>
                      </div>
                      <div className={styles.badgeRow}>
                        <span
                          className={`${styles.pill} ${
                            msg.status === 'unread'
                              ? styles.pillBlue
                              : msg.status === 'read'
                              ? styles.pillGreen
                              : ''
                          }`}
                        >
                          {STATUS_LABELS[msg.status]}
                        </span>
                        <span className={`${styles.pill} ${msg.delivery === 'sent' ? styles.pillGreen : styles.pillAmber}`}>
                          {DELIVERY_LABELS[msg.delivery] ?? 'Chưa rõ trạng thái email'}
                        </span>
                        <span className={styles.pill}>
                          {new Date(msg.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
                        </span>
                      </div>
                    </div>

                    <p className={styles.messageBody}>{msg.message}</p>

                    <div className={styles.messageActions}>
                      <a
                        href={`mailto:${msg.email}?subject=${encodeURIComponent('Phản hồi từ Nguyễn Hoàng Huynh — Portfolio')}`}
                        className={`${styles.smallBtn} ${styles.primarySmallBtn}`}
                      >
                        Trả lời qua Email ↗
                      </a>
                      {msg.status !== 'read' && (
                        <button
                          type="button"
                          className={styles.smallBtn}
                          disabled={isBusy}
                          onClick={() => void updateStatus(msg, 'read')}
                        >
                          Đánh dấu đã đọc
                        </button>
                      )}
                      {msg.status !== 'unread' && (
                        <button
                          type="button"
                          className={styles.smallBtn}
                          disabled={isBusy}
                          onClick={() => void updateStatus(msg, 'unread')}
                        >
                          Đánh dấu chưa đọc
                        </button>
                      )}
                      {msg.status !== 'archived' && (
                        <button
                          type="button"
                          className={styles.smallBtn}
                          disabled={isBusy}
                          onClick={() => void updateStatus(msg, 'archived')}
                        >
                          Lưu trữ
                        </button>
                      )}

                      <button
                        type="button"
                        className={`${styles.smallBtn} ${styles.dangerSmallBtn}`}
                        disabled={isBusy}
                        onClick={() => void deleteMessage(msg)}
                      >
                        Xóa
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
