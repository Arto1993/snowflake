
import createMDX from '@next/mdx';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  // Firebase App Hosting manages the server build output.
  // Do not use output: 'export' here.

  trailingSlash: true,
  images: { unoptimized: true },

  experimental: {
    globalNotFound: true,
  },
};

const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-gfm'],
  },
});

export default createNextIntlPlugin('./src/i18n/request.ts')(
  withMDX(nextConfig)
);
