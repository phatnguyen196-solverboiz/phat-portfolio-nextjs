import Link from 'next/link';
import { profile } from '@/lib/content';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <Link href="/" className="site-brand" aria-label="Về trang chủ">{profile.name}<span aria-hidden="true">.</span></Link>
        <a href={profile.githubUrl}>GitHub</a>
      </div>
    </footer>
  );
}
