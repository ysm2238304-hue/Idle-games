import { getAuth as _getAuth, connectAuthEmulator } from 'firebase/auth';
export * from 'firebase/auth';
let done = false;
export function getAuth(app) {
  const a = _getAuth(app);
  if (!done) { done = true; connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true }); }
  return a;
}
