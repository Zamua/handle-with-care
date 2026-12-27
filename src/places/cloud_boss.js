// How the Auctioneer moves: a ton of brass on one wheel. He is never quite in balance, so everything he does begins and ends with the wheel. The rules of the fight are in cloud_cast.js, this only shows them.
// Places are in the body's own space: x to his left, z forward. The right hand holds the hammer, the left one points, throws and holds the house.
import * as THREE from 'three'; import { eu, damp, clamp, sm, mix, reach, curve, Spring, wrap } from '../gfx/pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, PI, max, min, random, hypot, exp } = Math, v = (x, y, z) => new V3(x, y, z), qa = new Q4(), qb = new Q4(), Qb = new Q4(), Qc = new Q4(), Pb = new V3(), Pc = new V3(), a = new V3(), b0 = new V3();
// time, right hand x y z, the hammer's pitch, yaw (0: straight ahead, -1.57: straight up), left hand x y z, body pitch, yaw, roll, how low he sits
const REST = [-2.0, 2.35, .95, -1.15, .1, 2.0, 2.3, .9, 0, 0, 0, 0], row = (t, ...r) => [t, ...r];
const CLIPS = {
  // up, up, up: he winds up with every word and the last one falls
  gavel: { rel: 1, F: curve([row(0, ...REST), row(.35, -1.7, 4.6, .3, -1.9, .1, 2.3, 3.0, 1.5, -.12, -.15, .05, .05), row(.70, -1.3, 5.6, -.3, -2.35, 0, 2.2, 3.6, 1.7, -.20, -.18, .06, -.05), row(.86, -1.1, 5.9, -.6, -2.7, 0, 1.9, 4.2, 1.5, -.28, -.1, .02, -.12), row(1.0, -.55, 1.55, 2.5, .10, 0, 1.9, 2.0, -.6, .42, .10, -.04, .38), row(1.10, -.55, 1.45, 2.5, .13, 0, 2.1, 2.2, -.7, .44, .12, -.04, .42), row(1.5, ...REST)]) },
  lots: { F: curve([row(0, ...REST), row(.5, -1.9, 2.6, .8, -1.3, .1, 1.5, 4.9, -.5, -.18, .3, .06, .04), row(.8, -1.9, 2.6, .8, -1.3, .1, 1.5, 4.9, -.5, -.18, .3, .06, .04)]) },
  swing: { F: curve([row(0, ...REST), row(.55, -2.6, 2.4, -.9, .05, -1.2, 1.4, 2.7, 1.3, .06, -.55, -.10, .22), row(.85, -2.7, 1.9, -.7, .10, -1.1, 1.3, 2.7, 1.4, .10, -.60, -.12, .30), row(1.05, -1.0, 1.55, 2.25, .10, 0, 2.6, 2.6, -.6, .22, .10, .14, .34)]) },
  house: { F: curve([row(0, ...REST), row(.45, -1.9, 2.5, .8, -1.2, .1, .8, 1.6, 1.7, .22, -.12, 0, .25), row(.75, -2.2, 3.0, .2, -1.7, .2, .6, 3.0, 2.5, -.10, -.12, 0, 0)]) },
  roar: { F: curve([row(0, ...REST), row(.4, -2.2, 2.0, .9, -1.0, .1, 2.2, 2.0, .9, .20, 0, 0, .25), row(.8, -2.5, 5.2, .4, -1.9, -.2, 2.6, 5.0, .6, -.26, 0, 0, -.12), row(1.8, -2.5, 5.3, .3, -1.9, -.2, 2.7, 5.1, .5, -.26, 0, 0, -.10), row(2.05, -1.5, 2.0, 2.0, .0, 0, 2.1, 2.2, 1.2, .22, 0, 0, .25), row(2.4, ...REST)]) },
};
export class Auctioneer {
  constructor(g) { this.g = g; this.off = []; this.S = {}; this.roll = 0; this.v = v(0, 0, 0); this.K = [...REST]; this.o = [...REST]; this.house = 0; this.ball = [new Spring(34, 3.4), new Spring(34, 3.4)]; this.tl = [new Spring(60, 5), new Spring(60, 5)]; this.R = [new Spring(180, 20, -2), new Spring(180, 20, 2.3), new Spring(180, 20, 1)]; this.L = [new Spring(150, 18, 2), new Spring(150, 18, 2.3), new Spring(150, 18, 1)]; this.held = new THREE.Matrix4(); this.jaw = 0; this.word = 9; }
  sp(n, to, dt, k = 60, d = 11) { return (this.S[n] ??= new Spring(k, d, to)).step(to, dt); }
  fly() { this.house = 0; }
  call(last) { this.word = 0; this.loud = last ? 1.3 : .8; }
  step(dt, t, fx, G, LX, LZ, TW) {
    const g = this.g, f = g.f, b = g.b, B = g.B, st = f.st, s = f.s, H = G.hero, ph = f.phase || 0, K = this.K, o = this.o; dt = max(dt, 1e-3); f.stag = 0;
    const p0 = this.p0 ??= f.pos.clone(), cy = cos(f.yaw), sy = sin(f.yaw); let vx = (f.pos.x - p0.x) / dt, vz = (f.pos.z - p0.z) / dt; if (hypot(vx, vz) > 40) vx = vz = 0; p0.copy(f.pos); this.v.x = damp(this.v.x, vx, 10, dt); this.v.z = damp(this.v.z, vz, 10, dt); const fw = this.v.x * sy + this.v.z * cy, lt = this.v.x * cy - this.v.z * sy; this.roll += fw * dt / .85 + abs(lt) * dt * .5; const om = this.om = damp(this.om || 0, clamp(wrap(f.yaw - (this.y0 ?? f.yaw)) / dt, -5, 5), 10, dt); this.y0 = f.yaw;
    // ---- where he wants his hands
    const C = CLIPS[st]; let weak = 0; for (let i = 0; i < 12; i++) K[i] = REST[i]; const idle = st === 'move' || st === 'enter' || st === 'alert' || st === 'sleep';
    if (f.show) { K[5] = 2.6; K[6] = 4.5; K[7] = .9; K[1] = 2.6; } else if (idle) { K[1] += sin(t * 2.1) * .10; K[3] += sin(t * 2.1 + .6) * .08; K[5] += sin(t * 1.4) * .15; K[6] += sin(t * 1.7) * .25; K[8] += sin(t * 1.3) * .02; if (st === 'enter' || f.talk > .06) { K[6] = 3.7 + sin(t * 3.1) * .35; K[5] = 2.4; K[7] = 1.4 + sin(t * 2.3) * .2; K[1] = 2.6; } }
    else if (st === 'gavel') { const W = f.words || [0, 1, 2], hit = W.at(-1) + .42; let u = s / hit; if (u < 1) { const pump = W.reduce((m, w) => max(m, s > w && w < W.at(-1) ? exp(-(s - w) * 6) : 0), 0); C.F(min(.86, u < .84 ? u * .86 / .84 : .86) + (u > .90 ? (u - .90) / .10 * .14 : 0), K); K[1] -= pump * .9; K[3] += pump * .5; K[11] += pump * .14; K[6] += pump * .7; } else C.F(min(1.5, 1 + (s - hit) * (f.plan?.length ? .7 : 1)), K); }
    else if (st === 'lots') { C.F(min(.8, s), K); const n = f.n || 0, u = (s - .7 - (n - 1) * .34) / .34; if (n && u < 1.2) { const q = clamp(u); K[5] = mix(2.6, 1.5, q); K[6] = mix(4.6, 4.9, q) + sin(q * PI) * .5; K[7] = mix(2.2, -.5, q); K[8] = mix(.16, -.16, q); K[9] = mix(-.2, .3, q); } }
    else if (st === 'swing') { C.F(min(1.05, s), K); K[9] += 0; }
    else if (st === 'house') { C.F(min(.75, s), K); K[1] += sin(t * 2) * .1; if (s > 7.1) { const q = sm(7.1, 7.5, s); K[6] = mix(K[6], 1.4, q); K[7] = mix(K[7], 1.9, q); K[8] += q * .25; } }
    else if (st === 'roar') C.F(s, K);
    else if (st === 'hot') { weak = 1; const e = sin(t * 9) * (s % 1.6 < .8 ? 1 : .2); K[0] = -.45; K[1] = 1.42; K[2] = 2.45 - abs(e) * .1; K[3] = .12; K[4] = 0; K[5] = .35; K[6] = 1.6; K[7] = 2.3 - abs(e) * .1; K[8] = .34 - abs(e) * .16; K[9] = e * .08; K[10] = sin(t * 7) * .05; K[11] = .40; }
    if (f.dead) { K[0] = -2.6; K[1] = 2.2 + sin(t * 9) * .3; K[5] = 2.6; K[6] = 2.4 + sin(t * 8) * .3; K[3] = .4; K[8] = .10 + sin(t * 6) * .12; K[10] = sin(t * 5) * .16; K[11] = .1; }
    const quick = st === 'gavel' && s > (f.words?.at(-1) ?? 9) ? 40 : st === 'swing' && s > .8 ? 26 : st === 'lots' ? 22 : 11, m = 1 - exp(-dt * quick); for (let i = 0; i < 12; i++) o[i] += (K[i] - o[i]) * m;
    // ---- the wheel under him: he leans into the way he goes and swings after it
    this.ball[0].step(clamp(fw * .045 + (vz * cy + vx * sy - fw) * .02, -.32, .32), dt); this.ball[1].step(clamp(-lt * .05 - om * fw * .012, -.3, .3), dt); const wob = weak ? 0 : 1, px = this.ball[0].x + sin(t * 1.9) * .018 * wob, rz = this.ball[1].x + sin(t * 1.37) * .022 * wob, bl = g.blow, hit = bl ? sm(0, .06, bl.t) * (1 - sm(.15, .7, bl.t)) : 0;
    eu(b.wheel.q, this.roll, 0, 0); eu(b.base.q, px * .6, clamp(om * .12, -.3, .3), rz * .8); b.body.o.set(LZ * -.1, -o[11] + sin(t * 3.8) * .02 * wob + LX * -.05, -px * .5); eu(b.body.q, px * .4 + o[8] * .55 + LX * .5 - hit * .08, o[9] * .5 + TW * .4, rz * .3 + o[10] + LZ * .5 + hit * g.side * .05); eu(b.chest.q, o[8] * .5 + LX * .6, o[9] * .6 + TW * .5, o[10] * .5 + LZ * .4);
    // the tails of his coat come after
    const tw = this.tl[0].step(-fw * .05 + o[8] * -.5 + abs(om) * .08, dt), ts = this.tl[1].step(-om * .18 + lt * .05, dt); eu(b.tailL.q, clamp(-tw, -.9, .35) + sin(t * 2.2) * .03, 0, ts + .04); eu(b.tailR.q, clamp(-tw, -.9, .35) + sin(t * 2.2 + 1) * .03, 0, ts - .04);
    // ---- head and horn
    const to = clamp(wrap((f.toH ?? f.yaw) - f.yaw), -1, 1); this.word += dt; const say = f.talk > .06 ? f.talk : this.word < .55 ? this.loud * sin(this.word / .55 * PI) : st === 'roar' && s > .6 && s < 1.9 ? 1.1 + sin(t * 40) * .12 : 0; this.jaw = damp(this.jaw, say, 18, dt); const cx = -o[8] * .6 - px * .7 - this.jaw * .16 + (weak ? sin(t * 9) * .10 + .15 : 0) - hit * .2;
    eu(b.cab.q, cx, (weak || f.dead ? sin(t * 5) * .25 : to * .8) - o[9] * .8 + hit * g.side * .35, -rz * .6 + sin(t * 1.1) * .03 - hit * g.side * .15); const h = 1 + this.jaw * .20; b.horn.s.set(h, h, 1 + this.jaw * .32); eu(b.horn.q, this.jaw * -.05 + sin(t * 31) * .015 * this.jaw, 0, 0); eu(b.hat.q, this.sp('hatx', -px * .7 - this.jaw * .16, dt, 90, 6), 0, this.sp('hatz', -rz * .8 + sin(t * 1.3) * .03, dt, 90, 6)); b.hat.o.y = max(0, this.sp('haty', f.dead ? .5 : this.jaw * .12 + (st === 'gavel' && s > (f.words?.at(-1) ?? 9) + .42 && s < (f.words?.at(-1) ?? 9) + .55 ? .8 : 0), dt, 160, 8));
    const ang = f.dead ? -.3 : st === 'hot' ? -.35 : .22 + ph * .10; eu(b.browL.q, 0, 0, ang * -1); eu(b.browR.q, 0, 0, ang); b.browL.o.y = b.browR.o.y = (st === 'hot' || f.dead ? .10 : -.05) + this.jaw * .06;
    // ---- arms
    Qb.copy(b.base.q).multiply(b.body.q); Pb.copy(b.body.l).add(b.body.o).applyQuaternion(b.base.q).add(b.base.l); Qc.copy(Qb).multiply(b.chest.q); Pc.copy(b.chest.l).applyQuaternion(Qb).add(Pb);
    const sway = v(0, 0, 0), hd = (S, i) => v(S[0].step(o[i], dt), S[1].step(o[i + 1], dt), S[2].step(o[i + 2], dt)), RH = hd(this.R, 0), LH = hd(this.L, 5), arm = (n, k, p, end) => reach(B, b['arm' + n], b['fore' + n], b['hand' + n], a.copy(b['arm' + n].l).applyQuaternion(Qc).add(Pc).clone(), Qc, p, b0.set(k * .9, -.5, -.6), end);
    arm('R', -1, RH, eu(qa, o[3], o[4], 0).clone()); arm('L', 1, LH, null);
    // ---- the house he hides behind
    const show = f.dead ? 0 : f.show || f.shield || st === 'house' && s > .4 && s < 7.45 ? 1 : 0; this.house = damp(this.house, show, show ? 9 : 14, dt); B.root.compose(f.pos, qb.setFromAxisAngle(a.set(0, 1, 0), f.yaw), b0.set(1, 1, 1)); if (f.down !== undefined) this.sink(f, b, B, t); B.flush();
    this.held.makeRotationFromQuaternion(eu(qa, sin(t * 2) * .03, PI + sin(t * 1.3) * .06, sin(t * 1.7) * .04)).setPosition(LH.x - .3, LH.y - 1.5 + (1 - this.house) * -1.2, LH.z + 1.9).premultiply(B.root); if (f.show) this.held.setPosition(a.set(LH.x + .1, LH.y + 1.0, LH.z + .1).applyMatrix4(B.root)); this.held.scale(a.setScalar((f.show ? .25 : .46) * max(.001, this.house)));
    if (weak && random() < dt * 8) fx.sparks(a.set(-.4, .8, 5).applyMatrix4(B.root), 3, '#ffd27a', 4); if (abs(fw) > 4 && random() < dt * 20) fx.puff(a.copy(f.pos).setY(f.pos.y + .15), 1, '#d8c0a8', .5, 1.4, .6); if (ph > 0 && random() < dt * 5 * ph) fx.puff(a.set(rnd2(.6), 4.6, -.4).applyMatrix4(B.root), 1, ph > 1 ? '#4a4048' : '#cbbfc0', .4, .7, 1.1, 1.4);
  }
}
// beaten: he sinks down on his wheel, head and arms hang, the hat slips, and the hammer falls out of his hand and lies beside him
const LIMP = [['base', -.10, 0, .12], ['body', .30, 0, -.05], ['chest', .24, .1, 0], ['cab', .06, .10, .10], ['hat', -.1, 0, -.35], ['armL', -.25, 0, .10], ['armR', -.25, 0, -.10], ['foreL', -.35, 0, 0], ['foreR', -.35, 0, 0], ['handL', 0, 0, 0], ['handR', 0, 0, 0], ['browL', 0, 0, .3], ['browR', 0, 0, -.3], ['tailL', .1, 0, .06], ['tailR', .1, 0, -.06], ['horn', 0, 0, 0]], qs = new Q4();
Auctioneer.prototype.sink = function (f, b, B, t) {
  const d = f.down, k = sm(0, .75, d) - .05 * sin(PI * clamp((d - .75) / .25)), talk = f.talk || 0; for (const [n, x, y, z] of LIMP) b[n].q.slerp(eu(qs, x + (n === 'body' ? sin(t * 1.4) * .02 : n === 'cab' ? -talk * .35 : 0), y + (n === 'cab' ? sin(t * .8) * .08 : 0), z), clamp(k)); b.body.o.multiplyScalar(1 - k); b.hat.o.multiplyScalar(1 - k).add(a.set(.1 * k, 0, 0));
  if (d > .1) { if (!this.drop) { B.flush(); this.drop = { m: b.gavel.w.clone(), t }; } const q = this.drop, u = clamp((d - .1) / .75), p = new V3(), r = new Q4(), s = new V3(); q.m.decompose(p, r, s); const c = cos(f.yaw), n = sin(f.yaw), X = -2.9, Z = 1.6; p.lerp(b0.set(f.pos.x + c * X + n * Z, f.floor + .55, f.pos.z - n * X + c * Z), u); if (u < 1) p.y = mix(p.y, q.m.elements[13] * (1 - u * u) + (f.floor + .55) * u * u, .8); r.slerp(qs.setFromEuler(new THREE.Euler(PI / 2, f.yaw + .7, 0, 'YXZ')), sm(0, 1, u)); b.gavel.loose = (this.lay ??= new THREE.Matrix4()).compose(p, r, s); }
};
const rnd2 = k => (random() * 2 - 1) * k;
