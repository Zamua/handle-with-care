// Inside the beam: the light stands over the harbor front like a tower, and pieces of the town go round in it. Whoever spreads his arms is carried, always a little further than the last piece he has stood on. Once the light is in the shade of a turning wheel, and three rings lead past it. At the top is the biggest bolt there is, and under it, behind glass, the key.
// When it is turned back the machine lets go: everything goes home, the bolt with Hob on it comes down last, and nothing bangs
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { finish } from './engine_rules.js'; import { state } from '../dawn_rules.js';
const V3 = THREE.Vector3, { sin, cos, min, max, hypot, atan2, PI } = Math, clamp = (x, l = 0, h = 1) => min(h, max(l, x)), ease = u => u * u * (3 - 2 * u), UP = new V3(), rad = PI / 180;
export const R = 14.6, SPIN = .045, RISE = 4.4, TURNS = 4;
// [kind, degrees, how far from the middle, how high over the harbor front, w, h, d (what is solid of it), which way it looks from the middle]
export const ISLES = [['boat', 15, 8.6, 4.4, 2.4, 1.6, 5.6, 90], ['quayside', 85, 9.2, 9.8, 6.4, 1.6, 5.0, 0], ['roof', 155, 9.2, 15.6, 6.0, 5.4, 5.4, 0], ['quayside', 215, 9.4, 21.4, 6.4, 1.6, 5.0, 180], ['roof', 335, 9.4, 26.4, 6.0, 5.4, 5.4, 0], ['boat', 412, 9.2, 32.0, 2.4, 1.6, 5.6, 90], ['roof', 492, 9.4, 37.8, 6.0, 5.4, 5.4, 0], ['boat', 575, 9.2, 43.4, 2.4, 1.6, 5.6, 90], ['quayside', 655, 8.8, 49.0, 6.4, 1.6, 5.0, 0]];
// three rings past the shade, and above it the light breathes: for so long it carries, for so long it doesn't
export const RINGS = [[243, 9.6, 28.6], [273, 9.8, 29.8], [303, 9.7, 31.2]], SHADE = [231, 322], BREATH = { from: 4, on: 3.0, off: 1.3 }, TOP = { y: 55, r: 3.7, h: 3.0 }, DOWN = 15, LAND = [7.6, 3.4], LASTONE = ISLES.length - 1;
const about = (o, C, deg, r, y, w) => { const q = deg * rad + w; return o.set(C[0] + sin(q) * r, C[1] + y, C[2] + cos(q) * r); };
export class Air {
  constructor(E, C) {
    this.E = E; this.G = E.G; this.C = C; this.t = 0; this.w = 0; this.k = 0; this.best = -1; this.rel = 0; this.done = 0; this.gasp = 0; const ph = this.G.ph;
    this.L = ISLES.map(([k, deg, r, y, w, h, d, a], i) => { const m = new Mover('isle' + i, w, h, d, 3); m.on = false; ph.movers.push(m); return { i, k, deg, r, y, a: a * rad, m, in: 0, tilt: 0, sink: 0, vs: 0, p: new V3(), yaw: 0, from: about(new V3(), C, deg - 40, 62, y + 34, 0) }; });
    this.H = RINGS.map(([deg, r, y], i) => { const h = { id: 'light' + i, p: new V3(0, -90, 0), len: 5.6, low: true, deg, r, y }; this.G.hooks.push(h); return h; });
    // the bolt: what he stands on is its head
    this.head = new Mover('heart', TOP.r * 1.75, TOP.h, TOP.r * 1.75, 11); this.head.pos.set(C[0], C[1] + TOP.y, C[2]); ph.movers.push(this.head); this.rot = 0; this.top = new V3(C[0], C[1] + TOP.y, C[2]);
    this.G.bolt({ k: 'valve', id: 'heart', turns: TURNS }, C[0], C[1] + TOP.y, C[2], 0); this.o = this.G.valves.at(-1); for (const o of E.things) { o.st = 'orbit'; o.t = 0; o.from = o.p.clone(); }
  }
  // wind: how fast the light carries him here, null: not at all
  wind(p) {
    const C = this.C, x = p.x - C[0], z = p.z - C[2], l = hypot(x, z), y = p.y - C[1]; if (l > R || this.k < .5 || this.rel) return null; const n = this.best, next = this.L[min(n + 1, this.L.length - 1)], cap = n >= this.L.length - 1 ? TOP.y + 2.4 : next.y + 2.7;
    if (n === 3) { const deg = (((atan2(x, z) - this.w) / rad) % 360 + 360) % 360; if ((deg > SHADE[0] && deg < SHADE[1] || l < 4.5) && y > this.L[3].y - 5) return null; }
    return min(RISE * this.k * (1 - this.gasp), (cap - y) * 2.4) - this.gasp * 1.6;
  }
  before(dt, I) {
    const { E, G, C } = this, H = G.hero, S = state(G); this.t += dt; const t = this.t; this.k = this.rel ? max(0, 1 - this.rel / 3) : ease(clamp((t - .5) / 1.8)); this.w += SPIN * dt * (this.rel ? max(0, 1 - this.rel / 2) : 1);
    const B = BREATH; this.gasp = this.best < B.from || this.best > LASTONE ? 0 : ease(clamp(((t % (B.on + B.off)) - B.on) / .3)) * (1 - ease(clamp(((t % (B.on + B.off)) - B.on - B.off + .3) / .3)));
    if (this.rel) return this.release(dt);
    for (const q of this.L) { q.in = ease(clamp((t - .6 - q.i * .45) / 3.2)); const v = about(UP, C, q.deg, q.r, q.y, this.w); v.y += sin(t * .8 + q.i * 1.7) * .18; const on = H.gnd?.mover === q.m && H.st === 'ground'; q.vs += (((on ? -.28 : 0) - q.sink) * 34 - q.vs * 6) * dt; q.sink += q.vs * dt; v.y += q.sink; v.lerpVectors(q.from, v, q.in); this.put(q.m, v, q.deg * rad + this.w + q.a, dt); q.p.copy(v); q.yaw = q.m.yaw; q.m.on = q.in > .97; if (on && q.i > this.best) { this.best = q.i; G.emit('isle', { i: q.i, p: q.p }); if (q.i === LASTONE) this.say('in2', .4); } }
    for (const h of this.H) { about(h.p, C, h.deg, h.r, h.y, this.w); h.p.y -= (1 - this.L[3].in) * 40; h.low = this.L[3].in < .97; }
    this.head.vel.set(0, 0, 0); const o = this.o; if (H.turn?.o === o) this.best = this.L.length; this.rot = o.rot * .5;
    H.wind = this.wind(H.pos); if (H.wind > .5 && H.st === 'air' && H.jumps > 1 && H.gliding) H.jumps = 1; if (t > 2.4 && H.pos.y > C[1] + 7) this.say('in1'); if (H.st === 'air' && this.best >= 0 && this.best <= LASTONE && H.pos.y < C[1] + this.L[min(LASTONE, this.best)].y - 8) this.say('in_fall');
    for (const q of E.things) this.orbit(q, dt);
    if ((H.st === 'air' || H.st === 'ground') && !H.lock) { for (const q of this.L) if (q.m.on) this.round(q.m, H, dt); this.round(this.head, H, dt); }
    E.f.hp = max(1, E.f.max * .2 * (1 - o.k)); if (o.k >= 1) { this.wait = (this.wait || 0) + dt; if (this.wait > .55 && H.turn) { H.turn = null; H.emit('unlock', { o }); } if (this.wait > .8) { this.rel = 1e-3; o.p.y = -200; o.m.on = false; o.st = 'gone'; for (const m of o.pads) m.on = false; G.emit('enginegives', { p: this.top.clone() }); this.say('in3', 2.2); } }
  }
  // whoever is carried up from right below something slides out from under it, he does not stick to it
  round(m, H, dt) { const c = cos(m.yaw), s = sin(m.yaw), dx = H.pos.x - m.pos.x, dz = H.pos.z - m.pos.z, x = dx * c - dz * s, z = dx * s + dz * c, [w, h, d] = m.size, y = H.pos.y - m.pos.y; if (y > -.3 || y < -h - 1.9) return; const u = w + .45 - Math.abs(x), v = d + .45 - Math.abs(z); if (u <= 0 || v <= 0) return; if (y > -1.3 && u > .4 && v > .4) { H.pos.y = m.pos.y + .02; H.vel.y = max(H.vel.y, 0); return; } const k = (y > -h - .2 ? 14 : 7) * dt, a = u < v ? Math.sign(x || 1) * min(k, u) : 0, b = u < v ? 0 : Math.sign(z || 1) * min(k, v); H.pos.x += a * c + b * s; H.pos.z += -a * s + b * c; }
  orbit(o, dt) { const C = this.C, u = ease(clamp((o.t - .3 - o.i * .12) / 3)), w = o.i * 2.4 + o.t * .22, r = 11.6 + (o.i % 3) * .7; UP.set(C[0] + sin(w) * r, C[1] + 5 + o.i * 3.6 + sin(o.t * .7 + o.i), C[2] + cos(w) * r); o.p.lerpVectors(o.from, UP, u); o.spin += dt * .5 * u; }
  put(m, p, yaw, dt) { if (dt > 0 && m.on) m.vel.subVectors(p, m.pos).divideScalar(dt).clampLength(0, 20); else m.vel.set(0, 0, 0); m.pos.copy(p); m.yaw = yaw; }
  say(id, t = 0) { const G = this.G; if (G.said.has(id)) return; G.said.add(id); G.later.push([t, () => G.emit('say', { id })]); }
  // everything goes a little way up, and then home
  release(dt) {
    const { E, G, C } = this, H = G.hero, r = this.rel += dt, S = state(G); H.wind = H.st === 'air' && H.pos.y > C[1] + 2 ? -2.2 : null;
    for (const h of this.H) { h.low = true; h.p.y += dt * 2; }
    for (const q of this.L) { const w = max(0, r - .6 - q.i * .5), up = 2.2 * w * w / (w + 1.2), out = w * w * w / (w + 6) * .55, d = hypot(q.p.x - C[0], q.p.z - C[2]) || 1; q.at0 ??= q.p.clone(); const x = (q.at0.x - C[0]) / hypot(q.at0.x - C[0], q.at0.z - C[2]), z = (q.at0.z - C[2]) / hypot(q.at0.x - C[0], q.at0.z - C[2]); UP.set(q.at0.x + x * out * 4, q.at0.y + min(up, 9 + q.i), q.at0.z + z * out * 4); this.put(q.m, UP, q.yaw, dt); q.p.copy(UP); q.m.on = w < 1.5 || H.gnd?.mover === q.m; q.far = out * 4; }
    for (const o of E.things) { o.rel ??= { p: o.p.clone(), s: o.spin }; const u = ease(clamp((r - 1 - o.i * .25) / 8.5)); o.p.lerpVectors(o.rel.p, o.home, u); o.p.y += sin(u * PI) * 3 * (1 - u); o.spin = o.rel.s * (1 - u); o.yaw = o.yaw0; if (u >= 1) { o.st = 'stand'; if (!o.back) { o.back = 1; G.emit('engineback', { o }); } } }
    // the bolt comes down beside the machine, with him on it
    const u = ease(clamp((r - 1.4) / DOWN)); UP.set(C[0] + LAND[0] * ease(clamp((r - 1.4) / DOWN * 1.15)), C[1] + TOP.h * .52 + (TOP.y - TOP.h * .52) * (1 - u), C[2] + LAND[1] * u); this.put(this.head, UP, this.head.yaw, dt); this.head.on = true; this.top.copy(UP); this.rot += dt * .25 * (1 - u); if (H.lost || H.dead) return;
    if (r > 3) E.f.st = 'calm'; if (r > DOWN + 2.2) { this.done = 1; finish(E); }
  }
  clear() { const G = this.G, keep = this.done; for (const q of this.L) out(G.ph.movers, q.m); for (const h of this.H) out(G.hooks, h); out(G.valves, this.o); for (const m of [...this.o.pads, this.o.m]) out(G.ph.movers, m); if (!keep) out(G.ph.movers, this.head); if (G.hero.turn?.o === this.o) G.hero.turn = null; if (G.hero.hook && this.H.includes(G.hero.hook.h)) G.hero.hook = null; G.hero.wind = null; this.H = []; }
}
const out = (L, x) => { const i = L.indexOf(x); if (i >= 0) L.splice(i, 1); };
