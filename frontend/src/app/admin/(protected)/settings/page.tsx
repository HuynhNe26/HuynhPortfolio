import { redirect } from 'next/navigation';
import { ApiError, api } from '@/lib/api';
import { DEFAULT_AI_SEARCH_CONFIG, mergeAiSearchConfig } from '@/lib/ai-search';
import { SettingsEditor, type SiteSettingsFormValues } from '@/components/admin/settings-editor';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  let settings: SiteSettingsFormValues = {
    siteTitle: 'Nguyễn Hoàng Huynh | Lập trình viên Full-Stack',
    seoDescription:
      'Portfolio cá nhân của Nguyễn Hoàng Huynh — Lập trình viên Web Full-Stack chuyên thiết kế website, ứng dụng web và giải pháp tích hợp AI.',
    canonicalUrl: 'https://hoanghuynh-portfolio.netlify.app',
    contactEmail: 'nguyenhoanghuynh.vn@gmail.com',
    publicVisibility: true,
    aiSearchConfig: mergeAiSearchConfig(DEFAULT_AI_SEARCH_CONFIG),
  };

  try {
    const fetched = await api<SiteSettingsFormValues>('/admin/settings', true);
    if (fetched) {
      settings = {
        siteTitle: fetched.siteTitle || settings.siteTitle,
        seoDescription: fetched.seoDescription || settings.seoDescription,
        canonicalUrl: fetched.canonicalUrl ?? settings.canonicalUrl,
        contactEmail: fetched.contactEmail ?? settings.contactEmail,
        publicVisibility: fetched.publicVisibility !== undefined ? Boolean(fetched.publicVisibility) : true,
        aiSearchConfig: mergeAiSearchConfig(fetched.aiSearchConfig),
      };
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
  }

  return <SettingsEditor initialSettings={settings} />;
}
