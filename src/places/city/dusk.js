// the evening after the fight. It falls while the Tow Truck goes up on his own winch, so that the scene afterwards begins in the same light
import { env } from '../city_make.js';
export const DUSK = { ...env, sun: [1, .46, .30], sunI: 2.6, zen: [.035, .06, .24], hor: [.52, .26, .42], haze: [.26, .17, .34], hazeSun: [1.0, .40, .28], gi: [1.75, 1.6, 2.5], gnd: [.20, .13, .24], cloud: .36, stars: .6, exposure: 1.08, bloom: 1.35 };
const E = { ...env }, NUL = { stars: 0, gi: [1, 1, 1] };
// k 0 day, 1 dusk
export function falling(k) { for (const n in DUSK) { const b = DUSK[n], a = env[n] ?? NUL[n] ?? b; if (typeof b === 'number') E[n] = a + (b - a) * k; else if (Array.isArray(b)) { if (E[n] === a || E[n] === undefined) E[n] = a.slice(); for (let i = 0; i < b.length; i++) E[n][i] = typeof b[i] === 'number' ? a[i] + (b[i] - a[i]) * k : b[i]; } } return E; }
