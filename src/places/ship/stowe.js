// The glass hall and who lives in it. stowe_fight.js: how the fight goes. stowe_look.js: how he and his things are drawn. stowe_film.js: the scene before it and how he is introduced
// For the scenes after it: act.boss stays the foe until G.done has 'bare'. Then own.go.stowe().crab is { p, yaw, S } (the small one, S: a Stowe); own.go.stowe().show(false) takes him and the wrench on the floor away, once a scene draws its own
import { rules, cast, war, tidy, dress, FLOOR, LAYER, CHAIR, TRIO } from './stowe_fight.js'; import { view } from './stowe_cam.js'; import { Great, bodies, draw } from './stowe_look.js'; import films from './stowe_film.js';
cast.greatstowe.draw = draw; export { CHAIR };
export default {
  id: 'stowe', ...rules, cast, films, place: { bossName: 'Gordon Stowe' },
  make(X) {
    const { act, snd, v } = X; let look = null, off = false; bodies(); const L = () => look ??= new Great(X), foe = () => X.G?.ship?.stowe?.f || (act.boss?.t === 'greatstowe' ? act.boss : null), puff = (p, n, s, k = 3) => X.fx.puff(p, n, '#cfc4b0', s, k, .8), shake = (p, k, far = 26) => X.cam.hit(Math.max(0, k * (1 - p.distanceTo(X.G.hero.pos) / far)));
    // the hall's lamp hangs behind whoever one looks at: a soft light from where one stands, on him and on Hob
    const p = v(), q = v(), light = (G, f) => {
      const C = X.R.cam.position, H = G.hero.pos, W = G.ship.stowe, lay = f.lay || 0, L = LAYER[lay], to = (o, d, y, col, r, k, i) => { q.copy(C).sub(o).setY(0); const l = Math.max(.1, q.length()); X.fx.fill(i, p.set(o.x + q.x / l * d, o.y + y, o.z + q.z / l * d), col, r, k); };
      to(H, 2.0, 2.4, '#ffe0b8', 6, f.st === 'bare' ? .9 : .55, 1); if (look?.loose.length > 5) to(p.set(H.x * .5 + f.pos.x * .5, FLOOR, H.z * .5 + f.pos.z * .5).clone(), 6, 7, '#ffe6c4', 22, 1.6, 2);
      if (f.st === 'bare') return;
      if (W.trio) to(p.set(0, FLOOR, 0).clone(), 9, 6.5, '#ffe6c4', 24, 5, 0); else if (lay) to(f.pos, L.R + 2.4, L.y + 1.8, '#ffe6c4', L.R * 4 + 6, [0, W.whirl ? 5 : 2.6, 2.6, 2.0][lay], 0);
    };
    // the rings of brass in the floor look too much like the amber waves that have to be jumped: while he fights they are tarnished
    const TARN = [.10, .042, .018], high = v(0, 1e5, 0), RINGS = [3.26, 4.74, 10.96, 12.64, 22.36].map(r => Array.from({ length: 65 }, (_, i) => v(Math.sin(i * Math.PI / 32) * r, FLOOR + .028, Math.cos(i * Math.PI / 32) * r))), BARS = Array.from({ length: 16 }, (_, i) => { const t = i * Math.PI / 8 + Math.PI / 16; return [12.8, 22.2].map(r => v(Math.sin(t) * r, FLOOR + .030, Math.cos(t) * r)); });
    const dull = () => { for (const P of RINGS) X.fx.ink.strip(P, .15, TARN, .9, high); for (const P of BARS) X.fx.ink.strip(P, .13, TARN, .9, high); };
    const side = k => document.body?.classList.toggle('aside', !!k);
    return {
      who: { boss: o => look?.head && foe() ? o.copy(look.head) : o.set(0, FLOOR + 1.4, 0), derek: o => !foe() ? X.own.go.cast?.()?.at('derek', o) || o : look?.derek ? o.copy(look.derek) : look?.head ? o.copy(look.head).setY(look.head.y + .3) : o.set(0, FLOOR + 1.8, 0), greatstowe: o => look ? o.copy(look.head) : o.set(0, FLOOR + 1.4, 0) },
      go: {
        greatstowe() { const G = X.G, z = G.zones.boss; tidy(G); look?.clear(); off = false; X.own.go.cast?.()?.clear(); G.still = true; G.fight = z; G.clearBoss?.(); const f = G.spawnAt('greatstowe', 0, FLOOR, 0, z, Math.PI); f.st = 'enter'; f.drop = false; dress(f, 0); X.foes.get(f).in = 1; z.left = 1; z.wave = 0; z.waves = [[]]; X.music('boss'); act.boss = f; G.said.add('t:hot'); G.ship.stowe.f = f; },
        ship_boss() { X.own.go.greatstowe(); }, stowe: () => ({ get crab() { return look?.crab; }, show(on) { off = !on; }, get look() { return look; } }),
      },
      over: { ship_boss() { if (act.boss?.t !== 'greatstowe') X.own.go.greatstowe(); const f = act.boss; f.show = null; f.to('roar'); f.phase = 0; X.G.hero.put(0, FLOOR + .05, -17, 0); X.G.hero.lock = false; X.cam.snap(X.G.hero, 0); X.play_('boss'); } },
      on: {
        boss() { X.play('ship_boss'); },       // main.js looks for a scene called boss, his has a name of its own
        stfit({ id }) { X.say(id, 1); },
        stpeel({ f, lay, p }) { L().peel(lay); snd('boom', p, 1 - lay * .15); snd('crate', p); snd('slam', p, .8); shake(p, 1, 60); X.R.white = .2; },
        stbelts({ on }) { snd(on ? 'beam' : 'strain', foe().pos); shake(foe().pos, .5); }, stbite({ p }) { snd('clack', p, 1.2); snd('wood', p); puff(p, 6, .4); }, stwhirl({ on }) { snd(on ? 'gust' : 'land', foe().pos, 1); }, sthop({ p }) { snd('land', p, .8); shake(p, .4); puff(p, 8, .5); X.fx.skirt(p, 1.6, '#cfc4b0', .5, 12); },
        stduck({ p }) { snd('strain', p, .7); puff(p, 8, .5); }, stpop({ p }) { snd('boing', p, 1); snd('whoosh', p, .8); puff(p, 14, .7, 5); X.fx.skirt(p, 2.4, '#cfc4b0', .5, 16); },
        sttell({ p }) { snd('wind', p, .9); }, stleap({ p }) { snd('whoosh', p, 1); snd('flutter', p, .9); puff(p, 12, .5, 5); X.fx.skirt(p, 1.4, '#cfc4b0', .5, 12); },
        ststomp({ p, two }) { snd('boom', p, two ? .9 : .5); snd('crate', p, .7); shake(p, two ? 1.2 : .7, 40); puff(p, two ? 26 : 14, two ? 1.2 : .8, 6); X.fx.skirt(p, two ? 4.4 : 2.8, '#cfc4b0', .7, two ? 30 : 18); X.fx.scrap(v(p.x, p.y + .4, p.z), two ? 24 : 12, ['#b98452', '#e6d3a8', '#a8433a'], true, 7); L().o.bob.kick(two ? -1.6 : -.9); X.G.later.push([two ? .6 : .3, () => snd('strain', p, .5)]); },
        stburp({ p, yaw }) { snd('burp', p, 1.2); snd('boom', p, .4); shake(p, .6, 40); const d = v(Math.sin(yaw), .25, Math.cos(yaw)); puff(p, 16, 1.1, 6); X.fx.scrap(p, 26, ['#cfa06a', '#e9d9b8', '#a8433a'], true, 9); X.R.shock?.(p, 5, .6); for (let i = 0; i < 4; i++) L().drop('stbox', new X.THREE.Matrix4().compose(p, new X.THREE.Quaternion(), v(1.1, 1.1, 1.1)), v(d.x * 9 + (Math.random() - .5) * 6, 4 + Math.random() * 3, d.z * 9 + (Math.random() - .5) * 6), null, 1.6); },
        stturn({ p }) { snd('squeak', p, 1); snd('gust', p, .9); shake(p, .3, 40); }, stsnap({ p, r }) { L().homeT = .9; for (const n of ['slam', 'crate', 'wood']) snd(n, p, 1); shake(p, 1, 40); puff(p, 26, 1.0, 7); X.fx.skirt(p, r, '#cfc4b0', .7, 30); X.fx.scrap(v(p.x, p.y + 3, p.z), 26, ['#b98452', '#e6d3a8', '#a8433a'], true, 8); },
        stswell({ p }) { snd('wind', p, 1.1); X.G.later.push([.45, () => snd('strain', p, .7)]); }, stburst({ p, yaw, all }) { snd('tacker', p, 1); snd('tink', p, .9); snd(all ? 'boom' : 'rip', p, .5); shake(p, all ? .5 : .3); X.fx.flash(p, all ? 1.6 : 1, '#ffd070'); X.fx.sparks(p, all ? 22 : 12, '#ffe2a0', 7, all ? undefined : v(Math.sin(yaw), .15, Math.cos(yaw))); },
        stthump({ L: H }) { snd('slam', H[0].p, .7); X.cam.hit(.25); for (const h of H) { puff(h.p, 7, .5, 4); X.fx.skirt(h.p, 2.2, '#cfc4b0', .5, 12); } }, stpuff({ p }) { snd('boing', p, .6); puff(p, 6, .4); },
        sttrio({ on, found }) { const p = foe().pos; snd(on ? 'ding' : found ? 'boing' : 'whoosh', p); if (on) { snd('gulp', p, .5); X.G.later.push([TRIO.bow - .3, () => snd('flutter', p, .8)], [TRIO.bow + .55, () => { snd('slam', p, .8); snd('land', p, 1); X.cam.hit(.5); for (const h of X.G.ship.stowe.trio?.L || []) { puff(h.p, 8, .6, 4); X.fx.skirt(h.p, 2.2, '#cfc4b0', .5, 12); } }]); } if (!on) for (const h of L().hat3 || []) L().drop('sthat0', new X.THREE.Matrix4().compose(v(h.p.x, FLOOR + .3, h.p.z), new X.THREE.Quaternion(), v(5.6, 5.75, 5.6)), v((Math.random() - .5) * 5, 9 + Math.random() * 3, (Math.random() - .5) * 5), null, 1.7); /* the hats fly off */ if (found) X.fx.star(v(p.x, p.y + 3, p.z), 1.6, '#ffe06a'); }, stswap({ p }) { snd('whoosh', p, .5); }, stdome({ on, p }) { snd(on ? 'metal' : 'clang', p, 1); shake(p, .5); },
        stowebare({ p }) { snd('land', p, .5); act.boss = null; X.music(null); }, stwrench({ p }) { X.hob.play('give', 1.2); X.G.later.push([1.0, () => { snd('clonk', p, .8); X.fx.puff(p, 3, '#cfc4b0', .2, 1, .5); }]); }, bare() { X.store(); },
      },
      reset() { look?.clear(); off = false; side(0); }, leave() { side(0); X.cam.ring = X.cam.prey = X.cam.perch = null; X.cam.zoom = 0; look?.dispose(); look = null; },
      tick(dt, G) {
        const f = foe(), on = f && !off; view(X.cam, G, on ? f : null, dt, X.mode === 'play', !!document.body?.classList.contains('touch')); side(on && f.st === 'bare');
        if (f && !off && X.mode === 'play') { light(G, f); dull(); } if (!f || off) { if (look && (look.S?.B.on || look.C?.B.on || look.crab)) { look.clear(); look.step(0, G, null, null); } return; } const l = L(); l.step(dt, G, f, X.foes.get(f)); if (f.st === 'bare') { const g = X.foes.get(f); if (g) g.B.on = false; } },
    };
  },
};
