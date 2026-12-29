// Something held with the light out of his wrench and dragged for as long as the button is down: a tree, a leaning house, a clamp. A place calls pull() or haul() in its `before`, in every step in which the thing is in reach, and moves it by the seconds it gets back; Game.step calls pulling() after that. What it looks like: gfx/pull.js and gfx/whip.js, for every place the same
import { Vector3 } from 'three'; import { turn } from './hero.js';
const { min, max, sin, cos, atan2, hypot } = Math, sm = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// seconds from the press: when the light leaves the wrench, when it is there, when it is tight and the thing begins to come. least: also a tap goes that far, then he lets go. beat: from one heave to the next. calm: after it no blow and no shot comes out of the same press
export const PULL = { out: .15, hit: .24, tight: .36, least: .34, beat: .64, calm: .14 };
// how hard he hauls at the moment u (0 to 1) of a heave, and how fast the thing comes then, 1 on average
export const strain = u => sm(0, .38, u) * (1 - sm(.62, 1, u)), rate = s => (.25 + .75 * s) / .715;
const able = H => !H.dead && !H.lock && !H.thrown && !H.m && !H.dodge && !H.turn && !H.hook && !H.rail && !H.cling && (rides(H) || H.st === 'ground' && !(H.stun > 0));
// on a board his feet and the boost stay his own, and a blow's daze stands still there (hero.js counts it down only on foot)
const rides = H => !!(H.seat || H.board), quiet = I => { I.melee = I.throw = I.blow = I.more = false; }, hush = (I, H) => { quiet(I); if (!rides(H)) I.fire = I.act = false; };
// id: which thing, p: where the light takes hold of it, k: how far it has come (0 to 1). auto: he holds on by himself, without a button. walk: he may go slowly while he holds it. stuck: it holds but doesn't give, he gets no seconds for it (H.pull.s, 0 to 1, is how hard he hauls right now: let the thing shake with it). push: it goes away from him, so he leans into it with the light instead of hauling (what a place says on the screen has to fit: Hold to push)
export function haul(G, dt, I, id, p, k = 0, { auto = false, walk = false, stuck = false, push = false } = {}) {
  const H = G.hero; let q = H.pull; if (!auto && I.grip) hush(I, H); if (q && q.id !== id) return 0;
  if (!q) { if (!auto && !I.grip || !able(H)) return 0; q = H.pull = { id, p: p.clone(), t: 0, h: 0, s: 0, k, auto, held: false, line: null, push }; H.emit('pull', { p: q.p }); }
  q.p.copy(p); q.k = k; q.walk = walk; q.near = true; return q.held && !stuck && (auto || I.grip) ? dt * rate(q.s) : 0;
}
// the same with the words on the screen, for a point he has to be near to (r metres; h: how far above it the words float; tag: where, if not over p itself). The same p every time (or an id), or he lets go and takes hold anew
export function pull(G, dt, I, { p, r = 9, k = 0, id = p, push = false, tag = p, say = push ? 'Hold to push' : 'Hold to pull', h, ...o }) {
  const H = G.hero; if (H.pos.distanceTo(p) > r || !able(H) && !H.pull) return 0; G.near = { k: 'part', say, i: 'pull', p: tag, h }; return haul(G, dt, I, id, p, k, { push, ...o });
}
export function pulling(G, dt, I) {
  const H = G.hero, q = H.pull; if (!q) { if (H.calm > 0) { if (!I.grip) H.calm -= dt; quiet(I); } return; }
  const near = q.near, v = H.vel; q.near = false; q.t += dt;
  if (!near || !able(H) || !rides(H) && (I.jump || I.dodge) || !q.auto && !I.grip && q.t >= PULL.least) { H.pull = null; H.calm = q.auto ? 0 : PULL.calm; H.emit('pulled', { p: q.p, held: q.held }); if (!q.auto) hush(I, H); return; }
  if (!q.line && q.t > PULL.out - .08) q.line = { p: q.p }; q.held = q.t >= PULL.tight; if (q.held) { if (!q.h || q.h >= PULL.beat) { q.h %= PULL.beat; H.emit('heave', { p: q.p }); } q.h += dt; q.s = strain(min(1, q.h / PULL.beat)); }
  if (!q.auto) hush(I, H); if (q.auto || rides(H)) return;
  // he stands fast, with his face to it
  const yaw = atan2(q.p.x - H.pos.x, q.p.z - H.pos.z); I.crouch = false; if (q.walk) { I.x *= .5; I.z *= .5; I.face = yaw; return; }
  I.x = I.z = 0; const f = Math.exp(-14 * dt); v.x *= f; v.z *= f; H.yaw = turn(H.yaw, yaw, dt * 16);
}
