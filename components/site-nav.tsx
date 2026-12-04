'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const pages = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/about', label: 'About' },
  { href: '/lab', label: 'Lab' },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="site-nav" aria-label="Main navigation">
      {pages.map(({ href, label }) => {
        const isPage = pathname === href;
        const isSection = href !== '/' && pathname.startsWith(href + '/');
        return (
          <Link key={href} href={href} aria-current={isPage ? 'page' : isSection ? 'location' : undefined}>
            {label}
          </Link>
        );
      })}
      <Link href={pathname === '/' || pathname === '/about' ? '#contact' : '/about#contact'}>Contact</Link>
    </nav>
  );
}
