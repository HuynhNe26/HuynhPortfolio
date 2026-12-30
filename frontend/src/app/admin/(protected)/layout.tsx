import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ApiError, getAdminDashboard } from '@/lib/api';
import { getAdminProfile } from '@/lib/admin-profile';
import { isLocalImage } from '@/lib/is-local-image';
import { AdminSidebar } from '@/components/admin/admin-sidebar';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let counts: { unread: number } = { unread: 0 };
  let profile;
  try {
    const [fetchedCounts, fetchedProfile] = await Promise.all([
      getAdminDashboard(),
      getAdminProfile(),
    ]);
    counts = fetchedCounts;
    profile = fetchedProfile;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
    redirect('/admin/login');
  }
  const unread = counts.unread || 0;
  const avatarSrc = profile.avatarUrl || '/avatar.jpg';

  return (
    <div className="hh-admin">
      <AdminSidebar unread={unread} />

      <div className="hh-admin-main">
        <header className="hh-admin-topbar">
          <div className="hh-admin-search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <span>Quản trị song ngữ VI · EN</span>
          </div>

          <div className="hh-admin-topbar-right">
            <div id="hh-admin-topbar-actions" className="hh-admin-topbar-actions" />

            <Link href="/admin/projects/new" className="hh-topbar-new-project">
              + Thêm dự án
            </Link>

            <div className="hh-admin-user">
              <Image
                src={avatarSrc}
                alt={profile.name}
                width={34}
                height={34}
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
