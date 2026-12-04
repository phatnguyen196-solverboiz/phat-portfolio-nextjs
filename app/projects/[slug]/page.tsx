import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ExternalLinkIcon } from '@/components/icons';
import { ProjectContextLink } from '@/components/project-context-link';
import { Button } from '@/components/ui/button';
import { profile, projects, tagLabels, type Project } from '@/lib/content';
import { normalizeProjectText, projectsHref } from '@/lib/project-filters';
import { siteOpenGraph } from '@/lib/site';

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function resolveProject(params: ProjectPageProps['params']) {
  const { slug } = await params;
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = await resolveProject(params);
  const url = `/projects/${project.slug}`;
  const title = `${project.title} · ${profile.name}`;
  const images = [{ url: project.image, alt: project.imageAlt || `Illustration for ${project.title}` }];

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: url },
    openGraph: { ...siteOpenGraph, title, description: project.description, type: 'article', url, images },
    twitter: { card: 'summary_large_image', title, description: project.description, images },
  };
}

function articleSections(sections: Project['sections']) {
  const ids = new Set<string>();

  return sections.map((section) => {
    const slug = normalizeProjectText(section.title).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'section';
    let id = slug;
    for (let suffix = 2; ids.has(id); suffix += 1) id = `${slug}-${suffix}`;
    ids.add(id);
    return { ...section, id };
  });
}

function relatedProjects(project: Project) {
  return projects
    .filter((candidate) => candidate.slug !== project.slug)
    .map((candidate) => ({
      project: candidate,
      sharedTags: candidate.tags.filter((tag) => project.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.sharedTags - a.sharedTags)
    .filter(({ sharedTags }) => sharedTags > 0)
    .slice(0, 2)
    .map((match) => match.project);
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = await resolveProject(params);
  const sections = articleSections(project.sections);
  const related = relatedProjects(project);

  return (
    <article className="shell section detail-article" aria-labelledby="detail-title">
      <header className="detail-intro">
        <ProjectContextLink className="project-action detail-back" href="/projects">Back to projects</ProjectContextLink>
        <div className="project-meta">
          <p className="project-category">{project.category}</p>
          <span className="project-year">{project.year}</span>
        </div>
        <h1 id="detail-title">{project.title}</h1>
        <p>{project.description}</p>
        <ul className="tag-list" aria-label="Technologies">
          {project.tags.map((tag) => (
            <li key={tag}><Link className="tag" href={projectsHref(tag)}>{tagLabels[tag] ?? tag}</Link></li>
          ))}
        </ul>
      </header>
      <figure className="detail-figure">
        <div className="project-image detail-image">
          <Image
            fill
            src={project.image}
            alt={project.imageAlt}
            sizes="(max-width: 700px) calc(100vw - 2rem - 2px), (max-width: 850px) calc(100vw - 2.5rem - 2px), calc(min(100vw - 4rem, 64rem) - 2px)"
            preload
          />
        </div>
        <figcaption>Project illustration</figcaption>
      </figure>
      <div className="detail-reading">
        {sections.length > 1 && (
          <nav className="detail-toc" aria-labelledby="detail-toc-title">
            <p id="detail-toc-title">On this page</p>
            <ul>
              {sections.map(({ id, title }) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}
            </ul>
          </nav>
        )}
        <div className="detail-copy">
          {project.highlights.length > 0 && (
            <div className="detail-highlights">
              <h2>Key Highlights & Benchmarks</h2>
              <ul>
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {sections.map(({ id, title, body }, index) => (
            <section key={id} className="detail-section" id={id}>
              <h2>
                <span className="detail-step">{String(index + 1).padStart(2, '0')}</span>
                {title}
              </h2>
              <p>{body}</p>
            </section>
          ))}
          {project.link && (
            <Button asChild variant="secondary">
              <a href={project.link.url} target="_blank" rel="noopener noreferrer">
                {project.link.label}
                <ExternalLinkIcon size={15} />
              </a>
            </Button>
          )}
        </div>
      </div>
      {related.length > 0 && (
        <section className="detail-related" aria-labelledby="related-title">
          <h2 id="related-title">Related Projects</h2>
          <ul className="detail-related-grid">
            {related.map((item) => (
              <li key={item.slug}>
                <ProjectContextLink className="detail-related-card" href={`/projects/${item.slug}`}>
                  <span className="project-category" aria-hidden="true">{item.category}</span>
                  <strong>{item.title}</strong>
                </ProjectContextLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
