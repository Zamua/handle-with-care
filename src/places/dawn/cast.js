// The people of the last level's scenes, and what lies about there. A scene places them, everything is made once while the place loads. In any film, with F = K.folk:
//   F.clear(); F.S.cast = { oakley: [x, y, z, yaw], stowe: [x, y, z, yaw] }     who stands where. Fifth number: how fast they walk (metres a second, only the look of it: the scene moves x and z). Leave one out and it is gone
//   names: tock, oakley, baker, child, elder, sailor, singer, dot, derek, stowe (sixth number: how large he is, or undefined; seventh: how far his legs are tucked in, 0 to 1; eighth: TIN if he sits in his soup tin, or nothing; ninth: how far he lets himself down onto a seat, metres below 0)
//   F.S.things = [['bench', x, y, z, yaw, scale, tip, roll], ...]     bench bigkey cup rolls brolly satchel toyboat slippers
//   the teapot hangs at Dennis's side all by itself, with its lid on. F.S.pot = { p: vector, yaw, tilt, roll, lid: 1 } puts it somewhere else, null gives it back
//   F.S.held = ['tock', 'bigkey', [offset], [turn], scale]     what somebody holds in the right hand (Mr Stowe: a cup, by its handle, in his left claw). F.S.mood: how Mr Stowe feels
//   F.S.faces = { oakley: 'wide' }     how somebody looks, else as they are
//   for the camera everybody's head is called e_<name>: look: ['e_oakley', 0, -.1, 0], focus: 'e_oakley'. F.head('oakley') is the same as a point, F.P.oakley.g plays gestures
//   F.S.tray = { who, k, to: [x, y, z, yaw] }     somebody carries the tray of rolls in both hands and puts it down at `to` (k: 0 carried, 1 it stands there). It is drawn from where the two hands are. let: 0 to 1, they let go of it
// With nobody in F.S.cast nothing is drawn
import * as THREE from 'three'; import { Snail } from '../cloud_look.js'; import { Person } from '../works_folk.js'; import { Cast, SMALL } from '../ship/cast.js'; import { Foe } from '../../sim/foes.js';
const { sin, cos, abs, hypot, min, PI } = Math, v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// how Mr Stowe holds his cup: the left claw beside his chin, pointing inwards
const HOLD = { l: [.48, 1.08, .42], e: [.15, -1.2, 0], k: 1 };
// how a tray is held: by its short sides, the fingers under it, the thumbs on top. hold: where his hands take it, from the middle of the tray (to his left; the other hand the same way round). down: the same once it stands on the table, where no finger fits under it: the hands flat against its sides. ahead, up: where it is before his belly
const TRAY = { s: .8, hold: [.262, -.028, -.03], down: [.282, .064, -.03], ahead: .50, up: .93, in: .55, fing: .18, thumb: .35 };
// and his other claw while he sits in a chair: before his lap, clear of the chair's arm
const LAP = { l: [-.34, .84, .50], e: [.15, .9, 0], k: 1 };
export const TIN = 1, NAMES = ['tock', 'oakley', 'baker', 'child', 'elder', 'sailor', 'singer', 'dot', 'stowe', 'derek'];
export class Folk {
  constructor(X) {
    this.X = X; const R = X.R, g = (n, k) => new X.Gear(R, n, k), P = (m, w, tint) => new Person(X, m, w, [0, -50, 0], 0, tint); this.G = { bench: g('bench', 1), bigkey: g('bigkey', 1), cup: g('cup', 8), rolls: g('rolls', 1), brolly: g('brolly', 1), satchel: g('satchel', 1), toyboat: g('toyboat', 1), slippers: g('slippers', 1) };
    this.P = { tock: P('tock', 'tock'), oakley: P('local', 'oakley'), baker: P('baker', 'baker'), child: P('child', 'child'), elder: P('elder', 'elder'), sailor: P('sailor', 'sailor'), singer: P('singer', 'singer', [1, .55, .72, .30]) };
    this.dot = new Snail(X, 'dot', .62); this.dot.P.u.uTint.value.set(.20, .75, 1, .34); this.solo = new Cast(X); for (const n of ['derek', 'crab', 'pot']) this.solo.get(n);
    this.clear();
  }
  clear() { this.S = { cast: {}, things: [], held: null, tray: null, mood: undefined, pot: null }; }
  // before he moves: where the tray should be, and his hands at its sides
  carry(p, dt) {
    const T = this.S.tray, g = p.g, h = p.h, H = g.H, k = T.k || 0, t = this.X.T, w = h.vel.length(), y = h.yaw, W = this.tr ??= { at: v(), q: new THREE.Quaternion(), a: v(), b: v(), c: v(), e: new THREE.Euler(0, 0, 0, 'YXZ'), to: v(), qt: new THREE.Quaternion(), M: new THREE.Matrix4(), t: [new THREE.Quaternion(), new THREE.Quaternion()], side: new THREE.Quaternion(), h: v(), pin: [0, 1].map(() => [new THREE.Quaternion(), new THREE.Quaternion()]) };
    W.q.setFromEuler(W.e.set(sin(t * 5.1) * .012 * w, y, sin(t * 3.7) * .018 * w)); W.at.set(sin(y) * TRAY.ahead, TRAY.up + sin(t * 7.4) * .006 * w, cos(y) * TRAY.ahead).add(h.pos);
    if (T.to) { W.to.set(T.to[0], T.to[1], T.to[2]); W.qt.setFromEuler(W.e.set(0, T.to[3], 0)); W.at.lerp(W.to, k); W.at.y += sin(PI * k) * .03; W.q.slerp(W.qt, k); }
    const j = k * k * (3 - 2 * k), l = T.let || 0; W.h.set(...TRAY.hold).lerp(W.a.set(...TRAY.down), j);
    for (const [i, n, x] of [[0, 'L', 1], [1, 'R', -1]]) {
      if (l >= 1) { g.reach(null, n); continue; }
      // in his own frame: the palm looks up, the fingers go in under the tray and a little ahead. The back of his left hand is x, of his right hand its palm
      const c = Math.cos(TRAY.in), s = sin(TRAY.in); W.a.set(-x * c, 0, s); W.b.set(0, -x, 0); W.t[i].setFromRotationMatrix(W.M.makeBasis(W.b, W.c.crossVectors(W.a, W.b), W.a)).slerp(W.side, j); H[n].M.forEach(([, a], m) => W.pin[i][m].setFromAxisAngle(a, m ? TRAY.thumb * (1 - l) : TRAY.fing * (1 - j)));
      g.reach(W.a.set((W.h.x + .05 * l) * x, W.h.y + .10 * l, W.h.z - .16 * l).applyQuaternion(W.q).add(W.at), n, W.t[i], false, W.pin[i]); if (!T.was) g.rch[n].w = 1;
    }
    T.was = 1; // side: both palms to each other, the thumbs up, which is no turn at all
  }
  // after it: the tray lies in the hands where they really are
  tray(p, add) {
    const T = this.S.tray, W = this.tr, g = p.g, k = T.let ? 1 : (T.k || 0) ** 3, [A, B] = ['L', 'R'].map((n, i) => (i ? W.b : W.a).copy(g.H[n].palm).applyMatrix4(g.b['hand' + n].w)), x = v().subVectors(A, B).normalize(), z = v(0, 0, 1).applyQuaternion(W.q), y = v().crossVectors(z, x).normalize(); z.crossVectors(x, y); const q = new THREE.Quaternion().setFromRotationMatrix(W.M.makeBasis(x, y, z)), at = v().addVectors(A, B).multiplyScalar(.5).addScaledVector(y, -W.h.y).addScaledVector(z, -W.h.z);
    if (T.to) { at.lerp(W.to.set(T.to[0], T.to[1], T.to[2]), k); q.slerp(W.qt, k); } W.now = { at, q }; add(W.M.compose(at, q, v(TRAY.s, TRAY.s, TRAY.s)));
  }
  // is he drawn at all? Whoever is far from the camera is not, and his head is still where he was seen last
  near(c) { const C = this.X.R.cam.position; return !!c && hypot(C.x - c[0], C.y - c[1], C.z - c[2]) < 75; }
  // the head, as a point: from far away only about where it will be, so that a camera can go there
  head(n, o = v()) { const C = this.S.cast[n]; if (C && !this.near(C)) return o.set(C[0], C[1] + ({ stowe: .8, derek: .75 }[n] || 1.25), C[2]); if (n === 'dot') return this.dot.head(o); if (n === 'stowe' || n === 'derek') { const k = n === 'stowe' ? 'crab' : n; return this.solo[k + '_'] ? this.solo.at(k, o) : o.set(C?.[0] ?? 0, (C?.[1] ?? 0) + (n === 'stowe' ? .8 : .75), C?.[2] ?? 0); } return this.P[n].head(o).add(v(0, .16, 0)); }
  tick(dt, G) {
    const X = this.X, S = this.S, sc = X.mode === 'scene', q = new THREE.Quaternion(), p0 = v(), s0 = v(), C = X.R.cam.position, E = new THREE.Euler(0, 0, 0, 'YXZ'), M = new THREE.Matrix4(), far = c => this.near(c);
    for (const n in this.G) this.G[n].begin();
    for (const [n, x, y, z, yaw, k = 1, tip = 0, roll = 0] of S.things) this.G[n].add(M.compose(p0.set(x, y, z), q.setFromEuler(E.set(tip, yaw, roll)), s0.setScalar(k)));
    for (const n in this.P) { const p = this.P[n], c = S.cast[n]; if (!far(c)) { p.g.on = false; p.g.B.on = false; continue; } if (hypot(p.h.pos.x - c[0], p.h.pos.z - c[2]) > .6 || abs(p.h.pos.y - c[1]) > .3) p.h.yaw = c[3]; p.h.pos.set(c[0], c[1], c[2]); p.yaw = c[3]; const w = c[4] || 0; p.h.vel.set(sin(c[3]) * w, 0, cos(c[3]) * w); if (sc) p.seen = 1; p.g.mood = S.faces?.[n] || 'ok'; const tr = S.tray?.who === n; if (tr) this.carry(p, dt); p.step(dt, true, sc ? c[3] : undefined); if (tr) this.tray(p, m => this.G.rolls.add(m)); if (S.held && S.held[0] === n) { const h = p.g.B.at('handR'); this.G[S.held[1]].add(M.compose(h.add(v(...S.held[2])), new THREE.Quaternion().setFromEuler(E.set(...S.held[3], 'YXZ')), v(1, 1, 1).multiplyScalar(S.held[4] || 1))); } }
    { const c = S.cast.dot, on = !!far(c); if (on) { this.dot.p.set(c[0], c[1], c[2]); this.dot.yaw = c[3]; } this.dot.step(dt, on); }
    // Derek, Mr Stowe with nothing on, and the teapot: the bodies of level nine
    { const c = far(S.cast.stowe) && S.cast.stowe, d = far(S.cast.derek) && S.cast.derek, D = this.solo; D.S.derek = d ? { p: v(d[0], d[1], d[2]), yaw: d[3], hurry: min(1, d[4] || 0), mood: S.faces?.derek } : null; D.S.crab = c ? { p: v(c[0], c[1], c[2]), yaw: c[3], s: c[5] || SMALL, tuck: c[6] ?? 1, mood: S.mood, tin: c[7], high: c[8], L: S.held?.[0] === 'stowe' ? HOLD : undefined, R: c[8] ? LAP : undefined } : null; D.S.pot = S.pot;
      D.step(dt, { hero: G.hero, done: { has: n => n === 'teapot' && !G.bout } }); if (D.pot_?.on && !S.pot) { D.pot_.b.lid.s.setScalar(1); D.pot_.flush(); }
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
