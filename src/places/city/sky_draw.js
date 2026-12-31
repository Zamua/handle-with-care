// The races over the roofs (sky.js) as one sees and hears them: gates, roads and cables in the air with the pods that hold them up, fans, hurdles, crates on trolleys, and the board on the corner that has all tracks on it. All shapes are made here in code, no bake. The clock and the pages: src/races.js
import * as THREE from 'three'; import { made } from '../../gfx/fence.js'; import { Many } from '../../gfx/model.js'; import { Mover } from '../../sim/phys.js'; import { TRACKS } from './sky_tracks.js'; import { ribbon, SIGN } from './sky.js';
const V3 = THREE.Vector3, UP = new V3(0, 1, 0), { sin, cos, min, max, abs, hypot, atan2, PI, random, ceil } = Math, RAD = PI / 180;
const ORANGE = [.93, .36, .07], WHITE = [.95, .93, .86], IRON = [.12, .14, .19], DECK = [.30, .34, .42], GOLD = [.93, .62, .14], CARD = [.72, .50, .29], TAPE = [.88, .74, .48], NAVY = [.07, .10, .17], LIT = [1, .72, .14], CYAN = [.35, .92, 1], METAL = [225, 0, 240, 0], GLOW = [0, 130, 240, 0], LAMP = [0, 255, 240, 0];
const box = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), tube = (r, h, n = 10, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n), WIDE = 5.6, TALL = 6.2;
// an arrow head out of two bars, pointing to +x turned by t
const head = (x, y, z, s, t = 0) => [1, -1].map(k => box(s, s * .30, .06, -s / 2 + .04, 0, 0).rotateZ(-k * .82).rotateZ(t).translate(x, y, z));
// a gate: two striped poles and a banner of squares between them. on: the next one, with lamps; end: the last one, black and white
function gate(on, end) {
  const L = [], n = 14, w = WIDE * 2 / n; for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) L.push([tube(.17, TALL / 6, 12).translate(s * WIDE, (i + .5) * TALL / 6, 0), i % 2 ? WHITE : end ? IRON : ORANGE, on ? [0, 45, 240, 0] : undefined]); L.push([tube(.55, .18, 16, .42).translate(s * WIDE, .09, 0), IRON], [new THREE.SphereGeometry(.34, 14, 10).translate(s * WIDE, TALL + .2, 0), on ? LIT : IRON, on ? LAMP : METAL]); }
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) L.push([box(w, .5, .07, -WIDE + (i + .5) * w, TALL - .3 - k * .5, 0), (i + k) % 2 ? WHITE : end ? [.05, .06, .08] : ORANGE, on ? [0, 70, 240, 0] : undefined]); L.push([box(WIDE * 2, .07, .12, 0, TALL - .02, 0), IRON], [box(WIDE * 2, .07, .12, 0, TALL - 1.08, 0), IRON]); return L;
}
// one round a cable
const hoop = on => { const L = []; for (let i = 0; i < 16; i++) L.push([new THREE.TorusGeometry(3.3, .20, 8, 4, PI / 8).rotateZ(i * PI / 8).translate(0, 1.2, 0), i % 2 ? WHITE : ORANGE, on ? [0, 110, 240, 0] : undefined]); if (on) for (let i = 0; i < 8; i++) L.push([new THREE.SphereGeometry(.24, 10, 8).translate(cos(i * PI / 4) * 3.3, 1.2 + sin(i * PI / 4) * 3.3, 0), LIT, LAMP]); return L; };
// what keeps everything up: a pod like those under the cars, its lamp below
const pod = () => [[new THREE.SphereGeometry(.62, 16, 8, 0, 7, 0, PI / 2).scale(1, .6, 1).translate(0, -.45, 0), IRON, METAL], [tube(.50, .16, 16, .62).translate(0, -.53, 0), IRON, METAL], [tube(.42, .06, 16).translate(0, -.63, 0), CYAN, LAMP], [tube(.09, .5, 8).translate(0, -.24, 0), IRON, METAL]];
const crate = () => { const L = [[box(1, 1, 1), CARD]]; for (const s of [-1, 1]) { L.push([box(1.02, .10, 1.02, 0, s * .455, 0), [.50, .33, .18]], [box(.16, 1.012, 1.012, s * .0, 0, 0), TAPE]); for (const k of [-1, 1]) L.push([box(.09, 1.02, .09, s * .47, 0, k * .47), [.50, .33, .18]]); } return L; };
// the sign at the outside of a bend, seen from behind: +x is his left
const bend = t => [[box(1.7, 1.1, .08, 0, 1.25, 0), NAVY], [box(.08, 1.2, .08, -.6, .4, .06), IRON], [box(.08, 1.2, .08, .6, .4, .06), IRON], ...[-.30, .34].flatMap(x => head(x + (t ? -.30 : .30), 1.25, -.07, .62, t)).map(g => [g, LIT, GLOW])];
const SHAPES = {
  skygate: () => gate(false), skynext: () => gate(true), skyend: () => gate(true, true), skyhoop: () => hoop(false), skyhoop2: () => hoop(true), skypod: pod, skycrate: crate,
  skydeck: () => [[box(1, .42, 1, 0, -.27, 0), IRON], [box(1, .06, 1, 0, -.03, 0), DECK], [box(.012, .02, .55, 0, .006, 0), WHITE]], skycurb: () => [[box(.34, .24, 1, 0, .02, 0), WHITE, [0, 30, 240, 0]]],
  skychev: () => bend(0), skychev2: () => bend(PI),
  skycord: () => [[tube(.10, 1, 9).rotateX(PI / 2), GOLD, METAL]], skybead: () => [[new THREE.IcosahedronGeometry(.17, 1), LIT, LAMP]],
  skybar: () => { const L = Array.from({ length: 7 }, (_, i) => [box(1 / 7, .22, .10, -.5 + (i + .5) / 7, .47, 0), i % 2 ? WHITE : [.86, .16, .10], i % 2 ? undefined : [0, 60, 240, 0]]); return [...L, [box(1, .05, .05, 0, .16, 0), IRON]]; }, skyleg: () => [[box(.10, .72, .10, 0, .32, 0), IRON], [box(.10, .07, .8, 0, .0, 0), IRON]],
  skyfan: () => { const L = [[new THREE.CylinderGeometry(1.75, 1.95, .55, 28, 1, true).translate(0, .28, 0), WHITE], [new THREE.CylinderGeometry(1.62, 1.62, .5, 28, 1, true).scale(-1, 1, 1).translate(0, .30, 0), IRON], [new THREE.TorusGeometry(1.70, .10, 8, 32).rotateX(PI / 2).translate(0, .56, 0), ORANGE], [tube(1.60, .05, 28).translate(0, .06, 0), [.04, .05, .07]]]; for (let i = 0; i < 3; i++) L.push([box(3.3, .05, .06, 0, .54, 0).rotateY(i * PI / 3), IRON, METAL]); for (const r of [.55, 1.1]) L.push([new THREE.TorusGeometry(r, .03, 6, 24).rotateX(PI / 2).translate(0, .54, 0), IRON, METAL]); return L; },
  skyblade: () => [...Array.from({ length: 5 }, (_, i) => [box(1.35, .05, .52, .82, .30, 0).rotateX(.35).rotateY(i * PI * .4), [.62, .68, .74], METAL]), [tube(.26, .22, 14).translate(0, .32, 0), ORANGE]],
  // the trolley with the crate: posts at both ends of a beam that is one metre long and gets stretched
  skypost: () => [[box(.28, 7.4, .28, 0, 3.7, 0), ORANGE], [box(.9, .14, 1.6, 0, .07, 0), IRON]], skybeam: () => [[box(1, .34, .34), ORANGE], [box(1, .06, .5, 0, -.2, 0), IRON]], skyrope: () => [[tube(.05, 1, 6), IRON], [box(.6, .06, .5, 0, .5, 0), GOLD, METAL]],
};
// the board on the corner: the roofs of the town from above and the four ways over them
function board() {
  const W = 2.9, H = 2.2, y0 = .85, L = [[box(.13, 3.2, .13, -W / 2 - .02, 1.6, 0), IRON], [box(.13, 3.2, .13, W / 2 + .02, 1.6, 0), IRON], [box(W, H, .08, 0, y0 + H / 2, 0), NAVY], [box(W + .3, .11, .2, 0, y0 + H + .05, 0), ORANGE], [box(W + .3, .11, .2, 0, y0 - .05, 0), ORANGE]], n = 22, at = (x, z) => [(x - 12) / 640 * (W - .24), y0 + H / 2 - (z + 60) / 500 * (H - .2)];
  for (let i = 0; i < n; i++) L.push([box((W + .3) / n, .16, .1, -(W + .3) / 2 + (i + .5) * (W + .3) / n, y0 + H + .20, 0), i % 2 ? WHITE : [.05, .06, .08], i % 2 ? [0, 90, 240, 0] : undefined]); for (let i = 0; i < 9; i++) L.push([new THREE.SphereGeometry(.07, 10, 8).translate(-W / 2 + (i + .5) * W / 9, y0 + H + .36, 0), LIT, LAMP]);
  for (const x of [-268, -225, -157, -112, -48, 2, 76, 119, 180, 221, 280, 312]) for (const z of [-292, -245, -183, -141, -80, -34, 30, 69, 139, 178]) { const [u, v] = at(x, z); if (abs(v - y0 - H / 2) < H / 2 - .1) L.push([box(.13, .10, .012, u, v, .046), [.42, .52, .66], [0, 60, 240, 0]]); }
  TRACKS.forEach((q, i) => { const c = new THREE.Color(q.tone), C = [c.r, c.g, c.b]; let u = null; for (const w of q.one || q.way) { const v = at(w[0], w[1]); if (u) { const d = hypot(v[0] - u[0], v[1] - u[1]); L.push([box(d + .03, .05, .014).rotateZ(atan2(v[1] - u[1], v[0] - u[0])).translate((u[0] + v[0]) / 2, (u[1] + v[1]) / 2, .06 + i * .004), C, [0, 170, 240, 0]]); } u = v; } }); return L;
}
const MAX = { skygate: 24, skynext: 1, skyend: 1, skyhoop: 12, skyhoop2: 1, skypod: 130, skycrate: 14, skydeck: 110, skycurb: 220, skychev: 24, skychev2: 24, skycord: 420, skybead: 90, skybar: 16, skyleg: 32, skyfan: 3, skyblade: 3, skypost: 4, skybeam: 2, skyrope: 2 };
class Look {
  constructor(X) { this.X = X; this.set = null; this.M = {}; this.T = 0; for (const k in SHAPES) { made(k, SHAPES[k]()); (this.M[k] = new Many(X.R, k, MAX[k], !['skybead', 'skycord'].includes(k), .012)); } made('skysign', board()); this.sign = new Many(X.R, 'skysign', 1, true, .006); this.sign.begin(); this.sign.add(new THREE.Matrix4().makeRotationY(SIGN.yaw).setPosition(...SIGN.p)); this.sign.end(); this.clear(); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.s = new V3(); this.a = new V3(); }
  clear() { for (const m of Object.values(this.M)) { m.begin(); m.end(); } }
  put(k, x, y, z, yaw = 0, sx = 1, sy = 1, sz = 1, col, pitch = 0, roll = 0) { this.M[k].add(this.m.compose(this.a.set(x, y, z), this.q.setFromEuler(this.e.set(pitch, yaw, roll)), this.s.set(sx, sy, sz)), ...(col || [1, 1, 1])); }
  // a piece that lies from p to q
  span(k, p, q, w = 1, col, side = 0) { const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, f = hypot(dx, dz), yaw = atan2(dx, dz), l = hypot(f, dy); this.put(k, (p.x + q.x) / 2 + cos(yaw) * side, (p.y + q.y) / 2, (p.z + q.z) / 2 - sin(yaw) * side, yaw, w, 1, l * 1.03, col, -atan2(dy, f)); }
  // what stays as it is for the whole race
  lay(S) {
    this.set = S; this.clear(); const { M } = this, fixed = ['skydeck', 'skycurb', 'skychev', 'skychev2', 'skycord', 'skybead', 'skyfan', 'skypost', 'skybeam', 'skypod']; this.fixed = fixed; for (const k of fixed) M[k].begin(); const red = i => i % 2 ? [1, 1, 1] : [1, .30, .12];
    for (const t of S.things) {
      if (t.k === 'road') { const { L } = ribbon(t.P.map(p => new V3(...p)), t.w); for (let i = 0; i + 1 < L.length; i++) { this.span('skydeck', L[i], L[i + 1], t.w + .02); for (const s of [-1, 1]) this.span('skycurb', L[i], L[i + 1], 1, red(i), s * (t.w / 2 - .1)); if (i % 4 === 2) this.put('skypod', L[i].x, L[i].y - .35, L[i].z, 0, 2.2, 1.6, 2.2);
        if (i > 0 && i % 2 && i + 2 < L.length) { const a0 = atan2(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z), a1 = atan2(L[i + 2].x - L[i + 1].x, L[i + 2].z - L[i + 1].z), d = atan2(sin(a1 - a0), cos(a1 - a0)); if (abs(d) > .14) { const o = -Math.sign(d) * (t.w / 2 + .3), p = L[i]; this.put(d > 0 ? 'skychev' : 'skychev2', p.x + cos(a0) * o, p.y - .1, p.z - sin(a0) * o, a0); } } } }
      else if (t.k === 'plank') { const A = new V3(...t.a), B = new V3(...t.b); this.span('skydeck', A, B, t.w); for (const s of [-1, 1]) this.span('skycurb', A, B, .6, [1, .30, .12], s * (t.w / 2 - .08)); }
      else if (t.k === 'fan') { this.put('skyfan', ...t.p); }
      else if (t.k === 'load') { const w = (t.a || 0) * RAD, r = t.far + 2.6, y = t.p[1] - 1.5; for (const s of [-1, 1]) this.put('skypost', t.p[0] + cos(w) * r * s, y, t.p[2] - sin(w) * r * s, w); this.put('skybeam', t.p[0], y + 7.3, t.p[2], w, r * 2); }
    }
    for (const l of S.lines.L) { const n = ceil(l.len / 2.4), p = new V3(), q = new V3(), d = new V3(); S.lines.at(l, 0, p, d); for (let i = 1; i <= n; i++) { S.lines.at(l, l.len * i / n, q, d); this.span('skycord', p.clone().setY(p.y - .10), q.clone().setY(q.y - .10)); if (i % 9 === 4) this.put('skypod', q.x, q.y - .05, q.z); p.copy(q); } }
    // lamps over the gaps, along the way he flies
    const { L, step } = S.w, G = this.X.G, down = new V3(0, -1, 0); for (let i = 2; i < L.length - 2; i += 3) { const p = L[i]; if (S.lines.L.some(l => l.P.some(q => hypot(q.x - p.x, q.z - p.z) < 4))) continue; const h = G.ph.ray(this.a.copy(p).setY(p.y + 4), down, 10, 2); if (!h) this.put('skybead', p.x, p.y + 1.6, p.z); }
    for (const k of fixed) if (k !== 'skypod' && k !== 'skydeck' && k !== 'skycurb') M[k].end(); this.keep = Object.fromEntries(['skypod', 'skydeck', 'skycurb'].map(k => [k, M[k].n]));
  }
  tick(dt, G) {
    const S = G.skyrun, { X, M } = this, R = X.R; if (!S) { if (this.set) { this.set = null; this.clear(); if (this.dark) { this.dark = false; R.fade0 = 0; } } return; } this.T += dt; if (this.set !== S) this.lay(S); const race = S.race, W = S.w.gates, n = race ? race.n : 0, dyn = ['skygate', 'skynext', 'skyend', 'skyhoop', 'skyhoop2', 'skybar', 'skyleg', 'skyblade', 'skyrope', 'skycrate']; for (const k of dyn) M[k].begin(); for (const k in this.keep) M[k].n = this.keep[k];
    // only the gates to come: the next one shines
    for (let i = 1; i < W.length; i++) { const g = W[i], j = i - 1, next = j === n; if (j < n || j > n + 3) continue; if (i === W.length - 1) this.put('skyend', g.p.x, g.p.y, g.p.z, g.yaw); else if (g.air) this.put(next ? 'skyhoop2' : 'skyhoop', g.p.x, g.p.y, g.p.z, g.yaw); else this.put(next ? 'skynext' : 'skygate', g.p.x, g.p.y, g.p.z, g.yaw); }
    for (const m of S.M) if (m.raft) { const t = m.raft, { x, y, z } = m.pos; this.put('skydeck', x, y, z, m.yaw, t.w, 1.6, t.l); for (const s of [-1, 1]) this.put('skycurb', x + cos(m.yaw) * s * (t.w / 2 - .1), y, z - sin(m.yaw) * s * (t.w / 2 - .1), m.yaw, 1, 1, t.l, [1, .30, .12]); this.put('skypod', x, y - .5, z, 0, 5, 2.4, 5); }
    for (const t of S.things) if (t.k === 'block') { const [w, h, l] = t.size; this.put('skycrate', t.p[0], t.p[1] + h / 2, t.p[2], (t.a || 0) * RAD, w, h, l); }
    for (const h of S.haz) { const { t, p } = h, w = (t.a || 0) * RAD, k = h.down ? min(1, h.down / .3) ** 2 : 0; if (t.k === 'bar') { const o = t.w / 2; if (k < 1 || h.down < 6) this.put('skybar', p.x + sin(w) * k * .5, p.y - k * .3, p.z + cos(w) * k * .5, w, t.w, 1, 1, null, k * 1.5); for (const s of [-1, 1]) this.put('skyleg', p.x + cos(w) * o * s, p.y, p.z - sin(w) * o * s, w); if (!t.ground && t.w < 4) this.put('skypod', p.x, p.y - .15, p.z, 0, .8, .8, .8); }
      else { this.put('skycrate', p.x, p.y, p.z, w, 2.3, 2.3, 2.3); this.put('skyrope', p.x, p.y + 3.4, p.z, w, 1, 4.6, 1); } }
    for (const f of S.fans) { this.put('skyblade', f.p.x, f.p.y, f.p.z, this.T * 17); if (f.p.distanceTo(G.hero.pos) < 90) for (let i = dt * 46 + random() | 0; i > 0; i--) { const w = random() * 6.28, r = random() * 1.4; X.fx.p({ x: f.p.x + cos(w) * r, y: f.p.y + .6, z: f.p.z + sin(w) * r, vx: 0, vy: 13 + random() * 7, vz: 0, life: .45, s0: .035, s1: .02, c: [.8, .93, 1], k: 2, kind: 1, long: 12, pow: .8 }); } }
    for (const k of dyn) M[k].end(); for (const k in this.keep) M[k].end();
  }
  dispose() { for (const m of Object.values(this.M)) m.dispose(); this.sign.dispose(); }
}
export default {
  id: 'sky',
  before(G, dt, I) { G.skyrun?.before(dt, I); if (!G.city.races) { const m = G.city.races = new Mover('skysign', 3.1, 3.2, .3, 3); m.pos.set(...SIGN.p); m.pos.y += 3.2; m.yaw = SIGN.yaw; G.ph.movers.push(m); } },
  make(X) {
    let look = null; const at = () => X.G.hero.pos, up = p => p.clone().setY(p.y + .5); return {
      tick(dt, G) { (look ??= new Look(X)).tick(dt, G); }, leave() { look?.dispose(); look = null; },
      on: {
        skyfan({ p }) { X.snd('gust', p); X.snd('whoosh', p, 1.2); X.cam.rush = max(X.cam.rush || 0, 1); X.fx.puff(up(p), 14, '#e8f2f6', .5, 5, .6, 7); }, skyhop({ p }) { X.snd('boing', p); X.snd('metal', p, .6); X.cam.hit(.2); },
        skyhit({ p, t }) { X.cam.hit(.45); if (t.k === 'bar') { X.snd('crack', p); X.snd('clack', p); X.fx.scrap(up(p), 10, ['#c8301c', '#f2eee2'], true, 6, .8); } else if (t.k === 'load') { X.snd('crate', p); X.fx.scrap(p, 14, ['#b8824a', '#8a5a30', '#e0c08a'], true, 7, 1); } else { X.snd('metal', p); X.snd('clang', p, .7); X.fx.sparks(p, 16, '#ffd08a', 8); } },
        // down: dark for a moment, and light again where he goes on
        skyfall() { X.R.fade0 = 1; if (look) look.dark = true; X.snd('fall', at()); }, skyagain() { X.cut?.(); X.cam.snap(X.G.hero, X.G.hero.yaw); X.R.fade0 = 0; if (look) look.dark = false; X.snd('high', at()); },
      },
    };
  },
};
