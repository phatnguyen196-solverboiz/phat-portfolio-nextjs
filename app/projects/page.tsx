import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { ProjectCard } from '@/components/project-card';
import { Button } from '@/components/ui/button';
import { profile, tagLabels } from '@/lib/content';
import { maxProjectQueryLength, projectQuery, withProjectFilters } from '@/lib/project-filters';
import { matchProjects, projectTags, projectsHref } from '@/lib/project-search';
import { siteOpenGraph } from '@/lib/site';

const title = 'Dự án';
const description = 'Khám phá các dự án lập trình, dữ liệu và khoa học trong portfolio của Phát.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/projects' },
  openGraph: { ...siteOpenGraph, title: `${title} · ${profile.name}`, description, url: '/projects' },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const requestedTag = firstValue(params.tag) ?? '';
  const tag = projectTags.includes(requestedTag) ? requestedTag : '';
  const query = projectQuery(firstValue(params.q));
  const results = matchProjects(tag, query);
  const hasFilters = Boolean(tag || query);

  return (
    <section className="shell section page-heading project-listing" aria-labelledby="projects-title">
      <div className="catalog-heading">
        <h1 id="projects-title">Dự án</h1>
        <p>Những dự án web, dữ liệu và mô phỏng trong portfolio của mình.</p>
      </div>
      <div className="project-tools">
        <Form action="/projects" role="search" className="project-search">
          <div className="search-field">
            <label htmlFor="project-query">Tìm dự án</label>
            <input key={`${tag}:${query}`} id="project-query" type="search" name="q" defaultValue={query} maxLength={maxProjectQueryLength} placeholder="Ví dụ, phổ quang học" />
          </div>
          {tag && <input type="hidden" name="tag" value={tag} />}
          <Button type="submit">Tìm kiếm</Button>
        </Form>
        <nav aria-label="Lọc dự án theo công nghệ" className="filter-bar">
          {['', ...projectTags].map((item) => (
            <Link key={item} href={projectsHref(item, query)} className="filter-chip" aria-current={item === tag ? 'true' : undefined}>
              {item ? (tagLabels[item] ?? item) : 'Tất cả'}
            </Link>
          ))}
        </nav>
      </div>
      <h2 className="sr-only">Danh sách dự án</h2>
      <div className="catalog-summary">
        <p className="results-count" role="status">{results.length} dự án{query ? ` cho “${query}”` : ''}</p>
        {hasFilters && <Link className="project-action catalog-reset" href="/projects">Xóa bộ lọc</Link>}
      </div>
      {results.length > 0 ? (
        <div className="project-grid">
          {results.map((project) => (
            <ProjectCard key={project.slug} project={project} href={withProjectFilters(`/projects/${project.slug}`, tag, query)} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>Chưa tìm thấy dự án phù hợp.</p>
          <p>Thử từ khóa ngắn hơn hoặc chọn một nhóm công nghệ khác.</p>
        </div>
      )}
    </section>
  );
}
