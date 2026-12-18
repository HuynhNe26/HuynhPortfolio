import { requireAdmin } from '@/lib/api';
import { getAdminProfile } from '@/lib/admin-profile';
import { ProfileEditor } from '@/components/admin/profile-editor';

export const dynamic = 'force-dynamic';

export default async function EditProfilePage() {
  await requireAdmin();
  const profile = await getAdminProfile();
  return <ProfileEditor initialProfile={profile} />;
}
