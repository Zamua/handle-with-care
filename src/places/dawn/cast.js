// The people of the last level's scenes, and what lies about there. A scene places them, everything is made once while the place loads. In any film, with F = K.folk:
//   F.clear(); F.S.cast = { oakley: [x, y, z, yaw], stowe: [x, y, z, yaw] }     who stands where. Fifth number: how fast they walk (metres a second, only the look of it: the scene moves x and z). Leave one out and it is gone
//   names: tock, oakley, baker, child, elder, sailor, singer, dot, derek, stowe (sixth number: how large he is, or undefined; seventh: how far his legs are tucked in, 0 to 1; eighth: TIN if he sits in his soup tin, or nothing)
//   F.S.things = [['bench', x, y, z, yaw, scale, tip, roll], ...]     bench bigkey cup rolls brolly satchel toyboat slippers
//   the teapot hangs at Dennis's side all by itself, with its lid on. F.S.pot = { p: vector, yaw, tilt, roll, lid: 1 } puts it somewhere else, null gives it back
//   F.S.held = ['tock', 'bigkey', [offset], [turn], scale]     what somebody holds in the right hand (Mr Stowe: a cup, by its handle, in his left claw). F.S.mood: how Mr Stowe feels
//   F.S.faces = { oakley: 'wide' }     how somebody looks, else as they are
//   for the camera everybody's head is called e_<name>: look: ['e_oakley', 0, -.1, 0], focus: 'e_oakley'. F.head('oakley') is the same as a point, F.P.oakley.g plays gestures
// With nobody in F.S.cast nothing is drawn
import * as THREE from 'three'; import { Snail } from '../cloud_look.js'; import { Person } from '../works_folk.js'; import { Cast, SMALL } from '../ship/cast.js'; import { Foe } from '../../sim/foes.js';
const { sin, cos, abs, hypot, min, PI } = Math, v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// how Mr Stowe holds his cup: the left claw beside his chin, pointing inwards
const HOLD = { l: [.48, 1.08, .42], e: [.15, -1.2, 0], k: 1 };
export const TIN = 1, NAMES = ['tock', 'oakley', 'baker', 'child', 'elder', 'sailor', 'singer', 'dot', 'stowe', 'derek'];
export class Folk {
  constructor(X) {
    this.X = X; const R = X.R, g = (n, k) => new X.Gear(R, n, k), P = (m, w, tint) => new Person(X, m, w, [0, -50, 0], 0, tint); this.G = { bench: g('bench', 1), bigkey: g('bigkey', 1), cup: g('cup', 8), rolls: g('rolls', 1), brolly: g('brolly', 1), satchel: g('satchel', 1), toyboat: g('toyboat', 1), slippers: g('slippers', 1) };
    this.P = { tock: P('tock', 'tock'), oakley: P('local', 'oakley'), baker: P('baker', 'baker'), child: P('child', 'child'), elder: P('elder', 'elder'), sailor: P('sailor', 'sailor'), singer: P('singer', 'singer', [1, .55, .72, .30]) };
    this.dot = new Snail(X, 'dot', .62); this.dot.P.u.uTint.value.set(.20, .75, 1, .34); this.solo = new Cast(X); for (const n of ['derek', 'crab', 'pot']) this.solo.get(n);
    this.clear();
  }
  clear() { this.S = { cast: {}, things: [], held: null, mood: undefined, pot: null }; }
  // is he drawn at all? Whoever is far from the camera is not, and his head is still where he was seen last
  near(c) { const C = this.X.R.cam.position; return !!c && hypot(C.x - c[0], C.y - c[1], C.z - c[2]) < 75; }
  // the head, as a point: from far away only about where it will be, so that a camera can go there
  head(n, o = v()) { const C = this.S.cast[n]; if (C && !this.near(C)) return o.set(C[0], C[1] + ({ stowe: .8, derek: .75 }[n] || 1.25), C[2]); if (n === 'dot') return this.dot.head(o); if (n === 'stowe' || n === 'derek') { const k = n === 'stowe' ? 'crab' : n; return this.solo[k + '_'] ? this.solo.at(k, o) : o.set(C?.[0] ?? 0, (C?.[1] ?? 0) + (n === 'stowe' ? .8 : .75), C?.[2] ?? 0); } return this.P[n].head(o).add(v(0, .16, 0)); }
  tick(dt, G) {
    const X = this.X, S = this.S, sc = X.mode === 'scene', q = new THREE.Quaternion(), p0 = v(), s0 = v(), C = X.R.cam.position, E = new THREE.Euler(0, 0, 0, 'YXZ'), M = new THREE.Matrix4(), far = c => this.near(c);
    for (const n in this.G) this.G[n].begin();
    for (const [n, x, y, z, yaw, k = 1, tip = 0, roll = 0] of S.things) this.G[n].add(M.compose(p0.set(x, y, z), q.setFromEuler(E.set(tip, yaw, roll)), s0.setScalar(k)));
    for (const n in this.P) { const p = this.P[n], c = S.cast[n]; if (!far(c)) { p.g.on = false; p.g.B.on = false; continue; } if (hypot(p.h.pos.x - c[0], p.h.pos.z - c[2]) > .6 || abs(p.h.pos.y - c[1]) > .3) p.h.yaw = c[3]; p.h.pos.set(c[0], c[1], c[2]); p.yaw = c[3]; const w = c[4] || 0; p.h.vel.set(sin(c[3]) * w, 0, cos(c[3]) * w); if (sc) p.seen = 1; p.g.mood = S.faces?.[n] || 'ok'; p.step(dt, true, sc ? c[3] : undefined); if (S.held && S.held[0] === n) { const h = p.g.B.at('handR'); this.G[S.held[1]].add(M.compose(h.add(v(...S.held[2])), new THREE.Quaternion().setFromEuler(E.set(...S.held[3], 'YXZ')), v(1, 1, 1).multiplyScalar(S.held[4] || 1))); } }
    { const c = S.cast.dot, on = !!far(c); if (on) { this.dot.p.set(c[0], c[1], c[2]); this.dot.yaw = c[3]; } this.dot.step(dt, on); }
    // Derek, Mr Stowe with nothing on, and the teapot: the bodies of level nine
    { const c = far(S.cast.stowe) && S.cast.stowe, d = far(S.cast.derek) && S.cast.derek, D = this.solo; D.S.derek = d ? { p: v(d[0], d[1], d[2]), yaw: d[3], hurry: min(1, d[4] || 0), mood: S.faces?.derek } : null; D.S.crab = c ? { p: v(c[0], c[1], c[2]), yaw: c[3], s: c[5] || SMALL, tuck: c[6] ?? 1, mood: S.mood, tin: c[7], L: S.held?.[0] === 'stowe' ? HOLD : undefined } : null; D.S.pot = S.pot;
      D.step(dt, { hero: G.hero, done: { has: n => n === 'teapot' } }); if (D.pot_?.on && !S.pot) { D.pot_.b.lid.s.setScalar(1); D.pot_.flush(); }
      // by its handle, so the claw comes from his left and the cup stands in front of it
      if (c && S.held?.[0] === 'stowe' && D.crab_) { const k = S.held[4] || 1, y = c[3], h = D.crab_.grip('L', v()), q = S.held[2]; h.x -= cos(y) * .066 * k; h.z += sin(y) * .066 * k; h.y -= .042 * k; this.G[S.held[1]].add(M.compose(h.add(v(...q)), new THREE.Quaternion().setFromEuler(E.set(0, y, 0)), v(1, 1, 1).multiplyScalar(k))); } }
    // the two big brothers, only in the morning
    const N = S.cast.night; if (N && far(N)) { this.duo ??= [['foreman', 0], ['foreman', 1]].map(([t, n]) => { const f = new Foe(G, t, 0, 0, 0, 0, null); f.phase = 0; f.to('enter'); const g = new X.FoeGfx(X.R, f); g.in = 1; if (n) { g.boss && (g.boss.own = false); g.B.u.uTint.value.set(.03, .15, .30, .66); } for (const h of n ? ['houseA', 'houseB', 'houseC'] : ['houseB', 'houseC']) g.b[h]?.s.setScalar(0); return { f, g }; }); this.duo.forEach(({ f, g }, i) => { const a = N[3], d = i ? 2.7 : -2.7; f.G = G; f.pos.set(N[0] + cos(a) * d, N[1], N[2] - sin(a) * d); f.home.copy(f.pos); f.yaw = a + (i ? -.35 : .35); f.s += dt; f.talk = X.ui.sp && X.ui.who === (i ? 'night' : 'foreman') ? .10 + .34 * abs(sin(X.T * 8.5)) : .04; g.B.on = true; g.step(dt, X.fx, G); }); } else if (this.duo) for (const { g } of this.duo) g.B.on = false;
    for (const n in this.G) this.G[n].end();
  }
  dispose() { for (const n in this.G) this.G[n].dispose(); for (const n in this.P) this.P[n].dispose(); this.dot.dispose(); this.solo.dispose(); for (const { g } of this.duo || []) g.dispose(); }
}
export default {
  // Mrs Tock and Dot (the snail) come from other levels, Derek, the small Mr Stowe and the teapot from level nine
  id: 'cast', lend: ['city_models.bin', 'wood_models.bin', 'dawn_models.bin'],
  make(X) { const F = X.folk = new Folk(X); return { who: Object.fromEntries(NAMES.map(n => ['e_' + n, o => F.head(n, o)])), reset() { F.clear(); }, leave() { F.dispose(); X.folk = null; }, tick(dt, G) { F.tick(dt, G); } }; },
};
