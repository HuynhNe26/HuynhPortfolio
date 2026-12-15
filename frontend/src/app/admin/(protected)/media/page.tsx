import { api, requireAdmin } from '@/lib/api';
import type { MediaAsset } from '@/lib/types';
import { MediaLibrary } from '@/components/admin/media-library';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  await requireAdmin();

  let assets: MediaAsset[] = [];
  try {
    assets = await api<MediaAsset[]>('/admin/media', true);
  } catch {
    // Empty fallback
  }

  return <MediaLibrary initialAssets={assets} />;
}
