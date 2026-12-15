import Image from 'next/image';
import Link from 'next/link';
import { api, requireAdmin } from '@/lib/api';
import { getAdminProfile } from '@/lib/admin-profile';
import { isLocalImage } from '@/lib/is-local-image';
import { AdminSidebar } from '@/components/admin/admin-sidebar';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  let unread = 0;
  try {
    const counts = await api<{ unread: number }>('/admin/dashboard', true);
    unread = counts.unread || 0;
  } catch {
    // Badge is optional
  }

  const profile = await getAdminProfile();
  const avatarSrc = profile.avatarUrl || '/avatar.jpg';

  return (
    <div className="hh-admin">
      <AdminSidebar unread={unread} />

      <div className="hh-admin-main">
        <header className="hh-admin-topbar">
          <div className="hh-admin-search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <span>Hệ quản trị song ngữ: Tiếng Việt (VI) · English (EN)</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link href="/admin/projects/new" className="hh-dash-btn solid" style={{ height: '36px', padding: '0 13px', fontSize: '12.5px' }}>
              + Thêm dự án
            </Link>
            <div className="hh-admin-user">
              <Image
                src={avatarSrc}
                alt={profile.name}
                width={36}
                height={36}
                unoptimized={!isLocalImage(avatarSrc)}
                className="hh-admin-user-avatar"
              />
              <div className="hh-admin-user-meta">
                <strong>{profile.name}</strong>
                <span>Quản trị viên</span>
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" className="hh-admin-content admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}
