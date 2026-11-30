// 主城配樂引擎單元測試（純邏輯，Web Audio 用假物件）：王都廣場（index 10）有自己的主題、不再被夾回第 10 章；章節 0～9 的音符不變。
// 用法：node tools/qa/townbgm.mjs
let bad = 0;
const ok = (n, c, x = '') => { console.log(`${c ? 'ok  ' : 'FAIL'} ${n}${x ? '：' + x : ''}`); if (!c) bad++; };

// 假的 Web Audio：記錄每個振盪器的頻率與波形
const tones = [];
class FakeParam { setValueAtTime() {} linearRampToValueAtTime() {} exponentialRampToValueAtTime() {} setTargetAtTime() {} constructor() { this.value = 0; } }
class FakeNode { connect() { return this; } }
class FakeAudioContext {
  constructor() { this.currentTime = 0; this.destination = new FakeNode(); this.state = 'running'; }
  createGain() { const n = new FakeNode(); n.gain = new FakeParam(); return n; }
  createDelay() { const n = new FakeNode(); n.delayTime = new FakeParam(); return n; }
  createBiquadFilter() { const n = new FakeNode(); n.frequency = new FakeParam(); return n; }
  createOscillator() { const n = new FakeNode(); n.frequency = { setValueAtTime(f) { n.f = f; } }; n.start = () => tones.push({ f: n.f, type: n.type }); n.stop = () => {}; return n; }
  resume() { return Promise.resolve(); }
}
globalThis.window = { AudioContext: FakeAudioContext };
// 假的 setInterval：自己手動觸發
let tickFn = null; let tickMs = 0;
globalThis.setInterval = (fn, ms) => { tickFn = fn; tickMs = ms; return 1; };
globalThis.clearInterval = () => { tickFn = null; };

const { TownBgmEngine } = await import('../../src/audio/TownBgmEngine.js');
const run = (idx, steps) => { tones.length = 0; const e = new TownBgmEngine(); e.playChapter(idx); for (let i = 1; i < steps; i++) tickFn?.(); const out = tones.slice(); e.stop(); return { out, ms: tickMs, e }; };

{
  const plaza = run(10, 32);
  const plazaMelody = [293.66, 349.23, 440.00, 349.23, 392.00, 293.66, 261.63, 293.66];
  ok('廣場（index 10）有自己的速度：780ms（比任何章節都慢）', plaza.ms === 780, String(plaza.ms));
  const freqs = new Set(plaza.out.map((t) => t.f));
  ok('廣場旋律音符都出現', plazaMelody.every((f) => freqs.has(f)));
  ok('廣場有低音 73.42 與遠鐘 880', freqs.has(73.42) && freqs.has(880));
  ok('廣場有 4 組和弦長音墊（Dm、B♭、C、Am）', [146.83, 116.54, 130.81, 110.00].every((f) => freqs.has(f)));
  ok('廣場沒有被夾成第 10 章的主題（第 10 章低音 138.59 不出現）', !freqs.has(138.59));
  ok('index 超過範圍夾回最後一個（廣場）', run(99, 3).ms === 780 && run(-3, 3).ms === 460);
}
{
  // 章節 0～9：音符與低音沒變（抽查第 1、4、10 章）
  const ch1 = new Set(run(0, 16).out.map((t) => t.f));
  ok('第 1 章：旋律 293.66／440 與低音 146.83', ch1.has(293.66) && ch1.has(440) && ch1.has(146.83) && !ch1.has(880));
  const ch10 = run(9, 16);
  const f10 = new Set(ch10.out.map((t) => t.f));
  ok('第 10 章：低音 138.59、速度 540ms，且沒有廣場的和弦墊', f10.has(138.59) && ch10.ms === 540 && !f10.has(73.42));
  const ch4 = run(3, 16);
  ok('第 4 章：速度 500ms、低音 82.41', ch4.ms === 500 && new Set(ch4.out.map((t) => t.f)).has(82.41));
}
{
  // 同一主題重複呼叫不重開；換主題會換
  const e = new TownBgmEngine(); e.playChapter(10); const n = tones.length; e.playChapter(10);
  ok('重複 playChapter(10) 不會重新開始', tones.length === n);
  e.playChapter(3); ok('換到第 4 章會切換', e.currentCh === 3); e.stop();
}
console.log(bad ? `失敗 ${bad} 項` : '全部通過');
process.exit(bad ? 1 : 0);
