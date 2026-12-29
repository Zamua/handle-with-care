// How a last fight ends. A boss who still has something to say afterwards is not blown to pieces: the last blow stops him, he staggers to the place where the scene after the fight finds him, and there he goes down in one piece.
// A place names that spot: beaten: { zone, t: the boss, at: [x, y, z, yaw], fall: seconds he takes to go down, sink: how far his middle goes into the floor, up: how high he hangs in the end, who: his name in the lines, rails: the middle [x, z] of a turntable he stands on, turn(G, angle) turns it }. The same body is in the scene, also when a saved game begins with it (then he is down already).
// f.down: 0 on his feet, 1 down. foreman.js, cloud_boss.js and snow_cast.js show what that looks like
import { sm, clamp, wrap } from './pose.js';
const { sin, cos, min, max, hypot, atan2, PI } = Math, STOP = .85;
export class Beaten {
  constructor(K, f, g, spot, done) {
    this.K = K; this.f = f; this.g = g; this.spot = spot; this.done = done; this.t = 0; const [x, y, z, yaw] = spot.at, fall = this.fall = spot.fall ?? .8; f.down = 0; f.talk = 0; g.pins = null;
    // no blow left to answer, and not longer on the way than one likes to watch
    const dx = x - f.pos.x, dz = z - f.pos.z, d = this.d = hypot(dx, dz); this.from = f.pos.clone(); this.to = f.pos.clone().set(x, y, z); this.yaw0 = f.yaw; this.way = d > 1.5 ? atan2(dx, dz) : yaw; this.go = d > .3 ? clamp(d / 5.5, .7, 2.8) : 0; if (spot.rails) this.go = max(this.go, 1.2 * Math.abs(wrap(yaw - f.yaw))); this.lies = STOP + this.go + fall; if (!done) this.t = 1e3;
  }
  step(dt) {
    const { f, K, spot } = this, { fx, snd } = K, was = this.t, t = this.t += dt, T0 = STOP, T1 = T0 + this.go, T2 = this.lies, yaw = spot.at[3], u = this.go ? sm(T0, T1, t) : 1, w0 = f.pos.x, w1 = f.pos.z;
    // on rails the way leads along them, and they turn with him
    f.pos.lerpVectors(this.from, this.to, u); if (spot.rails) { const c = spot.rails, w = this.yaw0 + wrap(yaw - this.yaw0) * sm(T0, T1, t), q0 = (this.from.x - c[0]) * sin(this.yaw0) + (this.from.z - c[1]) * cos(this.yaw0), q1 = (this.to.x - c[0]) * sin(yaw) + (this.to.z - c[1]) * cos(yaw), q = q0 + (q1 - q0) * u; f.pos.set(c[0] + sin(w) * q, this.to.y, c[1] + cos(w) * q); f.yaw = w; spot.turn(K.G, w); } const s = hypot(f.pos.x - w0, f.pos.z - w1); if (dt > 0) f.moveV = s / dt; f.du = s;
    if (!spot.rails) { f.yaw = this.yaw0 + wrap(this.way - this.yaw0) * sm(T0 - .3, T0 + .5, t); f.yaw += wrap(yaw - f.yaw) * sm(T1 - .6, T1 + .1, t); } f.toH = f.yaw; f.floor = f.pos.y; f.s += dt; f.down = clamp((t - T1) / this.fall); f.pos.y -= (spot.sink || 0) * sm(0, .75, f.down); f.talk = t > 900 && K.ui.sp && K.ui.who === spot.who ? .10 + .34 * Math.abs(sin(t * 8.5)) * (.6 + .4 * sin(t * 3.1)) : 0;
    if (!this.done) return; const H = K.G.hero, at = t0 => was < t0 && t >= t0;
    // nobody is run over by somebody who has lost
    if (!H.lock) { const x = H.pos.x - f.pos.x, z = H.pos.z - f.pos.z, l = hypot(x, z) || 1, r = f.k.r + .9; if (l < r && H.pos.y < f.pos.y + 3) { const k = min(r - l, 9 * dt); H.pos.x += x / l * k; H.pos.z += z / l * k; } }
    if (was === 0) { snd('metal', f.pos, 1.3); snd('steam', f.pos); K.shake(.7); K.slow = .35; } if (at(.4)) K.slow = 1;
    if (t < T1 && Math.random() < dt * 9) fx.sparks(f.mid, 4, '#ffd27a', 5); if (Math.random() < dt * (t < T2 ? 16 : 5)) fx.puff(f.mid.clone().add({ x: K.rnd(-1, 1), y: K.rnd(0, 1.5), z: K.rnd(-1, 1) }), 1, '#dfe3e8', .7, 1.2, 1.3, 2.2);
    if (at(T2)) { snd('slam', f.pos); snd('metal', f.pos, .8); K.shake(.9); if (!spot.up) for (let i = 0; i < 22; i++) { const w = i / 22 * 2 * PI, q = f.pos.clone(); q.x += cos(w) * f.k.r; q.z += sin(w) * f.k.r; q.y += .15; fx.puff(q, 1, '#cfc4b0', 1, 3.5, .9); } }
    if (at(T2 + .5)) K.audio.sting('won'); if (at(T2 + this.wait)) { const go = this.done; this.done = null; this.t = 1e3; go(); }
  }
}
