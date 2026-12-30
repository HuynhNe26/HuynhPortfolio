import { Header } from '@/components/header';
import { NotFoundPage } from '@/components/not-found-page';

export const metadata = {
  title: '404',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <Header />
      <NotFoundPage />
    </>
  );
}
