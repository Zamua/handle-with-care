// What only happens in the storage hall: belts that carry whoever stands on them (and let him keep that speed when he jumps off), parcels that ride on them, shelves that roll together, a shelf let down by its own bolt.
// No drawing in here, it also runs in node. The place's file (hall.js) draws G.belts, G.squeeze and G.bells.
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { LABEL, stackStep } from './hall_cast.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, PI } = Math, a = new V3(), DOWN = new V3(0, -1, 0), rad = PI / 180;
// boxes: metres from one parcel to the next. Every second one is flat enough to be stepped over, the others must be jumped or walked round
export const BOX = [[1.7, 1.05, 1.5], [1.4, .62, 1.9], [1.9, 1.25, 1.6]], FAR = [22, 8, 1]; export const VAN = { at: [506.4, 2.6, PI / 3], size: [1.9, 1.9, 3.7] };
const belt = (G, e) => { const [x, y, z] = e.p, yaw = (e.a || 0) * rad, m = new Mover('belt:' + e.id, ...e.size, 3); m.pos.set(x, y, z); m.yaw = yaw; G.ph.movers.push(m); const b = { id: e.id, m, p: m.pos, yaw, w: e.size[0], L: e.size[2], v0: e.v, v: e.v, dir: 1, flip: e.flip, run: 0, boxes: [], dx: sin(yaw), dz: cos(yaw) };
  if (e.boxes) for (let i = 0, n = Math.floor(b.L / e.boxes); i < n; i++) { const s = BOX[i % 3], q = new Mover('box:' + e.id + i, ...s, 3); q.parcel = true; q.yaw = yaw; G.ph.movers.push(q); b.boxes.push({ m: q, s0: i * b.L / n, h: s[1], side: ((i * 7 + b.id.length * 3 + b.id.charCodeAt(1)) % 5 - 2) / 2 * (b.w / 2 - 1.05), k: i % 3, s: 0 }); } G.belts.push(b); };
const squeeze = (G, e) => { const S = { zone: e.id, k: 0, e, side: [-1, 1].map(s => { const m = new Mover('roll' + s, e.w, e.h, e.d, 3); m.pos.set(e.p[0], e.p[1] + e.h - .1, e.p[2] + s * (e.wide + e.d / 2)); G.ph.movers.push(m); return { m, s }; }) }; G.squeeze = S; };
// what a saved game says has happened already
const init = G => { G.set = true; for (const b of G.belts) if (b.flip && G.done.has('r:' + b.flip)) { b.dir = -1; b.v = -b.v0; } for (const o of G.valves) if (G.done.has('r:' + o.id) || o.lift && G.check?.id === 'door') { o.k = 1; o.st = 'done'; o.up = 0; const l = G.lifts.find(l => l.id === o.lift); if (l) l.wound = 1; } };
export default {
  ent(G, e) {
    G.belts ??= []; G.bells ??= []; if (e.k === 'belt') { belt(G, e); return true; } if (e.k === 'squeeze') { squeeze(G, e); return true; } if (e.k === 'bell') { G.bells.push({ id: e.id, p: new V3(...e.p), n: 0, t: 9 }); return true; } if (e.k === 'things') { G.things = e; return true; } return false;
  },
  before(G, dt, I) {
    const H = G.hero; if (!G.set) init(G);
    // a label holds him back until it has dried off or he has jumped it loose
    if (G.sticky > 0) { G.sticky -= dt; if (H.st !== 'rail' && H.st !== 'hook') { I.x *= LABEL.slow; I.z *= LABEL.slow; } if (I.jump) G.sticky -= LABEL.jump; if (G.sticky <= 0) { G.sticky = 0; G.emit('unstick', {}); } }
    stackStep(G, dt);
    // how deep a fall may go: the shelf road, everything after the rail, and the ground at the end once the shelf is let down
    const o = G.valves.find(o => o.lift === 'van'); G.floorY = H.pos.x < 204 ? FAR[0] : o && (o.k > 0 || G.check?.id === 'door') ? FAR[2] : FAR[1];
    for (const b of G.belts) {
      const o = b.flip && G.valves.find(o => o.id === b.flip); if (o && o.k >= 1 && !G.done.has('r:' + b.flip)) { G.done.add('r:' + b.flip); G.emit('flip', { id: b.flip }); } if (b.flip && G.done.has('r:' + b.flip)) b.dir = -1;
      const w = b.v0 * b.dir; b.v += max(-dt * 9, min(dt * 9, w - b.v)); b.m.vel.set(b.dx * b.v, 0, b.dz * b.v); b.run += b.v * dt;
      for (const q of b.boxes) { const s = ((q.s0 + b.run) % b.L + b.L) % b.L; q.m.on = s > .7 && s < b.L - .7; q.s = s - b.L / 2; q.m.pos.set(b.p.x + b.dx * q.s + b.dz * q.side, b.p.y + q.h, b.p.z + b.dz * q.s - b.dx * q.side); q.m.vel.copy(b.m.vel); }
    }
    const S = G.squeeze, z = S && G.zones[S.zone]; if (S) { const on = G.fight === z && z.wave === 1 && !z.fin, was = S.k; S.t = on ? (S.t || 0) + dt : 0; if (on && S.t > 1.2 && !S.said) { S.said = true; G.emit('squeeze', { on: true }); } if (!on && S.said) { S.said = false; G.emit('squeeze', { on: false }); }
      S.k = max(0, min(1, S.k + (on && S.t > 1.2 ? dt / 5.5 : -dt / 3.2))); const e = k => k * k * (3 - 2 * k), at = k => S.e.wide + (S.e.narrow - S.e.wide) * e(k) + S.e.d / 2; S.moving = S.k !== was;
      for (const q of S.side) { const z1 = S.e.p[2] + q.s * at(S.k); q.m.vel.set(0, 0, dt > 0 ? (z1 - q.m.pos.z) / dt : 0); q.m.pos.z = z1; } if (S.moving) for (const c of [...G.crates]) if (S.side.some(q => q.m.has(a.set(c.p.x, c.p.y + .4, c.p.z), .3))) G.breakCrate(c, { hot: true, now: true }); }
    // the shelf with the van comes back up when he is no longer on it
    if (o && o.k > 0 && o.k < 1 && !H.turn && o.st === 'ready') { const l = G.lifts.find(l => l.id === 'van').m; G.leftT = !l.has(H.pos, 1.2) && !G.van.has(H.pos, 1.2) ? (G.leftT || 0) + dt : 0; if (G.leftT > .8) { o.st = 'back'; G.leftT = 0; } }
    // the van is solid and goes with its shelf
    if (o) { const l = G.lifts.find(l => l.id === 'van').m; if (!G.van) { G.van = new Mover('l:van', ...VAN.size, 3); G.van.yaw = VAN.at[2]; G.ph.movers.push(G.van); } G.van.pos.set(VAN.at[0], l.pos.y + VAN.size[1], VAN.at[1]); G.van.vel.copy(l.vel); }
    this.on = H.st === 'ground' && !H.turn ? H.gnd?.mover : null; for (const q of G.bells) { q.t += dt; if (q.t > 1.4 && H.m && !H.m.throw && H.m.t > .08 && q.p.distanceTo(H.pos) < 1.9) { q.t = 0; q.n++; G.emit('bell', q); } }
  },
  after(G, dt) {
    // the ground stays behind, its speed does not: a jump off a belt is as much longer as the belt was fast
    const H = G.hero, m = this.on; if (H.st === 'ground' || H.st === 'rail' || H.st === 'hook' || H.dead || H.lock || H.cling) G.carry = null; else if (m && H.st === 'air' && (m.vel.x || m.vel.z) && !m.crate && m.id !== 'l:van') { G.carry = new V3(m.vel.x, 0, m.vel.z); G.emit('carry', { v: G.carry }); }
    const c = G.carry; if (c) { if (H.gliding) c.multiplyScalar(1 - .5 * dt); if (H.wallN) { const [x, z] = H.wallN, d = c.x * x + c.z * z; if (d < 0) { c.x -= d * x; c.z -= d * z; } } H.pos.addScaledVector(c, dt); }
    // everybody else who stands on a belt, and what lies on it
    for (const b of G.belts) { if (abs(H.pos.x - b.p.x) + abs(H.pos.z - b.p.z) > 60) continue; for (const f of G.foes) if (!f.dead && !f.k.fly && !f.k.boss && f.gnd && abs(f.pos.y - b.p.y) < .2 && b.m.has(f.pos, .1)) { f.pos.x += b.m.vel.x * dt * .8; f.pos.z += b.m.vel.z * dt * .8; } for (const q of G.coins) if (q.rest && !q.on && abs(q.p.y - b.p.y - .22) < .2 && b.m.has(q.p, .3)) { q.p.addScaledVector(b.m.vel, dt); if (!b.m.has(q.p, .2)) { q.rest = false; q.fy = null; } } for (const q of G.crates) if (!q.vy && abs(q.p.y - b.p.y) < .1 && b.m.has(q.p)) { q.p.addScaledVector(b.m.vel, dt); q.m.pos.x = q.p.x; q.m.pos.z = q.p.z; } }
  },
};
