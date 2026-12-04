import type { MetadataRoute } from 'next';
import { projects } from '@/lib/content';
import { siteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/about', '/projects', '/lab', ...projects.map(({ slug }) => `/projects/${slug}`)];
  return paths.map((path) => ({ url: new URL(path, siteUrl).href }));
}
