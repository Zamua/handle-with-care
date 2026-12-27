// Catching the train. The grind rail beside the track stands on the mountain, Hob comes down it faster than the train goes and has to jump across onto the last wagon. Too early or too late, and he is back a few seconds before the jump.
// The train stands still in the numbers and the mountain goes past it (24 m/s towards +z), so there are two ways to say where the rail is: PATH is where Hob is, seen from the train; ground() is the same line as it stands on the mountain.
import * as THREE from 'three'; import { Rail } from '../sim/game.js';
const V3 = THREE.Vector3, { PI, min, max, abs } = Math, DECK = 300, a = new V3();
// run: the pace of the mountain, v: how much faster than the train he is, again: metres down the line where he starts after a miss, up: how he leaves the rail, air: seconds until he is down at the height of the wagon, to: where across the wagon he aims, side: how fast he can fly across at most, steer: what the stick adds in the air (m/s2), low: below this he has missed it, white: seconds until he is put back
export const CATCH = { run: 24, v: 17, again: 36, up: 8.6, air: .97, to: -.5, side: 7.2, steer: 6, low: DECK - 1.3, white: .62 };
const PATH = [[-25, 327, 188], [-21.5, 319.5, 162], [-15, 311.5, 134], [-9.4, 306.4, 112], [-7.4, 304.8, 98], [-7.1, 304.5, 86], [-7.7, 304.4, 77], [-10.4, 304.4, 67], [-15, 304.8, 56], [-21, 305.4, 46]];
export const line = G => {
  const r = G.rails.find(r => r.id === 'line'); if (!r || r.ground) return r; const n = new Rail(PATH, 'line'); r.c = n.c; r.len = n.len; r.n = n.n; r.pt = n.pt; r.free = true; G.obst = G.obst.filter(o => o.r !== r);
  // the same line on the mountain, at the moment he is at its beginning
  const k = CATCH.run / CATCH.v; r.ground = (s, o = new V3()) => { r.at(s, o); o.z -= s * k; return o; }; r.dir = (s, o = new V3()) => { const s0 = max(0, min(r.len - 1, s - .5)); r.ground(s0 + 1, o).sub(r.ground(s0, a)); return o.normalize(); }; return r;
};
// how far the mountain has gone past since he was at the beginning of the line
export const past = S => S.hop ? S.hop.m : S.past ?? 0;
export function start(G, S, first) {
  const H = G.hero, r = line(G), s = first ? 1 : CATCH.again; H.lock = false; H.vel.set(0, 0, 0); H.ride(r, s); H.rail.v = CATCH.v; r.at(s, H.pos); const d = r.dir(s, a); H.yaw = Math.atan2(d.x, d.z); H.safe.set(0, DECK + .02, 76); H.safeYaw = PI;
  S.hop = { st: 'rail', t: 0, m: s / CATCH.v * CATCH.run, n: first ? 0 : (S.hop?.n || 0) }; G.emit(first ? 'train' : 'again', {});
}
// before he moves
export function before(G, S, dt, I) {
  const q = S.hop, H = G.hero, r = line(G); if (r) r.off = 1e9; if (!q) return; q.t += dt; q.m += CATCH.run * dt; H.inv = max(H.inv, .2); I.melee = I.throw = I.dodge = I.crouch = I.aim = I.fire = I.blow = I.grip = false;
  if (q.st === 'rail' && H.rail) {
    H.rail.v = CATCH.v; q.m = H.rail.s / CATCH.v * CATCH.run; if (!I.jump) return; I.jump = I.held = false;
    H.rail = null; H.leave('long'); H.jumps = 2; H.vel.set(min(CATCH.side, (CATCH.to - H.pos.x) / CATCH.air), CATCH.up, -CATCH.v); H.yaw = Math.atan2(H.vel.x, H.vel.z); q.st = 'leap'; q.t = 0; H.emit('jump', { kind: 'long' }); G.emit('leapt', {});
  } else if (q.st !== 'rail') { if (q.st === 'leap') { H.vel.x += I.x * CATCH.steer * dt; H.vel.z += I.z * CATCH.steer * dt; } I.x = I.z = 0; I.jump = I.held = false; if (q.st === 'leap' && H.pos.z < 60) H.edgeT = .1; if (q.st === 'miss') { H.vel.set(0, 0, 0); H.pos.z += CATCH.run * dt; } }
}
// after he has moved
export function after(G, S, dt) {
  const q = S.hop, H = G.hero, p = H.pos; if (!q) return;
  if (q.st === 'miss') { p.y = max(p.y, 297.2); if (q.t > CATCH.white) start(G, S, false); return; }
  // the end of the rail throws him off
  if (q.st === 'rail') { if (H.rail) return; q.st = 'leap'; q.t = 0; H.jumps = 2; H.kind = 'long'; H.vel.set(-2, 4, -8); }
  const edge = H.st === 'ground' && p.y < DECK + .5 && p.x < -3 && p.z < 58; if (edge) { H.leave('fall'); H.jumps = 2; }
  if (H.cling || H.st === 'ground' && p.y > DECK - .3) { S.past = q.m; S.hop = null; const k = G.checks.find(c => c.id === 'wagon'); if (k && G.check !== k) { G.check = k; G.emit('check', { id: k.id }); } G.emit('caughtit', { p: p.clone() }); return; }
  // against the wall of the house on the next wagon, or on the narrow edge under it: off again
  if ((edge || H.wallN && H.wallN[0] < -.5 && p.x < -2.8) && !q.bump) { q.bump = true; H.vel.set(-4.5, 3, -4); G.emit('bonk', { p: p.clone() }); }
  if (p.y < CATCH.low) { q.st = 'miss'; q.t = 0; q.n++; H.lock = true; H.st = 'air'; G.stats.falls++; G.emit('missed', { p: p.clone(), n: q.n }); }
}
// where the posts of the rail stand on the mountain: every 13 m, on the far side from the train, as deep as the slope goes down there (hs in bake/snow_train.py)
export const posts = r => { const L = [], n = Math.floor(r.ground(0, new V3()).z - r.ground(r.len, new V3()).z) / 13 | 0; for (let i = 0; i <= n; i++) { const on = r.ground(min(r.len, r.len * i / n + .01), new V3()), x = on.x - 1.35; L.push({ on, x, y: 297.1 + min(0, x + 8) * .9 - 2.4 }); } return L; };
