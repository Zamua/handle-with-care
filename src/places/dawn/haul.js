// Before the last fight there are no robots in this level, only things to work out (the user, 2026-12-28: "this level shouldn't have any"). Seven of them, in the places where a fight used to be; a bolt or the next part of the way waits for each, as it did for the fight (G.zones[id].fin, saved as 'z:<id>').
// market: a floating house is led to the Stacker (haul_market.js). stack2: what has slid to the low side of a terrace is pulled up again. stack3: a house that is caught on the tower is swung free
// hill: a heap of furniture lies in the road (haul_hill.js). hill2: the tree, by either end. hill3: the ropes of an airship are pulled down on to the house, so that the brother in front can go (in carry.js, where the house is). rock: the balloon that is too high (haul_rock.js). Nothing in here can be lost, and every state leads on (dev/dawn-haul.mjs tries them all)
import { Vector3 as V3 } from 'three'; import { pull } from '../../sim/pull.js'; import { MARKET } from './haul_market.js'; import { HILL } from './haul_hill.js'; import { ROCK } from './haul_rock.js';
const { min } = Math;
export const HAUL = { market: { wash: 237 }, stack2: { wash: 162 }, stack3: { wash: 238 }, hill: { wash: 367, solder: 1 }, hill2: { wash: 116 }, hill3: { wash: 388, solder: 1 }, rock: { wash: 196 } };      // what the robots paid there before: DESIGN.md, "Balance"
export const less = e => e.k === 'foe' && e.zone in HAUL;
// he has come to it
export function begin(G, id) { const z = G.zones[id]; if (!z || z.on || z.fin) return; z.on = true; G.emit('haul', { id }); }
export function solved(G, id, p) { const z = G.zones[id]; if (!z || z.fin) return; z.on = z.fin = true; G.done.add('z:' + id); G.emit('won', { z, soft: true }); const w = HAUL[id]; G.pay(p.clone(), w.wash, 'nut'); if (w.solder) for (let i = 0; i < w.solder; i++) G.drop(p.clone(), 'solder'); }
const ALL = [...MARKET, ...HILL, ...ROCK];
export default {
  id: 'haul',
  before(G, dt, I) {
    if (!G.dawn) return; if (G.dawn.hauls?.G !== G) { G.dawn.hauls = { G, L: ALL.map(P => new P(G)) }; for (const id in HAUL) if (G.zones[id]) { G.zones[id].box = false; G.zones[id].music = undefined; } }
    for (const h of G.dawn.hauls.L) h.step(G, dt, I, { pull: o => pull(G, dt, I, o), begin: id => begin(G, id), solved: (id, p) => solved(G, id, p) });
  },
  make(X) {
    const L = X.R ? ALL.map(P => P.draw?.(X)).filter(Boolean) : [], on = {}; for (const l of L) for (const k in l.on || {}) { const was = on[k]; on[k] = was ? e => { was(e); l.on[k](e); } : l.on[k]; } 
    // while he hauls the camera comes round to what he hauls, if nobody else moves it, and stays with it for a moment after he lets go
    const eye = { p: null, t: 0 }, look = (dt, G) => { const H = G.hero, h = H.pull?.p, C = X.cam; C.full = X.mode === 'play' && !G.fight; if (h && X.mode === 'play' && !G.fight) { const S = G.stack, big = H.pull.id === 'herd' && S?.herd?.t < 0 && S.herd.p; eye.p = (eye.p || new V3()).copy(big || h); eye.r = big ? 4 : 1; eye.t = 1; } else eye.t = X.mode === 'play' && !G.fight ? eye.t - dt : 0; if (eye.p && eye.t > 0) C.prey = eye; else if (C.prey === eye) C.prey = null; /* a house needs more room in the picture */ if (eye.t > 0 && eye.r > 2 || eye.wide) { const w = eye.t > 0 && eye.r > 2 ? 1.7 : 1; C.far += (w - C.far) * min(1, dt * 2.2); eye.wide = w > 1 || C.far > 1.01; if (!eye.wide) C.far = 1; } };
    return X.R && { on, tick(dt, G) { if (G?.dawn?.hauls?.G === G) { for (const l of L) l.tick(dt, G); look(dt, G); } }, reset() { for (const l of L) l.reset?.(); }, leave() { eye.t = 0; X.cam.full = false; if (X.cam.prey === eye) X.cam.prey = null; if (eye.wide) { X.cam.far = 1; eye.wide = false; } for (const l of L) l.leave?.(); } }; },
};
