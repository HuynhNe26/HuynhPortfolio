import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ApiError, api, getAdminDashboard, getAdminProjects } from '@/lib/api';
import { getAdminProfile } from '@/lib/admin-profile';
import { isLocalImage } from '@/lib/is-local-image';
import { getCaseStudyReportUrl, isRealWorldProject } from '@/lib/project-translations';
import type { Message, Project } from '@/lib/types';
import { defaultProjects } from '@/lib/types';
import { AdminIcon } from '@/components/admin/admin-sidebar';

function timeAgo(iso: string) {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Vừa xong';
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} ngày trước`;
  return new Date(iso).toLocaleDateString('vi-VN');
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
}

const AVATAR_TONES = ['#2563EB', '#7C3AED', '#DB2777', '#059669', '#EA580C', '#0891B2'];

export default async function Dashboard() {
  let profile;
  let fetchedProjects: Project[] = [];
  let fetchedCounts = null;
  let fetchedMessages: Message[] = [];
  try {
    [profile, fetchedProjects, fetchedCounts, fetchedMessages] = await Promise.all([
      getAdminProfile(),
      getAdminProjects().catch(() => [] as Project[]),
      getAdminDashboard().catch(() => null),
      api<Message[]>('/admin/messages', true).catch(() => [] as Message[]),
    ]);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
    throw err;
  }

  const projects: Project[] = fetchedProjects.length > 0 ? fetchedProjects : defaultProjects;
  const dashboardCounts = fetchedCounts ?? {
    projects: projects.length,
    messages: fetchedMessages.length,
    unread: 0,
    media: 0,
    visits: 0,
    todayVisits: 0,
  };
  const messages = fetchedMessages;
  const mediaCount = dashboardCounts.media ?? 0;

  const publishedProjects = projects.filter((p) => p.published).length;
  const draftProjects = projects.length - publishedProjects;
  const unreadMessages = messages.filter((m) => m.status === 'unread').length;
  const credentialsTotal = (profile.education?.length || 0) + (profile.certificates?.length || 0);

  const stats = [
    {
      label: 'Dự án (VI / EN)',
      value: projects.length,
      href: '/admin/projects',
      icon: 'projects' as const,
      tone: 'blue',
      extra: draftProjects > 0 ? `${publishedProjects} công khai · ${draftProjects} nháp` : `${publishedProjects} đang công khai`,
    },
    {
      label: 'Lượt xem trang web',
      value: dashboardCounts.visits,
      href: '/admin/visits',
      icon: 'views' as const,
      tone: 'violet',
      extra: dashboardCounts.todayVisits > 0
        ? `+${dashboardCounts.todayVisits} hôm nay`
        : 'Chi tiết 30 ngày · 2 tháng',
    },
    {
      label: 'Học vấn & Chứng chỉ',
      value: credentialsTotal,
      href: '/admin/certificates',
      icon: 'certificates' as const,
      tone: 'amber',
      extra: `${profile.education?.length || 0} học vấn · ${profile.certificates?.length || 0} chứng chỉ`,
    },
    {
      label: 'Tin nhắn liên hệ',
      value: messages.length,
      href: '/admin/messages',
      icon: 'messages' as const,
      tone: 'green',
      extra: unreadMessages ? `${unreadMessages} tin chưa đọc` : 'Đã xem hết',
    },
  ];

  const recent = messages.slice(0, 5);

  return (
    <div className="hh-dash">
      <div className="hh-dash-head">
        <div>
          <h1>Tổng quan Quản trị</h1>
          <p>Quản lý dự án song ngữ (Tiếng Việt &amp; Tiếng Anh), hình ảnh chức năng, kỹ năng và thông tin cá nhân.</p>
        </div>
        <div className="hh-dash-head-actions">
          <Link href="/" target="_blank" rel="noreferrer" className="hh-dash-btn ghost">
            <AdminIcon name="external" size={16} /> Xem trang công khai
          </Link>
          <Link href="/admin/projects/new" className="hh-dash-btn solid">
            + Thêm dự án mới
          </Link>
        </div>
      </div>

      <div className="hh-dash-stats">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`hh-stat-card tone-${s.tone}`}>
            <div className="hh-stat-top">
              <span className="hh-stat-icon"><AdminIcon name={s.icon} size={18} /></span>
              <span className="hh-stat-arrow" aria-hidden="true">→</span>
            </div>
            <strong className="hh-stat-value">{s.value}</strong>
            <span className="hh-stat-label">{s.label}</span>
            {s.extra && <span className="hh-stat-extra">{s.extra}</span>}
          </Link>
        ))}
      </div>

      <div className="hh-dash-grid">
        <section className="hh-dash-card">
          <div className="hh-dash-card-head">
            <h2>Danh sách Dự án ({projects.length})</h2>
            <Link href="/admin/projects" className="hh-dash-link">Quản lý chi tiết →</Link>
          </div>
          <ul className="hh-proj-list">
            {projects.slice(0, 8).map((p) => {
              const isReal = isRealWorldProject(p.slug, p.projectType);
              const hasReport = Boolean(getCaseStudyReportUrl(p.reportUrl));
              const thumb = p.coverUrl || '/projects/ticket-concert-hero.png';
              return (
                <li key={p._id || p.slug}>
                  <Link href={`/admin/projects/${p._id}`} className="hh-proj-row">
                    <span className="hh-proj-thumb">
                      <Image src={thumb} alt="" width={52} height={36} unoptimized={!isLocalImage(thumb)} />
                    </span>
                    <span className="hh-proj-meta">
                      <strong>{p.title}</strong>
                      <small>
                        {isReal ? 'Dự án thực tế' : 'Dự án học tập'} · {p.features?.length || 0} chức năng
                        {hasReport ? ' · Có báo cáo' : ''}
                      </small>
                    </span>
                    <span className={`hh-proj-status ${!p.published ? 'ongoing' : 'done'}`}>
                      {!p.published ? 'Bản nháp' : 'Đã xuất bản'}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="hh-dash-side">
          <section className="hh-dash-card">
            <div className="hh-dash-card-head">
              <h2>Thao tác nhanh</h2>
            </div>
            <div className="hh-quick-grid">
              <Link href="/admin/projects/new" className="hh-quick-item"><AdminIcon name="projects" /> Thêm dự án VI/EN</Link>
              <Link href="/admin/skills" className="hh-quick-item"><AdminIcon name="skills" /> Thêm / Ẩn kỹ năng</Link>
              <Link href="/admin/profile" className="hh-quick-item"><AdminIcon name="pages" /> Sửa hồ sơ cá nhân</Link>
              <Link href="/admin/media" className="hh-quick-item"><AdminIcon name="media" /> Thư viện ảnh ({mediaCount})</Link>
              <Link href="/admin/education" className="hh-quick-item"><AdminIcon name="education" /> Cập nhật học vấn</Link>
              <Link href="/admin/popup" className="hh-quick-item"><AdminIcon name="popup" /> Quản lý Popup</Link>
              <Link href="/admin/seasonal" className="hh-quick-item"><AdminIcon name="seasonal" /> Giao diện Lễ hội</Link>
              <Link href="/admin/settings" className="hh-quick-item"><AdminIcon name="settings" /> Cài đặt &amp; SEO</Link>
            </div>
          </section>

          <section className="hh-dash-card">
            <div className="hh-dash-card-head">
              <h2>Tin nhắn gần đây</h2>
              <Link href="/admin/messages" className="hh-dash-link">Hộp thư →</Link>
            </div>

            {recent.length === 0 ? (
              <div className="hh-dash-empty">
                <AdminIcon name="messages" size={26} />
                <p>Chưa có tin nhắn nào. Các liên hệ mới từ website sẽ hiển thị tại đây.</p>
              </div>
            ) : (
              <ul className="hh-msg-list">
                {recent.map((m, i) => (
                  <li key={m._id} className={`hh-msg-row ${m.status === 'unread' ? 'is-unread' : ''}`}>
                    <span className="hh-msg-avatar" style={{ background: AVATAR_TONES[i % AVATAR_TONES.length] }}>
                      {initials(m.name)}
                    </span>
                    <div className="hh-msg-who">
                      <strong>{m.name}</strong>
                      <span>{m.email}</span>
                    </div>
                    <p className="hh-msg-text">{m.message}</p>
                    <time className="hh-msg-time" dateTime={m.createdAt}>{timeAgo(m.createdAt)}</time>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
