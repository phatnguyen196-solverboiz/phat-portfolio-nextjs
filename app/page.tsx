import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ContactPanel } from '@/components/contact-panel';
import { ProjectCard } from '@/components/project-card';
import { Button } from '@/components/ui/button';
import { profile, projects } from '@/lib/content';
import heroImage from '@/public/images/hero.webp';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  const featuredProjects = projects.filter((project) => project.featured);

  return (
    <>
      <section className="shell hero" aria-labelledby="intro-title">
        <div className="hero-content">
          <p className="hero-role">{profile.headline}</p>
          <h1 id="intro-title">{profile.name}<span aria-hidden="true">.</span></h1>
          <p className="hero-intro">{profile.intro}</p>
          <div className="hero-actions">
            <Button asChild><Link href="/projects">Xem dự án</Link></Button>
            <Button asChild variant="secondary"><Link href="#contact">Liên hệ</Link></Button>
          </div>
        </div>
        <div className="hero-media">
          <Image fill src={heroImage} alt="" loading="eager" fetchPriority="high" sizes="(max-width: 700px) 100vw, (max-width: 1280px) 83vw, 1034px" />
        </div>
      </section>
      {featuredProjects.length > 0 && (
        <section className="shell section featured-section" aria-labelledby="featured-title">
          <div className="section-heading">
            <h2 id="featured-title">Dự án nổi bật</h2>
            <Link href="/projects" className="project-action">Xem tất cả</Link>
          </div>
          <div className="project-grid featured-grid">
            {featuredProjects.map((project) => <ProjectCard key={project.slug} project={project} />)}
          </div>
        </section>
      )}
      <div className="shell section"><ContactPanel /></div>
    </>
  );
}
