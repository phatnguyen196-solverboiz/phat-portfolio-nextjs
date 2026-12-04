import { projects, tagLabels, type Project } from '@/lib/content';
import { normalizeProjectText } from '@/lib/project-filters';

export { projectsHref } from '@/lib/project-filters';

export const projectTags = [...new Set(projects.flatMap((project) => project.tags))];

export function matchProjects(tag: string, query: string): Project[] {
  const words = normalizeProjectText(query).split(/\s+/).filter(Boolean);

  return projects.filter((project) => {
    if (tag && !project.tags.includes(tag)) return false;

    const text = normalizeProjectText([
      project.title,
      project.description,
      project.category,
      ...project.tags.flatMap((item) => [item, tagLabels[item] ?? item]),
    ].join(' '));

    return words.every((word) => text.includes(word));
  });
}
