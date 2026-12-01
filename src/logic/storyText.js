// V363：對白動態文字（純函式）。{name}{class}{rebirth}{tier}{days}；旗標變體 {?flag:ch9_mercy|讓他安息了|讓他繼續守著了}
export function formatStory(text, ctx = {}) {
  const flags = ctx.flags || {};
  const vars = {
    name: ctx.name || '歸來者',
    class: ctx.className || '歸來者',
    rebirth: String((Number(ctx.rebirth) || 0) + 1),
    tier: String(Number(ctx.tier) || 0),
    days: String(Math.max(1, Number(ctx.days) || 1)),
  };
  return String(text || '')
    .replace(/\{\?([a-zA-Z0-9_]+):([a-zA-Z0-9_]+)\|([^|}]*)\|([^}]*)\}/g, (_, kind, key, a, b) => (kind === 'flag' && flags[key] ? a : b))
    .replace(/\{(name|class|rebirth|tier|days)\}/g, (_, k) => vars[k]);
}
