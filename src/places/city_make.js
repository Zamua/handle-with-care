// The city as it is seen and heard: sky, traffic, crowds, the board and its light
import { Crowd, CLIPS } from '../gfx/crowd.js'; import { Riding } from '../gfx/riding.js'; import { state, SEA } from './city_rules.js'; import { SIZE, WHO } from './city_life.js'; import { join } from './city/parts.js';
const { sin, cos, min, max, abs, PI, random, hypot, floor, atan2 } = Math;
export const env = { az: 238, el: 16, sun: [1, .68, .38], sunI: 8.4, zen: [.07, .22, .52], hor: [.92, .66, .62], haze: [.78, .56, .56], hazeSun: [.50, .25, .13], gi: [2.7, 2.65, 3.1], gnd: [.44, .32, .36], fog: [.0005, .03, 0, .00018], air: .42, cloud: .42, stars: 0, exposure: .88, sat: 1.18, bloom: 1.15, rays: .11 };
const COUNT = { car: 60, taxi: 34, van: 34, sport: 34, bus: 10, train: 6, bot: 24, waiter: 30, board: 2, cabin: 4, dog: 24, cat: 20, leg: 130, tail: 44, pigeon: 60, wing: 60, duck: 14, buoy: 40 }, FAR = { high: 1, mid: .85, low: .6, least: .42 };
export default function make(X) {
  const { THREE, R, U, snd, v, sm } = X, M4 = THREE.Matrix4, V3 = THREE.Vector3, M = new M4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), a = v(), b = v(), one = v(1, 1, 1), sz = v(), ball = new THREE.Sphere(new V3(), 6), W = Object.fromEntries(Object.entries(COUNT).map(([n, k]) => [n, new X.Gear(R, n, k)])), crowd = new Crowd(R, WHO), riding = new Riding(X), parts = join(X), S = { t: 0 }, cloud = document.createElement('div'); cloud.id = 'bub'; document.body.append(cloud);
  // o: { x, z, yaw }; nothing is worked out for what the camera does not see (what is close may still throw a shadow into the picture)
  const seen = (x, y, z, r, far) => { const C = R.cam.position, d = hypot(x - C.x, y - C.y, z - C.z); if (d > far) return false; if (d < 26 || !R.fr) return true; ball.center.set(x, y, z); ball.radius = r; return R.fr.intersectsSphere(ball) && !hid?.point(x, y + r * .4, z); }; let hid = null;
  const put = (g, x, y, z, yaw, col = [1, 1, 1], pitch = 0, roll = 0, s = 1) => W[g].add(M.compose(a.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, roll)), sz.setScalar(s)), ...col);
  const spot = new V3(), look = p => { spot.copy(p); spot.y += 1; if (!R.fr) return false; ball.center.copy(spot); ball.radius = 2; return R.fr.intersectsSphere(ball) && spot.distanceTo(R.cam.position) < 90; };
  // the buoys: one every 38 m along the line where the board turns round
  const ring = []; { const { b: B, r } = SEA, n = 18, seg = r * PI / 2; for (let k = 0; k < 4; k++) { const u = v(cos(k * PI / 2), 0, sin(k * PI / 2)), w = v(-u.z, 0, u.x); for (let i = 0; i < n; i++) { const s = -B + 2 * B * i / n; ring.push([u.x * (B + r) + w.x * s, u.z * (B + r) + w.z * s]); } for (let i = 0, m = Math.round(seg / 38); i < m; i++) { const q = i / m * PI / 2; ring.push([(u.x + w.x) * B + (u.x * cos(q) + w.x * sin(q)) * r, (u.z + w.z) * B + (u.z * cos(q) + w.z * sin(q)) * r]); } } }
  return {
    riding, who: parts.who, go: parts.go, over: parts.over, S, crowd, leave() { riding.leave(); parts.leave(); for (const k in W) W[k].dispose(); crowd.dispose(); cloud.remove(); }, reset() { parts.reset(); S.line = null; cloud.style.opacity = 0; riding.trail[0].length = riding.trail[1].length = 0; },
    on: { ...parts.on, ...riding.on, home({ p }) { snd('tink', p); }, ding({ p }) { snd('tink', p); }, liftgo({ p }) { snd('motor', p); }, flutter({ p }) { snd('show_flap', p, .5); }, honk({ p }) { snd('horn', p, .5); } },
    tick(dt, G) {
      const C = state(G), L = C.life, B = C.board, H = G.hero, fx = X.fx, far = FAR[R.qn] || .8, T = S.t += dt; C.seen = look; hid = crowd.hid = X.world()?.hides; X.stage.barge.on = false; X.stage.van.on = false; parts.tick(dt, G); for (const k in W) W[k].begin(); crowd.begin();
      if (L) {
        const Y = L.Y; for (const l of L.loops) { if (!seen(l.x, Y, l.z, l.r, 260 * far + l.r)) continue; for (const c of l.C) if (seen(c.x, Y + 1, c.z, 6, 260 * far)) put(c.kind, c.x, Y + .10 + sin(T * 2.1 + c.s * .1) * .025, c.z, c.yaw, c.col, 0, 0); }
        // the streets in the air, seen from below and from the roofs
        const E = R.cam.position, reach = 330 * far, kinds = ['car', 'sport', 'van', 'taxi', 'car']; for (const s of L.sky) { const o = s.ns ? E.x : E.z, along = s.ns ? E.z : E.x; if (abs(o - s.c) > reach) continue; const run = s.s0 + L.t * s.v * s.dir, i0 = Math.ceil((along - reach - run) / s.gap), i1 = floor((along + reach - run) / s.gap); for (let i = i0; i <= i1; i++) { const z = run + i * s.gap, id = ((i * 13 + s.seed * 5) % 45 + 45) % 45, x = s.ns ? s.c : z, w = s.ns ? z : s.c, y = s.y + (id % 3) * .9; if (!seen(x, y, w, 5, reach)) continue; const k = kinds[id % 5], near = 1 - sm(reach * .82, reach, hypot(x - E.x, y - E.y, w - E.z)); if (near > .02) put(k, x, y, w, s.ns ? s.dir > 0 ? 0 : PI : s.dir * PI / 2, k === 'taxi' ? [1, .8, .22] : L.paint[id % 9], 0, 0, near); } }
        for (const t of L.trains) for (const c of t.cars || []) if (seen(c.x, L.e.my + 1, c.z, 8, 420 * far)) put('train', c.x, L.e.my + .62, c.z, c.yaw, [.96, .97, 1]);
        const wide = 150 * far, up = C.look; for (const w of L.walk) if (abs(w.x - E.x) < wide && abs(w.z - E.z) < wide) crowd.add(crowd.by[w.who], w.x, Y + .16, w.z, up ? atan2(up[0] - w.x, up[1] - w.z) : w.yaw, up ? 'look' : 'walk', w.off, up ? 1 : w.v / CLIPS.walk.v / w.size, w.size, w.tint);
        for (const p of L.talk) if (abs(p.x - E.x) < wide && abs(p.z - E.z) < wide) crowd.add(crowd.by[p.who], p.x, p.y, p.z, up ? atan2(up[0] - p.x, up[1] - p.z) : p.yaw, up ? 'look' : p.clip, p.off, .85 + p.off * .3, p.size, p.tint);
        for (const p of L.sit) if (abs(p.x - E.x) < wide * .8 && abs(p.z - E.z) < wide * .8) crowd.add(crowd.by[p.who], p.x, p.y, p.z, p.yaw, 'sit', p.off, .8 + p.off * .4, p.size, p.tint);
        C.fauna?.draw(put, seen, far);
        // waiters on one wheel go round between the tables, post flies overhead
        const cf = C.spots?.cafe || []; for (let i = 0; i < cf.length; i += 5) { const [x, y, z] = cf[i]; if (!seen(x, y + .6, z, 2, 90 * far)) continue; const w = T * .5 + i; put('waiter', x + sin(w) * 1.75, y, z + cos(w) * 1.75, w + PI / 2, [.98, .96, .92], .05, sin(T * 3 + i) * .03, .95); }
        for (let i = 0; i < 24; i++) { const w = T * .045 + i * .7, x = E.x + ((sin(i * 91.7 + w) * 60 + i * 37 - E.x) % 120 + 180) % 120 - 60, z = E.z + ((cos(i * 53.3 + w * 1.3) * 60 + i * 71 - E.z) % 120 + 180) % 120 - 60, y = Y + 8.5 + i % 5 * 1.6; if (seen(x, y, z, 1, 90)) put('bot', x, y + sin(T * 2 + i) * .2, z, w * 3 + i, [1, .9, .75], .12, 0, 1.2); }
      }
      // they rock on the waves, blink, and lean out of the way when he comes close
      ring.forEach(([x, z], i) => { let dx = x - H.pos.x, dz = z - H.pos.z, d = hypot(dx, dz); if (d > 260 * far) return; const k = max(0, 2.6 - d); if (k) { x += dx / (d || 1) * k; z += dz / (d || 1) * k; } if (!seen(x, 1, z, 3, 260 * far)) return; const w = T * 1.1 + i * 2.1; put('buoy', x, .06 + sin(w) * .12, z, i, [1, 1, 1], sin(w * .8) * .10 + k * .12, cos(w * .7) * .10); if ((T * .5 + i * .37) % 1 < .5 && d < 120) fx.lamp(a.set(x, 2.8, z), '#ffb52e', 7, .9, .12); });
      for (const l of C.lifts) if (seen(l.m.pos.x, l.m.pos.y + 1, l.m.pos.z, 3, 300 * far)) put('cabin', l.m.pos.x, l.m.pos.y, l.m.pos.z, l.m.yaw);
      // what somebody says stands over their head, smaller the further away
      const h = C.hear, w = h && X.G === G && document.body.classList.contains('play') ? h.on : null, line = w && h.L[h.i][1]; if (S.line !== line) { S.line = line; if (line) cloud.textContent = line; cloud.style.opacity = line ? 1 : 0; } if (w) { b.set(w.x, w.y + (crowd.by[w.who]?.tall || 1.6) * w.size + .28, w.z).project(R.cam); const on = b.z < 1 && abs(b.x) < 1.15 && abs(b.y) < 1.1, k = max(.62, min(1, 5.5 / max(1, h.far))); cloud.style.visibility = on ? 'visible' : 'hidden'; if (on) { const [x, y] = X.aside(cloud, (max(-.72, min(.72, b.x)) * .5 + .5) * innerWidth, (-min(.8, b.y) * .5 + .5) * innerHeight, k, dt); cloud.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) scale(${k.toFixed(3)})`; } }
      if (B) {
        riding.tick(dt, B, !!B.mine); if (!B.mine && !riding.lies && !riding.his) put('board', B.pos.x, B.pos.y + .26 + sin(T * 2.3) * .025, B.pos.z, B.yaw, [1, 1, 1], sin(T * 1.7) * .02, sin(T * 1.3 + 1) * .02);
      }
      for (const k in W) W[k].end(); crowd.end();
    },
  };
}
