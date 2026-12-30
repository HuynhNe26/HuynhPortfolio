import { CredentialsEditor } from '@/components/admin/credentials-editor';
import { getAdminProfile } from '@/lib/admin-profile';

export default async function AdminCertificatesPage() {
  const { certificates } = await getAdminProfile();
  return <CredentialsEditor kind="certificates" items={certificates} />;
}
