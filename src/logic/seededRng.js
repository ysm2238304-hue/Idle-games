// V382 穿越重構：確定性亂數（同一個種子與序號永遠得到同一串結果，重新整理無法洗結果）。
export function hash32(a, b = 0) {
  let h = (Math.floor(Number(a) || 0) ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (Math.floor(Number(b) || 0) + 0x85ebca6b), 0xc2b2ae35) >>> 0;
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12;
  return h >>> 0;
}

// mulberry32：回傳 () => [0,1) 的亂數函式
export function mulberry32(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngFor(runSeed, rollIndex) { return mulberry32(hash32(runSeed, rollIndex)); }
