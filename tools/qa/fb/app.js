const apps = [];
export function getApps() { return apps; }
export function initializeApp(cfg) { const a = { cfg }; apps.push(a); return a; }
