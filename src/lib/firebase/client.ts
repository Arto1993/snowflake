import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

const useEmulators = process.env.NEXT_PUBLIC_USE_EMULATORS === 'true';

// These values ship to every browser and are not secrets. Access is controlled by
// firestore.rules and by the authorized domains list in the Firebase console.
const production = {
  apiKey: 'AIzaSyBXesWE0lb9hNVjAU46jR0xfx9JfFomd0o',
  authDomain: 'artashes-dev.firebaseapp.com',
  projectId: 'artashes-dev',
  storageBucket: 'artashes-dev.firebasestorage.app',
  messagingSenderId: '34029116203',
  appId: '1:34029116203:web:461b91e524b580cbbc436e',
};

// A "demo-" project id cannot reach any real Firebase project, even by mistake.
const emulated = {
  apiKey: 'demo',
  // Never contacted, but the Google sign-in window refuses to open without one.
  authDomain: 'demo-snowpro.firebaseapp.com',
  projectId: 'demo-snowpro',
};

// Hot reload re-runs this file; emulators may only be connected once per app.
const alreadyStarted = getApps().length > 0;
const app = alreadyStarted ? getApp() : initializeApp(useEmulators ? emulated : production);

export const auth = getAuth(app);
export const db = getFirestore(app);

if (useEmulators && !alreadyStarted) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}
