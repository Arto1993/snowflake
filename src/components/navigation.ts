/** Which part of the site a page belongs to, so the right tab or menu item is lit. */
export type Section = 'course' | 'exam' | 'progress' | 'profile' | 'signIn';

const sections: [Section, RegExp][] = [
  ['course', /^\/(course|diagnostic|domain)(\/|$)/],
  ['exam', /^\/exam(\/|$)/],
  ['progress', /^\/(dashboard|statistics|review)(\/|$)/],
  ['profile', /^\/(profile|admin)(\/|$)/],
  ['signIn', /^\/(sign-in|sign-up|reset-password)(\/|$)/],
];

/** `pathname` is without the language, as `usePathname` from next-intl gives it. */
export const sectionOf = (pathname: string): Section | null =>
  sections.find(([, pattern]) => pattern.test(pathname))?.[0] ?? null;
