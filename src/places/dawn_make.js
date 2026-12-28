// How the last level is drawn, and what is heard and said when something happens in it
import { join, PARTS } from './dawn/parts.js'; import { begin } from './dawn/ride.js'; import { SPOTS, isRight, right } from './dawn_rules.js';
const once = (X, id, t = 0) => { const G = X.G; if (!X.talk?.[id] && !G.said.has(id)) { G.said.add(id); G.later.push([t, () => X.say(id)]); } };
export default function make(X) {
  const film = X.film = id => PARTS.some(p => p.films?.(X)[id]), P = join(X); // is there a scene of that name yet
  // the ship is down: the scene if there is one, then both stand on the rock and the way back begins
  const back = () => { const G = X.G; X.hob.on = true; G.quiet = false; G.hero.lock = false; begin(G); X.cam.snap(G.hero, G.hero.yaw); X.play_('fight'); once(X, 'd_chase', 1.2); };
  return { ...P, over: { arrive() { X.begin(); once(X, 'd_start', 1.5); }, one: back, ...P.over },
    on: { ...P.on, lamps(e) { X.snd('ding', e.p); const c = X.town?.crowd; if (c) c.joy = 7; const n = SPOTS.filter(id => isRight(X.G, id)).length; once(X, 'd_' + e.id + '2', 1.6); if (n === 1) once(X, 'd_two', 7); if (n === 2) once(X, 'd_last', 7); P.on.lamps?.(e); }, haul(e) { P.on.haul?.(e); if (SPOTS.includes(e.id)) once(X, 'd_' + e.id, .6); }, zone(e) { P.on.zone?.(e); const id = e.z?.id; if (SPOTS.includes(id)) once(X, 'd_' + id, .6); },
      shipdown() { P.on.shipdown?.(); if (film('one')) X.play('one'); else back(); }, chased() { P.on.chased?.(); X.play_('calm'); X.snd('ding', X.G.hero.pos); } },
    tick(dt, G) { if (!G) return; if (G.done.has('one') && !G.done.has('beat')) X.hob.clock.time = '0:01'; P.tick(dt, G); } };
}
