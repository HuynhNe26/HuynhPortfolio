'use client';

import { createContext, useContext, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/language-context';

const FieldErrors = createContext<Record<string, string[]>>({});

export function Field({ label, name, multiline = false, hint, type, ...props }: {
  label: string;
  name: string;
  multiline?: boolean;
  type?: string;
  required?: boolean;
  defaultValue?: string | number;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  autoComplete?: string;
  placeholder?: string;
  hint?: string;
}) {
  const errors = useContext(FieldErrors)[name];
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="field">
      <label htmlFor={name}>
        <span className="hh-lang-text">{label}</span>
        {props.required ? ' *' : ''}
      </label>
      {hint && <p className="field-hint">{hint}</p>}
      {multiline ? (
        <textarea id={name} name={name} rows={6} aria-invalid={Boolean(errors)} aria-describedby={errors ? `${name}-error` : undefined} {...props} />
      ) : isPassword ? (
        <div className="field-password-wrap">
          <input
            id={name}
            name={name}
            type={showPassword ? 'text' : 'password'}
            aria-invalid={Boolean(errors)}
            aria-describedby={errors ? `${name}-error` : undefined}
            {...props}
          />
          <button
            type="button"
            className="field-password-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            {showPassword ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      ) : (
        <input id={name} name={name} type={type} aria-invalid={Boolean(errors)} aria-describedby={errors ? `${name}-error` : undefined} {...props} />
      )}

      {errors && (
        <p id={`${name}-error`} className="field-error">
          {errors.join(' ')}
        </p>
      )}
    </div>
  );
}

export const FormField = Field;

export function ApiForm({ endpoint, method = 'POST', children, submitLabel, redirectTo, transform = 'plain' }: {
  endpoint: string;
  method?: string;
  children: ReactNode;
  submitLabel: string;
  redirectTo?: string;
  transform?: 'plain' | 'project' | 'profile';
}) {
  const router = useRouter();
  const { lang } = useLanguage();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState('');
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [failed, setFailed] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);

  const waitLabel =
    lang === 'vi' ? 'Đang gửi…' : 'Please wait…';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values: Record<string, unknown> = Object.fromEntries(new FormData(form));

    if (transform === 'project') {
      values.year = Number(values.year);
      values.technologies = String(values.technologies).split(',').map((item) => item.trim()).filter(Boolean);
      values.featured = values.featured === 'on';
      values.published = values.published === 'on';
    }

    if (transform === 'profile') {
      values.skills = String(values.skills).split(',').map((item) => item.trim()).filter(Boolean);
    }

    setPending(true);
    setResult('');
    setErrors({});
    setFailed(false);

    try {
      const serialized = JSON.stringify(values);
      let response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: serialized,
      });
      if (endpoint === '/api/contact' && response.status >= 502 && response.status <= 504) {
        await new Promise((r) => setTimeout(r, 700));
        response = await fetch(endpoint, {
          method,
          headers: {
            'Content-Type': 'application/json'
          },
          body: serialized,
        });
      }
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrors(data.fields || {});
        const firstFieldErr =
          data.fields && typeof data.fields === 'object'
            ? Object.values(data.fields as Record<string, string[]>).flat()[0]
            : undefined;
        throw new Error(
          firstFieldErr ||
            (data.error && data.error !== 'Please check the highlighted fields.' ? data.error : '') ||
            (lang === 'vi'
              ? 'Vui lòng kiểm tra lại thông tin đã nhập và thử lại.'
              : 'Please check the highlighted fields and try again.')
        );
      }

      if (redirectTo) {
        router.push(redirectTo);
        router.refresh();
      } else {
        setResult(
          data.message ||
            (lang === 'vi'
              ? 'Đã gửi thành công! Cảm ơn bạn đã liên hệ.'
              : 'Saved successfully.')
        );

        if (endpoint === '/api/contact') {
          form.reset();
        }
        router.refresh();
      }
    } catch (error) {
      setFailed(true);
      setResult(
        error instanceof Error
          ? error.message
          : lang === 'vi'
          ? 'Không thể kết nối máy chủ. Vui lòng thử lại.'
          : 'Unable to connect. Please try again.'
      );
    } finally {
      setPending(false);
      requestAnimationFrame(() => feedback.current?.focus());
    }
  }

  return (
    <form onSubmit={submit} className="editor-form">
      <FieldErrors.Provider value={errors}>
        <fieldset disabled={pending}>
          {children}
        </fieldset>
      </FieldErrors.Provider>
      <div ref={feedback} tabIndex={-1} role="status" aria-live="polite" className={result ? `form-feedback ${failed ? 'form-error' : 'form-success'}` : ''}>
        {result}
        {Object.keys(errors).length > 0 && (
          <ul>
            {Object.entries(errors).map(([field, messages]) => (
              <li key={field}>
                <a href={`#${field}`}>
                  {field}: {messages.join(' ')}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button className="button button-dark form-submit-btn" disabled={pending} type="submit">
        <span className="hh-lang-text">{pending ? waitLabel : submitLabel}</span>
        <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}

export function MutationButton({ endpoint, method, label, body, confirmMessage, confirm, redirectTo }: {
  endpoint: string;
  method: string;
  label: string;
  body?: object;
  confirmMessage?: string;
  confirm?: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const { lang } = useLanguage();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const waitLabel =
    lang === 'vi' ? 'Đang xử lý…' : 'Please wait…';

  async function run() {
    const confirmation = confirm || confirmMessage;
    if (confirmation && !window.confirm(confirmation)) {
      return;
    }

    setPending(true);
    setError('');

    try {
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body || {}),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'The action failed.');
      }

      if (redirectTo) {
        router.push(redirectTo);
      }

      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button type="button" className="button button-outline" onClick={run} disabled={pending}>
        <span className="hh-lang-text">{pending ? waitLabel : label}</span>
      </button>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>)}
    </div>
  );
}
