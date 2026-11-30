// V344：主城除錯疊圖（F9 開關，或 window.__townDebug(true)）。
// 顯示：導航格不可站區（紅）、矩形與圓形碰撞（青／黃）、可走區（綠框）／禁區（紅框）／橋（藍框）、互動範圍、目前路徑（洋紅）、英雄腳下判定。
// 只在開啟時才繪製，平常零成本。
export class TownDebug {
  constructor(scene) {
    this.scene = scene;
    this.on = false;
    this.g = null;
    this.label = null;
    this._navDrawn = false;
    if (typeof window !== 'undefined') window.__townDebug = (v) => this.set(v === undefined ? !this.on : !!v);
    try {
      const key = scene.input?.keyboard?.addKey('F9');
      key?.on('down', () => this.set(!this.on));
    } catch (e) { /* 沒有鍵盤時略過 */ }
    scene.events.once('shutdown', () => this.destroy());
    scene.events.once('destroy', () => this.destroy());
  }

  set(v) {
    this.on = v;
    if (!v) { this.g?.clear(); this.label?.setVisible(false); this._navDrawn = false; return; }
    this._ensure();
    this.redraw();
  }

  _ensure() {
    const s = this.scene;
    if (!this.g) this.g = s.add.graphics().setDepth(9000);
    if (!this.label) this.label = s.add.text(0, 0, '', { fontFamily: 'monospace', fontSize: '13px', color: '#fff', backgroundColor: '#000a' }).setDepth(9001).setScrollFactor(0).setPosition(8, 8);
    this.label.setVisible(true);
  }

  redraw() {
    const s = this.scene, g = this.g, td = s.townData;
    if (!g || !td) return;
    g.clear();
    const nav = s.nav;
    if (nav) {
      g.fillStyle(0xff0000, 0.16);
      for (let r = 0; r < nav.rows; r++) for (let c = 0; c < nav.cols; c++) if (!nav.data[r * nav.cols + c]) g.fillRect(c * nav.cell, r * nav.cell, nav.cell, nav.cell);
    }
    const poly = (list, color) => { g.lineStyle(3, color, 0.9); for (const z of list || []) if (z.poly) { g.beginPath(); z.poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.strokePath(); } };
    poly(td.walkableZones, 0x22c55e); poly(td.blockedZones, 0xef4444); poly(td.bridgeZones, 0x3b82f6);
    g.lineStyle(2, 0x22d3ee, 0.95);
    for (const r of s.rectObstacles || []) g.strokeRect(r.x1, r.y1, r.x2 - r.x1, r.y2 - r.y1);
    g.lineStyle(2, 0xfacc15, 0.95);
    for (const o of s.obstacles || []) g.strokeCircle(o.x, o.y, o.radius || 24);
    if (s._layoutMode) {
      // 版面模式：建築地基（橘）與外觀輪廓（青虛線感）、道具圓
      for (const e of s.layoutBuildings || []) {
        g.lineStyle(3, 0xf59e0b, 1); g.beginPath(); e.poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.strokePath();
        if (e.lb.outline) { g.lineStyle(2, 0x22d3ee, 0.8); g.beginPath(); e.lb.outline.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.strokePath(); }
      }
      g.lineStyle(2, 0xfacc15, 0.95);
      for (const p of s.layout?.props || []) g.strokeCircle(p.x, p.y, p.radius);
    }
    g.lineStyle(1, 0x4ade80, 0.6);
    for (const i of s.interactables || []) g.strokeCircle(i.x, i.y, i.radius);
    this._navDrawn = true;
  }

  update() {
    if (!this.on || !this.g) return;
    const s = this.scene;
    if (!this._navDrawn) this.redraw();
    // 路徑與英雄判定每幀重畫在另一層，避免整張導航格每幀重畫
    if (!this.pg) this.pg = s.add.graphics().setDepth(9002);
    const pg = this.pg; pg.clear();
    const mt = s.moveTarget;
    if (mt) {
      pg.lineStyle(3, 0xe879f9, 1);
      pg.beginPath(); pg.moveTo(s.hero.x, s.hero.y);
      for (const p of mt.path || []) pg.lineTo(p.x, p.y);
      if (!mt.path || !mt.path.length) pg.lineTo(mt.x, mt.y);
      pg.strokePath();
      pg.fillStyle(0xe879f9, 1); pg.fillCircle(mt.x, mt.y, 8);
    }
    const ok = s._heroCanStand ? s._heroCanStand(s.hero.x, s.hero.y) : true;
    pg.fillStyle(ok ? 0x22c55e : 0xef4444, 0.9); pg.fillCircle(s.hero.x, s.hero.y + 24, 6);
    this.label.setText(`F9 除錯｜英雄 (${Math.round(s.hero.x)}, ${Math.round(s.hero.y)}) ${ok ? '可站' : '不可站'}｜導航格 ${s.nav ? `${s.nav.cols}×${s.nav.rows}@${s.nav.cell}` : '無'}｜路點 ${mt?.path?.length ?? 0}`);
  }

  destroy() {
    this.g?.destroy(); this.pg?.destroy(); this.label?.destroy();
    this.g = this.pg = this.label = null; this.on = false;
  }
}
