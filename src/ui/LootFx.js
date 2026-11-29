// V340 階段 6.4：掉落演出（純 CSS／DOM，不影響 Phaser 幀率）。
// 傳奇／套裝：畫面邊緣短暫金光；神話：全螢幕光幕＋橫幅。可在設定「畫質」中關閉（graphics.lootFx）。
const STYLE_ID = 'loot-fx-style';
const CSS = `
.lootfx-layer{position:fixed;inset:0;pointer-events:none;z-index:9500;overflow:hidden}
.lootfx-edge{position:absolute;inset:0;opacity:0;box-shadow:inset 0 0 120px 30px var(--lootfx-c,#fbbf24);animation:lootfxEdge 0.9s ease-out forwards}
.lootfx-mythic{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 45%,rgba(251,113,133,0.55),rgba(190,18,60,0.25) 40%,rgba(0,0,0,0) 72%);animation:lootfxMyth 2.4s ease-out forwards}
.lootfx-banner{position:absolute;left:50%;top:26%;transform:translateX(-50%) scale(0.6);opacity:0;white-space:nowrap;font:900 30px 'Noto Sans TC',sans-serif;color:#fecdd3;text-shadow:0 0 18px #e11d48,0 0 40px #be123c,0 2px 0 #000;letter-spacing:3px;animation:lootfxBanner 2.4s ease-out forwards}
.lootfx-banner small{display:block;font-size:16px;font-weight:700;color:#fde68a;letter-spacing:1px;margin-top:4px;text-align:center}
@keyframes lootfxEdge{0%{opacity:0}15%{opacity:.85}100%{opacity:0}}
@keyframes lootfxMyth{0%{opacity:0}12%{opacity:1}55%{opacity:.7}100%{opacity:0}}
@keyframes lootfxBanner{0%{opacity:0;transform:translateX(-50%) scale(0.6)}15%{opacity:1;transform:translateX(-50%) scale(1.08)}30%{transform:translateX(-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translateX(-50%) scale(1.04)}}
`;
let layer = null;
let lastMyth = 0, lastLeg = 0;

function enabled() {
  try { return window.__gameSettings?.graphics?.lootFx !== false; } catch { return true; }
}
function ensureLayer() {
  if (typeof document === 'undefined') return null;
  if (!document.getElementById(STYLE_ID)) {
    const st = document.createElement('style'); st.id = STYLE_ID; st.textContent = CSS; document.head.appendChild(st);
  }
  if (!layer || !layer.isConnected) {
    layer = document.createElement('div'); layer.className = 'lootfx-layer'; layer.id = 'lootfx-layer';
    document.body.appendChild(layer);
  }
  return layer;
}
function addTemp(el, ms) {
  layer.appendChild(el);
  setTimeout(() => { el.remove(); }, ms);
}

export const LootFx = {
  legendary(item) {
    if (!enabled() || window.__powerSaveMode) return false;
    const now = Date.now(); if (now - lastLeg < 1500) return false; lastLeg = now;
    if (!ensureLayer()) return false;
    const el = document.createElement('div'); el.className = 'lootfx-edge';
    el.style.setProperty('--lootfx-c', item && item.rarity === 'set' ? '#4ade80' : '#fbbf24');
    addTemp(el, 1000);
    return true;
  },
  mythic(item) {
    if (!enabled() || window.__powerSaveMode) return false;
    const now = Date.now(); if (now - lastMyth < 3000) return false; lastMyth = now;
    if (!ensureLayer()) return false;
    const glow = document.createElement('div'); glow.className = 'lootfx-mythic';
    const ban = document.createElement('div'); ban.className = 'lootfx-banner';
    const nm = String((item && item.name) || '神話暗金').replace(/[<>&]/g, '');
    ban.innerHTML = `🌌 神話暗金降臨<small>${nm}</small>`;
    addTemp(glow, 2500); addTemp(ban, 2500);
    return true;
  },
};
if (typeof window !== 'undefined') window.__lootFx = LootFx;
