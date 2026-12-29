// The neighbors who help: how they look and move, and the porches they stand in. When and whom they help is decided in calls.js (G.home.neighbors, G.home.heaps), the times here follow the ones there.
// A lamp tells how it stands: dark (not yet), warm and breathing (ready), flickering (at it), slowly filling up (resting).
import * as THREE from 'three'; import { models } from '../../gfx/model.js'; import { HobGfx } from '../../gfx/hobgfx.js'; import { C, Clip, P, put, blend, full } from '../../gfx/moves.js'; import { eu, damp, clamp, sm, mix, wrap, Spring } from '../../gfx/pose.js'; import { REST, HEAP } from './calls.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { sin, cos, abs, min, max, PI, hypot, atan2, random } = Math, TAU = PI * 2, v = (x = 0, y = 0, z = 0) => new V3(x, y, z), UP = v(0, 1, 0), AHEAD = v(0, 0, 1), rnd = (a, b) => a + random() * (b - a), FAR = 90, FLOUR = '#f3e6cc', CORD = [.80, .74, .60];
const a = v(), b = v(), c = v(), q = new Q4(), q2 = new Q4(), e = new THREE.Euler(), M = new M4();
const MODEL = { oakley: 'oakley', baker: 'nightbaker', finch: 'finchman', pelican: 'flyer' }, LAMP = { pelican: [1.85, 2.42, -.30] }, SKINS = ['#e8553f', '#e9b63a', '#4f9fc4', '#7db35a'], TINT = [[1.5, .42, .30], [1.45, 1.05, .25], [.45, .95, 1.4], [.65, 1.25, .45]];
const bez = (o, p0, p1, p2, p3, t) => { const u = 1 - t; return o.set(0, 0, 0).addScaledVector(p0, u * u * u).addScaledVector(p1, 3 * u * u * t).addScaledVector(p2, 3 * u * t * t).addScaledVector(p3, t * t * t); };
// a turn that takes the pipe (its own +z) to a direction, its bag on the upper side
const along = (o, d) => { a.crossVectors(UP, d); if (a.lengthSq() < 1e-5) a.set(1, 0, 0); a.normalize(); b.crossVectors(d, a); return o.setFromRotationMatrix(M.makeBasis(a, b, d)); };

// ---- what all of them have: a place, a lamp, a body that turns to what it does
class Neighbor {
  constructor(X, n) {
    this.X = X; this.n = n; this.L = []; const g = this.g = new HobGfx(X.R, MODEL[n.who]); this.own(g.B); g.me = n.who; g.stance = null; this.h = { pos: n.p.clone(), vel: v(), yaw: n.yaw, st: 'ground', kind: 'fall', jumps: 0, tAir: 0, landV: 0, inv: 0, ph: X.G?.ph, turnV: 0 }; this.home = n.p.clone();
    const st = this.stand = this.prop(n.who === 'pelican' ? 'perch8' : 'porch8'); st.mesh.position.copy(n.p); st.mesh.quaternion.setFromAxisAngle(UP, n.yaw); this.lamp = this.prop('lamp8'); this.hook = this.at(...(LAMP[n.who] || [0, 2.62, .5]), v()); this.sw = [new Spring(30, 1.3), new Spring(34, 1.3)]; this.lit = 0; this.t = random() * 9; this.st = n.st; this.near = 0; this.w = 0;
  }
  own(x) { this.L.push(x); return x; }
  prop(name) { return this.own(new this.X.Prop(this.X.R, name)); }
  // from beside them into the world, by the way they stand or the way they face now
  at(x, y, z, o, yaw = this.n.yaw) { return o.set(this.n.p.x + cos(yaw) * x + sin(yaw) * z, this.n.p.y + y, this.n.p.z - sin(yaw) * x + cos(yaw) * z); }
  me(x, y, z, o) { return this.at(x, y, z, o, this.h.yaw); }
  head(o) { return this.g.B.at('head', o); }
  show(on) { if (this.on === on) return; this.on = on; for (const x of this.L) x.on = on; this.shown?.(on); }
  step(dt, G) {
    const X = this.X, n = this.n, H = G.hero.pos, g = this.g, h = this.h; if (n.away) return this.elsewhere(dt, G); if (this.out1) this.home1(); const far = X.R.cam.position.distanceTo(n.p) > FAR; this.show(!far); if (far) return; this.t += dt; h.ph = G.ph;
    if (n.st !== this.st) { if (n.st === 'do' || n.st === 'rest' && this.st === 'wait') { this.sw[0].kick(rnd(2.6, 3.6)); this.sw[1].kick(rnd(-2, 2)); } this.st = n.st; }
    this.light(dt); this.busy = n.st === 'do';
    // he is looked at, and greeted once
    const d = hypot(H.x - n.p.x, H.z - n.p.z), near = d < 9 && abs(H.y - n.p.y) < 4, y0 = h.yaw; if (!this.away) { const to = this.busy ? n.face : near ? n.yaw + clamp(wrap(atan2(H.x - n.p.x, H.z - n.p.z) - n.yaw), -.7, .7) : n.yaw; h.yaw += clamp(wrap(to - h.yaw), -dt * (this.busy ? 7 : 2.4), dt * (this.busy ? 7 : 2.4)); } h.turnV = wrap(h.yaw - y0) / max(dt, .004);
    g.free = X.mode === 'scene'; g.line(X.ui.who, X.ui.sp); if (near && !this.near && n.st === 'wait') { this.near = 1; this.hello?.(); } else if (d > 25) this.near = 0; const tgt = n.L[0]?.pos || n.job?.p; if (!g.wp || this.wt) { this.wt = !!tgt && this.busy; g.watch(this.wt ? c.copy(tgt).setY(tgt.y + .6) : null); if (!this.wt) g.eyeAt = near ? [clamp(wrap(atan2(H.x - n.p.x, H.z - n.p.z) - h.yaw), -1.1, 1.1), .1] : null; }
    this.move(dt, G); g.on = true; g.step(dt, h, 0); this.after?.(dt, G);
  }
  // a scene has taken them out of their corner: { p, yaw, cheer }. Only the body goes, porch, lamp and tool stay as they are
  elsewhere(dt, G) {
    const X = this.X, n = this.n, g = this.g, h = this.h, w = n.away, C = X.R.cam.position, P = h.pos; this.dt = dt; this.t += dt; this.show(C.distanceTo(n.p) < FAR); if (!this.out1) { this.out1 = 1; this.w = 0; this.st = n.st; this.busy = false; g.stance = null; g.watch(null); g.play('shrug', .001); this.free1(); this.left?.(); P.copy(w.p); h.vel.set(0, 0, 0); g.lock[0] = g.lock[1] = null; g.jump = 0; g.et = 1; } if (this.on) this.light(dt); this.parked?.(dt, G);
    // the step from place to place is a walk or a hop; a jump of more than a metre is a cut
    const cut = P.distanceTo(w.p) > 1, i = 1 / max(dt, .004); if (cut || !dt) h.vel.set(0, 0, 0); else h.vel.set((w.p.x - P.x) * i, (w.p.y - P.y) * i, (w.p.z - P.z) * i); if (h.vel.length() > 14) h.vel.setLength(14); P.copy(w.p); h.turnV = cut ? 0 : clamp(wrap(w.yaw - h.yaw) * i, -8, 8); h.yaw = w.yaw; h.ph = G.ph; const fl = G.ph?.floor?.(P.x, P.y + .4, P.z, 3), up = fl ? P.y - fl.p.y : 0; h.landV = h.st === 'air' ? .25 : 0; h.st = up > .06 && up < 2.4 ? 'air' : 'ground'; h.tAir = h.st === 'air' ? h.tAir + dt : 0;
    const see = P.y > -20 && C.distanceTo(P) < FAR; g.B.on = g.on = see; if (!see) return; g.free = true; g.line(X.ui.who, X.ui.sp); const who = X.ui.who; if (who && who !== n.who && X.who) { const at = X.who(who, c); g.watch(at || null); if (!at) g.eyeAt = null; } else { g.watch(null); g.eyeAt = null; } if (w.cheer && !g.act) this.cheer(); g.step(dt, h, 0);
  }
  // hands empty at once, not little by little
  free1() { for (const k in this.hold) this.hold[k].t = -1; const R = this.g.rch; for (const k in R) { R[k].on = false; R[k].w = 0; } }
  home1() { const g = this.g, h = this.h; this.out1 = 0; h.pos.copy(this.home); h.yaw = this.n.yaw; h.vel.set(0, 0, 0); h.st = 'ground'; g.watch(null); g.eyeAt = null; g.lock[0] = g.lock[1] = null; g.stance = null; this.on = null; this.free1(); this.back?.(); }
  light(dt) {
    const n = this.n, X = this.X, t = this.t, m = this.lamp.mesh, wind = sin(t * 1.1) * .02, A = this.sw[0].step(wind, dt), B = this.sw[1].step(wind * .7, dt); m.position.copy(this.hook); m.quaternion.setFromAxisAngle(UP, n.yaw).multiply(q2.setFromEuler(e.set(A, 0, B))); const locked = n.need && !X.G.done.has(n.need), breath = .82 + .18 * sin(t * 2.4);
    const to = locked ? .03 : n.st === 'wait' ? breath : n.st === 'do' ? (sin(t * 31) > -.2 ? 1.25 : .45) : .04 + .30 * clamp(n.t / REST); this.lit = damp(this.lit, to, n.st === 'do' ? 40 : 7, dt); const k = this.lit; this.lamp.u.uGlowCol.value.set(1.6 * k, 1.15 * k, .75 * k);
    const p = a.set(0, -.32, 0).applyQuaternion(m.quaternion).add(this.hook); if (k > .06 || !locked) {
      // a resting lamp has a dim glass, but whoever stands under it is still seen: brighter while they are at something
      this.soft = damp(this.soft || 0, n.st !== 'rest' ? 0 : this.g.act || this.full?.length ? .62 : .46, 5, dt); X.fx.lamp?.(p, LIGHT, 5.5, .9 * max(k, this.soft), dt * 1.5); if (n.st !== 'rest') X.fx.p?.({ x: p.x, y: p.y, z: p.z, s0: .55 + .25 * k, s1: .55 + .25 * k, c: HALO, k: .30 * k, kind: 9, now: 1, life: 1, pow: .01 }); }
  }
  ready() { this.sw[0].kick(1.2); const p = this.hook.clone().setY(this.hook.y - .32); this.X.snd('ding', p, .6); this.X.fx.star?.(p, 1.6, '#ffd98a', .4); this.hello?.(); }
  // weight of a stance: it comes in and goes out, never at once
  stance(on, f, k = 9) { this.w = damp(this.w, on ? 1 : 0, k, this.dt || .016); const g = this.g; if (this.w > .01) { if (!g.stance) g.ease(.12); g.stance = f; } else if (g.stance) { g.stance = null; g.ease(.2); } }
  // a hand goes over to something, and has it from then on
  grab(side, p, len = .24) {
    const g = this.g, o = (this.hold ??= {})[side] ??= { t: -1, from: v(), p: v() }; if (!p) { if (o.t >= 0) { o.t = -1; g.reach(null, side); } return; } if (o.t < 0) { o.t = 0; o.from.copy(g.H[side].palm).applyMatrix4(g.b['hand' + side].w); }
    o.t += this.dt; g.reach(o.p.lerpVectors(o.from, p, sm(0, len, o.t)), side);
  }
  cheer() { const g = this.g; g.act = { c: YAY, name: 'cheer', t: 0, len: YAY.len }; g.ease(.12); }
  nobody() { this.g.play('shrug', 1.3); }
  dispose() { for (const x of this.L) x.dispose(); this.gone?.(); }
}
// a fist into the air, by way of the front, so that the elbow has room
const YAY = new Clip(1.5, [[0, { hy: -.03 }], [.14, { hy: -.10, rx: .14, sx: .08, B: { ax: .35, ay: -.55, az: .35, ex: .8, ey: -.5, ez: -.4 } }], [.27, { hy: -.02, rx: .02, R: { ax: .45, ay: .15, az: .70, ex: .8, ey: -.45, ez: -.1, cu: 1 } }], [.42, { hy: .035, rx: -.10, sx: -.1, cx: -.14, nx: -.16, R: { ax: .34, ay: .92, az: .25, ex: .9, ey: -.1, ez: .1, cu: 1, wx: -.2, wf: .6, ku: .5 }, L: { ax: .45, ay: -.2, az: .32, ex: .8, ey: -.5, ez: -.4, cu: 1, fp: .4 } }], [.62, { hy: -.02, R: { ay: .76 } }], [.80, { hy: .025, R: { ay: .92 } }], [1.0, { hy: -.01, R: { ay: .80 } }], [1.2, { hy: 0, cx: -.06, nx: -.08 }]], { in: .1, out: .3 });
const LIGHT = [1.0, .62, .28], HALO = [1.0, .62, .26];

// ---- with the hoover. It stands beside its owner; the right hand never lets go of it
const AIM = P({ hy: -.06, hz: -.04, rx: .10, ry: -.26, cy: -.34, sx: .10, cx: .04, L: { fz: .15, fx: .04, fw: .15, fk: .2 }, R: { fz: -.17, fx: .05, fw: .55, fk: .2 }, B: { cu: 1 } });
class Oakley extends Neighbor {
  constructor(X, n) { super(X, n); this.v8 = this.own(new X.Body(X.R, 'hoover8')); this.k = 0; this.bag = new Spring(150, 7); this.eat = 0; this.full = []; this.out = []; this.pp = v(); this.pq = new Q4(); this.d = v(); }
  move(dt, G) {
    const n = this.n, g = this.g, t = this.t, on = this.busy, spit = n.st === 'rest' && this.full.length > 0 && n.t < 6, work = on || spit; this.dt = dt; this.k = damp(this.k, work && !(n.st === 'rest' && !spit) ? 1 : 0, 8, dt); const k = sm(0, 1, this.k), h = this.h, suck = on ? sm(.25, .5, n.t) * (1 - sm(2.3, 2.6, n.t)) : 0; this.suck = suck;
    // where it points: at the floor beside them, at what is in front, or up over the roofs
    const up = this.up = damp(this.up || 0, spit ? 1 : 0, 6, dt), sweep = sin(t * 5) * .10 * suck, shake = suck * .006, d = this.d.set(mix(0, .20 + sweep, k), mix(-1, mix(-.02, .80, up), k), mix(.02, mix(.98, .62, up), k)).normalize().applyAxisAngle(UP, h.yaw); this.me(mix(-.40, -.20, k) + sin(t * 47) * shake, mix(.935, .86 + up * .05, k) + sin(t * 53) * shake, mix(.20, .02, k), this.pp);
    // on its way over it must not go through the floor or the knees: it swings out ahead
    const arc = sin(k * PI) * .5; if (arc > .01) d.addScaledVector(a.set(sin(h.yaw), .15, cos(h.yaw)), arc).normalize(); this.pq.setFromUnitVectors(AHEAD, d); along(this.pq, d); this.v8.root.compose(this.pp, this.pq, ONE); const bag = this.v8.b.bag, s = 1 + this.bag.step(min(.55, this.eat * .11) + suck * .05, dt) + sin(t * 40) * .02 * suck; bag.s.set(s, s, mix(1, s, .6)); eu(bag.q, sin(t * 33) * .05 * suck, 0, sin(t * 29) * .05 * suck); this.v8.flush();
    this.grab('R', this.pp); this.grab('L', k > .35 ? this.tip(.40, b) : null); this.stance(k > .02, (A) => { const w = this.w; put(A, AIM, w); A[C.hx] += sin(t * 2.6) * .02 * w; A[C.sx] -= .20 * up * w; A[C.hy] += sin(t * 31) * .004 * suck; }, 9);
    if (on && !this.was) { this.X.snd('motor', n.p, .7); this.stood = 0; } if (on && n.t > .25 && !this.hum) { this.hum = 1; this.X.snd('whoosh', n.p, .8); } if (!on) this.hum = 0; if (this.was && !on) this.done(); this.was = on; this.air(dt); this.pile(dt, G); this.fly(dt, spit);
  }
  left() { this.k = 0; this.up = 0; this.job = null; this.was = false; this.suck = 0; }
  parked(dt) { this.fly(dt, false); this.d.set(0, -1, .02).normalize().applyAxisAngle(UP, this.n.yaw); this.at(-.40, .935, .20, this.pp); along(this.pq, this.d); this.v8.root.compose(this.pp, this.pq, ONE); this.v8.flush(); }
  tip(z, o) { return o.copy(this.d).multiplyScalar(z).add(this.pp); }
  // dust and straws that rush into it
  air(dt) { if (this.suck < .05) return; const fx = this.X.fx, m = this.tip(.92, v()), R = 5; for (let i = this.acc = (this.acc || 0) + dt * 70 * this.suck; i >= 1; i--) { this.acc--; const r = rnd(1.2, R), w = rnd(-.5, .5), p = v(sin(w) * r, rnd(-.5, .8) * r * .3, cos(w) * r).applyAxisAngle(UP, atan2(this.d.x, this.d.z)).add(m); if (p.y < this.n.p.y + .05) p.y = this.n.p.y + .05; const l = rnd(.22, .4), w1 = m.clone().sub(p).divideScalar(l), z = rnd(.02, .05); fx.p?.({ x: p.x, y: p.y, z: p.z, vx: w1.x, vy: w1.y, vz: w1.z, c: random() < .7 ? [.9, .85, .72] : [.95, .75, .4], s0: z, s1: z * .5, k: .7, kind: random() < .5 ? 1 : 0, life: l, g: 0, drag: 0 }); } }
  swallow(name) { this.eat++; this.full.push(name); this.bag.kick(4); this.X.snd('gulp', this.n.p, .9); }
  done() { if (this.job) { this.job = null; this.X.snd('burp', this.n.p, .8); this.cheer(); this.eat = 3; } }
  // the pile on the bolt goes thing by thing, the smallest first
  pile(dt, G) { const h = this.n.job; if (h) this.job = h; else if (!this.job) this.eat = this.full.length ? this.eat : damp(this.eat, 0, .7, dt); }
  // up over the roofs with the small ones, until each is a star
  fly(dt, spit) {
    const X = this.X, n = this.n; if (spit && n.t > 1 + (this.shot || 0) * .28 && this.full.length) { const name = this.full.shift(); this.shot = (this.shot || 0) + 1; this.eat = max(0, this.eat - 1); this.bag.kick(-5); const B = new X.Body(X.R, name), p = this.tip(1.05, v()); this.out.push({ B, p, v: this.d.clone().multiplyScalar(rnd(23, 27)).add(v(rnd(-2, 2), 4, rnd(-2, 2))), t: 0, w: v(rnd(-9, 9), rnd(-4, 4), rnd(-9, 9)), e: new THREE.Euler() }); X.snd('pop', p, .9); X.snd('toss', p, .5); X.fx.puff?.(p, 3, '#cfc6b4', .3, 1.2, .5); this.sw[0].kick(.8); } if (!spit) this.shot = 0;
    for (const o of [...this.out]) { o.t += dt; o.v.y -= 7 * dt; o.p.addScaledVector(o.v, dt); o.e.x += o.w.x * dt; o.e.y += o.w.y * dt; o.e.z += o.w.z * dt; const s = min(1, .25 + o.t * 6) * (1 - .55 * sm(.7, 1.9, o.t)); o.B.root.compose(o.p, q.setFromEuler(o.e), a.setScalar(s)); o.B.flush(); if (o.t > 1.9) { X.fx.star?.(o.p, 4.5, '#fff4cf', .5); X.snd('ding', o.p, .25); o.B.dispose(); this.out.splice(this.out.indexOf(o), 1); } }
  }
  hello() { this.g.play('nod', .9); }
  gone() { for (const o of this.out) o.B.dispose(); }
}
const ONE = v(1, 1, 1);

// ---- with rolls as hard as stone. One is always in both hands, the next ones lie in a pile beside them
const HEAVE = [[0, 0, .80, .37], [.24, -.10, .52, .28], [.36, -.06, .56, .34], [.50, .02, 1.12, .50]], RS = .42, RO = .60 * RS;
class Baker extends Neighbor {
  constructor(X, n) { super(X, n); this.pile = Array.from({ length: 5 }, () => this.prop('roll8')); this.count = 5; this.roll = this.prop('roll8'); this.have = 1; this.c = v(); this.big = null; this.th = 0; }
  // a flat ring: its middle, which way its hole looks
  put(o, p, d, s, spin = 0) { o.on = this.on; o.mesh.quaternion.setFromUnitVectors(UP, d).multiply(q2.setFromAxisAngle(UP, spin)); o.mesh.scale.setScalar(s); o.mesh.position.copy(p).addScaledVector(d, -.17 * s); }
  stack(i, o) { return this.at(.46, .17 * RS + i * .30 * RS, -.36, o); }
  move(dt, G) {
    const n = this.n, g = this.g, X = this.X, t = this.t, on = this.busy; this.dt = dt; if (this.count < 3 && X.R.cam.position.distanceTo(n.p) > 34) this.count = 5;
    const T = n.t, up = n.st === 'rest' && !this.have && T > 1.4, k = clamp((T - 1.4) / 1.5); let body = 0, lean = 0, turn = 0, after = false, L = true, R = true; const p = this.c, d = b.copy(AHEAD).applyAxisAngle(UP, this.h.yaw).clone();
    if (on && this.have && T >= .5) { this.have = 0; X.snd('throw', p); this.air(n.L[0], p, d); }
    if (on && this.have) { let i = 0; while (i < 2 && T > HEAVE[i + 1][0]) i++; const A = HEAVE[i], B = HEAVE[i + 1], u = clamp((T - A[0]) / (B[0] - A[0])), w = i < 2 ? sm(0, 1, u) : u * u; this.me(mix(A[1], B[1], w), mix(A[2], B[2], w), mix(A[3], B[3], w), p); body = T < .3 ? sm(0, .24, T) : 1 - 2.2 * sm(.32, .5, T); lean = sm(.34, .5, T); }
    // and the hands go on where the roll has gone
    else if (on && !this.have && T < .72) { const k = 1 - Math.exp(-(T - .5) * 32); this.me(.02 + k * .02, 1.12 + k * .20, .50 + k * .12, p); body = -1.2; lean = 1 - k * .3; after = true; }
    else if (up) { if (!this.took && k > .42) { this.took = 1; this.count = max(1, this.count - 1); X.snd('stepwood', n.p, .3); } const s = this.stack(max(0, this.count - (this.took ? 0 : 1)), a), w = this.took ? sm(.42, .95, k) : 0; this.me(0, .80, .37, p); p.lerp(s, 1 - w); p.y += sin(w * PI) * .16; d.lerp(UP, 1 - sm(.3, .9, w)).normalize(); turn = sm(0, .35, k) * (1 - sm(.5, 1, k)); R = this.took && w > .75; if (k >= 1) { this.have = 1; this.took = 0; } }
    else this.me(sin(t * .8) * .02, .80 + sin(t * 1.6) * .012, .37, p);
    // the one in the hands
    const held = this.have || this.took; this.roll.on = this.on && !!held; if (held) this.put(this.roll, p, d, RS, sin(t * .8) * .25); for (const [i, o] of this.pile.entries()) { o.on = this.on && i < this.count; if (o.on) this.put(o, this.stack(i, a), UP, RS, i * 1.9); }
    const side = c.set(cos(this.h.yaw), 0, -sin(this.h.yaw)), have = held || up || after; this.grab('L', have && L ? a.copy(p).addScaledVector(side, RO) : null); this.grab('R', (held || after) && R ? a.copy(p).addScaledVector(side, -RO) : null);
    this.stance(held || up || on, A => { const w = this.w; A[C.rx] += (body * .22 + lean * .34 + turn * .10) * w; A[C.hy] -= (max(0, body) * .11 + turn * .10) * w; A[C.sx] += (max(0, body) * .16 - (on && T > .3 ? .1 : 0) + turn * .22) * w; A[C.cy] += turn * .75 * w; A[C.sz] -= turn * .18 * w; if (on) { put(A, P({ L: { fz: .13, fx: .03 }, R: { fz: -.12, fx: .04, fp: lean * .5 } }), w); } }, 14);
    if (this.big) this.follow(dt, G);
  }
  left() { this.have = 1; this.took = 0; }
  parked(dt, G) { this.roll.on = false; for (const [i, o] of this.pile.entries()) { o.on = this.on && i < this.count; if (o.on) this.put(o, this.stack(i, a), UP, RS, i * 1.9); } if (this.big) this.follow(dt, G); }
  air(f, p, d) { const B = this.big ??= { o: this.prop('roll8') }; if (!B.o) return; Object.assign(B, { f, t: 0, from: p.clone(), d: d.clone(), s: f ? max(.7, (f.k.boss ? f.k.r * 1.15 : f.t === 'shaker' ? .72 : (f.k.r || .5) * 1.1) / .35) : RS, h: f ? f.k.h || f.k.r * 2 || 1.5 : 0, held: 0, end: 0, to: f ? f.pos.clone() : null }); if (!f) { B.o.on = false; B.t = 99; } }
  // over its head, down round its feet, tight; five seconds later it is crumbs
  follow(dt, G) {
    const B = this.big, X = this.X, f = B.f, o = B.o; if (B.t > 90) { o.on = false; return; } B.t += dt; const u = clamp(B.t / .6), p = c; if (f && !f.gone) B.to.copy(f.pos);
    if (u < 1) { const w = sm(0, .80, u) * .9 + u * .1, top = B.h + .5; p.lerpVectors(B.from, B.to, min(1, sm(0, .78, u))); const y1 = B.to.y + top; p.y = u < .72 ? mix(B.from.y, y1, sm(0, .72, u)) + sin(u / .72 * PI) * .9 : mix(y1, B.to.y + .17 * B.s, ((u - .72) / .28) ** 1.6); this.put(o, p, a.copy(B.d).lerp(UP, sm(.1, .66, u)).normalize(), mix(RS, B.s * 1.28, sm(.1, .7, u)), B.t * 7); return; }
    if (!B.held) { B.held = 1; B.sq = new Spring(260, 9); B.sq.kick(-9); X.snd('pound', B.to, .5); X.snd('crumple', B.to, .7); X.fx.puff?.(p.copy(B.to).setY(B.to.y + .1), 9, FLOUR, .5, 2.4, .7); X.cam.hit?.(.2); }
    const tight = 1 + .28 * Math.exp(-(B.t - .6) * 11), sq = 1 + B.sq.step(0, dt), stay = f && !f.dead && !f.gone && f.stuck > 0, tug = f ? sin(B.t * 5.2) * .03 : 0; this.put(o, p.copy(B.to).setY(B.to.y + .17 * B.s * sq), a.set(tug, 1, tug * .6).normalize(), B.s * tight, B.t < .6 ? 0 : 4.2); o.mesh.scale.y *= sq; if (stay && B.t > .8 && f.stuck < 1.2) { o.mesh.position.x += sin(B.t * 50) * .02; o.mesh.position.z += cos(B.t * 43) * .02; }
    if (!stay && B.t > .7) { B.t = 99; o.on = false; for (let i = 0; i < 6; i++) { const w = i / 6 * TAU; X.fx.scrap?.(p.copy(B.to).add(a.set(sin(w) * .5 * B.s, .2 * B.s, cos(w) * .5 * B.s)), 4, ['#c98a4a', '#e6bf85', '#f3e2c0'], false, 3); } X.fx.puff?.(B.to, 6, FLOUR, .4, 2, .6); X.snd('crumple', B.to, .8); }
  }
  hello() { this.g.play('nod', .9); }
}

// ---- with the balloons. One waits over the edge of the roof, its cord in a hand
const WAIT = [.98, 2.62, 1.52], TOWER = { x: -151, z: -4, r: 9 };   // the bell tower on the hill: it flies round that
// how far aside a flight from p to q has to swing, and in which part of it (0 to 1), to stay clear of the tower
const round = (p, q) => { const x = q.x - p.x, z = q.z - p.z, l = Math.hypot(x, z) || 1, u = clamp(((TOWER.x - p.x) * x + (TOWER.z - p.z) * z) / (l * l)), s = ((TOWER.x - p.x) * z - (TOWER.z - p.z) * x) / l, d = Math.hypot(p.x + x * u - TOWER.x, p.z + z * u - TOWER.z), k = d < TOWER.r && u > .05 && u < .95 ? TOWER.r - d : 0, w = s > 0 ? -1 : 1; return { u, x: z / l * k * w, z: -x / l * k * w }; };
class Finch extends Neighbor {
  constructor(X, n) { super(X, n); this.bal = this.prop('balloon8'); this.hk = this.prop('hook8'); this.p = this.at(...WAIT, v()); this.vv = v(); this.q = new Q4(); this.s = 1; this.mode = 'wait'; this.col = 0; this.hand = v(); this.tint(); this.mt = 0; }
  tint() { const r = TINT[this.col++ % 4]; this.bal.u.uTint.value.set(r[0] * .55, r[1] * .55, r[2] * .55, .75); this.skin = SKINS[(this.col - 1) % 4]; }
  move(dt, G) {
    const n = this.n, g = this.g, X = this.X, t = this.t, T = n.t, f = n.L[0]?.pos ? n.L[0] : null; this.dt = dt; this.mt += dt; let tug = 0, blow = 0; const hp = this.hand, to = a;
    if (this.busy && f && this.mode === 'wait') { this.mode = 'go'; this.mt = 0; this.from = this.p.clone(); this.f = f; X.snd('whoosh', this.p, .5); }
    if (this.mode === 'wait') { this.at(...WAIT, to); to.x += sin(t * .7) * .06; to.y += sin(t * 1.1) * .05; to.z += cos(t * .6) * .05; this.vv.addScaledVector(to.sub(this.p), 14 * dt).multiplyScalar(Math.exp(-2.2 * dt)); this.p.addScaledVector(this.vv, dt); this.tilt(this.vv, dt); }
    else if (this.mode === 'go') { const f = this.f, u = sm(.05, .9, T), y = f.pos.y + (f.k.h || f.k.r * 2) + .34; to.set(f.pos.x, y, f.pos.z); this.p.lerpVectors(this.from, to, u); this.p.y += sin(u * PI) * 1.0; { const r = round(this.from, to), k = u < r.u ? sm(0, 1, clamp(u / r.u / .7)) : sm(0, 1, clamp((1 - u) / (1 - r.u) / .7)); this.p.x += r.x * k; this.p.z += r.z * k; } this.tilt(u < 1 ? b.copy(to).sub(this.from).multiplyScalar(.8) : b.set(sin(t * 5) * .5, 0, cos(t * 4) * .5), dt); if (u >= 1 && !this.got) { this.got = 1; X.snd('clank', this.p, .6); } tug = sm(2.35, 2.6, T) * (1 - sm(2.72, 2.9, T)); if (T > 2.7 || f.dead || !this.busy) { this.mode = 'gone'; this.mt = 0; this.got = 0; this.dir = v(0, 1, 0); X.snd('pop', this.p, .7); X.snd('squeak', this.p, .8); } }
    // it has let go, and all the air wants out at once
    else if (this.mode === 'gone') { const m = this.mt, k = clamp(m / 1.5); this.dir.set(sin(m * 13) * .9 + sin(m * 5), .9 + cos(m * 9) * .7, cos(m * 11) * .9).normalize(); const d0 = Math.hypot(this.p.x - TOWER.x, this.p.z - TOWER.z); this.p.addScaledVector(this.dir, dt * 11 * (1 - k * .5)); { const x = this.p.x - TOWER.x, z = this.p.z - TOWER.z, d = Math.hypot(x, z); if (d < TOWER.r - 1 && d > .1) { const e = Math.max(d, d0) + dt * 3; this.p.x = TOWER.x + x / d * e; this.p.z = TOWER.z + z / d * e; } } this.s = max(.16, 1 - sm(0, 1, k) * .9); this.q.slerp(q.setFromUnitVectors(UP, this.dir), 1 - Math.exp(-14 * dt)); if (random() < dt * 40) X.fx.puff?.(this.p, 1, '#e9e4d8', .16, .6, .35); if (k >= 1) { this.mode = 'none'; this.bal.on = false; X.fx.star?.(this.p, 1.0, this.skin, .25); this.s = 0; } }
    // a new one, breath by breath
    else if (this.mode === 'none') { if (n.st === 'rest' && T > 2.2 || n.st === 'wait') { this.mode = 'blow'; this.mt = 0; this.tint(); } }
    else if (this.mode === 'blow') { const m = this.mt, i = min(4, m / .85 | 0), fr = m / .85 - i, puff = sm(.35, .9, fr); blow = sm(0, .3, m) * (1 - sm(4.25, 4.5, m)); this.s = damp(this.s, .10 + (i + puff) * .105, 18, dt); this.breath = sin(clamp(fr / .35) * PI) - puff * (1 - sm(.9, 1, fr)); if (fr < this.fr0) X.snd('puff', n.p, .5); this.fr0 = fr; if (m > 4.3) { this.mode = 'rise'; this.mt = 0; this.from = this.p.clone(); } }
    else if (this.mode === 'rise') { const u = sm(0, 1.8, this.mt); this.at(...WAIT, to); this.p.lerpVectors(this.from, to, u); this.me(.2, 1.0, 1.9, b); this.p.addScaledVector(b.sub(this.p), sin(u * PI) * .55); this.s = mix(.62, 1, u); this.q.slerp(q.identity(), 1 - Math.exp(-4 * dt)); if (this.mt >= 1.8) { this.mode = 'wait'; this.vv.set(0, 0, 0); this.ready1 = 1; } }
    // nobody to lift: two long pulls on the cord, a sign to somebody far above
    if (this.busy && !f && n.L.length && this.mode === 'wait') { tug = sm(.35, .6, T) * (1 - sm(.8, 1.05, T)) + sm(1.2, 1.45, T) * (1 - sm(1.65, 1.95, T)); this.p.y -= tug * dt * .8; this.vv.y -= tug * dt * 4; g.eyeAt = [0, -.5]; }
    const w = this.bw = damp(this.bw || 0, blow, 9, dt); if (this.mode === 'blow') { const B = g.B; B.at('jaw', to, c.set(0, .035, .235)); this.mth = to.clone(); this.p.copy(to).addScaledVector(b.set(sin(this.h.yaw), -.06, cos(this.h.yaw)), .035); this.q.setFromUnitVectors(UP, b.normalize()); }
    // the hand on the cord, the other one helps with the blowing
    const free = this.mode === 'gone' || this.mode === 'none'; this.me(mix(.34, .10, w), mix(.96 - tug * .28 + sin(t * 1.3) * .012, .80, w), mix(.36 - tug * .10, .40, w), b); if (this.mode === 'blow') { b.copy(this.p); b.y -= .02; } if (free || !hp.lengthSq()) hp.copy(b); else hp.lerp(b, 1 - Math.exp(-15 * dt)); this.grab('L', free ? null : hp); this.grab('R', w > .3 ? b.copy(this.p).setY(this.p.y - .035).addScaledVector(c.set(cos(this.h.yaw), 0, -sin(this.h.yaw)), -.04) : null);
    tug = this.tg = damp(this.tg || 0, tug, 16, dt); this.stance(this.busy || w > .02 || tug > .02, A => { const k = this.w; A[C.rx] += (tug * -.16) * k + w * .05 * (this.breath || 0); A[C.hy] -= tug * .07 * k; A[C.cx] += -(this.breath || 0) * .16 * w; A[C.nx] += (tug * -.1) * k + w * .06; if (this.busy) A[C.nx] -= .10 * k; });
    this.bal.on = this.on && this.mode !== 'none'; this.bal.mesh.position.copy(this.p); this.bal.mesh.quaternion.copy(this.q); const th = this.mode === 'blow' ? 1 + (this.breath || 0) * .03 : 1; this.bal.mesh.scale.set(this.s * th, this.s, this.s * th);
    const hooked = this.mode === 'wait' || this.mode === 'go'; this.hk.on = this.on && hooked; if (hooked) { this.hk.mesh.position.copy(this.p); this.hk.mesh.quaternion.setFromAxisAngle(UP, t * .4); } this.cord = hooked || this.mode === 'rise';
  }
  left() { this.mode = 'wait'; this.s = 1; this.got = 0; this.vv.set(0, 0, 0); this.at(...WAIT, this.p); this.tg = this.bw = 0; }
  // the cord is tied to the post for as long
  parked(dt) { const t = this.t; this.at(...WAIT, this.p); this.p.x += sin(t * .7) * .06; this.p.y += sin(t * 1.1) * .05; this.tilt(c.set(sin(t) * .3, 0, cos(t * .8) * .3), dt); this.bal.on = this.hk.on = this.on && !this.n.bare; for (const o of [this.bal, this.hk]) { o.mesh.position.copy(this.p); o.mesh.scale.setScalar(1); } this.bal.mesh.quaternion.copy(this.q); if (this.bal.on) this.string(this.at(.82, .92, .60, v()), .04); }
  back() { this.hand.set(0, 0, 0); this.cord = true; }
  // it leans against the way it is pulled
  tilt(vel, dt) { this.q.slerp(q.setFromUnitVectors(UP, c.set(-vel.x * .12, 1, -vel.z * .12).normalize()), 1 - Math.exp(-6 * dt)); }
  after() { if (!this.cord) return; const g = this.g, p0 = v().copy(g.H.L.palm).applyMatrix4(g.b.handL.w); this.string(p0, this.mode === 'go' ? min(1.2, p0.distanceTo(this.p) * .10) : .04); }
  string(p0, sag) { const L = [], ink = this.X.fx.ink, C = this.X.R.cam.position; for (let i = 0; i <= 12; i++) { const u = i / 12, p = p0.clone().lerp(this.p, u); p.y -= sin(u * PI) * sag; L.push(p); } ink?.strip(L, .011, CORD, 1, C); ink?.strip([p0, p0.clone().add(v(.01, -.10, .02)), p0.clone().add(v(sin(this.t) * .02, -.24, .03))], .010, CORD, 1, C); }
  hello() { this.g.play('nod', .9); }
}

// ---- the one with the wings, on a post. Folded, the feathers lie small along the arm; in the air they are wide open
const FLY = full({ hy: 0, rx: 0, sx: -.05, cx: -.10, nx: -.95, level: 0, B: { fx: -.02, fy: .02, fz: -.10, fp: 1.35, cu: 0, sp: .2, ax: .98, ay: 0, az: 0, ex: 0, ey: -1, ez: 0, ab: 0 } }), PERCH = P({ hy: -.05, B: { fx: -.015, fw: .10, fk: .25 }, L: { fz: .02 }, R: { fz: -.02 } }), POST = .84;
const BONES = ['vaneA', 'vaneF', 'prim'];
class Pelican extends Neighbor {
  constructor(X, n) { super(X, n); this.top = n.p.clone().setY(n.p.y + POST); this.h.pos.copy(this.top); this.open = 0; this.mode = 'sit'; this.mt = 0; this.pit = 0; this.bank = 0; this.beak = v(); this.fl = 0; this.prev = this.top.clone(); this.sp = v(); this.drop = null; this.R0 = new Q4(); }
  left() { this.mode = 'sit'; this.away = false; this.air = false; this.pit = this.bank = this.open = this.fw = 0; this.up0 = this.at0 = this.f = null; }
  parked(dt) { this.dropped(dt); }
  back() { this.h.pos.copy(this.top); this.prev.copy(this.top); }
  mouth(o) { return this.g.B.at('jaw', o, a.set(0, -.02, .30)); }
  move(dt, G) {
    const n = this.n, g = this.g, X = this.X, h = this.h, t = this.t, T = n.t, p = h.pos; this.dt = dt; this.mt += dt; let to = { open: 0, pit: 0, flap: 0, amp: .75 }, w = 0; const f = n.L[0]; h.st = 'ground';
    if (this.busy && f && this.mode === 'sit') { this.mode = 'dive'; this.mt = 0; this.f = f; this.away = true; this.from = this.top.clone(); X.snd('whoosh', this.top, .7); this.body = null; }
    if (this.mode === 'sit') { p.copy(this.top); }
    if (this.mode === 'dive' || this.mode === 'carry') {
      const f = this.f, live = f && !f.dead && !f.gone; if (live) { this.at0 ??= v(); this.at0.copy(f.pos); this.fh = f.k.h || f.k.r * 2; if (!this.body) this.body = X.foes.get(f)?.B.M.name; }
      const grip = b.copy(this.at0 || this.top); if (this.mode === 'carry' && !live) { this.vc ??= this.sp.clone(); this.vc.multiplyScalar(Math.exp(-1.7 * dt)); grip.copy(this.at0.addScaledVector(this.vc, dt)); } grip.y += this.fh + .04;
      if (this.mode === 'dive') { const u = clamp((T - .20) / .90), s = sm(0, 1, u) ** 1.15; to = { open: sm(.06, .3, T), pit: mix(.1, 1.25, sm(.12, .55, T)), flap: T < .6 ? 15 : 3, amp: T < .6 ? .9 : .25 }; const L = grip.clone().sub(this.from), yaw = atan2(L.x, L.z), d = this.off(c); bez(p, this.from, a.copy(this.from).add(v(L.x * .15, 2.2, L.z * .15)), v().copy(grip).sub(d).add(v(-L.x * .25, 2.6, -L.z * .25)), v().copy(grip).sub(d), s); this.steer(yaw, 7, dt); w = sm(0, .10, T) * (1 - sm(.10, .20, T)); if (T >= 1.1 || !this.busy) { this.mode = 'carry'; this.mt = 0; this.lt = 0; X.snd('clack', grip, .8); X.fx.puff?.(grip, 4, '#d8d2c6', .3, 1.6, .5); } }
      else { this.lt = this.busy ? T - 1.1 : (this.lt || 0) + dt; to = { open: 1, pit: mix(1.0, .72, sm(0, .5, this.lt)), flap: 13, amp: .95 }; this.steer(PI / 2, 3.4, dt); p.copy(grip).sub(this.off(c)); if (this.lt > 1.8) this.leave(grip); }
      if (!live && this.mode === 'carry') this.ghost(grip);
    }
    if (this.mode === 'back') { const u = clamp(this.mt / this.len), s = mix(u, sm(0, 1, u), .3); bez(p, ...this.path, s); const flare = sm(.72, .95, u); to = { open: 1 - sm(1.0, 1.01, u), pit: mix(1.15, -.12, flare), flap: flare > .1 ? 12 : u < .25 ? 8 : 2.2, amp: flare > .1 ? .8 : u < .25 ? .7 : .12 }; const vx = p.x - this.prev.x, vz = p.z - this.prev.z, yaw = flare > .5 ? n.yaw : atan2(vx, vz); this.steer(yaw, flare > .5 ? 6 : 4, dt); if (u >= 1) { this.mode = 'sit'; this.mt = 0; this.away = false; p.copy(this.top); g.sq.kick(-2.6); X.snd('stepwood', p, .5); X.fx.puff?.(p, 3, '#d8d2c6', .2, .8, .4); } }
    const air = this.air = this.mode !== 'sit' && !(this.mode === 'dive' && T < .20); if (air) { h.st = 'air'; h.kind = 'fall'; h.tAir += dt; this.sp.copy(p).sub(this.prev).divideScalar(max(dt, .004)); } else { h.tAir = 0; this.sp.set(0, 0, 0); } this.prev.copy(p);
    this.open = damp(this.open, to.open, to.open ? 13 : 7, dt); this.pit = damp(this.pit, to.pit, 9, dt); this.rate = damp(this.rate || 0, to.flap, 6, dt); this.amp = damp(this.amp || 0, to.amp, 7, dt); this.fl += dt * this.rate; const dy = wrap(h.yaw - (this.y0 ?? h.yaw)) / max(dt, .004); this.y0 = h.yaw; this.bank = damp(this.bank, air ? clamp(-dy * .28, -.8, .8) : 0, 6, dt); this.crouch = w;
    if (!g.stance) g.stance = (A, dt) => this.wings(A, dt); this.dropped(dt);
    const S = mix(.40, 1, this.open); for (const s of ['L', 'R']) for (const b_ of BONES) { const o = g.b[b_ + s]; if (o) o.s.setScalar(b_ === 'prim' ? mix(.45, 1, this.open) : S); }
  }
  wings(A) { put(A, PERCH, 1); A[C.hy] -= this.crouch * .16; A[C.rx] += this.crouch * .4; const w = this.fw = damp(this.fw || 0, this.air ? 1 : 0, this.air ? 16 : 11, this.dt), o = this.open, X = this.X8 ??= FLY.slice(); X.set(FLY); if (w > .001) blend(A, X, w); const f = sin(this.fl) * this.amp, lag = cos(this.fl) * this.amp; if (o > .01) for (const s of ['L', 'R']) { const c = C[s]; const up = .10 + f * .95; A[c.ax] = mix(A[c.ax], cos(up) * .97, o); A[c.ay] = mix(A[c.ay], sin(up) * .97, o); A[c.az] = mix(A[c.az], .06, o); A[c.ex] = mix(A[c.ex], 0, o); A[c.ey] = mix(A[c.ey], -1, o); A[c.ez] = mix(A[c.ez], -.12, o); A[c.wf] = mix(A[c.wf], 0, o); A[c.ku] = mix(A[c.ku], f * .3, o); } A[C.hy] -= lag * .05 * w; A[C.nx] = mix(A[C.nx], -.25 - clamp(this.pit, 0, 1.3) * .75, w); }
  steer(yaw, k, dt) { const h = this.h; this.yv = damp(this.yv || 0, clamp(wrap(yaw - h.yaw) * k, -7, 7), 11, dt); h.yaw += this.yv * dt; }
  // from its feet to the tip of its beak, as it is held in the air
  off(o) { return o.copy(this.beak).applyQuaternion(this.turn(q)); }
  turn(o) { return o.setFromAxisAngle(UP, this.h.yaw).multiply(q2.setFromEuler(e.set(this.pit, 0, this.bank))); }
  after() { const g = this.g; if (this.pit * this.pit + this.bank * this.bank > 1e-5) { const w = sm(0, .12, abs(this.pit) + abs(this.bank)); g.B.root.compose(this.h.pos, this.turn(new Q4()), a.setScalar(g.size || 1)); g.B.flush(); } this.mouth(b).sub(this.h.pos).applyQuaternion(this.turn(new Q4()).invert()); if (!this.beak.lengthSq()) this.beak.copy(b); else this.beak.lerp(b, 1 - Math.exp(-12 * this.dt)); }
  // what it carries: once the rules have let go of it, a body of the same kind
  ghost(grip) { if (!this.body) return; const X = this.X; this.drop ??= { B: new X.Body(X.R, this.body), t: 0, p: v(), v: v(), e: new THREE.Euler(0, this.h.yaw, 0) }; const D = this.drop; if (D.t) return; D.p.copy(grip); D.p.y -= this.fh + .04; D.e.z = sin(this.t * 9) * .12; D.B.root.compose(D.p, q.setFromEuler(D.e), ONE); D.B.flush(); }
  leave(grip) { const D = this.drop, n = this.n, p = this.h.pos, F = v(sin(n.yaw), 0, cos(n.yaw)); if (D) { D.t = 1e-4; D.v.copy(this.sp).multiplyScalar(.8); } this.X.snd('clack', p, .5); this.mode = 'back'; this.mt = 0; this.len = 5.2; this.path = [p.clone(), p.clone().addScaledVector(this.sp, this.len / 2.1), this.top.clone().addScaledVector(F, -9).setY(this.top.y + 5), this.top.clone()]; this.f = null; this.at0 = null; this.vc = null; }
  dropped(dt) { const D = this.drop, X = this.X; if (!D?.t) return; D.t += dt; D.v.y -= 20 * dt; D.p.addScaledVector(D.v, dt); D.e.x += dt * 5; D.e.z += dt * 3; D.B.root.compose(D.p, q.setFromEuler(D.e), ONE); D.B.flush(); const r = D.v.y < 0 && X.G.ph?.floor?.(D.p.x, D.p.y + 1.2, D.p.z, 1.6); if (r) { X.fx.puff?.(D.p, 6, '#b8ab98', .5, 2, .6); X.fx.scrap?.(D.p, 8, ['#8b8f94', '#c9a23f', '#5f6468'], true, 5); X.snd('crate', D.p, .8); } else if (D.p.y < .05) { X.splash?.(D.p.setY(.05), 1); X.snd('splash', D.p, .9); } else if (D.t < 6) return; D.B.dispose(); this.drop = null; }
  hello() { if (this.mode === 'sit') this.g.play('nod', .9); }
  nobody() { if (this.mode === 'sit') this.g.play('shrug', 1.3); }
  gone() { this.drop?.B.dispose(); }
}
export const KIND = { oakley: Oakley, baker: Baker, finch: Finch, pelican: Pelican };

// ---- the pile on the bolt: every thing leaves by itself, the small ones on top first
const FIRST = ['light', 'pillow', 'chair', 'kettle', 'picture', 'clock', 'books', 'trunk', 'quilt'];
class Heap {
  constructor(X, h) { this.X = X; this.h = h; this.B = new X.Body(X.R, 'heap8'); this.B.root.compose(h.p, q.setFromAxisAngle(UP, .4), ONE); this.B.flush(); this.rest = Object.fromEntries(this.B.B.map(b => [b.n, b.w.clone()])); this.took = new Set(); }
  step(dt, L) {
    const h = this.h, X = this.X; if (h.gone && h.t > 90) { this.B.on = false; return; } this.B.on = X.R.cam.position.distanceTo(h.p) < FAR; const o = L.find(o => o.job === h || o.n.job === h); if (!h.t || !o) { if (h.gone) this.B.on = false; else if (this.B.on) { const s = sin(X.T * 1.3) * .004; this.B.root.compose(h.p, q.setFromAxisAngle(UP, .4), a.set(1, 1 + s, 1)); this.B.flush(); } return; }
    const m = o.tip(.92, v()), gap = (HEAP - .75) / (FIRST.length - 1); FIRST.forEach((k, i) => { const j = this.B.b[k], u = clamp((h.t - i * gap) / .75), R = this.rest[k], s = v(), p = v(), r = new Q4(); R.decompose(p, r, s); if (u <= 0) { const w = clamp((h.t - i * gap + .5) / .5) * .05; r.multiply(q.setFromEuler(e.set(sin(h.t * 38 + i) * w, 0, cos(h.t * 33 + i) * w))); j.loose = new M4().compose(p, r, s); return; } const w = u * u * (.4 + .6 * u); p.lerp(m, w); p.y += sin(w * PI) * .55; r.premultiply(q.setFromAxisAngle(a.set(sin(i * 2.4), .4, cos(i * 2.4)).normalize(), w * 5.5)); const z = u >= 1 ? 1e-4 : mix(1, .07, w ** 1.3); j.loose = new M4().compose(p, r, a.setScalar(z)); if (u >= 1 && !this.took.has(k)) { this.took.add(k); o.eat = min(5, o.eat + .5); o.bag.kick(k === 'trunk' || k === 'quilt' ? 6 : 3); X.snd('gulp', m, .5 + i * .05); } });
    this.B.flush(); if (h.t >= HEAP) this.B.on = false;
  }
  dispose() { this.B.dispose(); }
}
export default {
  id: 'neighbors', place: { models: 'home_models.bin' },
  // bodies and piles are also at G.home.bodies and G.home.piles, for tests and films
  make(X) {
    let L = [], H = [], S = null; const clear = () => { for (const o of [...L, ...H]) o.dispose(); L = []; H = []; S = null; }, of = n => L.find(o => o.n === n), say = w => o => { const p = X.G.hero.pos, L1 = L.filter(q => q.n.who === w).sort((x, y) => x.n.p.distanceToSquared(p) - y.n.p.distanceToSquared(p))[0]; return L1 ? L1.head(o) : o.copy(p); };
    return {
      who: { oakley: say('oakley'), baker: say('baker'), finch: say('finch') }, leave: clear,
      on: { called({ n, none }) { X.snd('clang', n.lamp, .5); X.fx.sparks?.(n.lamp, 5, '#ffcf7a', 3); if (none) of(n)?.nobody(); }, swallow({ n, f }) { of(n)?.swallow(X.foes.get(f)?.B.M.name || 'packer'); }, neighborready({ n }) { of(n)?.ready(); } },
      tick(dt, G) { if (!G?.home?.neighbors || !models.porch8) return; if (S !== G.home) { clear(); S = G.home; } S.bodies = L; S.piles = H; if (L.length !== S.neighbors.length) for (const n of S.neighbors) if (!of(n)) L.push(new KIND[n.who](X, n)); const hs = S.heaps || []; if (H.length !== hs.length) for (const h of hs) if (!H.some(o => o.h === h)) H.push(new Heap(X, h)); for (const o of L) o.step(dt, G); for (const o of H) o.step(dt, L); },
    };
  },
};
