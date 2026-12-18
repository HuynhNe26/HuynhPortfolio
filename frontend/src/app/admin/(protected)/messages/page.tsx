import { api, requireAdmin } from '@/lib/api';
import { MessagesManager, type Inbox } from '@/components/admin/messages-manager';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  await requireAdmin();

  const inbox = await api<Inbox>('/admin/messages?include=notifications', true).catch(() => null);
  return <MessagesManager inbox={inbox} />;
}
