'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { Profile } from '@/lib/types';
import { AdminTopbarActions } from './admin-topbar-actions';
import styles from './profile-sections.module.css';

type Props<T extends Partial<Profile>> = {
  title: string;
  subtitle: string;
  changes: T;
  preparePatch?: (changes: T, snapshot: T) => Partial<Profile>;
  onReset: (snapshot: T) => void;
  children: ReactNode;
};

export function ProfileSectionForm<T extends Partial<Profile>>({ title, subtitle, changes, preparePatch, onReset, children }: Props<T>) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState(changes);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const body = JSON.stringify(changes);
  const dirty = body !== JSON.stringify(snapshot);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || pending) return;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: preparePatch ? JSON.stringify(preparePatch(changes, snapshot)) : body,
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const fieldErrors = Object.values((data.fields ?? {}) as Record<string, string[]>).flat();
        throw new Error(fieldErrors[0] || data.error || 'Không thể lưu. Vui lòng thử lại.');
      }
      setSnapshot(changes);
      setSaved(true);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không thể kết nối đến máy chủ.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form id="admin-profile-section-form" onSubmit={save} className="admin-page">
      <AdminTopbarActions>
        {dirty && <span className="hh-topbar-status is-dirty">● Chưa lưu</span>}
        {!dirty && saved && <span className="hh-topbar-status is-saved">✓ Đã lưu</span>}
        {dirty && (
          <button
            type="button"
            className="hh-topbar-btn hh-topbar-btn-ghost"
            disabled={pending}
            onClick={() => { setError(''); setSaved(false); onReset(snapshot); }}
          >
            Hoàn tác
          </button>
        )}
        <button
          type="submit"
          form="admin-profile-section-form"
          disabled={!dirty || pending}
          className="hh-topbar-btn hh-topbar-btn-save"
        >
          {pending ? 'Đang lưu…' : 'Lưu thay đổi'}
        </button>
      </AdminTopbarActions>

      <div className="admin-header">
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {!dirty && saved && <p className={styles.success} role="status">Đã cập nhật portfolio.</p>}
      <fieldset className={styles.fields} disabled={pending}>{children}</fieldset>
    </form>
  );
}

interface RowActionsProps {
  name: string;
  index: number;
  count: number;
  onMove: (offset: number) => void;
  onRemove: () => void;
}

export function RowActions({ name, index, count, onMove, onRemove }: RowActionsProps) {
  return (
    <div className={styles.rowActions}>
      <button aria-label={`Đưa ${name} lên`} type="button" title="Đưa lên" disabled={index === 0} onClick={() => onMove(-1)}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 15 6-6 6 6" /></svg>
      </button>
      <button aria-label={`Đưa ${name} xuống`} type="button" title="Đưa xuống" disabled={index === count - 1} onClick={() => onMove(1)}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <button aria-label={`Xóa ${name}`} type="button" title="Xóa khỏi danh sách" onClick={onRemove}>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3 6h18M9 6V3h6v3M5 6l1 14h12l1-14M10 10v6m4-6v6" />
        </svg>
      </button>
    </div>
  );
}

export function moveItem<T>(items: T[], index: number, offset: number) {
  const next = [...items];
  const [item] = next.splice(index, 1);
  next.splice(index + offset, 0, item);
  return next;
}
