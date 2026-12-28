// What only happens in the town by night: lamps that come on one district at a time, a balloon that waits for him, a net over Hob's lane. G.home holds all of it. No drawing in here
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { PARTS } from './home/parts.js';
const V3 = THREE.Vector3, { min, max, abs, hypot, PI } = Math;
export const state = G => G.home ??= { districts: [], balloons: [], net: null, neighbors: [] };
export const lit = (G, id) => G.done.has('lit:' + id);
export const THREE_ = ['market', 'front', 'hill'], ready = G => THREE_.every(id => lit(G, id));       // what has to be lit before the last way opens
export const district = (L, x, z) => L.find(([, b]) => x >= b[0] && x < b[1] && z >= b[2] && z < b[3])?.[0];
// a basket under a balloon: it waits at one end, goes when he stands in it, and comes to the end where he is
class Balloon {
  constructor(G, e) { const m = this.m = new Mover('balloon:' + e.id, 3, .3, 3, 5); this.id = e.id; this.a = new V3(...e.p); this.b = new V3(...e.to); this.a.y += .3; this.b.y += .3; m.pos.copy(this.a); G.ph.movers.push(m); this.k = 0; this.v = 0; this.goal = 0; this.t = 0; this.up = max(this.a.y, this.b.y) + (e.over || 3.6); this.len = abs(this.up - this.a.y) + hypot(this.a.x - this.b.x, this.a.z - this.b.z); }
  // up first, then across, then down on to the place
  at(k, o) { const { a, b, up } = this, s = k * k * (3 - 2 * k), u = min(1, s / .55), w = max(0, (s - .4) / .6), q = w * w * (3 - 2 * w); o.set(a.x + (b.x - a.x) * q, 0, a.z + (b.z - a.z) * q); const h = u * u * (3 - 2 * u); o.y = a.y + (up - a.y) * h + (b.y - up) * max(0, (s - .85) / .15); return o; }
  step(G, dt) {
    const H = G.hero, m = this.m, x = H.pos.x - m.pos.x, z = H.pos.z - m.pos.z, on = H.st === 'ground' && abs(x) < 1.4 && abs(z) < 1.4 && abs(H.pos.y - m.pos.y) < .5, old = this.o ??= new V3(); old.copy(m.pos);
    if (this.k === this.goal) { this.t = on && !this.rode ? this.t + dt : 0; if (!on) this.rode = false; if (this.t > .7) { this.goal = 1 - this.goal; this.rode = true; G.emit('balloon', { b: this }); } else if (!on) { const far = p => hypot(H.pos.x - p.x, H.pos.z - p.z) + abs(H.pos.y - p.y) * 2, here = this.goal ? this.b : this.a, there = this.goal ? this.a : this.b; if (far(there) < 14 && far(here) > 14) this.goal = 1 - this.goal; } }
    else { const T = this.len / 5.2; this.k = this.goal > this.k ? min(1, this.k + dt / T) : max(0, this.k - dt / T); }
    this.at(this.k, m.pos); if (dt > 0) m.vel.copy(m.pos).sub(old).divideScalar(dt);
  }
}
// the net: from below and from above nobody gets through, on top one bounces. Gone once the last way is open and the house has fallen through it
class Net {
  constructor(G, e) { const [x0, x1, z0, z1] = this.box = e.box; this.y = e.h; this.sag = e.sag; this.M = []; const add = (x, y, z, sx, h, sz) => { const m = new Mover('net', sx, h, sz, 14); m.pos.set(x, y, z); G.ph.movers.push(m); this.M.push(m); return m; }, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; this.top = add(cx, this.y, cz, x1 - x0, .12, z1 - z0); for (const x of [x0, x1]) add(x, this.y, cz, .1, this.y - 1, z1 - z0); for (const z of [z0, z1]) add(cx, this.y, z, x1 - x0, this.y - 1, .1); this.dent = { p: new V3(0, -99, 0), t: 9, k: 0 }; }
  set on(v) { for (const m of this.M) m.on = v; } get on() { return this.top.on; }
  after(G, dt) { this.dent.t += dt; const H = G.hero; if (!this.on || H.lock || H.dead || H.st !== 'ground' || H.gnd?.mover !== this.top) return; H.st = 'air'; H.kind = 'jump'; H.jumps = 1; H.vel.y = 11.5; H.tAir = 0; H.gnd = null; this.dent.p.copy(H.pos); this.dent.t = 0; this.dent.k = 1; G.emit('bounce', { p: H.pos.clone() }); }
}
export default {
  ent(G, e) {
    const S = state(G); if (e.k === 'districts') { S.districts = e.L; return true; } if (e.k === 'balloon') { S.balloons.push(new Balloon(G, { ...e })); return true; }
    if (e.k === 'net') { S.net = new Net(G, e); S.net.on = !G.done.has('net'); return true; } for (const p of PARTS) if (p.ent?.(G, e)) return true; return false;
  },
  // the last fight only begins under a net that is torn
  held(G, z) { return z.id === 'yard' && !G.done.has('net') || PARTS.some(p => p.held?.(G, z)); },
  before(G, dt, I) { const S = state(G); for (const b of S.balloons) b.step(G, dt); for (const p of PARTS) p.before?.(G, dt, I); },
  after(G, dt, I) { const S = state(G); S.net?.after(G, dt); for (const p of PARTS) p.after?.(G, dt, I); },
};
// the net tears: whoever brings the last way calls this
export function tear(G, p) { const S = state(G); if (G.done.has('net')) return; G.done.add('net'); if (S.net) S.net.on = false; G.emit('nettorn', { p }); }
// where the lamps are on again nobody has to hurry on foot: there he may ride his board, on land. Everywhere else he carries it
export const ridable = G => { const p = G.hero.pos, id = p.y > 1.2 && district(state(G).districts, p.x, p.z); return !!id && id !== 'lane' && lit(G, id); };
