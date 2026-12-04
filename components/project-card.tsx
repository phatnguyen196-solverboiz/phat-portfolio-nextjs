import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { tagLabels, type Project } from '@/lib/content';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card>
      <div className="project-image">
        <Image
          fill
          src={project.image}
          alt={project.imageAlt}
          sizes="(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 540px"
        />
      </div>
      <CardContent>
        <p className="project-category">{project.category}</p>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <ul className="tag-list" aria-label="Công nghệ">
          {project.tags.map((tag) => <li className="tag" key={tag}>{tagLabels[tag] ?? tag}</li>)}
        </ul>
        <Link className="project-action" href={`/projects/${project.slug}`} aria-label={`Xem dự án ${project.title}`}>
          Xem dự án
        </Link>
      </CardContent>
    </Card>
  );
}
