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
