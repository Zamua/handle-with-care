// What stands in the way of the carried house (haul.js): a heap of everybody's furniture on the road. What lies on top comes away first. Each piece he pulls out goes over to the side of the street, where it stands from then on
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { due } from '../dawn_rules.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, min, max, abs, hypot, PI } = Math, E = new THREE.Euler(0, 0, 0, 'YXZ'), A = new THREE.Matrix4(), a = new V3(), SIZE = 1.5, big = new V3(SIZE, SIZE, SIZE), Y = 17.02;
// n: what (dawn_gear.bin), s: how big as it lies, p: the middle of its foot in the heap, e: how it is turned, y: how far its own foot is over that because it lies, on: what lies on it, to: where it goes (x, z, yaw)
export const HEAP = [
  { n: 'p_bike', s: [.8, 1.5, 2.5], p: [-100.6, 2.37, -6.4], e: [0, .2, .12], on: [], to: [-97.0, -16.6, 0] },
  { n: 'th_table', s: [2.4, 1.15, 1.7], p: [-100.6, 1.22, -6.4], e: [0, .1, 0], on: [0], to: [-104, -20.6, PI / 2] },
  { n: 'th_wardrobe', s: [2.25, 1.2, 3.1], p: [-100.6, 0, -6.4], e: [PI / 2, 0, 0], lie: [0, .6, -1.55], on: [1], to: [-104.2, -23.4, PI / 2] },
  { n: 'th_clock', s: [.9, .85, 3], p: [-98, 1.45, -6.1], e: [PI / 2, .06, 0], lie: [0, .42, -1.5], on: [], to: [-97.1, -19.4, -PI / 2] },
  { n: 'th_chest', s: [1.5, .75, 1.1], p: [-98, .7, -4.9], e: [0, .1, 0], on: [3], to: [-97.2, -21.6, -PI / 2] },
  { n: 'th_dresser', s: [1.8, 1.42, 1.0], p: [-98, 0, -7.3], e: [0, PI, 0], on: [3], to: [-97.2, -23.8, -PI / 2] },
  { n: 'th_sofa', s: [3.1, 1.25, 1.35], p: [-98.05, 0, -4.9], e: [0, 0, 0], on: [4], to: [-104.2, -26.4, PI / 2] },
];
export const PULLS = { r: 10, time: .8, fly: .9 };
class Heap {
  constructor(G) { const done = G.zones.hill.fin; this.L = HEAP.map((q, i) => { const m = new Mover('heap', ...q.s, 4); G.ph.movers.push(m); m.has = () => false; return { ...q, i, m, k: 0, t: done ? 9 : -1, at: new V3(), q: new Q4(), c: new V3(), h: new V3(...q.p).setY(Y + q.p[1] + q.s[1] / 2) }; }); for (const l of this.L) this.put(G, l); }
  free(l) { return l.on.every(i => this.L[i].t >= 0); }
  put(G, l) {
    const H = G.hero, lie = l.lie || [0, 0, 0], shake = (l.shake || 0) * .05 * sin(G.time * 31), d = a.set(H.pos.x - l.h.x, 0, H.pos.z - l.h.z).normalize(), pull = l.t < 0 ? l.k * .7 : 0, u = l.t < 0 ? 0 : min(1, l.t / PULLS.fly), w = u * u * (3 - 2 * u), x0 = l.fx ?? l.p[0], z0 = l.fz ?? l.p[2]; if (l.t < 0) { l.dx = d.x * pull; l.dz = d.z * pull; } else if (l.t > PULLS.fly) l.dx = l.dz = 0;
    E.set(l.e[0] * (1 - w), l.e[1] + (l.to[2] - l.e[1]) * w, l.e[2] * (1 - w) + shake); l.q.setFromEuler(E); l.at.set(x0 + (l.dx || 0) * (1 - w) + (l.to[0] - x0) * w + shake, Y + l.p[1] * (1 - w) + sin(u * PI) * 2.6 + pull * .25, z0 + (l.dz || 0) * (1 - w) + (l.to[1] - z0) * w); l.c.set(l.at.x, l.at.y + l.s[1] / 2, l.at.z); l.at.add(a.set(lie[0], lie[1], lie[2]).multiplyScalar(1 - w));
    const m = l.m, land = l.t >= PULLS.fly; if (land && !l.set) { const h = l.lie ? l.s[2] : l.s[1], dd = l.lie ? l.s[1] : l.s[2], n = new Mover('heap', l.s[0], h, dd, 4); n.has = m.has; n.on = false; G.ph.movers[G.ph.movers.indexOf(m)] = n; l.m = n; l.set = true; l.hh = h; n.pos.set(l.to[0], Y + h, l.to[1]); n.yaw = l.to[2]; }
    if (l.set) { if (!l.m.on && !(hypot(H.pos.x - l.to[0], H.pos.z - l.to[1]) < 1.9 && H.pos.y < Y + l.hh)) l.m.on = true; } else { m.on = l.t < 0; m.pos.set(l.p[0] + (l.dx || 0), Y + l.p[1] + l.s[1], l.p[2] + (l.dz || 0)); m.yaw = l.lie ? l.e[1] : l.e[1]; }
  }
  step(G, dt, I, Q) {
    const H = G.hero, z = G.zones.hill, left = this.L.filter(l => l.t < 0); if (left.length) {
      const near = due(G, 'hill') && hypot(H.pos.x + 99.5, H.pos.z + 6) < 24 && abs(H.pos.y - Y) < 6; if (near && !z.on && !H.dead) Q.begin('hill');
      let n = left.find(l => H.pull?.id === l); if (!n && near) { let s = 1e9; for (const l of left) { const x = l.h.x - H.pos.x, y = l.h.z - H.pos.z, d = hypot(x, y) || .1, w = d + (this.free(l) ? 0 : 1) + 2.5 * (1 - (x * sin(H.yaw) + y * cos(H.yaw)) / d); if (w < s) { s = w; n = l; } } }
      for (const l of left) { l.shake = 0; if (l !== n || !H.pull) l.k = max(0, l.k - dt * 2); }
      if (n) { const free = this.free(n); n.k = min(1, n.k + Q.pull({ p: n.c, id: n, r: PULLS.r, k: n.k, stuck: !free, say: 'Hold to pull' }) / PULLS.time); if (H.pull?.id === n && H.pull.held && !free) { n.shake = H.pull.s; for (const i of n.on) this.L[i].shake = this.L[i].t < 0 ? H.pull.s * 1.6 : 0; if (!this.told) { this.told = true; G.emit('under', { p: n.c.clone() }); } } if (n.k >= 1) { n.t = 0; H.pull = null; H.calm = .14; G.emit('outof', { p: n.c.clone() }); } }
    } else if (!z.fin && this.L.every(l => l.t > PULLS.fly)) Q.solved('hill', H.pos.clone().setY(H.pos.y + 1));
    for (const l of this.L) { if (l.t >= 0) { const t = l.t; l.t += dt; if (t < PULLS.fly && l.t >= PULLS.fly) G.emit('setdown', { p: l.c.clone() }); } if (l.t < 30) this.put(G, l); }
  }
}
Heap.draw = X => { let g = null; return {
  on: { under({ p }) { X.snd('strain', p, .7); X.snd('squeak', p, .7); }, outof({ p }) { X.snd('whoosh', p); X.snd('crumple', p, .5); }, setdown({ p }) { X.snd('clack', p); X.snd('land', p); X.fx.puff(p, 8, '#cfc4b0', .5, 2, .6); } }, leave() { for (const k in g || {}) g[k].dispose(); g = null; },
  tick(dt, G) { const h = G.dawn.hauls.L.find(l => l instanceof Heap); g ??= Object.fromEntries(HEAP.map(l => [l.n, new X.Gear(X.R, l.n, 1)])); const near = X.R.cam.position.distanceTo(h.L[2].c) < 110; for (const l of h.L) { g[l.n].begin(); if (near) g[l.n].add(A.compose(l.at, l.q, big)); g[l.n].end(); if (near && G.zones.hill.on && l.t < 0 && h.free(l) && G.hero.pull?.id !== l) X.fx.lamp(a.copy(l.c), '#5fd8ff', 4, .7 + .3 * sin(G.time * 4 + l.i), .05); } },
}; };
export const HILL = [Heap];
