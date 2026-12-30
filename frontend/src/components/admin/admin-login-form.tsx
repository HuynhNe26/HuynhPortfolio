'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import styles from './admin-login-form.module.css';

interface LockoutStatusPayload {
  locked?: boolean;
  retryAfterSeconds?: number;
  lockedUntil?: string | null;
  lockLevel?: number;
  failedAttempts?: number;
  remainingAttempts?: number;
  maxAttemptsBeforeLock?: number;
  nextLockSeconds?: number;
}

const LADDER_LABELS = ['30 giây', '1 phút', '2 phút', '5 phút'];

function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [checkingLock, setCheckingLock] = useState(true);
  const [error, setError] = useState('');

  // Server-authoritative lockout state (ZERO localStorage / sessionStorage reliance)
  const [lockedSecondsLeft, setLockedSecondsLeft] = useState(0);
  const [lockLevel, setLockLevel] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const unlockAtPerfRef = useRef<number>(0);

  const applyServerLockState = useCallback((payload: LockoutStatusPayload) => {
    const retry = Math.max(0, Number(payload.retryAfterSeconds) || 0);
    const level = Math.max(0, Number(payload.lockLevel) || 0);
    const failed = Math.max(0, Number(payload.failedAttempts) || 0);

    setLockLevel(level);
    setFailedAttempts(failed);

    if (payload.locked && retry > 0) {
      unlockAtPerfRef.current = performance.now() + retry * 1000;
      setLockedSecondsLeft(retry);
    } else {
      unlockAtPerfRef.current = 0;
      setLockedSecondsLeft(0);
    }
  }, []);

  const syncLockoutFromDatabase = useCallback(
    async (emailHint?: string) => {
      try {
        const qs = emailHint?.trim() ? `?email=${encodeURIComponent(emailHint.trim())}` : '';
        const res = await fetch(`/api/auth/login-status${qs}`, {
          method: 'GET',
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = (await res.json()) as LockoutStatusPayload;
        applyServerLockState(data);
      } catch {
        // Keep current state on transient network hiccup; server still enforces on POST
      } finally {
        setCheckingLock(false);
      }
    },
    [applyServerLockState]
  );

  // Sync directly from PostgreSQL on mount AND whenever returning from another tab/page
  useEffect(() => {
    void syncLockoutFromDatabase();

    const onReturn = () => {
      if (document.visibilityState === 'visible') {
        void syncLockoutFromDatabase(email);
      }
    };
    window.addEventListener('focus', onReturn);
    document.addEventListener('visibilitychange', onReturn);
    return () => {
      window.removeEventListener('focus', onReturn);
      document.removeEventListener('visibilitychange', onReturn);
    };
  }, [syncLockoutFromDatabase, email]);

  // Smooth 250ms tick against monotonic clock; re-verifies with backend DB at 0
  useEffect(() => {
    if (lockedSecondsLeft <= 0 || unlockAtPerfRef.current <= 0) return;

    const timer = window.setInterval(() => {
      const remainingMs = unlockAtPerfRef.current - performance.now();
      if (remainingMs <= 0) {
        window.clearInterval(timer);
        unlockAtPerfRef.current = 0;
        setLockedSecondsLeft(0);
        setError('');
        void syncLockoutFromDatabase(email);
        return;
      }
      setLockedSecondsLeft(Math.ceil(remainingMs / 1000));
    }, 250);

    return () => window.clearInterval(timer);
  }, [lockedSecondsLeft, syncLockoutFromDatabase, email]);

  const isLocked = lockedSecondsLeft > 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || isLocked) return;

    setPending(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as LockoutStatusPayload & {
        error?: string;
        fields?: Record<string, string[]>;
      };

      if (!res.ok) {
        applyServerLockState(data);
        const firstFieldErr = data.fields ? Object.values(data.fields).flat()[0] : undefined;
        setError(firstFieldErr || data.error || 'Email hoặc mật khẩu không chính xác.');
        return;
      }

      router.push('/admin');
    } catch {
      setError('Không thể kết nối máy chủ. Vui lòng thử lại.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {isLocked && (
        <div className={styles.lockBanner} role="alert" aria-live="polite">
          <div className={styles.lockHeader}>
            <span className={styles.lockTitle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span>Tạm khóa đăng nhập (Cấp {Math.min(4, Math.max(1, lockLevel))}/4)</span>
            </span>
            <span className={styles.countdownPill}>{formatCountdown(lockedSecondsLeft)}</span>
          </div>
          <p className={styles.lockDesc}>
            Bạn đã nhập sai tài khoản hoặc mật khẩu {failedAttempts} lần. Vui lòng chờ hết thời gian đếm ngược mới có thể đăng nhập lại.
          </p>
          <div className={styles.lockLadder} aria-label="Mức thời gian khóa tăng dần">
            {LADDER_LABELS.map((label, idx) => (
              <span
                key={label}
                className={`${styles.ladderStep} ${lockLevel === idx + 1 ? styles.ladderStepActive : ''}`}
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      )}

      {!isLocked && error && (
        <p className={styles.errorBox} role="alert">
          {error}
        </p>
      )}

      <div className={styles.field}>
        <label htmlFor="admin-login-email">Email</label>
        <input
          id="admin-login-email"
          name="email"
          type="email"
          placeholder="Nhập email quản trị"
          autoComplete="username"
          required
          maxLength={254}
          disabled={pending || isLocked}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => {
            if (email.trim()) void syncLockoutFromDatabase(email);
          }}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="admin-login-password">Mật khẩu</label>
        <div className={styles.inputWrap}>
          <input
            id="admin-login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Nhập mật khẩu"
            autoComplete="current-password"
            required
            maxLength={256}
            disabled={pending || isLocked}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={styles.passwordInput}
          />
          <button
            type="button"
            className={styles.pwToggle}
            onClick={() => setShowPassword((v) => !v)}
            disabled={isLocked}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            {showPassword ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <label className={styles.rememberRow}>
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          disabled={isLocked}
        />
        <span>Ghi nhớ đăng nhập (30 ngày)</span>
      </label>

      <button
        type="submit"
        className={`${styles.submitBtn} ${isLocked ? styles.submitBtnLocked : ''}`}
        disabled={pending || checkingLock || isLocked}
      >
        {isLocked
          ? `Đã khóa — Thử lại sau ${formatCountdown(lockedSecondsLeft)}`
          : pending
            ? 'Đang xác thực…'
            : checkingLock
              ? 'Đang kiểm tra bảo mật…'
              : 'Đăng nhập'}
      </button>
    </form>
  );
}
