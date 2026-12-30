// What only two can do: the rules of the brothers' own moves (the scripts in duo.js start them, src/gfx/foreman.js shows the bodies).
// pass: one fetches a container and throws it to the other, who punches it on at Hob, or back once more in the last part. rope: a chain between them, and they turn it like a skipping rope; it comes along the floor once a turn
import * as THREE from 'three'; import { smash, ahead } from '../../sim/hurl.js'; import { wrap } from '../../sim/hero.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, clamp = (x, l, h) => min(h, max(l, x)), sm = (x, y, t) => { t = clamp((t - x) / (y - x), 0, 1); return t * t * (3 - 2 * t); };
export const FETCH = { take: .62, go: 1.55, end: 2.45, fly: .72 }, BAT = { lock: .42, hit: .78, end: 1.75, r: 3.0 }, ROPE = { out: .75, on: 1.15, T: [1.55, 1.42, 1.28], turns: [3, 4, 5], hand: 5.3, far: 8.6, quick: .07, up: .50, hold: .86, down: 1.04, end: 2.0, r: 2.3 };
const turn = (f, to, v, dt) => { f.yaw = wrap(f.yaw + clamp(wrap(to - f.yaw) * 5, -v, v) * dt); }, look = (p, q) => atan2(q.x - p.x, q.z - p.z);
// where his fist meets it
const fist = (f, o = new V3()) => o.set(f.pos.x + sin(f.yaw) * 4.6, f.pos.y + 3.2, f.pos.z + cos(f.yaw) * 4.6);
export function fetch(f, dt) {
  const G = f.G, u = f.s, E = FETCH; f.moveV = 0; if (u < E.go) turn(f, look(f.pos, f.bro.pos), 3, dt);
  if (!f.did) { f.did = 1; const w = f.yaw + PI - .75, s = f.src ??= new V3(), z = f.home; let l = 2; do s.set(f.pos.x + sin(w) * l, z.y - 1.2, f.pos.z + cos(w) * l); while (hypot(s.x - z.x, s.z - z.z) < 14 && (l += .4) < 40); f.box = null; }
  if (f.did === 1 && u > E.take) { f.did = 2; f.box = { p: f.src.clone(), yaw: f.yaw + PI / 2, held: f, m: null, look: G.time * 7 | 0 }; (G.hurled ??= []).push(f.box); G.emit('hurlup', { q: f.box, f }); }
  if (f.did === 2 && u > E.go) { f.did = 3; const q = f.box, D = f.duo; f.box = null; q.held = null; D.ball = { q, from: q.p.clone(), t: 0, T: E.fly, to: f.bro, up: 3.2, left: D.ph > 1 ? 2 : 1 }; G.emit('passed', { p: q.p.clone() }); }
  if (u > E.end) f.to('guard');
}
export function bat(f, dt) {
  const G = f.G, H = G.hero, u = f.s, E = BAT, b = f.duo.ball; f.moveV = 0; const last = b?.left <= 1, m = f.mark ??= new V3();
  if (u < E.hit) { const to = last ? H.pos : f.bro.pos; turn(f, u < E.lock || !last ? look(f.pos, to) : look(f.pos, m), 3.4, dt); if (last && u < E.lock) { const z = f.home; ahead(G, E.hit + .45 - u, m).setY(z.y); const x = m.x - z.x, y = m.z - z.z, l = hypot(x, y); if (l > 11) { m.x = z.x + x / l * 11; m.z = z.z + y / l * 11; } } }
  if (last && b && u < E.hit + .7) G.warn(m, E.r, u / (E.hit + .55)); if (u > E.end) f.to('guard');
}
// once a step: what flies between them
export function direct2(G, D, dt) {
  const b = D.ball; if (!b) return; const q = b.q; if (!G.hurled?.includes(q)) { D.ball = null; return; } b.t += dt; const f = b.to, k = min(1, b.t / b.T), aim = f ? fist(f, b.aim ??= new V3()) : b.at; q.p.lerpVectors(b.from, aim, k); q.p.y += b.up * 4 * k * (1 - k); q.yaw += dt * (f ? 3.5 : 9);
  if (f && b.T - b.t < BAT.hit && f.st === 'guard') { f.goal = null; f.to('bat'); f.s = BAT.hit - (b.T - b.t); }
  if (k < 1) return; if (f) { if (f.st !== 'bat') { smash(G, q, f.yaw); D.ball = null; return; } G.emit('batted', { p: q.p.clone(), f }); b.from.copy(q.p); b.t = 0; if (--b.left > 0) { b.to = f.bro; b.T = .95; b.up = 2.4; f.bro.goal = null; } else { b.to = null; b.at = f.mark.clone().setY(f.home.y + .2); b.T = clamp(b.from.distanceTo(b.at) / 24, .36, .6); b.up = .25; } return; }
  D.ball = null; const H = G.hero, p = b.at; smash(G, q, 0); G.emit('pound', { p: p.clone(), k: 1.3 }); G.smash(p, 3, { hot: true, boss: 1 }); if (D.ph) G.ring(p.clone(), 15, 9.5); if (hypot(H.pos.x - p.x, H.pos.z - p.z) < BAT.r && H.pos.y - p.y < 2.4) G.hurt(16, p.clone(), 2.6);
}
// ---- the rope. D.rope: a, b who hold it, mid and w: where its middle is and which way it runs, phi: 0 lies on the floor, PI over their heads, n: how often it has come round
export const height = (R, u, o) => { const r = ROPE.hand * max(0, sin(PI * u)) ** .6 * R.open, x = sin(R.phi) * r, l = (u - .5) * 2 * R.half; return o.set(R.mid.x + sin(R.w) * l + cos(R.w) * x, R.y + max(.12, ROPE.hand - cos(R.phi) * r), R.mid.z + cos(R.w) * l - sin(R.w) * x); };
export function rope(D, L, O) { const z = L.home; D.rope = { a: L, b: O, mid: new V3().addVectors(L.pos, O.pos).multiplyScalar(.5).setY(z.y), w: look(L.pos, O.pos), y: z.y, phi: 0, t: 0, n: 0, open: 0, half: L.pos.distanceTo(O.pos) / 2, marks: [0, 1, 2, 3, 4].map(() => new V3()), hit: -1, T: ROPE.T[D.ph], turns: ROPE.turns[D.ph] }; for (const f of [L, O]) { f.goal = null; f.to('rope'); } L.G.emit('ropeout', { p: L.pos.clone() }); }
const c = new V3();
export function turnRope(G, D, dt) {
  const R = D.rope; if (!R) return; const H = G.hero, E = ROPE, z = R.a.home; if (R.a.st !== 'rope' || R.b.st !== 'rope') { D.rope = null; G.emit('ropeoff', { p: R.mid.clone() }); for (const f of [R.a, R.b]) if (f.st === 'rope') f.to('guard'); return; }
  R.t += dt; R.open = sm(0, E.out, R.t); const s = R.t - E.on, on = s > 0 && R.n < R.turns; if (on) { R.phi += dt * 2 * PI / (R.T * (1 - E.quick * R.n)) * min(1, .35 + s * .9); const n = Math.floor(R.phi / (2 * PI) + 1e-6); if (n > R.n) { R.n = n; const p = R.mid.clone(); G.emit('ropeslap', { p, w: R.w, half: R.half }); if (n >= R.turns) { R.phi = 0; R.over = 0; } } } else if (R.n >= R.turns) { /* the last one: both rear up with it, hold it over them, and whip it down flat */
    const o0 = R.over, o = R.over += dt; R.phi = o < E.up ? PI * sm(0, E.up, o) : o < E.hold ? PI : PI + PI * clamp((o - E.hold) / (E.down - E.hold), 0, 1) ** 1.6; R.open = 1 - sm(E.down + .35, E.end, o);
    if (o < E.down) for (const [i, m] of R.marks.entries()) { const l = (i - 2) * .36 * R.half; m.set(R.mid.x + sin(R.w) * l, R.y, R.mid.z + cos(R.w) * l); G.warn(m, E.r, o / E.down); }
    if (o0 < E.down && o >= E.down) { const x = H.pos.x - R.mid.x, y = H.pos.z - R.mid.z, l = x * sin(R.w) + y * cos(R.w), d = x * cos(R.w) - y * sin(R.w); if (abs(l) < R.half && abs(d) < E.r && H.pos.y - R.y < 1.5) G.hurt(16, c.set(H.pos.x - cos(R.w) * (Math.sign(d) || 1), H.pos.y, H.pos.z + sin(R.w) * (Math.sign(d) || 1)).clone(), 2.8); G.emit('ropecrack', { p: R.mid.clone(), w: R.w, half: R.half }); for (const m of R.marks) G.smash(m, 2.2, { hot: true, boss: 1 }); }
    if (o > E.end) { D.rope = null; for (const f of [R.a, R.b]) f.to('guard'); return; } }
  /* they side-step so that it goes over the place where he is */
  if (on) { const cx = cos(R.w), cz = -sin(R.w), off = clamp((H.pos.x - R.mid.x) * cx + (H.pos.z - R.mid.z) * cz, -1, 1), v = off * (G.lead ? 3.6 : 2.9) * dt; R.mid.x += cx * v; R.mid.z += cz * v; const x = R.mid.x - z.x, y = R.mid.z - z.z, l = hypot(x, y); if (l > 6) { R.mid.x = z.x + x / l * 6; R.mid.z = z.z + y / l * 6; } }
  R.half += (min(E.far, Math.sqrt(max(9, 11.2 ** 2 - hypot(R.mid.x - z.x, R.mid.z - z.z) ** 2))) - R.half) * min(1, dt * 3);
  for (const [f, k] of [[R.a, -1], [R.b, 1]]) { const x = R.mid.x + sin(R.w) * R.half * k - f.pos.x, y = R.mid.z + cos(R.w) * R.half * k - f.pos.z, l = hypot(x, y), v = min(l, 5 * dt); if (l > .01) { f.pos.x += x / l * v; f.pos.z += y / l * v; } f.moveV = l > .02 ? 2.5 : 0; f.phi = R.phi; f.ropeK = R.open; f.turnK = on ? 1 : 0; f.whip = R.n >= R.turns ? R.over : -1; turn(f, R.w + (k > 0 ? PI : 0), 4, dt); }
  const q = (R.phi / (2 * PI)) % 1; /* it lies on the floor before him while they take hold of it: that is the first one to jump */ if (G.lead && (on || s <= 0 && R.t > .2)) G.over(R, { p: c.set(R.mid.x - cos(R.w) * 1.2, R.y, R.mid.z + sin(R.w) * 1.2).clone(), d: { x: cos(R.w), z: -sin(R.w) }, w: R.half * .8, k: on ? q : R.t / E.on, far: 3.6 }); else if (on && (q > .35 || s < .3)) for (const [i, m] of R.marks.entries()) { const l = (i - 2) * .36 * R.half; m.set(R.mid.x + sin(R.w) * l, R.y, R.mid.z + cos(R.w) * l); G.warn(m, 1.7, (q - .35) / .65); }
  if (on && R.hit !== R.n) { const x = H.pos.x - R.mid.x, y = H.pos.z - R.mid.z, l = x * sin(R.w) + y * cos(R.w), u = l / R.half / 2 + .5; if (u > .08 && u < .92) { height(R, u, c); if (hypot((H.pos.x - c.x) * cos(R.w) - (H.pos.z - c.z) * sin(R.w), H.pos.y + .65 - c.y) < .8) { R.hit = R.n; const e = cos(R.phi) > 0 ? 1 : -1; G.hurt(11, c.set(H.pos.x - cos(R.w) * e, H.pos.y, H.pos.z + sin(R.w) * e).clone(), 2.2); } } }
}
