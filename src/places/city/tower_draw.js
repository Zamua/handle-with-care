// What one sees and hears of the clock tower: wheels, the pendulum, lifts, hands and the bell, the great door, and of the fight: the cable, the clamps, cars that fly. What happens is in tower.js and tower_boss.js
import * as THREE from 'three'; import { eu, damp, clamp, sm, mix, wrap } from '../../gfx/pose.js'; import { Person } from '../cloud_look.js'; import { SIZE } from '../city_life.js'; import { war, own, bot, stand, PREY, TALL } from './tower_boss.js'; import { turned } from './tower.js'; import { falling } from './dusk.js'; import { liftPad } from '../../gfx/liftpad.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, PI, max, min, random, hypot, atan2, exp } = Math, FACE = 105, ROPE = [.15, .14, .17];
// the corners of a lift, and how thick one is: hardly there where it would stand between him and the camera
const POSTS = [[-1.4, -1.4], [-1.4, 1.4], [1.4, -1.4], [1.4, 1.4]], slim = (x, z, C, p) => { const dx = p.x - C.x, dz = p.z - C.z, l = hypot(dx, dz) || 1, u = ((x - C.x) * dx + (z - C.z) * dz) / l; return u < 0 || u > l ? 1 : .22 + .78 * sm(.25, .8, abs((x - C.x) * dz - (z - C.z) * dx) / l); };
// wheels that only turn: x, y, z, how big, how fast (its sign is the way round), which way its face looks. Two that touch run against each other
const N_ = 0, E_ = PI / 2, WALL = [
  // the foot, behind the gallery
  [-6.2, 5.0, -10.4, 3.1, .20, N_], [-1.4, 3.2, -10.5, 1.8, -.34, N_], [5.4, 4.9, -10.4, 3.4, -.18, N_], [-10.4, 4.4, -4.2, 2.7, .22, E_], [-10.5, 6.0, 1.2, 2.6, -.23, E_], [10.6, 14.0, -5.6, 1.7, .3, -E_], [10.6, 14.0, 6.2, 1.8, -.24, -E_], [-10.6, 14.1, 5.6, 1.6, .3, E_], [5.0, 14.2, -10.6, 1.5, .5, N_], [2.6, 14.4, -10.5, .9, -1.05, N_],
  // up the shaft beside the first lift
  [2.6, 24.6, -8.1, 3.2, .2, N_], [7.9, 22.8, -1.5, 2.5, -.26, -E_], [-7.9, 25.0, 3.4, 2.9, .22, E_], [3.5, 25.4, 7.9, 2.3, .28, PI], [-1.6, 27.0, 7.9, 1.6, -.4, PI],
  // the room of the wheels
  [-1.8, 36.0, -8.1, 3.0, .24, N_], [-6.6, 37.4, -8.1, 2.0, -.36, N_], [7.9, 37.6, .4, 2.6, -.28, -E_], [7.9, 42.2, 2.2, 1.9, .38, -E_], [-7.9, 35.2, -2.0, 2.7, .26, E_], [-7.9, 40.2, 2.4, 2.3, -.31, E_],
  // above the pendulum
  [-3.4, 62.0, -8.1, 3.4, .16, N_], [2.6, 64.6, -8.1, 2.8, -.2, N_], [-7.9, 66.6, -3.2, 2.5, .22, E_], [0, 76, 0, 4.4, .14, N_], [5.2, 79.4, -7.9, 2.6, -.24, N_], [-4.2, 84.2, -7.9, 3.3, .18, N_], [-7.9, 80.6, 2.2, 2.8, -.2, E_],
  // the works of the clock itself, behind its face
  [0, FACE, 9.3, 2.6, .12, N_], [3.9, FACE + 1.5, 9.1, 1.7, -.19, N_], [-3.3, FACE + 2.5, 9.2, 1.6, -.2, N_], [-8.4, 100.4, -10.3, 2.6, .2, N_], [2.0, 100.6, -10.3, 3.4, -.16, N_], [7.4, 103.4, -10.2, 2.3, .23, N_], [-10.2, 104.6, -4.6, 3.2, .17, E_], [10.2, 101.2, 1.4, 3.0, -.18, -E_], [10.2, 106.4, -2.6, 2.4, .22, -E_],
];
export default X => {
  const { R, snd, v, act } = X, G_ = (n, k) => new X.Gear(R, n, k), W = { tw_disc: G_('tw_disc', 4), tw_cog: G_('tw_cog', WALL.length + 2), tw_step: G_('tw_step', 8), tw_rod: G_('tw_rod', 2), tw_tray: G_('tw_tray', 1), tw_bell: G_('tw_bell', 1), tw_wing: G_('tw_wing', 2), tw_hour: G_('tw_hour', 4), tw_cage: G_('tw_cage', 3), tw_gate: G_('tw_gate', 3), tw_post: G_('tw_post', 12), tw_clamp: G_('tw_clamp', 3), tw_dome: G_('tw_dome', 1), part_wheel: G_('part_wheel', 1), part_pendulum: G_('part_pendulum', 1), part_hand: G_('part_hand', 4), car: G_('car', 9), taxi: G_('taxi', 9), sport: G_('sport', 9), van: G_('van', 9) };
  const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), q = new Q4(), q2 = new Q4(), a = v(), b = v(), c = v(), s3 = v(), UP = v(0, 1, 0), prey = { p: v(), r: PREY[0] }, S = { door: 0, doorTo: 0, bell: 9, time: 0, stuck: false, quiet: 0 }, tock = new Person(X, 'tock', 'tock', v(0, -60, 0), 0);
  const put = (n, x, y, z, rx, ry, rz, sx = 1, sy = sx, sz = sx, col = [1, 1, 1]) => W[n].add(M.compose(a.set(x, y, z), eu(q, rx, ry, rz), s3.set(sx, sy, sz)), ...col), say = id => { const G = X.G; if (!G.said.has(id)) { G.said.add(id); X.say(id); } }, close = (p, r) => p.distanceTo(R.cam.position) < r, jolt = (p, k, r = 40) => { const d = p.distanceTo(X.G.hero.pos); if (d < r) X.cam.hit(k * (1 - d / r)); };
  const lane = (T, s) => T.path.at(s, 0, {}), nearest = (T, x, z) => { let bs = 0, bd = 1e9; for (let s = 0; s < T.path.len; s += 2) { const o = T.path.at(s), d = hypot(o.x - x, o.z - z); if (d < bd) { bd = d; bs = s; } } return bs; };
  // he stands ready: in the street in front of the square with the cable on, or, once that is off, on the square itself
  const boss = () => {
    const G = X.G, T = G.tower, z = G.zones.tower; G.fight = z; G.clearBoss?.(); if (T.war) { T.war.clamps.forEach(q => { q.k = 0; q.off = false; }); T.war.hook = T.war.lash = T.war.wheel = T.war.sweep = T.war.ball = null; T.war.on = false; } const on = G.done.has('towed'), w = war(G, T); w.mode = on ? 'arena' : 'chase'; w.v = 0; S.quiet = 0;
    const o = on ? { x: T.o.x - 24, z: T.o.z + 12, yaw: atan2(24, 21) } : lane(T, nearest(T, T.o.x - 15, T.o.z + 60)), f = G.spawnAt('tow', o.x, T.o.y - .9, o.z, z, o.yaw); f.st = 'enter'; f.drop = false; if (on) bot(f); X.foes.get(f).in = 1; z.on = true; z.left = 1; z.wave = 0; z.waves = [[]]; const H = G.hero; if (H.seat) G.city.board?.off(); H.put(T.o.x + 4, T.o.y + .05, T.o.z + 33, atan2(o.x - T.o.x - 4, o.z - T.o.z - 33)); const B = G.city.board; if (B && !on) { B.pos.set(T.o.x + 6.5, T.o.y + .1, T.o.z + 35); B.vel.set(0, 0, 0); B.yaw = PI / 2; } X.music('boss'); act.boss = f; return f;
  };
  const begin = () => { const G = X.G; if (!act.boss) boss(); const f = act.boss, H = G.hero, T = G.tower, on = G.done.has('towed'); G.enter('tower-boss'); H.put(T.o.x + 4, T.o.y + .05, T.o.z + 33, atan2(f.pos.x - T.o.x - 4, f.pos.z - T.o.z - 33)); f.to('roar'); S.look = 0; X.cam.snap(H, H.yaw); X.play_('boss'); if (!on) G.later.push([1.6, () => { if (G === X.G) say('t_chase'); }]); };
  // ---- the cable he wants to take the tower with: once round its foot, then to the clamps on his back that still hold
  const cable = (T, f, w, k = 1) => {
    const o = T.o, C = R.cam.position, dir = atan2(f.pos.x - o.x, f.pos.z - o.z), y = o.y + 17.2, L = 12.35, ring = [[-L, -L], [L, -L], [L, L], [-L, L], [-L, -L]].map(([x, z]) => v(o.x + x, y, o.z + z)); X.fx.ink.strip(ring, .11, ROPE, k, C); const m = max(abs(sin(dir)), abs(cos(dir))), from = v(o.x + sin(dir) / m * L, y, o.z + cos(dir) / m * L), knot = own(f, 0, 2.6, -7.4, v()), P = [], tight = clamp((w.v || 0) / 18), len = from.distanceTo(knot), sag = len * (.07 - .055 * tight);
    for (let i = 0; i <= 22; i++) { const u = i / 22, p = from.clone().lerp(knot, u); p.y -= sin(u * PI) * sag; p.y += sin(X.T * 47 + u * 9) * .05 * tight * sin(u * PI); P.push(p); } X.fx.ink.strip(P, .10, ROPE, k, C); const g = X.foes.get(f)?.b; for (const q of w.clamps) if (!q.off) { own(f, q.p[0], q.p[1] + .1, q.p[2], b); X.fx.ink.strip([knot, b.clone()], .07, ROPE, k, C); }
  };
  return {
    S, tock,
    who: { tow: o => { const g = S.hang ? S.body : X.foes.get(act.boss); return g ? g.B.at('cab', o, c.set(0, 1.5, 1.5)) : o; }, tock: o => tock.head(o).add(a.set(0, .05, 0)), clock: o => o.copy(X.G.tower.o).add(a.set(0, FACE, 12)) },
    leave() { X.cam.prey = null; for (const k in W) W[k].dispose(); tock.dispose(); S.body?.B.dispose(); X.U.uWave.value.w = 1; }, reset() { S.door = S.doorTo = 0; S.bell = 9; S.tock = null; S.look = 0; S.lift = S.dome = undefined; S.nocable = false; if (S.body) S.body.B.on = false; S.hang = null; X.U.uWave.value.w = 1; },
    go: { twboss: boss, twdoor(k, now) { S.doorTo = k; if (now) S.door = k; else if (X.G) snd('door', a.copy(X.G.tower.o).add(b.set(0, 2, 13))); }, twwho() { return tock; }, twbell(n = 5) { S.bell = 0; S.rings = n; }, twtock(p) { S.tock = p; if (p) tock.put(p[0], p[1], p[2], p[3]); }, twlook(k) { S.look = k; }, twtime(m) { S.time = m; }, twcable(on) { S.nocable = !on; },
      // the end of him: he hangs at the wall by his own hook. where: [x, y, z] from the middle of the tower's foot, or nothing
      twhang(on) { if (!on) { if (S.body) S.body.B.on = false; S.hang = null; return; } const o = X.G.tower.o, f = S.hang ??= { t: 'tow', seed: .37, pos: v(o.x - 7.2, o.y + 3.0, o.z + 14.6), yaw: 0, G: X.G, bot: true, vel: v(), st: 'enter', s: 0, k: { boss: 1, r: 2.9, h: 4.6 }, moveV: 0, gnd: true, hp: 1, max: 1, flash: 0, stag: 0, talk: 0, hang: v(o.x - 7.2, o.y + 17.6, o.z + 13.1) }; const g = S.body ??= new X.FoeGfx(R, f); g.f = f; g.in = 1; g.B.on = true; },
      // the lift in a scene goes where the scene says, and the wind of the city over the towers
      twlift(y) { S.lift = y; }, twdome(p) { S.dome = p; }, twwave(r, k = .12) { const u = X.U.uWave.value, o = X.G.tower.o; r === undefined ? u.w = 1 : u.set(o.x, o.z, r, k); } },
    over: {
      // it has struck, and somebody down there did not like it
      strike() { boss(); X.play('boss'); },
      boss() { begin(); },
      // he stands on two legs, and the fight goes on
      change() { const G = X.G, f = act.boss; if (!f) return; stand(G, f); X.cam.snap(G.hero, G.hero.yaw); X.play_('boss'); },
      ending() { S.door = S.doorTo = 0; S.tock = null; S.look = 0; X.U.uWave.value.w = 1; X.ending(); },
    },
    on: {
      // once he has got up he is on his feet when one tries again: no long scene a second time
      boss() { if (!X.G.done.has('towed')) return X.play('boss'); boss(); begin(); },
      getup() { X.play('change', true); }, fist({ f }) { snd('motor', f.pos, .8); snd('squeak', f.pos, .6); }, fistland({ p }) { snd('slam', p, 1.2); snd('boom', p, .7); X.fx.puff(p, 14, '#cfc4b0', .9, 4, .8); X.fx.sparks(p, 16, '#ffd27a', 8); X.fx.ringUp(a.copy(p).setY(p.y + .1), 4, '#ffe9c0', .35); jolt(p, .9); },
      unbolt({ f }) { snd('clonk', f.pos); snd('squeak', f.pos, .7); }, spareout({ p }) { snd('whoosh', p, 1.2); snd('slam', p, .6); X.fx.puff(p, 8, '#cfc4b0', .7, 3, .7); jolt(p, .3); }, tyre({ p }) { snd('slam', p, .8); snd('high', p, .5); X.fx.puff(p, 6, '#cfc4b0', .6, 2.4, .6); X.cam.hit(.4); }, bolton({ p, f }) { snd('clang', p, .8); snd('clonk', p); f && X.fx.sparks(own(f, 2, 7, 0), 10, '#ffd27a', 6); }, snag({ p }) { snd('clang', p, 1.1); snd('taut', p); X.fx.sparks(p, 16, '#ffd27a', 7); },
      clock({ id, p }) { snd('clonk', p); snd('beam', p, .7); X.cam.hit(.3); if (id === 'wheel') { const l = X.G.tower.lifts[0]; X.G.later.push([.35, () => { snd('metal', l.m.pos, .8); snd('ding', l.m.pos); X.fx.ringUp(l.m.pos.clone().setY(l.m.pos.y + .1), 3, '#5fd8ff', .9); }], [1.4, () => say('t_turn')]); } }, clockstrikes() { X.play('strike'); }, /* not 'strike': that is a blow of the wrench (sim/kit.js) */
      clamp({ p, n, f }) { snd('metal', p, 1.2); snd('crack', p); snd('whipback', p); X.cam.hit(.6); X.fx.sparks(p, 26, '#ffd27a', 9); X.fx.scrap(p, 14, ['#f2b32a', '#4a4a50', '#ff6a3a'], false, 8); X.fx.ringUp(p, 2.4, '#bfefff', .25); X.fx.lamp(p, '#8fe4ff', 9, 3, .3); X.hob.clock.set('happy', 1.4); if (n === 3) { S.snap = 1; snd('slam', p); snd('horn', p); } else { X.G.said.delete('t_clamp' + n); say('t_clamp' + n); } const g = X.foes.get(f); g?.lx?.kick(-2.2); },
      sweptoff({ p }) { snd('whoosh', p, 1.1); X.fx.puff(p, 9, '#d8ccb6', .6, 3, .7); X.cam.hit(.2); }, crane({ f }) { snd('motor', f.pos, .7); }, throw({ p }) { snd('whoosh', p, 1.2); }, stuck({ p }) { snd('clang', p, 1.2); snd('slam', p, .6); X.fx.sparks(p, 24, '#ffd27a', 8); X.fx.puff(p, 8, '#cfc4b0', .6, 2.4, .7); jolt(p, .6); S.stuck = true; say('t_stuck'); },
      hookland({ p }) { snd('slam', p, .9); snd('metal', p, .8); X.fx.puff(p, 10, '#cfc4b0', .7, 3, .7); X.fx.sparks(p, 12, '#ffd27a', 7); X.fx.ringUp(a.copy(p).setY(p.y + .1), 3, '#ffe9c0', .3); jolt(p, .5, 26); }, cardrop({ p }) { snd('whoosh', p, .8); }, carland({ p }) { snd('metal', p, .9); snd('slam', p, .5); X.fx.puff(p, 9, '#cfc4b0', .7, 3, .7); X.fx.sparks(p, 8, '#ffd27a', 6); jolt(p, .35, 24); }, cargone({ p, hit }) { b.copy(p).setY(p.y + .8); snd(hit ? 'clang' : 'pop', p, .8); X.fx.scrap(b, hit ? 18 : 9, ['#e8e8ec', '#4a4a50', '#8fd0e0'], false, hit ? 9 : 5); X.fx.puff(b, 8, '#d8dbe2', .8, 2.6, .6); },
      foldup({ f, on }) { snd('motor', f.pos, 1.5); snd('squeak', f.pos, .9); X.G.later.push([on ? .3 : .55, () => { snd(on ? 'metal' : 'slam', f.pos, .9); jolt(f.pos, on ? .4 : .7); }], [on ? .7 : .3, () => snd('clang', f.pos, .9)]); }, rev({ f }) { snd('motor', f.pos, 1.3); snd('horn', f.pos); }, dash({ f }) { snd('roar', f.pos, .8); snd('high', f.pos); X.cam.hit(.3); }, crash({ f, p }) { snd('slam', p, 1.2); snd('metal', p); X.fx.puff(p, 16, '#cfc4b0', 1, 4, .9); X.fx.sparks(p, 20, '#ffd27a', 8); jolt(p, .9); }, arena({ f }) { snd('horn', f.pos); X.cam.hit(.3); S.quiet = 0; },
    },
    tick(dt, G) {
      const T = G.tower, C = R.cam.position; for (const k in W) W[k].begin(); const o = T?.o, d = o ? hypot(C.x - o.x, C.z - o.z) : 1e9, w = T?.war, f = act.boss && !act.boss.dead ? act.boss : w?.f, scene = X.mode === 'scene';
      // on the square the camera comes round to him by itself. In the chase it must not: there it steers the board
      X.cam.prey = f && !f.dead && !scene && w && w.mode !== 'chase' && !X.G.hero.seat ? prey : null; { /* his end too */ const q = act.beaten; if (q?.f.t === 'tow' && q.done && !scene) { X.cam.prey = prey; prey.r = TALL[0]; prey.p.copy(q.f.pos).y += TALL[1] + 2.5 * (q.f.down || 0); const k = q.f.down || 0, at = (x, fn) => { if ((q.k0 || 0) < x && k >= x) fn(); }, P = q.f.pos; /* down on his knee, the hook goes up, it bites, the winch takes him along, and when he hits the tower the bell rings */ { /* the end has a view of its own: low, from the side, him and the tower whole in the picture */ if (k > .20) { const o = T.o, c = X.cam.shot ??= { p: v(o.x + 9, o.y + 2.2, o.z + 40), l: v(), fov: 50, sh: 0 }; c.l.set(o.x - 4.8, o.y + 8.0 + 1.2 * k, o.z + 16); q.dusk = min(1, (q.dusk || 0) + dt / 3.6); R.env(falling(q.dusk * q.dusk * (3 - 2 * q.dusk))); if (!q.barred && !G.bout) { q.barred = 1; X.ui.bars(true); document.body.classList.add('film'); document.body.classList.remove('play'); } } } at(.12, () => { snd('slam', P, 1.1); jolt(P, .8); X.fx.puff(P, 12, '#cfc4b0', .9, 4, .8); }); at(.35, () => snd('whoosh', P, 1.3)); at(.5, () => { snd('clang', P, 1.2); snd('taut', P); }); at(.56, () => { snd('motor', P, 1.4); snd('horn', P, .8); }); at(1, () => { S.bell = 0; S.rings = 1; snd('clang', P, 1.3); snd('slam', P, 1.2); if (X.cam.shot) X.cam.shot.sh = 1; }); q.k0 = k; } } if (X.cam.prey && f && !f.dead) { const q = f.bot ? TALL : PREY; prey.r = q[0]; prey.p.copy(f.pos).y += q[1]; }
      if (o && scene && T.e) T.step?.(QUIET(G), dt);      // the wheels go on turning while somebody speaks
      if (o && d < 420) {
        const y = C.y - o.y, a_ = T.a, inside = d < 16, foot = inside || d < 60 && y < 30, near = (h, r) => inside && abs(y - h) < r;
        // ---- the wheels, those one can see from where one is
        for (const [x, h, z, r, s, face] of WALL) if (near(h, 24) || foot && h < 16) put('tw_cog', o.x + x, o.y + h, o.z + z, 0, face, a_ * s * 2.2 + x, r / .97);
        if (inside) {
          for (const g of T.cogs) if (abs(C.y - g.m.pos.y) < 30) put('tw_disc', g.m.pos.x, g.m.pos.y, g.m.pos.z, 0, g.m.yaw, 0, g.r); const [cx, cy, cz, Rw] = T.e.wheel; if (near(cy, 30)) { put('tw_cog', o.x + cx, o.y + cy + 1.75, o.z + cz + 1.3, 0, 0, -a_ * .42, Rw / .95, Rw / .95, 2.2); for (const m of T.steps) put('tw_step', m.pos.x, m.pos.y, m.pos.z, 0, 0, 0); }
          // the pendulum: a stump of a rod until it has its other half back
          const [px, py, pz, Lp] = T.e.pend, w_ = T.ang, kp = part(G, T, 'pendulum'); if (near(py - 10, 34)) { put('tw_rod', o.x + px, o.y + py, o.z + pz, 0, 0, w_, 1, 6.3, 1); if (kp > 0) { const l = 6.3 + (1 - kp) * .8; put('part_pendulum', o.x + px + sin(w_) * l, o.y + py - cos(w_) * l, o.z + pz, 0, 0, w_); put('tw_tray', T.tray.pos.x, T.tray.pos.y, T.tray.pos.z, 0, 0, 0); } }
        }
        T.lifts.forEach((l, i) => { const y_ = i === 1 && S.lift !== undefined ? o.y + S.lift : l.m.pos.y; if (inside && abs(C.y - y_) < 50) { put('tw_cage', l.m.pos.x, y_, l.m.pos.z, 0, l.m.yaw, 0); put('tw_gate', l.m.pos.x, y_, l.m.pos.z, 0, l.m.yaw, 0, 1, max(.05, l.gate), 1); for (const [sx, sz] of POSTS) { const s = sin(l.m.yaw), c = cos(l.m.yaw), x = l.m.pos.x + sx * c + sz * s, z = l.m.pos.z - sx * s + sz * c, k = slim(x, z, C, G.hero.pos); put('tw_post', x, y_, z, 0, l.m.yaw, 0, k, 1, k); } if (!scene && turned(G, l.need)) liftPad(X, l, dt, T.way?.lift === i); } });
        // the big wheel back on its axle, over the way in
        const kw = part(G, T, 'wheel'); if (kw > 0 && foot) { const [x, h, z] = T.e.axle; eu(q, PI / 2, 0, 0).multiply(q2.setFromAxisAngle(UP, a_ * .3)); W.part_wheel.add(M.compose(a.set(o.x + x, o.y + h, o.z + z + (1 - kw) * 1.2), q, s3.setScalar(1)), 1, 1, 1); }
        // ---- the hands on all four faces. The one to the south has only the small hand, until he brings the other
        if (G.done.has('struck') || G.done.has('d:clock-hand')) S.time += dt * (scene ? .5 : .1); const mn = -S.time * PI / 30, hr = -(7 / 12) * 2 * PI + mn / 12, kh = part(G, T, 'hand'); for (let i = 0; i < 4; i++) { const u = i * PI / 2, x = sin(u) * 12.5, z = cos(u) * 12.5; q2.setFromAxisAngle(UP, u); const hand = (n, r, out, k = 1) => { q.setFromAxisAngle(a.set(0, 0, 1), r).premultiply(q2); W[n].add(M.compose(a.set(o.x + x + sin(u) * out, o.y + FACE, o.z + z + cos(u) * out), q, s3.setScalar(k)), 1, 1, 1); }; hand('tw_hour', hr, 0); if (i || kh > 0) hand('part_hand', mn, .22 + (i ? 0 : (1 - kh) * 1.2)); }
        // the bell over it all
        S.bell += dt; const Tb = 1.9, on = S.bell < (S.rings || 5) * Tb + 5, sw = on ? sin(S.bell * 2 * PI / (Tb * 2)) * .42 * min(1, S.bell * 1.5) * (1 - sm((S.rings || 5) * Tb, (S.rings || 5) * Tb + 5, S.bell)) : 0; if (inside && y > 80 || y < 0 || d < 200) put('tw_bell', o.x + T.e.bell[0], o.y + T.e.bell[1], o.z + T.e.bell[2], sw, 0, 0); if (on) { const n = Math.floor(S.bell / Tb - .25), was = Math.floor((S.bell - dt) / Tb - .25); if (n > was && n >= 0 && n < (S.rings || 5)) { b.copy(o).setY(o.y + 111); toll(snd, C, b); X.cam.hit(inside ? .35 : .12); if (d < 160) X.fx.ringUp(b, 9, '#fff0c8', .9); } }
        // the great door
        S.door = damp(S.door, S.doorTo, 2.2, dt); if (d < 90 && !(inside && y > 20)) { const k = S.door * 1.75, [, , dz] = T.e.door; put('tw_wing', o.x - 2.55, o.y, o.z + dz, 0, -k, 0); put('tw_wing', o.x + 2.55, o.y, o.z + dz, 0, PI + k, 0); if (S.door > .03) for (const [x, y, r, w_] of [[-1.25, 1.7, 1.45, .5], [1.05, 2.5, 1.2, -.62], [-.35, 4.5, 1.6, .42], [1.6, .5, .8, .9]]) put('tw_cog', o.x + x, o.y + y, o.z + 13.05, 0, 0, a_ * w_ * 2, r / .97, r / .97, .25); if (S.door > .05) X.fx.lamp(b.set(o.x, o.y + 2.4, o.z + 14.4), '#ffca80', 9, 2.4 * S.door, .05); }
        // ---- the fight
        if (w && f) {
          const g = X.foes.get(f); if (w.mode === 'chase' && !S.nocable && !f.hang) cable(T, f, w); else if (S.snap > 0) { S.snap = max(0, S.snap - dt * 1.6); w.v = 0; cable(T, f, w, S.snap); }
          if (w.mode === 'chase' && g) for (const k of w.clamps) if (!k.off) { const e = k.k; M2.copy(g.b.body.w); M.compose(a.set(k.p[0], k.p[1] - 1.1 - .1 + e * .35, k.p[2] + .6), eu(q, 0, 0, sin(X.T * 40) * .16 * e), s3.setScalar(1 + e * .15)).premultiply(M2); const hot = w.close === k ? 1.35 + .35 * sin(X.T * 9) : 1; W.tw_clamp.add(M, hot, hot, hot * (w.close === k ? 1.3 : 1)); }
          for (const k of w.cars) { const h = SIZE[k.kind][1] / 2; q.setFromEuler(EU.set(k.rx, k.yaw, k.rz)); a.set(0, -h, 0).applyQuaternion(q).add(k.p); a.y += h + (k.down ? .02 : 0); const out = k.t > k.life - .3 ? max(.01, (k.life - k.t) / .3) : 1; W[k.kind].add(M.compose(a, q, s3.setScalar(out)), ...k.col); }
          if (!scene && w.mode === 'arena' && !S.stuck && !f.dead) { S.quiet += dt; if (S.quiet > 20) say('t_hook'); }
        }
      }
      if (S.hang) { const f = S.hang, g = S.body; f.s += dt; f.talk = X.ui.sp && X.ui.who === 'tow' ? .12 + .34 * abs(sin(f.s * 8.5)) * (.6 + .4 * sin(f.s * 3.1)) : .04; g.step(dt, X.fx, G); }
      if (S.dome) put('tw_dome', S.dome.x, S.dome.y, S.dome.z, S.dome.tilt || 0, S.dome.yaw || 0, S.dome.roll || 0, S.dome.k || 1);
      for (const k in W) W[k].end(); tock.step(dt, !!S.tock, S.tock?.[3]); if (G.city && o) G.city.look = S.look ? [o.x, o.z] : null;
    },
  };
  // 0: not there, 1: in its place. It slides on while he turns the bolt
  function part(G, T, id) { if (turned(G, id)) return 1; const b_ = T['v' + id]; return G.done.has('part:' + id) && b_ ? clamp(b_.k) * .98 : 0; }
};
const EU = new THREE.Euler(0, 0, 0, 'YXZ');
// in a scene nobody stands on anything: the same game, but without a hero to carry along
const NOBODY = { gnd: null, st: 'none', pos: new V3(0, -1e3, 0), yaw: 0 }, QUIET = G => ({ hero: NOBODY, done: G.done, ph: G.ph, emit() { }, zones: G.zones });
// the bell of a tower: low, and it is heard in every street
const toll = (snd, C, p) => { const d = p.distanceTo(C); snd('toll', C, clamp(1.3 - d / 400, .45, 1.2)); };
