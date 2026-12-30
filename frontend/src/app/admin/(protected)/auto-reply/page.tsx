import { redirect } from 'next/navigation';
import { ApiError, api } from '@/lib/api';
import { DEFAULT_AUTO_REPLY_CONFIG, type AutoReplyAdminPayload } from '@/lib/auto-reply';
import { AutoReplyEditor } from '@/components/admin/auto-reply-editor';

export const dynamic = 'force-dynamic';

export default async function AdminAutoReplyPage() {
  let payload: AutoReplyAdminPayload = {
    config: { ...DEFAULT_AUTO_REPLY_CONFIG },
    emailStatus: {
      hasEmailKey: false,
      sender: 'onboarding@resend.dev',
      testSender: true,
      contactTo: 'nguyenhoanghuynh.vn@gmail.com',
    },
  };

  try {
    const fetched = await api<AutoReplyAdminPayload>('/admin/auto-reply', true);
    if (fetched?.config) {
      payload = {
        config: { ...DEFAULT_AUTO_REPLY_CONFIG, ...fetched.config },
        emailStatus: fetched.emailStatus ?? payload.emailStatus,
      };
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
  }

  return <AutoReplyEditor initial={payload} />;
}
