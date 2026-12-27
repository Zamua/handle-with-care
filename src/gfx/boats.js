// Boats (bake/boats.py): sloops that sail long rounds with the wind in their sails, smacks and rowing boats that rock where they are tied up, and who is on them.
// What they do with the water is up to the sea: seaY says how high it stands, HULLS tells it where to draw foam and a wake: eight numbers a boat, x, z, sin and cos of where its bow looks, half its length, half its beam on the water, metres a second, 0.
import * as THREE from 'three'; import { Gear } from './gear.js'; import { HULLS, seaY } from './world.js';
const { sin, cos, abs, min, max, hypot, atan2, sign, PI } = Math, M = new THREE.Matrix4(), N = new THREE.Matrix4(), Q = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), F = new THREE.Vector3(), rad = PI / 180, wrap = a => atan2(sin(a), cos(a));
const col = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const SIZE = { sloop: [3.55, 1.08], smack: [3.5, 1.24], dory: [1.7, .62] }, MAST = .62, OUT = 14 * rad, WIND = [.80, -.60];        // where the wind blows to
const SAILS = ['#f1e4c6', '#c4553c', '#3f8f94', '#e2a63a'].map(col), PAINT = ['#2f5f86', '#ece2cc', '#a83c2e', '#2f6f62'].map(col);
// who is on board: [where he stands or sits, the way he looks, what he does, who he is]. For sitting y is the bench
const CREW = { sloop: [[[.44, .49, -2.15], -62, 'sit', 'sailor'], [[-.30, .14, -1.35], 12, 'lookout', 'fisher'], [[-.44, .49, -1.7], 70, 'sit', 'child']], smack: [[[.10, .55, 2.05], 150, 'hammer', 'fisher'], [[-.35, .55, -2.65], 20, 'sweep', 'sailor']], dory: [[[0, .355, -.05], 180, 'sit', 'elder']] };
// there and back beside it with a wide turn at both ends. at(s): x, z, the way it looks, how much of a turn it is in
class Round {
  constructor(x, z, X, Z, r) { this.a = [x, z]; this.b = [X, Z]; const l = this.l = max(.1, hypot(X - x, Z - z)); this.h = [(X - x) / l, (Z - z) / l]; this.r = r; this.len = 2 * l + 2 * PI * r; }
  at(s, o) {
    s = (s % this.len + this.len) % this.len; const { a, b, h, l, r } = this, n = [-h[1], h[0]], half = l + PI * r, back = s >= half; if (back) s -= half; const q = back ? -1 : 1, c = back ? a : b, d = back ? b : a; o.turn = 0;
    if (s < l) { o.x = d[0] - n[0] * r * q + h[0] * s * q; o.z = d[1] - n[1] * r * q + h[1] * s * q; o.yaw = atan2(h[0] * q, h[1] * q); } else { const t = (s - l) / r, u = -cos(t) * r * q, v = sin(t) * r * q; o.x = c[0] + n[0] * u + h[0] * v; o.z = c[1] + n[1] * u + h[1] * v; o.yaw = atan2((n[0] * sin(t) + h[0] * cos(t)) * q, (n[1] * sin(t) + h[1] * cos(t)) * q); o.turn = sin(t); } return o;
  }
}
export class Boats {
  // L: [x, z, to x, to z, seconds for the way there, size, colour of the sail]. ents: those that are tied up come from the bake as moor
  constructor(R, L, ents = []) {
    this.R = R; this.t = 0; this.L = []; const o = {};
    L.forEach(([x, z, X, Z, T, s, c], i) => { s = min(1.3, max(.8, s * .72)); const W = new Round(x, z, X, Z, 5.5 * s), b = { t: 'sloop', i, s, W, d: W.len * (i * .31 % 1), go: min(2.8, max(1.8, hypot(X - x, Z - z) / T * 2.6)) + i % 3 * .2, v: 0, k: 0, sail: SAILS[c % 4], c: PAINT[(i + c) % 4], heel: 0 }; W.at(b.d, o); b.k = this.side(o.yaw); this.L.push(b); });
    for (const e of ents) if (e.k === 'moor') this.L.push({ t: e.t, i: this.L.length, s: e.size || 1, x0: e.p[0], z0: e.p[2], y0: e.p[1], yaw0: (e.a || 0) * rad, c: col(e.c), v: 0 });
    const n = t => this.L.filter(b => b.t === t).length; this.G = {}; for (const [t, L] of Object.entries({ sloop: ['paint', 'fit', 'spar', 'sail_l', 'sail_r'], smack: ['paint', 'fit'], dory: ['paint', 'fit'] })) if (n(t)) for (const k of L) this.G[`${t}_${k}`] = new Gear(R, `${t}_${k}`, n(t));
  }
  // the side the wind pushes the sails to: 1 is towards x of the boat
  side(yaw) { return sign(WIND[0] * cos(yaw) - WIND[1] * sin(yaw)) || 1; }
  man(people) {
    if (this.people === people) return; this.people = people; for (const b of this.L) { b.crew = []; CREW[b.t].forEach(([p, a, clip, who], j) => { if (b.t === 'sloop' ? j && (b.i + j) % 2 : (b.i * 5 + j * 3) % (b.t === 'dory' ? 3 : 4)) return; const q = people.one(who, { clip, clip0: clip, boat: b, size: who === 'child' ? .92 : 1, x: b.x || 0, y: -50, z: b.z || 0 }); q.home = [q.x, q.y, q.z]; q.yaw0 = 0; b.crew.push([q, p, a * rad]); people.stay.push(q); people.all.push(q); }); }
  }
  step(dt, people) {
    if (people) this.man(people); this.t += dt; const T = this.t, C = this.R.cam.position, o = this.o ??= {}, G = this.G; this.R.cam.getWorldDirection(F); for (const k in G) G[k].begin();
    for (const b of this.L) {
      const [hl, hw] = SIZE[b.t], w = b.i * 1.7;
      if (b.W) { b.W.at(b.d, o); b.v += (b.go * (1 - .35 * o.turn) - b.v) * min(1, dt * .6); b.d = (b.d + b.v * dt) % b.W.len; b.x = o.x; b.z = o.z; b.yaw = o.yaw + sin(T * .31 + w) * .03; const to = this.side(b.yaw); b.k += max(-dt * .8, min(dt * .8, to - b.k)); }
      else { b.x = b.x0 + sin(T * .37 + w) * .05; b.z = b.z0 + cos(T * .29 + w) * .05; b.yaw = b.yaw0 + sin(T * .23 + w) * .02; }
      b.far = hypot(b.x - C.x, b.z - C.z);
      // it lies on the water: bow, stern and both sides each want to be where the waves are
      const s = sin(b.yaw), c = cos(b.yaw), l = hl * b.s * .8, m = hw * b.s, f = seaY(b.x + s * l, b.z + c * l), a = seaY(b.x - s * l, b.z - c * l), r = seaY(b.x + c * m, b.z - s * m), q = seaY(b.x - c * m, b.z + s * m), soft = b.W ? .8 : .55, y = (f + a + r + q) / 4, e = b.first ? min(1, dt * 5) : 1; b.first = 1;
      b.y = (b.y || 0) + (y * .85 - (b.y || 0)) * e; const pitch = -atan2(f - a, 2 * l) * soft + sin(T * .9 + w) * .012, heel = atan2(r - q, 2 * m) * soft * .5 + sin(T * .75 + w * 2) * (b.W ? .018 : .014) - (b.W ? b.k * (.085 + .02 * sin(T * .43 + w)) * (1 - .5 * o.turn) : 0); b.pitch = (b.pitch || 0) + (pitch - (b.pitch || 0)) * e; b.heel = (b.heel || 0) + (heel - (b.heel || 0)) * e;
      M.makeRotationFromEuler(E.set(b.pitch, b.yaw, b.heel)).scale(P.setScalar(b.s)).setPosition(b.x, (b.y0 || 0) + b.y, b.z); b.seen = !this.gone && ((b.x - C.x) * F.x + (b.z - C.z) * F.z > -30 || b.far < 40);
      if (b.crew) for (const [p, at, a] of b.crew) { P.set(...at).applyMatrix4(M); p.x = P.x; p.y = P.y - (p.clip === 'sit' ? .47 * p.size : 0); p.z = P.z; p.yaw = wrap(b.yaw + a); p.vis = b.seen ? 1 : 0; }
      if (!b.seen) continue; G[b.t + '_paint'].add(M, ...b.c); G[b.t + '_fit'].add(M);
      if (b.W) { const k = (b.k < 0 ? -1 : 1) * max(.07, abs(b.k)) * (1 + .05 * sin(T * 1.9 + w) * abs(b.k)); N.makeTranslation(0, 0, MAST); Q.multiplyMatrices(M, N); G.sloop_spar.add(N.makeRotationY(-OUT * k).premultiply(Q)); G[b.k < 0 ? 'sloop_sail_l' : 'sloop_sail_r'].add(N.makeScale(abs(k), 1, 1).premultiply(Q), ...b.sail); }
    }
    for (const k in G) G[k].end(); let n = 0; if (!this.gone) for (const b of (this.near ??= [...this.L]).sort((a, b) => a.far - b.far)) { if (n >= 32) break; const [l, w] = SIZE[b.t]; HULLS.set([b.x, b.z, sin(b.yaw), cos(b.yaw), l * b.s, w * b.s, b.v, 0], n++ * 8); } HULLS.n = n;
  }
  dispose() { for (const k in this.G) this.G[k].dispose(); this.G = {}; this.L.length = 0; HULLS.n = 0; }
}
