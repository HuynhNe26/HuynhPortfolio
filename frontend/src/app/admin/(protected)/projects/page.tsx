import { getAdminProjects, requireAdmin } from '@/lib/api';
import { defaultProjects, type Project } from '@/lib/types';
import { ProjectsManager } from '@/components/admin/projects-manager';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  await requireAdmin();

  let projects: Project[] = defaultProjects;
  try {
    const fetched = await getAdminProjects();
    if (fetched && fetched.length > 0) {
      projects = fetched;
    }
  } catch {
    // Graceful fallback
  }

  return <ProjectsManager initialProjects={projects} />;
}
