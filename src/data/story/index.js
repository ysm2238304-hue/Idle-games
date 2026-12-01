// V363：主線資料總表。新增章節 = 新增 chN.js 並在這裡加進 CHAPTERS。
import { CH0 } from './ch0.js?v=364';
import { CH1 } from './ch1.js?v=364';

export const CHAPTERS = [CH0, CH1];
export const QUESTS = CHAPTERS.flatMap((c) => c.quests);
export const QUEST_BY_ID = Object.fromEntries(QUESTS.map((q) => [q.id, q]));
export const DIALOGUES = Object.assign({}, ...CHAPTERS.map((c) => c.dialogues || {}));
export const LORE = Object.assign({}, ...CHAPTERS.map((c) => c.lore || {}));
export const LORE_TOTAL = 30;                      // 十章 × 3 片（世界之書）
export const MOODS = ['flat', 'worried', 'angry', 'smile', 'awe'];
