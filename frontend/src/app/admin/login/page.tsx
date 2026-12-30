import Link from 'next/link';
import { AdminLoginForm } from '@/components/admin/admin-login-form';

export default function Login() {
  return (
    <main id="main-content" className="hh-login">
      <div className="hh-login-card">
        <div className="hh-login-header">
          <Link href="/" className="hh-login-logo" aria-label="Về trang chủ">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path d="M6 7V25M6 16H16M16 7V25M16 16H26M26 7V25" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </Link>
          <span className="hh-login-kicker">Huynh Studio · CMS</span>
          <h1>Đăng nhập Quản trị</h1>
          <p className="hh-login-sub">Quản lý dự án, nội dung và thông báo trên portfolio của bạn</p>
        </div>

        <AdminLoginForm />

        <div className="hh-login-footer">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>Bảo mật phiên &amp; khóa đăng nhập tự động từ máy chủ</span>
        </div>
      </div>

      <Link className="hh-login-back" href="/">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>
        <span>Quay lại portfolio</span>
      </Link>
    </main>
  );
}
