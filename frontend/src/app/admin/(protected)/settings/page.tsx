import { api, requireAdmin } from '@/lib/api';
import { SettingsEditor, type SiteSettingsFormValues } from '@/components/admin/settings-editor';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requireAdmin();

  let settings: SiteSettingsFormValues = {
    siteTitle: 'Nguyễn Hoàng Huynh | Lập trình viên Full-Stack',
    seoDescription:
      'Portfolio cá nhân của Nguyễn Hoàng Huynh — Lập trình viên Web Full-Stack với các dự án thực tế và sản phẩm phần mềm hiện đại.',
    canonicalUrl: 'https://hoanghuynh-portfolio.netlify.app',
    contactEmail: 'nguyenhoanghuynh.vn@gmail.com',
    publicVisibility: true,
  };

  try {
    const fetched = await api<SiteSettingsFormValues>('/admin/settings', true);
    if (fetched) {
      settings = { ...settings, ...fetched };
    }
  } catch {
    // Uses fallback defaults
  }

  return <SettingsEditor initialSettings={settings} />;
}
