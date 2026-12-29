// The rocket board, the same in every place that has one: on his back until he wants it, one button brings it out and puts it away. The stick drives it, fire is the boost (Dennis' motor), duck the drift (src/input.js, two). It goes back on his back by itself where there is no room for it. Nothing is drawn here (src/gfx/riding.js).
import * as THREE from 'three'; const V3 = THREE.Vector3, { sin, cos, PI, hypot } = Math, a = new V3(), b = new V3(), d = new V3(), UP = new V3(0, 1, 0);
// in a room: a roof overhead and walls nearly all round, and that roof reaches as far as the wall. So a wide shop or hall is one, also in its middle; a bridge, an awning or a lane between houses is none
export const ROOM = { high: 14, far: 34, walls: 6 };
export function room(ph, p) {
  a.set(p.x, p.y + 1.3, p.z); if (!ph.ray(a, UP, ROOM.high, 2)) return false; let n = 0;
  for (let i = 0; i < 8; i++) { d.set(sin(i * PI / 4 + .2), 0, cos(i * PI / 4 + .2)); const r = ph.ray(a, d, ROOM.far, 2); if (r && ph.ray(b.copy(r.p).addScaledVector(d, -.5), UP, ROOM.high, 2)) n++; if (n + 7 - i < ROOM.walls) return false; } return true;
}
// ground all round the board: only from there he is put back after a fall, never from an edge that he would go over again
const firm = B => { const { x, y, z } = B.pos; for (const [i, k] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(B.floor(x + i * 1.1, z + k * 1.1, y) - y) > .6) return false; return true; };
// one step, before he himself moves. o.shut: here it stays where it is, o.keep: an action that belongs to the place and not to the board, o.never: in this place it only hangs on his back. G.owns: there is a button for it, G.canRide: and it would do something now
export function ride(G, B, dt, I, o = {}) {
  const H = G.hero; if (B.rider && H.seat !== B) B.rider = null; B.mine = true; G.owns = !o.never; if ((B.look = (B.look || 0) - dt) < 0) { B.look = .12; B.in = !G.hole && room(G.ph, H.pos); } if (G.hole) B.in = false; const no = o.shut || B.in && !(B.rider && B.water) /* under a quay he would fall in */ || !!G.fight && !G.fight.ride;
  if (B.rider) {
    const press = I.act && !o.keep && !G.fight || I.ride; /* in a fight the wrench may come a moment too early: that must not throw him off */ if (!o.keep) G.near = { k: 'off' }; B.boost = push(B, dt, !!I.fire) && !H.lock; B.drift = !!(I.low || I.crouch);
    if (H.dead) B.off(); else if (B.t > .5 && !H.lock) { if (G.under && !G.fight && I.grip && !press) B.off(true); else if (press || no) { if (press) G.said.add('t:off'); B.off(B.up); I.act = I.ride = false; } }
    if (!B.up) B.spent = false; if (!B.up && !B.on && !B.water && B.rider && B.look === .12 && firm(B)) { H.safe.copy(B.pos); H.safeYaw = B.yaw; } G.canRide = !!B.rider; I.fire = I.melee = I.throw = I.blow = I.crouch = I.dodge = false; return;
  }
  B.boost = B.drift = B.fired = false; B.least = 0; B.own(H); if ((G.canRide = !no && B.ready(H)) && I.ride) { I.ride = false; B.out(H); G.near = null; G.emit('mount', {}); }
}
// a short press on the boost lasts a moment, so that the same thumb can go on to the wrench
export const push = (B, dt, on) => { if (on && !B.fired) B.least = .6; B.fired = on; B.least = Math.max(0, (B.least || 0) - dt); return on || B.least > 0; };
// after the step: what is heard and felt of it
export function told(G, B) {
  if (B.popped) { B.popped = false; G.emit('hoverup', {}); } if (B.landed) { G.emit('hoverdown', { k: B.landed }); B.landed = 0; } if (B.hit) { G.emit('bump', { k: B.hit, p: B.pos.clone() }); B.hit = 0; }
  const on = !!B.rider && B.boost; if (on !== !!B.was) { B.was = on; G.emit('boost', { on }); } if (B.kick) { G.emit('kick', { k: B.kick }); B.kick = 0; }
}
