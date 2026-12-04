import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { profile } from '@/lib/content';
import { siteUrl } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: `${profile.name} · Portfolio cá nhân`, template: `%s · ${profile.name}` },
  description: profile.intro,
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: `${profile.name} · Portfolio cá nhân`,
    title: `${profile.name} · Portfolio cá nhân`,
    description: profile.intro,
    images: [{ url: '/images/hero.webp', alt: 'Minh họa portfolio của Phát' }],
  },
};

const themeScript = `(() => {
  let theme;
  try { theme = localStorage.getItem('theme'); } catch {}
  if (theme !== 'dark' && theme !== 'light') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <a className="skip-link" href="#main-content">Đến nội dung chính</a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
