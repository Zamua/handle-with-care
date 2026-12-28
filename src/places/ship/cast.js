// Who has a body only for the scenes of the great ship: Derek, Mr Stowe with nothing on, the teapot that hangs at Dennis's side, and the small gold key. The scenes (film.js) write into S, and from there it is drawn.
import * as THREE from 'three'; import { Stowe } from '../../gfx/stowe.js'; import { Voice } from '../../gfx/voice.js'; import { Face } from '../../gfx/face.js'; import { eu, damp, Spring } from '../../gfx/pose.js'; import { Tin, WORN, OUT } from '../../gfx/tin.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q4 = THREE.Quaternion, { sin, cos, min, max, abs, PI } = Math, v = (x = 0, y = 0, z = 0) => new V3(x, y, z), qe = (x, y, z, o = 'YXZ') => new Q4().setFromEuler(new THREE.Euler(x, y, z, o)), M = new M4(), one = v(1, 1, 1), UP = v(0, 1, 0);
// where the teapot hangs on Dennis, and how large it is against the one that is modelled
export const POT = .46, SIDE = [v(.235, -.115, .02), qe(0, -1.35, .10)], SMALL = .62;
// KNOB: the knob of the teapot's lid over the lid's own middle, in metres
const KNOB = .068, WEE = 1e-3, P0 = v(), P1 = v(), S0 = v(), Q0 = new Q4(), Q1 = new Q4(), IN = new M4(), BODY = new M4();
// with the rocket board on Hob's back it hangs from the board's nose instead: straight down, but always clear of the board and of Dennis under it, so it swings out behind when Hob leans into a run. K: the rocket, out: its place
const NOSE = v(0, .05, .70), DROP = 1.03, X0 = v(), Y0 = v(), Z0 = v(), N0 = v(), QB = new Q4();
export function nose(K, s, sway, roll, out) {
  N0.set(0, 1, 0).applyQuaternion(K.Q); Y0.copy(UP); const c = -N0.y; if (c < .62) { Y0.addScaledVector(N0, c).normalize().multiplyScalar(.785).addScaledVector(N0, -.62); } X0.set(0, 0, 1).applyQuaternion(K.Q); X0.addScaledVector(Y0, -X0.dot(Y0)).normalize(); Z0.crossVectors(X0, Y0);
  QB.setFromRotationMatrix(out.makeBasis(X0, Y0, Z0)).multiply(qe(sway, 0, roll)); X0.copy(NOSE).multiplyScalar(K.size).applyQuaternion(K.Q).add(K.P).addScaledVector(Y0.set(0, 1, 0).applyQuaternion(QB), -DROP * s); return out.compose(X0, QB, Z0.setScalar(s));
}
// a sea anemone: sways all the time like something in the water, speaks slowly, and his ten arms follow late
class Derek {
  constructor(R) { this.B = new X_.Body(R, 'derek'); this.V = new Voice('derek'); this.F = new Face(this.B.b, { k: .8, s: .8, wide: .30 }); this.T = 0; this.lag = [new Spring(18, 3.4), new Spring(18, 3.4)]; this.look = 0; }
  step(dt, ui, { look = 0, hurry = 0, bow = 0, mood } = {}) {
    const T = this.T += dt, b = this.B.b, V = this.V, E = (n, x, y = 0, z = 0) => eu(b[n].q, x, y, z); V.step(dt, ui); this.F.rest = mood; this.F.step(dt, ui, 'derek', V); this.look = damp(this.look, look, 3, dt); const s = sin(T * (.9 + hurry * 3)), c = cos(T * (.7 + hurry * 2.4)), n = V.nod * .5 + V.beat.x * .10, sx = this.lag[0].step(n + bow, dt), sz = this.lag[1].step(s * .10 + V.tilt * .5, dt);
    E('stalk1', c * .03 + bow * .10 + hurry * .16, this.look * .2, s * .05); E('stalk2', n * .5 + bow * .45 - hurry * .10, this.look * .3, sin(T * .9 - .7) * .06); E('head', n * .7 + bow * .35 + sin(T * 1.3) * .015, this.look * .5 + V.turn * .35, V.tilt * .7 + sin(T * .9 - 1.4) * .05); E('tie', -n * .3, 0, sin(T * 1.1) * .04);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + .16, w = sin(T * 1.25 - a * 1.4) * .16 + V.mouth * .10 * sin(T * 9 + i), o = .06 + .10 * sin(T * .6 + i * 2.2) + V.up * .25; E('t' + i, cos(a) * (w + o) - sx * .55, 0, -sin(a) * (w + o) - sz * .9); } this.B.flush();
  }
}
let X_ = null;
export class Cast {
  constructor(X, G) { this.X = X_ = X; this.clear(); }
  get(n) { const X = this.X; if (this[n + '_'] !== undefined) return this[n + '_']; const has = X.models[{ pot: 'potside', key: 'goldkey' }[n] || n]; return this[n + '_'] = !has ? null : n === 'derek' ? new Derek(X.R) : n === 'crab' ? new Stowe(X.R, 'crab') : new X.Body(X.R, n === 'pot' ? 'potside' : 'goldkey'); }
  // derek { p, yaw, look, hurry, bow, mood }, crab { p, yaw, s, look, mood, shut (his eyes), curl (made small), tuck, up, high (metres, on tiptoe), nod, tail (how far it is stretched out and down), tin (0 to 1, he sits in the soup tin), L and R (his claws) }. tin alone: { p, yaw }, held out by somebody
  // a claw: see hold() in src/gfx/stowe.js
  // pot { p, yaw, lid, tilt }, lid: 'L' (its lid hangs from that claw), key { p, q, k, held: 'R' }: not there as long as p is missing
  clear() { this.S = { derek: null, crab: null, pot: null, key: { p: v(), on: false, q: new Q4() } }; }
  at(n, o) { const B = n === 'pot' ? this.pot_ : this[n + '_']?.B; if (!B) return o; return n === 'pot' ? B.at('root', o).add(v(0, .22, 0)) : n === 'derek' ? B.at('head', o).add(v(0, .10, 0)) : B.at('head', o).add(v(0, .10, 0)); }
  step(dt, G) {
    const X = this.X, S = this.S, ui = X.ui; let d = S.derek, c = S.crab, p = S.pot, k = S.key;
    const D = d || this.derek_ ? this.get('derek') : null; if (D) { D.B.on = !!d; if (d) { D.B.root.compose(d.p, new Q4().setFromAxisAngle(UP, d.yaw), one); D.step(dt, ui, d); } }
    const C = c || this.crab_ ? this.get('crab') : null; if (C) { C.B.on = !!c; if (c) { const s = c.s ?? SMALL; C.B.root.compose(c.p, qe(c.pitch || 0, c.yaw, c.roll || 0), v(s, s, s)); C.step(dt, ui, { mood: c.mood, look: c.look, tuck: c.tuck, ride: c.ride, up: c.up, high: (c.high || 0) / s }); this.naked(C, c); for (const n of ['L', 'R']) if (c[n]?.k > 0) C.hold(n, c[n]); if (c.L?.k > 0 || c.R?.k > 0) C.B.flush(); } }
    // the soup tin: held out by somebody, and then on him
    { const o = S.tin, w = c?.tin || 0, on = !!(o || w), t = on ? this.tin_ ??= new Tin(X.R) : this.tin_; if (t) t.on = on; if (on) { if (w) BODY.copy(C.B.b.chest.w).multiply(IN.makeTranslation(0, -C.B.b.chest.r.y, 0)).multiply(WORN); if (o) IN.compose(o.p, qe(o.tilt || 0, o.yaw, 0), v(SMALL, SMALL, SMALL)).multiply(OUT); if (!w) BODY.copy(IN); else if (o && w < 1) { BODY.decompose(P0, Q0, S0); IN.decompose(P1, Q1, S0); BODY.compose(P1.lerp(P0, w), Q1.slerp(Q0, w), S0); } t.put(BODY); } }
    // the teapot: at his side from the moment he has it until it stands on the floor of the glass hall
    const side = !p && G.done.has('teapot') && !G.done.has('given') && X.hob.show && !X.act.den && !X.act.pot9, P = side || p || this.pot_ ? this.get('pot') : null; if (P) {
      P.on = !!(side || p); if (P.on) { const b = P.b; if (p) { P.root.compose(p.p, qe(p.tilt || 0, p.yaw || 0, p.roll || 0), v(POT, POT, POT)); b.strap.s.setScalar(1e-4); b.lid.s.setScalar(p.lid ? 1 : 1e-4); b.lid.o.set(0, 0, 0);  } else { const T = X.T, H = G.hero; this.sw = damp(this.sw || 0, min(1, Math.hypot(H.vel.x, H.vel.z) / 7), 6, dt); const a = sin(T * 11) * .10 * this.sw, c = sin(T * 2.2) * .03, K = X.hob.rocket; if (K?.back && K.k >= 1) nose(K, POT * .62, a, c, P.root); else P.root.copy(X.hob.b.dennis.w).multiply(M.compose(SIDE[0], SIDE[1].clone().multiply(qe(a, 0, c)), v(POT, POT, POT).multiplyScalar(.72))); b.strap.s.setScalar(1); b.lid.s.setScalar(1e-4); } b.lid.loose = S.lid && c ? (this.lidM ??= new M4()).compose(C.grip(S.lid, P0).addScaledVector(UP, -KNOB), qe(0, c.yaw, 0), v(POT, POT, POT)) : null; P.flush(); }
    }
    const K = k.on || this.key_ ? this.get('key') : null; if (K) { K.on = k.on; if (k.on) { const s = k.k || 1.3; if (k.held && c) { C.grip(k.held, k.p).y -= .016 * s; k.q.copy(qe(sin(X.T * 2.1) * .05, c.yaw + (k.turn || 0), sin(X.T * 1.7) * .07)); } K.root.compose(k.p, k.q, v(s, s, s)); K.flush(); } }
  }
  // what is his own as long as he has nothing on: he makes himself small, and his eyes may be shut
  naked(C, c) {
    const j = C.B.b, T = this.X.T, k = this.curl = c.curl ?? 0, s = this.shut = c.shut ?? 0; j.tail.q.setFromEuler(new THREE.Euler(.25 * k + sin(T * 1.4) * .05, sin(T * 1.1) * .10, 0)); const add = (n, x, y = 0, z = 0) => j[n]?.q.multiply(qe(x, y, z));
    if (k) { add('chest', .34 * k); add('head', .16 * k); for (const [n, x] of [['L', 1], ['R', -1]]) { add('arm' + n, -.30 * k, x * -.50 * k, 0); add('fore' + n, -.55 * k, x * -.7 * k, 0); add('eye' + n, .30 * k, 0, x * -.12 * k); } }
    if (s) for (const n of ['lidL', 'lidR']) j[n].q.slerp(qe(1.25, 0, 0), s); if (c.nod) add('head', c.nod); if (c.tail) add('tail', -.5 * c.tail); const w = max(WEE, 1 - (c.tin || 0)); for (const n of ['tail', 'leg2L', 'leg2R']) j[n].s.setScalar(w); C.B.flush();
  }
  dispose() { this.tin_?.dispose(); this.derek_?.B.dispose(); this.crab_?.B.dispose(); this.pot_?.dispose(); this.key_?.dispose(); }
}
