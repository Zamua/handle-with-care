// How long each move of the Stacker takes and when it lands, for his rules (hall_cast.js) and for how he is drawn: one value for each third of the fight, or one for all
export const MOVE = { roar: 2.4, move: [1.9, 1.7, 3.4], lift: 1.1, grip: .35, aim: [1.25, 1.05, .85], slam: 1.0, contact: .5, again: .55, caught: 1.9, hot: [5.4, 5.0, 4.6], free: .8, parcel: { first: .8, every: [.7, .62, .5], n: [2, 3, 4], rest: .7 }, broom: { wind: .8, turn: [3.3, 2.9, 2.3] } };
export const BIG = { w: 3.4, h: 2.6, r: 2.2 };   // the box: open below
export const RING = 22.8, REACH = 19.6;   // how far Hob gets from the middle of the square during the fight (a fence of tape stands just outside it, hall_tape.js), and how far out the box can come down. The crates lie up to 21.7 out
// does the van [x, z, yaw] with its wheels at y stand between the lens e and Hob p, with some room round it? Then it is drawn see-through
export function covers([x, z, w], y, e, p) {
  const c = Math.cos(w), s = Math.sin(w), at = (q, h) => { const X = q.x - x, Z = q.z - z; return [X * c - Z * s, q.y + h - y, X * s + Z * c]; }, a = at(e, 0), b = at(p, .8), lo = [-1.9, -.9, -3], hi = [1.9, 3.1, 3]; let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) { const d = b[i] - a[i] || 1e-6, u = (lo[i] - a[i]) / d, v = (hi[i] - a[i]) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } return t0 < t1;
}
