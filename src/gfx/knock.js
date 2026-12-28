// The round button for a thrown wrench (bake/bolt.py, rules in sim/knock.js): yellow rim, a ring of light, a pale cap with a wrench on it. The same in every place. Its cage and hoist are drawn here too.
import * as THREE from 'three'; import { Prop } from './model.js';
const V3 = THREE.Vector3, { abs, sin, cos, min, max, PI, random } = Math, Q = 4, RING = .485, DEEP = [.02, .30, 1], MID = [.09, .66, 1], WHITE = [.80, .97, 1], UP = new V3(0, 1, 0), a = new V3();
export class Knocks {
  constructor(R, say) { this.R = R; this.say = say; this.L = new Map(); this.T = 0; }
  make(o) {
    const p = (n, s = true) => { const q = new Prop(this.R, n, s); q.mesh.scale.setScalar(Q); return q; }, B = { box: p('knock'), ring: p('knockring'), cap: p('knockcap'), glow: 0, flash: 0, aim: 0, k: o.k };
    if (o.big > 1) { B.board = p('knockboard'); for (const q of [B.box, B.ring, B.cap, B.board]) q.mesh.scale.setScalar(Q * o.big); }
    if (o.post && !o.cage) { const h = o.p0.y + max(0, o.way?.y || 0) - o.post[1]; B.pole = p('knockpole'); B.pole.mesh.position.set(...o.post); B.pole.mesh.scale.y = Q * h; B.foot = p('knockfoot'); B.foot.mesh.position.set(...o.post); for (const q of [B.pole, B.foot]) q.mesh.rotation.y = o.yaw; }
    // one that goes to and fro runs on a rail, a little longer than its way
    else if (o.way) { const u = o.way.clone().normalize(), l = o.way.length() + 1.5; B.pole = p('knockpole'); B.pole.mesh.position.copy(o.p0).addScaledVector(u, -.75); B.pole.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(u, o.n), u, o.n)); B.pole.mesh.scale.y = Q * l; }
    const c = o.cage; if (c) { B.hoist = p('hoist'); B.hoist.mesh.position.copy(c.foot); B.plate = p('cageplate'); B.lid = p('cagelid'); B.rope = p('boltrope'); }
    this.L.set(o, B); return B;
  }
  parts(B) { return [B.board, B.box, B.ring, B.cap, B.pole, B.foot, B.hoist, B.plate, B.lid, B.rope].filter(Boolean); }
  clear() { for (const B of this.L.values()) for (const q of this.parts(B)) q.dispose(); this.L.clear(); }
  // on: false in scenes and wherever the place is seen from far above
  step(dt, G, fx, on = true) {
    this.T += dt; for (const o of this.L.keys()) if (!G.knocks.includes(o)) { this.clear(); break; } const T = this.T, cam = this.R.cam.position;
    for (const o of G.knocks) {
      const B = this.L.get(o) || this.make(o), d = o.p.distanceTo(cam), live = !o.done && !o.in && (!o.after || G.zones[o.after]?.fin), me = G.aimKnock === o, c = o.cage; for (const q of this.parts(B)) q.on = on && d < 160;
      B.flash = max(0, B.flash - dt * 2.2); B.aim += ((me ? 1 : 0) - B.aim) * min(1, dt * 12); const want = live ? .78 + .22 * sin(T * (me ? 9 : 3.4)) + .5 * B.aim : o.in && !o.done ? 1.1 : 0; B.glow += (want - B.glow) * min(1, dt * 14); const g = B.glow + 2.4 * B.flash;
      const jolt = B.flash * sin(T * 70) * .02; B.box.mesh.position.copy(o.p).addScaledVector(o.n, jolt); B.ring.mesh.position.copy(B.box.mesh.position); B.ring.u.uTint.value.set(.012, .02, .032, max(0, 1 - g * 2.5) * .94); B.cap.mesh.position.copy(o.p).addScaledVector(o.n, jolt - .10 * o.k * o.big); if (B.board) { B.board.mesh.position.copy(o.p); B.board.mesh.rotation.y = o.yaw; } for (const q of [B.box, B.ring, B.cap]) { q.mesh.rotation.y = o.yaw; q.u.uGlowCol.value.set(.42 * g, .92 * g, 1.15 * g); }
      // before a bright sky pale light is lost: a deep blue ring, and the cap does not glow, so that its dark wrench can be read
      if (o.big > 1) { B.ring.u.uGlowCol.value.set(.04 * g, .42 * g, 1.25 * g); B.cap.u.uGlowCol.value.setScalar(0); }
      // can he see it in the picture: only then a word about it
      if (me && on) { const q = a.copy(o.p).project(this.R.cam); o.seen = q.z < 1 && abs(q.x) < .92 && abs(q.y) < .80 && G.ph.clear(cam.clone(), o.p.clone().addScaledVector(o.n, .3)) ? (o.seen || 0) + dt : 0; } else o.seen = 0;
      if (c) this.cage(B, o, c, T);
      if (!on || d > 90) continue;
      if (live) fx.lamp(a.copy(o.p).addScaledVector(o.n, .6), '#5fd8ff', 4.5, (o.big > 1 ? .12 : .5) * g, .05);
      // where the wrench would go now: a ring that closes round it
      if (B.aim > .02) { this.ring(fx, o, .80 + .5 * (1 - B.aim) + .03 * sin(T * 9), 0, 1, .075, WHITE.map(x => x * 2.6), .85 * B.aim, cam); this.ring(fx, o, .80 + .5 * (1 - B.aim), 0, 1, .22, DEEP.map(x => x * 2.2), (o.big > 1 ? .15 : .40) * B.aim, cam); }
      // one that does not stay in: the light runs out round it, faster ticks towards the end
      if (o.in && !o.done && o.sec) { const k = o.left / o.sec; this.ring(fx, o, .80, 0, k, .13, MID.map(x => x * 3), .95, cam); const n = Math.ceil(o.left * (o.left < 2 ? 4 : 2)); if (n !== B.n) { B.n = n; this.say('knocktick', o.p); } } else B.n = 0;
    }
  }
  ring(fx, o, r, from, to, wide, col, al, cam) { r *= o.big; wide *= o.big; const n = max(3, Math.ceil(40 * (to - from))), P = []; for (let i = 0; i <= n; i++) { const w = (from + (to - from) * i / n) * 2 * PI, s = sin(w) * r; P.push(new V3(o.p.x + cos(o.yaw) * s, o.p.y + cos(w) * r, o.p.z - sin(o.yaw) * s).addScaledVector(o.n, .10)); } fx.rib.strip(P, wide, col, al, cam); }
  cage(B, o, c, T) {
    const hung = c.st === 'hung', sw = hung ? sin(T * 1.3) * .035 : 0, x = c.p.x + sw * 2, y = c.p.y + c.y, ly = c.p.y + (c.st === 'hung' || c.st === 'down' ? c.y : c.lid), top = c.foot.y + 5.62, lx = c.st === 'open' ? c.p.x + sin(T * 1.1) * .05 : hung ? x : c.p.x;
    B.plate.mesh.position.set(hung ? x : c.p.x, y, c.p.z); B.plate.mesh.rotation.z = sw; B.lid.mesh.position.set(lx, ly, c.p.z); B.lid.mesh.rotation.z = sw; B.rope.mesh.position.set(c.p.x, top, c.p.z); B.rope.mesh.scale.set(Q, max(.02, top - ly - 1.86) * Q, Q); B.rope.mesh.rotation.z = -sw * .6;
  }
  hit(o, fx, full) { const B = this.L.get(o); if (B) B.flash = 1; const p = o.p.clone().addScaledVector(o.n, .15); fx.sparks(p, 26, '#bfeaff', 9, o.n); fx.sparks(p, 12, '#ffb35a', 6, o.n); fx.p({ x: p.x, y: p.y, z: p.z, life: .32, s0: .4, s1: 3.4, c: full ? WHITE : MID, k: 2.2, kind: 4, ease: 1 }); fx.lamp(p, '#9fe6ff', 9, 2.2, .3); }
}
