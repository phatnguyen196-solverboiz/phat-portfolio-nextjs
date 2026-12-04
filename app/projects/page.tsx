import type { Metadata } from 'next';
import { CatalogControls } from '@/components/catalog-controls';
import { ProjectCard } from '@/components/project-card';
import { profile, tagLabels } from '@/lib/content';
import { projectQuery, withProjectFilters } from '@/lib/project-filters';
import { getProjectCatalog, projectTags } from '@/lib/project-search';
import { siteOpenGraph } from '@/lib/site';
import '../catalog-feedback.css';

const title = 'Dự án';
const description =
  'Khám phá các dự án AI (RAG, Text-to-SQL, Voice Agent), dữ liệu, nhúng ESP32 và web của Nguyễn Trọng Phát.';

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
  const { results, tagCounts, total } = getProjectCatalog(tag, query);
  const filters = [
    { value: '', label: 'Tất cả', count: total },
    ...projectTags.map((value) => ({ value, label: tagLabels[value] ?? value, count: tagCounts[value] ?? 0 })),
  ];

  return (
    <section className="shell section page-heading project-listing" aria-labelledby="projects-title">
      <div className="catalog-heading">
        <h1 id="projects-title">Dự án</h1>
        <p>Các dự án AI ứng dụng, phân tích dữ liệu, nhúng ESP32 và phát triển web đã công bố trên GitHub.</p>
      </div>
      <CatalogControls tag={tag} query={query} filters={filters} resultCount={results.length}>
        {results.length > 0 ? (
          <ul className="project-grid" role="list">
            {results.map((project) => (
              <li key={project.slug}>
                <ProjectCard project={project} href={withProjectFilters(`/projects/${project.slug}`, tag, query)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <p>Chưa tìm thấy dự án phù hợp.</p>
            <p>Thử từ khóa ngắn hơn hoặc chọn một nhóm công nghệ khác.</p>
          </div>
        )}
      </CatalogControls>
    </section>
  );
}
