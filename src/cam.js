// The camera: behind him, a little to one side when he aims, never inside a wall.
import * as THREE from 'three'; import { damp, clamp, wrap, Spring } from './gfx/pose.js'; const V3 = THREE.Vector3, { sin, cos, max, min, abs, hypot } = Math, a = new V3(), d = new V3(), f = new V3();
export class Cam {
  constructor(cam, ph) { this.c = cam; this.ph = ph; this.yaw = 0; this.pitch = .16; this.dist = 5.0; this.cur = 5.0; this.at = new V3(); this.y = 0; this.shake = 0; this.aim = 0; this.fov = 60; this.kick = new Spring(200, 22); this.t = 0; this.free = 0; this.lookAt = new V3(); this.fwd = new V3(0, 0, 1); this.far = 1; }
  snap(h, yaw = h.yaw) { this.yaw = yaw; this.pitch = .14; this.at.copy(h.pos); this.y = h.pos.y; this.cur = this.dist; this.vyaw = 0; }
  hit(k, y = 0) { this.shake = min(1, this.shake + k); if (y) this.kick.kick(y); }
  step(dt, h, I, set) {
    this.t += dt; const s = set?.sens ?? 1; this.yaw -= I.look[0] * s; this.pitch = clamp(this.pitch + I.look[1] * s * (set?.inv ? -1 : 1), -.95, 1.15); if (I.look[0] || I.look[1]) this.free = 0; else this.free += dt;
    const sp = hypot(h.vel.x, h.vel.z), aim = this.aim = damp(this.aim, I.aim ? 1 : 0, 12, dt);
    // left alone it comes round behind him, slowly, and the more he runs across the picture
    if (this.free > .35 && !I.aim && sp > 2 && !I.still) { const side = wrap(Math.atan2(h.vel.x, h.vel.z) - this.yaw), k = abs(side) < 2.3 ? sin(side) : 0; this.yaw += k * dt * (I.touch ? 1.7 : 1.05) * min(1, sp / 6); this.pitch = damp(this.pitch, h.rail ? .22 : .17, I.touch ? 1.3 : .5, dt); }
    if (h.rail) this.yaw += wrap(h.yaw - this.yaw) * min(1, dt * (this.free > .5 ? 3 : .3));
    // height: jumps do not shake it, ground does lead it
    const gy = h.pos.y; const lag = h.st === 'ground' || h.cling ? 11 : gy < this.y ? 9 : gy > this.y + 1.4 ? 8 : 1.6; this.y = damp(this.y, gy, lag, dt); if (gy > this.y + 2.0) this.y = gy - 2.0; if (gy < this.y - 1.2) this.y = gy + 1.2;
    this.at.x = damp(this.at.x, h.pos.x, 26, dt); this.at.z = damp(this.at.z, h.pos.z, 26, dt); const near = min(1, this.cur / 3);
    const sy = sin(this.yaw), cy = cos(this.yaw), pt = clamp(this.pitch + (this.bump || 0), -.95, 1.3), cp = cos(pt), D = (this.dist - aim * 1.9 + (h.rail || h.hook ? 1.5 : 0) + max(0, this.pitch) * .8 + (this.big = damp(this.big || 0, this.boss ? 1 : 0, 1.5, dt)) * 2.6) * this.far, up = 1.32 + aim * .10 + max(0, -this.pitch) * .15, side = aim * .62 * near; f.set(sy * cp, -sin(pt), cy * cp); a.set(this.at.x - cy * side, this.y + up, this.at.z + sy * side);
    // walls: at once inwards, slowly out again. Feelers beside it notice corners early
    let L = D; for (const [ox, oy] of [[0, 0], [.34, 0], [-.34, 0], [0, .28]]) { d.copy(f).multiplyScalar(-D); d.x -= cy * ox; d.z += sy * ox; d.y += oy; const l = d.length(); d.divideScalar(l); const r = this.ph.ray(a, d, l + .25, false); if (r) L = min(L, max(.55, (r.d - .28) * (ox || oy ? 1.06 : 1))); } { let up = L < 2.1 ? 1 : 0; if (!up && this.bump > .02) { const q = this.pitch, c0 = cos(q); d.set(-sy * c0, sin(q), -cy * c0); const r = this.ph.ray(a, d, 2.7, false); up = r ? .5 : 0; } this.bump = up === .5 ? this.bump : damp(this.bump || 0, up * (.95 - max(0, this.pitch) * .5), up ? 5 : 2.5, dt); } this.cur = L < this.cur ? damp(this.cur, L, 38, dt) : damp(this.cur, L, 4.5, dt); this.cur = min(this.cur, L + .35);
    this.shake = max(0, this.shake - dt * 2.2); const k = this.shake * this.shake, t = this.t * 31, kk = this.kick.step(0, dt), c = this.c; c.position.copy(a).addScaledVector(f, -this.cur); const lift = max(0, 1.7 - this.cur); if (lift && this.ph.clear?.(c.position, d.copy(c.position).setY(c.position.y + lift * .55)) !== false) c.position.y += lift * .5; const low = h.pos.y + .25; if (this.pitch < 0 && c.position.y < low) c.position.y = max(c.position.y, min(low, a.y)); c.position.x += sin(t * 1.1) * k * .16; c.position.y += sin(t * 1.37 + 2) * k * .16;
    c.up.set(0, 1, 0); this.lookAt.copy(a).addScaledVector(f, 30); this.lookAt.y += this.big * 4.2; c.lookAt(this.lookAt); c.rotateZ(sin(t * .9) * k * .025); c.rotateX(kk * .012); const wide = c.aspect < 1 ? 14 : c.aspect < 1.35 ? 5 : 0; this.fov = damp(this.fov, 60 + wide - aim * 9 + min(1, max(0, sp - 7) / 8) * 9, 7, dt); if (abs(c.fov - this.fov) > .02) { c.fov = this.fov; c.updateProjectionMatrix(); } c.getWorldDirection(this.fwd);
  }
}
