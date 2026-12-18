import { SkillsEditor } from '@/components/admin/skills-editor';
import { getAdminProfile } from '@/lib/admin-profile';

export default async function AdminSkillsPage() {
  const { skillsCategorized, hiddenSkills } = await getAdminProfile();
  return <SkillsEditor groups={skillsCategorized} hidden={hiddenSkills ?? []} />;
}
