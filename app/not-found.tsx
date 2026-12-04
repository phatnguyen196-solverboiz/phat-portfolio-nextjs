import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <section className="shell section page-heading not-found-page">
      <h1>Page not found</h1>
      <p>Check the URL or browse the project catalog.</p>
      <div className="hero-actions">
        <Button asChild><Link href="/projects">View Projects</Link></Button>
      </div>
    </section>
  );
}
