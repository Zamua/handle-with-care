// How the town by night is drawn, and what is heard when something happens in it
import { Dusk } from '../gfx/dusk.js'; import { join } from './home/parts.js'; import { night } from './home_people.js'; import { state, lit } from './home_rules.js';
export const env = { az: 40, el: 48, sun: [.52, .68, 1], sunI: 1.15, zen: [.010, .024, .070], hor: [.036, .072, .135], haze: [.034, .064, .115], hazeSun: [.05, .08, .14], gnd: [.014, .018, .028], gi: [3.6, 3.3, 3.0], fog: [.0016, .05, 0, .0010], cloud: .30, stars: 1, exposure: 1.75, sat: 1.05, bloom: 1.5, rays: .05 };
const once = (X, id, t) => { const G = X.G; if (G.said.has(id)) return; G.said.add(id); G.later.push([t, () => X.say(id)]); };
export default function make(X) {
  const P = join(X); let D = null, was = null;
  const wake = G => { D ??= night.dusk = new Dusk(state(G).districts); D.dark(); for (const [id] of D.L) if (lit(G, id)) D.light(id, true); was = G; };
  return { ...P, get dusk() { return D; }, reset() { was = null; P.reset(); }, leave() { D?.dispose(); D = night.dusk = null; P.leave(); },
    on: { ...P.on, lamps(e) { D?.light(e.id); X.snd('boltlock', e.p); X.snd('ding', e.p); X.cam.hit(.35); { const c = X.town?.crowd; if (c) c.joy = 7; } once(X, 'h_' + e.id, 2.6); if (e.id === 'market') once(X, 'h_open', 9); P.on.lamps?.(e); },
      caught() { once(X, 'h_caught', .3); }, clang() { once(X, 'h_clang', 1.2); }, bounce(e) { X.snd('boing', e.p); P.on.bounce?.(e); } },
    tick(dt, G) { if (!G) return; if (was !== G) wake(G); D.step(dt); P.tick(dt, G); } };
}
