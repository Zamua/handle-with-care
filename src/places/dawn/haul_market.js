// The three things to work out on the market (haul.js). They stand on the tower's own houses (stack.js), so they go by its parts and its lean
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q4 = THREE.Quaternion, { sin, cos, min, max, abs, hypot, PI, random } = Math, UP = new V3(0, 1, 0), a = new V3(), b = new V3(), A = new M4(), B = new M4(), one = new V3(1, 1, 1), sm = (x, y, t) => { const k = min(1, max(0, (t - x) / (y - x))); return k * k * (3 - 2 * k); }, fin = (G, id) => G.zones[id].fin;
const cable = (X, p, q, sag = 0, w = .06) => { const L = [], l = p.distanceTo(q); for (let i = 0; i <= 10; i++) { const u = i / 10, r = p.clone().lerp(q, u); r.y -= sin(u * PI) * l * sag; L.push(r); } X.fx.ink.strip(L, w, [.10, .075, .045], 1, X.R.cam.position); };
// what can be pulled shines, and a ring opens round it, until he has hold of it
const shine = (X, S, p, dt, k = 1) => { X.fx.lamp(p, '#5fd8ff', 5, (.9 + .4 * sin(X.G.time * 4)) * k, .05); if ((S.ring = (S.ring || 0) - dt) < 0) { S.ring = 1.3; X.fx.ringUp(p.clone(), 1.6, '#5fd8ff', .8); } };
// ---- a house under a balloon, with a rope hanging down. It comes along to where he pulls it, the wind takes it slowly back, and over the Stacker's hands he takes it. HERD: where it begins, how high its floor is, how far it may go (x, x, z, z), how far it stays from the middle of the tower, how strong the pull and the wind are, how near is near enough
export const HERD = { x: -61, z: -46, y: 24.5, low: 19.6, box: [-84, -56, -69.5, -42], tower: 11, pull: 4.4, wind: .28, drag: 1.25, near: 1.8, take: 1.3, rope: 2.7, r: 13 };
class Herd {
  constructor(G) { this.p = new V3(HERD.x, HERD.low, HERD.z); this.v = new V3(); this.end = new V3(); this.t = fin(G, 'market') ? 9 : -1; this.T = 0; this.foot = 11.05; this.tail(1); }
  tail(k) { a.set(this.p.x - this.v.x * .5, this.foot + HERD.rope, this.p.z - this.v.z * .5); this.end.lerp(a, k); this.end.y = a.y + .12 * sin(this.T * 1.7); }
  step(G, dt, I, Q) {
    const S = G.stack, H = G.hero; if (!S?.who.stacker) return; S.herd = this; if (this.t >= 0) { this.t += dt; return; } this.T += dt;
    const z = G.zones.market; if (!z.on && z.inside(H.pos.x, H.pos.z) && abs(H.pos.y - z.p.y) < 6 && !H.dead) Q.begin('market');
    const C = S.who.stacker.p, dx = H.pos.x - this.p.x, dz = H.pos.z - this.p.z, l = hypot(dx, dz) || 1, s = H.pos.y < 17 ? Q.pull({ p: this.end, r: HERD.r, k: 1 - min(1, hypot(C.x - this.p.x, C.z - this.p.z) / 26), walk: true, id: 'herd' }) : 0, v = this.v;
    if (s && l > .8) { v.x += dx / l * HERD.pull * s; v.z += dz / l * HERD.pull * s; } if (!H.pull) { const x = HERD.x - this.p.x, y = HERD.z - this.p.z, m = hypot(x, y); if (m > 1) { v.x += x / m * HERD.wind * dt; v.z += y / m * HERD.wind * dt; } }
    const f = Math.exp(-HERD.drag * dt); v.x *= f; v.z *= f; this.p.x = min(HERD.box[1], max(HERD.box[0], this.p.x + v.x * dt)); this.p.z = min(HERD.box[3], max(HERD.box[2], this.p.z + v.z * dt));
    { const x = this.p.x - S.p.x, y = this.p.z - S.p.z, m = hypot(x, y); if (m < HERD.tower) { this.p.x = S.p.x + x / m * HERD.tower; this.p.z = S.p.z + y / m * HERD.tower; } } this.tail(min(1, dt * 5));
    // it floats low enough to be seen from the square, and rises to where his hands are on its way to him
    const up = sm(13, 5, hypot(C.x - this.p.x, C.z - this.p.z)); this.p.y += (HERD.low + (HERD.y - HERD.low) * up - this.p.y) * min(1, dt * 1.5);
    if (hypot(C.x - this.p.x, C.z - this.p.z) < HERD.near) { this.t = 0; G.emit('herded', { p: this.p.clone() }); Q.solved('market', H.pos.clone().setY(H.pos.y + 1)); }
  }
  // where the house is, for the tower's own drawing. M: where he holds it
  put(M, S, i) { const k = this.t < 0 ? 0 : sm(0, HERD.take, this.t); if (k >= 1) return; a.setFromMatrixPosition(B.copy(M).multiply(A.makeTranslation(S.p.x, S.p.y + i * S.P, S.p.z))); b.copy(this.p).lerp(a, k); b.y += (1 - k) * .3 * sin(this.T * .8); M.makeRotationFromEuler(new THREE.Euler(this.v.z * .03 * (1 - k), .5 * (1 - k), -this.v.x * .03 * (1 - k))).setPosition(b).multiply(A.makeTranslation(-S.p.x, -S.p.y - i * S.P, -S.p.z)); }
}
Herd.draw = X => { let g = null; const S = {}; return {
  on: { herded({ p }) { X.snd('whoosh', p); X.snd('clack', p); X.cam.hit(.25); } }, leave() { g?.dispose(); g = null; },
  tick(dt, G) {
    const h = G.dawn.hauls.L.find(l => l instanceof Herd), up = max(0, h.t - HERD.take * .7); g ??= new X.Gear(X.R, 'balloonY', 1); g.begin(); if (up < 7) { const q = G.stack.parts.st2, top = a.set(G.stack.p.x, G.stack.p.y + 3 * G.stack.P, G.stack.p.z).applyMatrix4(q.M).clone(), at = top.clone(); at.y += 2.6 + up * up * 1.6; g.add(A.compose(at, new Q4().setFromAxisAngle(UP, .4), one)); if (!up) for (const [x, z] of [[-3, -2.8], [3, -2.8], [-3, 2.8], [3, 2.8]]) cable(X, b.set(G.stack.p.x + x, G.stack.p.y + 3 * G.stack.P, G.stack.p.z + z).applyMatrix4(q.M).clone(), at); } g.end();
    if (h.t < 0) { const q = G.stack.parts.st2, foot = a.set(G.stack.p.x, G.stack.p.y + 2 * G.stack.P - .25, G.stack.p.z).applyMatrix4(q.M).clone(); if (h.end.distanceTo(X.R.cam.position) < 90) { cable(X, foot, h.end, -.02, .09); if (!G.hero.pull) shine(X, S, h.end, dt); } }
  } }; };
// ---- the crooked terrace: everything on it has slid to the low side. What he pulls up to the high side stays there and weighs the house down a little; the heavy things only come once it leans less. LOAD: what, how big (width, height, depth), its lane, up to which lean it comes (1: as crooked as it was), low and high: where it lies and where it stays (between them and the shed there is room to walk)
export const LOAD = { low: 3.6, speed: 2.1, back: 2.4, help: .78, r: 9.5, L: [{ n: 'p_bike', s: [.6, 1.0, 1.7], z: 7.55, high: -1.9, max: 2, yaw: 0 }, { n: 'p_tub', s: [1.1, 1.0, 1.1], z: 6.55, high: -1.6, max: .8, yaw: .3 }, { n: 'th_dresser', s: [.8, 1.1, 1.36], z: 5.3, high: -.9, max: .55, yaw: PI / 2 }] };
class Load {
  constructor(G) { const done = fin(G, 'stack2'); this.k = done ? 1 : 0; this.L = LOAD.L.map(q => { const m = new Mover('load', ...q.s, 4); m.has = () => false; m.q = new Q4(); G.ph.movers.push(m); return { ...q, m, x: done ? q.high : LOAD.low, up: done, p: new V3(), at: new V3() }; }); }
  step(G, dt, I, Q) {
    const S = G.stack, H = G.hero, q = S?.parts?.stB; if (!q) return; const z = G.zones.stack2, on = S.spot(H.pos), here = on.i === 2 && on.z > 3.2 && H.st === 'ground'; if (here && !S.bent(G, 0)) Q.begin('stack2'); if (z.on && !z.fin) {
      const lean = 1 - this.k, free = this.L.filter(l => !l.up); let n = free.find(l => H.pull?.id === l) || (here ? free.reduce((m, l) => !m || abs(l.z - on.z) < abs(m.z - on.z) ? l : m, null) : null);
      if (n) { const right = on.x < n.x - .5, s = Q.pull({ p: n.p, id: n, r: LOAD.r, k: (LOAD.low - n.x) / (LOAD.low - n.high), stuck: !right || lean > n.max }); n.held = H.pull?.held && H.pull.id === n; n.shake = n.held && !s ? H.pull.s : 0; if (s) n.x -= LOAD.speed * s; if (n.held && lean > n.max && !n.told) { n.told = true; G.emit('heavy', { p: n.p.clone() }); } if (n.x <= n.high) { n.x = n.high; n.up = true; G.emit('loadup', { p: n.p.clone() }); } }
      for (const l of free) if (!l.up && !(l === n && l.held)) { l.held = false; l.shake = 0; if (l.x < LOAD.low) { l.x = min(LOAD.low, l.x + LOAD.back * max(.4, lean) * dt); if (l.x >= LOAD.low) G.emit('loadback', { p: l.p.clone() }); } }
      if (this.L.every(l => l.up) && this.k > .97) Q.solved('stack2', H.pos.clone().setY(H.pos.y + 1));
    }
    const to = this.L.filter(l => l.up).length / this.L.length; this.k += max(-dt * .5, min(dt * .5, to - this.k)); S.help[1] = z.fin ? LOAD.help : this.k * LOAD.help;
    for (const l of this.L) { l.at.set(S.p.x + l.x - (l.shake || 0) * .22, S.p.y + 5 * S.P, S.p.z + l.z).applyMatrix4(q.M); l.m.pos.copy(l.at).add(a.set(0, l.s[1], 0).applyQuaternion(q.m.q)); l.m.q.copy(q.m.q); l.p.copy(l.at).y += .6; }
  }
}
Load.draw = X => { let g = null; const S = {}, q = new Q4(); return {
  on: { loadup({ p }) { X.snd('clack', p); X.snd('ding', p, .7); X.cam.hit(.15); X.fx.puff(p, 8, '#d6cbb6', .4, 2, .6); }, loadback({ p }) { X.snd('crumple', p, .6); X.cam.hit(.08); }, heavy({ p }) { X.snd('strain', p, .7); } }, leave() { for (const k in g || {}) g[k].dispose(); g = null; },
  tick(dt, G) { const h = G.dawn.hauls.L.find(l => l instanceof Load), M = G.stack.parts.stB.m.q; g ??= Object.fromEntries(LOAD.L.map(l => [l.n, new X.Gear(X.R, l.n, 1)])); for (const l of h.L) { g[l.n].begin(); g[l.n].add(A.compose(l.at, q.copy(M).multiply(new Q4().setFromAxisAngle(UP, l.yaw)), one)); g[l.n].end(); if (G.zones.stack2.on && !l.up && G.hero.pull?.id !== l && 1 - h.k <= l.max) shine(X, l, l.p, dt, .7); } },
}; };
// ---- a house whose rope is caught on the tower. It swings on it; pulled in time with its swing it goes further each time, and on the way out the rope comes off. SWING: its middle, how fast it swings, how much it loses, how strong he is, how far out it has to go
export const SWING = { x: -65.6, y: 25.2, z: -58, w: 1.45, drag: .10, pull: 2.5, idle: .5, off: 5.4, rise: 5, r: 19 };
class Swing {
  constructor(G) { this.x = SWING.idle; this.v = 0; this.t = fin(G, 'stack3') ? 99 : -1; this.p = new V3(); this.T = 0; }
  step(G, dt, I, Q) {
    const S = G.stack, H = G.hero; if (!S?.parts?.stC) return; S.swing = this; const z = G.zones.stack3; S.help[2] = z.fin ? .4 : 0; if (this.t >= 0) { this.t += dt; S.help[2] = .4 * min(1, this.t); return; } this.T += dt;
    const on = S.spot(H.pos), here = on.i === 4 && on.x > 3.5 && H.st === 'ground' && !S.bent(G, 1); if (here) Q.begin('stack3');
    const s = z.on && on.i >= 4 ? Q.pull({ p: this.p, id: 'swing', r: SWING.r, k: min(1, abs(this.x) / SWING.off) }) : 0, d = S.p.x + 5.8 - SWING.x;
    this.v += (-(SWING.w ** 2) * this.x - SWING.drag * this.v) * dt + Math.sign(d) * SWING.pull * s; if (abs(this.x) < SWING.idle * .5 && abs(this.v) < SWING.idle * SWING.w * .8) this.v += Math.sign(this.v || 1) * .3 * dt; this.x = max(-6.4, this.x + this.v * dt);
    this.p.set(SWING.x + this.x - 3.2, SWING.y + 1.1, SWING.z); if (z.on && this.x > SWING.off && this.v > 0) { this.t = 0; H.pull = null; G.emit('swungfree', { p: this.p.clone() }); Q.solved('stack3', H.pos.clone().setY(H.pos.y + 1)); }
  }
  gone() { return this.t > SWING.rise; }
  put(M, S, i) { const t = max(0, this.t), u = min(3.2, this.x + this.v * .0) + (t ? 4 * sm(0, 2, t) : 0); M.makeRotationZ(this.x * .045 * (1 - sm(0, 1.5, t))).setPosition(SWING.x + (t ? u + this.x - min(3.2, this.x) : this.x), SWING.y + .035 * this.x * this.x + t * t * 2.6, SWING.z).multiply(A.makeTranslation(-S.p.x, -S.p.y - i * S.P, -S.p.z)); }
}
Swing.draw = X => { let g = null; const S = {}; return {
  on: { swungfree({ p }) { X.snd('crack', p); X.snd('whoosh', p); X.snd('slam', p, .5); X.cam.hit(.4); X.fx.puff(p, 12, '#d6cbb6', .6, 3, .7); } }, leave() { g?.dispose(); g = null; },
  tick(dt, G) {
    const h = G.dawn.hauls.L.find(l => l instanceof Swing), T = G.stack; g ??= new X.Gear(X.R, 'tug', 1); g.begin(); if (h.gone()) { g.end(); return; } const q = T.parts.st1.M, at = (x, y, z) => a.set(T.p.x + x, T.p.y + T.P + y, T.p.z + z).applyMatrix4(q).clone(), up = h.t > 0 ? h.t * h.t * 2.6 : 0, hang = b.set(SWING.x + (h.t > 0 ? 4 * sm(0, 2, h.t) : 0), SWING.y + 15 + up, SWING.z).clone(); g.add(A.compose(hang, new Q4().setFromAxisAngle(UP, .2), one)); g.end();
    for (const [x, z] of [[-3, -2.8], [3, -2.8], [-3, 2.8], [3, 2.8]]) cable(X, at(x, 3.45, z), hang); if (h.t < 0) { cable(X, b.set(T.p.x + 8.65, T.p.y + 7 * T.P + .9, T.p.z + 1).applyMatrix4(T.parts.stC.M).clone(), h.p, .02 + .02 * max(0, 3 - h.x), .1); if (G.zones.stack3.on && (!G.hero.pull || h.v < 0)) shine(X, S, h.p, dt, h.v < 0 ? 2 : .4); }
  } }; };
export const MARKET = [Herd, Load, Swing];
