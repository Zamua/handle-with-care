// The rocket board as it is seen and heard, in every place that has one: on his back, under his feet, Dennis' flame while he boosts, sparks while he drifts, its light and its two lines (rules: sim/ride.js, sim/hover.js)
import { edges } from './dye.js';
import { Rocket } from './rocket.js'; import { pose } from './hover.js'; const { sin, cos, min, max, abs, random } = Math;
// Dennis' motor at work. B: the board he pushes (yaw: the way they go, v: how fast), f: how much of it. burst: when it starts
export function flame(X, dt, B, f) {
  const { fx, hob } = X, a = hob.jet(X.v()), b = X.v(), s = sin(B.yaw), c = cos(B.yaw), back = X.v(-s, 0, -c), w = B.v * .72;
  for (let i = dt * 80 * f * (fx.more || 1) + random() | 0; i > 0; i--) { const k = random(), u = X.rnd(.05, .30); fx.p({ x: a.x + back.x * u, y: a.y - u * .25, z: a.z + back.z * u, vx: s * B.v * .92 + back.x * X.rnd(2, 6) + X.rnd(-.25, .25), vy: X.rnd(-1.6, -.5), vz: c * B.v * .92 + back.z * X.rnd(2, 6) + X.rnd(-.25, .25), life: X.rnd(.05, .12), s0: .10, s1: .02, c: k < .25 ? [1, .88, .6] : [1, .42 + k * .16, .10], k: 2.2, kind: 0 }); }
  for (let i = dt * 90 * f * (fx.more || 1) + random() | 0; i > 0; i--) fx.p({ x: a.x + back.x * .35 + X.rnd(-.05, .05), y: a.y - .10 + X.rnd(-.05, .05), z: a.z + back.z * .35 + X.rnd(-.05, .05), vx: s * w + back.x * X.rnd(3, 8) + X.rnd(-.8, .8), vy: X.rnd(-1.8, -.2), vz: c * w + back.z * X.rnd(3, 8) + X.rnd(-.8, .8), g: 4, drag: .6, life: X.rnd(.12, .30), s0: .020, s1: .006, c: [1, X.rnd(.45, .75), .16], k: 8, kind: 1, long: 14, pow: .7 });
  if (random() < dt * 34) fx.lamp(b.copy(a).addScaledVector(back, .5), '#ff9a3a', 5.5, 1.1 * f, .07); if (random() < dt * 14) fx.puff(b.copy(a).addScaledVector(back, 1.2), 1, '#d8d2c8', .22, .8, .5, .35);
}
export function burst(X, B, k) { const a = X.hob.jet(X.v()), s = sin(B.yaw), c = cos(B.yaw); for (let i = 0; i < 16; i++) X.fx.p({ x: a.x, y: a.y, z: a.z, vx: s * B.v * .5 - s * 4 + X.rnd(-3, 3), vy: X.rnd(-1.5, 3), vz: c * B.v * .5 - c * 4 + X.rnd(-3, 3), drag: 2, life: X.rnd(.2, .45), s0: .26 * k, s1: .04, c: [1, .7, .26], k: 4, kind: 0 }); }
export class Riding {
  constructor(X) { this.X = X; this.make(); this.trail = [[], []]; this.lies = this.his = false; this.a = X.v(); this.b = X.v(); this.fire = 0; this.on = this.told(); }
  // when the game opens in such a place, the place is there before Hob is: then the board is made with the first picture
  make() { return this.rocket ??= this.X.hob ? new Rocket(this.X.hob, this.X.Gear) : null; }
  // what the rules tell, for the place's `on`
  told() {
    const { X } = this, at = () => X.G.hero.pos, snd = X.snd; return {
      mount() { X.G.said.add('t:ride'); snd('squeak', at()); snd('double', at()); }, hoverup() { snd('high', at()); }, hoverdown({ k }) { snd('land', at(), k); X.cam.hit(.12 + k * .4); }, bump({ k }) { snd('metal', at()); X.cam.hit(min(.6, k * .03)); },
      boost: ({ on }) => { if (!on) return; snd('double', at(), 1.2); snd('whoosh', at(), .8); X.cam.hit(.22); X.cam.rush = max(X.cam.rush || 0, 1); X.hob.clock.set('happy', .8); this.puff = 1; }, kick: ({ k }) => { snd('whoosh', at(), .6 + k * .4); snd('high', at(), .6); X.cam.rush = max(X.cam.rush || 0, k); this.puff = k; }
    };
  }
  leave() { const { X } = this; X.audio.jet?.set(0); this.trail[0].length = this.trail[1].length = 0; this.rocket?.dispose(); if (X.hob?.rocket) X.hob.rocket = null; if (X.hob) X.hob.load = 0; this.rocket = null; }
  // for a scene. lay: the board lies at M and Dennis is on his way to it (way 0 to 1); take: from now on it is his
  lay(M, way = 1) { this.lies = true; this.make(); this.rocket.stand.copy(M); this.rocket.way = way; }
  take() { this.lies = false; this.his = true; } forget() { this.lies = this.his = false; }
  // B: the board, has: is it his by now?
  tick(dt, B, has) {
    const K = this.make(), { X, a, b, trail } = this, { fx, hob, audio } = X, H = X.G.hero, C = X.R.cam.position, r = B.rider, on = !!r && B.t > .2, s = sin(B.yaw), c = cos(B.yaw), P = B.pos; if (!B.pose) B.pose = pose(B);
    has ||= this.lies || this.his; if (!has) { if (hob.rocket) { K.set(null); hob.rocket = null; hob.load = 0; } } else {
      const scene = X.mode === 'scene', cut = this.scene !== scene || C.distanceToSquared(b.copy(this.eye || C)) > .3; (this.eye ??= X.v()).copy(C); this.scene = scene; hob.rocket = K; /* in a close shot of the two their feet are out of the picture: there he hangs on Hob's back as on foot, or he could not look over the shoulder */ if (!scene) K.over = false; K.set(this.lies ? 'stand' : r && !K.over ? 'feet' : 'back', this.lies || cut && scene);
      // Dennis climbs up over the shoulder on the side away from the board. A scene may want the other one, and then the board makes room at the next cut. When he has only just got it, it hangs as it will in play
      if (scene ? cut : (hob.pk || 0) < .02) K.side = scene && !this.his && hob.pside === 1 ? -1 : 1; hob.load = scene ? 0 : K.side;
    }
    const near = P.distanceTo(C) < 60; if (near && (r || !has)) { fx.lamp(a.set(P.x, P.y + .35, P.z), '#2fd8ff', 3.4, .55 + .3 * min(1, B.v / 20), .06); if (B.v > 9 && !B.up && random() < dt * (B.water ? 70 : 16) * min(1, B.v / 20)) { const k = 1 - .75 * min(1, abs(B.glance || 0) / .7); /* somebody turns the camera round him: his own spray must not hide him then */ fx.puff(b.set(P.x - s * (2.2 - k), B.ground + .05, P.z - c * (2.2 - k)), 1, B.water ? '#eaf6ff' : '#b9c4d0', B.water ? .55 * k : .28, B.water ? 2.6 * k : 1.4, .7, .4 * k); } }
    trail.forEach((L, i) => { const d = i ? 1 : -1; if (on && B.v > 6) { const n = X.v(P.x - s * .62 + c * d * .15, P.y + .22, P.z - c * .62 - s * d * .15), l = L.at(-1); if (!l || l.distanceToSquared(n) > .16) L.push(n); while (L.length > 46) L.shift(); } else if (L.length) L.splice(0, 2); if (L.length > 2) fx.rib.strip(L, u => .012 + .05 * u, edges()[i], u => u * u * .85 * min(1, B.v / 16), C); });
    // the flame: a slim one that points a little down, thin near him and with long streaks behind it, because the camera looks right through it at the two of them
    { const vy = B.vel.y - 23 * (B.left || 0), late = on && has && B.up && B.left < .30 && vy < -19; if (late && !this.late) X.snd('spin', P, .8); this.late = late; const braking = !!r && !!B.fall; if (braking && !this.down) { X.snd('catch', P, 1); X.cam.jolt(0, -1, 0, .45); X.hob.clock.set('panic', .5); } this.down = braking;
      if (braking && near) { // the flame turned to the ground, and the smoke it beats out of it
        hob.jet(a); for (let i = dt * 260 + random() | 0; i > 0; i--) { const k = random(); fx.p({ x: a.x + X.rnd(-.08, .08), y: P.y + X.rnd(.2, .5) + B.vel.y * .01, z: a.z + X.rnd(-.08, .08), vx: B.vel.x + X.rnd(-1.4, 1.4), vy: B.vel.y - X.rnd(1, 13), vz: B.vel.z * .95 + X.rnd(-1.4, 1.4), life: X.rnd(.08, .2), s0: .30, s1: .06, c: k < .3 ? [1, .88, .6] : [1, .42 + k * .2, .12], k: 3.2, kind: 0 }); }
        fx.lamp(b.set(a.x, P.y - .3, a.z), '#ff9a3a', 7, 1.0, .06); if (P.y - B.ground < 5) for (let i = dt * 70 + random() | 0; i > 0; i--) { const w = random() * 6.283, r = X.rnd(.3, 1.1); fx.puff(b.set(P.x + B.vel.x * .08 + sin(w) * r, B.ground + .08, P.z + B.vel.z * .08 + cos(w) * r), 1, '#cfc4b0', .5, 4, .8, .5); } } } this.fire += ((on && (B.boost || this.late) ? 1 : 0) - this.fire) * min(1, dt * (B.boost || this.late ? 18 : 9)); const f = this.fire = this.fire < .01 ? 0 : this.fire; if (f && near) flame(X, dt, B, f);
    if (this.puff && near) burst(X, B, this.puff); this.puff = 0;
    // the drift: sparks from the outer edge, blue at first, and golden when it has lasted long enough for a push
    if (on && B.skids && near) { const d = B.skew > 0 ? -1 : 1, hard = min(1, abs(B.skew) / .5), gold = B.driftT > .7; for (let i = dt * 110 * hard + random() | 0; i > 0; i--) { const u = X.rnd(-.6, .5); fx.p({ x: P.x + s * u + c * d * .2, y: P.y + .06, z: P.z + c * u - s * d * .2, vx: c * d * X.rnd(2, 6) + B.vel.x * .45, vy: X.rnd(.8, 3.4), vz: -s * d * X.rnd(2, 6) + B.vel.z * .45, g: 12, drag: .8, life: X.rnd(.14, .34), s0: .018, s1: .005, c: gold ? [1, .72, .25] : [.35, .85, 1], k: 11, kind: 1, long: 12, pow: .7 }); } if (random() < dt * 20) fx.lamp(a.set(P.x, P.y + .2, P.z), gold ? '#ffb347' : '#4fd4ff', 4, 1.1 * hard, .08); }
    this.skid = (this.skid || 0) + ((on && B.skids ? 1 : 0) - (this.skid || 0)) * min(1, dt * 10); if (!B.on && (this.skid > .02 || this.loud)) { this.loud = this.skid > .02; audio.grind?.set(this.loud ? .07 * this.skid * min(1, B.v / 18) : 0, 900 + B.v * 22 + abs(B.skew || 0) * 500); }
    audio.jet?.set(r ? .035 + .10 * min(1, B.v / 30) + .16 * f : 0, 240 + B.v * 24 + (B.up ? 160 : 0) + 420 * f);
  }
}
