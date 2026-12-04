import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { profile } from '@/lib/content';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell nav-inner">
        <Link href="/" className="site-brand" aria-label="Trang chủ">{profile.name}<span aria-hidden="true">.</span></Link>
        <nav className="site-nav" aria-label="Điều hướng chính">
          <Link href="/about">Giới thiệu</Link>
          <Link href="/projects">Dự án</Link>
          <Link href="/about#contact">Liên hệ</Link>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
