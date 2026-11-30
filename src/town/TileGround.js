// 廣場地面圖塊串流：8192×5120 的主圖切成 8×5 個 1024 圖塊（tools/town/make_tiles.py），只在記憶體裡保留鏡頭附近的圖塊。
// 整張低解析底圖（ground_lo）永遠墊底，所以圖塊還沒載入的瞬間也不會露出黑洞。
// 圖塊右／下多 2px 重疊，鏡頭縮放成小數時相鄰圖塊不會露縫。
export class TileGround {
  /**
   * @param scene   Phaser.Scene
   * @param cfg     { size, overlap, cols, rows, dir, ext, version, keyPrefix }
   * @param opts    { margin: 鏡頭外多載入幾 px（預設 700）、keep: 最多保留幾塊（預設 24）、ttl: 離開視野幾 ms 後可卸載（預設 5000） }
   */
  constructor(scene, cfg, opts = {}) {
    this.scene = scene;
    this.cfg = cfg;
    this.margin = opts.margin ?? 450;
    this.keep = opts.keep ?? 24;
    this.ttl = opts.ttl ?? 5000;
    this.tiles = new Map(); // id -> { c, r, key, state: 'loading'|'ready', img, last }
    this._lastScan = 0;
    this._destroyed = false;
  }

  static keyOf(cfg, c, r) { return `${cfg.keyPrefix}_${c}_${r}`; }
  static urlOf(cfg, c, r) { return `${cfg.dir}t_${c}_${r}.${cfg.ext}${cfg.version ? `?v=${cfg.version}` : ''}`; }

  /** 視野（含邊界）會碰到的圖塊座標 */
  static tilesFor(cfg, x1, y1, x2, y2) {
    const c0 = Math.max(0, Math.floor(x1 / cfg.size)), c1 = Math.min(cfg.cols - 1, Math.floor(x2 / cfg.size));
    const r0 = Math.max(0, Math.floor(y1 / cfg.size)), r1 = Math.min(cfg.rows - 1, Math.floor(y2 / cfg.size));
    const out = [];
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) out.push([c, r]);
    return out;
  }

  /** preload 階段呼叫：先排隊出生點附近（半徑 rad px）的圖塊，進場時地面就是清楚的 */
  static queueAround(scene, cfg, x, y, rad = 1500) {
    for (const [c, r] of TileGround.tilesFor(cfg, x - rad, y - rad, x + rad, y + rad)) {
      const key = TileGround.keyOf(cfg, c, r);
      if (!scene.textures.exists(key)) scene.load.image(key, TileGround.urlOf(cfg, c, r));
    }
  }

  _addImage(c, r, key) {
    const { size } = this.cfg;
    const t = this.tiles.get(`${c},${r}`);
    if (!t || this._destroyed || !this.scene.sys?.isActive?.() && !this.scene.sys?.isSleeping?.()) return;
    const img = this.scene.add.image(c * size, r * size, key).setOrigin(0, 0).setDepth(0.5);
    // 圖塊本身含重疊像素，顯示大小就是貼圖大小（不縮放）
    t.img = img; t.state = 'ready'; t.last = this.scene.time.now;
  }

  _request(c, r, now) {
    const id = `${c},${r}`;
    if (this.tiles.has(id)) { this.tiles.get(id).last = now; return; }
    const key = TileGround.keyOf(this.cfg, c, r);
    const t = { c, r, key, state: 'loading', img: null, last: now };
    this.tiles.set(id, t);
    if (this.scene.textures.exists(key)) { this._addImage(c, r, key); return; }
    this.scene.load.once(`filecomplete-image-${key}`, () => this._addImage(c, r, key));
    this.scene.load.once(`loaderror`, () => {});
    this.scene.load.image(key, TileGround.urlOf(this.cfg, c, r));
    if (!this.scene.load.isLoading()) this.scene.load.start();
  }

  /** 每 ~200ms 掃一次鏡頭範圍：缺的排隊載入、太久沒用且超過上限的卸載 */
  update(time) {
    if (this._destroyed) return;
    if (time - this._lastScan < 200) return;
    this._lastScan = time;
    const cam = this.scene.cameras.main; const v = cam.worldView;
    const m = this.margin;
    const need = TileGround.tilesFor(this.cfg, v.x - m, v.y - m, v.right + m, v.bottom + m);
    const now = this.scene.time.now;
    const needIds = new Set();
    for (const [c, r] of need) { needIds.add(`${c},${r}`); this._request(c, r, now); }
    if (this.tiles.size > this.keep) {
      const old = [...this.tiles.entries()].filter(([id, t]) => !needIds.has(id) && t.state === 'ready' && now - t.last > this.ttl).sort((a, b) => a[1].last - b[1].last);
      let over = this.tiles.size - this.keep;
      for (const [id, t] of old) {
        if (over-- <= 0) break;
        t.img?.destroy(); this.scene.textures.remove(t.key); this.tiles.delete(id);
      }
    }
  }

  stats() {
    let ready = 0, loading = 0;
    for (const t of this.tiles.values()) { if (t.state === 'ready') ready++; else loading++; }
    return { ready, loading, total: this.tiles.size };
  }

  destroy() {
    this._destroyed = true;
    for (const t of this.tiles.values()) { try { t.img?.destroy(); if (this.scene.textures.exists(t.key)) this.scene.textures.remove(t.key); } catch { /* 場景已銷毀 */ } }
    this.tiles.clear();
  }
}
