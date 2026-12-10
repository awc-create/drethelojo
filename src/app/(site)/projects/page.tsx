import ProjectsClient from './ProjectsClient';
import { getContent } from '@/lib/content';

export default async function ProjectsPage() {
  const projects = await getContent('projects');
  return <ProjectsClient initialProjects={projects} />;
}
