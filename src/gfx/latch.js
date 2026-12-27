// How he takes hold of a bolt: an easy flick of the wrench from where he stands, the beam flies out, winds round the bolt, pulls tight and brings him along. Times count from the press, BOLT.at is when he sets off
import * as THREE from 'three'; import { BOLT } from '../sim/hero.js'; import { P, put } from './moves.js'; import { sm, mix, clamp, back, out } from './pose.js';
const V3 = THREE.Vector3, { sin, cos, acos, atan2, floor, min, max, PI, exp, random } = Math, TAU = PI * 2, UP = new V3(0, 1, 0), N = 72, PORT = .235, HEX = .40 / cos(PI / 6) + .055, TURNS = 2.1, DEEP = [.02, .30, 1], MID = [.09, .66, 1], WHITE = [.80, .97, 1], x10 = (c, k) => c.map(x => x * k);
export const FLICK = { out: .19, hit: .31, round: .52, tight: .60, back: .24 };
// ---- his body: weight on one leg, wrench over the shoulder, a throw from the wrist, then a small pull
const WIND = P({ hx: .035, rz: .05, ry: -.22, sx: -.07, cx: -.10, cy: -.42, cz: -.08, nx: .02, ny: .34, L: { ax: .42, ay: -.62, az: .22, ex: 1, ey: -.1, ez: -.5, cu: .35 }, R: { ax: .52, ay: .34, az: -.34, ex: .9, ey: -.35, ez: -.5, wx: -1.15, wy: -.25, wz: 0, wf: 1, ab: 1, cu: 1, ku: .3 } });
const THROW = P({ hx: .045, rz: .03, ry: .16, rx: .06, sx: .05, cx: .08, cy: .40, cz: .05, nx: -.04, ny: -.22, L: { ax: .50, ay: -.60, az: -.34, ex: 1, ey: -.1, ez: -.4, cu: .35 }, R: { ax: .10, ay: .10, az: .92, ex: .8, ey: -.5, ez: -.3, wx: 1.62, wy: .15, wz: 0, wf: 1, ab: 1, cu: 1, ku: .1, kf: .2 } });
const DRAW = P({ hx: .02, hz: -.04, rx: -.05, ry: -.12, sx: -.07, cx: -.06, cy: -.20, nx: .02, ny: .10, L: { ax: .42, ay: -.45, az: .35, ex: .9, ey: -.3, ez: -.5, cu: .5 }, R: { ax: .30, ay: -.16, az: .40, ex: .9, ey: -.4, ez: -.6, wx: .85, wy: 0, wz: 0, wf: 1, ab: 1, cu: 1, ku: .1, kf: -.1 } });
export function flick(A, C, t) {
  const F = FLICK, w = sm(0, .12, t); put(A, WIND, w); if (t > .13) put(A, THROW, back(clamp((t - .13) / (F.hit - .13)))); if (t > F.round - .06) put(A, DRAW, sm(F.round - .06, F.tight, t));
  // the wrist goes round with the beam
  const c = sm(F.hit, F.hit + .05, t) * (1 - sm(F.round - .04, F.round + .04, t)), q = (t - F.hit) * 30; A[C.R.wx] += cos(q) * .30 * c; A[C.R.wy] += sin(q) * .30 * c; A[C.R.ay] += sin(q) * .07 * c;
}
export class Lash {
  constructor(whip) { this.w = whip; this.p = Array.from({ length: N }, () => new V3()); this.th = Array.from({ length: N }, () => new V3()); this.t = this.st = null; this.a = new V3(); this.d = new V3(); this.s = new V3(); this.c = new V3(); this.due = 0; }
  step(dt, H, hob, say) {
    const q = H.turn, F = FLICK, W = this.w, f = W.fx, cam = W.R.cam.position;
    if (q && this.q !== q) { this.q = q; this.st = 'out'; this.t = 0; this.sent = this.hit = this.shut = false; this.fade = 1; this.C = q.o; }
    if (!q && this.q) { this.q = null; this.st = 'back'; this.t = 0; this.w0 = this.sent ? min(1, this.wound || 0) : 0; if (!this.sent) this.st = null; } if (!this.st) return;
    const o = this.C, A = W.from(hob, this.a), tt = this.T = (this.T || 0) + dt; if (this.st === 'out') this.t = q.t; else this.t += dt; const t = this.t, c = this.c.set(o.p.x, o.p.y + o.y + PORT, o.p.z);
    let run = 1, wound = 0, tight = 1, loose = 0, k = 1;
    if (this.st === 'out') {
      if (t < F.out) { const g = sm(.02, F.out, t); f.p({ x: A.x, y: A.y, z: A.z, now: 1, life: 1, s0: .16 + .4 * g, s1: .5, c: MID, k: 1.7 * g, kind: 9, pow: .01 }); return; } if (!this.sent) { this.sent = true; say('cast', A); f.p({ x: A.x, y: A.y, z: A.z, life: .10, s0: .4, s1: .8, c: MID, k: 4, kind: 10, pow: .5 }); }
      run = clamp((t - F.out) / (F.hit - F.out)); wound = out(clamp((t - F.hit) / (F.round - F.hit))); tight = sm(F.round - .05, F.tight, t); loose = (1 - run * .45) * (1 - sm(F.hit, F.tight, t)); k = 1 - sm(BOLT.lock, BOLT.lock + .14, t); this.wound = wound; if (k <= 0) return;
      if (t >= F.round + .02 && !this.hit) { this.hit = true; say('latch', c); f.lamp(c, '#5fd8ff', 6, .9, .2); }
    } else { const e = clamp(t / F.back); if (e >= 1) { this.st = null; return; } wound = this.w0 * (1 - sm(0, .55, e)); run = 1 - sm(.35, 1, e); tight = 1 - e; loose = .5 * sin(e * PI); k = min(1, (1 - e) * 4) * .9; }
    // the way it takes: straight to the side of the bolt, then round it, a little higher with every turn
    const x = A.x - c.x, z = A.z - c.z, D = max(.05, Math.hypot(x, z)), R = mix(HEX + .34, HEX, tight), a0 = atan2(x, z) + acos(min(1, R / max(D, R))), L0 = Math.hypot(D, A.y - c.y), arc = wound * TURNS * TAU, L1 = arc * R, L = L0 * run + L1, bar = q ? q.a : o.rot;
    const at = (w, v) => { const h = (w + a0 - bar) / (PI / 3), r = mix(R, R * cos(PI / 6) / cos((h - floor(h) - .5) * PI / 3), tight); return v.set(c.x + sin(a0 + w) * r, c.y + (.13 - .10 * tight) * (w / TAU - .5) * (1 + (1 - tight)) + sin(w * 3 - tt * 30) * .05 * (1 - tight), c.z + cos(a0 + w) * r); }, E = at(0, this.s).clone(), d = this.d.copy(E).sub(A), n = d.length() || 1, u = this.s.crossVectors(d.divideScalar(n), UP).normalize(), s1 = L > 0 ? L0 * run / L : 1, M = max(12, N * min(.5, s1) | 0), arch = loose * min(1, n / 2);
    if (n * run < .05 && !arc) return; const cut = arc > .01 ? M : N; for (let i = 0; i < N; i++) if (i < cut) { const s = i / (cut - 1), g = s * run, e = sin(s * PI), v = this.p[i].copy(A).lerp(E, g); v.y += arch * .62 * sin(g * PI) + loose * .16 * e * cos(s * 8 - tt * 30); v.addScaledVector(u, arch * .55 * sin(g * PI) + loose * .26 * e * sin(s * 10 - tt * 36) + .010 * e * sin(s * 17 + tt * 61)); } else at((i - cut + 1) / (N - cut) * arc, this.p[i]);
    const thin = s => .60 + .40 * (1 - sm(s1 - .05, s1 + .05, s)), pulse = s => .78 + .5 * max(0, sin(s * 15 - tt * 26)) ** 4, wide = 1 + .5 * exp(-((t - F.round) ** 2) * 500) * (this.st === 'out' ? 1 : 0), end = s => min(1, (1 - s) * 14 + (1 - loose) * .5); f.rib.strip(this.p, s => .19 * wide * end(s) * thin(s), x10(DEEP, 2.4), s => .42 * k * pulse(s) * thin(s), cam); f.rib.strip(this.p, s => .062 * wide * end(s) * thin(s), x10(MID, 2.6), s => .9 * k * thin(s), cam); f.rib.strip(this.p, s => .020 * wide * pulse(s) * end(s) * (.3 + .7 * thin(s)), x10(WHITE, 5), k, cam);
    // a thread that winds round the free part
    for (let i = 0; i < N; i++) { const s = i / (N - 1), j = s * (cut - 1), m = min(cut - 2, j | 0), g = s * n * run * 5 - tt * 17, r = .085 * min(1, s * 8, (1 - s) * 8); this.th[i].copy(this.p[m]).lerp(this.p[m + 1], j - m).addScaledVector(u, cos(g) * r); this.th[i].y += sin(g) * r; } f.rib.strip(this.th, .014, x10(MID, 5), s => k * (.35 + .6 * sin(s * 30 - tt * 33) ** 2), cam);
    const tip = this.p[N - 1], flare = (p, s, b) => { f.p({ x: p.x, y: p.y, z: p.z, now: 1, life: 1, s0: s, s1: s, c: MID, k: b * k, kind: 9, pow: .01 }); f.p({ x: p.x, y: p.y, z: p.z, now: 1, life: 1, s0: s * .3, s1: s * .3, c: WHITE, k: b * 4 * k, kind: 0, pow: .01 }); }; flare(A, .40, 1.1); if (!tight) flare(tip, .34, 1.1); f.lamp(tip, '#5fd8ff', 4, .4 * k, .05);
    if (loose > .05 || t < F.tight) for (this.due += dt * 90; this.due > 1; this.due--) f.p({ x: tip.x, y: tip.y, z: tip.z, vx: (random() - .5) * 4, vy: random() * 3 - .5, vz: (random() - .5) * 4, g: 6, drag: 1.5, life: .15 + random() * .25, s0: .016, s1: .004, c: MID, k: 10, kind: 1, long: 6 });
  }
}
