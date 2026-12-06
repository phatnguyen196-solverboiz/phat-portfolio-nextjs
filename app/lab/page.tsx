import type { Metadata } from 'next';
import Link from 'next/link';
import { PhysicsLab } from '@/components/physics-lab';
import { Button } from '@/components/ui/button';
import { profile } from '@/lib/content';
import { siteOpenGraph } from '@/lib/site';

const title = 'Signal Bench';
const description = 'Three browser instruments built from first principles: an FFT spectrum analyzer with spectrogram, a series RLC network analyzer and a driven-pendulum phase-space plot.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/lab' },
  openGraph: { ...siteOpenGraph, title: `${title} · ${profile.name}`, description, url: '/lab' },
};

export default function LabPage() {
  return (
    <section className="shell section page-heading" aria-labelledby="lab-title">
      <div className="catalog-heading lab-heading">
        <p className="project-category">Computational physics · Signals · Electronics</p>
        <h1 id="lab-title">Signal Bench</h1>
        <p>
          Three classic electronics-lab instruments rebuilt in TypeScript and Canvas 2D. Every trace is computed live
          from the underlying equations, with no recorded data and no chart library.
        </p>
      </div>
      <PhysicsLab />
      <div className="hero-actions">
        <Button asChild><Link href="/projects">View Projects</Link></Button>
        <Button asChild variant="secondary"><Link href="/about">About &amp; Resume</Link></Button>
      </div>
    </section>
  );
}
