import React from 'react';
import type { Project, ProjectListItem } from '@/lib/types';
import { getSiteUrl, siteConfig } from '@/lib/site-config';
import { mergeAiSearchConfig, type AiSearchConfig } from '@/lib/ai-search';

interface BreadcrumbItem {
  name: string;
  url: string;
}

/**
 * Schema.org Person & Profile Entity for Nguyễn Hoàng Huynh
 * Tells Google and Bing Knowledge Graph who the author is, their education, skills, and links.
 */
export function PersonJsonLd() {
  const siteUrl = getSiteUrl();

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl}/#person`,
    name: siteConfig.name,
    alternateName: siteConfig.alternateNames,
    jobTitle: siteConfig.author.role,
    description: siteConfig.description,
    url: `${siteUrl}/`,
    image: `${siteUrl}${siteConfig.author.avatar}`,
    email: `mailto:${siteConfig.author.email}`,
    telephone: siteConfig.author.phone,
    gender: 'Male',
    knowsLanguage: ['vi', 'en'],
    nationality: {
      '@type': 'Country',
      name: 'Vietnam',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Đồng Nai & TP. Hồ Chí Minh',
      addressRegion: 'Đông Nam Bộ',
      addressCountry: 'VN',
    },
    sameAs: [siteConfig.author.github],
    knowsAbout: [
      'Full-Stack Web Development',
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Node.js',
      'Agentic RAG (Retrieval-Augmented Generation)',
      'LangGraph & LangChain.js',
      'Google Gemini AI API',
      'PostgreSQL (Neon Serverless & pgvector)',
      'MongoDB Atlas',
      'Redis Caching & BullMQ',
      'WebSocket Real-Time Systems',
      'Tailwind CSS',
      'Docker Containerization',
      'Real-Time Stage Visual Systems & Computer Vision OCR',
      'Technical SEO & Generative Engine Optimization (GEO / AEO)',
      'AI Search Optimization (llms.txt & Schema.org Entity Graph)',
      'Digital Wedding & Multi-Event Invitation Platforms',
      'Custom Business Booking & CMS Web Applications',
    ],
    hasOccupation: {
      '@type': 'Occupation',
      name: 'Full-Stack Web Developer',
      occupationLocation: {
        '@type': 'Country',
        name: 'Vietnam',
      },
      skills:
        'Next.js, React, TypeScript, Node.js, PostgreSQL, MongoDB, LangGraph, Gemini API, Technical SEO, GEO/AEO AI Search Optimization',
    },
    makesOffer: [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Thiết kế & Lập trình Website Full-Stack theo yêu cầu (Custom Full-Stack Web Development)',
          description:
            'Xây dựng hệ thống web doanh nghiệp, đặt lịch dịch vụ, quản trị CMS và tối ưu chuẩn SEO + tìm kiếm AI (GEO/AEO).',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Hệ thống Thiệp Cưới & Thiệp Mời Điện Tử Đa Sự Kiện',
          description:
            'Thiệp mời tương tác cá nhân hóa tên khách mời, hiệu ứng mở phong bì 3D, bản đồ, mã QR xác nhận tham dự và trang quản trị xuất báo cáo Excel.',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Ứng dụng AI Agentic RAG & Trợ lý Chatbot Dữ liệu Thực tế',
          description:
            'Tích hợp Google Gemini API, LangGraph, pgvector và WebSocket tạo trợ lý AI tra cứu dữ liệu thời gian thực không ảo giác.',
        },
      },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Client Projects & Custom Web Development',
      email: siteConfig.author.email,
      telephone: siteConfig.author.phone,
      url: `${siteUrl}/#contact`,
      availableLanguage: ['Vietnamese', 'English'],
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Schema.org WebSite Entity with publisher & author reference
 */
export function WebSiteJsonLd() {
  const siteUrl = getSiteUrl();

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: `${siteUrl}/`,
    name: siteConfig.name,
    alternateName: [siteConfig.author.asciiName, 'Hoàng Huynh'],
    description: siteConfig.description,
    inLanguage: ['vi-VN', 'en-US'],
    author: {
      '@id': `${siteUrl}/#person`,
    },
    publisher: {
      '@id': `${siteUrl}/#person`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Schema.org ProfilePage Entity
 */
export function ProfilePageJsonLd({
  path = '/',
  name = siteConfig.title,
  description = siteConfig.description,
}: { path?: string; name?: string; description?: string }) {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${path}`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${pageUrl}#profilepage`,
    url: pageUrl,
    name,
    description,
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    mainEntity: {
      '@id': `${siteUrl}/#person`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Schema.org CollectionPage + ItemList for Portfolio Projects
 * Helps search engines index the full catalog of software projects cleanly.
 */
export function ProjectsCollectionJsonLd({
  projects,
  path = '/',
}: {
  projects: ProjectListItem[];
  path?: string;
}) {
  const siteUrl = getSiteUrl();
  const pageUrl = path === '/' ? siteUrl : `${siteUrl}${path}`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${pageUrl}#projects-collection`,
    url: pageUrl,
    name: `Dự án Kỹ thuật — ${siteConfig.name}`,
    description: siteConfig.description,
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    about: {
      '@id': `${siteUrl}/#person`,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: projects.length,
      itemListElement: projects.map((project, idx) => {
        const publicLive =
          project.liveUrl &&
          !project.liveUrl.includes('localhost') &&
          !project.liveUrl.includes('127.0.0.1')
            ? project.liveUrl
            : undefined;
        const cover = project.coverUrl.startsWith('http')
          ? project.coverUrl
          : `${siteUrl}${project.coverUrl}`;

        return {
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'SoftwareApplication',
            name: project.title,
            description: project.summary,
            applicationCategory: 'WebApplication',
            operatingSystem: 'All (Web Browser)',
            url: publicLive || `${siteUrl}/#projects`,
            image: cover,
            author: {
              '@id': `${siteUrl}/#person`,
            },
            softwareRequirements: project.technologies.join(', '),
          },
        };
      }),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Schema.org ContactPage Entity
 */
export function ContactPageJsonLd() {
  const siteUrl = getSiteUrl();

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    '@id': `${siteUrl}/#contactpage`,
    url: `${siteUrl}/#contact`,
    name: `Liên hệ — ${siteConfig.name}`,
    description:
      'Liên hệ trực tiếp với Nguyễn Hoàng Huynh để đặt thiết kế website, phát triển ứng dụng web Full-Stack, tích hợp AI và tối ưu SEO/AI Search cho cá nhân & doanh nghiệp.',
    isPartOf: {
      '@id': `${siteUrl}/#website`,
    },
    mainEntity: {
      '@type': 'Person',
      '@id': `${siteUrl}/#person`,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'Client Projects & Custom Web Development',
        email: siteConfig.author.email,
        telephone: siteConfig.author.phone,
        availableLanguage: ['Vietnamese', 'English'],
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Schema.org SoftwareApplication / WebApplication Schema for Project Pages
 * Enables Google rich results for individual project searches (e.g. Ticket Concert Agentic RAG, COLORBOX, ExamPlatform AI)
 */
export function ProjectJsonLd({ project }: { project: Project }) {
  const siteUrl = getSiteUrl();
  const projectUrl = `${siteUrl}/projects/${project.slug}`;
  const imageUrl = project.coverUrl.startsWith('http')
    ? project.coverUrl
    : `${siteUrl}${project.coverUrl}`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': ['SoftwareApplication', 'WebApplication'],
    '@id': `${projectUrl}#software`,
    name: project.title,
    headline: project.title,
    description: project.summary,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'All (Web Browser)',
    url: projectUrl,
    image: imageUrl,
    datePublished: project.createdAt,
    dateModified: project.updatedAt || project.createdAt,
    author: {
      '@id': `${siteUrl}/#person`,
    },
    creator: {
      '@id': `${siteUrl}/#person`,
    },
    publisher: {
      '@id': `${siteUrl}/#person`,
    },
    softwareRequirements: project.technologies.join(', '),
    keywords: [
      project.title,
      project.category,
      ...project.technologies,
      'Nguyễn Hoàng Huynh',
      'Nguyen Hoang Huynh',
      'Full-Stack Project',
    ].join(', '),
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
    ...(project.liveUrl && !project.liveUrl.includes('localhost')
      ? { sameAs: [project.liveUrl] }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Schema.org BreadcrumbList Schema
 * Produces readable breadcrumbs in Google SERP results (e.g. Home > Projects)
 */
export function BreadcrumbsJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const siteUrl = getSiteUrl();

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteUrl}${item.url}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Schema.org FAQPage Entity for AI Answer Engines (ChatGPT Search, Perplexity, Google AI Overviews, Gemini)
 * Provides concise, verifiable factual answers so AI search engines accurately cite Nguyễn Hoàng Huynh.
 */
export function FaqJsonLd({ aiSearchConfig }: { aiSearchConfig?: Partial<AiSearchConfig> | null } = {}) {
  const siteUrl = getSiteUrl();
  const ai = mergeAiSearchConfig(aiSearchConfig);
  if (!ai.enabled || ai.aiFaqs.length === 0) {
    return null;
  }

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${siteUrl}/#faq`,
    mainEntity: ai.aiFaqs
      .filter((item) => item.question.trim() && item.answer.trim())
      .map((item) => ({
        '@type': 'Question',
        name: item.question.trim(),
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer.trim(),
        },
      })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
