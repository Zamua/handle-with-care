// The house that is carried up the hill. Both brothers have it on their backs, the Big Plough pulls in front. It waits wherever Hob is needed, and goes on only while he is about, so it can't be lost.
// { k: 'carry', p, up, boxes, steps, roof, plot, ramps, tree }: made in bake/dawn_parts/carry.py. { k: 'aboard7', id, at }: Lost Property on the house. What is behind him stands in G.done as 'c:<stop>'
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { state, isRight, mild } from '../dawn_rules.js'; import { haul, pull } from '../../sim/pull.js'; import { begin, solved } from './haul.js'; import { Foe, KIND } from '../../sim/foes.js'; import { HobGfx } from '../../gfx/hobgfx.js'; import people from '../dawn_people.js'; import { balls } from '../home/bulk.js'; import { Brothers, WEAR } from './brothers.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { sin, cos, min, max, abs, hypot, atan2, sign, sqrt, PI, random } = Math, a = new V3(), b = new V3(), q = new Q4(), qi = new Q4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), UP = new V3(0, 1, 0), ONE = new V3(1, 1, 1), clamp = (x, l, h) => max(l, min(h, x)), wrap = d => atan2(sin(d), cos(d));
export const SPEED = 2.2, GAP = 3.3, LEAD = 12.6, TIP = .27, NEAR = 24;      // metres a second; how far each brother is from the middle; how far ahead the engine is; how far it tips; how near he has to be
// setting it down. The square is too small for two: before the corner the ropes of an airship take the front end (SHIP), Night walks off north and waits in the wide street (NIGHT: z, which way he looks). The other one goes behind the house to its plot, steps back (BACK) while it sinks on its ropes, and walks back out of the square (REST metres more). ROOM: what each of them has free all round where he ends up (dev/dawn-carry.mjs room)
export const NIGHT = { z: -29, yaw: -.75, v: 1.9 }, BACK = 5.2, REST = 5.4, ROOM = 5, SHIP = { up: 9.5, low: 5.75, hang: 13.5, time: 1.7, r: 26, at: [2.6, -2.6] };
// ---- the way: corners with a round of its own size, a spot every quarter of a metre
const CORNERS = [[-101, 34], [-101, -8.2, 5.4], [-120.8, -8.2, 5.2], [-120.8, 13.2, 5.2], [-142.6, 13.2, 5.6], [-142.6, -15.3, 5.6], [-178, -15.3]], STRAIGHT = [[-142.6, 13.2], [-142.6, -40]];
function round(C) {
  const L = [], add = (x, z) => { const l = L.at(-1); if (!l || hypot(x - l[0], z - l[1]) > 1e-3) L.push([x, z]); }, dir = (p, o) => { const l = hypot(o[0] - p[0], o[1] - p[1]); return [(o[0] - p[0]) / l, (o[1] - p[1]) / l]; };
  C.forEach((c, i) => { if (!i || i === C.length - 1) return add(c[0], c[1]); const u = dir(C[i - 1], c), w = dir(c, C[i + 1]), r = c[2]; for (let k = 0; k <= 24; k++) { const t = k / 24, m = 1 - t; add(c[0] - u[0] * r * m * m + w[0] * r * t * t, c[1] - u[1] * r * m * m + w[1] * r * t * t); } });
  const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); return { L, S, len: S.at(-1) };
}
export const WAY = round(CORNERS);
const spot = (W, s, o) => { s = clamp(s, 0, W.len); let i = 1; while (i < W.S.length - 1 && W.S[i] < s) i++; const k = (s - W.S[i - 1]) / (W.S[i] - W.S[i - 1]), p = W.L[i - 1], r = W.L[i]; o.x = p[0] + (r[0] - p[0]) * k; o.z = p[1] + (r[1] - p[1]) * k; return o; };
// how far along the way the spot nearest to x, z is, looked for between two lengths
const along = (x, z, lo = 0, hi = WAY.len) => { let best = lo, d = 1e9; for (let s = lo; s <= hi; s += .25) { spot(WAY, s, a); const e = hypot(a.x - x, a.z - z); if (e < d) { d = e; best = s; } } return best; };
const START = along(-101, 14), TURN = along(-142.6, -10, 60), END = along(-155.6, -15.3, 80);
// where it stops: [name, length]. Each has its own condition, below
export const STOPS = [['go', START], ['tip1', along(-107, -8.2)], ['tree', along(-120.8, 1.2, 30)], ['tip2', along(-129.4, 13.2, 40)], ['last', along(-142.6, 6.4, 60)], ['hook', along(-142.6, -9.6, 60)], ['down', END]];
const C = G => state(G).carry, solid = (id, boxes, extra = []) => { const P = [...extra], r = [0, 0, 0]; for (const [x, y, z, w, h, d] of boxes) { P.push(...new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z).toNonIndexed().attributes.position.array); r[0] = max(r[0], abs(x) + w / 2); r[1] = max(r[1], abs(y), abs(y + h)); r[2] = max(r[2], abs(z) + d / 2); } return new Mover(id, r[0] * 2, r[1], r[2] * 2, 4, P); };
// who looks out of the windows can't be walked into: x, foot, z, width, height, depth
const SILLS = [[2.05, 0, 1.05, .6, 1.2, .6], [-2.05, 0, -1.05, .5, 1, .5]];
class Carry {
  constructor(G, e) {
    this.e = e; this.stops = STOPS; this.up = e.up; this.R = e.ramps; this.plot = new V3(...e.plot); this.s = START; this.v = 0; this.i = 0; this.roll = 0; this.rv = 0; this.low = 0; this.t = 0; this.pull = 0; this.felled = 0; this.out = 0; this.off = 0; this.rest = 0; this.hooks = [0, 0].map(k => ({ k, p: new V3(), at: new V3() })); this.gone = 0; this.wave = 0; this.w = 0;
    const [ex, ey, ez, ry] = e.roof, T = []; for (const s of [-1, 1]) T.push(s * ex, ey, -ez, s * ex, ey, ez, 0, ry, ez, s * ex, ey, -ez, 0, ry, ez, 0, ry, -ez);
    for (const z of [ez - .4, .4 - ez]) T.push(.55 - ex, ry - 2.3, z, ex - .55, ry - 2.3, z, 0, ry, z);      // the two gables: nobody gets in under the roof
    const top = ry - 2.3, attic = [[4.7, 0, .5], [3.1, .5, .6], [1.3, 1.1, .7]].map(([w, y, h]) => [0, top + y, 0, w, h, 2 * ez - .9]); this.m = solid('carry', [...e.boxes, ...attic, ...SILLS], T);      // full, else he pulls himself up through the ceiling
    { const m = this.m; m.q = new Q4(); m.at = p => this.at(p); m.ride = new M4(); G.ph.movers.push(m); } this.p0 = new V3(); this.q0 = new Q4(); this.dt = 1 / 60;
    const body = (w, h, d) => { const m = new Mover('carrier', w, h, d, 3); G.ph.movers.push(m); return m; }; this.men = [0, 1].map(i => ({ pos: new V3(), yaw: 0, pitch: 0, v: 0, w: i ? 0 : 1 })); this.bro = new Brothers(G.ph, this.men); this.eng = { pos: new V3(), yaw: 0, pitch: 0, v: 0, m: body(3., 4.2, 6.4), s: START + LEAD, on: true };
    const [x, y, z] = e.tree; this.tree = { turn: 0, thin: new V3(), thick: new V3(), p: new V3(x, y, z), m: solid('carrytree', [[0, -.3, 0, .9, .95, 8.8], [0, .3, 2.7, 2.2, 1.6, 2.6]]), k: 0, t: 0, x: 0, z: 0, y: 0 }; this.tree.m.pos.copy(this.tree.p); G.ph.movers.push(this.tree.m); this.load(G); this.place(0);
  }
  // how high the ground of the way is
  y(x) { for (const [xa, ya, xb, yb] of this.R) { if (x > xa) return ya; if (x > xb) return ya + (yb - ya) * (xa - x) / (xa - xb); } return this.R[1][3]; }
  // the ground under a hand or a foot of the brothers: what lies about no higher than their knees counts too
  floor(G, p, yaw, w = .4) { if (yaw !== undefined) { let m = -1e9; const y = this.y(p.x), l = max(.6, w * 1.6), hand = w > .5; for (const [k, u] of [[0, 0], [l, w], [l, -w], [-.6, w], [-.6, -w]]) { const q = { x: p.x + sin(yaw) * k + cos(yaw) * u, z: p.z + cos(yaw) * k - sin(yaw) * u }; m = max(m, this.floor(G, q) - (hand ? max(0, this.y(q.x) - y) : 0)); } return m; } const y = this.y(p.x); /* the top of the masonry beside the ramp */ if (p.x < -131.3 && p.x > -135 && p.z > 15.2 && p.z < 30) return max(y, 29.55); const h = G.ph.ray(new V3(p.x, y + 1.3, p.z), new V3(0, -1, 0), 4, true); return h && !h.back && h.n.y > .7 ? h.p.y : y; }
  // how far out a hand finds room, now and a stride ahead: nothing higher than a step there, no wall on the way
  room(G, M, q) {
    const s = sin(M.yaw), k = cos(M.yaw), at = (x, z, o) => o.set(M.pos.x + x * k + z * s, 0, M.pos.z - x * s + z * k), o = new V3(), p = new V3(), d = new V3(), u = sign(q.x);
    next: for (const e of [1, .85, .7, .55, .4]) { for (const z of [-1, .6, q.z - .9, q.z + .9, q.z + 2.4]) { at(0, z, o); at(q.x * .85 * e + u * 1.35, z, p); const y0 = this.floor(G, o), y1 = this.floor(G, p); if (y1 - y0 > .3 + abs(this.y(p.x) - this.y(o.x))) continue next; o.y = y0 + 1.5; p.y = y1 + 1.5; d.copy(p).sub(o); const l = d.length(); if (G.ph.ray(o, d.divideScalar(l), l, true)) continue next; /* a low wall */ o.y -= .9; if (G.ph.ray(o, d, l, true)) continue next; o.y += .9; /* the elbow of the jib is up under the eaves */ if (u > 0) { o.y += 5.2; if (G.ph.ray(o, d, l + 1.1, true)) continue next; } } return e; } return .4;
  }
  // a saved game, or a level that is over: it stands where it was last needed
  load(G) { this.i = 0; for (const [i, [id, s]] of STOPS.entries()) if (G.done.has('c:' + id)) { this.i = i + 1; this.s = s + (id === 'down' ? 0 : .3); } if (isRight(G, 'hill') || G.done.has('c:down')) this.over = true; if (this.over) { this.i = STOPS.length; this.s = END; this.out = this.rest = 1; this.gone = 9; } const hooked = this.over || G.done.has('c:hook'); this.off = hooked ? 1 : 0; for (const h of this.hooks) h.k = hooked || G.zones.hill3?.fin ? 1 : 0; this.tree.turn = this.i > 2 || this.over ? 1 : 0; this.tree.k = this.i > 2 || this.over ? 1 : 0; this.tree.t = this.tree.k ? 9 : 0; this.eng.s = this.engineAt(); this.roll = this.rv = this.v = 0; this.phase = 'go'; this.p0.set(0, 0, 0); }
  engineAt() { return this.s + LEAD; }
  at(p) { a.copy(p).sub(this.m.pos).applyQuaternion(qi.copy(this.m.q).invert()).applyQuaternion(this.q0).add(this.p0); return new V3().copy(p).sub(a).divideScalar(this.dt); }
  // where on the house somebody stands, or null
  inside(p) { a.copy(p).sub(this.m.pos).applyQuaternion(qi.copy(this.m.q).invert()); return abs(a.x) < 3.2 && a.z > -5.4 && a.z < 3.4 && a.y > -.6 && a.y < 6.5 ? a : null; }
  aboard(H) { return H.gnd?.mover === this.m && H.st === 'ground'; }
  man(M, s, dt) {      // a brother on the way
    const l = spot(WAY, s, M.pos), r = 1.2; M.pos.y = this.y(l.x); spot(WAY, s - r, a); spot(WAY, s + r, b); M.yaw = atan2(b.x - a.x, b.z - a.z); M.pitch = -atan2(this.y(b.x) - this.y(a.x), 2 * r) * .9;
  }
  // the one in front walks off to the north, and turns round once he is there
  north(M) { const u = this.off, z0 = spot(WAY, STOPS[5][1] + GAP, a).z, k = min(1, u / .85); M.pos.set(-142.6, 30, z0 + (NIGHT.z - z0) * k); M.pitch = 0; M.yaw = PI + wrap(NIGHT.yaw - PI) * clamp((u - .85) / .15, 0, 1); }

  place(dt) {
    const o = this.out, away = min(1, o / .45), F = this.men[0], B = this.men[1]; if (this.off > 0) this.north(F); else this.man(F, this.s + GAP, dt); const u = this.rest, sm = (x, y) => { const k = clamp((u - x) / (y - x), 0, 1); return k * k * (3 - 2 * k); }; this.man(B, this.s - GAP - BACK * away - REST * sm(.22, .8), dt); if (u) { B.yaw += PI * sm(0, .25); B.yaw += wrap(-PI / 2 - B.yaw) * sm(.75, 1); } this.p0.copy(this.m.pos); this.q0.copy(this.m.q); this.dt = dt || 1 / 60;
    const m = this.m, f = spot(WAY, this.s + GAP, new V3()), r = spot(WAY, this.s - GAP, new V3()); f.y = this.y(f.x); r.y = this.y(r.x); const yaw = atan2(f.x - r.x, f.z - r.z), pitch = -atan2(f.y - r.y, hypot(f.x - r.x, f.z - r.z)) * .9, down = 1 - (k => k * k * (3 - 2 * k))(clamp((o - .4) / .6, 0, 1)), y0 = m.pos.y;
    const step = sin(this.s * 2.6) * .05 * min(1, this.v); m.pos.set((f.x + r.x) / 2, (f.y + r.y) / 2 + abs(f.y - r.y) * .06 + .32 + (this.up - .32) * down + step, (f.z + r.z) / 2); m.q.setFromEuler(E.set(pitch, yaw, this.roll)); m.yaw = 0; if (dt > 0) { m.vel.copy(m.pos).sub(this.p0).divideScalar(dt); m.w = wrap(yaw - this.yaw) / dt; if (m.vel.lengthSq() > 900) { m.vel.set(0, 0, 0); m.w = 0; this.p0.copy(m.pos); this.q0.copy(m.q); } } this.yaw = yaw; this.pitch = pitch; if (o <= 0) for (const M of this.men) if (M !== F || !this.off) M.yaw += wrap(yaw - M.yaw) * .3;      /* in a corner they look where the house goes, or their arms would be in it */
    this.bro.place(dt, this.H); m.ride.compose(this.p0, this.q0, ONE).invert().premultiply(new M4().compose(m.pos, m.q, ONE));
    const e = this.eng, s = e.s, free = s > TURN, W = free ? this.W2 ??= round(STRAIGHT) : WAY, d = free ? s - TURN + 23.2 : s; spot(W, d, e.pos); e.pos.y = this.y(e.pos.x); spot(W, d - 2.4, a); spot(W, d + 2.4, b); e.yaw = atan2(b.x - a.x, b.z - a.z); e.pitch = -atan2(this.y(b.x) - this.y(a.x), 4.8); e.m.pos.copy(e.pos).y += 4.2; e.m.yaw = e.yaw; e.m.vel.set(sin(e.yaw), 0, cos(e.yaw)).multiplyScalar(e.v);
  }
  busy(G) { const z = G.fight; return !!z && !(z.p && hypot(z.p.x - this.m.pos.x, z.p.z - this.m.pos.z) > 45); }      // a fight he ran away from elsewhere doesn't hold it up
  pass(G, id) { G.done.add('c:' + id); this.i++; this.phase = 'go'; this.t = 0; }
  step(G, dt, I) {
    const H = this.H = G.hero, D = G.done, stop = STOPS[this.i], z = id => !G.zones[id] || G.zones[id].fin, e = this.eng; this.time = (this.time || 0) + dt; let want = 0; if (!this.over && isRight(G, 'hill')) this.load(G);
    const near = hypot(H.pos.x - this.m.pos.x, H.pos.z - this.m.pos.z) < NEAR && abs(H.pos.y - this.m.pos.y) < 14 && !H.dead;
    if (stop && !this.over) {
      const left = stop[1] - this.s; if (left > .02) want = near && !this.busy(G) ? min(SPEED, sqrt(2 * 1.1 * left) + .05) : 0; else { if (!this.here) { this.here = stop[0]; this.t = 0; G.emit('c:stop', { id: stop[0], p: this.m.pos.clone() }); } this.t += dt; this.wait(G, dt, I, stop[0], z, near); }
      if (this.here && this.here !== STOPS[this.i]?.[0]) this.here = null;
    }
    this.v += clamp(want - this.v, -2.4 * dt, 1.3 * dt); this.s = min(stop ? stop[1] : END, this.s + this.v * dt); const moving = this.v > .05; if (moving !== this.was) { this.was = moving; G.emit('c:roll', { on: moving, p: this.m.pos.clone() }); }
    // once the rope is off, the engine goes on by itself, the wrong way
    const e0 = e.s; if (D.has('c:last')) { this.eng.v += clamp((e.s < TURN + 21 && this.s > STOPS[4][1] + .4 ? 3.4 : 0) - e.v, -2 * dt, 1.2 * dt); e.s += e.v * dt; } else { e.s = this.engineAt(); e.v = this.v; } e.ds = e.s - e0;
    this.tilt(G, dt, moving); this.leave(G, dt); const [F, B] = this.men; F.v = this.off > 0 ? this.off < 1 ? NIGHT.v : 0 : this.v; B.v = this.out > 0 && this.out < .45 ? -1.6 : this.rest > .22 && this.rest < .8 ? 1.7 : this.v; this.place(dt); this.ropes(dt); this.fell(G, dt); this.shove(G); this.bro.free(H);
  }
  // what it waits for
  wait(G, dt, I, id, z, near) {
    if (id === 'go') { if (z('hill') && near && this.t > .8) { G.emit('c:go', { p: this.m.pos.clone() }); this.pass(G, id); } }
    else if (id === 'tip1' || id === 'tip2') this.tipping(G, dt, I, id);
    else if (id === 'tree') { this.pulling(G, dt, I); if (this.tree.t > 1.5) { solved(G, 'hill2', this.tree.p.clone().setY(this.tree.p.y + 2)); this.pass(G, id); } }
    else if (id === 'hook') this.hooking(G, dt, I);
    else if (id === 'last') { if (this.t > .6) { G.emit('c:free', { p: this.eng.pos.clone() }); this.pass(G, id); } }
    else if (id === 'down') { if (this.out === 0) { G.emit('c:plot', { p: this.m.pos.clone() }); this.out = 1e-3; } if (this.t > 1.6) this.out = min(1, this.out + dt / 7); if (this.out >= 1) { G.emit('c:down', { p: this.m.pos.clone() }); this.pass(G, id); } }
  }
  // the airship's two ropes, one for each end of the roof. When both hold it, the front brother can go; the house goes on once he is out of its way
  hooking(G, dt, I) {
    const H = G.hero, left = this.hooks.filter(h => h.k < 1); if (left.length) { begin(G, 'hill3'); if (this.t < .6) return; const n = left.find(h => H.pull?.id === h) || left.reduce((m, h) => !m || h.p.distanceTo(H.pos) < m.p.distanceTo(H.pos) ? h : m, null); n.k = min(1, n.k + pull(G, dt, I, { p: n.p, id: n, r: SHIP.r, k: n.k }) / SHIP.time); if (n.k >= 1) { H.pull = null; H.calm = .14; G.emit('c:hook', { p: n.p.clone() }); } return; }
    if (!this.off) { this.off = 1e-4; solved(G, 'hill3', H.pos.clone().setY(H.pos.y + 1)); G.emit('c:off', { p: this.men[0].pos.clone() }); } if (this.off > .6) this.pass(G, 'hook');
  }
  // those who have let go walk off; the airship lets go when the house stands, and goes up
  leave(G, dt) { if (this.off > 0) this.off = min(1, this.off + dt * NIGHT.v / 17); if (this.over || G.done.has('c:down')) { this.rest = min(1, this.rest + dt / 5.4); this.gone += dt; } }
  // where the ends of the ropes are: high over the house until they are pulled down on to its roof
  ropes(dt) { for (const [i, h] of this.hooks.entries()) { h.at.set(0, SHIP.low, SHIP.at[i]).applyQuaternion(this.m.q).add(this.m.pos); const u = 1 - h.k; h.p.copy(h.at); h.p.y += SHIP.up * .5 * u + min(12, this.gone * this.gone * 1.4); h.p.x += u * sin(this.time * .9 + i * 2) * .7; h.p.z += u * cos(this.time * .7 + i) * .5; } }
  // it leans over until he stands on its high side, or pulls it straight from below
  tipping(G, dt, I, id) {
    const H = G.hero, s = id === 'tip1' ? 1 : -1; if (this.phase === 'go') { this.phase = 'tip'; this.low = s; G.emit('c:tip', { id, p: this.m.pos.clone() }); }
    if (this.phase === 'tip') {
      const on = this.inside(H.pos), high = on && this.aboard(H) && a.x * s > .7; this.high = high; let k = 0, rope = 0, held = false; if (high) k = 1; else if (!on && (id === 'tip2' || this.t > 22) && H.st === 'ground' && !H.dead && !H.lock && hypot(H.pos.x - this.m.pos.x, H.pos.z - this.m.pos.z) < 13) { G.near = { k: 'part', say: 'Hold to pull', i: 'pull', p: this.m.pos, h: 2.5 }; rope = haul(G, dt, I, id, a.set(s * 3.1, 2.9, -3.3).applyQuaternion(this.m.q).add(this.m.pos), this.pull); held = !!H.pull; } 
      this.pull = clamp(this.pull + (rope ? rope * 1.15 / 2.6 : dt * (k ? 1 / 2.6 : held ? 0 : -.25)), 0, 1); if (this.pull >= 1) { this.phase = 'ok'; this.t = 0; this.pull = 0; G.emit('c:straight', { id, p: this.m.pos.clone() }); }
    } else if (this.t > 1.4) this.pass(G, id);
  }
  tilt(G, dt, moving) { const T = this.time, to = this.phase === 'tip' ? this.low * (TIP * (1 - this.pull) + .02 * sin(T * 2.3)) : sin(this.s * 1.3) * .022 * min(1, this.v); this.rv += ((to - this.roll) * 26 - this.rv * 5.5) * dt; this.roll += this.rv * dt; }
  // the tree: its thick end sits fast in the planks until the thin end has been pulled round, then all of it can be dragged off the ramp, down on to the street
  pulling(G, dt, I) {
    const T = this.tree, H = G.hero; if (T.k >= 1) return; const l = hypot(H.pos.x - T.p.x, clamp(H.pos.z - T.p.z, -99, 99) - clamp(H.pos.z - T.p.z, -4.4, 4.4)); if (l > 7.5 || H.st !== 'ground' || H.dead || H.lock || this.busy(G)) return;
    begin(G, 'hill2'); const thin = H.pull ? H.pull.id === 'thin' : H.pos.z > T.p.z + .4, p = thin ? T.thin : T.thick; G.near = { k: 'part', say: 'Hold to pull', i: 'pull', p };
    if (thin) { const s = haul(G, dt, I, 'thin', p, T.turn, { stuck: T.turn >= 1 }); T.turn = min(1, T.turn + s / 1.3); if (T.turn >= 1 && s) { H.pull = null; H.calm = .14; G.emit('c:turn', { p: p.clone() }); } }
    else { const s = haul(G, dt, I, 'thick', p, T.k, { stuck: T.turn < 1 }); T.k = min(1, T.k + s / 1.5); T.shake = H.pull?.held && T.turn < 1 ? H.pull.s : 0; if (T.shake && !T.told) { T.told = true; G.emit('c:stuck', { p: p.clone() }); } if (T.k >= 1) G.emit('c:tree', { p: T.p.clone() }); }
  }
  fell(G, dt) {
    const T = this.tree; if (T.k >= 1) T.t += dt; if (!G.hero.pull) T.shake = 0; const k = T.k * .06, u = clamp(T.t / 1.3, 0, 1), w = u * u, n = T.turn * T.turn * (3 - 2 * T.turn); T.x = k * 5 + n * .5 + 6.6 * w; T.z = k * 4 + 11.4 * w; T.y = -(this.y(T.p.x) - this.y(T.p.x + T.x)); T.roll = -w * 5.4 + (T.shake || 0) * .05 * sin((this.time || 0) * 30); T.yaw = .24 * n * (1 - w) - .5 * w;
    T.m.on = T.t < .05 || T.t > 1.3; if (T.m.on) { T.m.pos.set(T.p.x + T.x, T.p.y + T.y, T.p.z + T.z); T.m.yaw = T.yaw; } if (this.over && T.t < 9) T.t = 9; for (const [e, z] of [[T.thin, 3.4], [T.thick, -3.6]]) e.set(T.p.x + T.x + sin(T.yaw) * z, T.p.y + T.y + .3, T.p.z + T.z + cos(T.yaw) * z);
  }
  // nobody is caught under it when it goes down, nor between the brothers' feet
  shove(G) { if (this.out < .4 || this.out >= 1 && this.shoved) return; const H = G.hero; a.copy(H.pos).sub(this.m.pos).applyQuaternion(qi.copy(this.m.q).invert()); if (this.out >= 1) this.shoved = true; if (abs(a.x) < 3.6 && abs(a.z) < 5.7 && a.y < -.5) { const s = sign(a.x) || 1; a.x = s * 3.7; a.applyQuaternion(this.m.q).add(this.m.pos); H.pos.x = a.x; H.pos.z = a.z; } }
}
// the people of the street make room
const free = p => !(p[1] > 16.5 && (p[0] > -107 && p[0] < -95 && p[2] > -20 && p[2] < 26 && p[1] < 18 || p[0] > -127 && p[0] < -115 && p[2] > -16 && p[2] < 20 && p[1] < 25 || p[0] > -150 && p[0] < -135.6 && p[2] > -32 && p[2] < 20 || p[0] < -149 && p[2] > -21.5 && p[2] < -9)); people.stay = people.stay.filter(e => !e.p || free(e.p));
export default {
  id: 'carry', lend: ['snow_models.bin', 'home_models.bin'],
  ent(G, e) { if (e.k === 'carry') { state(G).carry = new Carry(G, e); return true; } if (e.k === 'aboard7') { G.lostAll = (G.lostAll || 0) + 1; if (!G.found.has(e.id)) { const o = { id: e.id, p: new V3() }; G.lost.push(o); (state(G).aboard7 ??= []).push({ o, at: new V3(...e.at).setZ(e.id === 'z_hill2' ? -2.2 : e.at[2]) }); } return true; } return false; },
  before(G, dt, I) {
    const c = C(G); if (!c) return; const v = G.valves.find(v => v.id === 'lamps_hill'); if (v && v.k < 1) { if (!c.over && !G.done.has('c:down')) v.st = 'under'; else if (v.st === 'under') { v.st = 'wait'; v.t = 0; } } if (c.save !== G.done) { c.save = G.done; c.load(G); }
    c.step(G, dt, I); for (const { o, at } of state(G).aboard7 || []) o.p.copy(at).applyQuaternion(c.m.q).add(c.m.pos);
  },
  make: X => X.R && draw(X),
};
// ---- how it looks: both brothers and the engine, whoever looks out of the windows, the ropes, Mr Finch on his ladder
const BEHIND = [['pelvis', -.7, -.5, -2.2, .9], ['pelvis', .7, -.5, -2.2, .9], ['hull', 0, -.9, -2.9, 1.7]], ENGINE = [[2.2, 2.3, 1.7], [4.2, 2.6, 1], [2.2, 0, 1.7], [2.6, -2.3, 2]];       // the engine as balls: how high, how far to the front, how big
const LADDER = [-160.6, 32.78, -9.2], WINDOWS = [['elder', 2.05, 1.05, PI / 2], ['child', -2.05, -1.05, -PI / 2]], DUST = '#cfc4b0';
function draw(X) {
  const { R, snd, v } = X, A = new M4(), B = new M4(), N = new M4(), one = v(1, 1, 1), c0 = v(), S = { L: null, G: null };
  const once = (id, t = 0) => { const G = X.G; if (G.said.has(id)) return; G.said.add(id); G.later.push([t, () => X.say(id)]); }, talk = w => X.ui.sp && X.ui.who === w ? .12 + .5 * abs(sin(X.T * 8.5)) * (.6 + .4 * sin(X.T * 3.1)) : 0, dust = (p, n, r, s = 1) => { for (let i = 0; i < n; i++) { const w = i / n * PI * 2; X.fx.puff(a.set(p.x + sin(w) * r, p.y + .2, p.z + cos(w) * r), 1, DUST, s, 4, .9); } };
  const find = () => { const L = { carry: [], carrysteps: [], carrytree: [] }; for (const m of X.world().chunks) { const n = (m.userData.own || '').replace('own:', ''); if (L[n]) { m.updateMatrix(); L[n].push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); } } return L; };
  const put = (L, M, on = true) => { for (const o of L) { o.m.visible = on; o.m.matrix.multiplyMatrices(M, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(M); } };
  const person = (model, who, p, yaw) => { const g = new HobGfx(R, model), B = g.B, coarse = B.far; g.me = who; B.far = raw => raw ? coarse.call(B, raw) : min(1, coarse.call(B)); /* never the coarse shapes, whose colors run together */ return { g, h: { pos: p.clone(), vel: v(), yaw, st: 'ground', kind: 'fall', jumps: 0, tAir: 0, landV: 0, inv: 0, turnV: 0 } }; };
  const load = (G, c) => {
    S.G = G; S.L = find(); S.at0 = new M4().compose(v(...c.e.p).setY(c.e.p[1] + c.up), new Q4().setFromAxisAngle(UP, PI), one).invert();
    S.men = c.men.map((M, i) => { const f = new Foe(G, 'foreman', M.pos.x, M.pos.y, M.pos.z, M.yaw, null); f.phase = 0; f.goal = null; f.to('enter'); const g = new X.FoeGfx(R, f); g.in = 1; g.B.mat.defines.GIVE = 1; g.ground = (p, hand) => c.floor(G, p, M.yaw, hand ? .85 : .4); f.tuck = .2; f.free = i ? -1 : 1; g.room = q => c.room(G, M, q); return { f, g, i }; }); S.wear = { step: new X.Gear(R, 'tailstep', 1, 'GIVE'), tools: new X.Gear(R, 'toolchest', 1, 'GIVE') };
    const f = S.f = { t: 'plough', k: KIND.plough, seed: 3.1, drop: false, yaw: 0, vel: v(), pos: v(), mid: v(), st: 'enter', s: 0, moveV: 0, flash: 0, stag: 0, slow: 0, hp: 1, max: 1, gnd: true, run: 0, v: 0, du: 0, awake: true, home: v() }; S.eng = new X.FoeGfx(R, f); S.eng.in = 1;
    S.in = WINDOWS.map(([n, x, z, yaw]) => ({ ...person(n, n, v(), yaw), at: v(x, 0, z), yaw })); S.finch = person(X.models.finchman ? 'finchman' : 'local', 'finch', v(...LADDER), PI); S.shown = null;
  };
  const drop = () => { if (X.cam.bulk && X.cam.bulk === S.bulk) X.cam.bulk = null; if (!S.L) return; S.ship?.dispose(); S.ship = null; for (const m of S.men) m.g.dispose(); for (const k in S.wear) S.wear[k].dispose(); S.eng.dispose(); for (const o of [...S.in, S.finch]) { o.g.B.dispose(); for (const k in o.g.props) o.g.props[k].dispose(); } S.L = null; };
  // the big one works at night and is dark. What the little one carried has gone home
  const dress = o => { const b = o.g.boss; if (!b || o.dressed === b) return; o.dressed = b; b.own = false; b.damage = () => { }; if (!o.i) o.g.B.u.uTint.value.set(.03, .15, .30, .66); for (const n of ['houseA', 'houseB', 'houseC']) o.g.b[n]?.s.setScalar(0); };
  const cable = (p, o, w = .06, sag = .03) => { const L = [], l = p.distanceTo(o); for (let i = 0; i <= 10; i++) { const u = i / 10, q = p.clone().lerp(o, u); q.y -= sin(u * PI) * l * sag; L.push(q); } X.fx.ink.strip(L, w, [.10, .075, .045], 1, R.cam.position); };
  // what can be pulled shines
  const shine = (p, dt) => { X.fx.lamp(p, '#5fd8ff', 5, .9 + .4 * sin(X.T * 4), .05); if ((S.ring = (S.ring || 0) - dt) < 0) { S.ring = 1.3; X.fx.ringUp(p.clone(), 1.6, '#5fd8ff', .8); } };
  // the step on his belt and the chest on his back
  const wear = B => { for (const k of ['step', 'tools']) { const [b, x, y, z] = WEAR[k], g = S.wear[k]; g.begin(); g.add(N.makeTranslation(x, y, z).premultiply(B.b[b].w)); g.end(); } };
  const stand = (o, dt, root) => { const g = o.g; o.h.ph = X.G.ph; g.on = true; g.line(X.ui.who, X.ui.sp); g.step(dt, o.h, 0); if (root) { g.B.root.compose(o.h.pos, root, one); g.B.flush(); } };
  return {
    leave: drop, reset() { S.shown = null; },
    on: {
      'c:go'() { once('h_go'); snd('trainhorn', S.f?.pos); }, 'c:roll'({ on, p }) { snd(on ? 'metal' : 'squeak', p, .7); if (!on) snd('crumple', p, .5); },
      'c:tip'({ id, p }) { snd('squeak', p, 1.2); snd('crumple', p); X.cam.hit(.3); once(id === 'tip1' ? 'h_3' : 'h_tip2', .2); }, 'c:straight'({ id, p }) { snd('slam', p); X.cam.hit(.35); dust(p.clone().setY(p.y - 1), 8, 3.4, .7); if (id === 'tip1') once('h_ok', .8); },
      'c:tree'({ p }) { snd('crack', p); snd('whoosh', p); X.G.later.push([1.2, () => { const q = v(p.x + 6.9, 23.6, p.z + 9); snd('slam', q); X.cam.hit(.4); dust(q, 14, 3, 1.1); }]); }, 'c:turn'({ p }) { snd('crack', p, .7); snd('clack', p); X.cam.hit(.15); dust(p, 6, 1.2, .5); }, 'c:stuck'({ p }) { snd('strain', p, .7); once('h_thin', .3); }, haul({ id }) { if (id === 'hill3') once('h_hook', .3); }, 'c:hook'({ p }) { snd('clack', p); snd('ding', p, .6); X.cam.hit(.12); }, 'c:off'({ p }) { snd('crumple', p, .6); }, 'c:free'({ p }) { snd('clack', p); snd('trainhorn', p); once('h_4', .8); }, 'c:plot'() { once('h_plot'); }, 'c:down'({ p }) { snd('slam', p); snd('boom', p, .5); X.cam.hit(.6); dust(p, 18, 4.6, 1.3); once('h_bolt', 1.2); },
    },
    tick(dt, G) {
      const c = G && C(G); if (!c) return; if (!S.L || S.G !== G) { drop(); load(G, c); }
      A.compose(c.m.pos, c.m.q, one).multiply(S.at0); put(S.L.carry, A); put(S.L.carrysteps, A, false);
      const T = c.tree; A.makeTranslation(T.p.x + T.x, T.p.y + T.y, T.p.z + T.z).multiply(B.makeRotationFromEuler(E.set(0, T.yaw || 0, T.roll || 0))).multiply(N.makeTranslation(-T.p.x, -T.p.y, -T.p.z)); put(S.L.carrytree, A);
      const far = R.cam.position.distanceTo(c.m.pos) > 170, scene = X.mode === 'scene';
      for (const o of S.men) { const M = c.men[o.i], f = o.f; o.g.B.on = !far; if (far) { if (o.i) for (const k in S.wear) { S.wear[k].begin(); S.wear[k].end(); } continue; } f.pos.copy(M.pos); f.mid.copy(M.pos).y += 3; f.yaw = M.yaw; f.moveV = abs(M.v); f.vel.set(sin(M.yaw), 0, cos(M.yaw)).multiplyScalar(M.v); f.s += dt; f.talk = talk(o.i ? 'foreman' : 'night'); o.g.tilt = [M.pitch, c.roll * .45, 0]; o.g.step(dt, X.fx, mild(G)); dress(o); c.bro.pose(o.i, o.g.B); if (o.i) wear(o.g.B); }
      { const e = c.eng, f = S.f; S.eng.B.on = !far; if (!far) { f.st = e.v > 3 ? 'charge' : 'enter'; f.off = 1; f.s += dt; f.run = f.v = e.v; f.du = e.ds || 0; f.yaw = e.yaw; f.pos.copy(e.pos); f.mid.copy(e.pos).y += 2.4; f.vel.set(sin(e.yaw) * e.v, 0, cos(e.yaw) * e.v); f.talk = talk('plough'); S.eng.step(dt, X.fx, mild(G)); if (e.pitch) { S.eng.B.root.multiply(N.makeRotationX(e.pitch)); S.eng.B.flush(); } } }
      // whoever walks beside them or between their legs: the camera stays on his side of the brothers and the engine
      { const C = X.cam, H = G.hero.pos, by = p => hypot(H.x - p.x, H.z - p.z) < 15 && H.y < p.y + 2.5, L = []; if (!far && X.mode === 'play') { /* not while he runs through under them: there the bodies give way (GIVE) and the camera comes along behind him */ const under = S.men.some(({ f }) => { const x = H.x - f.pos.x, z = H.z - f.pos.z, s = sin(f.yaw), k = cos(f.yaw); return abs(x * k - z * s) < 2 && abs(x * s + z * k) < 4.5; }); if (!under) for (const o of S.men) if (by(o.f.pos)) { balls(o.g, L); /* what hangs behind him */ if (o.i) for (const [b, x, y, z, r] of BEHIND) { o.g.B.at(b, c0, a.set(x, y, z)); L.push([c0.x, c0.y, c0.z, r]); } } for (const l of L) l.push(2.2); /* and what is nearer than that gives way */ const e = c.eng, ex = H.x - e.pos.x, ez = H.z - e.pos.z, es = sin(e.yaw), ek = cos(e.yaw), up = H.y > e.pos.y + 1.2 && abs(ex * ek - ez * es) < 1.9 && abs(ex * es + ez * ek) < 3.8; if (hypot(ex, ez) < 15 && !up) for (const [y, z, r] of ENGINE) { a.set(0, y, z).applyEuler(E.set(e.pitch, e.yaw, 0)).add(e.pos); L.push([a.x, a.y, a.z, r]); } } if (L.length) C.bulk = S.bulk = L; else if (C.bulk && C.bulk === S.bulk) C.bulk = null; }
      if (!far) for (const x of [-1.5, 1.5]) if (!G.done.has('c:last')) cable(v(x, -.6, 5.).applyQuaternion(c.m.q).add(c.m.pos), v(x * .3, 1.5, -3.5).applyEuler(E.set(c.eng.pitch, c.eng.yaw, 0)).add(c.eng.pos), .06, .02);
      // the airship that takes the front end: it comes in from the west once the engine is off, and goes when the house stands
      S.ship ??= new X.Gear(R, 'tug', 1); S.ship.begin(); if (!far && G.done.has('c:last') && c.gone < 5) { const u = clamp((c.s - STOPS[4][1]) / (STOPS[5][1] - STOPS[4][1]), 0, 1), k = 1 - u * u * (3 - 2 * u), up = min(60, c.gone * c.gone * 2.2), at = v(c.m.pos.x - 46 * k, c.m.pos.y + SHIP.hang + 7 * k + up + .2 * sin(X.T * .7), c.m.pos.z + 8 * k); S.ship.add(A.compose(at, q.setFromAxisAngle(UP, .3), one)); if (k < .02) for (const [i, h] of c.hooks.entries()) { cable(at.clone().add(v(i ? -2 : 2, 0, 0)), h.p, .08, .01); if (c.here === 'hook' && h.k < 1 && G.hero.pull?.id !== h) shine(h.p, dt); } } S.ship.end();
      if (c.here === 'tree' && c.tree.k < 1 && !G.hero.pull) shine(c.tree.turn < 1 && !c.tree.told ? G.hero.pos.z > c.tree.p.z + .4 ? c.tree.thin : c.tree.thick : c.tree.turn < 1 ? c.tree.thin : c.tree.thick, dt);
      const near = R.cam.position.distanceTo(c.m.pos) < 60; for (const o of S.in) { o.g.on = o.g.B.on = near; if (!near) continue; o.h.pos.copy(o.at).applyQuaternion(c.m.q).add(c.m.pos); o.h.yaw = c.yaw + o.yaw; stand(o, dt, q.copy(c.m.q).multiply(qi.setFromAxisAngle(UP, o.yaw))); }
      const fi = S.finch, H = G.hero, d = R.cam.position.distanceTo(fi.h.pos) < 80; fi.g.on = fi.g.B.on = d; if (d) { fi.h.yaw += clamp(wrap(atan2(c.m.pos.x - fi.h.pos.x, c.m.pos.z - fi.h.pos.z) - fi.h.yaw), -2 * dt, 2 * dt); if (c.s > TURN && c.v > .3 && (S.wave = (S.wave || 0) - dt) < 0) { S.wave = 2.6; fi.g.play(random() < .5 ? 'cheer' : 'nod', 1.4); } stand(fi, dt); }
      // words on the way
      if (!scene && G.hero.pos.distanceTo(c.m.pos) < 40) { if (c.s > START + 11 && c.i < 2) once('h_2'); if (c.here === 'tree' && T.k < .2) once('h_block', .6); if (c.s > TURN + 5 && !c.over) once('h_1'); }
      if (c.phase === 'tip' && random() < dt * 2.2) { snd('squeak', c.m.pos, .5); }
    },
  };
}
