import { CredentialsEditor } from '@/components/admin/credentials-editor';
import { getAdminProfile } from '@/lib/admin-profile';

export default async function AdminEducationPage() {
  const { education } = await getAdminProfile();
  return <CredentialsEditor kind="education" items={education} />;
}
