// The lighthouse rock. The tower hangs high over it from one of the ship's tugs. Up to it by balloons (the yellow ones carry him, the red ones sink), round its wall on copper with the boots, past the gallery on three rings, and on the ship's clamp the last bolt: then it comes down with him on it.
// Made in bake/dawn_parts/lamp.py: { k: 'lamp', p: the rock under its middle, plates: [[id, from, to, foot, top]], rings: [[angle, height]], cradle, deck }, { k: 'lampballoon', id, c: 'y' | 'r', p, to }, { k: 'lampcast' }, { k: 'lampaboard', id, at }.
// Angles in degrees, 0 is south, 90 east; heights over the rock. G.lamp.y: how high it hangs; once its place is all right it stands and stays climbable
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { MAG } from '../../sim/tilt.js'; import { state, isRight, right } from '../dawn_rules.js'; import { Bombs } from '../../gfx/bombs.js'; import { Person } from '../cloud_look.js'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, DEG = PI / 180, UP = new V3(0, 1, 0), a = new V3(), b = new V3(), sm = k => { k = min(1, max(0, k)); return k * k * (3 - 2 * k); };
// how high it hangs, seconds until it is down, copper that lets go: seconds on, off, and how long before it ticks
export const HANG = 30, DOWN = 15, COPPER = { on: 3.8, off: 1.6, tick: .9 }, TOP = 34;
const wall = h => 4.2 - h * .068, out = h => h <= 2.15 ? 4.66 : h >= 3.4 ? wall(h) + .07 : 4.66 + (wall(3.4) + .07 - 4.66) * (h - 2.15) / 1.25;
// ---- what is solid. Shapes hang from TOP, the pos of every piece
const quad = (P, p, q, r, s) => P.push(...p, ...q, ...r, ...p, ...r, ...s), at = (w, r, h) => [sin(w * DEG) * r, h - TOP, cos(w * DEG) * r];
const lathe = (P, prof, n = 36) => { for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) { const [r, h] = prof[j], [s, k] = prof[j + 1], u = i / n * 360, v = (i + 1) / n * 360; quad(P, at(u, r, h), at(v, r, h), at(v, s, k), at(u, s, k)); } };
// a box in front of the wall: w across, from r0 to r1, foot and top
const block = (P, w, x0, x1, r0, r1, h0, h1) => { const g = new THREE.BoxGeometry(x1 - x0, h1 - h0, r1 - r0).translate((x0 + x1) / 2, (h0 + h1) / 2 - TOP, (r0 + r1) / 2).rotateY(w * DEG); P.push(...g.toNonIndexed().attributes.position.array); };
const mover = (G, id, P, tag) => { const m = new Mover(id, 18, TOP + 5, 18, tag, P); m.size = [4, TOP + 4, 4]; G.ph.movers.push(m); return m; };
function tower(G, e) {
  const P = []; lathe(P, [[0, -3.4], [3.4, -2.1], [5.4, -1], [5.4, .25], [5, .6], [4.95, .9], [4.45, .95], [4.5, 1.9], [4.35, 2], [4.06, 2], [2.35, 26.9], [3.4, 27.7], [3.68, 27.9], [3.68, 28.2], [1.95, 28.2], [1.84, 31], [2.32, 31.15], [2.1, 31.4], [1.25, 32.2], [.3, 33], [0, 33.1]]); lathe(P, [[3.5, 28.2], [3.5, 29.15], [3.4, 29.15], [3.4, 28.2]]);
  block(P, 180, -2.7, 2.7, 3.5, 7.4, -.6, .9); for (let i = 0; i < 3; i++) block(P, 180, -1.6, 1.6, 7.4 + i * .4, 7.8 + i * .4, -.6, .6 - i * .3); for (const s of [-1, 1]) block(P, 180, s * 2.4 - .25, s * 2.4 + .25, 6.85, 7.35, .9, 1.6);
  const [w, h, r0, r1, l] = e.cradle; block(P, w, -l / 2, l / 2, r0, r1, h - .14, h); return mover(G, 'lamp', P, 3);
}
function copper(G, [id, w0, w1, h0, h1]) {
  const P = [], n = max(3, Math.round((w1 - w0) / 6)), H = [...new Set([h0, h1, ...[2.15, 3.4].filter(h => h > h0 && h < h1)])].sort((p, q) => p - q), W = Array.from({ length: n + 1 }, (_, i) => w0 + (w1 - w0) * i / n);
  for (let i = 0; i < n; i++) { for (let j = 0; j + 1 < H.length; j++) quad(P, at(W[i], out(H[j]), H[j]), at(W[i + 1], out(H[j]), H[j]), at(W[i + 1], out(H[j + 1]), H[j + 1]), at(W[i], out(H[j + 1]), H[j + 1])); for (const h of [h0, h1]) quad(P, at(W[i], out(h) - .3, h), at(W[i + 1], out(h) - .3, h), at(W[i + 1], out(h), h), at(W[i], out(h), h)); }
  for (const w of [w0, w1]) for (let j = 0; j + 1 < H.length; j++) quad(P, at(w, out(H[j]) - .3, H[j]), at(w, out(H[j]), H[j]), at(w, out(H[j + 1]), H[j + 1]), at(w, out(H[j + 1]) - .3, H[j + 1]));
  return { id, m: mover(G, 'lamp_' + id, P, MAG), lets: id[0] === 'p', on: true, soon: false };
}
// ---- a basket under a balloon. yellow: goes up once he stands in it, waits for him up there a little, and comes back. red: sinks under him, and comes up again without him
const SILK = [[0, 3.7], [.9, 4], [1.9, 5.2], [2.5, 6.6], [2.6, 7.7], [2.2, 8.9], [1.2, 9.8], [0, 10.05]], FAR = 46, COME = 3.4;
class Balloon {
  constructor(G, e) {
    Object.assign(this, { id: e.id, c: e.c, a: new V3(...e.p), b: new V3(...e.to), k: 0, goal: 0, t: 0, off: 9, s: 0, v: 0, come: 0 }); for (const p of [this.a, this.b]) p.y += .3; const P = []; for (let j = 0; j + 1 < SILK.length; j++) for (let i = 0; i < 16; i++) { const [r, h] = SILK[j], [s, k] = SILK[j + 1], u = i * PI / 8, v = u + PI / 8, q = (w, r, h) => [sin(w) * r, h, cos(w) * r]; quad(P, q(u, r, h), q(v, r, h), q(v, s, k), q(u, s, k)); }
    const m = this.m = new Mover('lampb:' + e.id, 3, .3, 3, 5), o = this.o = new Mover('silk:' + e.id, 5.2, 10, 5.2, 11, P); o.silk = this; o.size = [0, 0, 0]; m.pos.copy(this.a); o.pos.copy(this.a); G.ph.movers.push(m, o);
  }
  // up first, then across, and down on to its place from a little higher
  way(k, p) { const { a: A, b: B } = this, s = sm(k), h = sm(s / .8), w = sm((s - .5) / .5); return p.set(A.x + (B.x - A.x) * w, A.y + (B.y - A.y) * h + .7 * sin(PI * sm((s - .5) / .5)), A.z + (B.z - A.z) * w); }
  step(G, dt, S) {
    const H = G.hero, m = this.m, p = m.pos, on = H.st === 'ground' && H.gnd?.mover === m, y0 = b.copy(p); this.t = on ? this.t + dt : 0; this.off = on ? 0 : this.off + dt; if (this.t && this.t <= dt) G.emit('lampstep', { b: this });
    if (this.c === 'r') { this.v += ((on && this.s < 7 ? 1.7 : on || this.s <= 0 ? 0 : -2.2) - this.v) * min(1, dt * 1.6); this.s = max(0, this.s + this.v * dt); if (this.s > 5 && on && !G.said.has('r_6')) { G.said.add('r_6'); G.emit('say', { id: 'r_6' }); } p.copy(this.a); p.y += -this.s + sin(G.time * .9 + this.a.x) * .1; }
    else {
      if (this.k === 0 && this.id === 'y1' && S.been) this.b.copy(S.short); const long = abs(this.b.y - this.a.y) + hypot(this.b.x - this.a.x, this.b.z - this.a.z) * .6;
      if (this.t > .45 && !this.goal) { this.goal = 1; G.emit('balloon', { b: this }); } else if (this.goal && !on && (this.off > 7 || H.pos.y < p.y - 5 && this.off > 1)) this.goal = 0;
      this.k = this.goal > this.k ? min(1, this.k + dt * 6 / long) : max(0, this.k - dt * 8 / long); this.way(this.k, p); p.y += sin(G.time * .8 + this.a.x) * .08;
      // the first one only comes down when the rock is safe
      if (this.id === 'y1') { const free = G.zones.rock?.fin; this.come = free ? G.time < .5 ? COME : min(COME, this.come + dt) : 0; p.y += FAR * (1 - this.come / COME) ** 2; }
    }
    m.vel.copy(p).sub(y0); if (dt > 0 && m.vel.length() < 1) m.vel.divideScalar(dt); else m.vel.set(0, 0, 0); this.o.pos.copy(p); this.o.vel.copy(m.vel); m.on = this.o.on = !S.shut;
  }
}
// ----
export default {
  id: 'lamp',
  talk: { r_5: [['pip', 'Sergeant, my nose itches!'], ['sergeant', 'Then push with your nose!']], r_6: [['plum', 'The red ones get tired quickly, dear. Keep hopping!']] },
  ent(G, e) {
    if (e.k === 'lamp') {
      const lit = isRight(G, 'rock'), [w, h, r, l] = e.deck, c = new V3(...e.p), S = G.lamp = { c, y: lit ? 0 : HANG, st: lit ? 'stands' : 'hangs', t: 0, aboard: [], balloons: [], been: false, shut: false, short: new V3(72.4, 37.3, 53.4) }; S.body = tower(G, e); S.plates = e.plates.map(p => copper(G, p)); S.all = [S.body, ...S.plates.map(q => q.m)];
      S.rings = e.rings.map(([w, h], i) => { const q = { p: new V3(c.x + sin(w * DEG) * 7.5, 0, c.z + cos(w * DEG) * 7.5), len: 5.2, id: 'lamp' + i, h, yaw: w * DEG }; G.hooks.push(q); return q; });
      S.deckH = h; S.deckP = new V3(c.x + sin(w * DEG) * r, 0, c.z + cos(w * DEG) * r); S.deckYaw = w * DEG; S.dy = 0;
      if (!lit) { const P = []; block(P, w, -l / 2, l / 2, r - l / 2, r + l / 2, h - .3, h); for (const s of [-1, 1]) block(P, w, s * 1.5 - .25, s * 1.5 + .25, 3.15, 4.1, h - 1.9, h - .3); S.deck = mover(G, 'lamp_deck', P, 3); S.all.push(S.deck); const v = S.deckP; G.bolt({ id: 'lamp', turns: 3 }, v.x, c.y + HANG + h + .02, v.z, w * DEG); S.bolt = G.valves.at(-1); }
      place(G, S, 0); return true;
    }
    if (e.k === 'lampballoon') { G.lamp.balloons.push(new Balloon(G, e)); return true; } if (e.k === 'lampcast') { G.lamp.cast = e; return true; }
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
    place(G, S, dt);
    for (const [i, q] of S.plates.filter(q => q.lets).entries()) { const t = (G.time + i * (COPPER.on + COPPER.off) / 2) % (COPPER.on + COPPER.off), on = S.st !== 'hangs' || t < COPPER.on, soon = on && S.st === 'hangs' && t > COPPER.on - COPPER.tick; if (on !== q.on) G.emit(on ? 'lamplive' : 'lampdead', { p: mid(S, q) }); if (soon && !q.soon) G.emit('lamptick', { p: mid(S, q) }); q.on = q.m.mag = on; q.soon = soon; }
    S.shut = G.done.has('one'); for (const q of S.balloons) q.step(G, dt, S);
    G.boots = !!H.tilt || l < 13 && h > -1 && h < 31;
    // nobody ends up under it
    if (S.st === 'loose' && l < 6 && h < -.5 && !H.dead && !H.seat) { const k = (6.1 - l) * min(1, dt * 8) / (l || 1); H.pos.x += (l ? x : 1) * k; H.pos.z += z * k; }
    if (S.st === 'hangs' && H.st === 'ground') { const say = id => { if (!G.said.has(id)) { G.said.add(id); G.emit('say', { id }); } }; if (h > .5 && h < 1.2 && l < 9) { if (!S.been) { S.been = true; S.beenT = G.time; } if (G.time > S.beenT + 1) say('r_5'); } if (h > 28 && l < 9) say('r_2'); } if (G.check?.id === 'rock2') S.been = true;
    if (G.zones.rock?.fin && S.st === 'hangs' && !G.said.has('r_1') && H.pos.y < 12 && l < 26 && !G.fight) { G.said.add('r_1'); G.later.push([1.4, () => G.emit('say', { id: 'r_1' })]); }
  },
  // the silk is full of air: from its top he bounces
  after(G) { const H = G.hero, q = H.st === 'ground' && H.gnd?.mover?.silk; if (!q || H.lock || H.dead) return; H.st = 'air'; H.kind = 'jump'; H.jumps = 1; H.vel.y = 11; H.tAir = 0; H.gnd = null; q.dent = G.time; G.emit('lampbounce', { p: H.pos.clone() }); },
  make,
};
// the middle of a sheet
const mid = (S, q) => { const e = S.at_ ??= {}; const [w, h] = e[q.id] ??= q.id === 'p1' ? [403, 9.3] : [445, 10.4]; return new V3(S.c.x + sin(w * DEG) * 4, S.c.y + S.y + h, S.c.z + cos(w * DEG) * 4); };
// everything that belongs to it goes up and down with it
function place(G, S, dt) {
  const y = S.c.y + S.y + TOP, D = G.dawn?.at; for (const m of S.all) { const to = y + (m === S.deck ? S.dy : 0); m.vel.set(0, dt > 0 ? (to - m.pos.y) / dt : 0, 0); m.pos.set(S.c.x, to, S.c.z); }
  for (const q of S.rings) q.p.y = S.c.y + S.y + q.h; for (const q of S.aboard) q.q.p.copy(S.c).add(q.at).y += S.y; const o = S.bolt; if (o) { o.p.y = S.c.y + S.y + S.deckH + .02; for (const p of o.pads) { p.pos.y = o.p.y + .025; p.vel.copy(S.deck.vel); } }
  if (!D) return; const lit = S.st === 'stands', put = (n, y, on = true) => { const q = D[n] ??= {}; q.y = y; q.on = on; }; put('lighthouse', S.y); D.lighthouse.own = 1; put('lamp_on', S.y, lit); put('lamp_off', S.y, !lit); put('lamp_deck', S.y + S.dy, !!S.deck); for (const q of S.plates) if (q.lets) put('lamp_' + q.id, S.y, q.on && !(q.soon && G.time * 9 % 1 < .5));
}
// the bolt goes with the clamp; only: the clamp itself is still there
function rid(G, S, only) { const o = S.bolt, off = L => { G.ph.movers = G.ph.movers.filter(m => !L.includes(m)); }; if (o) { off([o.m, ...o.pads]); G.valves.splice(G.valves.indexOf(o), 1); S.bolt = null; } if (!only && S.deck) { off([S.deck]); S.all = S.all.filter(m => m !== S.deck); S.deck = null; S.fetch = 0; } }
// it stands: whoever begins again begins on the rock
function home(G) { const k = G.checks.find(k => k.id === 'rock2'), r = G.checks.find(k => k.id === 'rock'); if (!k || !r) return; if (G.check === k) G.check = r; k.r = 0; k.p.copy(r.p); k.yaw = r.yaw; }
// ---------------------------------------------------------------- how it looks and sounds
function make(X) {
  const { R, snd } = X, M = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), one = new V3(1, 1, 1), p = new V3(), s = new V3(), t0 = new V3(), pip = new V3(), sarge = new V3(), N = 9; let L = null, G0 = null;
  const begin = () => {
    const ink = mat('out vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', COMMON + 'in vec3 vP;out vec4 o;void main(){o=vec4(air(vec3(.016,.018,.024),vP),0.);}'), g = new THREE.CylinderGeometry(.06, .06, 1, 6);
    L = { y: new X.Gear(R, 'balloonY', 6), r: new X.Gear(R, 'balloonR', 4), tug: new X.Gear(R, 'lamptug', 1), row: new Bombs(R, N), plum: null, ropes: Array.from({ length: 4 }, () => { const r = new THREE.Mesh(g, ink); r.frustumCulled = false; r.visible = false; R.scene.add(r); return r; }), g, ink, sg: null };
    // the Sergeant without his case: a small robot with a hat
    const v = () => new V3(); L.sg = new X.FoeGfx(R, { t: 'packer', seed: 1.37, yaw: 0, pos: v(), vel: v(), mid: v(), st: 'stand', s: 9, k: { hp: 9, r: .4, h: 1 }, hp: 9, max: 9, moveV: 0, gnd: true, stag: 0, flash: 0, slow: 0, holds: true });
  };
  const HAT = new THREE.Matrix4().compose(new V3(0, .40, -.04), new THREE.Quaternion().setFromEuler(new THREE.Euler(.10, 0, .05)), new V3(1.2, 1.2, 1.2)), free = () => { if (!L) return; for (const n of ['y', 'r', 'tug']) L[n].dispose(); for (const r of L.ropes) R.scene.remove(r); L.g.dispose(); L.ink.dispose(); L.plum?.dispose(); L.row.hide(); L.sg.B.on = false; L = null; };
  return {
    who: { plum: o => L?.plum ? L.plum.head(o).add(a.set(0, .05, 0)) : o.copy(X.G.hero.pos), sergeant: o => o.copy(sarge).setY(sarge.y + .9), pip: o => o.copy(pip) },
    leave: free, reset() { G0 = null; },
    on: {
      balloon({ b: q }) { if (q.c) snd('high', q.m.pos, .6); }, lampstep({ b: q }) { snd('strain', q.m.pos, .5); if (q.c === 'r') snd('burp', q.m.pos, .5); }, lampbounce({ p }) { snd('boing', p); }, lamptick({ p }) { snd('tick', p); }, lampdead({ p }) { snd('clack', p); X.fx.sparks(p, 8, '#ffc070', 4); }, lamplive({ p }) { snd('magstep', p); },
      lampfree() { const S = X.G.lamp; snd('taut', S.deckP.clone().setY(S.c.y + S.y + 32), 1); snd('chain', X.G.hero.pos, 1.4); X.cam.hit(.5); }, lampfetch() { snd('chain', X.G.lamp.deckP, 1); },
      lampdown({ p }) { snd('slam', p); snd('foot', p, 1.3); X.cam.hit(.9); for (let i = 0; i < 20; i++) { const w = i / 20 * PI * 2; X.fx.puff(a.set(p.x + sin(w) * 6, p.y + .3, p.z + cos(w) * 6), 3, '#d8ccb4', 1.2, 4, 1.4, .5); } X.G.later.push([.7, () => { snd('boltlock', p); snd('ding', a.copy(p).setY(p.y + 30).clone()); X.fx.ringUp(p.clone().setY(p.y + 30), 7, '#ffe6a8', .8); }]); },
    },
    tick(dt, G) {
      const S = G?.lamp; if (!S) return; if (!L) begin(); if (G0 !== G) { G0 = G; if (L.plum) L.plum.seen = 0; } const T = X.T, C = R.cam.position, fx = X.fx, scene = X.mode === 'scene', near = hypot(C.x - S.c.x, C.z - S.c.z), lit = S.st === 'stands', y = S.c.y + S.y, hide = near > 150;
      for (const n of ['y', 'r', 'tug']) L[n].begin(); L.row.begin(dt);
      if (!S.shut) for (const o of S.balloons) { const v = o.m.vel, d = max(0, 1 - (G.time - (o.dent ?? -9)) * 3), k = 1 - .10 * d * cos(d * 9); L[o.c].add(M.compose(p.copy(o.m.pos), q.setFromEuler(eu.set(v.z * .02 + sin(T * .7 + o.a.x) * .025, o.a.x, -v.x * .02 + sin(T * .9 + o.a.z) * .025)), s.set(1, k, 1))); if (o.c === 'r' && o.v > .4 && random() < dt * 22) fx.puff(a.copy(o.m.pos).setY(o.m.pos.y + 3.7), 1, '#ffd9cf', .3, .8, .5, -1.2); if (o.c === 'y' && o.goal > o.k && random() < dt * 24) fx.puff(a.copy(o.m.pos).setY(o.m.pos.y + 3.5), 1, '#ffd27a', .25, .6, .35, 1.5); }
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
      for (const n of ['y', 'r', 'tug']) L[n].end(); L.row.end();
    },
  };
}
