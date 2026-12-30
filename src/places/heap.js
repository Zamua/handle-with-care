// The Heap: where everything ends up that nobody wants any more, and where raccoons live in it. A first stretch of the second story: street, yard, the climb over the crane hooks. Dennis 2 is on his back, who pushes and does not glide
import rules from './heap_rules.js'; import cast from './heap_cast.js'; import OWN from './heap_own.json'; import { looks } from './heap_sq.js'; import { arrive } from './heap_start.js'; import { TALK } from './heap_story.js'; import { Person } from './works_folk.js';
const { sin, cos, min, max, atan2, random, PI } = Math, FACE = 'heap_face.webp', BODY = { pip: 'racA', nettle: 'racB', moss: 'racA', cub: 'racC', old: 'racO' }, ID = { pip: 'racpip', nettle: 'racnettle', old: 'racold' };
const env = { az: 212, el: 36, amb: [2.2, 2.1, 2.5], sun: [1, .80, .56], sunI: 5.7, zen: [.20, .24, .50], hor: [1.0, .66, .62], haze: [.80, .62, .60], hazeSun: [1.0, .56, .30], gi: [4.2, 3.8, 3.9], gnd: [.30, .20, .18], fog: [.0016, .04, 0, .0010], air: .4, cloud: .38, exposure: .70, sat: 1.12, bloom: 1.2, rays: .25 };
export default {
  id: 'heap', name: 'The Heap', sub: 'Planet Sheen', first: 'heap', sea: [-140, -140, 140, 340], water: {}, dry: true, far: true, swap: { panel: 'tin' }, two: true, models: 'heap_models.bin', next: 'rust', floorY: -20, tough: 2, arena: 16, lead: 1, barge: [0, -900, 0], bossName: 'The Squeeze', boss: 'heap_boss', prey: 5.5, preyOpen: [-34, 372, 62] /* its fists are no walls: the lens looks through them */, names: {}, more: [], env, rules, cast, plan: [], clock: '7:00', clockEnd: '7:00',
  who: { valet: ['White robot', 0, 380, FACE, 4], racpip: ['Pip', 1, 500, FACE, 4], racnettle: ['Nettle', 2, 420, FACE, 4], racold: ['Old Moss', 3, 260, FACE, 4] },
  talk: TALK,
  end: { h: 'On Top of the Heap', go: 'To the Rust Sea', back: 'Back to the Heap' }, title: { hob: [0, .0, 0, .4], fill: [2, 3, 4], cam: (t, tall) => [[-4.6 + sin(t) * .5, 1.9, 4.6], [tall ? 0 : 1.2, tall ? 1.4 : 1.7, -1], tall ? 56 : 46] },
  guest: { money: 420, solder: 0, lvl: 5, open: [], at: {}, done: [], said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 4, ammo: 140 }, paint: { lvl: 3, ammo: 18 }, horn: { lvl: 3, ammo: 18 } }, cur: '', wrench: { lvl: 4 } },
  films: X => ({ arrive: arrive(X) }),
  make(X) {
    const { THREE, v, snd, rnd } = X, M4 = THREE.Matrix4, w = X.world(), own = new Map(), a = v(), b = v(), M = new M4(), N = new M4(); X.water().visible = false; let fin = 0, jet = 0, shown = '', note = '', noteT = 0, folk = null, of = null, press = 0, was = 0, puffT = 0, seen = 0; const knows = {};
    // short hints, each until he has done it once
    const hint = t => { if (t !== shown) X.ui.tip('', shown = t); }, say = (t, s) => { note = t; noteT = s; };
    for (const m of w.chunks) { const n = m.userData.own; if (!n) continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); }
    const move = (n, mat) => { for (const o of own.get(n) || []) { o.m.matrixAutoUpdate = false; o.m.matrix.multiplyMatrices(mat, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(mat); } }, set = (n, x, y, z, yaw = 0) => move(n, M.makeRotationY(yaw).setPosition(x, y, z).multiply(N.makeTranslation(0, -OWN.own[n], 0)));
    const flame = (n, k) => { const H = X.G.hero, D = H.dodge?.jet ? H.dodge : null, s = D ? sin(D.d) : 0, c = D ? cos(D.d) : 0; /* along the ground it burns out behind him */ X.hob.jet(a); for (let i = 0; i < n; i++) { const r = random(); X.fx.p({ x: a.x + rnd(-.06, .06), y: a.y + rnd(-.06, .06), z: a.z + rnd(-.06, .06), vx: H.vel.x * .2 + (rnd(-1.1, 1.1) - s * rnd(6, 14)) * k, vy: H.vel.y * .2 - (D ? rnd(-.6, 1.4) : rnd(5, 13)) * k, vz: H.vel.z * .2 + (rnd(-1.1, 1.1) - c * rnd(6, 14)) * k, drag: 2, life: rnd(.12, .3), s0: .30 * k, s1: .04, c: r < .3 ? [.8, 1, 1] : [.15, .7 + r * .2, 1], k: 4, kind: 0 }); } X.fx.lamp(b.copy(a), '#4fdcff', 8 * k, 1.4 * k, .08); };
    const clear = () => { folk?.forEach(p => p.dispose()); folk = null; };
    const sq = looks(X, move); X.models.squeeze ??= X.models.buzzer; /* a body nobody sees: heap_sq.js draws it */
    // how high the Squeeze's block stands: down in no time, a rest, and slowly up again
    const block = t => { const u = t % 9 / 9; return u < .06 ? 1 - (u / .06) ** 2 : u < .22 ? 0 : u < .85 ? (1 - cos((u - .22) / .63 * PI)) / 2 : 1; };
    return {
      reset() { fin = jet = 0; sq.reset(); }, fell: () => sq.fell(), leave() { sq.reset(); clear(); X.water().visible = true; },
      who: Object.fromEntries(Object.entries(ID).map(([k, id]) => [id, o => { const p = folk?.find(p => p.k === k); return p ? p.head(o) : o; }])),
      on: { ...sq.on, boss() { },
        'h:jump'(d) { if (d.kind === 'jump') return; if (d.n > 2) knows.push = 1; jet = d.kind === 'long' ? .4 : .5; flame(d.n > 2 ? 30 : 20, d.n > 2 ? 1.15 : 1); if (d.n > 2) X.fx.star(a, .8, '#8fe9ff', .16); snd('whoosh', X.G.hero.pos, 1.2); X.cam.hit(d.n ? .2 : .3); }, 'h:dodge'(d) { if (!d.jet) return; flame(30, 1.2); snd('whoosh', X.G.hero.pos, .8); X.cam.hit(.22); }, 'h:land'() { jet = 0; },
        // thrown up by a bed, off a padded wall, into a basket
        bedjump({ q }) { a.copy(q.p); snd('high', a, 1.1); snd('land', a, .8); X.fx.ringUp(a, 2.6, '#fff0d0', .16); X.fx.puff(a, 6, '#f3ead6', .5, 2.4, .5); X.cam.hit(.22); }, 'h:wallkick'() { const H = X.G.hero; knows.wall = 1; b.set(-sin(H.yaw), 0, -cos(H.yaw)).multiplyScalar(.4).add(H.pos).y += .5; snd('high', b, .9); X.fx.ringUp(b, 1.1, '#fff0d0', .12); X.fx.puff(b, 4, '#f3ead6', .3, 1.4, .4); X.cam.hit(.14); }, basket({ q }) { snd('clack', q.p, .8); snd('land', q.p, .5); },
        // washers out of his pocket, and off they go
        pinched({ f, n }) { snd('coin'); snd('leap', f.pos); a.copy(X.G.hero.pos).y += .8; X.fx.scrap(a, min(9, n), ['#f2c14a', '#d99a2a'], false, 4, .5); X.fx.star(a, .7, '#ffd66a', .2); X.ui.sub(`-${n}`); X.G.later.push([1.1, () => X.ui.sub()]); },
        finished() { fin = 1; },
      },
      tick(dt, G) {
        const S = G.heap, H = G.hero; if (!S) return; if (fin && (fin += dt) > 1.6 && !X.talking) { /* not into their last words */ fin = 0; X.audio.sting('found'); X.ending(); return; } if (noteT > 0) noteT -= dt;
        if (of !== S) { clear(); of = S; folk = S.folk.map(q => { const p = new Person(X, BODY[q.who], ID[q.who] || q.who, [q.p.x, q.p.y, q.p.z], q.yaw); p.k = q.who; return p; }); }
        for (const p of folk) { const d = p.h.pos.distanceTo(H.pos); p.step(dt, d < 70); }
        if (G.arms.spin && !knows.spin && !G.said.has('t:spin')) { G.said.add('t:spin'); knows.spin = 1; say('Hold to pull them in, let go to throw', 7); }
        if (G.zones.top?.fin && !G.said.has('p_beds') && !G.fight) { G.said.add('p_beds'); X.say('p_beds'); } if (G.zones.yard?.fin && !G.said.has('p_won') && !G.fight) { G.said.add('p_won'); X.say('p_won'); }
        sq.tick(dt, G); const big = G.foes.find(f => f.t === 'squeeze'); if (big && big.phase > 0) knows.eye = 1; const hang = H.hook && !knows.hung && G.said.has('p_push'); if (hang && H.hook.shot) knows.shoved = 1; else if (!H.hook && knows.shoved) knows.hung = 1; hint(noteT > 0 ? note : big?.st === 'hot' && !knows.eye ? H.hook ? H.hook.shot ? '' : 'Jump at the eye' : 'Swing on the hook' : hang && !H.hook.shot ? 'Jump to push' : !knows.wall && G.said.has('p_walls') && !G.said.has('p_baskets') ? 'Jump from wall to wall' : !knows.push && !(H.st === 'air' && H.jumps > 1) /* it would lie over him */ && !G.near && !G.fight && (seen += dt) < 12 ? 'Jump up to three times' : '');
        { const D = H.dodge; if (D?.jet && D.t < .26) { flame(max(1, dt * 220 | 0), 1); if (random() < dt * 40) X.fx.puff(b.copy(H.pos).setY(H.pos.y + .1), 1, '#cfc4b0', .35, 1.6, .5); } } if (jet > 0) { jet -= dt; if (H.st === 'air' && H.vel.y > 1) flame(max(1, dt * 150 | 0), .9 * min(1, jet * 4)); }
        // the trolleys run with their hooks, the arm turns with the one that goes round
        for (const h of G.hooks) if (OWN.own[h.id] !== undefined) { const c = h.ride?.c || h.v && null, yaw = c ? atan2(h.p.x - c[0], h.p.z - c[1]) : 0; set(h.id, h.p.x, h.p.y, h.p.z, yaw); if (c) set('jib', c[0], h.p.y + OWN.Hh + 1, c[1], yaw); }
        // the hoisted bed, the baskets on their ropes, the big wheel and its seats
        for (const q of S.pads) if (q.m) set(q.id, q.m.pos.x, q.m.pos.y, q.m.pos.z);
        S.sinks.forEach((q, i) => { const p = q.m.pos, y = p.y + 4.5; set(q.id, p.x, p.y, p.z); move('r' + i, M.makeScale(1, max(.1, 74.9 - y), 1).setPosition(p.x, y, p.z).multiply(N.makeTranslation(0, -OWN.own['r' + i], 0))); });
        for (const W of S.wheels) { move('wheel', M.makeRotationZ(-G.time * 2 * PI / W.T).setPosition(W.p.x, W.p.y, W.p.z).multiply(N.makeTranslation(0, -OWN.own.wheel, 0))); W.L.forEach((m, k) => set('c' + k, m.pos.x, m.pos.y, m.pos.z)); }
        const [px, py, pz, pw] = OWN.press, k = block(press += dt); set('press', px, py + 31.5 + 46 * k, pz, pw * PI / 180); if (!k && was) { const d = a.set(px, 0, pz).sub(H.pos).setY(0), l = d.length(); snd('slam', b.copy(H.pos).addScaledVector(d, min(1, 26 / l)), .7); X.cam.hit(max(.04, .5 - l / 700)); } was = k;
        // fires in oil drums, with a little smoke
        for (const p of S.fires) { if (p.distanceTo(H.pos) > 60) continue; for (let i = 0; i < 2; i++) if (random() < dt * 34) X.fx.p({ x: p.x + rnd(-.16, .16), y: p.y - .1, z: p.z + rnd(-.16, .16), vx: rnd(-.12, .12), vy: rnd(1, 2.1), vz: rnd(-.12, .12), life: rnd(.3, .65), s0: .34, s1: .05, c: [1, rnd(.38, .62), .12], k: 3, kind: 0 }); if (random() < dt * 3) X.fx.p({ x: p.x, y: p.y, z: p.z, vx: rnd(-.5, .5), vy: rnd(2, 3.4), vz: rnd(-.5, .5), life: rnd(.7, 1.4), s0: .035, s1: .02, c: [1, .7, .3], k: 7, kind: 1 }); X.fx.lamp(b.copy(p).setY(p.y + .4), '#ff9a3a', 6, .9 + .25 * sin(G.time * 13 + p.x), .06); }
        if ((puffT -= dt) < 0) { puffT = .5; for (const p of S.fires) if (p.distanceTo(H.pos) < 50) X.fx.puff(b.copy(p).setY(p.y + 1), 1, '#6a5a58', .3, .3, 1.6, 1.3); }
      },
    };
  },
};
