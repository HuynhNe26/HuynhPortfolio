import 'server-only';
import { cache } from 'react';
import { api } from '@/lib/api';
import { certificateRecord, educationRecord, getSkillGroups } from '@/lib/profile-content';
import { defaultProfile, type Profile } from '@/lib/types';

export const getAdminProfile = cache(async (): Promise<Profile> => {
  const stored = await api<Profile | null>('/admin/profile', true);
  const profile = { ...defaultProfile, ...stored };
  return {
    ...profile,
    skillsCategorized: getSkillGroups(stored ?? defaultProfile),
    hiddenSkills: profile.hiddenSkills ?? [],
    education: (profile.education ?? []).map(educationRecord),
    certificates: (profile.certificates ?? []).map(certificateRecord),
  };
});
