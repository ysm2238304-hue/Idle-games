// V381 穿越重構：階段判斷的唯一入口。旗標關閉時永遠回傳 false，行為與 V380 相同。
import { isFeatureOn } from '../config/featureFlags.js?v=386';

export function isNoviceStage(state) {
  return isFeatureOn('isekai') && state?.isekai?.awakening?.stage === 'novice';
}
