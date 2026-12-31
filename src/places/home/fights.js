// What the houses do in the first two fights. In the harbour one is shaken over their heads, and something falls out of it for each wave and stays; in the market two go up and come down again in turns, so what one hides behind comes and goes.
// { k: 'shaken', id, p, zone, items: [{ own, p, size, a, spring }] }, { k: 'lifted', id, p, zone, size, h, off }. own: the piece of the world that is moved with it
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, PI } = Math, DEG = PI / 180;
export const CYCLE = 18, FALL = .85, sm = k => { k = min(1, max(0, k)); return k * k * (3 - 2 * k); };
const S = G => G.fights ??= { shaken: [], lifted: [] };
// how high a house is t seconds into its round: 9 s down, it trembles, goes up, hangs there, comes down fast
export const high = t => t < 8 ? 0 : t < 9.6 ? sm((t - 8) / 1.6) : t < 16.4 ? 1 : t < 17.1 ? 1 - ((t - 16.4) / .7) ** 2 : 0;
// out from under something that comes down
function aside(p, m, r) { const dx = p.x - m.pos.x, dz = p.z - m.pos.z, [w, , d] = m.size, X = w + r - abs(dx), Z = d + r - abs(dz); if (X <= 0 || Z <= 0) return false; if (X < Z) p.x += (dx < 0 ? -1 : 1) * X; else p.z += (dz < 0 ? -1 : 1) * Z; return true; }
const bang = (G, p, r, dmg) => { const H = G.hero; if (!H.dead && Math.hypot(H.pos.x - p.x, H.pos.z - p.z) < r && H.pos.y - p.y < 1.4) G.hurt(dmg, p, 1.2); for (const f of G.foes) if (!f.dead && !f.k.boss && Math.hypot(f.pos.x - p.x, f.pos.z - p.z) < r) f.hit(f.k.heavy ? 40 : 90, p, {}); G.smash(p, r); };
export default {
  id: 'fights',
  ent(G, e) {
    const [x, y, z] = e.p; if (e.k === 'shaken') { const fin = G.done.has(e.zone) || G.zones[e.zone]?.fin; S(G).shaken.push({ id: e.id, zone: e.zone, p: new V3(x, y, z), t: 9, n: 0, items: e.items.map(i => { const m = new Mover('fall:' + i.own, i.size[0], i.size[1], i.size[2], 3); m.pos.set(i.p[0], i.p[1] + i.size[1], i.p[2]); m.yaw = i.a * DEG; m.on = !!fin; G.ph.movers.push(m); return { ...i, m, to: new V3(...i.p), y: fin ? 0 : null, t: 0, hop: 9 }; }) }); return true; }
    if (e.k === 'lifted') { const m = new Mover('lift:' + e.id, e.size[0], e.size[1], e.size[2], 4); m.pos.set(x, y + e.size[1], z); G.ph.movers.push(m); S(G).lifted.push({ ...e, m, y0: y, at: new V3(x, y, z), t: e.off, k: 0 }); return true; } return false;
  },
  before(G, dt) {
    for (const s of S(G).shaken) {
      const z = G.zones[s.zone]; s.t += dt; if (z?.fin) for (const i of s.items) if (i.y === null) { i.y = 0; i.m.on = true; }
      if (z?.on && !z.fin && s.n <= (z.wave || 0) && s.n < s.items.length && s.t > 4) { s.t = 0; const i = s.items[s.n++]; i.y = s.p.y - i.p[1]; i.t = -1.7; G.emit('shaking', { p: s.p }); }
      for (const i of s.items) { i.hop += dt; if (i.y === null || i.m.on) { if (i.spring && i.m.on) { const H = G.hero; if (H.st === 'ground' && H.gnd?.mover === i.m && !H.lock && !H.dead) { H.st = 'air'; H.kind = 'jump'; H.jumps = 1; H.vel.y = 12.5; H.tAir = 0; H.gnd = null; i.hop = 0; G.emit('bounce', { p: H.pos.clone() }); } } continue; }
        i.t += dt; G.warn(i.to, 1.7, min(1, (i.t + 1.7) / (1.7 + FALL)), 1); i.y = i.t < 0 ? s.p.y - i.p[1] : max(0, (s.p.y - i.p[1]) * (1 - (i.t / FALL) ** 2)); if (i.t >= FALL) { i.y = 0; i.m.on = true; bang(G, i.to, 1.7, 7); aside(G.hero.pos, i.m, .5); G.emit('thud', { p: i.to, own: i.own }); } }
    }
    for (const l of S(G).lifted) {
      const z = G.zones[l.zone], on = z?.on && !z.fin, was = l.k, m = l.m; if (on || l.k > 0) { const t0 = l.t; l.t = (l.t + dt) % CYCLE; if (!on && l.k > 0 && l.t < 16.4) l.t = l.t < 9.6 ? 16.4 + (1 - l.k) * .1 : 16.4; if (t0 < 7 && l.t >= 7 && on) G.emit('shaking', { p: l.at }); l.k = high(l.t); if (l.t > 15 && l.t < 17.1) G.warn(l.at, l.size[0] * .72, min(1, (l.t - 15) / 1.6), 1); }
      const y = l.y0 + l.size[1] + l.k * l.h; m.vel.set(0, dt > 0 ? (y - m.pos.y) / dt : 0, 0); m.pos.y = y; const foot = y - l.size[1];
      if (l.k < was) { const H = G.hero; if (H.pos.y < foot + .5 && H.pos.y + 1.6 > foot && aside(H.pos, m, .5)) G.hurt(8, l.at, 1.2); for (const f of G.foes) if (!f.dead && f.pos.y < foot + .5 && f.pos.y + f.k.h > foot && aside(f.pos, m, f.k.r + .1)) f.hit(f.k.heavy ? 40 : 90, l.at, {}); if (l.k === 0) G.emit('thud', { p: l.at, big: 1 }); }
    }
  },
  make(X) {
    let own = null, G0 = null; const A = new THREE.Matrix4(), B = new THREE.Matrix4(), N = new THREE.Matrix4(), E = new THREE.Euler();
    const find = () => { own = new Map(); for (const m of X.world().chunks) { const n = m.userData.own; if (!n) continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); } };
    // moved by M and turned a little round the point c
    const move = (n, c, dy, rx, rz, on = true) => { for (const o of own.get(n) || own.get('own:' + n) || []) { o.m.visible = on; if (!on) continue; A.makeTranslation(c.x, c.y + dy, c.z).multiply(B.makeRotationFromEuler(E.set(rx, 0, rz))).multiply(N.makeTranslation(-c.x, -c.y, -c.z)); o.m.matrix.multiplyMatrices(A, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(A); } }, c = new V3();
    return {
      leave() { own = null; },
      on: { shaking({ p }) { X.snd('crumple', p); X.snd('clack', p, .8); X.cam.hit(.15); }, thud({ p, big, own }) { X.snd('slam', p); if (own === 'fallpiano') X.snd('piano', p); else if (own === 'fallbath') X.snd('clang', p); X.fx.puff(p, big ? 22 : 12, '#cbbfa8', .7, big ? 5 : 3.4, .7); X.cam.hit(max(0, .6 - p.distanceTo(X.G.hero.pos) / 30)); } },
      tick(dt, G) { if (!G) return; if (!own || G0 !== G) { find(); G0 = G; } const t = G.time, F = S(G);
        for (const s of F.shaken) { const k = s.t < 1.9 ? 1 : .12, w = s.t < 1.9 ? 17 : 1.1; move(s.id, c.set(s.p.x, s.p.y + 18, s.p.z), k > .5 ? sin(t * 23) * .18 : 0, sin(t * w) * .035 * k, cos(t * w * .8) * .045 * k); for (const i of s.items) { const h = i.hop < .5 ? -.12 * sin(i.hop / .5 * PI) : 0, f = i.m.on ? 0 : i.y || 0; move(i.own, i.to, f + h, i.m.on ? 0 : f * .09, i.m.on ? 0 : f * .06, i.y !== null && (i.m.on || i.t > 0)); } }
        for (const l of F.lifted) { const q = l.t > 7 && l.t < 8.2 ? 1 : l.k > 0 ? .5 : 0; move(l.id, c.set(l.at.x, l.at.y + 30, l.at.z), l.k * l.h + (q === 1 ? sin(t * 27) * .05 : 0), sin(t * (q === 1 ? 21 : 6)) * .012 * q, cos(t * (q === 1 ? 19 : 5)) * .014 * q); } },
    };
  },
};
