// The Rust Sea: red water full of ships that have come down from everywhere, hermit crabs who live in what was in them, and Glint's white robots who tow it all away. On foot: masts to fly round, sails that throw him up, anchor chains to ride down. Dennis 2 is on his back, who pushes and does not glide
import rules from './rust_rules.js'; import cast from './rust_cast.js'; import OWN from './rust_own.json'; import { looks } from './rust_sv.js'; import { TALK } from './rust_story.js'; import { Person } from './works_folk.js';
const { sin, cos, min, max, abs, atan2, random, PI } = Math, FACE = 'rust_face.webp', BODY = { tilda: 'crabA', brine: 'crabB', kid: 'crabC', cap: 'crabO', look: 'crabB' }, ID = { tilda: 'crabtilda', brine: 'crabbrine', cap: 'crabcap', kid: 'crabkid', look: 'crablook' };
const env = { az: 140, el: 48, amb: [2.0, 2.3, 2.5], sun: [1, .90, .74], sunI: 5.6, zen: [.10, .34, .46], hor: [1.0, .82, .60], haze: [.94, .79, .59], hazeSun: [1.0, .82, .52], gi: [3.6, 3.4, 3.2], gnd: [.40, .20, .13], fog: [.0011, .05, 0, .0015], air: .4, cloud: .42, exposure: .72, sat: 1.10, bloom: 1.1, rays: .25 };
export default {
  id: 'rust', name: 'The Rust Sea', sub: 'Planet Sheen', first: 'rust', sea: [-230, -140, 230, 840], water: { shallow: [.62, .27, .14], deep: [.33, .11, .065], calm: .8, foam: .9, mirror: [.95, .80, .66] }, deep: true, far: true, models: 'rust_models.bin', lend: ['heap_models.bin'], next: 'twice', two: true, tough: 2, arena: 16, lead: 1, barge: [0, -900, 0], bossName: 'The Salvager', boss: 'rust_boss', prey: 9, preyOpen: [0, 612, 26] /* the masts of the fort are no walls to the lens */, names: {}, more: [], env, rules, cast, plan: [], clock: '12:10', clockEnd: '12:10',
  who: { crabtilda: ['Tilda', 0, 460, FACE, 4], crabbrine: ['Brine', 1, 300, FACE, 4], crabcap: ['Captain Limpet', 2, 220, FACE, 4], crabkid: ['Winkle', 3, 700, FACE, 4], crablook: ['Lookout', 1, 320, FACE, 4] },
  talk: TALK,
  end: { h: 'Out of the Rust', go: 'To the Twice Works', back: 'Back to the Rust Sea' }, title: { hob: [0, 2.4, 0, .4], fill: [2, 3, 4], cam: (t, tall) => [[-4.6 + sin(t) * .5, 4.2, 4.6], [tall ? 0 : 1.2, tall ? 3.8 : 4.1, -1], tall ? 56 : 46] },
  guest: { money: 900, solder: 0, lvl: 6, open: [], at: {}, done: [], said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 4, ammo: 140 }, paint: { lvl: 3, ammo: 18 }, horn: { lvl: 3, ammo: 18 }, spin: { lvl: 2, ammo: 10 } }, cur: 'spin', wrench: { lvl: 4 } },
  make(X) {
    const { THREE, v, snd, rnd } = X, M4 = THREE.Matrix4, w = X.world(), own = new Map(), a = v(), b = v(), M = new M4(), N = new M4(), S1 = v(), GONE = new M4().makeTranslation(0, -9000, 0); let jet = 0, shown = '', note = '', noteT = 0, folk = null, of = null, puffT = 0, homeT = 0, over = 0; const knows = {}, turn = new Map(), glow = new Map();
    const hint = t => { if (t !== shown) X.ui.tip('', shown = t); }, say = (t, s) => { note = t; noteT = s; };
    for (const m of w.chunks) { const n = m.userData.own; if (!n) continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); }
    const move = (n, mat) => { for (const o of own.get(n) || []) { o.m.matrixAutoUpdate = false; o.m.matrix.multiplyMatrices(mat, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(mat); } }, set = (n, x, y, z, yaw = 0) => move(n, M.makeRotationY(yaw).setPosition(x, y, z).multiply(N.makeTranslation(0, -OWN.own[n], 0)));
    const flame = (n, k) => { const H = X.G.hero, D = H.dodge?.jet ? H.dodge : null, s = D ? sin(D.d) : 0, c = D ? cos(D.d) : 0; /* along the ground it burns out behind him */ X.hob.jet(a); for (let i = 0; i < n; i++) { const r = random(); X.fx.p({ x: a.x + rnd(-.06, .06), y: a.y + rnd(-.06, .06), z: a.z + rnd(-.06, .06), vx: H.vel.x * .2 + (rnd(-1.1, 1.1) - s * rnd(6, 14)) * k, vy: H.vel.y * .2 - (D ? rnd(-.6, 1.4) : rnd(5, 13)) * k, vz: H.vel.z * .2 + (rnd(-1.1, 1.1) - c * rnd(6, 14)) * k, drag: 2, life: rnd(.12, .3), s0: .30 * k, s1: .04, c: r < .3 ? [.8, 1, 1] : [.15, .7 + r * .2, 1], k: 4, kind: 0 }); } X.fx.lamp(b.copy(a), '#4fdcff', 8 * k, 1.4 * k, .08); };
    const clear = () => { folk?.forEach(p => p.dispose()); folk = null; };
    const sv = looks(X, move); X.models.salvager ??= X.models.buzzer; /* a body nobody sees: rust_sv.js draws it */
    return {
      reset() { jet = 0; homeT = over = 0; sv.reset(); }, fell: () => sv.fell(), leave() { sv.reset(); clear(); },
      who: Object.fromEntries(Object.entries(ID).map(([k, id]) => [id, o => { const p = folk?.find(p => p.k === k); return p ? p.head(o) : o; }])),
      on: { ...sv.on, boss() { },
        'h:jump'(d) { if (d.kind === 'jump') return; if (d.n > 2) knows.push = 1; jet = d.kind === 'long' ? .4 : .5; flame(d.n > 2 ? 30 : 20, d.n > 2 ? 1.15 : 1); if (d.n > 2) X.fx.star(a, .8, '#8fe9ff', .16); snd('whoosh', X.G.hero.pos, 1.2); X.cam.hit(d.n ? .2 : .3); }, 'h:dodge'(d) { if (!d.jet) return; flame(30, 1.2); snd('whoosh', X.G.hero.pos, .8); X.cam.hit(.22); }, 'h:land'() { jet = 0; },
        sailjump({ q }) { a.copy(q.p); snd('sailclap', a); snd('high', a, 1); X.fx.ringUp(a, 2.8, '#fff0d0', .18); X.fx.puff(a, 5, '#f3ead6', .5, 2.4, .5); X.cam.hit(.22); }, winch({ h }) { snd('winch', h.p, 1); },
        pinched({ f, n }) { snd('coin'); snd('leap', f.pos); a.copy(X.G.hero.pos).y += .8; X.fx.scrap(a, min(9, n), ['#f2c14a', '#d99a2a'], false, 4, .5); X.fx.star(a, .7, '#ffd66a', .2); X.ui.sub(`-${n}`); X.G.later.push([1.1, () => X.ui.sub()]); },
        finished() { over = 1; },
      },
      tick(dt, G) {
        const S = G.rust, H = G.hero; if (!S) return; if (over && (over += dt) > 1.6 && !X.talking) { /* not into their last words */ over = 0; X.audio.sting('found'); X.ending(); return; } if (noteT > 0) noteT -= dt;
        if (of !== S) { clear(); of = S; folk = S.folk.map(q => { const p = new Person(X, BODY[q.who], ID[q.who] || q.who, [q.p.x, q.p.y, q.p.z], q.yaw); p.k = q.who; return p; }); }
        // when it is all over the family with the teapot moves in
        const fin = G.zones.salvager?.fin && !G.foes.some(f => f.t === 'salvager' && !f.dead); if (fin && !G.fight) { homeT += dt; if (homeT > 2.2 && !G.said.has('r_home') && G.said.has('r_end') && homeT > 6) { G.said.add('r_home'); X.say('r_home'); } }
        for (const p of folk) { let on = true; if (fin && folk.indexOf(p) < 3) { const i = folk.indexOf(p), q = a.set([-2.6, 2.4, .4][i], .05, [5.4, 6.2, 9][i]).applyMatrix4(sv.pose); p.put(q.x, q.y, q.z, 0); on = sv.S.home > .3; } p.step(dt, on && p.h.pos.distanceTo(X.R.cam.position) < 80); }
        if (fin && sv.S.home > .25) { move('washing', M.copy(sv.pose).multiply(N.makeTranslation(0, -OWN.own.washing, 0))); } else move('washing', GONE);
        if (G.arms.bottle && !knows.gun && !G.said.has('t:bottle')) { G.said.add('t:bottle'); knows.gun = 1; say('Throw it at them', 6); }
        if (G.zones.cove?.fin && !G.said.has('r_won') && !G.fight) { G.said.add('r_won'); X.say('r_won'); } if (G.zones.sundeck?.on && !G.said.has('r_deck')) { G.said.add('r_deck'); X.say('r_deck'); }
        sv.tick(dt, G);
        // the bronze rings run round their masts with him, and light up when it is time to let go
        const hk = H.hook, hm = hk?.h.mast ? hk : null; if (hm) { knows.ring = (knows.ring || 0) + dt; if (hk.shot) knows.shoved = 1; if ((hm.click = (hm.click || 0) - dt) < 0) { hm.click = .22; snd('ringrun', hk.h.p, hk.shot ? 1 : .7); } } else if (knows.ring > 1.5) knows.off = 1;
        for (const h of G.hooks) if (h.mast && OWN.own[h.id] !== undefined) { const his = hk?.h === h, y0 = turn.get(h) ?? 0, y = his ? atan2(H.pos.x - h.p.x, H.pos.z - h.p.z) : y0 + dt * .15; turn.set(h, y); set(h.id, h.p.x, h.p.y, h.p.z, y); const want = his ? h.mast.hot ? 1 : 0 : G.near?.v === h ? .6 : h.tied ? .5 + .5 * sin(G.time * 8) : 0, k = (glow.get(h) || 0) + (want - (glow.get(h) || 0)) * min(1, dt * 16); glow.set(h, k); if (k > .15) { set(h.id + 'lit', h.p.x, h.p.y, h.p.z, y); X.fx.lamp(b.copy(h.p), '#7af0ff', 7, 1.4 * k, .05); } else move(h.id + 'lit', GONE); if (his && h.mast.hot && !h.was) { snd('tink', h.p, 1); X.buzz?.(10); } h.was = his && h.mast.hot; }
        // while he goes round, the lens turns to where he can get to
        if (hm && X.mode === 'play' && hk.h.aims?.length && !G.fight?.boss) { const t = hk.h.aims[0], to = atan2(t[0] - H.pos.x, t[2] - H.pos.z), d = atan2(sin(to - X.cam.yaw), cos(to - X.cam.yaw)); X.cam.yaw += d * min(1, dt * 1.6); }
        hint(X.talking ? '' : noteT > 0 ? note : hm && !knows.off ? hk.shot || knows.shoved ? 'Jump when it lights up' : 'Jump to go faster' : '');
        if (S.boom) set('boom', S.boom.p.x, S.boom.p.y, S.boom.p.z, S.boom.a);
        { const D = H.dodge; if (D?.jet && D.t < .26) { flame(max(1, dt * 220 | 0), 1); if (random() < dt * 40) X.fx.puff(b.copy(H.pos).setY(H.pos.y + .1), 1, '#cfc4b0', .35, 1.6, .5); } } if (jet > 0) { jet -= dt; if (H.st === 'air' && H.vel.y > 1) flame(max(1, dt * 150 | 0), .9 * min(1, jet * 4)); } if (hm?.shot && random() < dt * 40) flame(1, .7);
        // the smoke on the horizon
        if ((puffT -= dt) < 0) { puffT = .9; for (const p of OWN.smoke) if (X.fx.smoke) X.fx.smoke(p); else X.fx.p({ x: p[0], y: p[1], z: p[2], vx: rnd(4, 7), vy: rnd(7, 10), vz: 0, life: 12, s0: 11, s1: 46, c: [.70, .58, .58], k: .5, kind: 2 }, false); }
      },
    };
  },
};
