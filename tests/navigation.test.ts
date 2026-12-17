import { expect, it } from 'vitest';
import { sectionOf } from '@/components/navigation';

it.each([
  ['/course/', 'course'],
  ['/course/1-4/2/', 'course'],
  ['/diagnostic/', 'course'],
  ['/domain/3/', 'course'],
  ['/exam/a/', 'exam'],
  ['/dashboard/', 'progress'],
  ['/review/', 'progress'],
  ['/statistics/', 'progress'],
  ['/admin/', 'profile'],
  ['/sign-up/', 'signIn'],
  ['/', null],
  ['/courses/', null],
])('%s belongs to %s', (path, section) => expect(sectionOf(path)).toBe(section));
