'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const pages = [
  { href: '/', label: 'Trang chủ' },
  { href: '/projects', label: 'Dự án' },
  { href: '/about', label: 'Giới thiệu' },
  { href: '/lab', label: 'Mô phỏng' },
];

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="site-nav" aria-label="Điều hướng chính">
      {pages.map(({ href, label }) => {
        const isPage = pathname === href;
        const isSection = href !== '/' && pathname.startsWith(href + '/');
        return (
          <Link key={href} href={href} aria-current={isPage ? 'page' : isSection ? 'location' : undefined}>
            {label}
          </Link>
        );
      })}
      <Link href={pathname === '/' || pathname === '/about' ? '#contact' : '/about#contact'}>Liên hệ</Link>
    </nav>
  );
}
