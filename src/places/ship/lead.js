// Where Hob will be in t seconds if he just runs on: ahead() of src/sim/hurl.js with a steadier eye. It goes by how he has moved over the last moment, so trembling on the spot fools nobody and a mark that follows him does not jump about; and whoever runs round in a circle is expected further round it
import * as THREE from 'three'; const V3 = THREE.Vector3, { min, max, hypot, exp, atan2, sin, cos } = Math, W = new WeakMap(), wrap = d => atan2(sin(d), cos(d));
export const watch = (G, dt) => {
  if (!(dt > 0)) return; const H = G.hero, v = W.get(G) || W.set(G, new V3()).get(G), k = 1 - exp(-dt * 11), sp = hypot(v.x, v.z), w = atan2(v.x, v.z); v.x += (H.vel.x - v.x) * k; v.z += (H.vel.z - v.z) * k;
  const r = sp > 2.5 && hypot(v.x, v.z) > 2.5 ? wrap(atan2(v.x, v.z) - w) / dt : 0; v.y += (max(-1.4, min(1.4, r)) - v.y) * (1 - exp(-dt * 5));       // y: how fast he turns
};
export const ahead = (G, t, o = new V3()) => { const p = G.hero.pos, v = W.get(G); o.copy(p); if (!v) return o; const s = min(7, hypot(v.x, v.z)), n = 6, h = t / n; let w = atan2(v.x, v.z) + v.y * .08; for (let i = 0; i < n; i++) { w += v.y * h * .5; o.x += sin(w) * s * h; o.z += cos(w) * s * h; w += v.y * h * .5; } return o; };
