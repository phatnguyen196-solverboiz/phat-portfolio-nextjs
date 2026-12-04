import { projects, tagLabels } from '@/lib/content';
import { filterCatalog } from '@/lib/project-filters';

export { projectsHref } from '@/lib/project-filters';

export const projectTags = [...new Set(projects.flatMap((project) => project.tags))];

export function getProjectCatalog(tag: string, query: string) {
  return filterCatalog(projects, tag, query, tagLabels);
}
