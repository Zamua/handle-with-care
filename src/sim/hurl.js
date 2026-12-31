// What the Foreman does since he throws whole containers and jumps: only the rules (src/gfx/foreman.js shows them).
// heave: his grab goes over the edge behind him, comes back with a container and slams it down on the mark. It stays there, something to climb or to keep between them, until he runs through it. G.hurled holds them.
// pounce: he squats, jumps, and comes down on the mark, a ring runs out from there. dive: he jumps over the edge, knocks about down there, and comes back from another side
import * as THREE from 'three'; import { Mover } from './phys.js'; import { wrap } from './hero.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, clamp = (x, l, h) => min(h, max(l, x));
export const HEAVE = { take: .62, lock: 1.15, hit: 1.80, end: 2.85, r: 3.1, most: 2 }, POUNCE = { squat: .62, again: .42, air: .95, back: 1.15, rest: .75, lock: .30, r: 3.4, up: 6.5 }, DIVE = { squat: .55, air: .80, away: 1.45, out: 22, deep: -13, rim: 18.6, peek: -3.4 };
const HIGH = { ...POUNCE, air: 1.25, up: 12, r: 4.2, lock: .45 };
const SIZE = [2.7, 2.6, 5.4];
// he goes through them, or a new one comes down on an old one
export function smash(G, q, yaw = 0, k = 1) { const L = G.hurled, i = L ? L.indexOf(q) : -1; if (i < 0) return; L.splice(i, 1); if (q.m) G.ph.movers.splice(G.ph.movers.indexOf(q.m), 1); if (k) G.emit('hurlgone', { q, yaw, k }); }
// shots and the wrench beat it to pieces
export function dent(G, q, n, d) { q.hp = (q.hp ?? 75) - n; q.hit = 1; if (q.hp <= 0) q.burst ? q.burst() : smash(G, q, atan2(d.x, d.z)); }
export function sweep(G, p, r, yaw) { for (const q of [...G.hurled || []]) if (q.m && hypot(q.p.x - p.x, q.p.z - p.z) < r) smash(G, q, yaw); }
export function clear(G, k = 0) { for (const q of [...G.hurled || []]) smash(G, q, 0, k); }
// a move that something else broke off leaves nothing in the air
export const thump = (G, p, k) => G.emit('pound', { p, k });
export function tidy(f) { if (f.trunk && !/perch|timber|mow/.test(f.st)) { const T = f.trunk; f.trunk = null; f.G.emit('trunkgone', { T }); } if (f.log_ && f.st !== 'bowl') { const L = f.G.logs, i = L.indexOf(f.log_); if (i >= 0) L.splice(i, 1); f.log_ = null; } if (f.box?.held && f.st !== 'heave' && f.st !== 'fetch') { smash(f.G, f.box, f.yaw); f.box = null; } if (f.st !== 'pounce' && f.st !== 'dive' && f.st !== 'perch' && (f.up || f.from)) { f.up = false; f.from = null; f.high = 0; f.pos.y = f.home.y; } }
// where Hob will be in t seconds if he just runs on. Whoever only runs in one direction runs into it; whoever stops, turns or rolls out of it late is safe. Only where the place says so (lead)
export const ahead = (G, t, o = new V3()) => { const H = G.hero, v = hypot(H.vel.x, H.vel.z), k = G.lead ? t * G.lead * min(1, 7 / (v || 1)) : 0; return o.set(H.pos.x + H.vel.x * k, H.pos.y, H.pos.z + H.vel.z * k); };
const aim = new V3();
// the mark goes with him, but not out of the arena, and not under the boss's own chin. t: seconds until it comes down
function follow(f, H, near, far, body, t = 0) { const m = f.mark ??= new V3(), z = f.home; if (f.G.lead) { ahead(f.G, t, aim); if (body) far += f.duo ? 1.4 : 2.7; } else aim.copy(H.pos); let x = aim.x - f.pos.x, y = aim.z - f.pos.z, l = hypot(x, y) || 1; const q = clamp(l, near, 15); m.set(f.pos.x + x / l * q, z.y, f.pos.z + y / l * q); x = m.x - z.x; y = m.z - z.z; l = hypot(x, y); if (l > far) { m.x = z.x + x / l * far; m.z = z.z + y / l * far; }
  /* not onto his brother, and not into a wall */
  if (body) { const b = f.bro; if (b) { const o = b.up && b.mark || b.pos; x = m.x - o.x; y = m.z - o.z; l = hypot(x, y); if (l < 5.5) { if (l < .1) { x = H.pos.x - o.x; y = H.pos.z - o.z; l = hypot(x, y) || 1; } m.x = o.x + x / l * 5.5; m.z = o.z + y / l * 5.5; if (hypot(m.x - z.x, m.z - z.z) > 11) { x = z.x - o.x; y = z.z - o.z; l = hypot(x, y) || 1; m.x = o.x + x / l * 5.5; m.z = o.z + y / l * 5.5; } } } for (let i = 0; i < 16 && f.inWall(m.x, m.z) > .02; i++) { x = z.x - m.x; y = z.z - m.z; l = hypot(x, y) || 1; if (l < .6) break; m.x += x / l * .6; m.z += y / l * .6; } }
  return m; }
export function heave(f, dt, face, next, ph) {
  const G = f.G, H = G.hero, E = HEAVE, z = f.home, u = f.s; if (u <= dt * 1.5 || !f.src) { const w = f.yaw + PI - .75, s = f.src ??= new V3(); let l = 2; do s.set(f.pos.x + sin(w) * l, z.y - 1.2, f.pos.z + cos(w) * l); while (hypot(s.x - z.x, s.z - z.z) < (G.arena?.[2] || G.arena || 16) + 1.5 && (l += .4) < 40); f.did = 0; f.box = null; }
  const m = u < E.lock ? f.front(follow(f, H, 5.2, G.lead ? 13.5 : 12, 0, E.hit - u)) : f.mark; if (u < E.lock) face(3); else face(5, atan2(m.x - f.pos.x, m.z - f.pos.z)); if (u > .35 && u < E.hit) G.warn(m, E.r, (u - .35) / (E.hit - .35));
  if (!f.box && u > E.take && u < E.hit) { const L = G.hurled ??= []; while (L.length >= E.most) smash(G, L[0]); f.box = { p: f.src.clone(), yaw: f.yaw + PI / 2, held: f, m: null, look: G.time * 7 | 0 }; L.push(f.box); G.emit('hurlup', { q: f.box, f }); }
  if (!f.did && u > E.hit) { f.did = 1; const q = f.box; sweep(G, m, 3.2, f.yaw); q.held = null; q.p.copy(m); q.yaw = f.yaw; const o = hypot(H.pos.x - m.x, H.pos.z - m.z); if (o < E.r && H.pos.y - z.y < 2.6 && f.clearTo(H.pos)) G.hurt(f.k.dmg * 1.3, m, 2.4); G.smash(m, 3, { hot: true, boss: 1 }); const b = q.m = new Mover('hurl', ...SIZE, 3); b.pos.set(m.x, z.y + SIZE[1], m.z); b.yaw = q.yaw; b.hurl = q; G.ph.movers.push(b); if (o < 3.2 && H.pos.y < z.y + 2.6) G.beside(q); G.emit('hurldown', { q }); }
  if (u > E.end) { if (++f.n < (ph > 1 ? 2 : 1)) f.s = 0; else next(); }
}
// one jump along an arc
const arc = (f, a, b, k, up) => { f.pos.lerpVectors(a, b, k); f.pos.y += 4 * up * k * (1 - k); };
function land(f, H, ph) { const G = f.G, m = f.mark; f.pos.set(m.x, f.home.y, m.z); G.emit('pound', { p: m.clone(), k: 1.5 }); sweep(G, m, 4, f.yaw); G.smash(m, 3.4, { hot: true, boss: 1 }); if (hypot(H.pos.x - m.x, H.pos.z - m.z) < POUNCE.r && H.pos.y - f.home.y < 2.2) G.hurt(f.k.dmg * 1.3, m.clone(), 2.6); G.ring(m.clone(), 17, 10 + ph); }
export function pounce(f, dt, face, next, ph, times = 1 + (ph > 1 ? 1 : 0)) {
  /* high: his brother throws him */ const G = f.G, H = G.hero, S = f.n ? POUNCE.again : POUNCE.squat, u = f.s, P = f.high ? HIGH : POUNCE; f.moveV = 0; if (u < S + P.lock) { const m = follow(f, H, 0, 9.6, 1, S + P.air - u); if (u < S) face(4.5); if (u >= S && !f.from) f.from = f.pos.clone(); f.mark = m; } else if (!f.from) f.from = f.pos.clone();
  if (u > S * .4 && u < S + P.air) G.warn(f.mark, P.r, (u - S * .4) / (P.air + S * .6), 1); if (u >= S && f.did === 0) { f.did = 1; f.sq = S; G.emit('bound', { f }); }
  if (u >= S && u < S + P.air) arc(f, f.from, f.mark, (u - S) / P.air, P.up); else if (u >= S + P.air && f.did === 1) { f.did = 2; land(f, H, ph); } f.up = u >= S && u < S + P.air; f.pc = u < S ? u / S * P.squat : P.squat + (u < S + P.air ? (u - S) * POUNCE.air / P.air : POUNCE.air + u - S - P.air);
  if (u > S + P.air + P.rest) { f.from = null; f.up = false; f.high = 0; if (++f.n < times) { f.s = 0; f.did = 0; } else next(); }
}
export function dive(f, dt, face, next, ph) {
  const G = f.G, H = G.hero, D = DIVE, P = POUNCE, z = f.home, u = f.s, t1 = D.squat + D.air, t2 = t1 + D.away, t3 = t2 + P.back; f.moveV = 0;
  if (u < D.squat) { const w = atan2(f.pos.x - z.x, f.pos.z - z.z); face(4.5, w); f.pc = u / D.squat * P.squat; return; } if (f.did === 0) { f.did = 1; f.from = f.pos.clone(); f.to3 = new V3(z.x + sin(f.yaw) * D.out, z.y + D.deep, z.z + cos(f.yaw) * D.out); G.emit('bound', { f }); }
  f.up = u < t3; if (u < t1) { arc(f, f.from, f.to3, (u - D.squat) / D.air, 7); f.pc = P.squat + (u - D.squat) / D.air * P.air * .8; return; }
  /* he hurries round, hanging from the edge outside, hand over hand: his face looks over it all the way, then he drops out of sight and comes */
  if (u < t2) { if (f.did === 1) { f.did = 2; f.w0 = atan2(f.pos.x - z.x, f.pos.z - z.z); const w = wrap(atan2(H.pos.x - z.x, H.pos.z - z.z) + PI + f.side * .5 - f.w0), s = abs(w) < .9 ? (w < 0 ? -1 : 1) * 1.3 : w; f.side = -f.side; f.dw = max(-2, min(2, s)); f.knock = 0; } const k = (u - t1) / D.away, e = k * k * (3 - 2 * k), w = f.w1 = f.w0 + f.dw * e, i = min(1, k / .22), o = max(0, (k - .84) / .16), up = i * (2 - i) * (1 - o * o), R = D.out + (D.rim - D.out) * i;
    f.pos.set(z.x + sin(w) * R, z.y + D.deep + (D.peek - D.deep) * up + abs(sin(k * PI * 5)) * .7 * up, z.z + cos(w) * R); if (k * 5 > f.knock) { f.knock++; G.emit('below', { f, p: new V3(z.x + sin(w) * 15.6, z.y, z.z + cos(w) * 15.6) }); } f.yaw = w + PI; f.yv = 0; if (k > .55) { G.warn(follow(f, H, 0, 9.6, 1, t3 - u), P.r, 0, 1); } return; }
  if (f.did === 2) { f.did = 3; f.from = f.pos.clone(); G.emit('bound', { f }); } if (u < t2 + (G.lead ? .5 : P.lock)) follow(f, H, 0, 9.6, 1, t3 - u);
  if (u < t3) { const k = (u - t2) / P.back; arc(f, f.from, f.mark, k, 13.5); G.warn(f.mark, P.r, k, 1); face(2); f.pc = P.squat + k * P.air; return; }
  if (f.did === 3) { f.did = 4; f.up = false; land(f, H, ph); } f.pc = P.squat + P.air + (u - t3); if (u > t3 + P.rest) { f.from = null; next(); }
}
