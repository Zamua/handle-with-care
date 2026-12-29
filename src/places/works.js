// Tock's Clockworks: one enormous room full of wheels, and boots that hold on to copper
import { WHO, NAMES, TALK } from './works_story.js'; import films from './works_film.js'; import { People } from './works_folk.js'; import { Look } from './works_look.js'; import { bodies } from './works_foes.js'; import rules from './works_rules.js'; import cast from './works_cast.js'; import { carried, worn } from './carry.js'; import { flying } from '../gfx/magboots.js';
const { sin, cos, max, random } = Math, env = { az: 200, el: 72, sun: [1, .84, .60], sunI: 1.6, zen: [.24, .30, .32], hor: [.92, .62, .34], haze: [.052, .088, .092], hazeSun: [.20, .13, .06], gi: [6.4, 5.9, 5.2], gnd: [.10, .075, .05], fog: [.0024, .010, 0, 0], air: 1, cloud: 0, stars: 0, exposure: 1.45, sat: 1.10, bloom: 1.35, rays: 0 };
export default {
  id: 'works', name: 'The Clockworks', sub: 'Under Overmuch', first: 'lift', sea: [-120, -60, 120, 840], water: { shallow: [.03, .04, .06], deep: [.01, .015, .025], calm: .1 }, more: [], live: true, dry: true, planets: [], gear: 'works_gear.bin', models: 'works_models.bin', swap: {}, next: 'home', boss: 'works_boss',
  env, tough: 2.7, lift: { drum: [4, 80] }, arena: [0, 783, 16], floorY: 14, plan: [], bossName: 'The Sergeant', barge: [140, 400, -190], who: WHO, names: NAMES, talk: TALK, films, doors: [[-24, 60, 185], [-21.8, 60, 163.5], [0, 60, 188.6], [26.9, 60, 168]], sells: 'cuckoo', beaten: { zone: 'boss', t: 'sergeant', who: 'sergeant', at: [0, 136, 787.4, Math.PI], sink: 0, fall: 1.2 }, cast, rules: carried(rules), clock: '0:05', clockEnd: '0:04',
  end: { h: 'All hands off the line', back: 'Back to the clockworks' }, title: { hob: [-24, 60.02, 6, .5], fill: [-22, 62, 8], cam: (t, tall) => [[-27.5 + sin(t) * .8, 61.6, 1.5], [tall ? -23.5 : -20.5, tall ? 61.6 : 62.6, 12], tall ? 56 : 46] },
  guest: { wrench: { lvl: 4 }, suit: ['boots', 'gloves', 'vest', 'pads'], money: 5200, solder: 9, lvl: 9, cur: 'tacker', open: ['quay', 'works'], at: {}, said: ['t:boom', 't:hot', 't:solder'], arms: { tacker: { lvl: 4, ammo: 110 }, paint: { lvl: 3, ammo: 18 }, horn: { lvl: 3, ammo: 14 } } },
  make: worn(X => {
    const { THREE, snd, v, act } = X, W = X.world(), M4 = THREE.Matrix4, own = new Map(), q = new THREE.Quaternion(), a = v(), one = v(1, 1, 1), A = new M4(), B = new M4(), N = new M4(); let look = null, people = null, lit = 1, called = 0; bodies(); const call = w => { X.ui.sub(w, 'sergeant'); X.speak('sergeant', w); called = .8; }; X.water().visible = false;
    for (const m of W.chunks) { const n = m.userData.own; if (!n) continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); }
    const move = (n, mat, on = true) => { for (const o of own.get(n) || []) { o.m.visible = on; if (!on) continue; o.m.matrix.multiplyMatrices(mat, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(mat); } };
    // from where it was baked to where it has turned
    const turn = m => A.makeTranslation(...m.c.toArray()).multiply(B.makeRotationFromQuaternion(q.setFromAxisAngle(m.ax, m.a))).multiply(N.makeTranslation(-m.c.x, -m.c.y, -m.c.z));
    // whoever comes from the level before gets the first scene before the first step: it must find them all here
    const made = G => { if (look || !G?.copper) return; people = new People(X, G); look = new Look(X, G, people); people.look = look; };
    return {
      get look() { made(X.G); return look; }, get people() { made(X.G); return people; }, leave() { X.cam.prey = X.cam.keep = null; look?.dispose(); people?.dispose(); X.water().visible = true; }, reset() { people?.clear(); lit = 1; X.R.env(env); },
      who: { tock: o => people.tock.head(o).add(a.set(0, .05, 0)), mouse: o => people.wim.head(o), pip: o => o.copy(people.pip), trolley: o => o.copy(people.S.trolley?.p || o), serge: o => { const g = act.boss && X.foes.get(act.boss); if (g) return g.B.at('body', o).add(a.set(0, 1.0, 0)); return people.S.sarge ? o.copy(people.S.sarge.p).add(a.set(0, .78, 0)) : o; } },
      go: {
        light(k) { if (Math.abs(k - lit) < .002) return; lit = k; X.R.env({ ...env, exposure: env.exposure * k }); }, wreck(on) { X.beaten(on); },
        // the round window, at once: the rules stand still during a scene, and half open it would stand in the middle of the drum, right before the lens
        shut() { const D = X.G.dial; if (D) { D.k = 0; D.m.yaw = 0; } },
        boss() { const G = X.G, z = G.zones.boss; G.fight = z; X.own.go.shut(); G.clearBoss?.(); const f = G.spawnAt('sergeant', 0, 136, 788, z, Math.PI); f.st = 'enter'; f.drop = false; f.w = 0; f.z = 5; X.foes.get(f).in = 1; z.left = 1; z.wave = 0; z.waves = [[]]; X.music('boss'); act.boss = f; },
      },
      over: {
        arrive() { X.begin(); }, school() { X.play_('calm'); }, pots() { X.play_('calm'); if (!X.G.said.has('k_alone')) { X.G.said.add('k_alone'); X.G.later.push([6, () => X.say('k_alone')]); } }, boss() { if (!act.boss) X.own.go.boss(); act.boss.to('roar'); act.boss.phase = 0; X.G.hero.put(0, 136.05, 774, 0); X.cam.snap(X.G.hero, 0); X.play_('boss'); },
        // the fight is over but not the level: she waits at her bench, behind the drum
        ending() { X.hob.on = true; X.G.quiet = false; X.play_('calm'); X.beaten(true); }, bench() { X.ending(); },
      },
      on: {
        // he has found the boots: they fly on to his feet, and the light runs out over all copper
        gotboots({ p }) { made(X.G); const L = look; L.held = true; X.G.emit('award', { p: p.setY(p.y + .6), item: { name: 'Magnet Boots', band: '#4fe6ff', got: false, make() { L.bootStep(X.G); return flying(L.boots); }, give() { if (this.got) return; this.got = true; L.held = false; L.strips.wake(X.G.hero.pos); snd('beam', X.G.hero.pos); }, over() { X.say('k_boots'); X.tip('boots'); } } }); },
        tick({ c }) { if (c.p0.distanceTo(X.G.hero.pos) < 30) snd('tick', c.p0); }, plateoff({ c }) { if (c.p0.distanceTo(X.G.hero.pos) < 30) snd('clack', c.p0, .7); }, plateon({ c }) { if (c.p0.distanceTo(X.G.hero.pos) < 30) snd('fit', c.p0, .5); },
        turning({ on }) { snd(on ? 'beam' : 'slam', X.G.turn.p, 1.2); X.cam.hit(on ? .3 : .7); if (on && !X.G.said.has('k_tip')) { X.G.said.add('k_tip'); X.say('k_tip'); } }, painted({ p }) { snd('soup', p); X.fx.puff(p, 10, '#d8402c', .4, 2, .6); },
        starts({ id }) { snd('beam', X.G.hero.pos); X.cam.hit(.4); }, shout({ f, left }) { snd(left ? 'horn' : 'tannoy', f.pos, .6); call(left ? 'Left!' : 'Right!'); }, slam({ p, tilt }) { snd('slam', p); snd('metal', p, .6); X.cam.hit(max(0, .7 - p.distanceTo(X.G.hero.pos) / 24)); X.fx.puff(p, 12, '#e8c890', .7, 4, .7); }, bellout({ p }) { snd('tink', p); }, ring({ p }) { snd('ding', p); }, pend({ f }) { snd('squeak', f.pos); }, swish({ p }) { snd('whoosh', p, .7); }, wound({ f }) { snd('fit', f.pos); X.fx.sparks(f.pos, 6, '#ffd27a', 3); }, rundown({ f }) { snd('steam', f.pos, .4); }, foot({ p }) { snd('slam', p, .35); },
        hot() { if (!X.G.said.has('k_key')) { X.G.said.add('k_key'); X.say('k_key'); } },
      },
      air: T => [.045 + .015 * Math.sin(T * Math.PI), 150 + 40 * Math.sin(T * Math.PI)], // the whole house breathes, once in two seconds
      tick(dt, G) { if (!G?.copper) return; if (called > 0 && (called -= dt) <= 0 && X.mode !== 'scene') X.ui.sub(); made(G); people.step(dt, G); look.step(dt, G); X.cam.prey = act.boss && !act.boss.dead ? { p: act.boss.mid.clone(), r: 3.4 } : null; X.cam.keep = X.cam.prey ? [768.5, 795.6] : null; /* the two who fight stand in the light, from where the camera is */ if (X.cam.prey && X.mode !== 'scene') { const H = G.hero, up = H.tilt ? H.tilt.up : a.set(0, 1, 0), e = X.R.cam.position, lamp = (i, o, h, d, r, k) => { const p = o.clone().addScaledVector(up, h); X.fx.fill(i, p.addScaledVector(e.clone().sub(p).normalize(), d), '#e8efff', r, k); }; lamp(0, H.pos, 2.4, 2.2, 9, .8); lamp(1, X.cam.prey.p, 1.5, 4.5, 11, 1); }
        const D = G.dial, Q = G.turn; if (Q) { turn(Q.m); move('turn', A); } if (D) { A.makeTranslation(D.p.x, D.p.y, D.p.z).multiply(B.makeRotationY(D.m.yaw)).multiply(N.makeTranslation(-D.p.x, -D.p.y, -D.p.z)); move('dial', A); }
        for (const c of G.copper) { if (c.k === 'spin') continue; if (c.k === 'drum') { turn(c.m); move('drum', A); } else if (c.k === 'wheel') { turn(c.m); move(c.id, A); move(c.id + '_l', A, c.on && G.boots); } else { c.k0 = (c.k0 ?? 1) + ((c.on ? 1 : 0) - (c.k0 ?? 1)) * Math.min(1, dt * 14); a.set(0, -(1 - c.k0) * .16 + (c.soon ? sin(G.time * 60) * .012 : 0), 0).applyQuaternion(c.m.q); move(c.id, A.makeTranslation(a.x, a.y, a.z)); move(c.id + '_l', A, c.on && G.boots && !(c.soon && sin(G.time * 28) < 0)); } } },
    };
  }),
};
