// 穿越重構（isekai）功能旗標。預設全部關閉：關閉時遊戲行為必須與 V380 完全相同。
// 開啟方式（僅開發／測試用，不寫入存檔）：網址加 ?ff=isekai（多個用逗號），或 localStorage['ff_flags']='isekai'。
const DEFAULTS = Object.freeze({
  isekai: false, // 穿越重構總開關：新手無職旅人、開局系統、Lv.8 覺醒
});

let cache = null;

function readOverrides() {
  const on = new Set();
  try {
    const q = new URLSearchParams(globalThis.location?.search || '').get('ff');
    if (q) q.split(',').forEach((s) => on.add(s.trim()));
  } catch { /* 無 location（Node 測試）時略過 */ }
  try {
    const ls = globalThis.localStorage?.getItem('ff_flags');
    if (ls) ls.split(',').forEach((s) => on.add(s.trim()));
  } catch { /* 隱私模式等無法讀取時略過 */ }
  return on;
}

export function isFeatureOn(name) {
  if (!cache) {
    const on = readOverrides();
    cache = {};
    for (const k of Object.keys(DEFAULTS)) cache[k] = DEFAULTS[k] || on.has(k);
  }
  return !!cache[name];
}

// 測試用：重新讀取旗標
export function resetFeatureFlagCache() { cache = null; }
