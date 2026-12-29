// Where the parts of the guns are hidden (sim/parts.js): six places that are shut or out of reach until he comes back with something he did not have the first time. What is solid of them, how each opens, how near he is. Drawn in gfx/spots.js, built in bake/spots.py and bake/attach.py from the same numbers
import { Vector3 as V3 } from 'three'; import { Mover } from './phys.js'; import { haul } from './pull.js'; import { level } from './tilt.js'; import { PARTS, putPart } from './parts.js';
const { sin, cos, min, max, hypot, abs, PI } = Math, a = new V3(), b = new V3(), MAG = 12;
const TOWN = [
  { id: 'tower', gun: 'tacker', tool: 'boots', p: [61.5, 3, -64.9], yaw: 0, part: [0, 24.83, -1.9] },
  { id: 'shutter', gun: 'horn', tool: 'cables', p: [-150.3, 30, -40.25], yaw: 1.53, s: 3.4, part: [0, .42, .62] },
  { id: 'hatch', gun: 'cables', tool: 'wrench', lvl: 4, p: [-82, 7.6, 53], yaw: 0, s: 2.8, part: [0, .42, .86] },
  { id: 'clam', gun: 'clam', tool: 'clam', p: [81.25, 6.05, 37.25], yaw: 4.32, s: 4.2, part: [0, .34, .30] },
];
export const SPOTS = { quay: TOWN, home: TOWN, dawn: TOWN, wood: [
  { id: 'cork', gun: 'paint', tool: 'wrench', lvl: 3, p: [-40.51, 2.5, 91.86], yaw: 3.53, s: 3.7, part: [0, .30, .80] },
  { id: 'tunnel', gun: 'phone', tool: 'board', p: [20, 0, -8], yaw: 195 * PI / 180, part: [0, 1.35, 23.2] },
] };
// near: from how far one hears it, tell: from how far Dennis does, close: and says that it gets louder. high: how much of what lies above or below counts
export const HUM = { near: 27, tell: 19, close: 9, high: .4 }, OPEN = { turn: 2.6, cork: 1.5, up: 1.1, out: 1.0 };
// the tower: half its width, how high the floor of the room lies, the room, the hole in its floor, how far the cage hangs down
export const TOWER = { r: 3.5, h: 24, x: 4.3, z0: -3.9, z1: 7.3, hole: [1.75, 3.55, 6.25], cage: 7.3, reach: 12 };
// the hollow trunk that lies in the water: how wide and high inside, how thick, how long; the ledge at its end
export const LOG = { r: 2.45, y: .35, thick: .5, len: 26, ledge: 21.4, top: .5 };
const box = (x0, y0, z0, x1, y1, z1, tag = 11) => ({ c: [(x0 + x1) / 2, y1, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], tag });
const quad = (P, A, B, C, D) => P.push(...A, ...B, ...C, ...A, ...C, ...D);
function solids(s) {
  const T = TOWER, W = .28, k = s.s, L = [];
  if (s.id === 'tower') {
    const [hx, hz0, hz1] = T.hole, H = T.h, X = T.x; L.push(box(-3.95, 0, -3.95, 3.95, 1, 3.95), box(-T.r, 0, -T.r, T.r, H, T.r));
    L.push(box(-X, H - .3, T.z0, X, H, hz0 - .05), box(-X, H - .3, hz0 - .05, -hx, H, T.z1), box(hx, H - .3, hz0 - .05, X, H, T.z1), box(-hx, H - .3, hz1, hx, H, T.z1));                                     // the floor round the hole
    for (const x of [-X, X]) L.push(box(x - W / 2, H - .3, T.z0, x + W / 2, H + 4.1, T.z1)); for (const z of [T.z0, T.z1]) L.push(box(-X, H - .3, z - W / 2, X, H + 4.1, z + W / 2)); L.push(box(-X - .5, H + 3.95, T.z0 - .5, X + .5, H + 8.6, T.z1 + .5));   // walls, roof
    for (const x of [-hx, hx]) L.push(box(x - .1, H - T.cage, T.r, x + .1, H - .2, hz1 + .1)); L.push(box(-hx - .1, H - T.cage, hz1 - .1, hx + .1, H - .2, hz1 + .1));                       // the cage
    L.push(box(-1.1, 0, 3.96, 1.1, .06, 8.6, MAG), box(-1.1, .02, T.r - .2, 1.1, H + .10, T.r + .46, MAG), box(-1.1, H - .05, 1, 1.1, H + .10, T.r + .46, MAG));   // the strip: on the ground, up the wall, into the room
    L.push(box(-.83, H, -2.58, .83, H + .8, -1.22)); return L;
  }
  if (s.id === 'tunnel') {
    // a pipe of ten sides, open to him, shut at the end, with a ledge in it. Its foot stands under the water
    const P = [], n = 12, r = LOG.r, R = r + LOG.thick, A = i => -.42 + (PI + .84) * i / n, at = (q, i, z) => [cos(A(i)) * q, LOG.y + sin(A(i)) * q, z], l = LOG.len; for (let i = 0; i < n; i++) { quad(P, at(r, i, 0), at(r, i, l), at(r, i + 1, l), at(r, i + 1, 0)); quad(P, at(R, i, 0), at(R, i + 1, 0), at(R, i + 1, l), at(R, i, l)); quad(P, at(r, i, 0), at(r, i + 1, 0), at(R, i + 1, 0), at(R, i, 0)); }
    for (const i of [0, n]) quad(P, at(r, i, 0), at(R, i, 0), at(R, i, l), at(r, i, l)); L.push({ c: [0, 0, 0], size: [R * 2, R, l], tag: 11, shape: P, r: l + 2 }, box(-R, -2, l - .5, R, LOG.y + R, l), box(-r - .2, -2, LOG.ledge, r + .2, LOG.top, l - .4)); return L;
  }
  if (s.id === 'shutter') { L.push(box(-.52 * k, 0, -.17 * k, .52 * k, .93 * k, .07 * k), box(.545 * k, .37 * k, -.03 * k, .70 * k, .59 * k, .07 * k)); return L; }
  if (s.id === 'hatch') { L.push(box(-.52 * k, 0, -.52 * k, .52 * k, .17 * k, .52 * k)); return L; }
  // round ones: a drum with a dome
  const [rx, rz, h] = s.id === 'clam' ? [.50, .42, .50] : [.44, .44, .84], P = [], n = 14, rings = s.id === 'clam' ? [[.80, 0], [1, .45], [.86, .78], [.45, 1], [0, 1.02]] : [[1.15, 0], [1, .12], [.95, .95], [0, 1]], q = (j, i) => [cos(i * 2 * PI / n) * rx * k * rings[j][0], h * k * rings[j][1], sin(i * 2 * PI / n) * rz * k * rings[j][0]];
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) quad(P, q(j, i), q(j + 1, i), q(j + 1, i + 1), q(j, i + 1)); L.push({ c: [0, 0, 0], size: [rx * 2 * k, h * k, rz * 2 * k], tag: 11, shape: P, r: 2.6 * k }); return L;
}
// from the frame of a spot into the world
export const spotAt = (s, x, y, z, o = new V3()) => o.set(s.o.x + x * cos(s.yaw) + z * sin(s.yaw), s.o.y + y, s.o.z - x * sin(s.yaw) + z * cos(s.yaw));
// what he has, wherever he won it
export const owns = (G, t, lvl = 1) => { const D = id => id === G.place ? [...G.done] : G.at[id]?.done || []; return t === 'boots' ? D('works').includes('boots') || D('works').includes('end') : t === 'board' ? D('city').includes('end') || D('city').includes('beat') : t === 'wrench' ? G.wrench.lvl >= lvl : !!G.arms[t]; };
export function hideParts(G) {
  G.spots = []; G.hum = null; for (const e of SPOTS[G.place] || []) {
    const s = { ...e, o: new V3(...e.p), k: 0, t: 0, st: e.id === 'tower' || e.id === 'tunnel' ? 'open' : 'shut', got: G.parts.has(e.gun), hits: 0, shake: 0, movers: [] }; if (s.got) { s.st = 'open'; s.k = 1; } const q = s.s || 1; s.at = spotAt(s, e.part[0] * q, e.part[1] * q, e.part[2] * q); s.from = s.st === 'open' ? s.at.clone() : spotAt(s, 0, .3 * q, .1 * q); s.now = s.from.clone();
    for (const c of solids(s)) { const m = new Mover('spot:' + s.id, ...c.size, c.tag, c.shape); spotAt(s, ...c.c, m.pos); m.yaw = s.yaw; if (c.r) m.r = c.r; G.ph.movers.push(m); s.movers.push(m); } G.spots.push(s);
  }
}
const open = (G, s) => { if (s.st !== 'shut') return; s.st = 'opening'; s.t = 0; G.emit('spotopen', { s }); };
// a gun has been fired: does it open one of them. m: where from, d: which way
export function spotShot(G, id, m, d) {
  for (const s of G.spots) if (s.st === 'shut' && s.tool === id && !s.wait) {
    if (id === 'clam') { if (s.o.distanceTo(G.hero.pos) < 11) { s.wait = true; G.later.push([.5, () => open(G, s)]); } }
    else if (id === 'cables') { const p = zapBox(s); a.copy(p).sub(m); const l = a.length(); if (l < 9 && a.dot(d) / l > .7 && G.ph.clear(m.clone(), b.copy(p).addScaledVector(a.normalize(), -.6).clone(), 2)) { s.wait = true; G.emit('bolt', { pts: [m.clone(), p.clone()] }); G.emit('spotzap', { s, p }); G.later.push([.55, () => open(G, s)]); return true; } }
  } return false;
}
export const zapBox = s => spotAt(s, .62 * s.s, .50 * s.s, .06 * s.s);
// one step, before he moves himself
export function spotStep(G, dt, I) {
  if (!G.spots.length) return; const H = G.hero, on = !H.dead && !H.lock; let best = null, bd = HUM.near; G.mag = G.hole = false;
  for (const s of G.spots) {
    const d = hypot(H.pos.x - s.o.x, H.pos.z - s.o.z); s.shake = max(0, s.shake - dt * 3);
    if (s.id === 'tower' && !G.boots && owns(G, 'boots')) { if (d < TOWER.reach || H.tilt && d < TOWER.reach + 6) G.mag = true; else if (H.tilt) level(H); }
    if (s.id === 'tunnel') { a.copy(H.pos).sub(s.o); const z = a.x * sin(s.yaw) + a.z * cos(s.yaw), x = a.x * cos(s.yaw) - a.z * sin(s.yaw); if (abs(x) < 5 && z > -6 && z < LOG.len) G.hole = true; }
    if (s.got) continue;
    if (s.st === 'shut' && on && !G.hunted() && !H.tilt) {
      if (s.id === 'hatch' || s.id === 'cork') { const p = s.grip ??= s.id === 'hatch' ? spotAt(s, 0, .24 * s.s, 0) : spotAt(s, 0, .42 * s.s, .5 * s.s), ok = owns(G, 'wrench', s.lvl); if (p.distanceTo(H.pos) < (s.id === 'hatch' ? 3.6 : 6.5) && (s.id === 'hatch' || (H.pos.x - s.o.x) * sin(s.yaw) + (H.pos.z - s.o.z) * cos(s.yaw) > .4 * s.s)) { G.near = { k: 'part', say: s.id === 'hatch' ? 'Hold to turn' : 'Hold to pull', i: 'pull', p, h: .9 }; const n = haul(G, dt, I, 'spot:' + s.id, p, s.k, { stuck: !ok }); s.k = min(1, s.k + n / (s.id === 'hatch' ? OPEN.turn : OPEN.cork)); if (H.pull?.held && !ok) { s.shake = H.pull.s; if (!s.told && H.pull.t > 1.1) { s.told = true; G.emit('spotstuck', { s }); } } if (H.pull?.held && ok) s.shake = H.pull.s; if (s.k >= 1) { s.k = 0; open(G, s); } } }
      // the two that want a gun: a button does the same as a shot
      else if (owns(G, s.tool) && d < (s.id === 'clam' ? 4.6 : 4.2) && !s.wait && !G.near && H.st === 'ground') { G.near = { k: 'part', say: s.id === 'clam' ? 'Knock' : 'Give it a jolt', i: 'use', p: s.id === 'clam' ? s.at : zapBox(s), h: .7 }; if (I.act) { I.act = false; G.switchTo(s.tool); if (s.id === 'clam') { s.wait = true; G.emit('spotknock', { s }); G.later.push([.8, () => open(G, s)]); } else { H.yaw = Math.atan2(s.o.x - H.pos.x, s.o.z - H.pos.z); const m = H.pos.clone().setY(H.pos.y + .9), p = zapBox(s); spotShot(G, 'cables', m, p.clone().sub(m).normalize()); } } }
    }
    if (s.st === 'opening') { s.t += dt; s.k = min(1, s.t / OPEN.up); if (s.t > OPEN.up * .6) { const q = min(1, (s.t - OPEN.up * .6) / OPEN.out), e = q * q * (3 - 2 * q); s.now.lerpVectors(s.from, s.at, e); s.now.y += sin(q * PI) * .5; if (q >= 1) { s.st = 'open'; s.k = 1; } } }
    // his: from a hand's breadth away, on his feet
    if (s.st === 'open' && on && !s.taken && s.at.distanceTo(a.copy(H.pos).setY(H.pos.y + .7)) < (s.id === 'tower' || s.id === 'tunnel' ? 1.7 : 1.35) && !G.fight) { s.taken = true; const p = s.now.clone(), id = s.gun, give = () => { s.got = true; s.st = 'open'; putPart(G, id); }; if (G.shown) G.emit('partgot', { s, p, id, give }); else give(); continue; }
    const m = hypot(H.pos.x - s.now.x, H.pos.z - s.now.z, (H.pos.y + .8 - s.now.y) * HUM.high); if (m < bd) { bd = m; best = s; }
  }
  const h = G.hum; if (!best) { G.hum = null; return; } if (h?.s !== best) G.hum = { s: best, d: bd, ready: false }; const q = G.hum; q.d = bd; q.p = best.now; q.ready = owns(G, best.tool, best.lvl);
  if (q.ready && on && !G.fight && !G.hunted()) { if (bd < HUM.tell && !best.heard) { best.heard = G.time; G.emit('humming', { s: best, far: true }); } else if (best.heard && !best.loud && !(best.s && best.st !== 'shut') && bd < HUM.close && G.time - best.heard > 6) { best.loud = true; G.emit('humming', { s: best, far: false }); } }
}
