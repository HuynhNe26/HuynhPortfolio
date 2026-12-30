import { redirect } from 'next/navigation';
import { ApiError, api } from '@/lib/api';
import { MessagesManager, type Inbox } from '@/components/admin/messages-manager';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  let inbox: Inbox | null = null;
  try {
    inbox = await api<Inbox>('/admin/messages?include=notifications', true);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
  }
  return <MessagesManager inbox={inbox} />;
}
