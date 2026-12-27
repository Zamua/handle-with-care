// Fairweather: a market town on balloons, pink and gold, and the lamps come on while he climbs
import { WHO, NAMES, TALK } from './cloud_story.js'; import films from './cloud_film.js'; import cast from './cloud_cast.js'; import rules, { STAGE } from './cloud_rules.js'; import { CloudSea, Lean, Winds, Things, Buyers, Person, Snail } from './cloud_look.js';
// small ships let containers down onto the deck and behind the stage, and the last ones come when he thinks he is through
const foe = (zone, wave, t, x, y, z, a = 0) => ({ k: 'foe', zone, wave, t, p: [x, y, z], a });
const more = [
  { k: 'box', zone: 'deck', wave: 2, p: [72, 38, 2], a: 140, foes: ['mover', 'packer', 'packer', 'packer'] }, { k: 'box', zone: 'deck', wave: 3, p: [84, 38, -13], a: -40, foes: ['mover', 'mover', 'packer', 'packer'] },
  ...[[70, -12, 'mover'], [86, 0, 'mover'], [78, 5, 'packer'], [71, -1, 'packer'], [84, -4, 'floater'], [74, -15, 'floater'], [78, -6, 'lifter'], [88, -8, 'drone']].map(([x, z, t]) => foe('deck', 3, t, x, 38, z)),
  { k: 'box', zone: 'back', wave: 1, p: [0, 40, -158], a: 0, foes: ['mover', 'packer', 'packer'] }, { k: 'box', zone: 'back', wave: 3, p: [-10, 40, -152], a: 90, foes: ['mover', 'mover', 'packer', 'packer'] },
  ...[[10, -147, 'mover'], [12, -153, 'mover'], [4, -150, 'floater'], [-3, -146, 'floater'], [0, -158, 'lifter'], [8, -158, 'packer'], [6, -146, 'drone']].map(([x, z, t]) => foe('back', 3, t, x, 40, z)),
];
// people of the market. They have come to buy, and nobody has told them anything
const folk = (who, x, z, a, act = 'chat', y = 22, o = {}) => ({ k: 'folk', who, act, p: [x, y, z], a, ...o });
more.push(folk('baker', -5.4, 22.6, 60), folk('elder', -4.2, 23.6, -120), folk('clerk', 5.6, 22.4, -70), folk('singer', 4.3, 21.6, 110), folk('sailor', -4.6, 12.4, 100, 'stroll', 22, { to: [[-3.4, 22, 19], [3.8, 22, 19], [4.2, 22, 10]] }), folk('keeper', 5.2, 12.6, -90), folk('fisher', 4, 11.6, 60), folk('child', -2.6, 28, 160, 'stroll', 22, { to: [[2.6, 22, 21], [-3, 22, 10]] }), folk('baker', -15, 9.6, 90, 'sweep'), folk('elder', 6, 64, -140, 'lean', 20));
const { sin, cos, min, max, abs, PI, random, hypot, atan2 } = Math, B = 40, FACE = 0;
const mix = (a, b, k) => { const o = {}; for (const n in a) o[n] = Array.isArray(a[n]) ? a[n].map((x, i) => x + (b[n][i] - x) * k) : a[n] + (b[n] - a[n]) * k; return o; };
// the sun stays where it was baked, only its colour and the sky change while he climbs
const gold = { az: 238, el: 17, sun: [1, .70, .40], sunI: 8.0, zen: [.07, .24, .56], hor: [.86, .74, .74], haze: [.74, .60, .62], hazeSun: [1.5, .84, .42], gi: [2.4, 2.4, 2.9], gnd: [.50, .34, .36], fog: [.0011, .03, 0, .0004], air: .8, cloud: .40, stars: 0, exposure: .82, sat: 1.18, bloom: 1.2, rays: .22 };
const pink = { ...gold, sun: [1, .56, .36], sunI: 7.0, zen: [.10, .15, .46], hor: [1.0, .50, .52], haze: [.66, .38, .50], hazeSun: [1.6, .64, .36], gi: [2.2, 1.9, 2.7], gnd: [.42, .23, .33], cloud: .44, stars: .1, exposure: .90 };
const dusk = { ...gold, sun: [1, .46, .32], sunI: 4.6, zen: [.03, .045, .20], hor: [.70, .27, .42], haze: [.32, .17, .34], hazeSun: [1.3, .42, .30], gi: [2.0, 1.7, 2.8], gnd: [.26, .13, .26], cloud: .38, stars: .8, exposure: 1.10, sat: 1.04, bloom: 1.35 };
const sky = k => k < .5 ? mix(gold, pink, k * 2) : mix(pink, dusk, k * 2 - 1), TOP = [[1.45, 1.02, .78], [1.05, .62, .64], [.50, .30, .46]], LOW = [[.42, .34, .56], [.33, .20, .45], [.10, .08, .24]];
export default {
  more, id: 'cloud', next: null, name: 'Fairweather', sub: 'Upper Muchelm', first: 'pier', sea: [-60, -200, 150, 90], water: { shallow: [.5, .4, .4], deep: [.4, .3, .4], calm: .3 }, models: 'cloud_models.bin', also: 'wood_models.bin', swap: {},
  env: gold, tough: 2.7, arena: 16.1, floorY: 3, plan: [['gavel', 'lots', 'gavel'], ['swing', 'gavel', 'house', 'gavel'], ['house', 'gavel', 'swing', 'lots', 'gavel']], boss: 'cloud_boss', bossName: 'The Auctioneer', barge: [60, 150, -260], who: WHO, names: NAMES, talk: TALK, films, cast, rules, doors: [[-7.6, 22, 26.4], [9.6, 22, 17], [-9.6, 22, 17]],
  end: { sky: true, h: 'Everybody is going home', back: 'Back to Fairweather' },
  title: { hob: [-1.4, 20.05, 60.4, 2.6], fill: [-.4, 22.2, 57.8], cam: (t, tall) => [[1.8 + sin(t) * 1.0, 21.4, 56.8 + cos(t * .8) * .5], [tall ? -2.2 : -4.4 + sin(t * .7) * .4, tall ? 20.9 : 21.7, 63], tall ? 52 : 42] },
  // what a visitor from a link has with him, as if he had come here the long way
  gifts: { stage: 'piano' },
  guest: { money: 5200, solder: 9, lvl: 8, cur: 'tacker', open: ['quay', 'wood', 'cloud'], at: { quay: { check: 'light', done: ['end'], said: [], gone: [] } }, said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 4, ammo: 110 }, paint: { lvl: 3, ammo: 18 }, horn: { lvl: 3, ammo: 14 }, toast: { lvl: 2, ammo: 6 }, phone: { lvl: 2, ammo: 4 }, cables: { lvl: 3, ammo: 100 }, flat: { lvl: 2, ammo: 48 } } },
  planets: [{ at: [.62, .40, -.62], r: .17, a: [.80, .56, .62], b: [.98, .80, .70], ax: [.2, 1, .4], haze: .55 }, { at: [-.52, .46, -.72], r: .05, a: [.62, .70, .84], b: [.90, .92, .96], ax: [.35, 1, .25], ring: 1.1, haze: .45 }],
  make(X) {
    const { R, act, snd, say, v, rnd, sm, damp, wrap } = X, a = v(), sea = new CloudSea(R), lean = new Lean(X), winds = new Winds(X), things = new Things(X), buyers = new Buyers(X, 36), plum = new Person(X, 'singer', 'plum', v(0, 0, 0), 0, [.62, .16, .42, .30]), finch = new Person(X, 'elder', 'finch', v(0, 0, 0), 0), post = new Snail(X), S = { k: -1, falls: new Map(), post: false }; X.water().visible = false;
    const air = (dt, G) => { const p = G.hero.pos; let to = p.z < -96 ? p.y < 30 ? .74 + .12 * sm(-120, -171, p.z) : 1 : p.x > 58 && p.y > 20 ? .16 + .50 * sm(38, 77, p.y) : .16 * sm(40, -10, p.z); if (S.set !== undefined) to = S.set; if (S.k >= 0 && abs(to - S.k) < .001) return; S.k = S.k < 0 || S.snap ? to : S.k + max(-dt * .09, min(dt * .09, to - S.k)); S.snap = false; R.env(sky(S.k)); const i = S.k < .5 ? 0 : 1, u = S.k * 2 - i; for (const [n, L] of [['uTop', TOP], ['uLow', LOW]]) sea.u[n].value.set(...L[i].map((x, j) => x + (L[i + 1][j] - x) * u)); };
    const boss = () => { const G = X.G, z = G.zones.stage; G.fight = z; G.clearBoss?.(); const f = G.spawnAt('auction', STAGE[0], B, STAGE[1], z, PI); f.st = 'enter'; f.drop = false; X.foes.get(f).in = 1; z.left = 1; z.wave = 0; z.waves = [[]]; G.hero.put(0, B + .05, -132.4, FACE); X.music('boss'); act.boss = f; up(); };
    const up = () => { const d = X.G.doors.curtain; if (d) { X.G.open('curtain'); d.k = 1; } };
    const npc = (P, id, G) => { const e = (G.other || []).find(e => e.k === 'npc' && e.id === id); if (e && !P.home && !S.at?.[id]) { P.home = v(...e.p); P.put(...e.p, e.a * PI / 180); } return P.home; };
    const clear = () => { things.fly = things.home = null; S.wreck = false; S.at = null; S.roof = undefined; S.set = undefined; S.snap = true; S.k = -1; S.scene = null; S.post = false; plum.home = finch.home = null; X.stage.home(); X.stage.barge.open = 0; buyers.joy = 0; };
    return {
      S, sea, buyers, things, plum, finch, post, lean,
      who: { plum: o => plum.head(o).add(a.set(0, .05, 0)), finch: o => finch.head(o).add(a.set(0, .05, 0)), ambrose: o => post.head(o) },
      leave() { for (const x of [sea, winds, things, buyers, plum, finch, post]) x.dispose(); S.broke?.dispose(); things.box2?.dispose(); X.water().visible = true; }, reset() { clear(); },
      go: {
        fly(p) { things.fly = p; X.hob.on = true; }, wreck(on) { S.wreck = on; },
        home() { const q = [[-13, 26, -92], [9, 20, -84], [24, 30, -98], [-27, 34, -108], [16, 40, -74], [-6, 46, -70], [34, 22, -80], [-36, 24, -86]]; things.home = { t: 0, L: q.map(([x, y, z], i) => ({ x, y, z, v: 1.5 + i % 3 * .35, a: i * 1.3, s: i * 2, k: .75 + i % 3 * .12, c: [[1, 1, 1], [.75, 1.15, 1.25], [1.1, 1.1, .7], [.85, 1.25, .95]][i % 4] })) }; }, homeAt(x, y, z) { for (const h of things.home?.L || []) { h.x += x; h.y += y; h.z += z; } }, gone() { things.home = null; },
        boss, up, set(k) { S.set = k; S.snap = k !== undefined; } },
      over: {
        arrive() { things.fly = null; X.hob.on = true; S.scene = null; S.set = undefined; X.G.quiet = false; X.G.hero.put(0, 20.1, 63, PI); X.begin?.(); },
        boss() { if (!act.boss) boss(); act.boss.to('roar'); act.boss.phase = 0; S.scene = null; X.G.hero.put(0, B + .05, -132.4, FACE); X.cam.snap(X.G.hero, FACE); X.play_('boss'); }, ending() { clear(); X.ending(); },
      },
      on: {
        creak({ q }) { snd('squeak', a.copy(X.G.zones.deck.p), .8); X.cam.shake = max(X.cam.shake, .25); }, tip({ q }) { const p = X.G.zones.deck.p; snd('beam', p, .6); snd('slam', p, .5); X.cam.hit(.5); }, level() { snd('squeak', X.G.zones.deck.p, .5); },
        scenery() { snd('squeak', X.G.zones.back.p, .5); }, flatland({ q }) { snd('slam', q.p, .6); X.fx.puff(q.p, 12, '#e8cfa8', 1.6, 4, .8); X.cam.hit(max(0, .35 - q.p.distanceTo(X.G.hero.pos) / 40)); },
        pop({ p }) { snd('pop', p); X.fx.scrap(p, 14, ['#e8584a', '#f6e3bd'], false, 6); X.fx.ringUp(p, 1.6, '#fff0d0', .16); }, housed({ p }) { snd('wood', p || X.G.hero.pos, .6); if (p) X.fx.sparks(p, 4, '#ffe0a0', 3); },
        call({ f, w }) { snd(w === 'gone' ? 'horn' : 'tick', f.pos, w === 'gone' ? .6 : 1); const g = X.foes.get(f); g?.boss?.call(w === 'gone'); X.fx.note?.(f, w); if (w === 'gone') { buyers.cheer(.6); snd('metal', a.set(0, 62, -140), .8); } },
        pound({ p }) { S.stuck = p.clone(); }, 'h:hurt'() { if (X.G.fight?.boss) buyers.cheer(1); }, hot() { buyers.cheer(.8); }, roar() { buyers.cheer(1); },
      },
      scene(dt, sc) { S.scene = sc.id; },
      tick(dt, G) {
        const T = X.T, fx = X.fx, C = R.cam.position, H = G.hero, K = G.sky; if (!K) return; air(dt, G); const L = lean.step(G, K); sea.u.uTurn.value.copy(L || ID(X)); lean.camera();
        things.lift = S.roof; const turn = lean.on ? lean.T : null; winds.step(dt, G, K, turn); things.step(dt, G, K, turn);
        // robots without a balloon
        const M = things.box2 ??= new X.Body(R, 'floater'); M.on = false; if (K.falls[0]) { const f = K.falls[0]; M.on = true; M.b.balloon.s.setScalar(.001); M.root.makeRotationFromEuler(new X.THREE.Euler(f.t * 5, f.yaw, f.t * 3)).setPosition(f.p); M.flush(); if (random() < dt * 40) fx.puff(f.p, 1, '#e8dcd0', .4, .4, .6); }
        const g = act.boss && X.foes.get(act.boss); if (g?.boss?.house > .02) things.hold = g.boss.held; X.stage.van.on = false;
        // what is left of him: he sits where he stopped, his hammer in two
        const w = S.broke ??= new X.Body(R, 'auction'); w.on = !!S.wreck; if (w.on) { const b = w.b, u = X.ui.who === 'auction' && X.ui.sp ? .5 + .5 * sin(T * 15) : 0; w.root.makeRotationY(PI).setPosition(0, B - .62, -119); X.eu(b.base.q, -.10, 0, .12); X.eu(b.body.q, .30 + sin(T * 1.4) * .02, 0, -.05); X.eu(b.chest.q, .24, .1, 0); X.eu(b.cab.q, -.12 - u * .1, sin(T * .8) * .12, .10 + sin(T * 1.1) * .03); b.horn.s.set(1 + u * .15, 1 + u * .15, 1 + u * .25); b.hat.o.set(.1, 0, 0); X.eu(b.hat.q, -.1, 0, -.35); for (const [n, k] of [['L', 1], ['R', -1]]) { X.eu(b['arm' + n].q, -.25, 0, k * .10); X.eu(b['fore' + n].q, -.35, 0, 0); X.eu(b['brow' + n].q, 0, 0, k * .3); } b.gavel.s.setScalar(.001); w.flush(); if (random() < dt * 4) fx.puff(a.set(rnd(-.6, .6), B + 4.4, -119), 1, '#8a8088', .4, .5, 1.2, 1.4); }
        // people
        const pm = npc(plum, 'plum', G), fi = npc(finch, 'finch', G), sc = X.mode === 'scene', at = S.at || {}; plum.step(dt, at.plum ? true : !sc && !!pm && C.distanceTo(pm) < 60 && !G.fight, at.plum); if (fi && !sc) { const l = G.lifts.find(l => l.look === 'finch'); finch.h.pos.y = l && hypot(l.m.pos.x - fi.x, l.m.pos.z - fi.z) < 5 ? l.m.pos.y : fi.y; } if (S.roof !== undefined) finch.h.pos.y = B + S.roof; finch.step(dt, at.finch ? true : !sc && !!fi && C.distanceTo(finch.h.pos) < 60, at.finch); post.step(dt, !!S.post);
        buyers.step(dt, G, C.z < -100 && C.y > 34 && !!(G.doors.curtain?.k > .02 || G.done.has('d:curtain') || G.fight?.boss || sc));
        // petals and paper that the wind has taken from the market
        if (random() < dt * 6) { const w = rnd(0, 6.28), r = rnd(4, 22); fx.p({ x: C.x + cos(w) * r, y: C.y + rnd(-3, 5), z: C.z + sin(w) * r, vx: rnd(.8, 1.8), vy: rnd(-.4, .4), vz: rnd(-.4, .4), life: 5, s0: .07, s1: .07, spin: rnd(-4, 4), c: [[1, .72, .76], [1, .9, .7], [1, .55, .5]][random() * 3 | 0], kind: 5 }, false); }
      },
    };
  },
};
const ID = X => ID.m ??= new X.THREE.Matrix4();
