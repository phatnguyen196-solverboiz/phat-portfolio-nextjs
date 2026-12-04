import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ContactPanel } from '@/components/contact-panel';
import { ProjectCard } from '@/components/project-card';
import { Button } from '@/components/ui/button';
import { profile, projects } from '@/lib/content';
import heroImage from '@/public/images/hero.webp';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const heroSizes = [
  '(max-width: 700px) calc(100vw - 2rem)',
  // On tablets the 3:2 source must cover the 27rem-tall crop.
  '(max-width: 850px) max(40.5rem, calc(85vw - 2.125rem))',
  'min(calc(85vw - 3.4rem), 64.6rem)',
].join(', ');

const primaryFeaturedSizes = [
  '(max-width: 700px) calc(100vw - 2rem - 2px)',
  '(max-width: 850px) calc((100vw - 2.5rem - 2px) / 2)',
  '(max-width: 979px) calc((100vw - 4rem - 2px) / 2)',
  'calc((min(100vw - 4rem, 76rem) - clamp(1rem, 2vw, 1.5rem)) * 0.517 - 2px)',
].join(', ');

const compactFeaturedSizes = [
  '(max-width: 700px) calc(100vw - 2rem - 2px)',
  '(max-width: 850px) calc((100vw - 2.5rem - clamp(1rem, 2vw, 1.5rem)) / 2 - 2px)',
  '(max-width: 979px) calc((100vw - 4rem - clamp(1rem, 2vw, 1.5rem)) / 2 - 2px)',
  'calc((min(100vw - 4rem, 76rem) - clamp(1rem, 2vw, 1.5rem)) * 0.169)',
].join(', ');

export default function HomePage() {
  const featuredProjects = projects.filter((project) => project.featured);
  const hasFeaturedLayout = featuredProjects.length === 3;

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
          <Image fill src={heroImage} alt="" loading="eager" fetchPriority="high" sizes={heroSizes} />
        </div>
      </section>
      {featuredProjects.length > 0 && (
        <section className="shell section featured-section" aria-labelledby="featured-title">
          <div className="section-heading">
            <h2 id="featured-title">Dự án nổi bật</h2>
            <Link href="/projects" className="project-action">Xem tất cả</Link>
          </div>
          <ul className="project-grid featured-grid" role="list">
            {featuredProjects.map((project, index) => (
              <li key={project.slug}>
                <ProjectCard
                  project={project}
                  imageSizes={hasFeaturedLayout
                    ? (index === 0 ? primaryFeaturedSizes : compactFeaturedSizes)
                    : undefined}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="shell section"><ContactPanel /></div>
    </>
  );
}
