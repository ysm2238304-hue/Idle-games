// 「找自己」標記（人多時用，不靠時裝、不靠按鍵）：英雄頭上一顆會浮動的金色星星＋腳下白金光環（黑邊）；
// 進場後 5 秒另有一圈往外擴散的脈衝。只有自己的畫面看得到，別人看你只是一般名牌。
// 開關存在 localStorage 'town_self_marker'（預設開），主城左上角社交列有 ⭐ 按鈕。
export function selfMarkerEnabled() {
  try { return localStorage.getItem('town_self_marker') !== '0'; } catch { return true; }
}
export function setSelfMarkerPref(on) {
  try { localStorage.setItem('town_self_marker', on ? '1' : '0'); } catch { /* 無痕模式等，忽略 */ }
}

export const SELF_STAR_OFFSET_Y = -92;       // 星星中心離英雄中心的垂直距離
export const SELF_PULSE_MS = 5000;           // 進場脈衝持續時間

export class SelfMarker {
  constructor(scene) {
    this.scene = scene;
    this.t0 = scene.time.now;
    this.enabled = selfMarkerEnabled();
    this.glow = scene.add.image(0, 0, 'fx_glow').setTint(0xfde047).setBlendMode(Phaser.BlendModes.ADD).setScale(0.95).setAlpha(0.5).setDepth(4940);
    this.star = scene.add.text(0, 0, '★', {
      fontFamily: '"Noto Sans TC", sans-serif', fontSize: '34px', color: '#fde047', stroke: '#7c2d12', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(4950);
    this.ringBack = scene.add.ellipse(0, 0, 76, 29).setStrokeStyle(6, 0x000000, 0.65).setDepth(3.1);   // 黑邊，亮地板上也看得到
    this.ring = scene.add.ellipse(0, 0, 70, 26).setStrokeStyle(3, 0xfef08a, 0.95).setDepth(3.2);
    this.pulse = scene.add.ellipse(0, 0, 70, 26).setStrokeStyle(4, 0xfef08a, 0.9).setDepth(3.15).setVisible(false);
    this._applyVisible();
  }

  _applyVisible() {
    const on = this.enabled;
    this.glow.setVisible(on); this.star.setVisible(on); this.ringBack.setVisible(on); this.ring.setVisible(on);
    if (!on) this.pulse.setVisible(false);
  }

  setEnabled(on) {
    this.enabled = !!on;
    setSelfMarkerPref(this.enabled);
    this._applyVisible();
  }

  /** 每幀（英雄位置更新之後）呼叫 */
  update(hero, time) {
    if (!hero?.active || !this.enabled) return;
    const bob = Math.sin(time * 0.004) * 5;
    const pul = 1 + Math.sin(time * 0.006) * 0.08;
    const sx = hero.x, sy = hero.y + SELF_STAR_OFFSET_Y + bob;
    this.star.setPosition(sx, sy).setScale(pul);
    this.glow.setPosition(sx, sy).setAlpha(0.42 + Math.sin(time * 0.006) * 0.12);
    const fx = hero.x, fy = hero.y + 30;       // 腳下（與影子同高）
    const d = (hero.depth ?? 3.3) - 0.3;       // 緊貼在英雄腳下排序，被建築遮住時一起被遮住
    this.ringBack.setPosition(fx, fy).setDepth(d - 0.1);
    this.ring.setPosition(fx, fy).setDepth(d);
    const age = time - this.t0;
    if (age < SELF_PULSE_MS) {
      const ph = (age % 1200) / 1200;
      this.pulse.setVisible(true).setPosition(fx, fy).setScale(1 + ph * 2.6).setAlpha((1 - ph) * 0.9).setDepth(d - 0.05);
    } else if (this.pulse.visible) {
      this.pulse.setVisible(false);
    }
  }

  destroy() {
    for (const o of [this.glow, this.star, this.ringBack, this.ring, this.pulse]) { try { o?.destroy(); } catch { /* 場景已銷毀 */ } }
  }
}
