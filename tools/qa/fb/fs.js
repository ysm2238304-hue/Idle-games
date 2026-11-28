const FB = (window.__FB = window.__FB || { docs: {}, writes: [] });
export function getFirestore() { return {}; }
export function doc(db, col, id) { return { col, id, key: col + '/' + id }; }
export function collection(db, col) { return { col }; }
export function query(c) { return c; }
export function orderBy() { return {}; }
export function limit() { return {}; }
export function serverTimestamp() { return Date.now(); }
export async function getDoc(ref) { const d = FB.docs[ref.key]; return { exists: () => !!d, data: () => JSON.parse(JSON.stringify(d)) }; }
export async function setDoc(ref, data, opts) { FB.writes.push(ref.key); FB.docs[ref.key] = opts?.merge ? { ...(FB.docs[ref.key] || {}), ...JSON.parse(JSON.stringify(data)) } : JSON.parse(JSON.stringify(data)); }
export async function deleteDoc(ref) { delete FB.docs[ref.key]; }
export async function addDoc() { return {}; }
export function onSnapshot(q, cb) { setTimeout(() => cb({ docs: [], forEach() {}, docChanges: () => [] }), 0); return () => {}; }
