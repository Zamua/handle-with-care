// The bolt his wrench is made for (bake/bolt.py, rules in sim/game.js): pad, bolt, the line of light to the gate, and the jaws of light that close round it.
import * as THREE from 'three'; import { Prop } from './model.js'; import { BOLT } from '../sim/hero.js';
const V3 = THREE.Vector3, { sin, cos, min, max, PI, random } = Math, Q = 4, N = 9, sat = x => min(1, max(0, x)), rnd = (a, b) => a + random() * (b - a), DEEP = [.02, .30, 1], MID = [.09, .66, 1], WHITE = [.80, .97, 1], PORT = .235, a = new V3();
export class Bolts {
  constructor(R, say) { this.R = R; this.say = say; this.L = new Map(); this.T = 0; this.J = [0, 1].map(() => Array.from({ length: N }, () => new V3())); }
  make(o) {
    const p = (n, s) => { const q = new Prop(this.R, n, s); q.mesh.position.copy(o.p); q.mesh.scale.setScalar(Q); return q; }, B = { pad: p('boltpad', false), bolt: p('bolt', true), line: [], to: o.to, glow: 0, lamp: 0 }; B.pad.mesh.rotation.y = .1; if (o.to) { let x = o.p.x, z = o.p.z, r = 1.9; for (const [X, Z] of [...o.via || [], o.to]) { const dx = X - x, dz = Z - z, L = Math.hypot(dx, dz), l = L - r, n = max(1, Math.round(l / .5)); for (let i = 0; i < n; i++) { const q = p('boltline', false), k = (r + i * l / n) / L; q.mesh.position.x = x + dx * k; q.mesh.position.z = z + dz * k; q.mesh.rotation.y = Math.atan2(-dz, dx); q.mesh.scale.x = Q * l / n / .5; B.line.push(q); } x = X; z = Z; r = 0; } } this.L.set(o, B); return B;
  }
  clear() { for (const B of this.L.values()) for (const q of [B.pad, B.bolt, ...B.line, ...B.rope ? [B.rope] : []]) q.dispose(); this.L.clear(); }
  step(dt, G, fx) { this.fx = fx;
    this.T += dt; for (const o of this.L.keys()) if (!G.valves.includes(o)) { this.clear(); break; } const T = this.T, cam = this.R.cam.position, f = this.fx, H = G.hero;
    for (const o of G.valves) {
      let B = this.L.get(o); if (B && B.to !== o.to) { for (const q of [B.pad, B.bolt, ...B.line, ...B.rope ? [B.rope] : []]) q.dispose(); this.L.delete(o); B = null; } B ||= this.make(o); const t = H.turn?.o === o ? H.turn : null, live = o.st === 'ready' || o.st === 'rise', asleep = o.st === 'under' || o.st === 'wait' && o.after && !G.zones[o.after]?.fin, want = live ? 1 : o.st === 'done' ? .30 : o.st === 'sink' ? 1.6 : asleep ? .55 : .05, d = o.p.distanceTo(cam); B.glow += (want - B.glow) * min(1, dt * 6); const near = G.near?.v === o, beat = live && !t ? .72 + .28 * sin(T * (near ? 8 : 3.6)) : 1, g = B.glow * beat * (near ? 1.35 : 1); for (const q of [B.pad, B.bolt, ...B.line]) q.on = d < 90; B.red = (B.red ?? (asleep ? 1 : 0)) + ((asleep ? 1 : 0) - (B.red ?? (asleep ? 1 : 0))) * min(1, dt * 5); /* asleep it glows red like an ember, awake blue */ const cr = .42 + .68 * B.red, cg = .92 - .74 * B.red, cb = 1.15 - 1.09 * B.red;
      B.pad.mesh.position.copy(o.p); B.bolt.mesh.position.copy(o.p).y += o.y; B.bolt.mesh.rotation.y = o.rot; if (o.q) for (const q of [B.pad, B.bolt]) { q.mesh.rotation.set(0, q === B.bolt ? o.rot : .1, 0); q.mesh.quaternion.premultiply(o.q); } B.bolt.u.uGlowCol.value.set(cr * g, cg * g, cb * g); const p = g * .8; B.pad.u.uGlowCol.value.set(cr * p, cg * p, cb * p); /* the painted arrows are blue: asleep all of it is under a coat of dark red */ B.pad.u.uTint.value.set(.34, .025, .012, .72 * B.red); B.bolt.u.uTint.value.set(.42, .03, .015, .6 * B.red); if (B.red > .05 && d < 40) { const k = B.red * (.62 + .2 * sin(T * 2.2)) * sat((40 - d) / 8); f.rib.strip(Array.from({ length: 33 }, (_, i) => new V3(o.p.x + sin(i * PI / 16) * 1.62, o.p.y + .13, o.p.z + cos(i * PI / 16) * 1.62)), .10, [2.6, .22, .06], () => k, cam); if (d < 22) f.lamp(a.set(o.p.x, o.p.y + .9, o.p.z), '#ff3a18', 3.4, .5 * k, .05); }
      // the pawl clicks, twelve times a turn; the gate rattles along
      const c = o.rot / (PI / 6) | 0; if (t && B.c !== undefined && c !== B.c) this.say('boltclick', o.p, sat(t.v / 3)); B.c = c;
      // the ring of the crane hangs on a rope of its own until it is up
      if (o.h) { const c = B.rope ??= new Prop(this.R, 'boltrope', true), y = o.h.top + .55 - o.h.p.y - .5; c.on = o.h.low && y > .02; c.mesh.position.set(o.h.p.x, o.h.top + .55, o.h.p.z); c.mesh.scale.set(Q, max(.02, y) * Q, Q); }
      // the line fills up as he turns
      B.line.forEach((q, i) => { const on = sat(o.k * B.line.length * 1.02 - i), k = (.08 + .22 * (live ? max(0, sin(T * 4 - i * 1.1)) : 0)) * (o.k < 1 ? 1 : 0) + on * (o.st === 'done' ? .6 : 1.3); q.u.uGlowCol.value.set(.42 * k, .92 * k, 1.15 * k); });
      if (d > 60 || !live && o.st !== 'sink') continue;
      // seen from across the square: a soft column of light over it until he comes
      const by = sat((d - 5) / 8) * (t ? 0 : 1) * sat(1 - o.k * 9) * o.up; if (by > .01) { f.rib.strip([o.p.clone().setY(o.p.y + .9), o.p.clone().setY(o.p.y + 6.5)], s => 1.15 * (1 - s * .35), DEEP.map(x => x * 2.6), s => .62 * by * beat * (1 - s) ** 1.2, cam); f.rib.strip([o.p.clone().setY(o.p.y + .9), o.p.clone().setY(o.p.y + 5)], s => .22 * (1 - s * .5), MID.map(x => x * 2.4), s => .7 * by * beat * (1 - s) ** 1.5, cam); if ((B.call = (B.call || 0) - dt) <= 0) { B.call = 1.3; f.ringUp(a.copy(o.p).setY(o.p.y + .12), 2.5, '#5fd8ff', .8); } f.p({ x: o.p.x, y: o.p.y + o.y + .5, z: o.p.z, now: 1, life: 1, pow: .01, s0: 1.5, s1: 1.5, c: DEEP, k: 1.0 * by * beat, kind: 9 }); }
      if (live) f.lamp(a.set(o.p.x, o.p.y + 1.1, o.p.z), '#5fd8ff', 4, .5 * g, .05);
      if (t && t.t > BOLT.lock) this.jaws(o, t, dt, cam); }
  }
  // two arms of light come out of the claws and close round the six sides
  jaws(o, t, dt, cam) {
    const f = this.fx, T = this.T, u = sat((t.t - BOLT.lock) / .13), e = 1 - (1 - u) ** 2, y = o.p.y + o.y + PORT, R = .40 / cos(PI / 6) + .055, hum = 1 + .12 * sin(T * 37) + (u < 1 ? 1.4 * (1 - u) : 0), load = .75 + .5 * sat(t.v / 3);
    this.J.forEach((P, j) => { const s = j ? -1 : 1; for (let i = 0; i < N; i++) { const w = i / (N - 1) * e * PI, k = w / (PI / 3), r = R * cos(PI / 6) / cos((k + .5 - Math.floor(k + .5) - .5) * PI / 3), q = t.a + s * w; P[i].set(o.p.x + sin(q) * r, y + sin(w * 5 - T * 20 + j) * .008, o.p.z + cos(q) * r); }
      f.rib.strip(P, .30 * hum, DEEP.map(x => x * 2.2), .34 * load, cam); f.rib.strip(P, .10 * hum, MID.map(x => x * 2.6), .85 * load, cam); f.rib.strip(P, .028, WHITE.map(x => x * 8), load, cam); });
    const x = o.p.x + sin(t.a) * .47, z = o.p.z + cos(t.a) * .47; f.p({ x, y, z, now: 1, life: 1, pow: .01, s0: .62, s1: .62, c: MID, k: 1.0 * load, kind: 9 }); if (t.v > .4 && random() < dt * 34 * t.v) { const q = rnd(0, 6.28); f.p({ x: o.p.x + sin(q) * .5, y: o.p.y + .09, z: o.p.z + cos(q) * .5, vx: cos(q) * 2.4 + sin(q), vy: rnd(.6, 2.4), vz: -sin(q) * 2.4 + cos(q), g: 9, life: rnd(.2, .45), s0: .016, s1: .004, c: [1, .72, .32], k: 7, kind: 1, long: 5 }); }
  }
}
