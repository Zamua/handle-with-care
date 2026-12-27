// Tall Acre: the last of the evening sun comes sideways through very big trees, mist over dark water
import { mat } from '../gfx/render.js'; import { COMMON } from '../gfx/shaders.js'; import { Voice } from '../gfx/voice.js'; import { WHO, NAMES, TALK, NEAR } from './wood_story.js'; import films from './wood_film.js';
// crates off the path and small finds that are not in the baked file: x, y, z, the lowest two and the one on top
const HEAPS = [[-5, 3.2, 6, 'wwm'], [4, 3.2, 14, 'ww'], [-5, 17.5, 14, 'wwa'], [7, 17.5, 9, 'ws'], [22, 17.5, -34, 'wmw'], [29, 17.5, -36, 'wwa'], [31, 17.5, -29, 'ww'], [38, 17.5, -31, 'wws'], [41, 17.5, -40, 'wwm'], [51, 17.5, -18, 'wwa'], [55, 17.49, -24, 'wm'], [142, 38, -111, 'aws'], [145, 25, -84, 'was'], [149, 38, -84, 'aas'], [149, 31, -82, 'wwa'], [152, 9.9, -81, 'wws'], [160, 38, -85, 'aw'], [166, 38, -112, 'sa'], [170, 38, -105, 'aws']];
const more = HEAPS.flatMap(([x, y, z, t], i) => { const a = i * 1.3, c = Math.cos(a) * .47, d = Math.sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, y + .92, z] : [x + (j ? c : -c), y, z + (j ? d : -d)] })); });
for (const [id, ...p] of [['spoon', -4, 3.85, 14], ['ladder', 39, 18.15, -10], ['teeth', 136, 12.65, -104], ['pillow', 137, 30.65, -94], ['oar', 158, 17.65, -82], ['cake', 160, 6.65, -82]]) more.push({ k: 'lost', id, p });
// each fight has something of its own: on the market deck a container is let down full of men, in the camp they stand on the stacks all round, at the top the tree goes up
const post = (x, y, z, a) => ({ k: 'foe', zone: 'camp', wave: 1, t: 'mover', p: [x, y, z], a, post: 1 });
more.push({ k: 'box', zone: 'deck', wave: 2, p: [27, 17.5, -20], a: 55, foes: ['packer', 'packer', 'packer'] }, post(183.7, 7.45, -8, -90), post(183.8, 9.95, -3.5, -90), post(161, 7.45, 8, 130), post(160.2, 7.45, -14.5, 60));
// bolts for his wrench: two lifts he winds up himself, standing on them, and the gate of the post line
more.push({ k: 'valve', id: 'u1', lift: 'u1', turns: 3, p: [-2.688, 10.5, 1.726], a: 75 }, { k: 'valve', id: 'shutter', opens: 'shutter', after: 'deck', p: [48.6, 17.52, -26], a: 90, to: [54.8, -26] }, { k: 'valve', id: 'u3', lift: 'u3', turns: 4, p: [150.038, 27.8, -120.011], a: 11 });
const less = e => e.zone === 'deck' && e.wave === 2 && e.t === 'packer' && e.p[0] < 43 || e.zone === 'camp' && e.wave === 1 && e.t === 'mover' && !e.post;
const { sin, cos, min, max, abs, PI, random, hypot, atan2, exp } = Math, TREE = [154, -100], TOP = 38, HALL = [60, 142.25, -22.4], SHIP = 13.8, BOARD = [24, 143.75, -21.5];
const evening = { az: 247, el: 27, sun: [1, .68, .36], sunI: 8.0, zen: [.10, .26, .42], hor: [.62, .74, .62], haze: [.36, .52, .47], hazeSun: [1.5, .86, .34], gi: [2.9, 3.5, 4.0], gnd: [.16, .17, .13], fog: [.0036, .085, 0, .0013], air: 1.1, cloud: .34, stars: 0, exposure: .92, sat: 1.18, bloom: 1.3, rays: .34 };
// high up, where the air gets thin
const high = { ...evening, sunI: 3.4, sun: [1, .66, .44], zen: [.012, .024, .075], hor: [.26, .19, .27], haze: [.17, .14, .22], hazeSun: [.9, .42, .26], gi: [1.5, 1.5, 2.1], gnd: [.10, .08, .10], fog: [.0016, .085, 0, .0004], cloud: .20, stars: 1, exposure: 1.15, bloom: 1.4, rays: .24 };
const hall = { ...evening, el: 60, sun: [.7, .82, 1], sunI: .5, zen: [.02, .03, .05], hor: [.05, .06, .08], haze: [.045, .055, .075], hazeSun: [.05, .06, .08], gi: [5.2, 5.6, 6.4], gnd: [.03, .03, .04], fog: [.006, .085, 0, 0], cloud: 0, exposure: 1.9, sat: 1.05, bloom: 1.5, rays: 0 };
// the door is down
const dark = { ...hall, gi: [.55, .7, 1.0], sunI: .05, exposure: 1.7 };
const mix = (a, b, k) => { const o = {}; for (const n in a) o[n] = Array.isArray(a[n]) ? a[n].map((x, i) => x + (b[n][i] - x) * k) : a[n] + (b[n] - a[n]) * k; return o; };
export default {
  // crates that are something else than the bake says: x, y, z, kind. Explosive ones moved away from an edge he would be blown off
  crateAs: [[141.6, 12.92, -85.74, 'w'], [20.68, 17.5, -28.56, 'b']],
  more, less, sway: { a: [7.990, 17.5, 2.010], b: [22.777, 17.5, -12.777], sag: 1.1, w: 1.3 },
  id: 'wood', deep: true, next: 'hall', name: 'Tall Acre', sub: 'Muchelm', first: 'land', sea: [-60, -160, 230, 130], water: { shallow: [.20, .19, .07], deep: [.022, .034, .026], calm: .35, mirror: [.66, .74, .56] }, models: 'wood_models.bin', saw: true, shutter: 'shutter2', swap: { cardboard: 'trunk', tiles: 'shingle' },
  sayAt: { w_top: [150, 27.8, -120, 5] },
  env: evening, tough: 1.6, arena: 16.1, plan: [['hook', 'log'], ['log', 'charge', 'sweep', 'hook'], ['stamp', 'log', 'charge', 'load', 'hook']], boss: 'wood_boss', bossName: 'The Night Foreman', barge: [140, 118, -190], who: WHO, names: NAMES, talk: TALK, films,
  dark, end: { h: 'Locked in!', back: 'Back to Tall Acre' },
  title: { hob: [-1.4, 2.65, 66.4, 2.5], fill: [-.4, 4.8, 63.8], cam: (t, tall) => [[1.6 + sin(t) * 1.2, 4.0, 63.0 + cos(t * .8) * .5], [tall ? -2.2 : -4.4 + sin(t * .7) * .4, tall ? 3.3 : 4.0, 68.4], tall ? 52 : 42] },
  // what a visitor from a link has with him, as if he had come here the long way
  beaten: { zone: 'top', t: 'foreman', who: 'night', at: [155, 38, -98, -.4] },
  gifts: { top: 'phone' },
  guest: { wrench: { lvl: 2 }, suit: ['boots'], money: 3200, solder: 5, lvl: 5, cur: 'tacker', open: ['quay', 'wood'], at: { quay: { check: 'light', done: ['end'], said: [], gone: [] } }, said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 3, ammo: 90 }, paint: { lvl: 2, ammo: 14 }, horn: { lvl: 2, ammo: 10 } } },
  planets: [{ at: [.74, .34, -.50], r: .20, a: [.55, .66, .72], b: [.80, .86, .82], ax: [.2, 1, .4], haze: .62 }, { at: [.42, .52, -.75], r: .045, a: [.95, .62, .42], b: [.98, .86, .66], ax: [.35, 1, .25], ring: 1.1, haze: .42 }],
  make(X) {
    const { THREE, R, act, snd, say, v, rnd, sm, damp, eu, wrap, rgb } = X, P = new X.Body(R, 'ambrose'), M4 = THREE.Matrix4, q = new THREE.Quaternion(), UP = v(0, 1, 0), one = v(1, 1, 1), a = v(), S = { logs: new Map(), rise: 0, k: -1, at: null, look: 0 };
    const chunks = () => X.world().chunks, lift = h => { for (const m of chunks()) if (!m.userData.tower) { m.position.y = m.userData.y0 - h; m.updateMatrix(); m.updateMatrixWorld(true); } X.water().material.uniforms.uY.value = -h; X.world().scatter?.sink(h); };
    const store = on => { for (const m of chunks()) m.visible = m.userData.y0 > 100 ? on : !on; X.water().visible = X.sky().visible = !on; X.stage.barge.on = !on; };
    // on the big floor at the top the low sun stands behind whoever he fights: less gold in the air there
    const air = k => { const up = sm(24, 35, X.G?.hero.pos.y ?? 0); if (abs(k - S.k) < .002 && abs(up - (S.up_ || 0)) < .02) return; S.k = k; S.up_ = up; const e = mix(evening, high, k); e.fog[2] = -S.h; e.hazeSun = e.hazeSun.map(x => x * (1 - .55 * up)); R.env(e); };
    // the post has always got there first
    // she waits behind the gate of the camp, so that she shows him the way when the way is open
    const SPOT = { a2: { p: [170.8, 5, -20.9], a: 324 } }, post = () => { const G = X.G, H = G.hero, L = (G.other || []).filter(e => e.k === 'npc').map(e => SPOT[e.id] ? { ...e, ...SPOT[e.id] } : e); let b = null, d = 1e9; for (const e of L) { const D = hypot(e.p[0] - H.pos.x, e.p[1] - H.pos.y, e.p[2] - H.pos.z); if (D < d) { d = D; b = e; } } return b && d < 60 ? { p: v(...b.p), yaw: b.a * PI / 180, id: b.id, d } : null; };
    const boss = () => { const G = X.G, z = G.zones.top; G.fight = z; G.clearBoss?.(); const f = G.spawnAt('foreman', TREE[0], TOP, TREE[1], z, .2); f.st = 'enter'; f.drop = false; const g = X.foes.get(f); g.in = 1; g.B.u.uTint.value.set(.03, .15, .30, .66); z.left = 1; z.wave = 0; z.waves = [[]]; G.hero.put(151, TOP + .05, -88.2, PI - .25); X.music('boss'); act.boss = f; };
    const clear = () => { S.rise = 0; S.h = 0; S.k = -1; S.at = null; S.hall = S.shut = false; S.van = null; S.cat = 0; S.in = null; R.fade0 = 0; unstock(); X.stage.high = false; lift(0); store(false); R.env(evening); S.k = 0; X.G && (X.G.floorY = .25); if (S.door) { S.door.dispose(); S.door = null; } for (const m of ['hooks', 'floats', 'lost']) X.stage[m].mesh.visible = true; X.stage.home(); X.stage.barge.open = 0; };
    // the houses he has already taken, on shelves up to the roof. Made while the place loads
    const HO = new X.Gear(R, 'skyhouse', 12), SH = new X.Gear(R, 'shutter2', 9), MX = new M4(); HO.near = 26; const tint = [[1, 1, 1], [1.05, .82, .78], [.80, .95, 1.08], [.90, 1.05, .82], [1.1, .98, .70]];
    // one of them is the bakery from Low Tilly: its board is hung over the old one
    const board = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c), draw = () => { g.fillStyle = '#7a2f22'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#f3dca6'; g.lineWidth = 8; g.strokeRect(10, 10, 492, 140); g.fillStyle = '#fff1cf'; g.textAlign = 'center'; g.font = '96px L'; g.fillText('BAKERY', 256, 115); t.needsUpdate = true; }; draw(); document.fonts.load('96px L').then(() => { draw(); R.r.initTexture(t); }, () => { });
      const m = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.75, .2), mat('out vec2 u; void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', COMMON + 'uniform sampler2D uT; in vec2 u; out vec4 o; void main(){vec3 c=texture(uT,u).rgb;o=vec4(c*c*vec3(1.1,.95,.75),0.);}', { uniforms: { uT: { value: t } } })); m.position.set(...BOARD); m.visible = false; R.scene.add(m); return m; })();
    const stock = () => { board.visible = true;  HO.begin(); SH.begin(); let n = 0; for (const [bx, L] of [[-36, [153, 164]], [-18, [166.5]], [0, [153.5, 164.5]], [18, [153, 164]], [36, [153, 164]]]) for (const y of L) { SH.add(MX.compose(a.set(60 + bx, y, -27), q.setFromEuler(new THREE.Euler(PI / 2, 0, 0)), v(1.9, 1.5, 2)), .7, .75, .9); for (const s of [-1, 1]) { const c = tint[n++ % 5]; HO.add(MX.compose(a.set(60 + bx + s * 4.1, y + 3.2, -27), q.setFromAxisAngle(UP, (n * 7 % 5 - 2) * .06), v(.68, .68, .68)), ...c); } } HO.end(); SH.end(); }, unstock = () => { board.visible = false; HO.begin(); HO.end(); SH.begin(); SH.end(); };
    return {
      who: { ambrose: o => P.at('head', o).add(a.set(0, .24, 0)) },
      leave() { P.dispose(); HO.dispose(); SH.dispose(); R.scene.remove(board); board.material.uniforms.uT.value.dispose(); board.geometry.dispose(); for (const p of S.logs.values()) p.dispose(); S.logs.clear(); if (S.door) S.door.dispose(); }, reset() { clear(); },
      go: {
        sky() { R.env(evening); X.music('calm'); X.G.quiet = true; X.hob.on = false; X.stage.van.on = false; }, crash() { S.van = { t: 0 }; X.stage.van.on = X.stage.vanFly = true; snd('fall'); },
        out() { X.hob.on = true; X.G.hero.put(2.5, 2.7, 71.5, PI + .35); X.stage.vanFly = false; S.van = null; }, post() { S.at = { p: v(-.6, 2.6, 67.2), yaw: .65 }; X.G.hero.yaw = PI + .55; },
        boss, turnback() { X.G.hero.yaw = -.35; X.hob.clock.set('happy', 6); }, roar() { X.G.hero.yaw = PI - .25; const f = act.boss; if (f) { f.to('roar'); f.phase = 0; snd('roar', f.pos); X.cam.hit(1); } },
        after() { X.G.hero.put(151.4, TOP + .05, -88.2, PI - .3); X.G.hero.lock = false; S.rise = max(S.rise, 60); }, hatch() { snd('beam'); S.up = { t: 0 }; }, swallow() { snd('beam'); S.up = null; S.in = { t: 0 }; lift(320); R.env({ ...high, sunI: .15, gi: [3.9, 3.6, 3.5], fog: [.0008, .085, -320, 0], exposure: 1.3 }); }, landed() { snd('boom'); snd('slam', a.set(...HALL)); X.cam.hit(1); for (let i = 0; i < 26; i++) { const w = rnd(0, 6.28); X.fx.puff(a.set(60 + cos(w) * 6.2, 132, -24 + sin(w) * 6.2), 2, '#a8a49c', 1, 3, 1.2, 1); } },
        hall() { S.up = S.in = null; S.hall = true; lift(0); store(true); R.env(hall); snd('slam', a.set(...HALL)); X.cam.hit(.6); X.G.hero.put(59.2, HALL[1], HALL[2], .25); X.G.floorY = 100; X.music('night'); for (const n of ['hooks', 'floats', 'lost']) X.stage[n].mesh.visible = false; S.at = null; },
        stowe() { X.stowe(61.8, 140.05, -14.6, PI + .1); X.G.hero.yaw = .3; }, door() { if (act.stowe) act.stowe.B.on = false; act.st = null; X.G.hero.yaw = 0; S.door = new X.Gear(R, 'shutter2', 1); S.shut = { t: 0 }; snd('door', a.set(60, 142, -16)); }, dark() { snd('slam', a.set(60, 142, -16)); X.cam.hit(.5); },
      },
      over: {
        arrive() { X.stage.vanFly = false; X.stage.van.on = true; S.van = null; S.at = null; X.hob.on = true; X.G.quiet = false; X.G.hero.put(0, 2.7, 69, PI); X.begin?.(); },
        boss() { if (!act.boss || act.boss.st === 'enter') { if (!act.boss) boss(); act.boss.to('roar'); act.boss.phase = 0; } X.G.hero.yaw = PI - .25; X.cam.snap(X.G.hero, PI - .25); X.play_('boss'); }, ending() { X.stage.barge.on = true; X.ending(); },
      },
      won(id) { if (id === 'camp') X.G.later.push([.8, () => X.G.open('bar2')]); },
      on: {
        door({ d }) { if (d.id === 'shutter') say('w_gate'); },
        logfall({ q }) { snd('beam', q.p); }, logland({ q }) { snd('boom', q.p, .7); snd('crate', q.p, 1); X.fx.puff(q.p, 16, '#e8cfa0', 1.6, 5, .9); X.cam.hit(max(0, .7 - q.p.distanceTo(X.G.hero.pos) / 30)); },
        roar({ ph }) { if (ph === 1 && !S.rise) { S.rise = .01; snd('beam'); X.cam.hit(1); } }, splash() { if (S.rise) { a.copy(X.G.hero.pos).setY(TOP - 7); X.fx.puff(a, 14, '#d8d4e6', 1.2, 4, 1); } },
        cleared() { if (S.rise && !X.G.fight?.fin) clear(); },
      },
      scene(dt, sc) {
        const fx = X.fx; if (sc.id === 'arrive') fx.fill(0, a.set(.6, 5.4, 68.2), '#ffe0b4', 7, .9);
        if (S.van) { const t = S.van.t += dt, T0 = 1.55, k = min(1, t / T0), e = v(6.8, 2.5, 75.5), p = v(34, 40, 128).lerp(e, k), B = X.stage.van; p.y += sin(k * PI) * 6; const yaw = X.stage.vanYaw, w = t - T0; if (w > 0) p.y = e.y + abs(sin(w * 7)) * exp(-w * 3) * .9; B.root.compose(p, q.setFromEuler(new THREE.Euler(w > 0 ? sin(w * 9) * .12 * exp(-w * 3) : .35, w > 0 ? yaw : yaw + (1 - k) * 5, w > 0 ? 0 : (1 - k) * 2)), one); B.flush(); for (const [i, h] of [[0, .45], [1, .70], [2, .88]]) if (k > h && !((S.van.hit || 0) >> i & 1)) { S.van.hit = (S.van.hit || 0) | 1 << i; snd('crate', p, 4); fx.scrap(p, 16, ['#6b4a2c', '#8a6a3c', '#7f9a4a'], true, 7); X.cam.hit(.5); }
          if (k < 1) for (let i = 0; i < 3; i++) fx.p({ x: p.x + rnd(-.5, .5), y: p.y + rnd(0, .8), z: p.z + rnd(-.5, .5), life: rnd(.4, 1), s0: .7, s1: .1, c: [1, rnd(.3, .6), .1], k: 3, kind: 0 }); else if (!S.van.down) { S.van.down = 1; snd('boom', p); snd('slam', p); fx.puff(p, 16, '#b8a888', 1.2, 6, 1.4); fx.scrap(p, 26, ['#c85a3a', '#8b5a30', '#7f9a4a', '#5a7a34'], true, 8, 1.2); X.cam.hit(1); } if (w > 0 && random() < dt * 14) fx.puff(a.set(p.x - .8, 4.2, p.z - 1.2), 1, '#8a8a8a', .5, .6, 1.6, 2); }
        if (S.up) { const t = S.up.t += dt; const k = 1 - exp(-t * 1.5); X.stage.park(TREE[0] - 26 * (1 - k), TOP + 88 - 44 * k - t * 6, TREE[1] - 56 * (1 - k), 1.1, SHIP); X.stage.barge.open = 1; X.stage.fleet.beam(a.set(TREE[0], TOP, TREE[1]), 9, X.stage.hatch, 24, .8 * sm(0, .6, t)); X.cam.shake = max(X.cam.shake, .3); } else if (S.hall && R.fade0) R.fade0 = 0;
        if (S.hall) { fx.fill(0, a.set(60.4, 145.2, -18.6), '#ffd9a0', 9, 1.4); fx.fill(1, a.set(52, 147, -21), '#ffe9a8', 14, 1.1); stock(); }
        // seen from outside: the tree goes up into the ship. Up there is nothing beside them to measure it by, so ship and camera come down instead, which is the same picture
        if (S.in) { const t = S.in.t += dt, y = X.swallow = TOP + 34 - 96 * (.12 * t / 5 + .88 * sm(.5, 5, t)); for (const n of ['hooks', 'floats', 'lost']) X.stage[n].mesh.visible = false; X.stage.high = true; X.stage.park(TREE[0], y, TREE[1], .75, SHIP); X.stage.barge.open = 1; X.stage.fleet.beam(a.set(TREE[0], TOP - 58, TREE[1]), 27, X.stage.hatch, 33, .15 * (1 - sm(4.4, 5.2, t))); R.fade0 = t > 5.0 ? 1 : 0; }
        if (S.shut && S.door) { const t = S.shut.t += dt, h = 25 * sm(0, 4.2, t); S.door.begin(); S.door.add(S.dm ??= new M4(), .8, .85, 1); S.dm.compose(a.set(60, 165 - h, -16.6), q.identity(), v(1.95, 3.6, 2)); S.door.end(); if (random() < dt * 20) fx.puff(a.set(rnd(53, 67), 140.2, -16), 1, '#a8a49c', .6, .8, 1, 1); }
      },
      tick(dt, G) {
        const fx = X.fx, C = R.cam.position, H = G.hero, T = X.T;
        // evening things in the air
        if (!S.hall && S.h < 5) { if (random() < dt * 9) { const w = rnd(0, 6.28), r = rnd(3, 22); fx.p({ x: C.x + cos(w) * r, y: C.y + rnd(-3, 4), z: C.z + sin(w) * r, vx: rnd(-.4, .4), vy: rnd(-.15, .3), vz: rnd(-.4, .4), life: rnd(2, 4), s0: .055, s1: .03, c: [1, .85, .35], k: 3.6, kind: 0 }); } if (random() < dt * 5) { const w = rnd(0, 6.28), r = rnd(4, 20); fx.p({ x: C.x + cos(w) * r, y: C.y + rnd(3, 8), z: C.z + sin(w) * r, vx: rnd(.4, 1), vy: rnd(-1.1, -.5), vz: rnd(-.3, .5), life: 5, s0: .10, s1: .10, c: random() < .5 ? [.62, .55, .12] : [.70, .34, .10], kind: 5 }, false); } }
        // the tree goes up with everybody on it
        if (!S.rise && !S.hall) air(0); if (S.rise && !S.hall && !S.in) { S.rise += dt; const t = S.rise; S.h = sm(0, 16, t) * 150 + max(0, t - 10) * .8; lift(S.h); air(sm(1, 13, t)); G.floorY = S.h > 4 ? TOP - 8 : .25; for (const n of ['hooks', 'floats', 'lost']) X.stage[n].mesh.visible = S.h < 2; X.stage.high = S.h >= 2; X.stage.van.on = S.h < 2; if (!S.up) X.stage.park(TREE[0] - 26, TOP + 156 - 68 * sm(0, 20, t) + sin(T * .3) * 2, TREE[1] - 56); if (t < 9) { X.cam.shake = max(X.cam.shake, .16 * (1 - t / 9)); if (random() < dt * 30) { const w = rnd(0, 6.28); fx.puff(a.set(TREE[0] + cos(w) * 17, TOP - 1, TREE[1] + sin(w) * 17), 1, '#cbb79a', 1, 2, 1.4, -2); } } }
        for (const d of X.stage.vend) { const on = !S.hall && S.h < 2; d.B.on = on; d.q.visible = on; }
        // the logs that roll across the top of the tree
        for (const [o, p] of S.logs) if (!G.logs.includes(o)) { p.dispose(); S.logs.delete(o); }
        for (const o of G.logs) { let p = S.logs.get(o); if (!p) S.logs.set(o, p = new X.Prop(R, 'log')); p.mesh.position.set(o.p.x, o.p.y + .65 + o.y, o.p.z); p.mesh.rotation.set(o.spin, atan2(o.d.x, o.d.z), 0, 'YXZ'); p.mesh.scale.set(o.w / 5, 1, 1); if (o.st === 'roll' && random() < dt * 30) { const w = rnd(-o.w, o.w); fx.puff(a.set(o.p.x + o.d.z * w - o.d.x * .5, o.p.y + .1, o.p.z - o.d.x * w - o.d.z * .5), 1, '#e8cfa0', .5, 1, .6); } }
        // Mrs Ambrose
        const e = S.at || (S.rise || S.hall ? null : post()); P.on = !!e && !S.gone; if (!P.on) return; const j = P.b, d = hypot(H.pos.x - e.p.x, H.pos.z - e.p.z); const to = d < 9 ? wrap(atan2(H.pos.x - e.p.x, H.pos.z - e.p.z) - e.yaw) : 0; S.look = damp(S.look, max(-.9, min(.9, to)), 3, dt);
        P.root.compose(e.p, q.setFromAxisAngle(UP, e.yaw), one); const br = sin(T * 1.7), V = S.voice ??= new Voice('ambrose'); V.step(dt, X.ui); eu(j.neck.q, .04 + br * .03 + V.lean * .22 - V.up * .16 + V.beat.x * .12, S.look * .45 + V.turn * .3, V.tilt * .8); eu(j.head.q, V.beat.x * .28 + V.nod * .20 - V.up * .06 - V.lean * .12 - .02, S.look * .55 + V.turn * .4, sin(T * .9) * .04 + V.tilt * 1.8); eu(j.eyeL.q, sin(T * 1.3) * .08 - V.up * .3 - V.beat.x * .3, sin(T * .8) * .12 + V.turn * .3, -.05 + sin(T * 1.1) * .06 - V.up * .15); eu(j.eyeR.q, sin(T * 1.3 + 1) * .08 - V.up * .3 - V.beat.x * .3, sin(T * .8 + .7) * .12 + V.turn * .3, .05 + sin(T * 1.2) * .06 + V.up * .15); eu(j.shell.q, br * .025 - V.lean * .05, 0, sin(T * .85) * .02 - V.tilt * .3); if (j.jaw) { eu(j.jaw.q, V.mouth * .18, 0, 0); const bl = (T * .37) % 1 < .035 ? .9 : 0; eu(j.lidL.q, bl, 0, 0); eu(j.lidR.q, bl, 0, 0); eu(j.feelL.q, sin(T * 2.3) * .10 + V.beat.x * .3, sin(T * 1.6) * .14, 0); eu(j.feelR.q, sin(T * 2.1 + 1) * .10 + V.beat.x * .3, sin(T * 1.4 + 2) * .14, 0); } eu(j.tail.q, 0, sin(T * 1.2) * .16 + V.beat.x * .5, 0); eu(j.bag.q, V.beat.x * -.3, 0, sin(T * 1.7) * .05 + V.turn * -.15); P.flush();
        if (X.mode === 'play' && NEAR[e.id] && e.d < NEAR[e.id] && !G.fight && !G.said.has(e.id)) { G.said.add(e.id); say(e.id); }
      },
    };
  },
};
