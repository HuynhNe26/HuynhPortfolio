import { redirect } from 'next/navigation';
import { ApiError, api } from '@/lib/api';
import type { MediaAsset } from '@/lib/types';
import { MediaLibrary } from '@/components/admin/media-library';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  let assets: MediaAsset[] = [];
  try {
    assets = await api<MediaAsset[]>('/admin/media', true);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
  }

  return <MediaLibrary initialAssets={assets} />;
}
