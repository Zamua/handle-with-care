// Pell Quay by day, once Hob has come back to it with the hoverboard: he may ride everywhere, also out on the sea, and far out there lies Big Tilly (dawn/tilly.js). Whoever has no board yet gets the plain place (quay.js) and loads nothing of this. In a save she is met once: by day here or in the morning (dawn), whichever comes first (met in tilly_rules.js)
import * as THREE from 'three'; import { Hover } from '../sim/hover.js'; import { ride, told } from '../sim/ride.js'; import { Riding } from '../gfx/riding.js'; import { state } from './dawn_rules.js'; import { merge } from './dawn/parts.js'; import tilly from './dawn/tilly.js'; import { STORM } from './dawn_light.js'; import { TALK } from '../story.js'; import { TALK as DAWN } from './dawn_story.js'; import { WHEN } from './when.js';
const V3 = THREE.Vector3, UP = new V3(0, 1, 0), SAFE = new V3(), { min, max, abs } = Math, ti = o => Object.fromEntries(Object.entries(o).filter(([k]) => k.startsWith('ti_')));
// is the hoverboard his? q: a save. Dot gives it to him in Overmuch, and from then on he always has it with him
export const boarded = q => (q?.place === 'city' ? q.done : q?.at?.city?.done)?.includes('met:dot') || ['works', 'home', 'ship', 'dawn'].some(p => q?.place === p || q?.at?.[p]);
// and has he done all there is to do here on foot
const over = q => (q?.place === 'quay' ? q.done : q?.at?.quay?.done)?.includes('end');
export const outside = q => boarded(q) && over(q);
const board = G => state(G).ride ??= Object.assign(new Hover(G.ph, new V3(0, 3, 0), 0), { mine: true });
const rules = (Q, L) => ({
  ...Q.rules, deck: board, held: tilly.held, low: G => tilly.low(G) ?? G.floorY,
  before(G, dt, I) {
    const H = G.hero, S = state(G), B = board(G); G.canRide = G.owns = false; Q.rules.before?.(G, dt, I);
    // as in the morning: the whole town is out of doors, and only firm ground, clear of the sea, is a place to come back to. In his own house he walks
    const firm = !!B.rider && B.ground > 1.2 && !!G.firm(B.pos.x, B.ground, B.pos.z), was = SAFE.copy(H.safe), yaw = H.safeYaw, p = H.pos; B.look = 1; B.in = false;
    ride(G, B, dt, I, { shut: L.some(([x0, x1, z0, z1, y0, y1]) => p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1 && p.y > y0 - .5 && p.y < y1) }); if (B.rider && !firm) { H.safe.copy(was); H.safeYaw = yaw; }
    // he slipped through a gap between two houses: the hill is hollow
    if (B.rider && B.water && !B.up && !S.tilly?.wild && (S.under = (S.under || 0) + dt) > .25) { S.under = 0; const h = G.ph.ray(B.pos, UP, 70, 2); if (h && h.p.y > 7) { B.pos.copy(H.safe); B.yaw = H.safeYaw; B.vel.set(0, 0, 0); } }
    tilly.before(G, dt, I);
  },
  after(G, dt, I) { Q.rules.after?.(G, dt, I); told(G, board(G)); },
});
// the light: the place's own, and on top of it the clear air out at sea and her storm, as dawn/sky.js does it
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
const air = env => X => { let was = ''; return { leave() { was = ''; }, reset() { was = ''; X.R.env(env); }, tick(dt, G) {
  const S = state(G), w = S.storm || 0, sd = S.aside || 0, now = w.toFixed(2) + sd.toFixed(3) + (S.skyKey || ''); if (now === was || !was && now === '0.000.000') return; was = now;
  const e = { ...env }; if (w > 0 || sd > 0) for (const n in STORM) if (n in e) e[n] = mix(e[n], n === 'az' && STORM.az < e.az - 180 ? STORM.az + 360 : STORM[n], n === 'az' || n === 'el' ? sd : w); if (e.az > 326) e.az -= 360; /* the short way round to where the storm has it */ S.sky?.(e); X.R.env(e);
} }; };
const board_ = X => { const riding = new Riding(X); return { riding, on: riding.on, reset() { riding.trail[0].length = riding.trail[1].length = 0; }, leave() { riding.leave(); }, tick(dt, G) { riding.tick(dt, board(G), true); } }; };
let P = null;
export const quayOut = Q => P ??= { ...Q, out: true, stays: true, rules: rules(Q, (Q.rooms || []).filter(r => r[0] < -76 && r[1] < -74 && r[2] > 41)), make: X => { const L = [Q.make, board_, tilly.make, air(Q.env)].map(f => f?.(X)).filter(Boolean); return { ...L[0], ...merge(L) }; }, films: X => ({ ...Q.films(X), ...tilly.films(X) }),
  gear: 'dawn_gear.bin', lend: [...Q.lend || [], ...tilly.lend], boats: true, water: { ...Q.water, swell: true }, cast: { ...Q.cast, ...tilly.cast }, ...tilly.place, talk: { ...(Q.talk || TALK), ...ti(DAWN) }, when: { ...Q.when, ...ti(WHEN.dawn) } };
