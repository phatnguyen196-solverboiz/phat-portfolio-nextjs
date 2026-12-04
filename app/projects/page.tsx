import type { Metadata } from 'next';
import Link from 'next/link';
import { ProjectCard } from '@/components/project-card';
import { Button } from '@/components/ui/button';
import { profile, tagLabels } from '@/lib/content';
import { matchProjects, projectTags, projectsHref } from '@/lib/project-search';

const title = 'Dự án';
const description = 'Khám phá các dự án lập trình, dữ liệu và khoa học trong portfolio của Phát.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/projects' },
  openGraph: { title: `${title} · ${profile.name}`, description, url: '/projects' },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const requestedTag = firstValue(params.tag) ?? '';
  const tag = projectTags.includes(requestedTag) ? requestedTag : '';
  const query = firstValue(params.q)?.trim().slice(0, 100) ?? '';
  const results = matchProjects(tag, query);

  return (
    <section className="shell section page-heading project-listing" aria-labelledby="projects-title">
      <h1 id="projects-title">Dự án</h1>
      <p>Những dự án web, dữ liệu và mô phỏng trong portfolio của mình.</p>
      <div className="project-tools">
        <form action="/projects" method="get" role="search" className="project-search">
          <div>
            <label htmlFor="project-query">Tìm dự án</label>
            <input key={query} id="project-query" type="search" name="q" defaultValue={query} maxLength={100} placeholder="Ví dụ, phổ quang học" />
          </div>
          {tag && <input type="hidden" name="tag" value={tag} />}
          <Button type="submit">Tìm kiếm</Button>
        </form>
        <nav aria-label="Lọc dự án theo công nghệ" className="filter-bar">
          {['', ...projectTags].map((item) => (
            <Link key={item} href={projectsHref(item, query)} className="filter-chip" aria-current={item === tag ? 'true' : undefined}>
              {item ? (tagLabels[item] ?? item) : 'Tất cả'}
            </Link>
          ))}
        </nav>
      </div>
      <h2 className="sr-only">Danh sách dự án</h2>
      <p className="results-count">{results.length} dự án</p>
      {results.length > 0 ? (
        <div className="project-grid">
          {results.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
      ) : (
        <div className="empty-state">
          <p>Chưa tìm thấy dự án phù hợp.</p>
          <Link className="project-action" href="/projects">Xóa bộ lọc</Link>
        </div>
      )}
    </section>
  );
}
