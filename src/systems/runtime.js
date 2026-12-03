// V382 穿越重構：遊戲端使用的單一入口。各處只要 sysEmit(state, 'onKill', ctx)：
// 旗標關閉、沒有開局系統、或系統沒實作該掛鉤時，回傳 null，行為與 V380 相同。
import { createHookBus } from './hookBus.js?v=388';
import { isFeatureOn } from '../config/featureFlags.js?v=388';
import './impl/firstBatch.js?v=388';
import './impl/secondBatch.js?v=388';
import './impl/thirdBatch.js?v=388';
import './impl/fourthBatch.js?v=388';
import './impl/fifthBatch.js?v=388';
import './impl/sixthBatch.js?v=388';

export const bus = createHookBus();

export function sysEmit(state, hook, ctx) {
  if (!isFeatureOn('isekai')) return null;
  const sys = state && state.isekai && state.isekai.system;
  if (!sys || !sys.id) return null;
  if (bus.getActiveId() !== sys.id || bus.getActiveTier() !== (sys.tier || 0)) bus.setActive(sys.id, sys.tier || 0);
  return bus.emit(hook, ctx);
}

// modifyStats 專用：回傳已夾制的屬性加成（{} 代表沒有）。statCalc 只接受下列欄位。
export const STAT_MOD_KEYS = ['critRate', 'critDmg', 'atkSpeedPct', 'dodge', 'lifesteal'];
export function sysStatMods(state) {
  if (!isFeatureOn('isekai')) return {};
  const sys = state && state.isekai && state.isekai.system;
  if (!sys || !sys.id) return {};
  if (bus.getActiveId() !== sys.id || bus.getActiveTier() !== (sys.tier || 0)) bus.setActive(sys.id, sys.tier || 0);
  const m = bus.collectStatMods({});
  const out = {};
  for (const k of STAT_MOD_KEYS) if (Number.isFinite(m[k]) && m[k] !== 0) out[k] = m[k];
  return out;
}
