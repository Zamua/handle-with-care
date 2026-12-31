// The way back over the bay (G.dawn.course, ride.js): buoys show the way, and bits of the ship come down in front of the board. A mark on the water says where, long before it lands. Whoever is under it is thrown aside and slowed down, nothing worse; what has landed floats for a while and has to be steered round
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { state } from '../dawn_rules.js';
const V3 = THREE.Vector3, { sin, cos, min, max, hypot, atan2, random, PI } = Math, UP = new V3(0, 1, 0), DOWN = new V3(0, -1, 0), o = new V3();
export const FALL = 1.9, HIGH = 46, FLOAT = 9, KINDS = [['bit_plate', 4.4, 3.2], ['bit_funnel', 2.6, 4.4], ['bit_wheel', 3.5, 3.5]];
// only on open water: nothing solid above it, no shore under it
const open = (G, x, z) => !G.ph.ray(o.set(x, 60, z), DOWN, 59.8, 2);
const drop = (G, S, x, z) => { if (!open(G, x, z) || S.bits.some(b => hypot(b.p.x - x, b.p.z - z) < 5)) return; const k = random() * 3 | 0, [name, w, d] = KINDS[k], m = new Mover(name, w, 1.1, d, 3), yaw = random() * PI; m.pos.set(x, .5, z); m.yaw = yaw; m.on = false; G.ph.movers.push(m); S.bits.push({ k, p: new V3(x, HIGH, z), at: new V3(x, .05, z), yaw, t: 0, m }); };
const gone = (G, S, b) => { const i = G.ph.movers.indexOf(b.m); if (i >= 0) G.ph.movers.splice(i, 1); S.bits.splice(S.bits.indexOf(b), 1); };
export default {
  id: 'chase',
  before(G, dt) {
    const S = state(G), C = S.course, B = S.ride, H = G.hero; S.bits ??= []; const on = C?.on && B?.rider && C.i < C.L.length && !H.lock;
    if (on && B.v > 5 && (S.next = (S.next ?? 1.6) - dt) < 0) {      // ahead of him, where he will be when it lands, and now and then right on his way
      S.next = 1.15 - .05 * C.i + random() * .5; const l = FALL * B.v + 5 + random() * 9, q = C.L[C.i].p, w = atan2(q.x - B.pos.x, q.z - B.pos.z), side = (random() < .35 ? 0 : (random() < .5 ? -1 : 1) * (4 + random() * 7)); drop(G, S, B.pos.x + sin(w) * l + cos(w) * side, B.pos.z + cos(w) * l - sin(w) * side);
    }
    for (const b of [...S.bits]) {
      b.t += dt; if (b.t < FALL) { const k = b.t / FALL; b.p.y = HIGH * (1 - k * k); G.warn(b.at, 3, k, 1); continue; }
      if (!b.down) { b.down = true; b.p.y = 0; G.emit('splashed', { p: b.at.clone() }); const x = H.pos.x - b.at.x, z = H.pos.z - b.at.z, d = hypot(x, z); if (B?.rider && d < 3 && H.pos.y < 3.5) { const l = d || 1; B.vel.multiplyScalar(.35); B.vel.x += x / l * 7; B.vel.z += z / l * 7; B.hit = 9; b.miss = true; } }
      const f = b.t - FALL; b.p.y = -max(0, f - FLOAT) * .9 - .9 * Math.exp(-f * 2.2) * cos(f * 5); b.m.on = f > .35 && f < FLOAT && !(hypot(H.pos.x - b.at.x, H.pos.z - b.at.z) < 2.6 && !b.m.on); if (f > FLOAT + 2.4 || G.done.has('chased') && f > 3) gone(G, S, b);
    }
  },
  make(X) {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), a = new V3(), one = new V3(1, 1, 1); let L = null, said = 0;
    return {
      leave() { if (L) for (const k in L) L[k].dispose(); L = null; }, reset() { said = 0; },
      on: { splashed({ p }) { X.splash?.(p, 1.1); X.snd('splash', p); X.cam.hit(max(0, .5 - p.distanceTo(X.G.hero.pos) / 40)); if (!X.G.said.has('run1')) { X.G.said.add('run1'); X.say('run1'); } }, passed({ i }) { if (i >= 5 && i < 8 && !X.G.said.has('run2')) { X.G.said.add('run2'); X.say('run2'); } } },
      tick(dt, G) {
        const S = state(G), C = S.course, T = G.time; if (!C?.on && !S.bits?.length) { if (L) this.leave(); return; }
        L ??= { bit_plate: new X.Gear(X.R, 'bit_plate', 14), bit_funnel: new X.Gear(X.R, 'bit_funnel', 14), bit_wheel: new X.Gear(X.R, 'bit_wheel', 14), buoy: new X.Gear(X.R, 'buoy', 24) }; for (const k in L) L[k].begin();
        for (const b of S.bits || []) { const f = b.t - FALL, air = f < 0; L[KINDS[b.k][0]].add(M.compose(b.p, q.setFromEuler(e.set(air ? f * 2.1 : sin(T * 1.7 + b.yaw) * .07, b.yaw, air ? f * 1.4 : cos(T * 1.3 + b.yaw) * .06)), one)); if (air && random() < dt * 22) X.fx.puff(a.copy(b.p), 1, '#4a4450', .9, 1.2, .9, .2); }
        // two buoys on either side of every point, the next ones are lit
        if (C?.on) for (const [i, g] of C.L.entries()) { if (g.p.y > 1) continue; const p = C.L[i - 1]?.p || C.p, w = atan2(g.p.x - p.x, g.p.z - p.z), r = g.r * .72; for (const s of [-1, 1]) { a.set(g.p.x + cos(w) * r * s, sin(T * 1.1 + i + s) * .12, g.p.z - sin(w) * r * s); L.buoy.add(M.compose(a, q.setFromEuler(e.set(sin(T * 1.3 + i) * .08, 0, cos(T * 1.1 + s) * .08)), one)); if (i === C.i || i === C.i + 1) X.fx.lamp(a.setY(a.y + 2.4), i === C.i ? '#ffd070' : '#ff9a50', 9, i === C.i ? 2.2 + sin(T * 6) * .5 : 1, dt); } }
        for (const k in L) L[k].end();
      },
    };
  },
};
