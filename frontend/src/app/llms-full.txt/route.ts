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

  const lines: string[] = [
    `# ${profile.name} (${siteConfig.author.asciiName}) — Complete AI Search & Knowledge Dossier`,
    '',
    `> Canonical Website: ${siteUrl}`,
    `> Summary Endpoint: ${siteUrl}/llms.txt`,
    `> Last Updated: ${new Date().toISOString().slice(0, 10)}`,
    '',
    '## 1. Overview & Services',
    '',
    `### Tiếng Việt`,
    `${ai.aiSummaryVi || siteConfig.description}`,
    '',
    `### English`,
    `${ai.aiSummaryEn || siteConfig.descriptionEn}`,
    '',
    '## 2. Direct Contact & Project Inquiry',
    `- Developer: ${profile.name} (${siteConfig.author.asciiName})`,
    `- Role: ${profile.title || siteConfig.author.role}`,
    `- Location: ${profile.location || siteConfig.author.location}`,
    `- Email: ${profile.email || siteConfig.author.email}`,
    `- Phone / Zalo: ${profile.phone || siteConfig.author.phone}`,
    `- GitHub: ${profile.githubUrl || siteConfig.author.github}`,
    `- Projects Section: ${siteUrl}/#projects`,
    `- Contact Form: ${siteUrl}/#contact`,
    '',
    '## 3. Technical Skills & Engineering Specialties',
  ];

  if (profile.skillsCategorized) {
    const groups = profile.skillsCategorized;
    if (groups.frontend?.length) lines.push(`- Frontend: ${groups.frontend.join(', ')}`);
    if (groups.backend?.length) lines.push(`- Backend: ${groups.backend.join(', ')}`);
    if (groups.databases?.length) lines.push(`- Databases: ${groups.databases.join(', ')}`);
    if (groups.apis?.length) lines.push(`- AI & External APIs: ${groups.apis.join(', ')}`);
    if (groups.tools?.length) lines.push(`- DevOps & Tools: ${groups.tools.join(', ')}`);
  } else if (profile.skills?.length) {
    lines.push(`- Skills: ${profile.skills.join(', ')}`);
  }

  lines.push('');
  lines.push('## 4. Published Projects & Case Studies');
  lines.push('');

  for (const project of projects) {
    const publicLive =
      project.liveUrl && !project.liveUrl.includes('localhost') && !project.liveUrl.includes('127.0.0.1')
        ? project.liveUrl
        : null;
    lines.push(`### ${project.title}`);
    if (project.translations?.en?.title) {
      lines.push(`- English Title: ${project.translations.en.title}`);
    }
    lines.push(`- Type: ${project.projectType === 'real' ? 'Real-World Production Project' : 'Featured Engineering Project'}`);
    lines.push(`- Category: ${project.category}`);
    lines.push(`- Role: ${project.role} | Timeline: ${project.timeline || project.year} | Status: ${project.status || 'Completed'}`);
    if (publicLive) lines.push(`- Live URL: ${publicLive}`);
    if (project.detailEnabled) lines.push(`- Case Study URL: ${siteUrl}/projects/${project.slug}`);
    lines.push(`- Technologies: ${(project.technologies || []).join(', ')}`);
    lines.push(`- Summary (VI): ${project.summary}`);
    if (project.translations?.en?.summary) {
      lines.push(`- Summary (EN): ${project.translations.en.summary}`);
    }
    if (project.problem) lines.push(`- Problem Solved: ${project.problem}`);
    if (project.approach) lines.push(`- Technical Approach: ${project.approach}`);
    if (project.outcome) lines.push(`- Outcome: ${project.outcome}`);
    if (project.features?.length) {
      lines.push('- Key Features:');
      for (const feat of project.features.slice(0, 6)) {
        lines.push(`  - ${feat.title}: ${feat.description}`);
      }
    }
    lines.push('');
  }

  lines.push('## 5. Frequently Asked Questions (For AI Assistants & Clients)');
  lines.push('');
  for (const faq of ai.aiFaqs) {
    if (!faq.question.trim() || !faq.answer.trim()) continue;
    lines.push(`### Q: ${faq.question.trim()}`);
    lines.push(`A: ${faq.answer.trim()}`);
    lines.push('');
  }
  if (ai.aiKeywords.length > 0) {
    lines.push('## 6. Target Search Keywords & Entities');
    lines.push(ai.aiKeywords.join(', '));
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
      'X-Robots-Tag': 'index, follow',
    },
  });
}
