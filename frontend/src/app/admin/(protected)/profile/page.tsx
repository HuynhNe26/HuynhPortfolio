import { redirect } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { getAdminProfile } from '@/lib/admin-profile';
import { ProfileEditor } from '@/components/admin/profile-editor';

export const dynamic = 'force-dynamic';

export default async function EditProfilePage() {
  try {
    const profile = await getAdminProfile();
    return <ProfileEditor initialProfile={profile} />;
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
    throw err;
  }
}
