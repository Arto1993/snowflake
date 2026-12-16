import createMDX from '@next/mdx';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  output: 'export',
  // Emits /hy/index.html style files, which Firebase Hosting serves directly.
  trailingSlash: true,
  images: { unoptimized: true },
  // There is no single root layout (the locale is the first segment), so the 404 is standalone.
  experimental: { globalNotFound: true },
};

// Turbopack needs plugins by name, not as imported functions.
const withMDX = createMDX({ options: { remarkPlugins: ['remark-gfm'] } });

export default createNextIntlPlugin('./src/i18n/request.ts')(withMDX(nextConfig));
