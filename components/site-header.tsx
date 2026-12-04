import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { SiteNav } from '@/components/site-nav';
import { profile } from '@/lib/content';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell nav-inner">
        <Link href="/" className="site-brand">
          <span className="brand-mark" aria-hidden="true">P</span>
          <span>{profile.name}</span>
        </Link>
        <SiteNav />
        <ThemeToggle />
      </div>
    </header>
  );
}
