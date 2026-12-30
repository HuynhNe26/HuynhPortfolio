import { redirect } from 'next/navigation';
import { ApiError, api } from '@/lib/api';
import { getAdminProfile } from '@/lib/admin-profile';
import { DEFAULT_POPUP_ITEMS, type PopupSettings } from '@/lib/popup-defaults';
import { PopupManager } from '@/components/admin/popup-manager';

export const dynamic = 'force-dynamic';

export default async function AdminPopupPage() {
  let profile;
  let fetched: Partial<PopupSettings> | null = null;
  try {
    [profile, fetched] = await Promise.all([
      getAdminProfile(),
      api<Partial<PopupSettings>>('/admin/popup', true).catch(() => null),
    ]);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
    throw err;
  }

  const initialSettings: PopupSettings = {
    popupEnabled: fetched?.popupEnabled ?? true,
    popupDelaySeconds: fetched?.popupDelaySeconds ?? 1,
    popupAutoAdvanceSeconds: fetched?.popupAutoAdvanceSeconds ?? 7,
    popupVideoUrl: fetched?.popupVideoUrl || '/videos/colorbox-preview.mp4',
    popupItems: Array.isArray(fetched?.popupItems)
      ? fetched.popupItems
      : DEFAULT_POPUP_ITEMS,
  };

  return (
    <PopupManager
      initialSettings={initialSettings}
      brandName={profile.name}
      englishName={profile.translations?.en?.name}
    />
  );
}
