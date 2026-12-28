// The rest of Fairweather round the way through it (bake/vast_cloud.py): what is found there, small groups of robots, the rides, and everything that is on the move.
// What he can ride on or bounce off (ride) runs without a page; make(X) draws it
import * as THREE from 'three'; import { Many } from '../gfx/model.js'; import { Mover } from '../sim/phys.js';
const V3 = THREE.Vector3, { sin, cos, PI, hypot, min, max, abs, floor, random } = Math, TAU = PI * 2, clamp = (x, a, b) => min(b, max(a, x));
// x, y, z of the floor, and what stands there: the lowest two and the one on top
const HEAPS = [[-22.4, 20, 60.6, 'wwm'], [-47, 20, 57, 'wms'], [-42.8, 20, 84.6, 'wwa'], [-27.6, 20, 83, 'ww'], [22, 20, 55, 'wmw'], [40.6, 20, 62.6, 'wws'], [33.6, 20, 78.6, 'aw'],
  [-59, 22, 10.6, 'wwm'], [-35, 22, 33, 'wws'], [-34.4, 22, 14, 'www'], [-59.6, 22, 37.6, 'wmw'], [-55, 22, 1.4, 'aws'], [-64.6, 27, 40, 'wwm'], [-79.6, 27, 43, 'wws'], [-70, 27, 21.4, 'wma'], [-87.6, 27, 29.4, 'ww'], [-64.4, 27, -5, 'wwa'], [-117, 32, 27, 'wwm'], [-93, 32, 33, 'wms'], [-112, 32, 7.6, 'www'], [-111, 54, 14, 'mws'],
  [-61, 27, -28, 'wwm'], [-91, 27, -40, 'wws'], [-84.6, 27, -46, 'mm'], [-118, 30, -28, 'wwa'], [-105, 30, -20, 'wms'],
  [90, 22, 58, 'wwm'], [76.4, 22, 60, 'wws'], [68, 22, 29, 'www'], [90.4, 22, 36, 'wmw'], [53, 22, 60.4, 'wwa'], [63.2, 30.6, 62.2, 'ms'],
  [8.6, 9.5, 17.4, 'wwm'], [-17.6, 9.5, 23.4, 'wms'], [-9, 9.5, 3.4, 'wwa'], [2, 9.5, 8.6, 'ww'], [-29.8, 9.5, 21.6, 'ws'], [-25.8, 14.8, 41, 'wm']];
export const more = HEAPS.flatMap(([x, y, z, t], i) => { const a = i * 1.7, c = cos(a) * .47, d = sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, y + .92, z] : [x + (j ? c : -c), y, z + (j ? d : -d)] })); });
export const NAMES = { k_anchor: 'Anchor, homesick for the sea', k_pigeon: 'Pigeon post, late by a year', k_ticket: 'Ticket for a ride, one way', k_can: 'Watering can with a hole', k_note: 'Note that says look up', k_sock: 'The other sock', k_star: 'Star, fallen off the wheel', k_door: 'Doormat with nowhere to lie' };
const lost = (id, ...p) => more.push({ k: 'lost', id, p });
lost('k_anchor', -42, 20.6, 87); lost('k_pigeon', -72, 32.8, 31.6); lost('k_note', -103, 54.6, 11.6); lost('k_can', -84, 27.6, -44.2); lost('k_ticket', 62.6, 31.2, 61.4); lost('k_star', 84.4, 22.6, 60.4); lost('k_sock', 6.6, 10.1, 3.4); lost('k_door', -115.8, 30.6, -40);
// robots at work, off the way. They sleep until he comes close, and nobody is shut in with them
const foe = (zone, t, x, y, z, a) => more.push({ k: 'foe', zone, wave: 0, t, p: [x, y, z], a });
foe('k_under', 'packer', -8, 9.5, 18, 140); foe('k_under', 'packer', -3, 9.5, 9, 180); foe('k_under', 'packer', 4, 9.5, 19.6, 230); foe('k_under', 'mover', -11, 9.5, 8.6, 140); foe('k_under', 'mover', 7.6, 9.5, 12.6, 270);
foe('k_mill', 'mover', -116, 30, -25, 60); foe('k_mill', 'packer', -106, 30, -38, 20); foe('k_mill', 'packer', -116, 30, -37, 40); foe('k_mill', 'drone', -108, 30, -40.6, 20);
foe('k_quay', 'packer', 27, 20, 62, 270); foe('k_quay', 'packer', 36, 20, 60, 270); foe('k_quay', 'mover', 39, 20, 64, 250);
// a way up from under the market, balloons that go to and fro for whoever wants to cross
more.push({ k: 'wind', p: [-28, 10, 20], r: 2, h: 16, v: 6.5 });
more.push({ k: 'lift', id: 'k_south', p: [-27, 20, 89.2], size: [3.4, .4, 3.4], to: [60, 0, -3.2], bob: 0, sway: [0, 0, 3], T: 64 }, { k: 'lift', id: 'k_north', p: [-22.6, 22, -5.6], size: [3.2, .4, 3.2], to: [-33.6, 5, -26.8], bob: 0, sway: [0, 0, 0], T: 46 });

// ---------------------------------------------------------------- the rides
const WHEEL = [81, 34.5, 52], WR = 10, TURN = 46, ROUND = [63, 22, 36], SPIN = .42, TELL = [54.7, 22.7, 45], BELL = [-107, 57.8, 13], MILL = [-110.632, 39.3, -29.241], PADS = [[54.6, 22.94, 52.4, 1.7, 13.2], [58, 26.04, 57.6, 1.5, 15.6]];
const box = (x, y, z, w, h, d) => new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed().attributes.position.array, cab = (t, k, o) => { const a = k * PI / 4 + t * TAU / TURN; return o.set(WHEEL[0], WHEEL[1] + sin(a) * WR, WHEEL[2] + cos(a) * WR); }, a = new V3();
export const ride = {
  start(G) { const S = { cabs: [], t: 0 }; for (let k = 0; k < 8; k++) { const m = new Mover('k:cab' + k, 2.6, 2.3, 2.6, 3, [...box(0, -.1, 0, 2.3, .2, 2.3), ...box(0, 1.96, 0, 2.5, .16, 2.5)]); m.r = 4; cab(0, k, m.pos).y -= 2.1; G.ph.movers.push(m); S.cabs.push(m); }
    const m = S.round = new Mover('k:round', 10.4, .36, 10.4, 3, new THREE.CylinderGeometry(5.3, 5.3, .34, 28).translate(0, -.17, 0).toNonIndexed().attributes.position.array); m.pos.set(ROUND[0], ROUND[1] + .36, ROUND[2]); G.ph.movers.push(m); return S; },
  step(G, dt) {
    const S = G.rides ??= this.start(G), H = G.hero; if (dt <= 0) return; S.t += dt; S.cabs.forEach((m, k) => { cab(S.t, k, a).y -= 2.1; m.vel.copy(a).sub(m.pos).divideScalar(dt); m.pos.copy(a); if (m.vel.lengthSq() > 60) m.vel.set(0, 0, 0); });
    S.round.yaw = (S.round.yaw + SPIN * dt) % TAU; if (H.st === 'ground' && H.gnd?.mover === S.round) { const x = H.pos.x - ROUND[0], z = H.pos.z - ROUND[2], c = cos(SPIN * dt), s = sin(SPIN * dt); H.pos.x = ROUND[0] + x * c + z * s; H.pos.z = ROUND[2] - x * s + z * c; H.yaw += SPIN * dt; }
    for (const [i, [x, y, z, r, v]] of PADS.entries()) if (H.st === 'ground' && !H.lock && abs(H.pos.y - y) < .5 && hypot(H.pos.x - x, H.pos.z - z) < r) { H.leave('high'); H.jumps = 1; H.vel.y = v; H.pos.y += .05; S.pad = [i, 0]; G.emit('bounce', { p: H.pos.clone() }); }
    if (S.pad && (S.pad[1] += dt) > .6) S.pad = null;
  },
};
// ---------------------------------------------------------------- small balloons with parcels float along the way on: into the first wind, over the terraces, up to the deck
const POST = [[13, 23.4, 4], [17.4, 24, .2], [18, 31.4, -.4], [27, 31.2, 0], [38.6, 31, -1], [39.4, 36.4, -1], [47.6, 36.6, -3], [55.6, 36.4, -4.4], [56.4, 41.6, -4.6], [66, 43.4, -6]], LEG = POST.slice(1).map((p, i) => hypot(...p.map((x, j) => x - POST[i][j]))), LONG = LEG.reduce((a, b) => a + b);
const along = (s, o) => { let i = 0; while (i < LEG.length - 1 && s > LEG[i]) s -= LEG[i++]; const p = POST[i], q = POST[i + 1], k = min(1, s / LEG[i]); return o.set(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k); };
// a parcel that would come between the camera (C) and him (H) drifts aside, and back when the view is free again. p: where it would be, changed in place, o: what it remembers
export const WIDE = 2.4;
export function aside(p, C, H, o, dt) {
  const x = H.x - C.x, y = H.y + 1 - C.y, z = H.z - C.z, l = x * x + y * y + z * z || 1, k = max(0, min(1, ((p.x - C.x) * x + (p.y - C.y) * y + (p.z - C.z) * z) / l)), f = hypot(x, z) || 1, rx = -z / f, rz = x / f, dx = p.x - C.x - x * k, dy = p.y - C.y - y * k, dz = p.z - C.z - z * k, s = dx * rx + dz * rz;
  let to = 0; if (hypot(dx, dy, dz) < WIDE) { o.side ||= s < 0 ? -1 : 1; to = o.side * Math.sqrt(max(0, WIDE * WIDE - dy * dy)) - s; if (to * o.side < 0) to = 0; } else o.side = 0;
  const e = 1 - Math.exp(-dt * 5); o.x = (o.x || 0) + (rx * to - (o.x || 0)) * e; o.z = (o.z || 0) + (rz * to - (o.z || 0)) * e; p.x += o.x; p.z += o.z; return p;
}
// others drift to and fro over the town: middle x, height, middle z, how far round, which way from the middle, how far to each side of it, size. The arcs are chosen so that nothing stands in them
const SKY = [
  [10.6, 15.6, -19.7, 105.3, 3.142, .924, 1.8], [31.8, 38.4, -42.8, 145.3, 3.752, .627, 2.9], [7.3, 43.4, -35.6, 143.8, 5.288, .679, 2.6], [29.7, 60.6, -36.5, 94.4, 2.74, .932, 2.2],
  [-4.4, 25.7, 2.4, 133.8, 1.553, .819, 3.1], [-12.4, 39.4, 9.8, 119.2, 2.112, .679, 3.1], [-.9, 49.3, 5.4, 132.9, 1.606, .836, 2.7], [47.9, 64, -28.9, 127.7, 2.862, .723, 1.9],
  [7.4, 15.6, 7, 102.3, 5.882, .828, 3], [2.8, 29.1, -33, 137.2, 5.411, .601, 2.4], [8.6, 47.6, 14.2, 55.3, 3.77, 1.648, 2.9], [34.2, 62.2, 5.8, 83.7, .96, 1.002, 1.9],
  [-23.7, 21.6, 5.8, 117.1, 3.648, .714, 2.1], [-17.9, 36.6, -10.4, 93.8, 1.344, .976, 2], [42.3, 38.6, -9, 97.9, 5.62, .828, 2.3], [27.8, 64.8, -34.1, 129.9, 2.793, .697, 2],
];
const TINT = [[1, 1, 1], [.75, 1.15, 1.25], [1.1, 1.1, .7], [.85, 1.25, .95], [1.15, .85, 1.1]], AIR = [[30, 52, -20, 120, 210, 1], [-60, 66, 0, 95, 260, -1], [20, 30, 40, 150, 330, 1]];
export const make = X => {
  const { snd } = X, M4 = THREE.Matrix4, own = new Map(), A = new M4(), B = new M4(), M = new M4(), q = new THREE.Quaternion(), p = new V3(), c = new V3(), UP = new V3(0, 1, 0), axis = new V3(), S = { T: 0, puck: 0, v: 0, sway: 0, sv: 0, by: [] }, silk = new Many(X.R, 'silk', 34, true), load = new X.Gear(X.R, 'crate_w', 30), at = {};
  for (const m of X.world().chunks) { const n = m.userData.own; if (!n || n === 'bridge') continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); }
  // moves a piece by A (from where it was baked). T: the whole town leans, while the deck tips
  const move = (name, T) => { for (const o of own.get(name) || []) { o.m.matrix.multiplyMatrices(A, o.base); if (T) o.m.matrix.premultiply(T); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(A); } };
  const turn = (name, P, x, y, z, w, T) => { A.makeRotationAxis(axis.set(x, y, z), w).setPosition(...P); A.multiply(B.makeTranslation(-P[0], -P[1], -P[2])); move(name, T); };
  const hang = (P, k, sz, box, tint, T) => { M.compose(p.set(P.x, P.y + 1.5 * box, P.z), q.identity(), c.setScalar(sz)); if (T) M.premultiply(T); silk.add(M, ...tint); if (box) { M.compose(p.copy(P), q.setFromAxisAngle(UP, k), c.setScalar(box)); if (T) M.premultiply(T); load.add(M); } };
  const near = (P, r, h = 3) => { const H = X.G.hero.pos; return hypot(H.x - P[0], H.z - P[2]) < r && abs(H.y - P[1]) < h; }, once = (id, P, n) => { const G = X.G; if (G.done.has(id)) return; G.done.add(id); G.pay(new V3(...P), n, 'nut'); };
  return {
    // his wrench on the big bell, or on the button at the fair
    swing() { if (near([BELL[0], 54, BELL[2]], 4.2)) { S.sv = 2.4; snd('bell', at.bell ??= new V3(...BELL)); S.ring = 2; S.rt = .9; once('k_bell', [BELL[0] + 3.4, 55, BELL[2] + 2], 260); } else if (near([55.4, 22, 45], 2.4) && !S.v && S.puck <= 0) { S.v = 9.3; snd('slam', at.tell ??= new V3(...TELL), .6); } },
    tick(dt, away, T) {
      const G = X.G, R = G.rides; S.T += dt; const C = X.R.cam.position, far = C.z < -100 && C.y > 34;
      silk.begin(); load.begin();
      if (R && !far) {
        turn('wheel', WHEEL, 1, 0, 0, -R.t * TAU / TURN, T); R.cabs.forEach((m, k) => { const w = k * PI / 4; A.makeTranslation(0, m.pos.y + 2.1 - WHEEL[1] - sin(w) * WR, m.pos.z - WHEEL[2] - cos(w) * WR); move('cab' + k, T); }); turn('round', ROUND, 0, 1, 0, R.round.yaw, T);
        turn('mill', MILL, sin(PI / 9), 0, cos(PI / 9), -S.T * .5, T); S.sv += (-S.sway * 26 - S.sv * .5) * dt; S.sway += S.sv * dt; turn('bell', [BELL[0], BELL[1], BELL[2]], 1, 0, 0, S.sway * .32, T); if (S.ring && (S.rt -= dt) < 0) { S.ring--; S.rt = 1; snd('bell', at.bell, .6); }
        if (S.v || S.puck > 0) { S.puck += S.v * dt; S.v -= 7.2 * dt; if (S.puck > 5.9 && S.v > 0) { S.v = -.5; snd('bell', at.tell); X.fx.sparks(new V3(55, 29.4, 45), 10, '#ffe0a0', 4); once('k_strong', [56.6, 23.4, 46], 160); } if (S.puck <= 0) { S.puck = 0; S.v = 0; } } A.makeTranslation(0, S.puck, 0); move('puck', T);
        // parcels on their way up to the sale
        for (let i = 0; i < 9; i++) { const s = (S.T * 2.1 + i * LONG / 9) % LONG, k = clamp(min(s, LONG - s) / 3, .01, 1); along(s, a); a.y += sin(S.T * 1.3 + i * 2) * .25; if (!T && X.mode === 'play') aside(a, C, G.hero.pos, S.by[i] ??= {}, dt); hang(a, i + S.T * .2, .85 * k, .62 * k, TINT[i % 5], T); if (!T && k > .5 && a.distanceTo(C) < 34) for (const e of [-1, 1]) X.fx.ink.strip([new V3(a.x + e * .22 * k, a.y + .56 * k, a.z), new V3(a.x + e * .08 * k, a.y + 1.05 * k, a.z)], .014, [.42, .30, .18], .95, C); }
      }
      for (const [i, [x, y, z, r, mid, to, size]] of SKY.entries()) { const w = mid + sin(i * 2.4 + S.T * 1.6 / (r * to)) * to; a.set(x + cos(w) * r, y + sin(S.T * .4 + i) * 1.2, z + sin(w) * r); hang(a, w, size, size * .55, TINT[i % 5], T); }
      for (const [i, [x, y, z, r, sec, d]] of AIR.entries()) { const w = i * 2.1 + d * S.T * TAU / sec; A.makeRotationY(-w + (d > 0 ? 0 : PI)).setPosition(x + cos(w) * r, y + sin(S.T * .3 + i) * 1.4, z + sin(w) * r); move('air' + i, T); }
      for (const l of G.lifts) if (l.id === 'k_south' || l.id === 'k_north') { p.copy(l.m.pos); M.compose(p.setY(p.y + 4.6), q.identity(), c.setScalar(2.7)); if (T) M.premultiply(T); silk.add(M, ...TINT[l.id === 'k_south' ? 1 : 2]); if (l.m.pos.distanceTo(C) < 90) for (const s of [-1, 1]) for (const e of [-1, 1]) X.fx.ink.strip([new V3(l.m.pos.x + s * 1.55, l.m.pos.y, l.m.pos.z + e * 1.45), new V3(l.m.pos.x + s * .5, l.m.pos.y + 4.9, l.m.pos.z + e * .5)], .035, [.42, .30, .18], .95, C); }
      silk.end(); load.end();
      // the pond in the gardens runs over the edge and turns into cloud
      const d = hypot(C.x + 61, C.z + 48); if (d < 80 && !T) for (let i = dt * 46 * (1 - d / 80); i > random(); i--) { const s = (random() - .5) * 1.1; X.fx.p({ x: -60.9 + s * .6, y: 27.3, z: -48.3 - s * .8, vx: 1.7 + random() * .5, vy: .1, vz: -1.3 - random() * .4, g: 7, life: 2.3, s0: .10, s1: .26, a: .5, c: [.82, .93, .96], k: 1.1, kind: 1, long: 9, in: .1 }); }
    },
    dispose() { silk.dispose(); load.dispose(); },
  };
};
export const life = {
  gulls: [[-34, 36, 70, 30, 9], [-90, 52, 20, 34, 9], [72, 44, 50, 30, 8], [0, 40, 20, 40, 9], [-80, 42, -40, 26, 7], [40, 30, -40, 40, 8]], pigeons: [-100, 32, 14, 3, 10],
  steam: [[-57, 32, 41], [-72, 38, 39], [-115, 40, 31], [-37, 30.6, 36], [-85, 36, 24]],
};
