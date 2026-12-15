import { ContactPageClient } from '@/components/contact-page-client';
import { getPublicProfile } from '@/lib/api';

export default async function Contact() {
  const { email, phone } = await getPublicProfile();
  return <ContactPageClient email={email} phone={phone} />;
}
