// The Twice Works: a white tower in a pit, where everything new on Sheen comes from. Moles live in the walls of the pit. Every rope here runs over a wheel: Hob hangs on one end, and something else goes up. Quality Control stands on the roof. What happens after its fall is one moving picture (twice_end.js)
import rules from './twice_rules.js'; import cast from './twice_cast.js'; import OWN from './twice_own.json'; import { looks } from './control_show.js'; import { pieces } from './twice_draw.js'; import { ending } from './twice_end.js'; import { boss, RY } from './control.js'; import { Person } from './works_folk.js'; import { TALK } from './twice_story.js';
const { sin, cos, min, max, atan2, random, PI, hypot } = Math, FACE = 'twice_face.webp', BODY = { dig: 'molA', mum: 'molB', kid: 'molC', grand: 'molO' }, ID = { dig: 'moldig', mum: 'molmum', kid: 'molkid', grand: 'molold' }, BANDS = [-38, -20, -2, 16, 34, 52, 70], ROWS = [-29, -11, 7, 25, 43, 61, 77];
const env = { az: 60, el: 52, amb: [2.3, 2.1, 2.5], sun: [1, .84, .64], sunI: 4.8, zen: [.24, .30, .56], hor: [1.0, .72, .62], haze: [.84, .66, .62], hazeSun: [1.0, .62, .36], gi: [4.0, 3.7, 3.8], gnd: [.34, .22, .18], fog: [.0016, .03, -46, .0010], air: .4, cloud: .4, exposure: .70, sat: 1.12, bloom: 1.0, rays: .25 };
export default {
  id: 'twice', name: 'The Twice Works', sub: 'Planet Sheen', first: 'twice', sea: [-240, -240, 240, 240], water: {}, dry: true, far: true, swap: { panel: 'tin' }, two: true, models: 'twice_models.bin', lend: ['heap_models.bin'], next: '', floorY: -24, tough: 2.4, arena: 16, barge: [0, -900, 0], bossName: 'Quality Control', boss: 'twice_boss', prey: 5.5, preyOpen: [0, 0, 40], names: {}, more: [], env, rules, cast, plan: [], clock: '7:00', clockEnd: '7:00',
  who: { moldig: ['Digby', 0, 330, FACE, 5], molmum: ['Mabel', 1, 420, FACE, 5], molkid: ['Poppy', 2, 620, FACE, 5], control: ['Quality Control', 4, 160, FACE, 5] },
  talk: TALK,
  end: { h: 'All the Way Up', back: 'Back to the Twice Works' }, title: { hob: [0, .0, 0, .4], fill: [2, 3, 4], cam: (t, tall) => [[-4.6 + sin(t) * .5, 1.9, 4.6], [tall ? 0 : 1.2, tall ? 1.4 : 1.7, -1], tall ? 56 : 46] },
  guest: { money: 900, solder: 0, lvl: 7, open: [], at: {}, done: [], said: ['t:boom', 't:hot', 't:solder'], arms: { spin: { lvl: 2, ammo: 40 }, tacker: { lvl: 4, ammo: 140 } }, cur: 'spin', wrench: { lvl: 4 } },
  make(X) {
    const { THREE, v, snd, rnd, fx } = X, M4 = THREE.Matrix4, D = pieces(X), A = new M4(), q = new THREE.Quaternion(), up = v(0, 1, 0), one = v(1, 1, 1), eu = new THREE.Euler(), a = v(), b = v(), c = v(), W = OWN.wheels, turn = {}, fold = {}; X.water().visible = false; let jet = 0, shown = '', note = '', noteT = 0, folk = null, of = null, puffT = 0, seen = 0; const knows = {};
    let hush = 0; const hint = t => { if (hush > 0) t = ''; if (t !== shown) X.ui.tip('', shown = t); }, say = (t, s) => { note = t; noteT = s; };
    const put = (n, x, y, z, yaw = 0, s = one) => D.put(n, A.compose(a.set(x, y, z), q.setFromAxisAngle(up, yaw), s)), rod = (x, y, z, X2, Y2, Z2, w = 1) => { b.set(X2 - x, Y2 - y, Z2 - z); const l = b.length(); if (l < .02) return; D.put('rope', A.compose(a.set(x, y, z), q.setFromUnitVectors(up, b.divideScalar(l)), c.set(w, l, w))); };
    const wheel = (id, k) => { const w = W[id]; if (!w) return; turn[id] = k; D.put('wheel', A.compose(a.set(w[0], w[1], w[2]), q.setFromEuler(eu.set(0, w[3] * PI / 180, k, 'YXZ')), c.setScalar(w[4] / 1.1))); };
    // from what hangs here (x, y, z) up to its wheel; and from wheel to wheel
    const hang = (id, p, y) => { const w = W[id]; if (w) rod(p.x, y, p.z, p.x, w[1], p.z); }, over = (i, j) => { const p = W[i], r = W[j]; if (p && r) rod(p[0], p[1] + p[4], p[2], r[0], r[1] + r[4], r[2]); };
    const flame = (n, k) => { const H = X.G.hero; X.hob.jet(a); for (let i = 0; i < n; i++) { const r = random(); fx.p({ x: a.x + rnd(-.06, .06), y: a.y + rnd(-.06, .06), z: a.z + rnd(-.06, .06), vx: H.vel.x * .2 + rnd(-1.1, 1.1) * k, vy: H.vel.y * .2 - rnd(5, 13) * k, vz: H.vel.z * .2 + rnd(-1.1, 1.1) * k, drag: 2, life: rnd(.12, .3), s0: .30 * k, s1: .04, c: r < .3 ? [.8, 1, 1] : [.15, .7 + r * .2, 1], k: 4, kind: 0 }); } fx.lamp(b.copy(a), '#4fdcff', 8 * k, 1.4 * k, .08); };
    const clear = () => { folk?.forEach(p => p.dispose()); folk = null; }, end = ending(X), show = looks(X, D, end); X.models.control ??= X.models.buzzer; /* a body nobody sees: control_show.js draws it */
    return {
      skip: () => end.skip(), reset() { jet = 0; show.reset(); end.reset(); }, fell: () => show.fell(), leave() { show.reset(); end.leave(); clear(); D.dispose(); X.water().visible = true; },
      who: Object.fromEntries(Object.entries(ID).map(([k, id]) => [id, o => { const H = X.G.hero.pos, p = folk?.filter(p => p.k === k).sort((s, t) => s.h.pos.distanceTo(H) - t.h.pos.distanceTo(H))[0]; return p ? p.head(o) : o; }])),
      on: { ...show.on, boss() { },
        'h:jump'(d) { if (d.kind === 'jump') return; if (d.kind === 'high' || d.kind === 'long' || d.kind === 'double') knows.push = 1; jet = d.kind === 'long' ? .4 : .55; flame(26, 1.25); snd('whoosh', X.G.hero.pos, 1.2); X.cam.hit(.32); }, 'h:land'() { jet = 0; },
        pulled({ q }) { snd('clack', X.G.hero.pos, 1); snd('hoist', X.G.hero.pos, .8); if (q.gate) say('', 0); }, hauled({ q }) { knows.rope = 1; const p = q.m?.pos || q.h.p; snd('clang', p, .7); X.cam.hit(.08); }, cork({ q }) { snd('strain', q.p, .8); snd('high', q.p, 1.1); fx.puff(q.p, 5, '#f3ead6', .4, 2, .5); X.cam.hit(.2); }, corkpop({ q }) { snd('leap', q.h.p, 1); snd('whoosh', q.h.p, 1.3); fx.ringUp(q.h.p, 2.4, '#fff0d0', .16); X.cam.hit(.3); X.buzz?.(18); },
        stamped({ q, under }) { const d = q.p.distanceTo(X.G.hero.pos); if (d > 40) return; snd('slam', q.p, .8); fx.skirt(q.p, 2, '#e8e2dc', .3, 8); X.cam.hit(under ? .7 : max(.03, .24 - d / 90)); },
        coating({ f }) { snd('steam', f.pos, .5); }, coated({ to }) { snd('tink', to.pos, 1); fx.star(to.mid, .9, '#ffffff', .2); fx.puff(to.mid, 7, '#ffffff', .5, 1.6, .5); },
        finished() { X.audio.sting('found'); X.ending(); },
      },
      tick(dt, G) {
        const S = G.twice, H = G.hero, t = G.time; if (!S) return; hush = X.ui.who ? .7 : hush - dt; if (noteT > 0 && hush <= 0) noteT -= dt; /* a hint waits until nobody talks, the words lie over it */ D.begin();
        if (of !== S) { clear(); of = S; folk = S.folk.map(q => { const p = new Person(X, BODY[q.who], ID[q.who], [q.p.x, q.p.y, q.p.z], q.yaw); p.k = q.who; return p; }); }
        for (const p of folk) p.step(dt, p.h.pos.distanceTo(H.pos) < 70);
        if (G.arms.two && !knows.two && !G.said.has('t:two')) { G.said.add('t:two'); knows.two = 1; say('Label two, hit one', 7); }
        // ropes and what hangs on them
        for (const o of S.ropes) { const h = o.h.p, m = o.m.pos, k = (h.y - o.p.y) / W[o.id][4]; put('hook', h.x, h.y, h.z, o.m.yaw); hang(o.id, h, h.y + 2.2); wheel(o.id, k); wheel(o.id + '2', k); over(o.id, o.id + '2'); put(o.id + 'm', m.x, m.y, m.z, o.m.yaw); hang(o.id + '2', m, m.y + (o.gate ? 2 : 6.4)); }
        for (const o of S.pairs) { const k = (o.a.p.y - o.p.y) / 1.1; for (const [e, h] of [['a', o.a], ['b', o.b]]) { const i = o.id + e; put('hook', h.p.x, h.p.y, h.p.z, (W[i]?.[3] || 0) * PI / 180); hang(i, h.p, h.p.y + 2.2); wheel(i, k); } over(o.id + 'a', o.id + 'b'); }
        for (const o of S.corks) { const h = o.h.p, w = W[o.id], g = w[3] * PI / 180, x = h.x + cos(g) * 2.2, z = h.z - sin(g) * 2.2, y = max(w[1] - 3 - o.y, o.p.y - 7); put('hook', h.x, h.y, h.z, g); hang(o.id, h, h.y + 2.2); wheel(o.id, o.y / w[4]); rod(x, y + .85, z, x, w[1], z); put('w' + o.id, x, y, z); }
        for (const r of S.rings) r.L.forEach((h, k) => { const f = fold[k] = (fold[k] ?? 0) + ((h.low ? 1 : 0) - (fold[k] ?? 0)) * min(1, dt * 4), w = atan2(h.p.x, h.p.z), P = new M4().makeTranslation(h.p.x, h.p.y + 8.6, h.p.z).multiply(new M4().makeRotationY(w)).multiply(new M4().makeRotationX(-1.35 * f)).multiply(new M4().makeTranslation(0, -8.6, 0)); D.put('chair', P); D.put('hookB', P); });
        for (const o of S.belts) { const s = o.s % 1, m = o.m.pos; put(o.id, m.x + sin(o.run) * s, m.y, m.z + cos(o.run) * s, o.run); } for (const o of S.stamps) put(o.id, o.p.x, o.p.y + o.y, o.p.z, o.m.yaw);
        // the white skin, as much of the tower as still wears it
        const top = end.skin(), foot = OWN.deep; if (top > foot + .5) put('skin', 0, foot, 0, 0, c.set(1, top - foot, 1).clone()); BANDS.forEach(y => { if (y + 1.5 < top) put('band', 0, y, 0); }); ROWS.forEach((y, i) => { if (y + 3 < top) put('row', 0, y, 0, i % 2 * PI / 12); }); for (const w of OWN.arms) if (!G.qc?.hooks) wheel('a' + w, 0); else wheel('a' + w, (G.qc.hooks.find(h => Math.round(h.w * 180 / PI) === w)?.h?.p.y || 0) / .9);
        if (!end.pulled) { const w = OWN.tank * PI / 180; put('plug', sin(w) * 23.3, RY + .1, cos(w) * 23.3, w + PI); }
        for (const f of G.foes) if (f.t === 'painter' && f.job?.on && !f.job.f.dead) { const n = f.mid, m = f.job.f.mid; for (let i = 0; i < 3; i++) if (random() < dt * 60) { const T = .3; fx.p({ x: n.x, y: n.y + .2, z: n.z, vx: (m.x - n.x) / T + rnd(-1, 1), vy: (m.y - n.y) / T + rnd(.4, 1.6), vz: (m.z - n.z) / T + rnd(-1, 1), life: T, s0: .10, s1: .34, c: [1, 1, 1], k: 1.2, kind: 0 }); } }
        show.tick(dt, G); D.end(); const f = boss(G), K = G.qc, live = f && !f.dead && f.st !== 'enter'; if (f?.phase > 0 || f?.st === 'hot') knows.drop = 1;
        const rp = !knows.rope && S.ropes[0] && S.ropes[0].h.p.distanceTo(H.pos) < 16; hint(end.on ? '' : noteT > 0 ? note : live && !knows.drop ? H.hook ? K?.k >= .98 ? 'Let go' : 'Hold on' : f.age > 9 ? 'Hang on a rope' : 'Stay out of its look' : rp && !H.hook ? 'Hang on the rope' : !knows.push && !G.near && !G.fight && (seen += hush > 0 ? 0 : dt) < 12 ? 'Jump, then jump again' : '');
        if (jet > 0) { jet -= dt; if (H.st === 'air' && H.vel.y > 1) flame(max(1, dt * 150 | 0), .9 * min(1, jet * 4)); }
        // the furnace at its foot, seen from all over the pit, and the smoke of the big chimney
        const hot = end.fire(), C = X.R.cam.position; for (const [x, y, z] of OWN.fires) { if (hot < .03) break; if (hypot(x - C.x, y - C.y, z - C.z) > 130) continue; for (let i = 0; i < 2; i++) if (random() < dt * 20 * hot) fx.p({ x: x + rnd(-1.6, 1.6), y, z: z + rnd(-1.6, 1.6), vx: rnd(-.6, .6), vy: rnd(4, 9), vz: rnd(-.6, .6), life: rnd(.5, 1.1), s0: 2.4, s1: .3, c: [1, rnd(.34, .55), .1], k: 3, kind: 0 }); fx.lamp(b.set(x, y + 3, z), '#ff8a3a', 20, (1.3 + .3 * sin(t * 11 + x)) * hot, .06); }
        if ((puffT -= dt) < 0) { puffT = .35; const [x, y, z] = OWN.chim; if (hot > .3) fx.puff(b.set(x, y, z), 1, '#8a7a84', 3.2, 1.2, 4, 3.4); }
      },
    };
  },
};
