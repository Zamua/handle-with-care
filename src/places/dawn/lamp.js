// The lighthouse rock. The tower hangs high over it from one of the ship's tugs. Up to it by balloons (the yellow ones carry him, the red ones sink), then round its wall from platform to platform, and on the ship's clamp the last bolt: then it comes down with him on it.
// Made in bake/dawn_parts/lamp.py: { k: 'lamp', p: the rock under its middle, way: [[what, angle, height, half width, more]], r: how far out they reach, shelf, deck }, { k: 'lampballoon', id, c: 'y' | 'r', p, to }, { k: 'lampcast' }, { k: 'lampaboard', id, at }.
// The way: stage and porch stand still, an awning throws him up, a lift and a gondola set off when he stands on them and come back for him. Whoever falls past all of it is set down where he last stood on it (perch, asked by toSafe in sim/game.js).
// Angles in degrees, 0 is south, 90 east; heights over the rock. G.lamp.y: how high it hangs; once its place is all right it stands and stays climbable
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { state, isRight, right } from '../dawn_rules.js'; import { Bombs } from '../../gfx/bombs.js'; import { Person } from '../cloud_look.js'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, DEG = PI / 180, UP = new V3(0, 1, 0), a = new V3(), b = new V3(), sm = k => { k = min(1, max(0, k)); return k * k * (3 - 2 * k); };
// how high it hangs, seconds until it is down. RIDE: how long he stands on a lift before it goes, how fast (m a second), and after how long without him it comes back. BOUNCE: how fast an awning throws him up
const FAR_ = 4.6; export const HANG = 30, DOWN = 15, TOP = 34, RIDE = { wait: .35, v: 2.6, back: 2.2 }, BOUNCE = 16.5;
const wall = h => 4.2 - h * .068, IN = 4.02;
// how thick the tower with its rock is at a height: nobody gets in there, wherever he comes from
const thick = h => h < -3.4 || h > 26.8 ? 0 : h < -1 ? (h + 3.4) / 2.4 * 5.4 : h < .5 ? 5.2 : h < .95 ? 4.7 : h < 2 ? 4.4 : wall(h);
// ---- what is solid. Shapes hang from TOP, the pos of every piece
const quad = (P, p, q, r, s) => P.push(...p, ...q, ...r, ...p, ...r, ...s), at = (w, r, h) => [sin(w * DEG) * r, h - TOP, cos(w * DEG) * r];
const lathe = (P, prof, n = 36) => { for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) { const [r, h] = prof[j], [s, k] = prof[j + 1], u = i / n * 360, v = (i + 1) / n * 360; quad(P, at(u, r, h), at(v, r, h), at(v, s, k), at(u, s, k)); } };
// a box in front of the wall: w across, from r0 to r1, foot and top
const block = (P, w, x0, x1, r0, r1, h0, h1) => { const g = new THREE.BoxGeometry(x1 - x0, h1 - h0, r1 - r0).translate((x0 + x1) / 2, (h0 + h1) / 2 - TOP, (r0 + r1) / 2).rotateY(w * DEG); P.push(...g.toNonIndexed().attributes.position.array); };
// a piece of a ring round the wall: angles, radii, foot and top (rise: how much higher it is at the wall than outside)
const wedge = (P, w0, w1, r0, r1, h0, h1, y = TOP, rise = 0) => { const n = max(2, Math.ceil((w1 - w0) / 5)), q = (w, r, h) => [sin(w * DEG) * r, h - y, cos(w * DEG) * r]; for (let i = 0; i < n; i++) { const u = w0 + (w1 - w0) * i / n, v = w0 + (w1 - w0) * (i + 1) / n, t = h1 + rise; quad(P, q(u, r1, h1), q(v, r1, h1), q(v, r0, t), q(u, r0, t)); quad(P, q(u, r0, h0), q(v, r0, h0), q(v, r1, h0), q(u, r1, h0)); quad(P, q(u, r1, h0), q(v, r1, h0), q(v, r1, h1), q(u, r1, h1)); } quad(P, q(w1, r1, h0), q(w1, r0, h0), q(w1, r0, h1 + rise), q(w1, r1, h1)); quad(P, q(w0, r0, h0), q(w0, r1, h0), q(w0, r1, h1), q(w0, r0, h1 + rise)); };
const mover = (G, id, P, tag) => { const m = new Mover(id, 18, TOP + 5, 18, tag, P); m.size = [4, TOP + 4, 4]; G.ph.movers.push(m); return m; };
function tower(G, e) {
  const P = []; lathe(P, [[0, -3.4], [3.4, -2.1], [5.4, -1], [5.4, .25], [5, .6], [4.95, .9], [4.45, .95], [4.5, 1.9], [4.35, 2], [4.06, 2], [2.35, 26.9], [3.4, 27.7], [3.68, 27.9], [3.68, 28.2], [1.95, 28.2], [1.84, 31], [2.32, 31.15], [2.1, 31.4], [1.25, 32.2], [.3, 33], [0, 33.1]]); lathe(P, [[3.5, 28.2], [3.5, 29.15], [3.4, 29.15], [3.4, 28.2]]);
  block(P, 180, -2.7, 2.7, 3.5, 7.4, -.6, .9); for (let i = 0; i < 3; i++) block(P, 180, -1.6, 1.6, 7.4 + i * .4, 7.8 + i * .4, -.6, .6 - i * .3); for (const s of [-1, 1]) block(P, 180, s * 2.4 - .25, s * 2.4 + .25, 6.85, 7.35, .9, 1.6);
  for (const [k, w, h, l] of e.way) if (k === 'stage' || k === 'porch') { wedge(P, w - l, w + l, 3, e.r, h - .3, h); if (k === 'porch') wedge(P, w - l, w + l, e.r - .1, e.r + .06, h, h + .82); }
  { const [w, h, l, r0, r1] = e.shelf; block(P, w, -l, l, r0, r1, h - .14, h); } return mover(G, 'lamp', P, 3);
}
// what moves on the way: an awning (he bounces), a lift, a gondola. h: where it is now, w: its angle, k: 0 at its beginning, 1 at its end
class Piece {
  constructor(G, e, i) {
    const [kind, w, h, l, to] = e.way[i], P = [], r = e.r - .1; Object.assign(this, { i, kind, w0: w, h0: h, w, h, l, to, k: 0, goal: 0, t: 0, off: 0, dent: -9 }); this.len = kind === 'lift' ? to - h : kind === 'gondola' ? abs(to - w) * DEG * 5.6 : 0;
    if (kind === 'awning') wedge(P, -l, l, 3.6, r, -.12, 0, 0, .5); else { wedge(P, -l, l, IN + .1, r, -.3, 0, 0); wedge(P, -l, l, r - .12, r, 0, .8, 0); wedge(P, -l, .8 - l, IN + .3, r, 0, .55, 0); }
    const m = this.m = new Mover('lampway' + i, 16, 3, 16, kind === 'awning' ? 11 : 3, P); m.size = [0, 0, 0]; m.lampway = this; m.yaw = w * DEG; G.ph.movers.push(m);
    if (kind === 'gondola') m.at = (p, o = new V3()) => o.set((p.z - m.pos.z) * this.spin, m.vel.y, -(p.x - m.pos.x) * this.spin); this.spin = 0;
  }
  step(G, dt, S) {
    if (this.kind === 'awning') return; const H = G.hero, m = this.m, on = H.st === 'ground' && H.gnd?.mover === m; this.t = on ? this.t + dt : 0; this.off = on ? 0 : this.off + dt;
    // it goes when he stands on it, and comes back when he is off it: also when he waits for it at its beginning
    if (this.t > RIDE.wait && !this.goal && this.k === 0) { this.goal = 1; G.emit('lampride', { p: H.pos.clone() }); } else if (this.goal && !on && this.off > RIDE.back) this.goal = 0;
    const k0 = this.k, slow = max(.16, min(1, min(this.k, 1 - this.k) * this.len / 1.1 + .1)); this.k = min(1, max(0, this.k + (this.goal ? 1 : -1.5) * RIDE.v * slow * dt / this.len)); const d = this.k - k0;
    if (this.kind === 'lift') this.h = this.h0 + (this.to - this.h0) * this.k; else { this.w = this.w0 + (this.to - this.w0) * this.k; this.spin = dt > 0 ? d * (this.to - this.w0) * DEG / dt : 0; m.w = this.spin; }
  }
}
// ---- a basket under a balloon. yellow: goes up once he stands in it, waits for him up there a little, and comes back. red: sinks under him, and comes up again without him
const SILK = [[0, 3.7], [.9, 4], [1.9, 5.2], [2.5, 6.6], [2.6, 7.7], [2.2, 8.9], [1.2, 9.8], [0, 10.05]];
class Balloon {
  constructor(G, e) {
    Object.assign(this, { id: e.id, c: e.c, a: new V3(...e.p), b: new V3(...e.to), k: 0, goal: 0, t: 0, off: 9, s: 0, v: 0 }); for (const p of [this.a, this.b]) p.y += .3; const P = []; for (let j = 0; j + 1 < SILK.length; j++) for (let i = 0; i < 16; i++) { const [r, h] = SILK[j], [s, k] = SILK[j + 1], u = i * PI / 8, v = u + PI / 8, q = (w, r, h) => [sin(w) * r, h, cos(w) * r]; quad(P, q(u, r, h), q(v, r, h), q(v, s, k), q(u, s, k)); }
    const m = this.m = new Mover('lampb:' + e.id, 3, .3, 3, 5), o = this.o = new Mover('silk:' + e.id, 5.2, 10, 5.2, 11, P); o.silk = this; o.size = [0, 0, 0]; m.pos.copy(this.a); o.pos.copy(this.a); G.ph.movers.push(m, o);
  }
  // up first, then across, and down on to its place from a little higher
  way(k, p) { const { a: A, b: B } = this, s = sm(k), h = sm(s / .8), w = sm((s - .5) / .5); return p.set(A.x + (B.x - A.x) * w, A.y + (B.y - A.y) * h + .7 * sin(PI * sm((s - .5) / .5)), A.z + (B.z - A.z) * w); }
  step(G, dt, S) {
    const H = G.hero, m = this.m, p = m.pos, on = H.st === 'ground' && H.gnd?.mover === m, y0 = b.copy(p); this.t = on ? this.t + dt : 0; this.off = on ? 0 : this.off + dt; if (this.t && this.t <= dt) G.emit('lampstep', { b: this });
    if (this.c === 'r') { this.v += ((on && this.s < 7 ? 1.7 : on || this.s <= 0 ? 0 : -2.2) - this.v) * min(1, dt * 1.6); this.s = max(0, this.s + this.v * dt); if (this.s > 5 && on && !G.said.has('r_6')) { G.said.add('r_6'); G.emit('say', { id: 'r_6' }); } p.copy(this.a); p.y += -this.s + sin(G.time * .9 + this.a.x) * .1; }
    else {
      if (this.k === 0 && this.id === 'y1' && S.been) this.b.copy(S.short); const long = abs(this.b.y - this.a.y) + hypot(this.b.x - this.a.x, this.b.z - this.a.z) * .6;
      const free = this.id !== 'y1' || !!G.zones.rock?.fin; if (this.t > .45 && !this.goal && free) { this.goal = 1; G.emit('balloon', { b: this }); } else if (this.goal && !on && (this.off > 7 || H.pos.y < p.y - 5 && this.off > 1)) this.goal = 0;
      this.k = this.goal > this.k ? min(1, this.k + dt * 6 / long) : max(0, this.k - dt * 8 / long); this.way(this.k, p); p.y += sin(G.time * .8 + this.a.x) * .08;
      // the first one is on a rope and too high up, until its chest is pulled to the second lamp post (haul_rock.js)
      if (!free) { const h = S.tie ?? 14; p.y += h; p.x += sin(G.time * .5) * .02 * h; } this.up = free;
    }
    m.vel.copy(p).sub(y0); if (dt > 0 && m.vel.length() < 1) m.vel.divideScalar(dt); else m.vel.set(0, 0, 0); this.o.pos.copy(p); this.o.vel.copy(m.vel); m.on = this.o.on = !S.shut && this.up !== false;
  }
}
// ----
export default {
  id: 'lamp',
  talk: { r_5: [['pip', 'Sergeant, my nose itches!'], ['sergeant', 'Then push with your nose!']], r_6: [['plum', 'The red ones get tired quickly, dear. Keep hopping!']] },
  ent(G, e) {
    if (e.k === 'lamp') {
      const lit = isRight(G, 'rock'), [w, h, r, l] = e.deck, c = new V3(...e.p), S = G.lamp = { c, y: lit ? 0 : HANG, st: lit ? 'stands' : 'hangs', t: 0, aboard: [], balloons: [], been: false, shut: false, short: new V3(72.4, 37.3, 53.4) }; S.body = tower(G, e); S.all = [S.body]; S.way = e.way; S.r = e.r; S.pieces = []; e.way.forEach((q, i) => { if (q[0] !== 'stage' && q[0] !== 'porch') S.pieces.push(new Piece(G, e, i)); }); S.last = -1; S.perch = null;
      S.deckH = h; S.deckP = new V3(c.x + sin(w * DEG) * r, 0, c.z + cos(w * DEG) * r); S.deckYaw = w * DEG; S.dy = 0;
      if (!lit) { const P = []; block(P, w, -l / 2, l / 2, r - l / 2, r + l / 2, h - .3, h); for (const s of [-1, 1]) block(P, w, s * 1.5 - .25, s * 1.5 + .25, 3.15, 4.1, h - 1.9, h - .3); S.deck = mover(G, 'lamp_deck', P, 3); S.all.push(S.deck); const v = S.deckP; G.bolt({ id: 'lamp', turns: 3 }, v.x, c.y + HANG + h + .02, v.z, w * DEG); S.bolt = G.valves.at(-1); }
      // as long as the first balloon is too high he begins with his face to its chest
      if (!G.done.has('z:rock') && !lit) { const k = G.checks.find(k => k.id === 'rock'); if (k) k.yaw = atan2(73 - k.p.x, 49.7 - k.p.z); }
      place(G, S, 0); return true;
    }
    if (e.k === 'lampballoon') { if (e.id === 'y1') e = { ...e, p: [Math.max(66.6, e.p[0]), e.p[1], e.p[2]] }; /* clear of the pot by the wall */ G.lamp.balloons.push(new Balloon(G, e)); return true; } if (e.k === 'lampcast') { G.lamp.cast = e; return true; }
    if (e.k === 'lampaboard') { G.lostAll = (G.lostAll || 0) + 1; if (!G.found.has(e.id)) { const q = { id: e.id, p: new V3() }; G.lost.push(q); G.lamp.aboard.push({ q, at: new V3(...e.at) }); } if (G.lamp.st === 'stands') home(G); return true; } return false;
  },
  before(G, dt) {
    const S = G.lamp, D = state(G), H = G.hero; if (!S || !D.at) return; const y0 = S.y, o = S.bolt, x = H.pos.x - S.c.x, z = H.pos.z - S.c.z, l = hypot(x, z), h = H.pos.y - S.c.y - S.y; S.t += dt; D.at.lighthouse.own = 1; D.body.lighthouse.on = false;
    // whoever set the place right without me (a test, an old save): it stands
    if (S.st === 'hangs' && isRight(G, 'rock')) { S.st = 'stands'; S.y = 0; rid(G, S); home(G); }
    if (S.st === 'hangs') { if (o) { const k = o.k; S.y += (HANG - .7 * k - S.y) * min(1, dt * 9); if (k >= 1 && o.st !== 'ready') { S.st = 'loose'; S.t = 0; S.from = S.y; G.checks.find(k => k.id === 'rock2').r = 0; G.emit('lampfree', {}); G.said.add('r_3'); G.later.push([.8, () => G.emit('say', { id: 'r_3' })]); } } }
    else if (S.st === 'loose') { const T = S.t - .5; S.y = S.from * (1 - sm(T / DOWN)); if (T >= DOWN) { S.y = 0; S.st = 'stands'; S.t = 0; home(G); G.emit('lampdown', { p: S.c.clone() }); G.emit('say', { id: 'r_4' }); G.said.add('r_4'); right(G, 'rock', S.c.clone().setY(S.c.y + 30)); } }
    // the clamp stays as long as he is up there, then the tug fetches it
    else if (S.deck && !S.fetch && (h < 26 || l > 9)) { S.fetch = 1e-3; rid(G, S, true); G.emit('lampfetch', {}); } if (S.fetch) { S.fetch += dt; S.dy = S.fetch < 1.6 ? 0 : 3.5 * (S.fetch - 1.6) ** 2; if (S.dy > 90) rid(G, S); }
    for (const q of S.pieces) q.step(G, dt, S); place(G, S, dt); climb(G, S, l, h);
    S.shut = G.done.has('one'); for (const q of S.balloons) q.step(G, dt, S);
    keepOut(G, S);
    // nobody ends up under it
    if (S.st === 'loose' && l < 8.2 && h < -.4 && !H.dead && !H.seat) { const k = (8.3 - l) * min(1, dt * 8) / (l || 1); H.pos.x += (l ? x : 1) * k; H.pos.z += z * k; }
    if (S.st === 'hangs' && H.st === 'ground') { const say = id => { if (!G.said.has(id)) { G.said.add(id); G.emit('say', { id }); } }; if (h > .5 && h < 1.2 && l < 9) { if (!S.been) { S.been = true; S.beenT = G.time; } if (G.time > S.beenT + 1) say('r_5'); } if (h > 28 && l < 9) say('r_2'); } if (G.check?.id === 'rock2') S.been = true;
    if (G.zones.rock?.fin && S.st === 'hangs' && !G.said.has('r_1') && H.pos.y < 12 && l < 26 && !G.fight) { G.said.add('r_1'); G.later.push([1.4, () => G.emit('say', { id: 'r_1' })]); }
  },
  // where a fall from the way takes him back to
  perch(G) { const S = G.lamp, q = S?.st === 'hangs' && S.perch; return q ? { p: at(q.w, q.r, q.h + TOP).map((v, i) => v + [S.c.x, S.c.y + S.y, S.c.z][i]), yaw: (q.w - 109) * DEG } : null; },
  // the silk is full of air: from its top he bounces
  after(G) { keepOut(G, G.lamp); const H = G.hero, w = H.st === 'ground' && H.gnd?.mover?.lampway; if (w && w.kind === 'awning' && !H.lock && !H.dead) { H.st = 'air'; H.kind = 'bounce'; H.jumps = 1; H.vel.y = BOUNCE; H.tAir = 0; H.gnd = null; H.apex = H.pos.y; w.dent = G.time; G.lamp.last = w.i; G.emit('lampbounce', { p: H.pos.clone() }); return; } const q = H.st === 'ground' && H.gnd?.mover?.silk; if (!q || H.lock || H.dead) return; H.st = 'air'; H.kind = 'jump'; H.jumps = 1; H.vel.y = 11; H.tAir = 0; H.gnd = null; q.dent = G.time; G.emit('lampbounce', { p: H.pos.clone() }); },
  make,
};
// where on the way he is, and where a fall takes him back to
function climb(G, S, l, h) {
  const H = G.hero; if (H.lock || H.dead) return;
  if (H.st === 'ground') {
    const m = H.gnd?.mover; if (m === S.deck && m || h > 28.8 && l < 8 || h > 27.6 && l < 3.6) { S.last = S.way.length; perch(S, S.deckYaw / DEG + 13, S.deckH, 6.2); }
    else if (m?.lampway) S.last = m.lampway.i; else if (m === S.body) { if (h < 1.7) { S.last = -1; perch(S, 172, .9, 5.9); } else { const w = atan2(H.pos.x - S.c.x, H.pos.z - S.c.z), i = S.way.findIndex(([k, q, y, l]) => (k === 'stage' || k === 'porch') && h > y - .3 && h < y + 1 && cos(w - q * DEG) > cos((l + 6) * DEG)); if (i >= 0) { S.last = i; perch(S, S.way[i][1], S.way[i][2], 5.6); } } }
    else if (!m || h < -3) { S.last = -1; S.perch = null; }
  } if (S.st !== 'hangs') S.perch = null;
  // so far below his last platform that he would have to climb it all again
  // (off the stoop only where the way begins: anywhere else he may want to go down)
  else if (S.perch && (S.last >= 0 || l < 12 && cos(atan2(H.pos.x - S.c.x, H.pos.z - S.c.z) - 125 * DEG) > .7) && H.st === 'air' && !H.lost && !H.chute && h < S.perch.h - FAR_) G.lose(null, { free: true });
}
const perch = (S, w, h, r) => { S.perch = { w, h, r }; };
// inside the tower or its rock there is nothing: whoever gets there, by whatever way, is outside again at once
function keepOut(G, S) {
  const H = G.hero; if (!S || H.lock && !H.lost || H.seat || S.st === 'stands' && H.pos.y < S.c.y + .9) return; const x = H.pos.x - S.c.x, z = H.pos.z - S.c.z, l = hypot(x, z), h = H.pos.y - S.c.y - S.y, r = max(thick(h), thick(h + .9)); if (l >= r - .02 || h > 26.4) return; const ux = l > .01 ? x / l : 0, uz = l > .01 ? z / l : -1, k = r + .32; H.pos.x = S.c.x + ux * k; H.pos.z = S.c.z + uz * k; const v = H.vel.x * ux + H.vel.z * uz; if (v < 0) { H.vel.x -= ux * v; H.vel.z -= uz * v; } G.kept = (G.kept || 0) + 1;
}
// the camera, left alone on the way up: it looks along the wall to the next platform. Without a stick of its own a thumb that only points up gets there
export function view(G, cam, dt) {
  const S = G.lamp, H = G.hero; if (S.st !== 'hangs' || H.lock || H.dead || H.turn || H.seat || !(cam.free > .6) || H.pos.y < S.c.y + S.y + .5 || S.last >= S.way.length) return; const x0 = H.pos.x - S.c.x, z0 = H.pos.z - S.c.z; if (hypot(x0, z0) > 9.5) return;
  const n = ahead(S, H), x = S.c.x + sin(n[0] * DEG) * n[2] - H.pos.x, z = S.c.z + cos(n[0] * DEG) * n[2] - H.pos.z, round = atan2(x0, z0) - PI / 2, off = atan2(sin(atan2(x, z) - round), cos(atan2(x, z) - round)), yaw = round + (hypot(x, z) < 2.4 || abs(off) > 1.4 ? -.33 : max(-.8, min(.35, off))), up = S.c.y + S.y + n[1] - H.pos.y;
  cam.yaw += atan2(sin(yaw - cam.yaw), cos(yaw - cam.yaw)) * (1 - Math.exp(-3.4 * dt)); cam.pitch += (max(-.12, min(.3, .2 - up * .05)) - cam.pitch) * (1 - Math.exp(-1.8 * dt));
}
// where the way goes on from here: the angle and height of the next platform
export function ahead(S, H) { const n = S.way[S.last + 1]; if (n) { const q = S.pieces.find(q => q.i === S.last + 1); return [q ? q.w : n[1], q ? q.h : n[2], 5.6]; } return S.last + 1 === S.way.length ? [S.deckYaw / DEG - 360, S.deckH, 5.2] : null; }
// everything that belongs to it goes up and down with it
function place(G, S, dt) {
  const y = S.c.y + S.y + TOP, D = G.dawn?.at; for (const m of S.all) { const to = y + (m === S.deck ? S.dy : 0); m.vel.set(0, dt > 0 ? (to - m.pos.y) / dt : 0, 0); m.pos.set(S.c.x, to, S.c.z); }
  for (const q of S.pieces) { const m = q.m, to = S.c.y + S.y + q.h; m.vel.set(0, dt > 0 && m.pos.y ? (to - m.pos.y) / dt : 0, 0); m.pos.set(S.c.x, to, S.c.z); m.yaw = q.w * DEG; }
  for (const q of S.aboard) q.q.p.copy(S.c).add(q.at).y += S.y; const o = S.bolt; if (o) { o.p.y = S.c.y + S.y + S.deckH + .02; for (const p of o.pads) { p.pos.y = o.p.y + .025; p.vel.copy(S.deck.vel); } }
  if (!D) return; const lit = S.st === 'stands', put = (n, y, on = true) => { const q = D[n] ??= {}; q.y = y; q.on = on; }; put('lighthouse', S.y); D.lighthouse.own = 1; put('lamp_on', S.y, lit); put('lamp_off', S.y, !lit); put('lamp_deck', S.y + S.dy, !!S.deck);
}
// the bolt goes with the clamp; only: the clamp itself is still there
function rid(G, S, only) { const o = S.bolt, off = L => { G.ph.movers = G.ph.movers.filter(m => !L.includes(m)); }; if (o) { off([o.m, ...o.pads]); G.valves.splice(G.valves.indexOf(o), 1); S.bolt = null; } if (!only && S.deck) { off([S.deck]); S.all = S.all.filter(m => m !== S.deck); S.deck = null; S.fetch = 0; } }
// it stands: whoever begins again begins on the rock
function home(G) { const k = G.checks.find(k => k.id === 'rock2'), r = G.checks.find(k => k.id === 'rock'); if (!k || !r) return; if (G.check === k) G.check = r; k.r = 0; k.p.copy(r.p); k.yaw = r.yaw; }
// ---------------------------------------------------------------- how it looks and sounds
function make(X) {
  const KINDS = ['y', 'r', 'tug', 'awning', 'basket'], { R, snd } = X, M = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), one = new V3(1, 1, 1), p = new V3(), s = new V3(), t0 = new V3(), pip = new V3(), sarge = new V3(), N = 9; let L = null, G0 = null;
  const begin = () => {
    const ink = mat('out vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', COMMON + 'in vec3 vP;out vec4 o;void main(){o=vec4(air(vec3(.016,.018,.024),vP),0.);}'), g = new THREE.CylinderGeometry(.06, .06, 1, 6);
    L = { y: new X.Gear(R, 'balloonY', 6), r: new X.Gear(R, 'balloonR', 4), awning: new X.Gear(R, 'lampawning', 3), basket: new X.Gear(R, 'lampbasket', 4), tug: new X.Gear(R, 'lamptug', 1), row: new Bombs(R, N), plum: null, ropes: Array.from({ length: 4 }, () => { const r = new THREE.Mesh(g, ink); r.frustumCulled = false; r.visible = false; R.scene.add(r); return r; }), lines: Array.from({ length: 12 }, () => { const r = new THREE.Mesh(g, ink); r.visible = false; R.scene.add(r); return r; }), g, ink, sg: null };
    // the Sergeant without his case: a small robot with a hat
    const v = () => new V3(); L.sg = new X.FoeGfx(R, { t: 'packer', seed: 1.37, yaw: 0, pos: v(), vel: v(), mid: v(), st: 'stand', s: 9, k: { hp: 9, r: .4, h: 1 }, hp: 9, max: 9, moveV: 0, gnd: true, stag: 0, flash: 0, slow: 0, holds: true });
  };
  const HAT = new THREE.Matrix4().compose(new V3(0, .40, -.04), new THREE.Quaternion().setFromEuler(new THREE.Euler(.10, 0, .05)), new V3(1.2, 1.2, 1.2)), free = () => { if (!L) return; for (const n of KINDS) L[n].dispose(); for (const r of [...L.ropes, ...L.lines]) R.scene.remove(r); L.g.dispose(); L.ink.dispose(); L.plum?.dispose(); L.row.hide(); L.sg.B.on = false; L = null; };
  return {
    who: { plum: o => L?.plum ? L.plum.head(o).add(a.set(0, .05, 0)) : o.copy(X.G.hero.pos), sergeant: o => o.copy(sarge).setY(sarge.y + .9), pip: o => o.copy(pip) },
    leave: free, reset() { G0 = null; },
    on: {
      balloon({ b: q }) { if (q.c) snd('high', q.m.pos, .6); }, lampstep({ b: q }) { snd('strain', q.m.pos, .5); if (q.c === 'r') snd('burp', q.m.pos, .5); }, lampbounce({ p }) { snd('boing', p); }, lampride({ p }) { snd('strain', p, .6); snd('chain', p, .5); },
      lampfree() { const S = X.G.lamp; snd('taut', S.deckP.clone().setY(S.c.y + S.y + 32), 1); snd('chain', X.G.hero.pos, 1.4); X.cam.hit(.5); }, lampfetch() { snd('chain', X.G.lamp.deckP, 1); },
      lampdown({ p }) { snd('slam', p); snd('foot', p, 1.3); X.cam.hit(.9); for (let i = 0; i < 20; i++) { const w = i / 20 * PI * 2; X.fx.puff(a.set(p.x + sin(w) * 6, p.y + .3, p.z + cos(w) * 6), 3, '#d8ccb4', 1.2, 4, 1.4, .5); } X.G.later.push([.7, () => { snd('boltlock', p); snd('ding', a.copy(p).setY(p.y + 30).clone()); X.fx.ringUp(p.clone().setY(p.y + 30), 7, '#ffe6a8', .8); }]); },
    },
    tick(dt, G) {
      const S = G?.lamp; if (!S) return; if (!L) begin(); if (G0 !== G) { G0 = G; if (L.plum) L.plum.seen = 0; } const T = X.T, C = R.cam.position, fx = X.fx, scene = X.mode === 'scene', near = hypot(C.x - S.c.x, C.z - S.c.z), lit = S.st === 'stands', y = S.c.y + S.y, hide = near > 150;
      for (const n of KINDS) L[n].begin(); L.row.begin(dt);
      if (!S.shut) for (const o of S.balloons) { const v = o.m.vel, d = max(0, 1 - (G.time - (o.dent ?? -9)) * 3), k = 1 - .10 * d * cos(d * 9); L[o.c].add(M.compose(p.copy(o.m.pos), q.setFromEuler(eu.set(v.z * .02 + sin(T * .7 + o.a.x) * .025, o.a.x, -v.x * .02 + sin(T * .9 + o.a.z) * .025)), s.set(1, k, 1))); if (o.c === 'r' && o.v > .4 && random() < dt * 22) fx.puff(a.copy(o.m.pos).setY(o.m.pos.y + 3.7), 1, '#ffd9cf', .3, .8, .5, -1.2); if (o.c === 'y' && o.goal > o.k && random() < dt * 24) fx.puff(a.copy(o.m.pos).setY(o.m.pos.y + 3.5), 1, '#ffd27a', .25, .6, .35, 1.5); }
      // awnings and baskets. A basket hangs on two ropes from its arm: from above it they are as long as there is way
      if (!hide) for (const o of S.pieces) { const d = max(0, 1 - (G.time - o.dent) * 2.4), aw = o.kind === 'awning', sw = aw ? 0 : sin(T * .9 + o.i) * .006; L[aw ? 'awning' : 'basket'].add(M.compose(p.copy(o.m.pos), q.setFromEuler(eu.set(0, o.m.yaw + sw, 0)), s.set(1, aw ? 1 - .55 * d * cos(d * 10) : 1, 1))); }
      { let n = 0; for (const o of S.pieces) if (o.kind !== 'awning') for (const e of [-11, 11]) for (const r of [4.5, 6.9]) { const g = L.lines[n++]; g.visible = !hide; const w = o.m.yaw + e * DEG, top = o.kind === 'lift' ? S.c.y + S.y + o.to + 3.3 : o.m.pos.y + 3.1, y0 = o.m.pos.y + .42; g.position.set(S.c.x + sin(w) * r, (top + y0) / 2, S.c.z + cos(w) * r); g.scale.set(.6, top - y0, .6); } }
      // left alone the camera turns to where the way goes on: along the wall, with the next platform in the middle of the picture
      if (!scene) view(G, X.cam, dt);
      // the tug that holds it, and its chains
      const over = p.copy(S.deckP).setY(y + S.deckH + 15 + S.dy), go = S.st === 'loose' ? max(0, S.t - .2) : S.deck && lit && !S.fetch ? 9 : S.fetch ? max(0, 9 * (1 - S.fetch / 1.6)) : 0, tug = !!S.deck; if (tug) { over.y = (S.st === 'loose' ? S.c.y + S.from + S.deckH + 15 : over.y) + min(26, go * go * 1.1); over.x -= min(30, go * go * .9); over.y += sin(T * .8) * .15; L.tug.add(M.compose(over, q.setFromEuler(eu.set(sin(T * .6) * .03, S.deckYaw + .3, sin(T * .5) * .03)), s.setScalar(1.1))); if (!hide) X.stage.fleet.beam(b.copy(S.deckP).setY(y + 30), 4.2, a.copy(over), .7, .16); }
      const hold = tug && (S.st === 'hangs' || S.fetch > 1.6); L.ropes.forEach((r, i) => { r.visible = hold; if (!hold) return; const w = S.deckYaw, u = i & 1 ? 2 : -2, v = i & 2 ? 2 : -2; p.set(S.deckP.x + u * cos(w) + v * sin(w), y + S.deckH + S.dy + .28, S.deckP.z - u * sin(w) + v * cos(w)); t0.copy(over).sub(p); r.position.copy(p).addScaledVector(t0, .5); r.scale.set(1, t0.length(), 1); r.quaternion.setFromUnitVectors(UP, t0.normalize()); });
      // the small bombs push from below. Once it is down they hop round it
      if (!hide && !S.shut) for (let i = 0; i < N; i++) { const w = i / N * PI * 2 + .3, out = lit ? 1 : 1 - sm(S.y / 4), r = 3.5 + 4.2 * out, up = lit ? 6.2 + abs(sin(T * 6 + i * 1.9)) * .3 * (sin(T * .8 + i) > 0 ? 1 : .1) : max(6.2, y - 2.7 + sin(T * 7 + i * 2) * .05), x = S.c.x + sin(w) * r, z = S.c.z + cos(w) * r, strain = lit ? 0 : sin(T * 23 + i) * .03; if (hypot(x - 78, z - 52) > 17.6 && up < 7) continue; q.setFromEuler(eu.set(strain, w + PI, strain * .8)); L.row.bomb(M.compose(a.set(x, up + .32, z), q, s.setScalar(1.35))); if (i === 4) pip.copy(a).y += .4; if (!lit && random() < dt * 26) fx.puff(a.setY(up - .05), 1, random() < .5 ? '#ffd27a' : '#e8dcd0', .3, .6, .55, -1.6); }
      if (S.st === 'loose' && S.y < 12 && random() < dt * 14) { const w = random() * 7; fx.puff(a.set(S.c.x + sin(w) * 5, 6.4, S.c.z + cos(w) * 5), 2, '#d8ccb4', .8, 2.5, 1, .4); }
      // Mrs Plum by her balloons, the Sergeant on the rock
      const c = S.cast, here = near < 75 && !scene; if (c) { L.plum ??= new Person(X, 'singer', 'plum', new V3(...c.plum), c.plum[3] * DEG, [.62, .16, .42, .30]); L.plum.step(dt, here); const m = L.sg, f = m.f, sp = X.ui.who === 'sergeant' && X.ui.sp; m.B.on = near < 75; sarge.set(...c.sergeant); if (m.B.on) { f.pos.copy(sarge); f.mid.copy(f.pos).y += .5; f.yaw = lit ? atan2(G.hero.pos.x - sarge.x, G.hero.pos.z - sarge.z) : atan2(S.c.x - sarge.x, S.c.z - sarge.z); m.step(dt, fx, {}); m.b.body.q.multiply(q.setFromEuler(eu.set(lit ? 0 : -.35, 0, 0))); m.b.jaw?.q.setFromEuler(eu.set(sp ? .35 + .3 * sin(T * 24) : 0, 0, 0)); m.B.flush(); L.row.hat.add(M.copy(m.b.body.w).multiply(HAT)); } }
      // the lamp: two arms of light that go round
      if (lit && !S.shut || lit && scene) { p.set(S.c.x, y + 30, S.c.z); fx.lamp(p, '#ffdf9a', 16, 1.6, .06); const w = T * .55; for (const k of [0, PI]) X.stage.fleet.beam(a.set(p.x + sin(w + k) * 95, p.y - 9, p.z + cos(w + k) * 95), 9, p, .5, .34); }
      for (const n of KINDS) L[n].end(); L.row.end();
    },
  };
}
