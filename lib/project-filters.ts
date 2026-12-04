export const maxProjectQueryLength = 100;

export function projectQuery(value = '') {
  return value.trim().slice(0, maxProjectQueryLength);
}

export function normalizeProjectText(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').trim();
}

export function withProjectFilters(pathname: string, tag = '', query = '') {
  const params = new URLSearchParams();
  if (tag) params.set('tag', tag);
  if (query) params.set('q', query);
  return params.size ? `${pathname}?${params}` : pathname;
}

export function projectsHref(tag = '', query = '') {
  return withProjectFilters('/projects', tag, query);
}
