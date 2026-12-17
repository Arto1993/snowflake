import type { MetadataRoute } from 'next';
import { SITE_NAME } from '@/lib/site';
import { BAR_COLOR } from '@/lib/theme';

/** Lets a phone add the site to its home screen and open it without the browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME}. SnowPro Core`,
    short_name: SITE_NAME,
    description: 'SnowPro Core COF-C03: lessons, quizzes and mock exams in Armenian, Russian and English.',
    // The root page sends everyone on to their language.
    start_url: '/',
    display: 'standalone',
    background_color: '#f4f7f8',
    theme_color: BAR_COLOR.light,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
