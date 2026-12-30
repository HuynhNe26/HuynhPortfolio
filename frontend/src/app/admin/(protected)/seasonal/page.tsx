import { redirect } from 'next/navigation';
import { ApiError, api } from '@/lib/api';
import { getAdminProfile } from '@/lib/admin-profile';
import { DEFAULT_SEASONAL_CONFIG, type SeasonalConfig } from '@/lib/seasonal-themes';
import { SeasonalManager } from '@/components/admin/seasonal-manager';

export const dynamic = 'force-dynamic';

export default async function AdminSeasonalPage() {
  let fetched: SeasonalConfig | null = null;
  let brandName = 'Nguyễn Hoàng Huynh';
  let englishName: string | undefined;
  let avatarUrl = '/avatar.jpg';
  let roleVi = 'Lập trình viên Web';
  let roleEn = 'Web Developer';
  let gpa = '3.1/4.0';
  try {
    const [seasonalRes, profile] = await Promise.all([
      api<SeasonalConfig>('/admin/seasonal', true),
      getAdminProfile().catch(() => null),
    ]);
    fetched = seasonalRes;
    if (profile?.name) brandName = profile.name;
    englishName = profile?.translations?.en?.name;
    if (profile?.avatarUrl) avatarUrl = profile.avatarUrl;
    if (profile?.title) roleVi = profile.title;
    if (profile?.translations?.en?.title) roleEn = profile.translations.en.title;
    const foundGpa = profile?.education?.find((item) => item.gpa)?.gpa;
    if (foundGpa) gpa = foundGpa;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
  }
  const initialConfig: SeasonalConfig = {
    ...DEFAULT_SEASONAL_CONFIG,
    ...(fetched || {}),
  };

  return (
    <SeasonalManager
      initialConfig={initialConfig}
      brandName={brandName}
      englishName={englishName}
      avatarUrl={avatarUrl}
      roleVi={roleVi}
      roleEn={roleEn}
      gpa={gpa}
    />
  );
}
