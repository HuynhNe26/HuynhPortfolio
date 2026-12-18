import type { Language } from '@/context/language-context';
import { defaultProfile, type Profile } from '@/lib/types';

type TextField = 'title' | 'headline' | 'introduction' | 'biography' | 'availability'
  | 'dateOfBirth' | 'hometown' | 'location';

// Original profile fields have localized copy in the public interface.
export function profileText(profile: Profile, field: TextField) {
  const text = profile[field]?.trim();
  return text && text !== defaultProfile[field] ? text : '';
}

export function profileName(name: string, lang: Language) {
  const display = name?.trim() || defaultProfile.name;
  return lang === 'en' && display === defaultProfile.name ? 'Nguyen Hoang Huynh' : display;
}
