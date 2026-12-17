import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  setLogLevel,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let env: RulesTestEnvironment;

const as = (uid: string) => env.authenticatedContext(uid).firestore();
const visitor = () => env.unauthenticatedContext().firestore();

const newProfile = (changes: object = {}) => ({
  displayName: 'Ani',
  locale: 'hy',
  examDate: null,
  createdAt: serverTimestamp(),
  lastActiveAt: serverTimestamp(),
  ...changes,
});

const newAttempt = (changes: object = {}) => ({
  kind: 'module',
  module: '1.4',
  startedAt: 1,
  seconds: 90,
  answers: [{ id: '1.4-01', chosen: ['a'], right: true }],
  right: 1,
  total: 1,
  finishedAt: serverTimestamp(),
  ...changes,
});

const newExam = (changes: object = {}) => {
  const { module: _, ...common } = newAttempt();
  return { ...common, kind: 'exam', exam: 'a', domains: { 1: { right: 1, total: 1 } }, ...changes };
};

beforeAll(async () => {
  setLogLevel('silent');
  env = await initializeTestEnvironment({
    projectId: 'demo-snowpro',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, 'users/ani'), newProfile());
    await setDoc(doc(db, 'users/ani/attempts/first'), { score: 60 });
    await setDoc(doc(db, 'userStats/ani'), { modules: {}, updatedAt: serverTimestamp() });
    await setDoc(doc(db, 'admins/boss'), {});
  });
});

afterAll(() => env.cleanup());

describe('profile', () => {
  it('can be created by its owner', async () => {
    await assertSucceeds(setDoc(doc(as('karen'), 'users/karen'), newProfile()));
  });

  it('cannot be created for someone else or without signing in', async () => {
    await assertFails(setDoc(doc(as('karen'), 'users/maria'), newProfile()));
    await assertFails(setDoc(doc(visitor(), 'users/maria'), newProfile()));
  });

  it.each([
    ['an unknown field', { role: 'admin' }],
    ['an unsupported language', { locale: 'de' }],
    ['a malformed exam date', { examDate: '16.12.2026' }],
    ['a very long name', { displayName: 'a'.repeat(81) }],
    ['a backdated creation time', { createdAt: Timestamp.fromMillis(0) }],
  ])('is rejected with %s', async (_, change) => {
    await assertFails(setDoc(doc(as('karen'), 'users/karen'), newProfile(change)));
  });

  it('lets the owner change settings but not the creation time', async () => {
    const ref = doc(as('ani'), 'users/ani');
    await assertSucceeds(updateDoc(ref, { locale: 'ru', examDate: '2027-02-01' }));
    await assertSucceeds(updateDoc(ref, { lastActiveAt: serverTimestamp() }));
    await assertFails(updateDoc(ref, { createdAt: serverTimestamp() }));
  });

  it('is hidden from other users and visitors', async () => {
    await assertSucceeds(getDoc(doc(as('ani'), 'users/ani')));
    await assertFails(getDoc(doc(as('karen'), 'users/ani')));
    await assertFails(getDoc(doc(visitor(), 'users/ani')));
    await assertFails(getDocs(collection(as('karen'), 'users')));
  });

  it('can be deleted only by its owner', async () => {
    await assertFails(deleteDoc(doc(as('karen'), 'users/ani')));
    await assertFails(deleteDoc(doc(as('boss'), 'users/ani')));
    await assertSucceeds(deleteDoc(doc(as('ani'), 'users/ani')));
  });
});

describe('attempts', () => {
  it('can be added and erased, but never edited', async () => {
    const db = as('ani');
    await assertSucceeds(setDoc(doc(db, 'users/ani/attempts/second'), newAttempt()));
    await assertFails(updateDoc(doc(db, 'users/ani/attempts/first'), { score: 100 }));
    await assertSucceeds(deleteDoc(doc(db, 'users/ani/attempts/first')));
  });

  it.each([
    ['more right answers than questions', { right: 2 }],
    ['a total that does not match the answers', { total: 5 }],
    ['an unknown module', { module: '9.9' }],
    ['a made-up finish time', { finishedAt: Timestamp.fromMillis(0) }],
    ['an unknown field', { note: 'x' }],
  ])('are rejected with %s', async (_, change) => {
    await assertFails(setDoc(doc(as('ani'), 'users/ani/attempts/bad'), newAttempt(change)));
  });

  it('can be a mock exam', async () => {
    await assertSucceeds(setDoc(doc(as('ani'), 'users/ani/attempts/exam'), newExam()));
  });

  it.each([
    ['an unknown exam', { exam: 'z' }],
    ['an unknown domain', { domains: { 9: { right: 1, total: 1 } } }],
    ['the fields of a module quiz', { module: '1.4' }],
    ['more right answers than questions', { right: 2 }],
  ])('of a mock exam are rejected with %s', async (_, change) => {
    await assertFails(setDoc(doc(as('ani'), 'users/ani/attempts/bad'), newExam(change)));
  });

  it.each([
    ['a domain test', { kind: 'domain', domain: '3' }],
    ['the diagnostic test', { kind: 'diagnostic' }],
    ['a review', { kind: 'review' }],
  ])('can be %s', async (_, fields) => {
    const { module: __, ...common } = newAttempt();
    await assertSucceeds(setDoc(doc(as('ani'), 'users/ani/attempts/new'), { ...common, ...fields }));
  });

  it.each([
    ['an unknown kind', { kind: 'other' }],
    ['a domain test without a domain', { kind: 'domain' }],
    ['an unknown domain', { kind: 'domain', domain: '6' }],
    ['a review with a domain', { kind: 'review', domain: '1' }],
  ])('are rejected with %s', async (_, fields) => {
    const { module: __, ...common } = newAttempt();
    await assertFails(setDoc(doc(as('ani'), 'users/ani/attempts/bad'), { ...common, ...fields }));
  });

  it('are closed to other users', async () => {
    await assertFails(getDoc(doc(as('karen'), 'users/ani/attempts/first')));
    await assertFails(setDoc(doc(as('karen'), 'users/ani/attempts/fake'), newAttempt()));
  });
});

describe('stats', () => {
  const stats = { lessons: { '1.4.1': serverTimestamp() }, updatedAt: serverTimestamp() };

  it('can be written only by their owner', async () => {
    await assertSucceeds(setDoc(doc(as('ani'), 'userStats/ani'), stats, { merge: true }));
    await assertFails(setDoc(doc(as('karen'), 'userStats/ani'), stats, { merge: true }));
  });

  it('can record a finished domain test, but only of a real domain', async () => {
    const ref = doc(as('ani'), 'userStats/ani');
    const updatedAt = serverTimestamp();
    await assertSucceeds(setDoc(ref, { domains: { 2: updatedAt }, updatedAt }, { merge: true }));
    await assertFails(setDoc(ref, { domains: { 7: updatedAt }, updatedAt }, { merge: true }));
  });

  it('are rejected with an unknown field', async () => {
    await assertFails(setDoc(doc(as('karen'), 'userStats/karen'), { ...stats, rank: 1 }));
  });
});

describe('review plan', () => {
  it('is one document of its owner', async () => {
    const items = { items: { '1.4-07': { box: 1 } } };
    await assertSucceeds(setDoc(doc(as('ani'), 'users/ani/review/questions'), items));
    await assertFails(setDoc(doc(as('ani'), 'users/ani/review/other'), items));
    await assertFails(setDoc(doc(as('karen'), 'users/ani/review/questions'), items));
  });
});

describe('admins', () => {
  it('can read users, attempts and stats, but not change them', async () => {
    const db = as('boss');
    await assertSucceeds(getDocs(collection(db, 'users')));
    await assertSucceeds(getDocs(collection(db, 'userStats')));
    await assertSucceeds(getDoc(doc(db, 'users/ani/attempts/first')));
    await assertFails(updateDoc(doc(db, 'users/ani'), { locale: 'en' }));
    await assertFails(setDoc(doc(db, 'userStats/ani'), { updatedAt: serverTimestamp() }));
  });

  it('can check their own appointment, and nobody else’s', async () => {
    await assertSucceeds(getDoc(doc(as('boss'), 'admins/boss')));
    await assertSucceeds(getDoc(doc(as('ani'), 'admins/ani')));
    await assertFails(getDoc(doc(as('ani'), 'admins/boss')));
  });

  it('cannot be appointed from a client', async () => {
    await assertFails(setDoc(doc(as('karen'), 'admins/karen'), {}));
    await assertFails(setDoc(doc(as('boss'), 'admins/karen'), {}));
    await assertFails(getDocs(collection(as('karen'), 'admins')));
  });
});

it('keeps unknown collections closed', async () => {
  await assertFails(getDoc(doc(as('ani'), 'secrets/one')));
  await assertFails(setDoc(doc(as('ani'), 'secrets/one'), { a: 1 }));
});
