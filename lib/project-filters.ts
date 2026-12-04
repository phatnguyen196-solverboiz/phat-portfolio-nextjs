export const maxProjectQueryLength = 100;

export function projectQuery(value = '') {
  return value.trim().slice(0, maxProjectQueryLength);
}

export function normalizeProjectText(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').trim();
}

type CatalogItem = { title: string; description: string; category: string; tags: readonly string[] };

export function filterCatalog<T extends CatalogItem>(
  items: readonly T[],
  tag: string,
  query: string,
  labels: Readonly<Record<string, string>>,
) {
  const words = normalizeProjectText(query).split(/\s+/).filter(Boolean);
  const matchingText = items.filter((item) => {
    if (!words.length) return true;
    const text = normalizeProjectText([
      item.title,
      item.description,
      item.category,
      ...item.tags.flatMap((key) => [key, labels[key] ?? key]),
    ].join(' '));
    return words.every((word) => text.includes(word));
  });

  const counts = new Map<string, number>();
  for (const item of matchingText) {
    for (const key of new Set(item.tags)) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return {
    results: tag ? matchingText.filter((item) => item.tags.includes(tag)) : matchingText,
    total: matchingText.length,
    tagCounts: Object.fromEntries(counts),
  };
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
