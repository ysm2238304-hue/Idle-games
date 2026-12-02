import { getAuth as _getAuth, initializeAuth as _initializeAuth, connectAuthEmulator } from 'firebase/auth';
export * from 'firebase/auth';
let done = false;
function hook(a) {
  if (!done) { done = true; connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true }); }
  return a;
}
export function getAuth(app) { return hook(_getAuth(app)); }
// V375：?tabauth=1 走 initializeAuth（分頁獨立登入），同樣要接到模擬器
export function initializeAuth(app, deps) { return hook(_initializeAuth(app, deps)); }
