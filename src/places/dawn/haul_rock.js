// What there is to work out on the lighthouse rock (haul.js): Mrs Plum's strongest balloon is too high up. Its rope runs through an iron eye in the rock to a heavy chest: every metre the chest is pulled away from the eye brings the balloon down by one. Let go, the balloon drags it back, unless it is behind a lamp post, where the rope catches. The first post holds it half way, the second one all the way. A post it has reached keeps it: let go after that, it comes back to the post. It rests there for a moment and goes on while the button is held, nobody has to let go. It can't stall: it comes towards him at first, and the longer he holds on, and the nearer it is to him, the more it goes for the next post by itself, wherever he stands
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { due } from '../dawn_rules.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q4 = THREE.Quaternion, { sin, cos, min, max, abs, hypot, atan2, PI } = Math, UP = new V3(0, 1, 0), a = new V3(), b = new V3(), A = new M4(), q = new Q4(), s = new V3();
// eye: where the rope goes into the rock, posts: the lamp posts, behind: how far behind its post the chest lies, take: how near it has to come to one, near: it is never nearer to the eye, r: how far his light reaches, pull and back: how fast it comes and goes back (m a second), hold: how far from the middle he gets while he pulls, rest: how long it stays on the first post (s), clear: what it goes round (x, z, how wide)
export const MOOR = { y: 6.2, eye: [70, 49], posts: [[78.5, 51], [86, 45.5]], behind: 1.15, take: 2.1, near: 3, r: 22, hold: 14.6, turn: 2.2, rest: 1, pull: 2, back: 1.9, size: [1.6, .8, 1.17], k: 1.6, clear: [[69.2, 45.4, 1.6], [70.4, 54.2, 1.6], [78, 63.5, 7.4], [90, 47, 2.4], [65.5, 47, 2.6]], round: [79, 50, 13.2] };
const [EX, EZ] = MOOR.eye, REST = MOOR.posts.map(([x, z]) => { const l = hypot(x - EX, z - EZ), k = 1 + MOOR.behind / l; return [EX + (x - EX) * k, EZ + (z - EZ) * k]; }), FULL = hypot(REST[1][0] - EX, REST[1][1] - EZ), START = [EX + MOOR.near * .97, EZ + MOOR.near * .24];
// out of a round spot again, and on along its edge to where it is going
const around = (p, x, z, r, gx, gz, v) => { const u = p.x - x, w = p.z - z, d = hypot(u, w) || 1, side = u * gz - w * gx >= 0 ? 1 : -1; p.x = x + u / d * r - w / d * side * v * .8; p.z = z + w / d * r + u / d * side * v * .8; };
class Moor {
  constructor(G) {
    const done = G.zones.rock?.fin, at = done ? REST[1] : START; this.p = new V3(at[0], MOOR.y, at[1]); this.c = new V3(); this.on = done ? 1 : -1; this.fin = done; this.off = false; this.rest = 0; this.shake = 0; this.put();
    const m = this.m = new Mover('moor', ...MOOR.size, 4); m.has = () => false; this.all = [m]; for (const [x, z] of MOOR.posts) { const l = new Mover('moorpost', .5, 4, .5, 3); l.has = () => false; l.pos.set(x, MOOR.y + 4, z); this.all.push(l); } G.ph.movers.push(...this.all); this.lay();
  }
  // how high the balloon still is
  get high() { return this.fin ? 0 : max(0, FULL - hypot(this.p.x - EX, this.p.z - EZ)); }
  put() { this.yaw = atan2(this.p.x - EX, this.p.z - EZ); this.c.copy(this.p).y += .55; }
  lay() { this.m.pos.set(this.p.x, this.p.y + MOOR.size[1], this.p.z); this.m.yaw = this.yaw; }
  // which post it goes to next, for the marker and the light on it
  next() { return this.fin ? null : MOOR.posts[this.on < 0 ? 0 : 1]; }
  step(G, dt, I, Q) {
    if (!G.lamp) return; const H = G.hero, z = G.zones.rock, p = this.p; if (z.fin) this.fin = true; G.lamp.tie = this.high;
    // once the ship is down nothing of it stands about on the rock any more
    if (G.done.has('one')) { if (!this.gone) { this.gone = true; G.ph.movers = G.ph.movers.filter(m => !this.all.includes(m)); } return; } if (this.fin) return;
    const near = due(G, 'rock') && !H.dead && hypot(H.pos.x - MOOR.round[0], H.pos.z - MOOR.round[1]) < 16 && abs(H.pos.y - MOOR.y) < 5; if (near && !z.on) Q.begin('rock'); if (!I.grip) { this.off = false; this.rest = 0; }
    const dx = H.pos.x - p.x, dz = H.pos.z - p.z, l = hypot(dx, dz) || 1, s = near && z.on && !this.off ? Q.pull({ p: this.c, id: 'moor', r: MOOR.r, k: 1 - this.high / (FULL - MOOR.near), walk: true, stuck: this.rest > 0, say: 'Hold to pull' }) : 0, held = H.pull?.id === 'moor' && H.pull.held;
    // he can't walk away from it while he pulls: at the edge he goes along it (also in the blink in which a kerb makes him let go), and where a wall there would lead him out he stands
    if (near && z.on && !this.off && (I.grip || H.pull?.id === 'moor')) { const u = H.pos.x - MOOR.round[0], w = H.pos.z - MOOR.round[1], d = hypot(u, w) || 1; if (d > MOOR.hold) for (const v of [I, H.vel]) { const o = (v.x * u + v.z * w) / d; if (d > MOOR.hold + .25 && o > -.4 * hypot(v.x, v.z)) v.x = v.z = 0; else if (o > 0) { v.x -= u / d * o; v.z -= w / d * o; } } }
    this.shake = held ? H.pull.s : 0; const x0 = p.x, z0 = p.z;
    this.held = held ? (this.held || 0) + dt : 0; if (this.rest > 0) this.rest -= dt; let gx = 0, gz = 0;
    if (s) {
      const n = REST[this.on < 0 ? (this.last ?? 0) : 1], nx = n[0] - p.x, nz = n[1] - p.z, nl = hypot(nx, nz) || 1, w = min(1, max(0, (l - 2.6) / 2.6)) * max(0, 1 - this.held / MOOR.turn); gx = dx / l * w + nx / nl * (1 - w); gz = dz / l * w + nz / nl * (1 - w); const v = MOOR.pull * s / (hypot(gx, gz) || 1);
      p.x += gx * v; p.z += gz * v; // round him, not through him
      const u = p.x - H.pos.x, y = p.z - H.pos.z, d = hypot(u, y) || 1; if (d < 1.7 && H.pos.y < MOOR.y + 1.5) around(p, H.pos.x, H.pos.z, 1.7, gx, gz, MOOR.pull * s);
    }
    else if (!held && this.on < 0) { const [tx, tz] = this.last ? REST[0] : MOOR.eye, x = tx - p.x, y = tz - p.z, d = hypot(x, y) || 1, v = min(MOOR.back * dt, max(0, d - (this.last ? 0 : MOOR.near))); if (!(l < 1.5 && (dx * x + dz * y) > 0)) { p.x += x / d * v; p.z += y / d * v; } }
    if (this.on >= 0) { const [x, y] = REST[this.on], [u, w] = MOOR.posts[this.on]; if (hypot(p.x - u, p.z - w) > MOOR.take + .5) this.on = -1; else if (!held || this.rest > 0) { const k = min(1, dt * 9); p.x += (x - p.x) * k; p.z += (y - p.z) * k; } }
    if (hypot(p.x - x0, p.z - z0) > 1e-5 && this.on < 0) { for (const [x, y, r] of MOOR.clear) { const u = p.x - x, w = p.z - y, d = hypot(u, w) || 1; if (d < r) around(p, x, y, r, gx, gz, s * MOOR.pull); } { const [x, y, r] = MOOR.round, u = p.x - x, w = p.z - y, d = hypot(u, w); if (d > r) { p.x = x + u / d * r; p.z = y + w / d * r; } } const u = p.x - EX, w = p.z - EZ, d = hypot(u, w) || 1, k = max(MOOR.near, min(FULL, d)) / d; p.x = EX + u * k; p.z = EZ + w * k; }
    // near enough to a post: the rope catches on it. The second one is the end, he lets go
    if (this.on < 0) { const i = MOOR.posts.findIndex(([x, z]) => hypot(p.x - x, p.z - z) < MOOR.take); if (i >= 0) { this.on = i; this.last = 1; if (i) { this.off = true; H.pull = null; H.calm = .14; } else this.rest = MOOR.rest; G.emit('moored', { p: this.c.clone(), post: new V3(MOOR.posts[i][0], MOOR.y, MOOR.posts[i][1]), i }); if (i === 1) { this.t = 0; } } }
    if (this.on === 1) { this.off = true; this.t += dt; if (this.t > .7) { p.set(REST[1][0], MOOR.y, REST[1][1]); this.fin = true; G.lamp.tie = 0; Q.solved('rock', H.pos.clone().setY(H.pos.y + 1)); } }
    this.put(); this.lay();
  }
}
Moor.draw = X => { let g = null, slack = 0; const S = { ring: 0 }; return {
  on: { moored({ p, post }) { X.snd('taut', p); X.snd('clack', p); X.cam.hit(.2); X.fx.puff(p, 8, '#d6cbb6', .5, 2, .6); X.fx.ringUp(post, 2, '#ffe6a8', .8); } }, leave() { for (const k in g || {}) g[k].dispose(); g = null; }, reset() { slack = 0; },
  tick(dt, G) {
    const h = G.dawn.hauls.L.find(l => l instanceof Moor), B = G.lamp?.balloons.find(b => b.id === 'y1'), C = X.R.cam.position; if (!h || !B) return; g ??= { p_lamp: new X.Gear(X.R, 'p_lamp', 2), th_chest: new X.Gear(X.R, 'th_chest', 1), e_link: new X.Gear(X.R, 'e_link', 1) };
    const near = !h.gone && !G.done.has('one') && hypot(C.x - MOOR.round[0], C.z - MOOR.round[1]) < 120; for (const k in g) g[k].begin();
    if (near) {
      for (const [x, z] of MOOR.posts) { g.p_lamp.add(A.compose(a.set(x, MOOR.y, z), q.identity(), s.set(1.25, 1.25, 1.25))); X.fx.lamp(b.set(x, MOOR.y + 4.2, z), '#ffd98a', 6, .8, .05); }
      const w = h.shake * .05 * sin(G.time * 31); g.th_chest.add(A.compose(a.set(h.p.x + w, h.p.y, h.p.z), q.setFromAxisAngle(UP, h.yaw + w), s.setScalar(MOOR.k))); g.e_link.add(A.compose(a.set(EX, MOOR.y + .3, EZ), q.setFromEuler(new THREE.Euler(PI / 2, atan2(REST[0][0] - EX, REST[0][1] - EZ) + PI / 2, 0, 'YXZ')), s.setScalar(2.4)));
      // the rope: from the basket down to the eye, over the rock past the post to the chest. Once it is done it falls and is gone
      slack = h.fin ? slack + dt : 0; const k = h.fin ? max(0, 1 - slack * 1.6) : 1; if (k > 0) {
        const rope = (P, sag) => { const L = []; for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i <= 8; i++) { const u = i / 8, r = P[j].clone().lerp(P[j + 1], u); r.y -= sin(u * PI) * sag; L.push(r); } X.fx.ink.strip(L, .1, [.10, .075, .045], k, C); }, eye = new V3(EX, MOOR.y + .45, EZ), end = h.c.clone(); end.x -= sin(h.yaw) * .6; end.z -= cos(h.yaw) * .6;
        rope([B.m.pos.clone(), eye], 0); const P = [eye]; if (h.on >= 0) { const [x, z] = MOOR.posts[h.on]; P.push(new V3(x + cos(h.yaw) * .2, MOOR.y + .5, z - sin(h.yaw) * .2)); } rope([...P, end], .02);
      }
      if (G.zones.rock.on && !h.fin && h.on !== 1) { const n = h.next(); if (G.hero.pull?.id !== 'moor') { X.fx.lamp(a.copy(h.c).setY(h.c.y + .5), '#5fd8ff', 5, .9 + .4 * sin(G.time * 4), .05); } if ((S.ring -= dt) < 0) { S.ring = 1.3; X.fx.ringUp(a.set(n[0], MOOR.y + .1, n[1]).clone(), 2, '#ffe6a8', .9); if (G.hero.pull?.id !== 'moor') X.fx.ringUp(h.c.clone(), 1.6, '#5fd8ff', .8); } }
    } for (const k in g) g[k].end();
  },
}; };
export const ROCK = [Moor];
