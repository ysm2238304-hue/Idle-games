// 純邏輯：換流派退點／補點，總點數守恆（24 套兩兩互換）
const R = process.argv[2] + '/src', ver = '?v=' + process.argv[3];
const { applySchoolSkills } = await import(`${R}/logic/respec.js${ver}`);
const cm = await import(`${R}/logic/classMechanics.js${ver}`);
const books = {
  warrior: (await import(`${R}/data/warriorSkills.js${ver}`)).WARRIOR_SKILLS,
  ranger: (await import(`${R}/data/rangerSkills.js${ver}`)).RANGER_SKILLS,
  mage: (await import(`${R}/data/mageSkills.js${ver}`)).MAGE_SKILLS,
  paladin: (await import(`${R}/data/paladinSkills.js${ver}`)).PALADIN_SKILLS,
  necro: (await import(`${R}/data/necroSkills.js${ver}`)).NECRO_SKILLS,
  assassin: (await import(`${R}/data/assassinSkills.js${ver}`)).ASSASSIN_SKILLS,
};
const presets = { warrior: cm.WARRIOR_D4_PRESETS, ranger: cm.RANGER_D4_PRESETS, mage: cm.MAGE_D4_PRESETS, paladin: cm.PALADIN_D4_PRESETS, necro: cm.NECRO_D4_PRESETS, assassin: cm.ASSASSIN_D4_PRESETS };
const out = []; const bad = (m) => out.push('FAIL ' + m);
const spentOf = (t) => Object.values(t).reduce((s, l) => s + Math.max(0, l - 1), 0);
let runs = 0;
for (const cid of Object.keys(books)) {
  const P = presets[cid];
  for (const a of P) for (const b of P) {
    const st = { skillTree: { other_node: 4 }, skillPoints: 50, equippedSkillsByClass: {} };
    const total = 50 + spentOf(st.skillTree);
    applySchoolSkills(st, books[cid], cid, a.skills, P);
    if (spentOf(st.skillTree) + st.skillPoints !== total) bad(`${cid} ${a.id} 首套總點數不守恆`);
    const afterA = spentOf(st.skillTree);
    const r = applySchoolSkills(st, books[cid], cid, b.skills, P);
    if (spentOf(st.skillTree) + st.skillPoints !== total) bad(`${cid} ${a.id}→${b.id} 總點數不守恆`);
    if (st.skillTree.other_node !== 4) bad(`${cid} 其他技能被動到`);
    const nb = new Set(b.skills.map((x) => books[cid][x]?.treeNodeId).filter(Boolean)).size;
    if (spentOf(st.skillTree) - 3 !== nb) bad(`${cid} ${a.id}→${b.id} 換套後花費應只剩新流派 ${nb} 招（實際 ${spentOf(st.skillTree) - 3}）`);
    for (const sid of b.skills) { const n = books[cid][sid]?.treeNodeId; if (n && st.skillTree[n] < 2) bad(`${cid} ${b.id} ${sid} 未補到 Lv.2`); }
    runs++;
  }
}
// 玩家自己加的點保留
{ const P = presets.mage, bk = books.mage; const st = { skillTree: {}, skillPoints: 30 };
  applySchoolSkills(st, bk, 'mage', P[0].skills, P);
  const keep = bk[P[0].skills[0]].treeNodeId; st.skillTree[keep] = 7; // 玩家把第一招加到 Lv.7
  applySchoolSkills(st, bk, 'mage', P[1].skills, P);
  const shared = P[1].skills.includes(P[0].skills[0]);
  if (!shared && st.skillTree[keep] !== 1) bad('舊流派招式未退回 Lv.1');
}
// 點數不足：停在 Lv.1，不為負
{ const P = presets.warrior; const st = { skillTree: {}, skillPoints: 2 };
  const r = applySchoolSkills(st, books.warrior, 'warrior', P[0].skills, P);
  if (st.skillPoints < 0 || r.unaffordable < 1) bad('點數不足處理錯誤');
}
// 舊存檔（沒記錄）：裝備剛好等於某套預設才退；手動配招不退
{ const P = presets.paladin, bk = books.paladin;
  const st = { skillTree: {}, skillPoints: 0, equippedSkillsByClass: { paladin: P[0].skills.slice() } };
  for (const s of P[0].skills) { const n = bk[s]?.treeNodeId; if (n) st.skillTree[n] = 2; }
  const r = applySchoolSkills(st, bk, 'paladin', P[1].skills, P);
  if (r.refunded < 1) bad('舊存檔裝備＝預設時沒有退點');
  const st2 = { skillTree: {}, skillPoints: 0, equippedSkillsByClass: { paladin: [P[0].skills[0], P[1].skills[1]] } };
  for (const s of P[0].skills) { const n = bk[s]?.treeNodeId; if (n) st2.skillTree[n] = 5; }
  const r2 = applySchoolSkills(st2, bk, 'paladin', P[1].skills, P);
  if (r2.refunded !== 0) bad('手動配招被誤退點');
}
// E4：跨職業來回切換（同一份存檔、同一個點數池）：6 職業隨機輪流換套，總點數永遠守恆、互不污染
{ let seed = 12345; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
  const cids = Object.keys(books);
  const st = { skillTree: {}, skillPoints: 400, schoolSkills: {} };
  const total = 400; let steps = 0;
  for (let i = 0; i < 300; i++) {
    const cid = cids[rnd(cids.length)], P = presets[cid], pick = P[rnd(P.length)];
    applySchoolSkills(st, books[cid], cid, pick.skills, P);
    if (spentOf(st.skillTree) + st.skillPoints !== total) { bad(`跨職業第 ${i} 步點數不守恆（${cid} ${pick.id}）`); break; }
    if (st.skillPoints < 0) { bad('點數為負'); break; }
    for (const o of cids) { if (o === cid) continue; const rec = st.schoolSkills[o]; if (rec) for (const sid of rec) { const n = books[o][sid]?.treeNodeId; if (n && st.skillTree[n] < 1) bad(`${o} 的流派被 ${cid} 污染`); } }
    steps++;
  }
  runs += steps;
}
console.log(out.length ? out.join('\n') : `PASS 換流派退點 ${runs} 組`);
process.exit(out.length ? 1 : 0);
