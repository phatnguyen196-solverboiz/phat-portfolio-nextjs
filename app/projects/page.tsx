import type { Metadata } from 'next';
import { CatalogControls } from '@/components/catalog-controls';
import { ProjectCard } from '@/components/project-card';
import { profile, tagLabels } from '@/lib/content';
import { projectQuery, withProjectFilters } from '@/lib/project-filters';
import { getProjectCatalog, projectTags } from '@/lib/project-search';
import { siteOpenGraph } from '@/lib/site';
import '../catalog-feedback.css';

const title = 'Projects';
const description =
  'Applied AI systems (RAG, Text-to-SQL, Voice Agent), data pipelines, ESP32 firmware, and web projects by Nguyen Trong Phat.';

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
    { value: '', label: 'All', count: total },
    ...projectTags.map((value) => ({ value, label: tagLabels[value] ?? value, count: tagCounts[value] ?? 0 })),
  ];

  return (
    <section className="shell section page-heading project-listing" aria-labelledby="projects-title">
      <div className="catalog-heading">
        <h1 id="projects-title">Projects</h1>
        <p>Applied AI systems, data analytics, ESP32 embedded labs, and web applications published on GitHub.</p>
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
            <p>No matching projects found.</p>
            <p>Try a shorter keyword or choose another technology filter.</p>
          </div>
        )}
      </CatalogControls>
    </section>
  );
}
