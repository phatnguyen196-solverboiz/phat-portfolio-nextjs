import Link from 'next/link';
import { profile } from '@/lib/content';

export function SiteFooter() {
  return (
    <footer className="site-footer no-print">
      <div className="shell footer-inner">
        <div className="footer-brand-group">
          <Link href="/" className="site-brand">{profile.name}</Link>
          <span className="footer-copy">© 2026 · Engineering Physics, HCMUS</span>
        </div>
        <div className="footer-links">
          <Link href="/projects">Projects</Link>
          <Link href="/about">About</Link>
          <Link href="/lab">Lab</Link>
          <a href={profile.cvUrl} download={profile.cvFileName}>Download CV</a>
          <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>
    </footer>
  );
}
