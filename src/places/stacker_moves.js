// How long each move of the Stacker takes and when it lands, for his rules (hall_cast.js) and for how he is drawn: one value for each third of the fight, or one for all
export const MOVE = { roar: 2.4, move: [1.8, 1.6, 1.5], taunt: 1.15, peek: 1.8, lift: 1.1, grip: .35, aim: [1.15, .95, .85], hold: .70, slam: 1.0, contact: .5, again: .55, caught: 1.9, drum: [.50, .80, 1.10], hot: [6.0, 6.0, 6.0], free: .8, parcel: { every: [.90, .80, .70], n: [3, 4, 5], high: 4.6, fly: .85, rest: 2.0 }, stack: { first: .75, every: [.58, .54, .50], n: [5, 5, 5], sight: [1.35, 1.15, 1.0], lean: .55, fall: .80, rest: 1.6, short: .35 }, broom: { wind: 1.55, twist: 1.15, turn: [3.3, 2.9, 2.4], rest: 1.35, short: .70 } };
// his strings: what follows without a pause, always in this order. + : straight on from the one before. Every string ends with the box, and the last time it jams: then he is open. Two strings in one part of the fight take turns
export const PLAN = [[['parcel', '+box'], ['broom', '+box']], [['stack', '+broom', '+box'], ['parcel', '+broom', '+box']], [['stack', '+broom', '+box'], ['parcel', '+stack', '+broom', '+box']]], SLAMS = [2, 3, 3];
// Special delivery: when which parcel is thrown, caught and kicked. tau: from one throw to the next, first: the first kick, drop: how long a parcel falls from its highest point to his boot
export function post(ph) { const P = MOVE.parcel, E = P.every[ph], tau = E / 2, g = 2 * P.high / tau ** 2, drop = Math.sqrt(2 * (P.high + 2.55) / g), first = .55 + drop + 3 * tau, n = P.n[ph]; return { E, tau, g, drop, first, n, last: first + (n - 1) * E, end: first + (n - 1) * E + P.rest }; }
// House of boxes: when the last box is up, when he has found his line and nothing moves any more, when his hands hit the tower, when it lies
export function tower(ph) { const P = MOVE.stack, up = P.first + (P.n[ph] - 1) * P.every[ph] + .30, lock = up + P.sight[ph], push = lock + P.lean, down = push + P.fall; return { n: P.n[ph], every: P.every[ph], first: P.first, up, lock, push, down, end: down + P.rest }; }
export const SPOT = 3.05;   // from him to his tower
export const BIG = { w: 3.4, h: 2.6, r: 2.2 };   // the box: open below
export const RING = 22.8, REACH = 19.6;   // how far Hob gets from the middle of the square during the fight (a fence of tape stands just outside it, hall_tape.js), and how far out the box can come down. The crates lie up to 21.7 out
// does the van [x, z, yaw] with its wheels at y stand between the lens e and Hob p, with some room round it? Then it is drawn see-through
export function covers([x, z, w], y, e, p) {
  const c = Math.cos(w), s = Math.sin(w), at = (q, h) => { const X = q.x - x, Z = q.z - z; return [X * c - Z * s, q.y + h - y, X * s + Z * c]; }, a = at(e, 0), b = at(p, .8), lo = [-1.9, -.9, -3], hi = [1.9, 3.1, 3]; let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) { const d = b[i] - a[i] || 1e-6, u = (lo[i] - a[i]) / d, v = (hi[i] - a[i]) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } return t0 < t1;
}
