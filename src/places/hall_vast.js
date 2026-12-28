// The wide hall round the way through the storage hall (bake/vast_hall.py): what is found there, small groups of robots, houses that are driven about, what turns, what rings, lights that show the way
import * as THREE from 'three'; import { Mover } from '../sim/phys.js'; import { next } from './hall_rules.js';
const HEAPS = [[333, 4, -47.4, 'wwm'], [362, 4, -31.4, 'ww'], [387.4, 4, -54.6, 'wma'], [411.6, 4, -47.8, 'wws'], [442, 4, -56, 'www'], [317, 18, -35.6, 'wms'], [302.6, 4, -35.4, 'ww'], [335.4, 4, -4, 'wwa'], [350, 4, 13, 'ww'], [300.6, 4, 14, 'wmw'], [316, 4, 36.4, 'wws'], [349, 4, 54, 'wwm'], [299.6, 4, 52, 'aw'],
  [409.4, 4, 30, 'wwm'], [439.2, 4, 53, 'ww'], [469.6, 4, 36, 'wma'], [358, 15.4, 80.6, 'wms'], [400, 15.4, 80.6, 'wwa'], [442, 15.4, 80.6, 'wmw'], [340, 4, 72.4, 'www'], [405, 4, 89.3, 'wws'], [303, 4, 86, 'wwm'], [497, 4, 104.6, 'aw'],
  [519.4, 4, 70, 'wwm'], [549, 4, 104, 'wma'], [533, 10.88, 86, 'ww'], [548.6, 4, 49, 'wws'], [531, 4, -106.4, 'wwm'], [511.6, 4, -84, 'ww'], [533, 4, -40.6, 'wws'], [456.6, 4, -39, 'ww'], [486, 4, -57, 'wma'], [410, 4, -103.6, 'wwm'], [486, 4, -104.4, 'wws'], [350, 4, -104.6, 'wmw'], [327, 4, -82, 'waa'],
  [394.6, 30, -26.6, 'wwm'], [401.8, 32.12, -17, 'ww'], [430.8, 30, -26.6, 'wma'], [418, 30, -34.6, 'wws'], [405, 37, -45.7, 'mw'], [385.4, 44.6, -39.8, 'mms']];
export const more = HEAPS.flatMap(([x, y, z, t], i) => { const a = i * 1.7, c = Math.cos(a) * .47, d = Math.sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, y + .92, z] : [x + (j ? c : -c), y, z + (j ? d : -d)] })); });
export const NAMES = { hv_star: 'Star from the top of a Christmas tree', hv_bear: 'Teddy bear, ready for bed', hv_plug: 'Bath plug, badly missed', hv_essay: 'Essay: What I did in the box', hv_captain: 'Captain\'s hat, for a very small captain', hv_apple: 'Apple with a door in it', hv_hedge: 'Map of the maze, hidden in the maze', hv_scope: 'Telescope, pointing at a kettle', hv_umbrella: 'Indoor umbrella' };
const lost = (id, ...p) => more.push({ k: 'lost', id, p });
lost('hv_star', 316.2, 18, -38); lost('hv_bear', 305.2, 9.5, 3.4); lost('hv_plug', 309.2, 7.1, 44); lost('hv_essay', 454.6, 14.54, 52.4); lost('hv_captain', 534.2, 24.7, 70.6); lost('hv_apple', 527.6, 4.6, -92); lost('hv_hedge', 539.2, 5.6, -103.6); lost('hv_scope', 379, 44.6, -38.8); lost('hv_umbrella', 428, 15.4, 79.6);
// robots at work, away from people and off the way. They sleep until he comes close, and nobody is shut in with them
const foe = (zone, t, x, y, z, a) => more.push({ k: 'foe', zone, wave: 0, t, p: [x, y, z], a });
foe('hv_north', 'packer', 452, 4, -102, 90); foe('hv_north', 'packer', 446, 4, -105, 90); foe('hv_north', 'sticker', 462, 4, -103, 90); foe('hv_north', 'lifter', 470, 4, -103.4, 90);
foe('hv_back', 'packer', 340, 4, -82, 90); foe('hv_back', 'packer', 352, 4, -82, 90); foe('hv_back', 'packer', 346, 4, -80.4, 90); foe('hv_back', 'sticker', 361, 4, -82, 90); foe('hv_back', 'drone', 350, 7, -82, 90);
foe('hv_robes', 'packer', 308, 4, 67, 200); foe('hv_robes', 'packer', 320, 4, 70, 200); foe('hv_robes', 'mover', 334, 4, 68, 230); foe('hv_robes', 'packer', 346, 4, 69, 230);
foe('hv_yard', 'packer', 479, 4, 68, 270); foe('hv_yard', 'mover', 476, 4, 73, 270); foe('hv_yard', 'packer', 468, 4, 74, 270);
foe('hv_dock', 'packer', 540, 4, 104, 180); foe('hv_dock', 'packer', 530, 4, 101, 180); foe('hv_dock', 'lifter', 535.6, 4, 99, 180); foe('hv_dock', 'drone', 536, 7, 95, 180);
foe('hv_works', 'mover', 482, 4, -60, 250); foe('hv_works', 'drone', 476, 7, -48, 250); foe('hv_works', 'packer', 480, 4, -52, 250);

const { PI, sin, cos, hypot, abs, min, max, round } = Math, V3 = THREE.Vector3;
// the dome on a roof as it is drawn: corners round the middle of its top
const dome = (r, h, seg = 7, n = 3) => { const V = [], at = (i, k) => [r * cos(k / n * PI / 2) * sin(i / seg * 2 * PI), h * sin(k / n * PI / 2) - h, r * cos(k / n * PI / 2) * cos(i / seg * 2 * PI)]; for (let i = 0; i < seg; i++) for (let k = 0; k < n; k++) { const a = at(i, k), b = at(i, k + 1), c = at(i + 1, k + 1), d = at(i + 1, k); V.push(...a, ...d, ...c, ...a, ...c, ...b); } return V; };
// ---- the parked houses on wheels: x, z, turned by, which of the six houses, how big (trolley in bake/hall.py). Their body in the bake is one box that is higher than the house: here it gets walls, eaves and roof as they are drawn
const SIZE = [[8.6, 7.2, 5.4], [7, 7.6, 6.4], [10, 7, 3.8], [6.4, 6.4, 6.6], [9.4, 7.4, 5.6], [7.8, 8, 4.4]], PARKED = [[474, -17, 80, 1, .8], [476, 25, 8, 4, .8], [460, 30, 0, 3, .7], [398, 22, 90, 5, .7], [376, -1, 4, 0, .75], [474, -56, 92, 0, .8], [462, -50, 5, 5, .8], [474, 84, 0, 1, .8], [490, 107, 0, 3, .8], [438, -106, 0, 4, .8], [410, -90, 90, 2, .8], [470, 68, 90, 5, .8]];
const block = (w, y0, y1, d) => { const g = new THREE.BoxGeometry(w, y1 - y0, d).translate(0, (y0 + y1) / 2, 0).toNonIndexed(); return [...g.attributes.position.array]; };
const parked = ([x, z, a, k, s]) => {
  const c = cos(a * PI / 180), n = sin(a * PI / 180), at = V => { const o = []; for (let i = 0; i < V.length; i += 3) o.push(x + V[i] * c + V[i + 2] * n, 4 + V[i + 1], z - V[i] * n + V[i + 2] * c); return o; }, X = 4.3 * s, Z = 3.7 * s, H = 6 * s + .8, [w, d, h] = SIZE[k].map(v => v * s), y = .85 + h, V = block(w + .16 * s, 0, y, d + .16 * s);
  if (k % 2) { const e = .4 * s, A = [-w / 2 - e, y, d / 2 + e], B = [w / 2 + e, y, d / 2 + e], C = [w / 2 + e, y, -d / 2 - e], D = [-w / 2 - e, y, -d / 2 - e], P = [-w / 4, y + 2 * s, 0], Q = [w / 4, y + 2 * s, 0]; for (const t of [[A, B, Q], [A, Q, P], [C, D, P], [C, P, Q], [B, C, Q], [D, A, P]]) V.push(...t.flat()); }
  else V.push(...block(w + .3 * s, y, y + .28 * s, d + .3 * s), ...dome(min(w, d) * .44, min(w, d) * .34, 22, 6).map((v, i) => i % 3 === 1 ? v + y + .28 * s + min(w, d) * .34 : v));
  return [[-X, X].flatMap(x => [0, H].flatMap(y => [-Z, Z].map(z => at([x, y, z])))), 6, at(V)];
};
export const recast = PARKED.map(parked);
// ---- houses on wheels: from x to x along z, width, depth, height of the house on top, as in _far of bake/hall.py, seconds behind the first. One behind the other in a lane, always at the same distance
export const CARTS = [['cart0', 350, 336, 377, -39, 8.6, 7.2, 5.4, 0], ['cart1', 410, 395, 436, -39, 10, 7, 3.8, 0], ['cart2', 350, 312, 402, 98.3, 9.4, 7.4, 5.6, 9], ['cart3', 460, 418, 508, 98.3, 8.6, 7.2, 5.4, 9]], SPEED = 2.8, REST = 5;
const where = ([, , a, b, , , , , s], t) => { const L = (b - a) / SPEED + 1.5, q = ((t + s) % (2 * (L + REST)) + 2 * (L + REST)) % (2 * (L + REST)), back = q > L + REST, u = min(L, q % (L + REST)), k = u < 1.5 ? u * u / 3 : u > L - 1.5 ? L - 1.5 - (L - u) ** 2 / 3 : u - .75, f = k / (L - 1.5); return back ? b + (a - b) * f : a + (b - a) * f; };
export const carts = (G, dt) => {
  const L = G.carts ??= CARTS.map(c => { const [id, , , , z, w, d, h] = c, r = min(w, d), M = [[12, .58, 9.2, 4.9], [w + .16, h, d + .16, 4.9 + h], [w + .3, .28, d + .3, 5.18 + h], [r * .88, r * .34, r * .88, 5.18 + h + r * .34, dome(r * .44, r * .34)]].map(([w, h, d, y, form], i) => { const m = new Mover(id + i, w, h, d, 3, form); m.pos.set(0, y, z); G.ph.movers.push(m); return m; }); return { id, c, M, x: null }; });
  G.cartT = (G.cartT || 0) + dt; for (const o of L) { const x = where(o.c, G.cartT), v = o.x === null || !dt ? 0 : (x - o.x) / dt; o.x = x; o.v = v; for (const m of o.M) { m.pos.x = x; m.vel.set(v, 0, 0); } }
};
// what dev/check/ground.mjs compares: the drawing of each house (its own part of the bake, that far from where it was baked) and its body
export const rides = G => { carts(G, 0); return G.carts.map(o => ({ own: o.id, shift: [o.x - o.c[1], 0, 0], movers: o.M })); };
// ---- the studs in the floor of the square, from its middle to each gate: as in bake/vast_hall.py
const PATHS = [['works', [[490, -6], [500, -14], [500, -33]]], ['houses', [[490, 9], [500, 16], [500, 33]]], ['lock3', [[482, 0], [447, 0]]]].map(([id, P]) => [id, P.slice(1).flatMap(([c, d], i) => { const [a, b] = P[i], n = round(hypot(c - a, d - b) / 2); return Array.from({ length: n }, (_, k) => new V3(a + (c - a) * k / n, 4.12, b + (d - b) * k / n)); })]);
const SPIN = [521.5, -54], DUCKS = [542, -54], PIANOS = [[305.4, 22.6, -12], [309, 22.6, 0], [312.6, 22.6, 12]], TUNE = [0, 4, 7, 12, 7, 9, 5, 7];
// the oven under the first belt: x, z, y of the embers
const OVEN = [493, 507, -73.5, -43, -1.4];
export const make = X => {
  const { snd } = X, M4 = THREE.Matrix4, own = new Map(), A = new M4(), B = new M4(), at = new V3(), S = { T: 0, n: 0, t: 0, k: 0, lit: 0 };
  const parts = () => { own.clear(); for (const m of X.world().chunks) { const n = m.userData.own; if (!n || !/^(cart\d|crane|spin|ducks)$/.test(n)) continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); } }; parts();
  const put = n => { for (const o of own.get(n) || []) { o.m.matrix.multiplyMatrices(A, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(A); } };
  const turn = (n, [x, z], a) => { A.makeRotationY(a).setPosition(x, 0, z); A.multiply(B.makeTranslation(-x, 0, -z)); put(n); };
  // sparks and small flames over the embers, most of them where the parcels drop. What falls in flares up
  const flare = (x, z, big) => { const { fx } = X; at.set(x, OVEN[4] + .3, z); fx.flash(at, big ? 5 : 3.2, '#ff8a2a', .22); fx.sparks(at, big ? 30 : 16, '#ffb45a', big ? 9 : 7, new V3(0, 1, 0)); for (let i = 0; i < (big ? 14 : 8); i++) fx.p({ x: x + Math.random() * 2 - 1, y: OVEN[4] + .2, z: z + Math.random() * 2 - 1, vy: 3 + Math.random() * 5, life: .4 + Math.random() * .5, s0: .8, s1: .1, c: [1, .42, .08], k: 2.6, kind: 0 }); fx.puff(at.setY(.5), 3, '#3a3230', .7, 1.2, 1.1, 2); snd('steam', at); };
  const oven = dt => {
    const G = X.G, H = G.hero, L = G.hero.lost, rnd = (a, b) => a + Math.random() * (b - a), [x0, x1, z0, z1, y] = OVEN;
    for (let n = dt * 60 + Math.random(); n >= 1; n--) { const front = Math.random() < .5; X.fx.p({ x: rnd(x0 + .5, x1 - .5), y: y + .1, z: front ? rnd(-49, z1 - .5) : rnd(z0 + .5, z1 - .5), vx: rnd(-.3, .3), vy: rnd(1.2, front ? 5 : 3), vz: rnd(-.3, .3), life: rnd(.5, 1.5), s0: rnd(.05, .3), s1: .02, c: [1, rnd(.3, .6), .1], k: 2.4, kind: 0 }); }
    for (const b of G.belts || []) if (b.spill) for (const q of b.boxes) { const under = q.fall > .76; if (under && !q.burnt && q.fall < 1) flare(q.m.pos.x, q.m.pos.z); q.burnt = under; }
    const inside = L && H.pos.y < y + 1 && H.pos.x > x0 && H.pos.x < x1 && H.pos.z > z0 && H.pos.z < z1; if (inside && !S.burnt) flare(H.pos.x, H.pos.z, true); S.burnt = !!inside;
  };
  return {
    // the three pianos on the stage: a blow, and they play
    swing() { const p = X.G.hero.pos, q = PIANOS.find(q => hypot(p.x - q[0], p.z - q[1] - .6) < 2.2 && abs(p.y - 4.5) < 2); if (!q || S.n) return; S.n = 8; S.t = 0; S.q = q; const G = X.G; if (!G.done.has('hv_piano')) { G.done.add('hv_piano'); G.pay(at.set(q[0], 6.4, q[1] + 1.4), 240, 'nut'); } },
    tick(dt) {
      const G = X.G, C = X.R.cam.position, H = G.hero.pos; S.T += dt;
      for (const o of G.carts || []) { A.makeTranslation(o.x - o.c[1], 0, 0); put(o.id); if (abs(o.v) > .5) { const d = H.distanceTo(at.set(o.x, 5, o.c[4])); if (d < 26 && (o.t = (o.t || 0) - dt) < 0) { o.t = 1.7; snd('tink', at); } } }
      { const q = (S.T * 1.6) % 400, x = q < 200 ? q : 400 - q; A.makeTranslation(x - 100, 0, 0); put('crane'); } turn('spin', SPIN, S.T * .42); turn('ducks', DUCKS, -S.T * .22);
      if (S.n && (S.t -= dt) < 0) { S.t = .19; snd('key', at.set(S.q[0], 5.6, S.q[1]), TUNE[8 - S.n] + S.q[2]); S.n--; X.fx.p({ x: at.x + Math.random() - .5, y: 6.1, z: at.z + .3, vy: 1.6, vx: Math.random() - .5, life: .9, s0: .16, s1: .05, c: [1, .85, .4], k: 3, kind: 0 }); }
      if (hypot(C.x - 500, C.z + 58) < 75) oven(dt);
      // the way on: the studs run to the gate whose bolt is next, and to the round door when all three are open
      if (X.mode === 'play' && G.said.has('locks') && !G.fight && H.y < 30 && hypot(C.x - 485, C.z) < 70 && (S.lit -= dt) < 0) { S.lit = .07; S.k++; for (const [id, L] of PATHS) if (id === next(G)) for (let i = 0; i < L.length; i++) { const u = (i * 2 - S.k % 14 + 14) % 14; if (u < 2) X.fx.flash(L[i], max(.55, L[i].distanceTo(C) * .016), '#ffc65a', .22); } }
    },
  };
};
export const life = { steam: [[387, 35, -24], [430, 12, -57], [342, 12, 82], [426, 16.6, 59]] };
