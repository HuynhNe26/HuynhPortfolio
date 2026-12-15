import type { CategorizedSkills, CertificateItem, EducationItem, Profile } from '@/lib/types';

export const skillGroups = [
  { id: 'frontend', vi: 'Frontend', en: 'Frontend' },
  { id: 'backend', vi: 'Backend', en: 'Backend' },
  { id: 'databases', vi: 'Cơ sở dữ liệu', en: 'Databases' },
  { id: 'apis', vi: 'API & tích hợp', en: 'APIs & integrations' },
  { id: 'tools', vi: 'Công cụ', en: 'Tools' },
] as const;

export function getSkillGroups(profile: Pick<Profile, 'skills' | 'skillsCategorized'>): CategorizedSkills {
  const categories = profile.skillsCategorized;
  // Older profiles may only have a flat list. Explicitly empty categories stay empty.
  return {
    frontend: categories?.frontend ?? [],
    backend: categories?.backend ?? [],
    databases: categories?.databases ?? [],
    apis: categories?.apis ?? [],
    tools: categories?.tools ?? (categories && Object.keys(categories).length ? [] : profile.skills ?? []),
  };
}

export function getVisibleSkills(profile: Profile) {
  const skills = getSkillGroups(profile);
  const hidden = new Set(profile.hiddenSkills);
  return skillGroups.map(group => ({
    ...group,
    names: skills[group.id].filter(name => !hidden.has(name)),
  })).filter(group => group.names.length);
}

// These two links used to live in the layout. Keep them for the original
// records only. An explicit empty URL means the owner has removed the link.
export function educationRecord(item: EducationItem): EducationItem {
  if (
    item.verificationUrl === undefined &&
    (item.institution === 'Học viện Hàng không Việt Nam' ||
      item.institution === 'Vietnam Aviation Academy (Học viện Hàng không Việt Nam)')
  ) {
    return { ...item, verificationUrl: 'https://dichvusinhvien.vau.edu.vn/d205bdff-89c4-4a95-b28b-26f017839116' };
  }
  return item;
}

export function certificateRecord(item: CertificateItem): CertificateItem {
  if (item.pdfUrl === undefined && item.imageUrl === '/certificates/toeic-550.jpg') {
    return { ...item, pdfUrl: '/certificates/toeic-550.pdf' };
  }
  return item;
}
