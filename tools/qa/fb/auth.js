const FB = (window.__FB = window.__FB || { users: { 'old@test.com': { pw: 'secret1', uid: 'uid_old' } }, docs: {}, writes: [], cbs: [], current: null, popup: 'ok', resetSent: [] });
const mkUser = (email, uid) => ({ uid, email, displayName: null });
const err = (code) => Object.assign(new Error(code), { code });
const auth = { get currentUser() { return FB.current; } };
const fire = () => FB.cbs.forEach((cb) => cb(FB.current));
export function getAuth() { return auth; }
export async function getRedirectResult() { return null; }
export async function signOut() { FB.current = null; setTimeout(fire, 0); }
export function onAuthStateChanged(a, cb) { FB.cbs.push(cb); setTimeout(() => cb(FB.current), 0); }
export async function signInWithEmailAndPassword(a, email, pw) {
  await new Promise((r) => setTimeout(r, 150));
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw err('auth/invalid-email');
  const u = FB.users[email];
  if (!u) throw err('auth/user-not-found');
  if (u.pw !== pw) throw err('auth/wrong-password');
  FB.current = mkUser(email, u.uid); setTimeout(fire, 0); return { user: FB.current };
}
export async function createUserWithEmailAndPassword(a, email, pw) {
  await new Promise((r) => setTimeout(r, 150));
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw err('auth/invalid-email');
  if (pw.length < 6) throw err('auth/weak-password');
  if (FB.users[email]) throw err('auth/email-already-in-use');
  const uid = 'uid_' + Object.keys(FB.users).length; FB.users[email] = { pw, uid };
  FB.current = mkUser(email, uid); setTimeout(fire, 0); return { user: FB.current };
}
export async function sendPasswordResetEmail(a, email) { if (!FB.users[email]) throw err('auth/user-not-found'); FB.resetSent.push(email); }
export class GoogleAuthProvider { setCustomParameters() {} }
export async function signInWithPopup() {
  await new Promise((r) => setTimeout(r, 150));
  if (FB.popup === 'closed') throw err('auth/popup-closed-by-user');
  if (FB.popup === 'blocked') throw err('auth/popup-blocked');
  FB.users['g@test.com'] = FB.users['g@test.com'] || { pw: '', uid: 'uid_g' };
  FB.current = { uid: 'uid_g', email: 'g@test.com', displayName: 'GoogleUser' }; setTimeout(fire, 0); return { user: FB.current };
}
