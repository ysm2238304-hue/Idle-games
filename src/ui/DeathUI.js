// V362：死亡提示面板。不擋畫面（放頂端中央、12 秒自動收起），說明死因、給 1～4 個一鍵建議；連續卡關自動退關時顯示「回去再試」。
const CSS = `
#death-panel{position:fixed;left:50%;top:128px;transform:translateX(-50%);z-index:8550;width:min(460px,92vw);background:linear-gradient(180deg,rgba(48,14,14,.97),rgba(16,11,14,.98));border:2px solid #ef4444;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.7),0 0 24px rgba(239,68,68,.35);color:#f5e6e6;font-family:'Noto Sans TC',sans-serif;padding:11px 14px;animation:dpIn .25s ease-out;}
#death-panel.hidden{display:none;}
@keyframes dpIn{from{opacity:0;transform:translate(-50%,-10px);}to{opacity:1;transform:translate(-50%,0);}}
#death-panel .dp-h{display:flex;align-items:center;gap:8px;font-weight:900;font-size:16px;color:#fecaca;}
#death-panel .dp-h span{flex:1;}
#death-panel .dp-x{background:transparent;border:1px solid rgba(248,113,113,.5);color:#fecaca;border-radius:6px;cursor:pointer;padding:0 8px;}
#death-panel .dp-sub{font-size:12px;color:#d6b5b5;margin:3px 0 7px;}
#death-panel .dp-tip{display:flex;align-items:center;gap:8px;padding:5px 0;font-size:13px;border-top:1px solid rgba(248,113,113,.2);}
#death-panel .dp-tip span{flex:1;}
#death-panel button.dp-go{cursor:pointer;border-radius:8px;border:1px solid #fbbf24;background:linear-gradient(180deg,#f59e0b,#b45309);color:#fff;font-weight:800;font-size:12px;padding:3px 11px;white-space:nowrap;font-family:inherit;}
#death-panel .dp-retreat{margin-top:6px;padding:7px 9px;border-radius:9px;background:rgba(251,191,36,.12);border:1px dashed rgba(251,191,36,.6);color:#fde68a;font-size:13px;display:flex;gap:8px;align-items:center;}
#death-panel .dp-retreat span{flex:1;}
#death-panel label{display:block;margin-top:6px;font-size:11.5px;color:#cbd5e1;cursor:pointer;}
`;

export class DeathUI {
  /** host：{ openDrawer(name), openMap(), retryStage(stage), setAutoRetreat(bool), getAutoRetreat() } */
  constructor(host) { this.host = host; this.el = null; this.timer = null; }

  _ensure() {
    if (this.el) return this.el;
    const st = document.createElement('style'); st.id = 'death-ui-css'; st.textContent = CSS; document.head.appendChild(st);
    const el = document.createElement('div'); el.id = 'death-panel'; el.className = 'hidden'; document.body.appendChild(el);
    this.el = el; return el;
  }

  hide() { this.el?.classList.add('hidden'); if (this.timer) { clearTimeout(this.timer); this.timer = null; } }

  /** diag：deathLogic.diagnose 的結果；meta：{ stage, stageDeaths, streak, retreatTo } */
  show(diag, meta = {}) {
    const el = this._ensure();
    const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const label = (a) => (a.type === 'map' ? '開地圖' : '前往');
    el.innerHTML = `<div class="dp-h"><span>☠️ ${esc(diag.headline)}</span><button type="button" class="dp-x" data-dp-x>✕</button></div>
      <div class="dp-sub">第 ${meta.stage || '?'} 關已倒下 ${meta.stageDeaths || 1} 次・不扣金幣與裝備，回到本關第 1 波繼續</div>
      ${diag.tips.map((t, i) => `<div class="dp-tip"><span>💡 ${esc(t.text)}</span><button type="button" class="dp-go" data-dp-tip="${i}">${label(t.action)}</button></div>`).join('')}
      ${diag.retreat ? `<div class="dp-retreat"><span>連續卡關：已自動退到第 ${diag.retreat.to} 關，停在那裡刷。變強後再回第 ${diag.retreat.from} 關。</span><button type="button" class="dp-go" data-dp-retry>回第 ${diag.retreat.from} 關</button></div>` : ''}
      <label><input type="checkbox" data-dp-auto ${this.host.getAutoRetreat?.() !== false ? 'checked' : ''}/> 連續死亡 3 次自動退一關（取消則一直留在這關）</label>`;
    el.classList.remove('hidden');
    el.querySelector('[data-dp-x]').onclick = () => this.hide();
    el.querySelectorAll('[data-dp-tip]').forEach((b) => { b.onclick = () => { const a = diag.tips[Number(b.dataset.dpTip)].action; if (a.type === 'map') this.host.openMap?.(); else this.host.openDrawer?.(a.name); }; });
    el.querySelector('[data-dp-retry]')?.addEventListener('click', () => { this.host.retryStage?.(diag.retreat.from); this.hide(); });
    el.querySelector('[data-dp-auto]').onchange = (e) => this.host.setAutoRetreat?.(e.target.checked);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), diag.retreat ? 20000 : 12000);
  }
}
