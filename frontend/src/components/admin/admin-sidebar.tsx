'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { MutationButton } from '@/components/forms';

type IconName =
  | 'dashboard' | 'pages' | 'projects' | 'education' | 'certificates'
  | 'skills' | 'messages' | 'mail' | 'media' | 'popup' | 'seasonal' | 'security' | 'settings' | 'external' | 'views';

const ICON_PATHS: Record<IconName, string> = {
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  pages: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
  projects: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  education: 'M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 3 9 3 12 0v-5',
  certificates: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.2 13.9 7 22l5-3 5 3-1.2-8.1',
  skills: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
  messages: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  mail: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6',
  media: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
  popup: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5l-4 4v-4H5a2 2 0 0 1-2-2V5zM10 8l5 3-5 3V8z',
  seasonal: 'M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07',
  security: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8-.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  external: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3',
  views: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
};

export function AdminIcon({ name, size = 17 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}

interface NavGroup {
  title: string;
  items: { href: string; label: string; icon: IconName }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Tổng quan',
    items: [
      { href: '/admin', label: 'Bảng điều khiển', icon: 'dashboard' },
      { href: '/admin/visits', label: 'Lượt xem & Thống kê', icon: 'views' },
    ],
  },
  {
    title: 'Nội dung Portfolio',
    items: [
      { href: '/admin/projects', label: 'Dự án (VI / EN)', icon: 'projects' },
      { href: '/admin/profile', label: 'Hồ sơ & Giới thiệu', icon: 'pages' },
      { href: '/admin/skills', label: 'Kỹ năng & Icon', icon: 'skills' },
      { href: '/admin/education', label: 'Học vấn', icon: 'education' },
      { href: '/admin/certificates', label: 'Chứng chỉ', icon: 'certificates' },
      { href: '/admin/media', label: 'Thư viện Hình ảnh', icon: 'media' },
    ],
  },
  {
    title: 'Tương tác & Hiển thị',
    items: [
      { href: '/admin/messages', label: 'Hộp thư Liên hệ', icon: 'messages' },
      { href: '/admin/auto-reply', label: 'Email tự động', icon: 'mail' },
      { href: '/admin/popup', label: 'Quản lý Popup', icon: 'popup' },
      { href: '/admin/seasonal', label: 'Giao diện Lễ hội', icon: 'seasonal' },
    ],
  },
  {
    title: 'Hệ thống',
    items: [
      { href: '/admin/security', label: 'Đăng nhập & Bảo mật', icon: 'security' },
      { href: '/admin/settings', label: 'Cài đặt & SEO', icon: 'settings' },
    ],
  },
];

export function AdminSidebar({ unread = 0 }: { unread?: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const activePath = pendingHref ?? pathname;
  const isActive = (href: string) =>
    href === '/admin' ? activePath === '/admin' : activePath.startsWith(href);

  return (
    <>
      <button
        type="button"
        className="hh-admin-burger"
        aria-label="Mở menu quản trị"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span /><span /><span />
      </button>

      <aside className={`hh-admin-sidebar ${open ? 'is-open' : ''}`}>
        <Link href="/admin" className="hh-admin-logo" aria-label="Tổng quan quản trị">
          <span className="hh-admin-logo-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none">
              <path d="M6 7V25M6 16H16M16 7V25M16 16H26M26 7V25" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="hh-admin-logo-text">
            <strong>Huynh Studio</strong>
            <small>CMS Quản trị · VI / EN</small>
          </span>
        </Link>

        <nav className="hh-admin-nav" aria-label="Quản trị">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="hh-admin-nav-group">
              <p className="hh-admin-nav-group-title">{group.title}</p>
              <div className="hh-admin-nav-group-list">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`hh-admin-nav-link ${isActive(item.href) ? 'active' : ''}`}
                    onClick={() => {
                      if (item.href !== pathname) {
                        setPendingHref(item.href);
                      }
                      setOpen(false);
                    }}
                  >
                    <AdminIcon name={item.icon} />
                    <span>{item.label}</span>
                    {item.icon === 'messages' && unread > 0 && (
                      <em className="hh-admin-nav-badge">{unread}</em>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="hh-admin-sidebar-foot">
          <Link href="/" target="_blank" rel="noreferrer" className="hh-admin-nav-link hh-admin-nav-external">
            <AdminIcon name="external" />
            <span>Mở trang Portfolio</span>
          </Link>
          <div className="hh-admin-signout">
            <MutationButton endpoint="/api/auth/logout" method="POST" label="Đăng xuất" redirectTo="/admin/login" />
          </div>
        </div>
      </aside>

      {open && <div className="hh-admin-scrim" onClick={() => setOpen(false)} aria-hidden="true" />}
    </>
  );
}
