import { projects, tagLabels, type Project } from '@/lib/content';

export const projectTags = [...new Set(projects.flatMap((project) => project.tags))];

function normalizeSearch(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').trim();
}

export function matchProjects(tag: string, query: string): Project[] {
  const words = normalizeSearch(query).split(/\s+/).filter(Boolean);

  return projects.filter((project) => {
    if (tag && !project.tags.includes(tag)) return false;

    const text = normalizeSearch([
      project.title,
      project.description,
      project.category,
      ...project.tags.flatMap((item) => [item, tagLabels[item] ?? item]),
    ].join(' '));

    return words.every((word) => text.includes(word));
  });
}

export function projectsHref(tag = '', query = '') {
  const params = new URLSearchParams();
  if (tag) params.set('tag', tag);
  if (query) params.set('q', query);
  return params.size ? `/projects?${params}` : '/projects';
}
