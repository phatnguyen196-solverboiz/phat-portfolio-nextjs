import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { profile, projects, tagLabels } from '@/lib/content';
import { projectsHref } from '@/lib/project-search';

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
  const images = [{ url: project.image, alt: project.imageAlt || `Minh họa dự án ${project.title}` }];

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: url },
    openGraph: { title, description: project.description, type: 'article', url, images },
    twitter: { card: 'summary_large_image', title, description: project.description, images },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = await resolveProject(params);
  const related = projects
    .filter((candidate) => candidate.slug !== project.slug && candidate.tags.some((tag) => project.tags.includes(tag)))
    .slice(0, 2);

  return (
    <article className="shell section detail-article">
      <div className="detail-intro">
        <Link className="project-action" href="/projects">Tất cả dự án</Link>
        <p className="project-category">{project.category}</p>
        <h1>{project.title}</h1>
        <p>{project.description}</p>
        <ul className="tag-list" aria-label="Công nghệ">
          {project.tags.map((tag) => (
            <li key={tag}><Link className="tag" href={projectsHref(tag)}>{tagLabels[tag] ?? tag}</Link></li>
          ))}
        </ul>
      </div>
      <div className="project-image detail-image">
        <Image fill src={project.image} alt={project.imageAlt} sizes="(max-width: 900px) 100vw, 900px" preload />
      </div>
      <div className="detail-copy">
        {project.sections.map(({ title, body }) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
        {project.link && <Button asChild variant="secondary"><a href={project.link.url}>{project.link.label}</a></Button>}
        {related.length > 0 && (
          <section>
            <h2>Dự án liên quan</h2>
            <ul className="related-projects">
              {related.map((item) => (
                <li key={item.slug}><Link className="project-action" href={`/projects/${item.slug}`}>{item.title}</Link></li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
