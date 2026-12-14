import type { Metadata } from 'next';
import { getPublicProfile } from '@/lib/api';
import { AboutPageClient } from '@/components/about-page-client';
import { BreadcrumbsJsonLd, ProfilePageJsonLd } from '@/components/seo-json-ld';
import { siteConfig } from '@/lib/site-config';

const aboutTitle = `Giới thiệu ${siteConfig.name} | Lập trình viên Full-Stack`;
const aboutDescription =
  'Tìm hiểu về Nguyễn Hoàng Huynh — Tốt nghiệp ngành Công nghệ Thông tin tại Học viện Hàng không Việt Nam, Lập trình viên Web Full-Stack đam mê ngành IT, cầu tiến học hỏi và làm việc đúng quy trình với trách nhiệm cao.';

export const metadata: Metadata = {
  title: { absolute: aboutTitle },
  description: aboutDescription,
  keywords: [
    ...siteConfig.keywords,
    'Về tôi Nguyễn Hoàng Huynh',
    'Giới thiệu Nguyễn Hoàng Huynh',
    'Nguyen Hoang Huynh Bio',
    'CV Nguyễn Hoàng Huynh',
    'Hồ sơ kỹ thuật Nguyễn Hoàng Huynh',
    'Học viện Hàng không Việt Nam IT',
    'TOEIC 550 Nguyễn Hoàng Huynh',
  ],
  alternates: {
    canonical: '/about',
    languages: {
      'vi-VN': '/about',
      'en-US': '/about',
      'zh-CN': '/about',
      'x-default': '/about',
    },
  },
  openGraph: {
    type: 'profile',
    siteName: siteConfig.name,
    title: aboutTitle,
    description: aboutDescription,
    url: '/about',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Nguyễn Hoàng Huynh — Full-Stack Developer',
      },
      {
        url: siteConfig.author.avatar,
        width: 828,
        height: 1224,
        alt: 'Chân dung Nguyễn Hoàng Huynh — Full-Stack Developer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: aboutTitle,
    description: aboutDescription,
    creator: '@HuynhNe26',
    images: ['/og-image.png'],
  },
};

export default async function AboutPage() {
  const profile = await getPublicProfile();

  return (
    <>
      <ProfilePageJsonLd path="/about" name={aboutTitle} description={aboutDescription} />
      <BreadcrumbsJsonLd
        items={[
          { name: 'Trang chủ', url: '/' },
          { name: 'Về tôi', url: '/about' },
        ]}
      />
      <AboutPageClient profile={profile} />
    </>
  );
}
