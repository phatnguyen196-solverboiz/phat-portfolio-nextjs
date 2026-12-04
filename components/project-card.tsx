import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { tagLabels, type Project } from '@/lib/content';

const catalogImageSizes = [
  '(max-width: 700px) calc(100vw - 2rem - 2px)',
  '(max-width: 850px) calc((100vw - 2.5rem - clamp(1rem, 2vw, 1.5rem)) / 2 - 2px)',
  'calc((min(100vw - 4rem, 76rem) - clamp(1rem, 2vw, 1.5rem)) / 2 - 2px)',
].join(', ');

type ProjectCardProps = { project: Project; href?: string; imageSizes?: string };

export function ProjectCard({
  project,
  href = `/projects/${project.slug}`,
  imageSizes = catalogImageSizes,
}: ProjectCardProps) {
  return (
    <Card>
      <div className="project-image">
        <Image
          fill
          src={project.image}
          alt={project.imageAlt}
          sizes={imageSizes}
        />
      </div>
      <CardContent>
        <div className="project-meta">
          <p className="project-category">{project.category}</p>
          <span className="project-year">{project.year}</span>
        </div>
        <h3><Link className="project-title-link" href={href}>{project.title}</Link></h3>
        <p>{project.description}</p>
        <ul className="tag-list" aria-label="Technologies">
          {project.tags.map((tag) => <li className="tag" key={tag}>{tagLabels[tag] ?? tag}</li>)}
        </ul>
      </CardContent>
    </Card>
  );
}
