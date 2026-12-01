// 技能靜態稽核：讀 6 本技能書＋6 個職業戰鬥檔＋耗魔分級，列出每招的格位、CD、耗魔分級與 Lv.100 耗魔、判定形狀（圓／扇／線／單體／召喚）、半徑、倍率（技能 Lv.5）、
// 重複段數、回資源量、附加狀態、DPS 預算（倍率×段數÷CD）。用法：node tools/qa/skill_audit.mjs <專案根> [輸出.json]
import fs from 'node:fs';
const R = process.argv[2];
const OUT = process.argv[3];
const books = { warrior: 'warriorSkills', ranger: 'rangerSkills', mage: 'mageSkills', paladin: 'paladinSkills', necro: 'necroSkills', assassin: 'assassinSkills' };
const bs = fs.readFileSync(`${R}/src/scenes/BattleScene.js`, 'utf8');
const listOf = (name) => { const m = new RegExp(`const ${name} = \\[([\\s\\S]*?)\\]\\.includes`).exec(bs); return new Set([...(m ? m[1] : '').matchAll(/'([a-z_0-9]+)'/g)].map((x) => x[1])); };
const PRIMER = listOf('isBasicPrimer'), ULT = listOf('isUltimate'), HEAVY = listOf('isSummonOrHeavy'), UTIL = listOf('isDefensiveUtility');
const slotTier = (sid, slot) => PRIMER.has(sid) ? 'primer' : (ULT.has(sid) || slot === 5) ? 'ultimate' : (HEAVY.has(sid) || slot === 4) ? 'heavy' : (UTIL.has(sid) || slot === 2 || slot === 3) ? 'utility' : 'core';
const costAt = (tier, lv, sl, pool) => tier === 'primer' ? 0 : tier === 'ultimate' ? Math.min(Math.round(pool * .62), Math.round(48 + lv * 1.65 + (sl - 1) * 3)) : tier === 'heavy' ? Math.min(Math.round(pool * .42), Math.round(28 + lv * 1.05 + (sl - 1) * 2)) : tier === 'utility' ? Math.min(Math.round(pool * .30), Math.round(20 + lv * .8 + (sl - 1) * 1.5)) : Math.min(Math.round(pool * .38), Math.round(26 + lv * 1.15 + (sl - 1) * 2.2));
const splitArgs = (s) => { const a = []; let d = 0, cur = ''; for (const ch of s) { if ('([{'.includes(ch)) d++; if (')]}'.includes(ch)) { if (d === 0) break; d--; } if (ch === ',' && d === 0) { a.push(cur.trim()); cur = ''; } else cur += ch; } a.push(cur.trim()); return a; };
const ev = (e, skillLvl = 5) => { try { return Math.round(new Function('skillLvl', `return (${e});`)(skillLvl) * 100) / 100; } catch { return null; } };
const calls = (block, fn) => { const out = []; const re = new RegExp(`${fn}\\(`, 'g'); let m; while ((m = re.exec(block))) out.push(splitArgs(block.slice(re.lastIndex, re.lastIndex + 400))); return out; };
const report = {};
for (const [cid, bf] of Object.entries(books)) {
  const mod = await import(`${R}/src/data/${bf}.js?a`);
  const book = Object.values(mod).find((v) => v && typeof v === 'object' && Object.values(v)[0] && Object.values(v)[0].id);
  const ids = Object.keys(book);
  const src = fs.readFileSync(`${R}/src/combat/classes/${cid}Combat.js`, 'utf8');
  const marks = [...src.matchAll(/if \(((?:skillId === '[^']+'(?: \|\| )?)+)\) \{/g)].map((m) => ({ ids: [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]), at: m.index }));
  const blockOf = (sid) => { const i = marks.findIndex((m) => m.ids.includes(sid)); if (i < 0) return ''; return src.slice(marks[i].at, marks[i + 1] ? marks[i + 1].at : src.length); };
  report[cid] = ids.map((sid, idx) => {
    const sk = book[sid], slot = Math.floor(idx / 4), tier = slotTier(sid, slot), blk = blockOf(sid);
    const shapes = [];
    for (const a of calls(blk, '_aoe')) shapes.push({ t: '圓', r: ev(a[2]), mult: ev(a[3]) });
    for (const a of calls(blk, '_cone')) shapes.push({ t: '扇', r: ev(a[4]), arc: ev(a[3]), mult: ev(a[5]) });
    for (const a of calls(blk, '_line')) shapes.push({ t: '線', r: ev(a[3]), w: ev(a[4]), mult: ev(a[5]) });
    for (const a of calls(blk, '_rect')) shapes.push({ t: '矩', r: ev(a[3]), w: ev(a[4]), mult: null });
    for (const a of calls(blk, '_aoeD4')) shapes.push({ t: '圓', r: ev(a[2]), mult: ev(a[3]) });
    for (const a of calls(blk, '_singleD4')) shapes.push({ t: '單', mult: ev(a[1]) });
    for (const a of calls(blk, '_coneD4')) shapes.push({ t: '扇', r: ev(a[3]), arc: ev(a[4]), mult: ev(a[5]) });
    for (const a of calls(blk, '_rectD4')) shapes.push({ t: '矩', r: ev(a[1]) && ev(a[2]) ? Math.max(ev(a[1]), ev(a[2])) * 2 : null, mult: ev(a[4]) });
    for (const a of calls(blk, '_chainD4')) shapes.push({ t: '鏈', r: ev(a[0]), mult: ev(a[1]) });
    for (const a of calls(blk, '_pullVortex')) shapes.push({ t: '牽引', r: ev(a[2]), mult: null });
    for (const a of calls(blk, '_hitOne')) shapes.push({ t: '單', mult: ev(a[1]) });
    const loops = [...blk.matchAll(/for \(let [a-z] = 0; [a-z] < (\d+)/g)].map((m) => Number(m[1]));
    const gain = [...blk.matchAll(/gainRage\((\d+)\)|playerMp \+ (\d+)\)/g)].map((m) => Number(m[1] || m[2]));
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    const spawns = [...new Set([...blk.matchAll(/(spawn[A-Za-z]+|launchProjectile|raise|summon)/g)].map((m) => m[1]))].filter((x) => !/Debris|Decal|Poof/.test(x));
    const st = [...new Set([...blk.matchAll(/'(bleed|vulnerable|freeze|shock|burn|poison|curse|conviction|stun)'/g)].map((m) => m[1]))];
    const mults = shapes.map((s) => s.mult).filter((x) => x != null);
    const rep = loops.length ? Math.max(...loops) : 1;
    const dmg = sum(mults) * (rep > 1 && shapes.length <= 2 ? rep : 1);
    return { id: sid, name: sk.name, slot, tier, cd: sk.cooldownMs, cost100: costAt(tier, 100, 5, 447), shapes, rep, gain: sum(gain), spawns, st, dmgMult: Math.round(dmg * 100) / 100, dpsBudget: Math.round(dmg / (sk.cooldownMs / 1000) * 100) / 100, found: !!blk };
  });
}
if (OUT) fs.writeFileSync(OUT, JSON.stringify(report, null, 1));
for (const [cid, arr] of Object.entries(report)) {
  console.log(`\n=== ${cid} ===`);
  for (const s of arr) console.log(`[${s.slot + 1}] ${s.id.padEnd(22)} ${s.name.padEnd(8)} ${s.tier.padEnd(8)} CD${String(s.cd).padStart(6)} 耗${String(s.cost100).padStart(4)} 回${String(s.gain).padStart(3)} ${s.shapes.map((x) => `${x.t}${x.r ? x.r : ''}×${x.mult ?? '?'}`).join('+') || (s.found ? '(無直接判定:' + (s.spawns.join('/') || '自身增益') + ')' : '(沒找到實作)')}${s.rep > 1 ? ` 重複${s.rep}` : ''} ${s.spawns.length && s.shapes.length ? '〔' + s.spawns.join('/') + '〕' : ''} ${s.st.join(',')} 預算${s.dpsBudget}`);
}
