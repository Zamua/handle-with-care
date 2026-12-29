// The sky over the bay: how light it is, the pieces of the town that hang in it. What is baked as own:<name> is moved from here through G.dawn.at[name] = { x, y, z, yaw, tip, on } (from where it was baked; left out: 0, on: true).
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { state, light, isRight } from '../dawn_rules.js'; import { env, SUNRISE, STORM } from '../dawn_light.js';
const { sin, cos, min, max, abs, hypot, PI } = Math, V3 = THREE.Vector3, UP = new V3(0, 1, 0);
// the ship: how it hangs over the bay, broken, and how it lies in the water once it is down. A scene that moves it sets G.dawn.ship to a pose of its own and takes it away again
export const HUNG = { p: [34, 66, 8], yaw: -.7, tip: .20, roll: .26, s: 1.9 }, WRECK = { p: [26, 2.5, 66], yaw: 1.45, tip: -.10, roll: .30, s: 1.3 };
// the houses that are still up there: [kind, x, z, height it hangs at, whom it waits for]. They sink slowly, and stay at their height until their place is all right; then they go home over the hill or over the roofs
const TINT = [[1.08, 1.04, .96], [1.16, .66, .56], [.58, .86, 1.10], [.74, 1.06, .62], [1.20, .92, .46], [1.08, .66, .84]], rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
export const HOUSES = Array.from({ length: 54 }, (_, i) => { const far = i >= 24, w = rnd() * PI * 2, r = far ? 120 + rnd() * 150 : 40 + rnd() * 70, id = ['market', 'hill', 'rock'][i % 3]; return { k: 'ABC'[i % 3 ^ (i / 7 & 1)] || 'A', x: -30 + sin(w) * r, z: 0 + cos(w) * r, y: (far ? 34 : 44) + rnd() * 42, up: 26 + rnd() * 90, yaw: rnd() * 6.28, tip: (rnd() - .5) * .3, roll: (rnd() - .5) * .34, s: far ? 1.9 : 1.5, t: TINT[i % 6], id, o: rnd() * 9, last: i % 9 === 4 }; });
// the solid of a moved piece: [name, middle of its foot, width, height, depth]
const BODY = [['block', [-37, 3.2, 41.6], 12, 6.6, 19.2], ['lighthouse', [78, 6.2, 63.5], 9, 30, 9]];
export const HANG = 30;       // how high the lighthouse hangs over its rock until the rock is all right
// what of the town can be moved as a whole, and what makes it solid. A scene that plays before the game has made its first step calls it itself
export const own = G => { const S = state(G); if (!S.at) { S.at = { block: {}, lighthouse: { y: HANG } }; S.body = Object.fromEntries(BODY.map(([n, p, w, h, d]) => { const m = new Mover('own:' + n, w, h, d, 3); m.pos.set(p[0], p[1] + h, p[2]); m.y0 = p[1] + h; G.ph.movers.push(m); return [n, m]; })); } };
export default {
  id: 'sky',
  before(G, dt) {
    const S = state(G); own(G);
    // the block of houses is moved by engine_rules.js. The lighthouse comes down once its rock is all right
    const go = (q, k, to, v) => { const d = to - (q[k] || 0); q[k] = (q[k] || 0) + (abs(d) < v * dt ? d : Math.sign(d) * v * dt); }; if (!S.at.lighthouse.own) go(S.at.lighthouse, 'y', isRight(G, 'rock') ? 0 : HANG, G.time < .5 ? 999 : 6);
    // the wreck is solid where it lies
    if (!S.wreck) { const m = S.wreck = new Mover('own:wreck', 20, 13, 52, 3); m.pos.set(WRECK.p[0], WRECK.p[1] + 5, WRECK.p[2]); m.yaw = WRECK.yaw; m.on = false; G.ph.movers.push(m); } S.wreck.on = G.done.has('one') && !S.ship && !G.done.has('cleared');
    for (const n in S.body) { const m = S.body[n], q = S.at[n], y = m.y0 + (q.y || 0); m.on = q.on !== false && (q.y || 0) < 40; m.vel.set(0, dt > 0 ? (y - m.pos.y) / dt : 0, 0); m.pos.y = y; }
  },
  make(X) {
    let own = null, k = -1, far = '', L = null; const mk = () => ({ A: new X.Gear(X.R, 'homeA', 30), B: new X.Gear(X.R, 'homeB', 30), C: new X.Gear(X.R, 'homeC', 30), ship: new X.Gear(X.R, 'ship', 1) }), q0 = new THREE.Quaternion(), p0 = new V3(), s0 = new V3(), smoke = { t: 0 }; const A = new THREE.Matrix4(), B = new THREE.Matrix4(), N = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ');
    const find = () => { own = new Map(); for (const m of X.world().chunks) { const n = m.userData.own; if (!n) continue; m.updateMatrix(); const q = own.get(n) || own.set(n, { L: [], c: new THREE.Box3() }).get(n); q.L.push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); q.c.union(m.userData.box); } }, c = new V3();
    const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
    return {
      // S.sun: a scene may set how light it is by itself (0 to 1, 1.6: the sun has come up)
      leave() { own = null; k = -1; X.R.env(env); if (L) for (const n in L) L[n].dispose(); L = null; }, reset() { k = -1; far = ''; },
      // S.houses: a function (h, i) => { x, y, z, yaw, tip, roll, on } that takes the houses over (the ending does)
      air(dt, G) {
        const S = state(G), T = G.time, fx = X.fx; L ??= mk(); for (const n in L) L[n].begin(); X.stage.barge.on = false;
        for (const [i, h] of HOUSES.entries()) { if (S.houses) { const p = S.houses(h, i, T); if (p && p.on !== false) L[h.k].add(A.compose(p0.set(p.x, p.y, p.z), q0.setFromEuler(E.set(p.tip || 0, p.yaw || 0, p.roll || 0)), s0.setScalar(h.s)), ...h.t); continue; }
          h.home = isRight(G, h.id) && !h.last ? min(1, (h.home || 0) + (G.time < 1 ? 1 : dt / 26)) : 0; if (h.home >= 1) continue; const e = h.home * h.home * (3 - 2 * h.home), d = hypot(h.x + 30, h.z) || 1, y = h.y + h.up * Math.exp(-T / 90) + sin(T * .23 + h.o) * 1.1; const ox = h.x < 30 ? -250 - i * 3 : h.x + (h.x + 30) / d * 190, oz = h.x < 30 ? h.z * 1.25 : h.z + h.z / d * 190;
          L[h.k].add(A.compose(p0.set(h.x + (ox - h.x) * e, y + (16 - y) * e * e, h.z + (oz - h.z) * e), q0.setFromEuler(E.set((h.tip + sin(T * .31 + h.o) * .05) * (1 - e), h.yaw + T * .012 * (i & 1 ? 1 : -1), (h.roll + sin(T * .27 + h.o * 2) * .06) * (1 - e))), s0.setScalar(h.s)), ...h.t); }
        const w = S.ship || (G.done.has('one') ? WRECK : HUNG); if (!G.done.has('cleared')) { const b = w === HUNG ? 1 : 0; p0.set(w.p[0], w.p[1] + sin(T * .3) * .8 * b, w.p[2]); L.ship.add(A.compose(p0, q0.setFromEuler(E.set(w.tip + sin(T * .21) * .02 * b, w.yaw, w.roll + sin(T * .17) * .03 * b)), s0.setScalar(w.s))); if (!(S.climb > 0) && (smoke.t -= dt) < 0) { smoke.t = .16; c.set((Math.random() - .5) * 12, 7, -14 + Math.random() * 10).applyMatrix4(A); fx.puff(c, 1, '#3a3640', 3.4, 2.2, 3.6, .3); if (Math.random() < .16) fx.sparks(c, 7, '#ffc070', 6); } }
        for (const n in L) L[n].end();
      },
      tick(dt, G) {
        this.air(dt, G); const S = state(G); if (!own) find(); for (const n in S.at || {}) { const q = S.at[n], o = own.get(n); if (!o) continue; o.c.getCenter(c); A.makeTranslation(c.x + (q.x || 0), c.y + (q.y || 0), c.z + (q.z || 0)).multiply(B.makeRotationFromEuler(E.set(q.tip || 0, q.yaw || 0, q.roll || 0))).multiply(N.makeTranslation(-c.x, -c.y, -c.z)); for (const p of o.L) { p.m.visible = q.on !== false; p.m.matrix.multiplyMatrices(A, p.base); p.m.matrixWorld.copy(p.m.matrix); p.m.userData.box.copy(p.box).applyMatrix4(A); } }
        const to = S.sun ?? light(G), was = k; k = k < 0 || S.sun !== undefined ? to : k + (to - k) * min(1, dt * .25); const w = S.storm || 0, sd = S.aside || 0, now = w.toFixed(2) + sd.toFixed(3) + (S.skyKey || ''); if (abs(k - was) > .002 || now !== far) { far = now; const e = Object.fromEntries(Object.keys(env).map(n => [n, mix(env[n], SUNRISE[n], min(1, k))])); if (w > 0 || sd > 0) { e.air = 1; for (const n in STORM) e[n] = mix(e[n], STORM[n], n === 'az' || n === 'el' ? sd : w); } /* the storm on top (tilly_sky.js) */ S.sky?.(e); X.R.env(e); }
      },
    };
  },
};
