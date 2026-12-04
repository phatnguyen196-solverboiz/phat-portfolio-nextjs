import type { Metadata } from 'next';
import Link from 'next/link';
import { PhysicsLab } from '@/components/physics-lab';
import { Button } from '@/components/ui/button';
import { profile } from '@/lib/content';
import { siteOpenGraph } from '@/lib/site';

const title = 'Simulation Lab';
const description = 'Interactive nonlinear simple pendulum simulation integrated in real time with React, TypeScript, and SVG.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/lab' },
  openGraph: { ...siteOpenGraph, title: `${title} · ${profile.name}`, description, url: '/lab' },
};

export default function LabPage() {
  return (
    <section className="shell section page-heading" aria-labelledby="lab-title">
      <div className="catalog-heading" style={{ marginBottom: '1.75rem' }}>
        <p className="project-category">Computational Physics & Web Interaction</p>
        <h1 id="lab-title">Simple Pendulum Lab</h1>
        <p>
          Nonlinear pendulum ODE integrated in real time via RK2 midpoint integration with live SVG θ(t) angle plotting.
        </p>
      </div>
      <PhysicsLab />
      <div className="hero-actions">
        <Button asChild><Link href="/projects">View Projects</Link></Button>
        <Button asChild variant="secondary"><Link href="/about">About & Resume</Link></Button>
      </div>
    </section>
  );
}
