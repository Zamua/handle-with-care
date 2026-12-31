// What belongs to the board on the snow besides snow: Dennis' motor behind it (sim/board.js), and the rails along the run (places/snow_rails.js) with their sparks. X: the page's kit
import * as THREE from 'three'; import { made } from './fence.js'; import { flame, burst } from './riding.js'; import { GR } from '../sim/grind.js'; const V3 = THREE.Vector3, UP = new V3(0, 1, 0), { sin, cos, min, max, abs, random, PI } = Math;
export class Motor {
  constructor(X) { this.X = X; this.f = 0; const at = () => X.G.hero.pos; this.on = { runboost: ({ on }) => { if (!on) return; X.snd('double', at(), 1.2); X.snd('whoosh', at(), .8); X.cam.hit(.18); X.cam.rush = max(X.cam.rush || 0, .8); X.hob.clock.set('happy', .8); this.puff = .8; }, 'h:whip': ({ k }) => { X.snd('whoosh', at(), .4 + k * .4); X.fx.puff(at(), 4 + k * 8 | 0, '#eef4fb', .4, 2.6, .6, .8); } }; }
  // gives back how hard it blows
  tick(dt, B) { this.f += ((B?.boost ? 1 : 0) - this.f) * min(1, dt * (B?.boost ? 18 : 9)); if (this.f < .01) this.f = 0; if (B && this.X.mode === 'play') { if (this.f) flame(this.X, dt, B, this.f); if (this.puff) burst(this.X, B, this.puff); } this.puff = 0; return this.f; }
}
const GOLD = [.93, .62, .14], IRON = [.13, .15, .20], METAL = [225, 0, 240, 0], R0 = .075;
export class Rails {
  constructor(X) {
    this.X = X; this.L = null; this.hum = 0; const at = () => X.G.hero.pos, a = this.a = new V3();
    this.on = { 'h:railon': ({ k }) => { X.snd('clack', at(), .7 + k * .4); X.cam.hit(.12 + k * .12); a.copy(at()); X.fx.sparks(a, 14, '#ffd08a', 6); X.fx.lamp(a, '#ffb050', 6, 2, .2); X.hob.clock.set('happy', 1); }, 'h:railoff': ({ jump }) => { X.snd('high', at(), .6); if (jump) X.snd('jump', at()); }, 'h:slip': () => { X.snd('whoosh', at(), .8); X.cam.hit(.2); X.hob.clock.set('panic', .9); } };
  }
  // they stand as soon as the place knows them. A pipe along the points, legs under it where there is snow
  build(rails) {
    const { R, Many } = this.X, M = new THREE.Matrix4(), rod = (r, y0, y1, x = 0) => new THREE.CylinderGeometry(r, r, y1 - y0, 7).translate(x, (y0 + y1) / 2, 0); made('snowrail', [[new THREE.CylinderGeometry(R0, R0, 1, 9, 1, true).rotateX(PI / 2), GOLD, METAL]]); made('snowleg', [[rod(.05, -1, 0), IRON, METAL], [new THREE.BoxGeometry(.34, .05, .09).translate(0, -.03, 0), IRON, METAL]]);
    const n = rails.reduce((s, r) => s + r.P.length, 0), pipe = new Many(R, 'snowrail', n, true, .006), leg = new Many(R, 'snowleg', n, true, .006); pipe.begin(); leg.begin(); const p = new V3(), q = new V3();
    for (const r of rails) for (let i = 0; i < r.P.length; i++) { p.copy(r.P[i]); p.y -= R0; const o = r.P[i + 1]; if (o) { q.copy(o); q.y -= R0; M.lookAt(q, p, UP).scale(new V3(1, 1, p.distanceTo(q) * 1.02)).setPosition(p.clone().add(q).multiplyScalar(.5)); pipe.add(M); } const f = r.foot[i]; if (f !== null && (i % 3 === 0 || !o || r.foot[i + 1] === null || i && r.foot[i - 1] === null)) { const w = r.P[i + 1] || r.P[i], u = r.P[i + 1] ? r.P[i] : r.P[i - 1]; M.makeRotationY(Math.atan2(w.x - u.x, w.z - u.z)).scale(new V3(1, max(.1, p.y - f + .25), 1)).setPosition(p); leg.add(M); } }
    pipe.end(); leg.end(); this.L = [pipe, leg];
  }
  tick(dt, B, rails, far) {
    const { X, a } = this, { fx } = X; if (!this.L && rails.length) this.build(rails); if (this.L && this.far !== far) { this.far = far; for (const m of this.L) { m.dirty = true; for (const l of m.L) l.m.visible = !far; } } const q = B?.on; this.hum = max(0, min(1, this.hum + (q ? 9 : -9) * dt)); if (!q) { this.gap = 0; return false; }
    const T = X.T, c = q.c || 0; X.audio.grind?.set(.16 * this.hum * (1 + abs(c) * .7), 2300 * (.62 + .022 * B.v) + sin(T * 13) * 160); if ((this.gap = (this.gap || 0) + B.v * dt) > 9) { this.gap = 0; X.snd('clack', X.G.hero.pos, .2); }
    const s = sin(B.yaw), o = cos(B.yaw), P = X.G.hero.pos, back = abs(sin(B.tail)) > .7 ? .1 : .5; a.set(P.x - s * back, P.y + .02, P.z - o * back); for (let i = 3 * dt * 60 * min(1, B.v / 16) + random() | 0; i > 0; i--) fx.p({ x: a.x, y: a.y, z: a.z, vx: s * B.v * .3 + X.rnd(-1.8, 1.8), vy: X.rnd(.6, 3.6), vz: o * B.v * .3 + X.rnd(-1.8, 1.8), g: 13, drag: .8, life: X.rnd(.10, .30), s0: .015, s1: .004, c: [1, .66, .26], k: 13, kind: 1, long: 15, pow: .7 }); if (random() < dt * 24) fx.lamp(a, '#ffa648', 4.5, 1.2, .08); return true;
  }
}
