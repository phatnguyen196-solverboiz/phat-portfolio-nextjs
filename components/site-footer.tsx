import Link from 'next/link';
import { profile } from '@/lib/content';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <Link href="/" className="site-brand">{profile.name}</Link>
        <div className="footer-links"><a href={profile.githubUrl}>GitHub</a><a href={profile.linkedinUrl}>LinkedIn</a></div>
      </div>
    </footer>
  );
}
