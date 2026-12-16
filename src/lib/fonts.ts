import { Google_Sans, JetBrains_Mono } from 'next/font/google';

/** One family that covers Armenian, Cyrillic and Latin, so mixed-language lines keep one look. */
export const googleSans = Google_Sans({
  subsets: ['armenian', 'cyrillic', 'latin'],
  variable: '--font-google-sans',
  display: 'swap',
});

/** Code is SQL in Latin letters in every language. */
export const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-code',
  display: 'swap',
});
