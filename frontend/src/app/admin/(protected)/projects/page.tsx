import { redirect } from 'next/navigation';
import { ApiError, getAdminProjects } from '@/lib/api';
import { defaultProjects, type Project } from '@/lib/types';
import { ProjectsManager } from '@/components/admin/projects-manager';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  let projects: Project[] = defaultProjects;
  try {
    const fetched = await getAdminProjects();
    if (fetched && fetched.length > 0) {
      projects = fetched;
    }
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      redirect('/admin/login');
    }
  }

  return <ProjectsManager initialProjects={projects} />;
}
