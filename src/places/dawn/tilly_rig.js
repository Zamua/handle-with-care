// Big Tilly's bones (bake/tilly.py). Pure numbers, no page: the rules use it too, because Hob rides and climbs on her.
// She has two ways of being. Upright (stand 1): a tower from the waist up, on a spot in the sea, with two arms whose hands go where they are told. Swimming and leaping (stand 0): her back bone lies along the way she has swum: the head leads, everything behind it comes through the same spots later, through the air as well. Everything small has its own say: jaw, throat, lids, brows, flippers.
import * as THREE from 'three';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { sin, cos, min, max, abs, hypot, atan2, asin, exp, PI } = Math, v = (x = 0, y = 0, z = 0) => new V3(x, y, z), clamp = (x, l = 0, h = 1) => min(h, max(l, x)), UP = v(0, 1, 0), X1 = v(1, 0, 0), Z1 = v(0, 0, 1), DOWN = v(0, -1, 0), a_ = v(), b_ = v();
export const damp = (a, b, k, dt) => b + (a - b) * exp(-k * dt), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// from the tail to the nose: where each bone of the back rests (z). NOSE: how far her nose is ahead of the head's bone
export const SP = [['tail3', -190], ['tail2', -165], ['tail1', -138], ['tail0', -110], ['hip', -80], ['s1', -52], ['s2', -24], ['chest', 6], ['neck0', 34], ['neck1', 50], ['neck2', 66], ['head', 82]], NOSE = 44, HEAD = 82, N = SP.length, CH = 7, TA = 4, WAIST = 5;
// her arms: upper arm, forearm, from the wrist to the first and the second joint of the fingers
export const ARM = { a: 54, b: 52, fa: 22.5, fb: 15, tip: 13 }, SHOULDER = 62;       // SHOULDER: how far out they begin (the bone; the arm itself 6 further)
// the islands: 0 on her left shoulder, 1 on her head, 2 on her right shoulder. At: chest frame standing, chest frame swimming; the head's frame for the crown
export const ISLES3 = [{ up: [62, 0, 35], flat: [62, 27, 16] }, { head: [0, 18, 12] }, { up: [-62, 0, 35], flat: [-62, 27, 16] }];
// her body along her back bone: z, half width, up, down, and the z and the name of the bone that carries the piece from here to the next line
export const BODY = [[-52, 61, 31, 36, -52, 's1'], [-24, 68, 34, 39, -24, 's2'], [6, 72, 34, 38, 6, 'chest'], [24, 62, 31, 33, 6, 'chest'], [34, 50, 26, 28, 34, 'neck0'], [50, 37, 21, 24, 50, 'neck1'], [66, 28, 18, 21, 66, 'neck2'], [82, 22, 17, 17, 82, 'head'], [106, 24, 17, 15, 82, 'head'], [126, 14, 7, 8, 82, 'head']];
const EYE = [18, 12, 104], LOOK = [.4229, -.0201, .9060], RAD = PI / 180;
// how steep each piece of her back stands when she is upright (from the waist up), and when her head hangs forward between her shoulders
const TALL = [84, 86, 83, 86, 82, 72].map(x => x * RAD), HANG = [84, 86, 80, 2, -10, -16].map(x => x * RAD), LEG = [70, 34, 6, -8, 0].map(x => x * RAD);
// where she has been and where she is about to go, by metres. at(s) beyond either end goes straight on
export class Way {
  constructor() { this.P = []; this.S = []; }
  clear() { this.P.length = this.S.length = 0; return this; }
  add(p) { const n = this.P.length, l = n ? this.P[n - 1].distanceTo(p) : 0; if (n && l < .05) return this; this.P.push(p.clone()); this.S.push(n ? this.S[n - 1] + l : 0); return this; }
  get end() { return this.S.at(-1) || 0; }
  // forget everything after s, then go on through these points in a soft curve
  cut(s) { const e = this.at(s, v()); let i = this.S.findIndex(x => x >= s); if (i < 0) i = this.S.length; this.P.length = this.S.length = max(1, i); return this.add(e); }
  through(L) { const n = this.P.length, A = [this.P[max(0, n - 4)] || L[0], this.P[n - 1] || L[0], ...L]; A.push(A.at(-1).clone().multiplyScalar(2).sub(A.at(-2))); if (!n) this.add(A[1]); const t = [0]; for (let i = 1; i < A.length; i++) t.push(t[i - 1] + max(.1, A[i].distanceTo(A[i - 1])) ** .5); const o = v(); for (let i = 1; i < A.length - 2; i++) { const k = max(2, Math.ceil(A[i].distanceTo(A[i + 1]) / 3)); for (let j = 1; j <= k; j++) { const T = t[i] + (t[i + 1] - t[i]) * j / k; for (const c of ['x', 'y', 'z']) { const L_ = (a, b, x, y) => a + (b - a) * (T - x) / (y - x), p = q => A[q][c], a1 = L_(p(i - 1), p(i), t[i - 1], t[i]), a2 = L_(p(i), p(i + 1), t[i], t[i + 1]), a3 = L_(p(i + 1), p(i + 2), t[i + 1], t[i + 2]), b1 = L_(a1, a2, t[i - 1], t[i + 1]), b2 = L_(a2, a3, t[i], t[i + 2]); o[c] = L_(b1, b2, t[i], t[i + 1]); } this.add(o); } } return this; }
  at(s, o) { const { P, S } = this, n = P.length; if (!n) return o.set(0, 0, 0); if (n === 1) return o.copy(P[0]); let a = 0, b = n - 1; if (s >= S[b]) a = b - 1; else if (s <= 0) b = 1; else while (b - a > 1) { const m = (a + b) >> 1; if (S[m] <= s) a = m; else b = m; } b = a + 1; const k = (s - S[a]) / max(1e-6, S[b] - S[a]); return o.copy(P[a]).lerp(P[b], k); }
  // throws away what lies further back than anybody needs. Gives by how much all the numbers shrink
  trim(s) { let i = 0; while (i < this.S.length - 2 && this.S[i + 1] < s) i++; if (i < 40) return 0; const d = this.S[i]; this.P.splice(0, i); this.S.splice(0, i); for (let j = 0; j < this.S.length; j++) this.S[j] -= d; return d; }
}
// how she holds herself. free: 0 lies on her way, 1 goes where the angles say
export const REST = () => ({ stand: 0, lean: 0, side: 0, wring: 0, neck: 0, lift: 0, nyaw: 0, nod: 0, turn: 0, cock: 0, tail: 0, tup: 0, tyaw: 0, tcurl: 0, jaw: 0, throat: 0, lid: .42, low: .1, brow: 0, swim: 1, flap: .3, spread: 0, roll: 0, twist: 0, dy: 0, arch: 0 });
const POSE = Object.keys(REST());
export class Rig {
  constructor() {
    this.way = new Way(); this.s = 0; this.v = 0; this.ph = 0; this.t = 0; this.S = REST(); this.eye = null; this.p = SP.map(() => v()); this.d = SP.map(() => v(0, 0, 1)); this.u = SP.map(() => v(0, 1, 0)); this.M = {}; for (const [n] of SP) this.M[n] = new M4();
    for (const n of ['root', 'jaw', 'throat', 'tongue', ...['eye', 'pup', 'lidU', 'lidD', 'brow', 'shoulder', 'armA', 'armB', 'hand', 'finA', 'finB', 'fba', 'fbb', 'fbc', 'flu', 'flv', 'flw'].flatMap(k => [k + 'L', k + 'R'])]) this.M[n] = new M4();
    this.isle = ISLES3.map(() => new M4()); this.gaze = [0, 1].map(() => ({ x: 0, y: 0 })); this.nose = v(); this.base = v(); this.yaw = 0;
    // each hand: where the wrist is, which way the fingers point, where the palm looks (all in the frame of her chest), how far the fingers are bent, and the elbow
    this.hand = [1, -1].map(s => ({ s, p: v(s * 60, -10, 30), f: v(0, 0, 1), n: v(0, -1, 0), curl: .2, el: v(), w: v() }));
  }
  // lies there at once: her head's bone at p, looking along yaw
  set(p, yaw) { const d = v(sin(yaw), 0, cos(yaw)); this.way.clear(); for (let i = -110; i <= 0; i++) this.way.add(v().copy(p).addScaledVector(d, i * 3)); this.s = this.way.end; this.v = 0; this.build(0); return this; }
  // stands there at once: her waist at x, z, on the height of the sea, looking along yaw
  put(x, z, yaw, dy = 0) { this.base.set(x, 0, z); this.yaw = yaw; this.S.stand = 1; this.S.dy = dy; this.v = 0; this.snap = 1; return this; }
  // everything where it is, only elsewhere: turned by a round her chest and moved
  shift(dx, dy, dz, a = 0) { const c = this.p[CH].clone(), s = sin(a), k = cos(a); for (const p of this.way.P) { const x = p.x - c.x, z = p.z - c.z; p.set(c.x + x * k + z * s + dx, p.y + dy, c.z - x * s + z * k + dz); } this.base.x += dx; this.base.z += dz; this.yaw += a; }
  // goal: how she wants to hold herself (REST with changes), k: how quickly, a number or per name.
  // goal.hands: [left, right], each { at: 'chest' | 'sea' | 'world', p, f, n, curl }. sea: x to her left, y over the water, z ahead of her waist. What is left out hangs at her side
  step(dt, goal = {}, k = 2.2) {
    this.t += dt; const S = this.S, R0 = Rig.rest ??= REST(), K = n => typeof k === 'number' ? k : k[n] ?? k.all ?? 2.2; for (const n of POSE) if (n !== 'stand') S[n] = damp(S[n], goal[n] ?? R0[n], K(n), dt); this.s += this.v * dt; const c = this.way.trim(this.s - 400); this.s -= c; this.cutBy = c; this.ph += dt * (.55 + abs(this.v) * .055); this.hk = K('hands'); this.goal = goal.hands; this.build(dt);
  }
  build(dt) {
    const { p, d, u, S, way, M } = this, a = Rig.a ??= v(), b = Rig.b ??= v(), q = Rig.q ??= new Q4(), swimA = S.swim * (.35 + min(1.4, abs(this.v) * .03));
    if (S.stand < 1) {
      for (let i = 0; i < N; i++) way.at(this.s - HEAD + SP[i][1], p[i]);
      // she swims like a whale, up and down: a wave that grows towards the tail
      for (let i = 0; i < N; i++) { const z = SP[i][1], w = z < 0 ? (-z / 190) ** 1.6 * 9 : 0; p[i].y += S.dy + sin(this.ph * 2.2 + z * .015) * w * swimA; }
      for (let i = 0; i < N; i++) { a.copy(p[min(N - 1, i + 1)]).sub(p[max(0, i - 1)]); if (i === N - 1) { way.at(this.s + 12, a); way.at(this.s - 6, b); a.sub(b); } if (a.lengthSq() > 1e-6) d[i].copy(a).normalize(); }
      for (let i = 0; i < N; i++) { const D = d[i]; a.copy(UP).addScaledVector(D, -D.y); if (a.lengthSq() < .02) a.copy(u[i]).addScaledVector(D, -u[i].dot(D)); u[i].copy(a.normalize()); }
    }
    if (S.stand > 0) this.upright();
    for (let i = 0; i < N; i++) { const z = SP[i][1], r = S.roll * (z > 34 ? .35 : 1) + S.twist * z / 90 + (i === N - 1 ? S.cock : 0); this.mat(M[SP[i][0]], p[i], d[i], r ? b.copy(u[i]).applyAxisAngle(d[i], r) : u[i]); }
    this.lands(); this.small(dt, q); this.arms(dt, q); this.snap = 0; this.nose.set(0, 0, NOSE).applyMatrix4(M.head);
  }
  // from the waist up like a tower, from the waist down a tail that runs off under the water. lift 1: head high, 0: it hangs between her shoulders. lean: forward, side: to her left, wring: her shoulders turn against her waist
  upright() {
    const { p, d, u, S } = this, o = Rig.o ??= SP.map(() => v()), D = Rig.od ??= SP.map(() => v()), Y = Rig.oy ??= SP.map(() => 0), E = Rig.oe ??= SP.map(() => 0), br = sin(this.t * .7) * .012, W = WAIST, nl = .2 + .8 * sm(.26, .5, S.lean); // her neck stays upright, only when she lunges far forward does it go along
    o[W].set(this.base.x, S.dy, this.base.z); let y = this.yaw; const dir = (i, y, e) => { Y[i] = y; E[i] = e; return D[i].set(sin(y) * cos(e), sin(e), cos(y) * cos(e)); };
    for (let j = 0; j < 6; j++) { const i = W + j, low = j < 3, e = HANG[j] + (TALL[j] - HANG[j]) * S.lift + br * (j + 1) - S.lean * (low ? [.3, .7, 1][j] : (1 - .12 * (j - 2)) * nl); y += low ? S.wring / 3 : S.nyaw / 3; dir(i, y, e); o[i + 1].copy(o[i]).addScaledVector(D[i], SP[i + 1][1] - SP[i][1]); if (low && S.side) { a_.set(cos(this.yaw), 0, -sin(this.yaw)); o[i + 1].addScaledVector(a_, S.side * (SP[i + 1][1] - SP[i][1]) * [.2, .5, .8][j]); } else if (S.side) o[i + 1].addScaledVector(a_, S.side * (SP[i + 1][1] - SP[i][1]) * .5); }
    dir(N - 1, y + S.turn, S.nod + br); for (let j = 0, z = this.yaw; j < W; j++) { const i = W - 1 - j, sw = sin(this.t * .5 - j * .7) * .10 * j; dir(i, z + sw, LEG[j]); o[i].copy(o[i + 1]).addScaledVector(D[i], SP[i][1] - SP[i + 1][1]); }
    for (let i = 0; i < N; i++) { const k = i > 0 && i < N - 1 ? .5 : 0, e = E[i] * (1 - k) + (k ? E[i - 1] * k : 0), w = Y[i] * (1 - k) + (k ? Y[i - 1] * k : 0); a_.set(sin(w) * cos(e), sin(e), cos(w) * cos(e)); b_.set(-sin(w) * sin(e), cos(e), -cos(w) * sin(e)); if (S.stand >= 1) { p[i].copy(o[i]); d[i].copy(a_); u[i].copy(b_); } else { p[i].lerp(o[i], S.stand); d[i].lerp(a_, S.stand).normalize(); u[i].lerp(b_, S.stand).addScaledVector(d[i], -u[i].dot(d[i])).normalize(); } }
    if (S.side) for (let i = W; i < N - 1; i++) { a_.set(cos(this.yaw), 0, -sin(this.yaw)); d[i].addScaledVector(a_, S.side * .6).normalize(); u[i].addScaledVector(d[i], -u[i].dot(d[i])).normalize(); }
  }
  // the islands. On her shoulders they stay nearly level, however she stands
  lands() {
    const { M, S, isle } = this, c = M.chest, z = Rig.lz ??= v(), y = Rig.ly ??= v(), P = Rig.lp ??= v(), F = Rig.lf ??= v(); this.mat(isle[1], P.set(...ISLES3[1].head).applyMatrix4(M.head), z.setFromMatrixColumn(M.head, 2), y.setFromMatrixColumn(M.head, 1));
    for (const i of [0, 2]) { const { up, flat } = ISLES3[i], k = S.stand; P.set(...flat.map((f, j) => f + (up[j] - f) * k)).applyMatrix4(c); z.setFromMatrixColumn(c, 2); y.setFromMatrixColumn(c, 1); F.copy(y).negate(); /* standing, her chest's z points up and her front is -y */ b_.copy(z).multiplyScalar(.35).addScaledVector(UP, .65); y.lerp(b_, k).normalize(); z.lerp(F, k); z.addScaledVector(y, -z.dot(y)).normalize(); this.mat(isle[i], P, z, y); }
    // deep in the water the islands ride higher on her than they do on land: asleep only they look out, not her neck
    const up = this.tight ? 0 : S.stand * clamp((-82 - S.dy) * .667, 0, 18); if (up > 0) isle.forEach((m, i) => { m.elements[13] += i === 1 ? up * .84 : up; });
  }
  // two bones and a hand: the wrist goes where it is wanted, as far as the arm reaches. The elbow points out and back
  arms(dt, q) {
    const { M, S } = this, C = M.chest, inv = Rig.ci ??= new M4(), r0 = Rig.r0 ??= v(), g = Rig.g ??= v(), f = Rig.f ??= v(), n = Rig.n ??= v(), t = Rig.at ??= v(), x = Rig.ax2 ??= v(), z = Rig.az ??= v(), h = Rig.ah ??= v(), Rm = Rig.rm ??= new M4(); inv.copy(C).invert();
    for (const [i, H] of this.hand.entries()) {
      const s = H.s, nm = 'LR'[i], G = this.goal?.[i], at = G?.at || 'chest'; if (G) { g.copy(G.p); f.copy(G.f || Z1); n.copy(G.n || DOWN); } else if (S.stand > .5) { g.set(s * 98, -34 + 3 * sin(this.t * .7 + i), 34); f.set(s * -.25, -.55, 1).normalize(); n.set(-s * .5, 0, -1); } else { g.set(s * 86, -14, -72 + 8 * sin(this.ph * 1.4 + i * .3)); f.set(s * .18, -.1, -1); n.set(-s * .6, -.8, 0); }
      if (at === 'sea' || G === undefined && S.stand > .5) { const cy = cos(this.yaw), sy = sin(this.yaw), w = o => o.set(o.x * cy + o.z * sy, o.y, -o.x * sy + o.z * cy); w(g).add(t.set(this.base.x, G ? 0 : S.dy, this.base.z)); w(f); w(n); } if (at !== 'chest' || !G && S.stand > .5) { g.applyMatrix4(inv); f.transformDirection(inv); n.transformDirection(inv); }
      const e = this.snap || dt <= 0 && !H.set ? 1 : 1 - exp(-(G?.k ?? this.hk ?? 2.2) * dt); H.set = 1; H.p.lerp(g, e); H.f.lerp(f, e).normalize(); H.n.lerp(n, e).normalize(); H.curl += ((G?.curl ?? .25) - H.curl) * e;
      // the shoulder gives a little towards the hand
      const sh = M['shoulder' + nm]; r0.set(s * SHOULDER, 2, 16); t.copy(H.p).sub(r0).normalize().multiplyScalar(5); r0.add(t).sub(x.set(s * 3.5, 0, 0)); sh.copy(C).multiply(Rm.makeTranslation(r0.x, r0.y, r0.z)); r0.set(s * 6, -4, 0).applyMatrix4(sh);
      g.copy(H.p).applyMatrix4(C); f.copy(H.f).transformDirection(C); n.copy(H.n).transformDirection(C); t.subVectors(g, r0); let l = t.length(); const L = ARM.a + ARM.b - .6; if (l > L) { t.multiplyScalar(L / l); g.copy(r0).add(t); l = L; } l = max(l, 14); t.normalize();
      h.set(s * .75, .35, -.75).transformDirection(C); h.addScaledVector(t, -h.dot(t)).normalize(); const ca = clamp((ARM.a ** 2 + l * l - ARM.b ** 2) / (2 * ARM.a * l), -1, 1), sa = Math.sqrt(1 - ca * ca); H.el.copy(r0).addScaledVector(t, ARM.a * ca).addScaledVector(h, ARM.a * sa); H.w.copy(g);
      const bone = (m, from, to) => { x.subVectors(to, from).normalize(); z.copy(h).negate().addScaledVector(x, h.dot(x)).normalize(); x.multiplyScalar(s); const y = Rig.ay ??= v(); y.crossVectors(z, x); m.makeBasis(x, y, z).setPosition(from); }; bone(M['armA' + nm], r0, H.el); bone(M['armB' + nm], H.el, H.w);
      n.addScaledVector(f, -n.dot(f)).normalize(); x.copy(f).multiplyScalar(s); const y = Rig.ay; y.copy(n).negate(); z.crossVectors(x, y); M['hand' + nm].makeBasis(x, y, z).setPosition(H.w);
      for (const [a, par, l, k] of [['finA', 'hand', ARM.fa, .55], ['finB', 'finA', ARM.fb, .8]]) { q.setFromAxisAngle(Z1, -s * H.curl * k); M[a + nm].multiplyMatrices(M[par + nm], Rm.compose(t.set(s * l, 0, 0), q, Rig.one ??= v(1, 1, 1))); }
    }
  }
  mat(m, p, z, y) { const x = Rig.x ??= v(), y2 = Rig.y ??= v(); x.crossVectors(y, z).normalize(); y2.crossVectors(z, x); m.makeBasis(x, y2, z); m.setPosition(p); return m; }
  // what hangs on another bone: parent, its rest place, a turn, a size
  on(n, par, at, z0, q, s) { const o = Rig.co ??= v(), T = Rig.ct ??= new M4(); T.compose(o.set(at[0], at[1], at[2] - z0), q, s || (Rig.one ??= v(1, 1, 1))); return this.M[n].multiplyMatrices(this.M[par], T); }
  small(dt, q) {
    const S = this.S, E = Rig.E ??= new THREE.Euler(), t = this.t, ax = Rig.ax ??= v(), sc = Rig.sc ??= v(), eu = (x, y, z, o = 'XYZ') => q.setFromEuler(E.set(x, y, z, o)); this.M.root.copy(this.M.s2);
    this.on('jaw', 'head', [0, -2, 90], HEAD, eu(S.jaw * .72, 0, 0)); const th = 1 + S.throat * .55 + sin(t * .9) * .012; this.on('throat', 'head', [0, -9 - S.throat * 5.5 - S.jaw * 4, 86], HEAD, eu(S.jaw * .30, 0, 0), sc.set(1 + S.throat * .38, th, 1 + S.throat * .10)); this.on('tongue', 'jaw', [0, -7, 98], 90, eu(-S.jaw * .16 + sin(t * 2.3) * .03 * S.jaw, 0, 0));
    // eyes: both look at one spot, as far as they can
    const L = Rig.look ??= v(), H = Rig.hi ??= new M4(); if (this.eye) L.copy(this.eye).applyMatrix4(H.copy(this.M.head).invert()); for (const [i, s] of [[0, 1], [1, -1]]) {
      const n = 'LR'[i], g = this.gaze[i], at = [EYE[0] * s, EYE[1], EYE[2]]; let y = 0, x = 0; if (this.eye) { const dx = L.x - at[0], dy = L.y - at[1], dz = L.z - (at[2] - HEAD); y = clamp(atan2(dx, dz) - s * .43, -.55, .55); if (dz < 0 && dx * s < 0) y = -s * .55; x = clamp(-atan2(dy, hypot(dx, dz)), -.42, .45); } g.x = damp(g.x, x, 9, dt); g.y = damp(g.y, y, 9, dt); this.on('eye' + n, 'head', at, HEAD, eu(g.x, g.y, 0, 'YXZ')); { const w = this.wide = damp(this.wide ?? .4, S.brow < -.3 ? 0 : S.brow > .3 ? 1 : .4, 1.6, dt); /* a slit in rage, big and round when it is over: wider along the eye, so turn, stretch, turn back */ this.on('pup' + n, 'eye' + n, [LOOK[0] * s * 4.6, LOOK[1] * 4.6, LOOK[2] * 4.6], 0, eu(-Math.asin(LOOK[1]), atan2(LOOK[0] * s, LOOK[2]), 0, 'YXZ'), sc.set(1 + 1.35 * w, 1 + .02 * w, 1 + .2 * w)).multiply((Rig.back ??= new M4()).makeRotationFromQuaternion(q.invert())); }
      // lids turn about a line through both corners of the eye. 1 is wide open. She blinks now and then, slowly
      const bl = sm(.06, 0, abs((t * .19 + .0) % 1 - .5) - .012) * (S.lid < .95 ? 1 : 0), o = clamp(S.lid + g.x * -.35 * S.lid, 0, 1) * (1 - bl); ax.set(cos(.43), 0, -s * sin(.43)); this.on('lidU' + n, 'head', at, HEAD, q.setFromAxisAngle(ax, -o * 1.9 + .06)); this.on('lidD' + n, 'head', at, HEAD, q.setFromAxisAngle(ax, .55 - S.low * .62 - bl * .25)); this.on('brow' + n, 'head', [EYE[0] * s, EYE[1] + 7 + S.brow * (S.brow < 0 ? .9 : 1.7) + o * .5, EYE[2] + .5], HEAD, eu(0, 0, s * -S.brow * (S.brow < 0 ? .34 : .28)));
      // back flippers: the stroke runs out to the tip
      const w = k => sin(this.ph * 1.5 - k * .75) * S.flap, r = Rig.fb ??= along([42, -14, -88], [88, -27, -116]); for (const [k, nm] of [[0, 'fba'], [1, 'fbb'], [2, 'fbc']]) this.on(nm + n, k ? ['fba', 'fbb'][k - 1] + n : 'hip', k ? [(r[k][0] - r[k - 1][0]) * s, r[k][1] - r[k - 1][1], r[k][2] - r[k - 1][2]] : [r[0][0] * s, r[0][1], r[0][2]], k ? 0 : -80, eu(w(k + 1) * .16, -s * S.spread * (k ? .12 : .5), s * (w(k) * (.42 - k * .05) + S.spread * (k ? .2 : .35))));
      const wag = -cos(this.ph * 2.2 - 190 * .015) * S.swim * .35; for (const [k, nm] of [[0, 'flu'], [1, 'flv'], [2, 'flw']]) { const r = Rig.fl ??= along([2.5, 0, -187], [46, 0, -206]); this.on(nm + n, k ? ['flu', 'flv'][k - 1] + n : 'tail3', k ? [(r[k][0] - r[k - 1][0]) * s, 0, r[k][2] - r[k - 1][2]] : [r[0][0] * s, 0, r[0][2]], k ? 0 : -190, eu(k ? 0 : wag, 0, s * wag * -.22)); }
    }
  }
  // all of them as twelve numbers each, for a sketch (dev/tilly-moves.mjs)
  dump(names) { const r = x => Math.round(x * 1e4) / 1e4; const T = m => { const e = m.elements; return [e[0], e[1], e[2], e[4], e[5], e[6], e[8], e[9], e[10], e[12], e[13], e[14]].map(r); }; return { bones: names.map(n => T(this.M[n])), isles: this.isle.map(T) }; }
}
const along = (a, b) => [0, .36, .68].map(k => a.map((x, i) => x + (b[i] - x) * k));
