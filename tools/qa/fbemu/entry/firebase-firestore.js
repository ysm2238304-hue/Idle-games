import { getFirestore as _getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
export * from 'firebase/firestore';
let done = false;
export function getFirestore(app) {
  const d = _getFirestore(app);
  if (!done) { done = true; connectFirestoreEmulator(d, '127.0.0.1', 8085); }
  return d;
}
