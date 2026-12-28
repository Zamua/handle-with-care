// The glass hall and who lives in it. stowe_fight.js: how the fight goes. stowe_look.js: how he and his things are drawn. stowe_film.js: the scene before it and how he is introduced
// For the scenes after it: act.boss stays the foe until G.done has 'bare'. Then own.go.stowe().crab is { p, yaw, S } (the small one, S: a Stowe); own.go.stowe().show(false) takes him and the wrench on the floor away, once a scene draws its own
import { rules, cast, war, tidy, dress, FLOOR, LAYER, CHAIR, DOME } from './stowe_fight.js'; import { Great, bodies, draw } from './stowe_look.js'; import films from './stowe_film.js';
cast.greatstowe.draw = draw; export { CHAIR };
export default {
  id: 'stowe', ...rules, cast, films, place: { bossName: 'Gordon Stowe' },
  make(X) {
    const { act, snd, v } = X; let look = null, off = false; bodies(); const L = () => look ??= new Great(X), foe = () => X.G?.ship?.stowe?.f || (act.boss?.t === 'greatstowe' ? act.boss : null), puff = (p, n, s, k = 3) => X.fx.puff(p, n, '#cfc4b0', s, k, .8), shake = (p, k, far = 26) => X.cam.hit(Math.max(0, k * (1 - p.distanceTo(X.G.hero.pos) / far)));
    // the hall's lamp hangs behind whoever one looks at: a soft light from where one stands, on him and on Hob
    const p = v(), q = v(), prey = { p: v(), r: 1 }, perch = { eye: v(), at: v() }, light = (G, f) => {
      const C = X.R.cam.position, H = G.hero.pos, W = G.ship.stowe, lay = f.lay || 0, L = LAYER[lay], to = (o, d, y, col, r, k, i) => { q.copy(C).sub(o).setY(0); const l = Math.max(.1, q.length()); X.fx.fill(i, p.set(o.x + q.x / l * d, o.y + y, o.z + q.z / l * d), col, r, k); };
      to(H, 2.0, 2.4, '#ffe0b8', 6, f.st === 'bare' ? .9 : .55, 1); if (look?.loose.length > 5) to(p.set(H.x * .5 + f.pos.x * .5, FLOOR, H.z * .5 + f.pos.z * .5).clone(), 6, 7, '#ffe6c4', 22, 1.6, 2);
      if (f.st === 'bare') return;
      if (W.trio) to(p.set(0, FLOOR, 0).clone(), 9, 6.5, '#ffe6c4', 24, 5, 0); else if (lay) to(f.pos, L.R + 2.4, L.y + 1.8, '#ffe6c4', L.R * 4 + 6, [0, 2.6, 2.6, 2.0][lay], 0);
    };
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
        stpeel({ f, lay, p }) { L().peel(lay); snd('boom', p, 1 - lay * .15); snd('crate', p); snd('slam', p, .8); shake(p, 1, 60); X.R.white = .2; }, sthurl({ p, k }) { snd('whoosh', p, k === 'rooms' ? 1 : .8); },
        stland({ p, k, r, n }) { snd('slam', p); snd('crate', p, .8); shake(p, .8); puff(p, 12, r * .3, 4); X.fx.skirt(p, r * 1.2, '#cfc4b0', .6, 16); X.fx.scrap(v(p.x, p.y + .5, p.z), 22, ['#b98452', '#e6d3a8', '#8fb0bd', '#a8433a'], true, 7); for (let i = 0; i < 3; i++) L().shard(k === 'rooms' ? 'stroom' + (n + i) % 4 : 'stfurn' + (n + i) % 6, p, k === 'rooms' ? .42 : .6); },
        stbelts({ on }) { snd(on ? 'beam' : 'clack', foe().pos); shake(foe().pos, .5); }, stbite({ p }) { snd('clack', p, 1.2); snd('wood', p); puff(p, 6, .4); }, stwhirl({ on }) { snd(on ? 'gust' : 'land', foe().pos, 1); }, stfan({ p }) { snd('whoosh', p, .9); }, sthop({ p }) { snd('land', p, .8); shake(p, .4); puff(p, 8, .5); X.fx.skirt(p, 1.6, '#cfc4b0', .5, 12); },
        sttell({ p }) { snd('wind', p, .9); }, stdart({ p }) { snd('whoosh', p, 1); puff(p, 8, .5, 5); }, stspin({ p }) { snd('gust', p, .9); shake(p, .3); }, stpuff({ p }) { snd('boing', p, .6); puff(p, 6, .4); },
        sttrio({ on, found }) { const p = foe().pos; snd(on ? 'whoosh' : found ? 'boing' : 'slam', p); if (on) X.G.later.push([.5, () => { snd('land', p, 1); shake(p, .6); }]); if (found) X.fx.star(v(p.x, p.y + 3, p.z), 1.6, '#ffe06a'); }, stswap({ p }) { snd('whoosh', p, .5); }, stdome({ on, p }) { snd(on ? 'metal' : 'clang', p, 1); shake(p, .5); },
        stowebare({ p }) { snd('land', p, .5); act.boss = null; X.music(null); }, stwrench({ p }) { X.hob.play('give', 1.2); X.G.later.push([1.0, () => { snd('clonk', p, .8); X.fx.puff(p, 3, '#cfc4b0', .2, 1, .5); }]); }, bare() { X.store(); },
      },
      reset() { look?.clear(); off = false; side(0); }, leave() { side(0); X.cam.ring = X.cam.prey = X.cam.perch = null; X.cam.zoom = 0; look?.dispose(); look = null; },
      tick(dt, G) {
        const f = foe(); const C = X.cam, on = f && !off, lay = f?.lay || 0; C.ring = on ? [0, 0, 25.6] : null; if (f) f.small = lay > 1;
        // left alone the camera comes round to him, and looks closer the smaller he is
        // Three hats: it keeps all of them in view. At the very end it stands beside the two of them. Up in the wind or on the copper it is the player's own
        const H = G.hero, touch = !!document.body?.classList.contains('touch'), trio = on && !!G.ship.stowe.trio, hid = on && (H.tilt || C.tilt || H.pos.y > FLOOR + 2.6), bare = on && f.st === 'bare', far = on ? Math.hypot(f.pos.x - G.hero.pos.x, f.pos.z - G.hero.pos.z) : 0; C.prey = on && !hid && !G.hero.dead && X.mode === 'play' ? prey : C.prey === prey ? null : C.prey; if (bare) { const w = Math.atan2(f.pos.x - H.pos.x, f.pos.z - H.pos.z) + .62 * Math.max(0, 1 - far / 9); prey.p.set(H.pos.x + Math.sin(w) * 4, FLOOR + .3, H.pos.z + Math.cos(w) * 4); prey.r = .3; } else if (trio) { prey.p.set(0, FLOOR + 2.4, 0); prey.r = 3; } else if (on) { prey.p.copy(f.pos).y += LAYER[lay].mid; prey.r = LAYER[lay].r; } prey.up = on && !bare && touch ? trio ? 2 : [4, 1, 4.5, .5][lay] : 0; /* on a phone the bar with his name hangs lower */ const down = bare && X.mode === 'play' && G.ship.stowe.bare?.down; if (down) { const w = Math.atan2(f.pos.x - H.pos.x, f.pos.z - H.pos.z) + .62 - C.yaw; C.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 2.2); } side(bare);
        // up at the rim of the copper: from beside him and a little above, so that he does not hide the one who looks out
        const D = on && X.mode === 'play' && !H.dead ? G.ship.stowe.dome : null; C.perch = null; if (D && D.k >= 1 && !D.open && H.tilt && H.pos.y > FLOOR + 1.8) { const m = D.m.pos, w = Math.atan2(H.pos.x - m.x, H.pos.z - m.z) + .75, y = FLOOR + DOME.h; perch.eye.set(m.x + Math.sin(w) * 6.4, y + 2.3, m.z + Math.cos(w) * 6.4); const l = Math.hypot(perch.eye.x, perch.eye.z); if (l > 25) { perch.eye.x *= 25 / l; perch.eye.z *= 25 / l; } perch.at.set(m.x * .6 + H.pos.x * .4, y + .35, m.z * .6 + H.pos.z * .4); C.perch = perch; }
        C.zoom = X.mode !== 'play' ? 0 : bare ? 20 * Math.max(0, 1 - Math.max(0, far - 4) / 8) : on && !hid && !trio ? [0, 0, touch ? 3 : 9, 15][lay] * Math.min(1, Math.max(0, (far - 5) / 6)) : 0; G.thin = on ? [.2, .4, .8, .9][lay] : 0; if (f && !off && X.mode === 'play') light(G, f); if (!f || off) { if (look && (look.S?.B.on || look.C?.B.on || look.crab)) { look.clear(); look.step(0, G, null, null); } return; } const l = L(); l.step(dt, G, f, X.foes.get(f)); if (f.st === 'bare') { const g = X.foes.get(f); if (g) g.B.on = false; } },
    };
  },
};
