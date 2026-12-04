import { profile } from '@/lib/content';
import heroImage from '@/public/images/hero.webp';

function getSiteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const previewHost = process.env.VERCEL_URL;

  if (configured) return new URL(configured);
  if (productionHost) return new URL(`https://${productionHost}`);
  if (previewHost) return new URL(`https://${previewHost}`);
  return new URL('http://localhost:3000');
}

export const siteUrl = getSiteUrl();

export const siteOpenGraph = {
  type: 'website' as const,
  locale: 'vi_VN',
  siteName: `${profile.name} · Portfolio cá nhân`,
  images: [{ url: heroImage.src, width: heroImage.width, height: heroImage.height, alt: 'Minh họa lăng kính dưới ánh sáng xanh' }],
};
