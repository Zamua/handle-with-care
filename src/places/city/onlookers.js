// Who in the streets can be filmed looking up at the clock tower: found when the scene begins, so that it holds however the city changes
import * as THREE from 'three'; import { people } from '../city_rules.js';
const V3 = THREE.Vector3, { sin, cos, hypot, atan2, min } = Math;
// G: the game, o: the foot of the tower. close: faces from the front, n of them, far from each other. wide: from behind their backs up to the dials
export function onlookers(G, o, n = 2) {
  const P = people(G)?.talk || [], ph = G.ph, a = new V3(), b = new V3(), d = new V3(), free = (p, q) => { d.copy(q).sub(p); const l = d.length(); return !ph.ray(p, d.multiplyScalar(1 / l), l - .05, true); };
  // nobody else may stand between the camera and him
  const alone = (p, x0, z0, x1, z1) => !P.some(q => { if (q === p) return false; const ux = x1 - x0, uz = z1 - z0, k = Math.max(0, min(1, ((q.x - x0) * ux + (q.z - z0) * uz) / (ux * ux + uz * uz))); return hypot(q.x - x0 - ux * k, q.z - z0 - uz * k) < .62; });
  const near = P.map(p => ({ p, r: hypot(p.x - o.x, p.z - o.z), to: atan2(o.x - p.x, o.z - p.z), more: P.filter(q => q !== p && hypot(q.x - p.x, q.z - p.z) < 5).length })).filter(q => q.r > 24 && q.r < 190).sort((s, t) => t.more - s.more || s.r - t.r);
  let wide = null, best = 0; for (const { p, r, to, more } of near) { if (r < 55 || !more) continue; for (const s of [.35, -.35, .7, -.7]) { const w = to + Math.PI + s; a.set(p.x + sin(w) * 3.6, p.y + .75, p.z + cos(w) * 3.6); let k = 0; for (const y of [30, 60, 90, 112]) if (free(a, b.set(o.x + (a.x - o.x) / r * 16, o.y + y, o.z + (a.z - o.z) / r * 16))) k += y > 80 ? 2 : 1; k += min(3, more) * .5; if (k > best && free(a, b.set(p.x, p.y + 1.2, p.z))) { best = k; wide = { p, k, at: a.toArray(), r, look: [p.x, p.y + 2.2, p.z], up: [o.x + (p.x - o.x) * .55, o.y + 48, o.z + (p.z - o.z) * .55] }; } } }
  const close = []; for (const { p, to } of near) { if (close.length >= n) break; if ([wide, ...close].some(c => c && (hypot(c.p.x - p.x, c.p.z - p.z) < 24 || c !== wide && c.p.who === p.who))) continue; const h = p.y + 1.42 * p.size * (p.who === 'child' ? .8 : 1);
    for (const s of [.45, -.45, .75, -.75]) { const w = to + s; a.set(p.x + sin(w) * 2.5, h - .22, p.z + cos(w) * 2.5); b.set(p.x, h, p.z); if (!free(a, b) || !alone(p, a.x, a.z, p.x, p.z)) continue; const back = ph.ray(b, d.set(-sin(w), 0, -cos(w)), 9, true); if (back) continue; close.push({ p, at: a.toArray(), look: b.toArray(), to: [a.x - sin(w) * .35, a.y, a.z - cos(w) * .35], light: [p.x + sin(w - s * 2) * 1.8, h + 1, p.z + cos(w - s * 2) * 1.8] }); break; } }
  return { close, wide };
}
