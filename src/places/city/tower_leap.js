// From behind the face of the clock down to the square in one go: he runs, jumps over the rail and out through the open middle of the clock, falls belly first, Dennis pulls, and he stands before the Tow Truck, which comes along the street meanwhile until its cable is taut.
// Only where everybody and the lens are at which second; the scene is `strike` in tower_film.js, the test dev/tower-leap.mjs. Heights count from the top of the steps (o)
import * as THREE from 'three'; const V3 = THREE.Vector3, { sin, cos, PI, min, max, atan2, abs } = Math, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const WAIT = .35, UP = .8, G_ = 20, VY = 7.2, FAST = 34, SOFT = 3, A = 45, FLOOR = -.84, FROM = [-.9, 7.3], EDGE = [-.45, 9.0], TO = [4, 33];
const t1 = (VY + FAST) / G_, y1 = 100 + VY * t1 - G_ / 2 * t1 * t1, h2 = (FAST * FAST - SOFT * SOFT) / 2 / A, t2 = t1 + (y1 - h2 - FLOOR) / FAST, FALL = t2 + (FAST - SOFT) / A;
// how high he is so many seconds after the jump, and how fast he goes up
const high = t => t < t1 ? [100 + VY * t - G_ / 2 * t * t, VY - G_ * t] : t < t2 ? [y1 - FAST * (t - t1), -FAST] : t < FALL ? [FLOOR + h2 - FAST * (t - t2) + A / 2 * (t - t2) ** 2, -FAST + A * (t - t2)] : [FLOOR, 0];
// where he is, t from the beginning of the shot
export const way = (t, p = new V3()) => { const s = t - UP; if (s < 0) { const u = min(1, max(0, (t - WAIT) / (UP - WAIT))) ** 1.7; return p.set(mix(FROM[0], EDGE[0], u), 100, mix(FROM[1], EDGE[1], u)); } const u = min(1, s / FALL); return p.set(EDGE[0] + (TO[0] - EDGE[0]) * (1 - (1 - u) ** 1.21), high(s)[0], EDGE[1] + (TO[1] - EDGE[1]) * (1 - (1 - u) ** 1.21)); };
export class Leap {
  static UP = UP; static PULL = UP + t2; static DOWN = UP + FALL; static TAUT = UP + FALL + .55; static LEN = UP + FALL + 1.9;
  constructor(G, f) { this.G = G; this.f = f; const T = G.tower, L = this.L = T.path; this.o = T.o; this.t = 0; this.y = f.pos.y; let d = 1e9; for (let s = 0; s < L.len; s += 2) { const q = L.at(s), e = Math.hypot(q.x - f.pos.x, q.z - f.pos.z); if (e < d) { d = e; this.s = s; } } this.at = new V3(); this.look = new V3(); this.end_ = f.pos.clone(); }
  pose(t, dt) {
    this.t = t; const { o, f, G } = this, H = G.hero, s = t - UP, W = G.tower.war, a = way(t), b = way(t + .01), run = s < 0 && t > WAIT, air = s >= 0 && s < FALL;
    H.leaps = true; H.pos.copy(a).add(o); H.vel.copy(b).sub(a).multiplyScalar(100); if (!air && !run) H.vel.set(0, 0, 0); H.st = air ? 'air' : 'ground'; H.lock = !air; H.gliding = false; H.gnd = null; H.tAir = air ? s : 0; if (air && H.kind !== 'long') H.kind = 'long'; if (s >= FALL && !this.down) { this.down = 1; H.landV = .6; H.landT = 0; } if (dt) H.landT += dt;
    H.brake = air && s >= t2 ? { on: true, t: s - t2, k: 1, y: o.y + FLOOR, v: FAST } : null;
    // on his way down he turns to where the truck is
    const to = atan2(f.pos.x - H.pos.x, f.pos.z - H.pos.z); H.yaw = mix(.14, to, sm(1.2, FALL, s));
    // the truck: along his street until the cable holds him back
    const e = Leap.TAUT - t, d = e > 0 ? 9 * e : .5 * Math.exp(5 * e) * sin(-e * 22), q = this.L.at(this.s - d, 0, {}); f.pos.set(q.x, this.y, q.z); f.yaw = q.yaw; f.moveV = e > 0 ? 9 : 0; if (W) W.v = e > 0 ? 9 : 18;
  }
  // the lens goes the same way as he does, a little later, and then comes to rest behind him
  cam() {
    const { o, t, f } = this, s = t - UP, H = this.G.hero.pos, k = sm(.1, 1.0, s), late = mix(.36, .19, sm(.9, 2.2, s)), A_ = way(max(0, t - late)), up = A_.y - 100; A_.y = 100 + (up > 0 ? .25 * up : up + .75 * (1 - Math.exp(up))); /* under the teeth of the wheel, over the rail */ A_.add(o); A_.x += mix(-.5, .35, k); A_.y += mix(1.25, 1.15, k); A_.z -= mix(2.3, .9, k);
    const dx = this.end_.x - o.x - TO[0], dz = this.end_.z - o.z - TO[1], l = Math.hypot(dx, dz), e = sm(FALL - 1.3, FALL + .5, s), B = new V3(o.x + TO[0] - dx / l * 3.9 - dz / l * 1.5, o.y + FLOOR + 1.75, o.z + TO[1] - dz / l * 3.9 + dx / l * 1.5); A_.lerp(B, e); A_.y = max(A_.y, o.y + FLOOR + 1.2); this.at.copy(A_);
    const a = new V3(H.x, H.y + .9, H.z).sub(A_).normalize(), b = f.pos.clone().setY(f.pos.y + 2).sub(A_).normalize(), c = new V3(.06, -.10, 1).normalize(), m = mix(.5, .62, e); a.lerp(b, m * sm(.3, 1.5, s)).normalize(); this.look.copy(c.lerp(a, sm(-.2, 1.1, s)).normalize()).multiplyScalar(8).add(A_); return this;
  }
  mm(t) { return mix(20, 27, sm(FALL - .6, FALL + 1, t - UP)); }
  end() { const H = this.G.hero; H.leaps = false; H.brake = null; H.lock = true; H.st = 'ground'; H.vel.set(0, 0, 0); H.pos.copy(way(99)).add(this.o); }
}
