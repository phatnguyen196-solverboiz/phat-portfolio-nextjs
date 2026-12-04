import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  images: {
    // Compact cards and narrow viewports need candidates below Next.js's default 640px.
    imageSizes: [160, 192, 224, 256, 288],
    deviceSizes: [320, 360, 480, 640, 720, 800, 960, 1080, 1200, 1536],
  },
};

export default config;
