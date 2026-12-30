import { z } from 'zod';

const text = (minimum: number, maximum: number) => {
  return z.string().trim().min(minimum).max(maximum);
};

export const safeUrl = z.union([
  z.literal(''),
  z.string().max(2048).regex(/^\/(?!\/)(?!.*\.\.)(?:[a-zA-Z0-9_./%-])+(?:\?[a-zA-Z0-9_=&.%-]+)?$/, 'Đường dẫn nội bộ không hợp lệ.'),
  z.string().url().max(2048).refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password;
    } catch {
      return false;
    }
  }, 'Use an HTTPS URL without embedded credentials.'),
]);

export const screenshotSchema = z.object({
  url: safeUrl,
  caption: text(0, 300),
  description: text(0, 1000).optional(),
  alt: text(0, 200).optional(),
});

export const chapterSchema = z.object({
  id: text(1, 100),
  number: text(1, 20),
  title: text(0, 200),
  content: text(0, 100000),
  screenshots: z.array(screenshotSchema).optional(),
  technicalNotes: z.array(text(1, 1000)).optional(),
});

export const featureSchema = z.object({
  id: text(1, 100).optional(),
  title: text(0, 200),
  description: text(0, 10000),
  category: text(0, 100).optional(),
  screenshotUrl: safeUrl.optional(),
  screenshotAlt: text(0, 200).optional(),
  screenshotCaption: text(0, 300).optional(),
});

const projectTranslationSchema = z.object({
  title: text(0, 200).optional(),
  tagline: text(0, 300).optional(),
  summary: text(0, 3000).optional(),
  role: text(0, 150).optional(),
  category: text(0, 150).optional(),
  timeline: text(0, 150).optional(),
  problem: text(0, 50000).optional(),
  approach: text(0, 50000).optional(),
  outcome: text(0, 50000).optional(),
  features: z.array(z.object({
    id: text(0, 100).optional(),
    title: text(0, 200),
    description: text(0, 10000),
    category: text(0, 100).optional(),
    screenshotUrl: safeUrl.optional(),
    screenshotAlt: text(0, 200).optional(),
    screenshotCaption: text(0, 300).optional(),
  })).optional(),
  gallery: z.array(z.object({
    url: safeUrl,
    caption: text(0, 300),
    description: text(0, 1000).optional(),
    alt: text(0, 200).optional(),
  })).optional(),
  chapters: z.record(
    chapterSchema.shape.id,
    chapterSchema.pick({ title: true, content: true, technicalNotes: true }).partial().extend({
      screenshots: z.array(screenshotSchema.pick({
        caption: true,
        alt: true,
        description: true,
      }).partial().strict()).optional(),
    }).strict()
  ).optional(),
}).strict();

export const projectSchema = z.object({
  title: text(2, 200),
  tagline: text(0, 300).optional(),
  slug: text(2, 120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.'),
  summary: text(0, 3000).default(''),
  category: text(0, 150).default(''),
  projectType: z.enum(['real', 'academic']).optional(),
  role: text(0, 150).default(''),
  teamSize: z.number().int().min(1).max(500).optional(),
  timeline: text(0, 150).optional(),
  status: z.enum(['Completed', 'Ongoing']).optional(),
  year: z.number().int().min(1990).max(2100),
  technologies: z.array(text(1, 100)).max(100).default([]),
  themeColor: text(0, 50).optional(),
  themeBg: text(0, 50).optional(),
  problem: text(0, 50000).default(''),
  approach: text(0, 50000).default(''),
  outcome: text(0, 50000).default(''),
  coverUrl: safeUrl.optional(),
  liveUrl: safeUrl.optional(),
  sourceUrl: safeUrl.optional(),
  reportUrl: safeUrl.optional(),
  featured: z.boolean(),
  published: z.boolean(),
  underConstruction: z.boolean().optional(),
  comingSoon: z.boolean().optional(),
  detailEnabled: z.boolean().optional(),
  order: z.number().int().optional(),
  storytellingStyle: text(0, 100).optional(),
  chapters: z.array(chapterSchema).optional(),
  features: z.array(featureSchema).optional(),
  gallery: z.array(screenshotSchema).optional(),
  translations: z.object({
    en: projectTranslationSchema.optional(),
  }).strict().optional(),
}).strict().superRefine((project, ctx) => {
  if (!project.published) return;
  for (const [key, min] of [['summary', 10], ['category', 2], ['role', 2], ['technologies', 1]] as const) {
    if (project[key].length < min) ctx.addIssue({
      code: 'custom', path: [key], message: key === 'technologies' ? 'Chọn ít nhất một công nghệ.' : 'Vui lòng điền đủ thông tin trước khi đăng.',
    });
  }
  project.features?.forEach((item, i) => {
    if (!item.title || !item.description) ctx.addIssue({ code: 'custom', path: ['features', i], message: 'Thiếu tên hoặc mô tả chức năng.' });
  });
  project.chapters?.forEach((item, i) => {
    if (!item.title || !item.content) ctx.addIssue({ code: 'custom', path: ['chapters', i], message: 'Thiếu tiêu đề hoặc nội dung chương.' });
  });
});

export const educationItemSchema = z.object({
  institution: text(2, 150),
  major: text(0, 100),
  degree: text(0, 150),
  period: text(0, 50),
  gpa: text(0, 20),
  note: text(0, 300).optional(),
  verificationUrl: safeUrl.optional(),
  imageUrl: safeUrl.optional(),
  pdfUrl: safeUrl.optional(),
});

export const certificateItemSchema = z.object({
  name: text(2, 150),
  issuer: text(0, 100),
  score: text(0, 50),
  issueDate: text(0, 50),
  imageUrl: safeUrl.optional(),
  pdfUrl: safeUrl.optional(),
  verificationUrl: safeUrl.optional(),
});

export const categorizedSkillsSchema = z.object({
  frontend: z.array(text(1, 50)),
  backend: z.array(text(1, 50)),
  databases: z.array(text(1, 50)),
  apis: z.array(text(1, 50)),
  tools: z.array(text(1, 50)),
});

const localizedProfileSchema = z.object({
  name: text(2, 100),
  title: text(2, 120).optional(),
  headline: text(5, 200),
  introduction: text(10, 1000),
  biography: text(20, 6000),
  dateOfBirth: text(0, 50).optional(),
  hometown: text(0, 100).optional(),
  location: text(0, 100).optional(),
  availability: text(0, 150).optional(),
  resumeUrl: safeUrl.optional(),
});

export const profileSchema = localizedProfileSchema.extend({
  translations: z.object({
    en: localizedProfileSchema.partial().strict().optional(),
  }).strict().optional(),
  email: z.string().email().max(254).or(z.literal('')).optional(),
  phone: text(0, 50).optional(),
  skills: z.array(text(1, 50)).max(300),
  hiddenSkills: z.array(text(1, 50)).max(300).optional(),
  skillsCategorized: categorizedSkillsSchema.optional(),
  education: z.array(educationItemSchema).optional(),
  certificates: z.array(certificateItemSchema).optional(),
  avatarUrl: safeUrl.optional(),
  githubUrl: safeUrl.optional(),
  linkedinUrl: safeUrl.optional(),
});

export const loginSchema = z.object({
  email: z.string().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(256),
  rememberMe: z.boolean().optional().default(true),
}).strict();

export const contactSchema = z.object({
  name: text(1, 100),
  email: z.string().trim().email('Địa chỉ email chưa đúng định dạng.').max(254),
  phone: text(0, 50).optional(),
  phoneNumber: text(0, 50).optional(),
  message: text(1, 5000),
  privacyConsent: z.union([z.boolean(), z.string()]).optional(),
  website: z.string().trim().max(0).optional(),
  _gotcha_fax: z.string().max(500).optional(),
});

export const messageStatusSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']),
}).strict();

export const popupItemSchema = z.object({
  id: text(1, 100),
  enabled: z.boolean().optional().default(true),
  mediaType: z.enum(['video', 'image']).optional(),
  badgeVi: text(0, 140),
  badgeEn: text(0, 140),
  dateBadgeVi: text(0, 140).optional().default(''),
  dateBadgeEn: text(0, 140).optional().default(''),
  titleVi: text(1, 240),
  titleEn: text(0, 240).default(''),
  descVi: text(0, 1200).default(''),
  descEn: text(0, 1200).default(''),
  videoUrl: safeUrl.optional().default(''),
  imageUrl: safeUrl.optional().default(''),
  imageUrlVi: safeUrl.optional().default(''),
  imageUrlEn: safeUrl.optional().default(''),
  ctaLabelVi: text(0, 80).optional().default(''),
  ctaLabelEn: text(0, 80).optional().default(''),
  ctaHref: safeUrl.optional().default(''),
}).strict();

export const popupSettingsSchema = z.object({
  popupEnabled: z.boolean(),
  popupDelaySeconds: z.number().int().min(0).max(60),
  popupAutoAdvanceSeconds: z.number().int().min(3).max(60).optional().default(7),
  popupVideoUrl: safeUrl.optional().default('/videos/colorbox-preview.mp4'),
  popupItems: z.array(popupItemSchema).max(20),
}).strict();

export const seasonalHolidayIdSchema = z.enum([
  'christmas',
  'new-year',
  'tet',
  'valentine',
  'womens-day',
  'reunification',
  'national-day',
  'mid-autumn',
  'vietnamese-women',
  'halloween',
]);

export const seasonalScheduleOverrideSchema = z.object({
  enabled: z.boolean().optional(),
  startMonth: z.number().int().min(1).max(12).optional(),
  startDay: z.number().int().min(1).max(31).optional(),
  endMonth: z.number().int().min(1).max(12).optional(),
  endDay: z.number().int().min(1).max(31).optional(),
  popupEnabled: z.boolean().optional(),
  popupTitleVi: z.string().trim().max(240).optional(),
  popupTitleEn: z.string().trim().max(240).optional(),
  popupMessageVi: z.string().trim().max(1200).optional(),
  popupMessageEn: z.string().trim().max(1200).optional(),
}).strict();

export const customEffectIdSchema = z.enum([
  'rain-glass',
  'sakura-breeze',
  'autumn-maple',
  'fireflies-glow',
  'ocean-bubbles',
  'aurora-veil',
  'starfield-3d',
  'shooting-stars',
  'sunbeam-dust',
  'bokeh-lights',
  'cursor-spotlight',
  'cursor-sparkle',
  'click-ripple',
  'click-confetti',
  'scroll-progress-glow',
  'constellation-net',
  'matrix-code',
  'floating-lanterns',
  'fireworks-ambient',
  'prism-waves',
]);

export const seasonalConfigSchema = z.object({
  mode: z.union([z.literal('auto'), z.literal('off'), seasonalHolidayIdSchema]).default('auto'),
  enableParticles: z.boolean().optional().default(true),
  enableBanner: z.boolean().optional().default(true),
  enablePopup: z.boolean().optional().default(true),
  enableIntroBadge: z.boolean().optional().default(true),
  customEffects: z.array(customEffectIdSchema).max(20).optional().default([]),
  schedules: z.record(z.string(), seasonalScheduleOverrideSchema).optional(),
}).strict();

export const autoReplyConfigSchema = z.object({
  enabled: z.boolean().default(true),
  senderName: text(0, 120).default('Nguyễn Hoàng Huynh'),
  replyTo: z.string().trim().email('Email Reply-To không hợp lệ.').max(254).or(z.literal('')).default(''),
  subject: text(2, 240),
  greetingVi: text(0, 240).default(''),
  bodyVi: text(1, 5000),
  closingVi: text(0, 1000).default(''),
  includeEnglish: z.boolean().default(true),
  greetingEn: text(0, 240).default(''),
  bodyEn: text(0, 5000).default(''),
  closingEn: text(0, 1000).default(''),
  includeSubmittedInfo: z.boolean().default(true),
  signatureName: text(0, 150).default(''),
  signatureTitle: text(0, 200).default(''),
  footerNoteVi: text(0, 400).default(''),
  footerNoteEn: text(0, 400).default(''),
  accentColor: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Mã màu không hợp lệ.').default('#2563EB'),
}).strict();

export const autoReplyTestSchema = z.object({
  toEmail: z.string().trim().email('Địa chỉ email nhận test không hợp lệ.').max(254),
  config: autoReplyConfigSchema.optional(),
}).strict();

export const aiFaqItemSchema = z.object({
  question: text(2, 300),
  answer: text(2, 1500),
}).strict();

export const aiSearchConfigSchema = z.object({
  enabled: z.boolean().default(true),
  allowOpenAI: z.boolean().default(true),
  allowPerplexity: z.boolean().default(true),
  allowClaude: z.boolean().default(true),
  allowGoogleAI: z.boolean().default(true),
  allowOtherAI: z.boolean().default(true),
  aiSummaryVi: text(0, 2000).default(''),
  aiSummaryEn: text(0, 2000).default(''),
  aiServices: z.array(text(1, 260)).max(20).default([]),
  aiKeywords: z.array(text(1, 140)).max(40).default([]),
  aiFaqs: z.array(aiFaqItemSchema).max(15).default([]),
}).strict();

export const siteSettingsSchema = z.object({
  siteTitle: text(2, 150),
  seoDescription: text(10, 300),
  canonicalUrl: safeUrl.refine(value => !value || value.startsWith('https://'), 'Dùng URL có https://').optional(),
  contactEmail: z.string().email().or(z.literal('')).optional(),
  publicVisibility: z.boolean(),
  popupEnabled: z.boolean().optional(),
  popupDelaySeconds: z.number().int().min(0).max(60).optional(),
  popupAutoAdvanceSeconds: z.number().int().min(3).max(60).optional(),
  popupVideoUrl: safeUrl.optional(),
  popupItems: z.array(popupItemSchema).max(20).optional(),
  seasonalConfig: seasonalConfigSchema.optional(),
  autoReplyConfig: autoReplyConfigSchema.optional(),
  aiSearchConfig: aiSearchConfigSchema.optional(),
});
