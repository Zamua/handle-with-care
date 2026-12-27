// The storage hall as it is seen and heard: light, belts, racks that roll, the shelf with the van, the round door, who stands about. The rules are in hall_rules.js, the films in hall_film.js
import { dropAll } from './hall_cast.js';
import { VAN as SOLID } from './hall_rules.js';
import { Voice } from '../gfx/voice.js';
const { sin, cos, min, max, abs, PI, random, hypot, atan2, exp, floor } = Math, YB = 29.4, RD = 4, DOOR = { x: 552.9, y: 23.8, r: 21.6 }, VAN = SOLID.at, HOUSE = [107, YB, -4];
const hall = { az: 200, el: 72, sun: [.62, .78, 1], sunI: 1.5, zen: [.015, .028, .055], hor: [.05, .085, .14], haze: [.030, .056, .098], hazeSun: [.05, .08, .13], gi: [3.6, 4.3, 5.6], gnd: [.03, .035, .05], fog: [.0050, .010, 0, 0], air: 1, cloud: 0, stars: 0, exposure: 1.55, sat: 1.12, bloom: 1.35, rays: 0 };
const dark = { ...hall, sunI: .02, gi: [.55, .75, 1.15], exposure: 1.5 }, end = { ...hall, hor: [.07, .11, .17], haze: [.045, .078, .13], gi: [4.2, 5.0, 6.4], fog: [.0058, .010, 0, 0] }, white = { ...hall, sunI: 2.6, sun: [.9, .95, 1], hor: [.5, .6, .72], haze: [.30, .40, .54], hazeSun: [.5, .6, .7], gi: [9, 10, 11.5], fog: [.0062, .010, 0, 0], exposure: 1.15, bloom: 1.5 };
const mix = (a, b, k) => { const o = {}; for (const n in a) o[n] = Array.isArray(a[n]) ? a[n].map((x, i) => x + (b[n][i] - x) * k) : a[n] + (b[n] - a[n]) * k; return o; };
export default {
  env: hall, gear: 'hall_gear.bin', dry: true, planets: [],
  title: { hob: [15.6, 30.02, 5.2, 1.9], fill: [17, 32, 4.6], cam: (t, tall) => [[12.0 + sin(t) * .8, 31.6, 7.4 + cos(t * .8) * .3], [tall ? 17 : 22, tall ? 30.6 : 31.4, 2.0 + sin(t * .7) * .4], tall ? 54 : 44] },
  make(X) {
    const { THREE, R, act, snd, say, v, rnd, sm, damp } = X, M4 = THREE.Matrix4, M = new M4(), q = new THREE.Quaternion(), e = new THREE.Euler(), a = v(), b = v(), c = v(), UP = v(0, 1, 0), one = v(1, 1, 1);
    const G_ = Object.fromEntries(Object.entries({ slats: 220, ride0: 8, ride1: 8, ride2: 8, pile: 30, rack: 2, vanshelf: 1, hdoor: 1, rounddoor: 1, crane: 1, bakery: 1, bell: 1, shade: 1, tag: 2, wagon0: 4, wagon1: 4, wagon2: 4, flat: 1, engine: 1, outside: 1 }).map(([n, k]) => [n, new X.Gear(R, n, k)])), broom = new X.Prop(R, 'broom8'), bakers = [new X.Body(R, 'baker'), new X.Body(R, 'elder'), new X.Body(R, 'local')];
    const folk = ['child', 'fisher', 'elder', 'singer', 'clerk', 'local', 'sailor'].map(n => new X.Body(R, n)), FOLK = [[455.2, 15.4, -19.7], [457.0, 15.4, -20.0], [461.6, 15.4, -19.6], [449.6, 26.4, -19.8], [466.4, 26.4, -19.8], [444.4, 15.4, -19.8], [470.0, 15.4, -19.8]]; for (const B of folk) B.on = false;
    const S = { k: -1, bell: 0, lab: 0, sweep: 0 }; broom.on = false; for (const B of bakers) B.on = false;
    const at = (g, x, y, z, yaw = 0, s = 1, col) => { G_[g].add(M.compose(a.set(x, y, z), q.setFromAxisAngle(UP, yaw), typeof s === 'number' ? c.setScalar(s) : c.set(...s)), ...(col || [1, 1, 1])); };
    const once = (id, wait = .5) => { const G = X.G; if (G.said.has(id)) return; G.said.add(id); G.later.push([wait, () => say(id)]); };
    // somebody waves from far off: one arm up, the whole body with it
    const wave = (B, x, y, z, yaw, t, s = 1) => { B.on = true; const j = B.b, w = sin(t * 9); B.root.compose(a.set(x, y + abs(sin(t * 4.5)) * .06, z), q.setFromAxisAngle(UP, yaw), c.setScalar(s)); X.eu(j.chest.q, 0, 0, w * .05); X.eu(j.armR.q, 0, 0, -2.2 + w * .25); X.eu(j.foreR.q, 0, 0, -.3 + w * .4); X.eu(j.armL.q, 0, 0, .25); B.flush(); };
    // light: the room is dark until the hatch is up, the end is lighter, and white when the door is open
    const light = () => { const G = X.G, p = X.scene?.film?.eye || G?.hero.pos || a.set(20, 30, 0), h = G?.doors.hatch?.k ?? 1, k = max(sm(-1.5, 3, p.x), .34 * h), w = sm(470, 520, p.x), o = S.white || 0, id = k * 99 + w * 7 + o * 31; if (abs(id - S.k) < .02) return; S.k = id; R.env(mix(mix(mix(dark, hall, k), end, w), white, o)); };
    const boss = () => { const G = X.G, z = G.zones.door; G.fight = z; G.clearBoss?.(); const f = G.spawnAt('stacker', 543, RD, 0, z, PI / 2); f.st = 'enter'; f.drop = false; X.foes.get(f).in = 1; z.left = 1; z.wave = 0; z.waves = [[]]; G.hero.put(526, RD + .05, 0, PI / 2); X.music('boss'); act.boss = f; S.turned = 0; };
    const clear = () => { S.folk = 0; for (const B of folk) B.on = false; S.open = S.train = S.ride = null; S.white = 0; S.k = -1; S.sweep = 0; S.lamp = 1; X.stage.vanFly = false; X.stage.van.on = true; X.hob.on = true; for (const B of bakers) B.on = false; if (act.stowe) act.stowe.B.on = false; };
    const town = id => X.town?.L.find(f => f.e.who === id && f.e.id);
    const shelfY = () => X.G.lifts.find(l => l.id === 'van')?.m.pos.y ?? 30;
    return {
      who: { stacker: o => { const g = act.boss && X.foes.get(act.boss); return g ? g.B.at('cab', o, v(0, .6, .4)) : o.set(543, 11, 0); }, cab: o => { const g = act.boss && X.foes.get(act.boss); return g ? g.B.at('cab', o, v(0, .6, .4)) : o.set(543, 11, 0); }, baker: o => S.train ? bakers[0].B ? bakers[0].at('head', o) : o : o.set(107, YB + 1.3, .3), train: o => o.set(DOOR.x + 40, 5, S.trainZ ?? 0), van: o => o.setFromMatrixPosition(X.stage.van.root) },
      leave() { for (const k in G_) G_[k].dispose(); broom.dispose(); for (const B of [...bakers, ...folk]) B.dispose(); }, reset() { clear(); },
      go: { lamp(k, arm = k) { S.lamp = k; S.lift = arm; }, boss, turned() { S.turned = 1; }, roar() { const f = act.boss; if (f) { f.to('roar'); f.phase = 0; snd('roar', f.pos); X.cam.hit(1); } }, open() { S.open = { t: 0 }; snd('door', v(DOOR.x, 10, 0)); X.cam.hit(.8); }, train(t = 0) { S.train = { t }; }, folk(k) { S.folk = k; for (const B of folk) B.on = false; }, drive() { X.hob.on = false; X.stage.vanFly = true; }, after() { act.boss = null; dropAll(X.G); } },
      over: {
        arrive() { X.G.hero.put(-13.6, 24.02, 0, PI / 2); X.G.quiet = false; X.begin(); }, boss() { if (!act.boss || act.boss.st === 'enter') { if (!act.boss) boss(); act.boss.to('roar'); act.boss.phase = 0; } X.G.hero.yaw = PI / 2; X.cam.snap(X.G.hero, PI / 2); X.play_('boss'); }, ending() { X.ending(); },
      },
      won(id) { if (id === 'sort') once('h_sorted', 1.2); },
      on: {
        bell(o) { S.bell = 1; snd('tink', o.p); X.G.later.push([.28, () => snd('tink', o.p)], [.5, () => snd('metal', o.p)]); once('bell', 1.5); },
        unfold({ f }) { snd('crate', f.pos, 2); snd('squeak', f.pos); X.fx.puff(f.pos, 5, '#cfc4b0', .3, 1.6, .5); }, label() { snd('laid'); snd('boxed'); S.lab = 1; once('h_label', .4); }, unstick() { snd('whipback', X.G.hero.pos); S.lab = 0; const p = X.G.hero.pos; X.fx.scrap(a.set(p.x, p.y + .8, p.z).clone(), 4, ['#f2bf2a', '#f7dc85'], false, 4, .5); },
        squeeze({ on }) { snd('siren', a.set(171, 34, 0)); snd('door', a); X.cam.hit(.4); if (on) once('h_squeeze', .2); }, flip() { snd('motor', X.G.hero.pos); snd('door', X.G.hero.pos); X.cam.hit(.3); once('h_flip', .7); S.ride = { t: 0 }; },
        rowfall() { snd('whoosh', X.G.hero.pos); }, stacked({ b: o }) { snd('crate', o.p, 3); snd('slam', o.p); X.fx.skirt(o.p, 1.6, '#c9c4ba', .5, 14); X.cam.hit(max(0, .45 - o.p.distanceTo(X.G.hero.pos) / 40)); }, tidied({ b: o }) { snd('whoosh', o.p); snd('boxed', o.p); X.fx.puff(o.p, 6, '#e8d8b0', .5, 2, .5); }, hot({ f }) { snd('squeak', f.pos); once('h_hot', .5); },
        say({ id }) { if (id === 'h_sort') snd('tannoy'); }, cleared() { if (!X.G.fight?.fin) act.boss = null; },
      },
      scene(dt, sc) {
        const f = act.boss, talk = X.ui.who === 'stacker' && X.ui.sp, V = S.voice ??= new Voice('stacker'); V.step(dt, X.ui); if (f) { f.jaw = talk ? V.mouth : 0; if (S.turned && f.st === 'enter') f.yaw += X.wrap(-PI / 2 - f.yaw) * (1 - exp(-dt * 3.5)); }
        if (S.open) { S.open.t += dt; S.white = sm(.6, 5.5, S.open.t); } if (S.train) S.train.t += dt;
        // out through the door, down the slope and round after the train
      },
      tick(dt, G) {
        const fx = X.fx, C = R.cam.position, H = G.hero, T = X.T, far = (x, r) => abs(C.x - x) < r, G0 = G_; for (const k in G0) G0[k].begin(); light(); X.water().visible = false; X.stage.barge.on = false; X.stage.floats.mesh.visible = false;
        // ---- belts: slats from roller to roller, and what rides on them
        for (const o of G.belts || []) {
          if (!far(o.p.x, 130)) continue; const n = o.L, sg = o.v0 * o.dir < 0 ? PI : 0, r = ((o.run % 1) + 1) % 1; for (let i = -1; i < n; i++) { const s0 = max(-n / 2, i + r - n / 2), s1 = min(n / 2, i + 1 + r - n / 2), l = s1 - s0; if (l < .05) continue; const s = (s0 + s1) / 2; at('slats', o.p.x + o.dx * s, o.p.y, o.p.z + o.dz * s, o.yaw + sg, [o.w - .06, 1, l]); }
          for (const m of o.boxes) if (m.m.on) at('ride' + m.k, m.m.pos.x, m.m.pos.y - m.h, m.m.pos.z, m.m.yaw);
        }
        // ---- racks on wheels
        const Z = G.squeeze; if (Z && far(Z.e.p[0], 150)) { for (const o of Z.side) at('rack', o.m.pos.x, YB - .02, o.m.pos.z, o.s > 0 ? 0 : PI); if (Z.moving) { X.cam.shake = max(X.cam.shake, .07); if (random() < dt * 24) for (const o of Z.side) fx.puff(a.set(Z.e.p[0] + rnd(-15, 15), YB + .1, o.m.pos.z - o.s * 6), 1, '#b8b4ac', .5, 1, .8, .3); if ((S.rum = (S.rum || 0) - dt) < 0) { S.rum = .55; snd('foot', a.set(Z.e.p[0], YB, H.pos.z)); } for (const o of Z.side) if (T % .7 < .35) for (const x of [-16.2, 16.2]) fx.flash(a.set(Z.e.p[0] + x, YB + 13.2, o.m.pos.z - o.s * 5.7), 2.2, '#ff8a2a', .1); } }
        // ---- the hatch, the doorbell, the shelf with the van, the round door
        const d = G.doors.hatch; if (d && far(0, 90)) at('hdoor', d.m.pos.x, 30 + 4.05 * d.k, 0, PI / 2); if (far(10, 80)) { S.bell = damp(S.bell, 0, 3, dt); M.compose(a.set(9.9, 31.3, -1.86), q.setFromEuler(e.set(sin(T * 24) * .3 * S.bell, 0, sin(T * 21) * .4 * S.bell)), one); G0.bell.add(M); }
        const y = shelfY(); at('vanshelf', 504, y, 0); X.stage.vanP.set(VAN[0], y + .02, VAN[1]); X.stage.vanYaw = VAN[2]; if (!X.stage.vanFly) { X.stage.van.root.compose(X.stage.vanP, q.setFromAxisAngle(UP, VAN[2]), one); X.stage.van.flush(); }
        { const t = S.open?.t || 0, k = S.open ? sm(.4, 6.5, t) * 46 : 0, kick = S.open ? exp(-t * 2.4) * sin(t * 30) * .12 : 0; G0.rounddoor.add(M.compose(a.set(DOOR.x + kick, DOOR.y, k), q.setFromEuler(e.set(k / DOOR.r, 0, 0)), one)); if (S.open) at('outside', DOOR.x - .6, RD, 0); if (S.open && t < 6) { X.cam.shake = max(X.cam.shake, .12); if (random() < dt * 30) fx.puff(a.set(550, 4.2, rnd(-16, 16)), 1, '#eef4fb', .9, 2, 1.4, .5); } if (S.open && random() < dt * 90 * S.white) fx.p({ x: C.x + rnd(-14, 22), y: C.y + rnd(1, 9), z: C.z + rnd(-14, 14), vx: rnd(-7, -3), vy: rnd(-2.5, -.8), vz: rnd(-1.5, 1.5), life: 2.6, s0: .07, s1: .06, c: [1, 1, 1], k: 1.4, kind: 0 }); }
        if (S.folk) { S.ft = (S.ft || 0) + dt; folk.forEach((B, i) => wave(B, ...FOLK[i], .35, S.ft + i * .37)); }
        // ---- the train goes past outside
        if (S.train) { const t = S.train.t, z = S.trainZ = 78 - t * 9.5, x = DOOR.x + 39.4, y0 = RD - 2.55, put = (g, dz) => { const Z1 = z + dz; if (abs(Z1) < 105) at(g, x, y0, Z1, PI / 2); }; put('engine', 0); ['wagon0', null, 'wagon1', 'wagon2', 'wagon0', 'wagon2', 'wagon1'].forEach((g, i) => { const dz = 14 + i * 14; if (g) put(g, dz); else { put('flat', dz); at('bakery', x, y0 + 1.35, z + dz, -PI / 2); wave(bakers[0], x - 3.35, y0 + 1.35, z + dz + 1.6, -PI / 2, t); wave(bakers[1], x - 3.35, y0 + 1.35, z + dz + 3.2, -PI / 2, t + .7); wave(bakers[2], x - 3.35, y0 + 1.35, z + dz - 4.6, -PI / 2, t + 1.3); } }); if (random() < dt * 34) fx.puff(a.set(x, y0 + 6.6, z - 3.9), 1, '#e4e8ee', 1.6, 1.2, 3, 3); }
        // ---- the bakery is taken away under a crane, past him and on to the train
        if (S.ride) { const t = S.ride.t += H.pos.x > 358 || S.ride.t ? dt : 0, x = 397 + t * 2.2 + t * t * .14, sw = sin(t * .8) * .03; if (x > 540) S.ride = null; else if (!S.open) { const Y = 18.5 + 5 * sm(392, 410, x) + 10 * sm(410, 460, x), z = 7 + 13 * sm(392, 415, x); for (const g of ['crane', 'bakery']) G0[g].add(M.compose(a.set(x, Y, z), q.setFromEuler(e.set(0, -PI / 2, sw, 'YXZ')), one)); wave(bakers[0], x - 3.35, Y, z + 1.6, -PI / 2, t); if (!X.scene) fx.fill(1, b.set(x - 6.5, Y + 3.4, z), '#ffd9a0', 15, .9); } } else if (!S.train) bakers[0].on = false;
        // ---- boxes he puts down, and his broom
        for (const o of G.stacks || []) { const k = o.gone ? max(.01, 1 - o.gone) : 1, w = o.crook && o.st === 'stand' ? sin(T * 5 + o.k * 2) * .02 : 0; G0.pile.add(M.compose(a.set(o.p.x, o.y + (o.gone ? o.gone * 5 : 0), o.p.z), q.setFromEuler(e.set(w, o.yaw, w, 'YXZ')), c.setScalar(k)), ...(o.crook ? [1.25, 1.05, .8] : [1, 1, 1])); }
        { const f = G.foes.find(f => f.t === 'stacker' && !f.dead), on = f?.st === 'broom'; S.sweep = damp(S.sweep, on ? 1 : 0, 10, dt); broom.on = !!f && S.sweep > .03; if (broom.on) { broom.mesh.position.set(f.pos.x, f.pos.y + (1 - S.sweep) * 3, f.pos.z); broom.mesh.rotation.set((1 - S.sweep) * -.5, f.yaw, 0, 'YXZ'); broom.mesh.scale.setScalar(max(.05, S.sweep)); if (on && f.sw > 0) { if (random() < dt * 60) { const r = rnd(3, 16.5); fx.puff(a.set(f.pos.x + sin(f.yaw) * r, f.pos.y + .1, f.pos.z + cos(f.yaw) * r), 1, '#c9c4ba', .5, 1.5, .7, .4); } if ((S.br = (S.br || 0) - dt) < 0) { S.br = .5; snd('whoosh', f.pos); } } } }
        // ---- the label on his back
        if (G.sticky > 0 && X.hob.show !== false) { const w = H.yaw; M.compose(a.set(H.pos.x - sin(w) * .36, H.pos.y + .78 + sin(T * 17) * .01, H.pos.z - cos(w) * .36), q.setFromEuler(e.set(.15, w + PI, .2, 'YXZ')), c.setScalar(1.25)); G0.tag.add(M); }
        // ---- Stowe tries on a lampshade, until he has been seen
        if (far(120, 60) && X.mode !== 'load') { const s = act.stowe; if (!s) X.stowe(120.5, YB + .51, -4, 0); const W = act.stowe, k = clamp01(1 - hypot(H.pos.x - 120.5, H.pos.z) / 9); if (act.st) act.st = null; W.B.on = true; const yaw = damp(S.sy ?? 1.9, k > 0 ? max(-.6, min(.6, atan2(H.pos.x - 120.5, H.pos.z + 4))) : 1.9, 3, dt); S.sy = yaw; W.B.root.compose(a.set(120.5, YB + .51, -4), q.setFromAxisAngle(UP, yaw), one); fx.fill(2, b.set(120.5, YB + 2.2, -2.6), '#ffe0c0', 4, .5); W.step(dt, X.ui, { tuck: .78, look: k > 0 ? 0 : sin(T * .8) * .5 }); W.B.at('head', b).add(c.set(0, .20, 0)); G0.shade.add(M.compose(b, q.setFromEuler(e.set(.08 + sin(T * 1.2) * .04, yaw, .1, 'YXZ')), c.setScalar(1.05))); } else if (act.stowe && X.mode === 'play') act.stowe.B.on = false;
        // ---- light that moves: his wrench in the dark, the lighthouse
        { const k = X.mode === 'load' ? 0 : sm(1.5, -.5, H.pos.x), q = X.scene; X.hob.torch.set(k * (q ? S.lift ?? 1 : 1), k * (q ? S.lamp ?? 1 : 1)); } if (far(424, 170)) for (const w of [T * .5, T * .5 + PI]) { a.set(424, RD + 29.9, -15); b.set(a.x + cos(w) * 60, a.y - 1.5, a.z + sin(w) * 60); fx.rib.strip([a.clone(), a.clone().lerp(b, .5), b.clone()], 3.2, '#ffdf9a', x => .22 * (1 - x) ** 1.3, C); }
        // the round door is seen from everywhere: daylight comes in all round it
        if (!S.open && C.x < 548) { const d = DOOR.x - C.x, k = .55 + .45 * sm(500, 200, d), r = DOOR.r - 1.0; S.ring ??= [...Array(49)].map((_, i) => v(550.4, DOOR.y + cos(i * PI / 24) * r, sin(i * PI / 24) * r)); fx.rib.strip(S.ring.filter(p => p.y > 4), max(.32, d * .0035), '#dcecff', .9 * k, C); fx.rib.strip(S.ring.filter(p => p.y > 4), max(2.2, d * .016), '#9cc4ff', .16 * k, C); }
        if (random() < dt * 8) { const w = rnd(0, 6.28), r = rnd(3, 18); fx.p({ x: C.x + cos(w) * r, y: C.y + rnd(-3, 5), z: C.z + sin(w) * r, vx: rnd(-.2, .2), vy: rnd(-.25, -.05), vz: rnd(-.2, .2), life: rnd(3, 5), s0: .035, s1: .025, c: [.7, .82, 1], k: 1.1, kind: 0 }); }
        // ---- who talks when he comes near
        if (X.mode === 'play') { const n = G.vendors[0]; if (n && !G.fight && hypot(H.pos.x - n.p.x, H.pos.z - n.p.z) < 5.5 && abs(H.pos.y - n.p.y) < 3) once('h_nan', .1); const B = town('baker'); if (B) B.g.line(X.ui.who === 'baker' ? 'me' : null, X.ui.who === 'baker' ? X.ui.sp : null); }
        for (const k in G0) G0[k].end();
      },
    };
  },
};
const clamp01 = x => max(0, min(1, x));
