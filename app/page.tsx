import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { ContactPanel } from '@/components/contact-panel';
import { GitHubRepos } from '@/components/github-repos';
import { ArrowRightIcon, DownloadIcon } from '@/components/icons';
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
          <p className="hero-status">
            <span className="status-dot" aria-hidden="true" />
            {profile.status}
          </p>
          <p className="hero-role">{profile.eyebrow}</p>
          <h1 id="intro-title">{profile.name}<span aria-hidden="true">.</span></h1>
          <p className="hero-intro">{profile.intro}</p>
          <div className="hero-actions">
            <Button asChild>
              <Link href="/projects">
                View Projects
                <ArrowRightIcon size={15} />
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <a href={profile.cvUrl} download={profile.cvFileName}>
                <DownloadIcon size={15} />
                Download AI Engineer CV
              </a>
            </Button>
            <Button asChild variant="secondary"><Link href="#contact">Contact</Link></Button>
          </div>
          <dl className="hero-highlights">
            {profile.highlights.map(({ value, label }) => (
              <div className="hero-highlight-item" key={label}>
                <dt>{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hero-media">
          <Image fill src={heroImage} alt="" loading="eager" fetchPriority="high" sizes={heroSizes} />
        </div>
      </section>
      {featuredProjects.length > 0 && (
        <section className="shell section featured-section" aria-labelledby="featured-title">
          <div className="section-heading">
            <h2 id="featured-title">Featured Projects</h2>
            <Link href="/projects" className="project-action">View all ({projects.length})</Link>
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
      <Suspense fallback={null}>
        <GitHubRepos />
      </Suspense>
      <div className="shell section"><ContactPanel /></div>
    </>
  );
}
