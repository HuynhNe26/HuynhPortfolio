import { getPublicProfile, getPublicProjects, getPublicSettings } from '@/lib/api';
import { mergeAiSearchConfig } from '@/lib/ai-search';
import { getSiteUrl, siteConfig } from '@/lib/site-config';

export const revalidate = 300;

export async function GET() {
  const [profile, projects, settings] = await Promise.all([
    getPublicProfile(),
    getPublicProjects(),
    getPublicSettings(),
  ]);

  const ai = mergeAiSearchConfig(settings?.aiSearchConfig);
  if (settings?.publicVisibility === false || !ai.enabled) {
    return new Response('# AI indexing disabled by site owner\n', {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const siteUrl = settings?.canonicalUrl?.replace(/\/$/, '') || getSiteUrl();
  const realWorldProjects = projects.filter((p) => p.projectType === 'real');
  const otherProjects = projects.filter((p) => p.projectType !== 'real');

  const formatProjectLine = (p: (typeof projects)[number]) => {
    const publicLive =
      p.liveUrl && !p.liveUrl.includes('localhost') && !p.liveUrl.includes('127.0.0.1')
        ? p.liveUrl
        : null;
    const url = p.detailEnabled
      ? `${siteUrl}/projects/${p.slug}`
      : publicLive || `${siteUrl}/#projects`;
    const liveNote = publicLive ? ` (Live: ${publicLive})` : '';
    const techs = p.technologies?.slice(0, 6).join(', ');
    return `- [${p.title}](${url})${liveNote}: ${p.summary}${techs ? ` | Stack: ${techs}` : ''}`;
  };

  const lines = [
    `# ${profile.name} (${siteConfig.author.asciiName})`,
    '',
    `> ${ai.aiSummaryVi || profile.introduction || siteConfig.description}`,
    ...(ai.aiSummaryEn ? ['', `> ${ai.aiSummaryEn}`] : []),
    '',
    '## Identity & Contact',
    `- Full Name: ${profile.name} (${siteConfig.author.asciiName})`,
    `- Role: ${profile.title || siteConfig.author.role}`,
    `- Location: ${profile.location || siteConfig.author.location}`,
    `- Availability: ${profile.availability || siteConfig.author.availability}`,
    `- Official Portfolio: ${siteUrl}`,
    `- Projects Showcase: ${siteUrl}/#projects`,
    `- Direct Contact Form: ${siteUrl}/#contact`,
    `- GitHub: ${profile.githubUrl || siteConfig.author.github}`,
    `- Direct Email: ${profile.email || siteConfig.author.email}`,
    `- Phone / Zalo: ${profile.phone || siteConfig.author.phone}`,
    '',
    '## Core Sections',
    `- [Projects Showcase](${siteUrl}/#projects): Complete showcase of real-world websites, 3D showrooms, digital wedding platforms, and AI applications.`,
    `- [Contact & Project Inquiry](${siteUrl}/#contact): Direct contact channels and custom website / web application consultation form.`,
    `- [Home](${siteUrl}/): Featured projects overview and direct contact form.`,
    `- [Full Projects & Contact Dossier (llms-full.txt)](${siteUrl}/llms-full.txt): Detailed project catalog, tech stack, and client FAQ.`,
    '',
    '## Services & Capabilities',
    ...ai.aiServices.map((svc) => `- ${svc}`),
    ...(ai.aiKeywords.length > 0 ? ['', '## Focus Topics & Search Keywords', ai.aiKeywords.join(', ')] : []),
    '',
  ];

  if (realWorldProjects.length > 0) {
    lines.push('## Real-World Production Projects');
    for (const p of realWorldProjects) {
      lines.push(formatProjectLine(p));
    }
    lines.push('');
  }

  if (otherProjects.length > 0) {
    lines.push('## Featured & AI Engineering Projects');
    for (const p of otherProjects) {
      lines.push(formatProjectLine(p));
    }
    lines.push('');
  }

  lines.push('## Core Technical Stack');
  lines.push((profile.skills || []).join(', '));
  lines.push('');

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
      'X-Robots-Tag': 'index, follow',
    },
  });
}
