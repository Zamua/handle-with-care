// The storage hall as it is seen and heard: light, belts, racks that roll, the shelf with the van, the round door, who stands about. The rules are in hall_rules.js, the films in hall_film.js
import { VAN as SOLID, LOCKS, GATES } from './hall_rules.js'; 
import { Voice } from '../gfx/voice.js'; import * as VAST from './hall_vast.js'; import { Tape } from './hall_tape.js'; import { Piles } from './hall_stack.js'; import { covers } from './stacker_moves.js';
const { sin, cos, min, max, abs, PI, random, hypot, atan2, exp, floor } = Math, SH = 372, RD = 4, DOOR = { x: 552.9, y: 23.8, r: 21.6 }, VAN = SOLID.at;
// the bolts on the round door: which one, where its case sits, how it lies (about x), and the way in to it: the gate on the square with its lamp
const BARS = [['works', [550.7, 18, -23.5], 0, [500, 14.2, -33.7]], ['houses', [550.7, 18, 23.5], PI, [500, 14.2, 33.7]], ['lock3', [550.7, 47.4, 0], PI / 2, [447.8, 14.2, 0]]], RED = '#ff3a26', GREEN = '#52ff8a';
const hall = { az: 200, el: 72, sun: [.62, .78, 1], sunI: 1.5, zen: [.015, .028, .055], hor: [.05, .085, .14], haze: [.030, .056, .098], hazeSun: [.05, .08, .13], gi: [3.6, 4.3, 5.6], gnd: [.03, .035, .05], fog: [.0050, .010, 0, 0], air: 1, cloud: 0, stars: 0, exposure: 1.55, sat: 1.12, bloom: 1.35, rays: 0 };
const dark = { ...hall, sunI: .02, gi: [.55, .75, 1.15], exposure: 1.5 }, end = { ...hall, hor: [.07, .11, .17], haze: [.045, .078, .13], gi: [4.2, 5.0, 6.4], fog: [.0058, .010, 0, 0] }, white = { ...hall, sunI: 2.6, sun: [.9, .95, 1], hor: [.5, .6, .72], haze: [.30, .40, .54], hazeSun: [.5, .6, .7], gi: [9, 10, 11.5], fog: [.0062, .010, 0, 0], exposure: 1.15, bloom: 1.5 };
const mix = (a, b, k) => { const o = {}; for (const n in a) o[n] = Array.isArray(a[n]) ? a[n].map((x, i) => x + (b[n][i] - x) * k) : a[n] + (b[n] - a[n]) * k; return o; };
export default {
  env: hall, gear: 'hall_gear.bin', dry: true, planets: [],
  title: { hob: [387.6, 30.02, 5.2, 1.9], fill: [389, 32, 4.6], cam: (t, tall) => [[384.0 + sin(t) * .8, 31.6, 7.4 + cos(t * .8) * .3], [tall ? 389 : 394, tall ? 30.6 : 31.4, 2.0 + sin(t * .7) * .4], tall ? 54 : 44] },
  make(X) {
    const { THREE, R, act, snd, say, v, rnd, sm, damp } = X, M4 = THREE.Matrix4, M = new M4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = v(), b = v(), c = v(), UP = v(0, 1, 0), one = v(1, 1, 1);
    const G_ = Object.fromEntries(Object.entries({ slats: 220, ride0: 8, ride1: 8, ride2: 8, lockbar: 3, lockcase: 3, rack: 2, vanshelf: 36, hdoor: 1, rounddoor: 1, bakery: 1, bell: 1, wagon0: 4, wagon1: 4, wagon2: 4, flat: 1, engine: 1, outside: 1, shutter2: 2 }).map(([n, k]) => [n, new X.Gear(R, n, k)])), bakers = [new X.Body(R, 'baker'), new X.Body(R, 'elder'), new X.Body(R, 'local')];
    const folk = ['child', 'fisher', 'elder', 'singer', 'clerk', 'local', 'sailor'].map(n => new X.Body(R, n)), FOLK = [[455.2, 15.4, -43.7], [457.0, 15.4, -44.0], [461.6, 15.4, -43.6], [449.6, 26.4, -43.8], [466.4, 26.4, -43.8], [444.4, 15.4, -43.8], [470.0, 15.4, -43.8]]; for (const B of folk) B.on = false;
    const tape = new Tape(R), piles = new Piles(R), vast = VAST.make(X), S = { k: -1, bell: 0, bar: [0, 0, 0] }; for (const B of bakers) B.on = false;
    const at = (g, x, y, z, yaw = 0, s = 1, col) => { G_[g].add(M.compose(a.set(x, y, z), q.setFromAxisAngle(UP, yaw), typeof s === 'number' ? c.setScalar(s) : c.set(...s)), ...(col || [1, 1, 1])); };
    const once = (id, wait = .5) => { const G = X.G; if (G.said.has(id)) return; G.said.add(id); G.later.push([wait, () => say(id)]); };
    // somebody waves from far off: one arm up, the whole body with it
    const wave = (B, x, y, z, yaw, t, s = 1) => { B.on = true; const j = B.b, w = sin(t * 9); B.root.compose(a.set(x, y + abs(sin(t * 4.5)) * .06, z), q.setFromAxisAngle(UP, yaw), c.setScalar(s)); X.eu(j.chest.q, 0, 0, w * .05); X.eu(j.armR.q, 0, 0, -2.2 + w * .25); X.eu(j.foreR.q, 0, 0, -.3 + w * .4); X.eu(j.armL.q, 0, 0, .25); B.flush(); };
    // light: the room is dark until the hatch is up, the end is lighter, and white when the door is open
    const inRoom = p => p.y > 22 && abs(p.z) < 9 ? sm(SH + 1.5, SH - .5, p.x) : 0;
    const light = () => { const G = X.G, p = X.scene?.film?.eye || G?.hero.pos || a.set(SH + 20, 30, 0), h = G?.doors.hatch?.k ?? 1, k = max(1 - (p.y > 22 && abs(p.z) < 9 ? sm(SH + 3, SH - 1.5, p.x) : 0), .34 * h), w = sm(505, 535, p.x) * (abs(p.z) < 36 ? 1 : 0), o = S.white || 0, id = k * 99 + w * 7 + o * 31; if (abs(id - S.k) < .02) return; S.k = id; R.env(mix(mix(mix(dark, hall, k), end, w), white, o)); };
    // before Stowe has seen them the door stands open and the train waits behind it
    const shut = () => X.G?.said.has('locks') && S.way === undefined, freed = i => !!X.G?.done.has('r:' + BARS[i][0]);
    const boss = () => { const G = X.G, z = G.zones.door; G.fight = z; G.clearBoss?.(); const f = G.spawnAt('stacker', 543, RD, 0, z, PI / 2); f.st = 'enter'; f.drop = false; X.foes.get(f).in = 1; z.left = 1; z.wave = 0; z.waves = [[]]; G.hero.put(526, RD + .05, 0, PI / 2); X.music('boss'); act.boss = f; S.turned = 0; };
    const clear = () => { S.folk = 0; for (const B of folk) B.on = false; S.open = S.train = null; S.way = S.hold = undefined; S.lit = 0; S.bar = null; S.white = 0; S.k = -1; S.lamp = 1; X.stage.vanFly = false; X.stage.van.on = true; X.hob.on = true; for (const B of bakers) B.on = false; if (act.stowe) act.stowe.B.on = false; };
    const town = id => X.town?.L.find(f => f.e.who === id && f.e.id);
    const shelfY = () => X.G.lifts.find(l => l.id === 'van')?.m.pos.y ?? 30;
    return {
      who: { stacker: o => { const g = act.boss && X.foes.get(act.boss); return g ? g.B.at('cab', o, v(0, .6, .4)) : o.set(543, 11, 0); }, cab: o => { const g = act.boss && X.foes.get(act.boss); return g ? g.B.at('cab', o, v(0, .6, .4)) : o.set(543, 11, 0); }, baker: o => S.train ? bakers[0].B ? bakers[0].at('head', o) : o : o.set(429, 31.3, .3), train: o => o.set(DOOR.x + 40, 5, S.trainZ ?? 0), van: o => o.setFromMatrixPosition(X.stage.van.root) },
      leave() { for (const k in G_) G_[k].dispose(); tape.dispose(); piles.dispose(); X.stage.van.u.uFade.value = 1; for (const B of [...bakers, ...folk]) B.dispose(); }, reset() { clear(); },
      go: {
        // the scene on the square: way = how far the door is open, hold = how many of the bolts are in
        way(k) { S.way = k; }, hold(n) { if (n > (S.hold || 0)) { const [x, y, z] = BARS[n - 1][1]; snd('slam', a.set(x, y, z)); snd('door', a); X.cam.hit(.9); } S.hold = n; }, locked() { S.way = S.hold = undefined; S.bar = [1, 1, 1]; S.train = null; }, office(k) { S.lit = k; if (k) { X.stowe(548.9, RD + 5.6, -28.5, -PI / 2); } else if (act.stowe) { act.stowe.B.on = false; act.st = null; } },
        lamp(k, arm = k) { S.lamp = k; S.lift = arm; }, boss, turned() { S.turned = 1; }, roar() { const f = act.boss; if (f) { f.to('roar'); f.phase = 0; snd('roar', f.pos); X.cam.hit(1); } }, open() { S.open = { t: 0 }; snd('door', v(DOOR.x, 10, 0)); X.cam.hit(.8); }, train(t = 0) { S.train = { t }; }, folk(k) { S.folk = k; for (const B of folk) B.on = false; }, drive() { X.hob.on = false; X.stage.vanFly = true; }, after() { const f = act.boss; if (f) act.boss = null; } },
      over: {
        arrive() { X.G.hero.put(SH - 13.6, 24.02, 0, PI / 2); X.G.quiet = false; X.begin(); }, locks() { X.own.go.office(0); X.own.go.locked(); X.G.hero.put(486, RD + .05, 3, PI / 2); X.G.hero.lock = false; X.cam.snap(X.G.hero, PI / 2); X.play_('calm'); X.store(); }, boss() { if (!act.boss || act.boss.st === 'enter') { if (!act.boss) boss(); act.boss.to('roar'); act.boss.phase = 0; } X.G.hero.yaw = PI / 2; X.cam.snap(X.G.hero, PI / 2); X.play_('boss'); }, ending() { X.ending(); },
      },
      won() { },
      on: {
        'h:swing'() { vast.swing(); },
        bell(o) { S.bell = 1; snd('tink', o.p); X.G.later.push([.28, () => snd('tink', o.p)], [.5, () => snd('metal', o.p)]); once('bell', 1.5); },
        unfold({ f }) { snd('crate', f.pos, 2); snd('squeak', f.pos); X.fx.puff(f.pos, 5, '#cfc4b0', .3, 1.6, .5); once('h_legs', .5); },
        squeeze({ on }) { snd('siren', a.set(428, 9, 0)); snd('door', a); X.cam.hit(.4); }, flip() { snd('motor', X.G.hero.pos); snd('door', X.G.hero.pos); X.cam.hit(.3); },
        lock({ left }) { snd('siren', X.G.hero.pos); snd('slam', X.G.hero.pos); X.cam.hit(.6); X.G.later.push([1.1, () => say(['h_all', 'h_one', 'h_two'][left])]); },
        tug({ p }) { snd('squeak', p); snd('metal', p); X.fx.puff(p, 5, '#c9c4ba', .6, 2, .6); }, pat({ p }) { snd('boxed', p); }, knock({ p }) { snd('crate', p, 2); snd('land', p, 1); X.cam.hit(.2); },
        piletip({ s }) { snd('squeak', s.p); snd('whoosh', s.p); }, piledown({ p }) { snd('slam', p); snd('crate', p, 2); X.fx.skirt(p, 1.8, '#c9c4ba', .5, 14); X.cam.hit(max(.1, .6 - p.distanceTo(X.G.hero.pos) / 30)); }, pilegone({ s }) { snd('crate', s.p, 1); const w = s.dir || 0; for (let i = 0; i < s.n; i++) { const r = s.fall ? .8 + (i + .5) * 1.55 : 0; X.fx.puff(a.set(s.p.x + sin(w) * r, s.p.y + (s.fall ? .7 : .8 + i * 1.55), s.p.z + cos(w) * r), 7, '#d8b483', .8, 3, .7); } },
        // House of boxes: every box a note higher, a creak while he leans back; the shove; Special delivery: a boot on cardboard, the last one on his own head; Clean sweep: it hums over his head, bristles on the floor, three taps
        piled({ p, n }) { snd('land', p, .6); snd('crate', p, 2 + n * 3); X.fx.puff(a.set(p.x, p.y + n * 1.55 - 1.4, p.z), 3, '#d8b483', .4, 1.4, .5); X.cam.hit(.08); }, heave1({ f }) { snd('strain', f.pos, .8); }, shoved({ f, up }) { snd(up ? 'boxed' : 'whipback', f.pos); snd('whoosh', f.pos); X.cam.hit(up ? .35 : .1); },
        volley({ f }) { snd('show_thump', f.pos); snd('whipback', f.pos); a.set(f.pos.x + sin(f.yaw) * 2.6, f.pos.y + 1.6, f.pos.z + cos(f.yaw) * 2.6); X.fx.puff(a, 12, '#f0d2a0', .6, 5, .45); X.cam.hit(.24); }, bonk({ p }) { snd('clonk', p); snd('boxed', p); X.fx.puff(p, 6, '#d8b483', .5, 2.4, .5); X.cam.hit(.2); },
        twirl({ f }) { snd('whoosh', f.pos); }, broomdown({ f }) { snd('slam', f.pos, .7); snd('wood', f.pos, .7); X.cam.hit(.45); for (let r = 3; r < 17; r += 2) X.fx.puff(a.set(f.pos.x + sin(f.yaw) * r, f.pos.y + .1, f.pos.z + cos(f.yaw) * r), 3, '#c9c4ba', .7, 2.4, .7); }, broomtap({ p }) { snd('clack', p); snd('land', p, .3); }, emptybox({ p }) { snd('slam', p, .6); snd('squeak', p); X.fx.skirt(p, 2.4, '#c9c4ba', .4, 10); X.cam.hit(.2); },
        lift({ f }) { snd('squeak', f.pos); snd('boxed', f.pos); }, swing({ f }) { snd('whoosh', f.pos); }, slam({ p }) { snd('slam', p); snd('crate', p, 3); X.fx.skirt(p, 2.6, '#c9c4ba', .7, 22); X.cam.hit(max(.15, .9 - p.distanceTo(X.G.hero.pos) / 30)); }, boxblow({ p }) { snd('slam', p); snd('boxed', p); X.fx.skirt(p, 2.6, '#c9c4ba', .4, 10); X.cam.hit(.5); }, caughtin({ f }) { snd('boxed', f.pos); }, loose({ f }) { snd('whipback', f.pos); snd('whoosh', f.pos); }, hot({ f }) { snd('squeak', f.pos); once('h_hot', .5); },
        say({ id }) { if (id === 'h_sort') snd('tannoy'); }, cleared() { if (!X.G.fight?.fin) act.boss = null; },
      },
      scene(dt, sc) {
        const f = act.boss, talk = X.ui.who === 'stacker' && X.ui.sp, V = S.voice ??= new Voice('stacker'); V.step(dt, X.ui); if (f) { f.jaw = talk ? V.mouth : 0; if (S.turned && f.st === 'enter') f.yaw += X.wrap(-PI / 2 - f.yaw) * (1 - exp(-dt * 3.5)); }
        if (S.open) { S.open.t += dt; S.white = sm(.6, 5.5, S.open.t); } if (S.train) S.train.t += dt;
        // out through the door, down the slope and round after the train
      },
      tick(dt, G) {
        const fx = X.fx, C = R.cam.position, H = G.hero, T = X.T, far = (x, r, z = 0) => hypot(C.x - x, C.z - z) < r, G0 = G_; for (const k in G0) G0[k].begin(); light(); X.water().visible = false; X.stage.barge.on = false; X.stage.floats.mesh.visible = false; vast.tick(dt);
        piles.step(G); { const on = !!G.fight?.boss, sc = X.mode === 'scene'; if (on && !sc && !S.taped) snd('squeak', H.pos); S.taped = on && !sc; tape.step(dt, S.taped, sc, X.mode === 'load', fx, T); const u = X.stage.van.u.uFade; u.value = sc ? 1 : damp(u.value, S.taped && covers(VAN, shelfY(), C, H.pos) ? .2 : 1, 14, dt); }
        // ---- belts: slats from roller to roller, and what rides on them
        for (const o of G.belts || []) {
          if (!far(o.p.x, 120, o.p.z)) continue; const n = o.L, sg = o.v0 * o.dir < 0 ? PI : 0, r = ((o.run % 1) + 1) % 1; for (let i = -1; i < n; i++) { const s0 = max(-n / 2, i + r - n / 2), s1 = min(n / 2, i + 1 + r - n / 2), l = s1 - s0; if (l < .05) continue; const s = (s0 + s1) / 2; at('slats', o.p.x + o.dx * s, o.p.y, o.p.z + o.dz * s, o.yaw + sg, [o.w - .06, 1, l]); }
          for (const m of o.boxes) if (m.fall < 1) { M.compose(a.set(m.m.pos.x, m.m.pos.y - m.h, m.m.pos.z), q.setFromEuler(e.set(min(1.2, m.fall * 2.4), m.m.yaw, 0, 'YXZ')), one); G0['ride' + m.k].add(M); }
        }
        // ---- racks on wheels
        const Z = G.squeeze; if (Z && far(Z.e.p[0], 150)) { for (const o of Z.side) at('rack', o.m.pos.x, RD - .02, o.m.pos.z, o.s > 0 ? 0 : PI); if (Z.moving) { X.cam.shake = max(X.cam.shake, .07); if (random() < dt * 24) for (const o of Z.side) fx.puff(a.set(Z.e.p[0] + rnd(-15, 15), RD + .1, o.m.pos.z - o.s * 6), 1, '#b8b4ac', .5, 1, .8, .3); if ((S.rum = (S.rum || 0) - dt) < 0) { S.rum = .55; snd('foot', a.set(Z.e.p[0], RD, H.pos.z)); } for (const o of Z.side) if (T % .7 < .35) for (const x of [-16.2, 16.2]) fx.flash(a.set(Z.e.p[0] + x, RD + 13.2, o.m.pos.z - o.s * 5.7), 2.2, '#ff8a2a', .1); } }
        // ---- the hatch, the doorbell, the shelf with the van, the round door
        for (const id in GATES) { const d = G.doors['to:' + id]; if (!d) continue; const h = d.h * (1 - d.k * .97); if (d.k < .98 && far(d.m.pos.x, 170, d.m.pos.z)) at('shutter2', d.m.pos.x, d.y0 - h, d.m.pos.z, d.yaw, [d.w / 9.2, h / 4.5, 1]); }
        const d = G.doors.hatch; if (d && far(SH, 90)) at('hdoor', d.m.pos.x, 30 + 4.05 * d.k, 0, PI / 2); if (far(SH + 10, 80)) { S.bell = damp(S.bell, 0, 3, dt); M.compose(a.set(SH + 9.9, 31.3, -1.86), q.setFromEuler(e.set(sin(T * 24) * .3 * S.bell, 0, sin(T * 21) * .4 * S.bell)), one); G0.bell.add(M); }
        const y = shelfY(); at('vanshelf', 504, y, 0); X.stage.vanP.set(VAN[0], y + .02, VAN[1]); X.stage.vanYaw = VAN[2]; if (!X.stage.vanFly) { X.stage.van.root.compose(X.stage.vanP, q.setFromAxisAngle(UP, VAN[2]), one); X.stage.van.flush(); }
        { const t = S.open?.t || 0, k = S.open ? sm(.4, 6.5, t) * 46 : S.way !== undefined ? S.way * 46 : shut() ? 0 : 46, kick = S.open ? exp(-t * 2.4) * sin(t * 30) * .12 : 0; G0.rounddoor.add(M.compose(a.set(DOOR.x + kick, DOOR.y, k), q.setFromEuler(e.set(k / DOOR.r, 0, 0)), one)); if (k > 0) at('outside', DOOR.x - .6, RD, 0); if (S.open && t < 6) { X.cam.shake = max(X.cam.shake, .12); if (random() < dt * 30) fx.puff(a.set(550, 4.2, rnd(-16, 16)), 1, '#eef4fb', .9, 2, 1.4, .5); } if (S.open && random() < dt * 90 * S.white) fx.p({ x: C.x + rnd(-14, 22), y: C.y + rnd(1, 9), z: C.z + rnd(-14, 14), vx: rnd(-7, -3), vy: rnd(-2.5, -.8), vz: rnd(-1.5, 1.5), life: 2.6, s0: .07, s1: .06, c: [1, 1, 1], k: 1.4, kind: 0 }); }
        if (S.folk) { S.ft = (S.ft || 0) + dt; folk.forEach((B, i) => wave(B, ...FOLK[i], .35, S.ft + i * .37)); }
        // ---- the train goes past outside
        if (S.train || !shut()) { const t = S.train ? S.train.t : 8.6, z = S.trainZ = S.train ? 78 - t * 9.5 : -26, x = DOOR.x + 39.4, y0 = RD - 2.55, put = (g, dz) => { const Z1 = z + dz; if (abs(Z1) < 105) at(g, x, y0, Z1, PI / 2); }; put('engine', 0); ['wagon0', null, 'wagon1', 'wagon2', 'wagon0', 'wagon2', 'wagon1'].forEach((g, i) => { const dz = 14 + i * 14; if (g || !S.train) put(g || 'wagon1', dz); else { put('flat', dz); at('bakery', x, y0 + 1.35, z + dz, -PI / 2); wave(bakers[0], x - 3.35, y0 + 1.35, z + dz + 1.6, -PI / 2, t); wave(bakers[1], x - 3.35, y0 + 1.35, z + dz + 3.2, -PI / 2, t + .7); wave(bakers[2], x - 3.35, y0 + 1.35, z + dz - 4.6, -PI / 2, t + 1.3); } }); if (random() < dt * 34) fx.puff(a.set(x, y0 + 6.6, z - 3.9), 1, '#e4e8ee', 1.6, 1.2, 3, 3); }
        if (!S.train) bakers[0].on = false;
        // ---- the bolts on the door, and over each gate a lamp that says whether its bolt is still in
        S.bar ??= [0, 1, 2].map(i => shut() && !freed(i) ? 1 : 0); if (!S.open || S.open.t < 1.5) BARS.forEach(([id, p, r, l], i) => {
          const on = S.way !== undefined ? (S.hold || 0) > i : shut() && !freed(i), was = S.bar[i], z = S.bar[i] = damp(was, on ? 1 : 0, S.way !== undefined ? 16 : 3, dt); q.setFromEuler(e.set(r, 0, 0)); M.compose(a.set(...p), q, c.setScalar(1.7)); G0.lockcase.add(M); b.set(0, 0, -9 + z * 14).applyQuaternion(q); M.compose(a.add(b), q, c.setScalar(1.7)); G0.lockbar.add(M);
          if (abs(z - was) > .002 && random() < dt * 40) fx.sparks(c.set(p[0] - 1.6, p[1] + rnd(-1, 1), p[2]), 3, '#ffc070', 6); const col = on ? RED : GREEN, beat = on ? .7 + .3 * sin(T * 5) : 1; if (X.mode === 'load') return; b.set(-3.9, 4.85, 0).applyQuaternion(q); if ((S.lt ??= [0, 0, 0])[i] < T) { S.lt[i] = T + .12; c.set(...p).add(b); fx.flash(c, max(1.6, c.distanceTo(C) * .035) * beat, col, .26); if (shut() || S.way !== undefined) { c.set(...l); fx.flash(c, max(1.0, c.distanceTo(C) * .03) * beat, col, .26); } }
        });
        // ---- dust behind his broom. The broom, the box and the parcels are drawn with him (src/gfx/stacker.js)
        { const f = G.foes.find(f => f.t === 'stacker' && !f.dead); if (f?.st === 'broom' && f.sw > 0) { if (random() < dt * 60) { const r = rnd(3, 16.5); fx.puff(a.set(f.pos.x + sin(f.yaw) * r, f.pos.y + .1, f.pos.z + cos(f.yaw) * r), 1, '#c9c4ba', .5, 1.5, .7, .4); } if ((S.br = (S.br || 0) - dt) < 0) { S.br = .5; snd('whoosh', f.pos); } } }
        if (S.lit && act.stowe) { act.st = null; const W = act.stowe; W.B.root.compose(a.set(548.9, RD + 5.6, -28.5), q.setFromAxisAngle(UP, -PI / 2), one); W.step(dt, X.ui, { look: .2 }); }
        // ---- light that moves: his wrench in the dark, the lighthouse
        { const k = X.mode === 'load' ? 0 : inRoom(H.pos), q = X.scene; X.hob.torch.set(k * (q ? S.lift ?? 1 : 1), k * (q ? S.lamp ?? 1 : 1)); } if (far(384, 170, 40)) for (const w of [T * .5, T * .5 + PI]) { a.set(384, RD + 29.9, 40); b.set(a.x + cos(w) * 60, a.y - 1.5, a.z + sin(w) * 60); fx.rib.strip([a.clone(), a.clone().lerp(b, .5), b.clone()], 3.2, '#ffdf9a', x => .22 * (1 - x) ** 1.3, C); }
        // where he plays the camera carries a little light of its own, or he is a black shape in front of anything bright
        if (X.mode === 'play' && !inRoom(H.pos)) { b.copy(C).sub(H.pos).setY(0); const l = max(.1, b.length()); fx.fill(1, a.set(H.pos.x + b.x / l * 2.2, H.pos.y + 1.9, H.pos.z + b.z / l * 2.2), '#c4d6ff', 5, .30); }
        // every other lift is a small shelf of the same kind, with a lamp on each corner
        for (const o of G.lifts) if (o.id !== 'van') { const p = o.m.pos, d = C.distanceTo(p); if (d > 170) continue; at('vanshelf', p.x, p.y, p.z, 0, [o.size[0] / 12.4, 1, o.size[2] / 11], [1.35, 1.3, 1.2]); if (X.mode !== 'load') for (const s of [-1, 1]) for (const k of [-1, 1]) fx.flash(a.set(p.x + s * o.size[0] / 2, p.y + .08, p.z + k * o.size[2] / 2), max(.6, d * .016), '#ffc65a', .05); }
        // the round door is seen from everywhere: daylight comes in all round it
        if (!S.open && shut() && C.x < 548) { const d = DOOR.x - C.x, k = .55 + .45 * sm(500, 200, d), r = DOOR.r - 1.0; S.ring ??= [...Array(49)].map((_, i) => v(550.4, DOOR.y + cos(i * PI / 24) * r, sin(i * PI / 24) * r)); fx.rib.strip(S.ring.filter(p => p.y > 4), max(.32, d * .0035), '#dcecff', .9 * k, C); fx.rib.strip(S.ring.filter(p => p.y > 4), max(2.2, d * .016), '#9cc4ff', .16 * k, C); }
        if (random() < dt * 8) { const w = rnd(0, 6.28), r = rnd(3, 18); fx.p({ x: C.x + cos(w) * r, y: C.y + rnd(-3, 5), z: C.z + sin(w) * r, vx: rnd(-.2, .2), vy: rnd(-.25, -.05), vz: rnd(-.2, .2), life: rnd(3, 5), s0: .035, s1: .025, c: [.7, .82, 1], k: 1.1, kind: 0 }); }
        // ---- who talks when he comes near
        if (X.mode === 'play') { const n = G.vendors[0]; if (n && X.fits('h_nan') && hypot(H.pos.x - n.p.x, H.pos.z - n.p.z) < 5.5 && abs(H.pos.y - n.p.y) < 3) once('h_nan', .1); const B = town('baker'); if (B) B.g.line(X.ui.who === 'baker' ? 'me' : null, X.ui.who === 'baker' ? X.ui.sp : null); }
        for (const k in G0) G0[k].end();
      },
    };
  },
};
const clamp01 = x => max(0, min(1, x));
