// Scattered things that stick in the house next door (a shutter, a fan) or grow in a chalet are not drawn: src/places/nudge.json, hide: { kind: [[x, y, z], ...] }, written by dev/check/hide.mjs. m: twelve numbers each, the last of every four is the place. Gives back the numbers without them
export function hide(H, name, m) {
  const L = H?.[name]; if (!L) return m; m = m.slice(); for (let i = 0; i < m.length; i += 12) if (L.some(p => Math.abs(p[0] - m[i + 3]) < .06 && Math.abs(p[1] - m[i + 7]) < .06 && Math.abs(p[2] - m[i + 11]) < .06)) for (const j of [0, 1, 2, 4, 5, 6, 8, 9, 10]) m[i + j] = 0; return m;
}
