// Hob's house comes loose: it trembles, tears free, slides down its lane over the ground, through the railing, tips over the edge and falls. Worked out once, asked by the second, so that it always moves the same
import * as THREE from 'three'; const { sin, cos, min, max } = Math;
// its middle on the floor where it stands, and the edge of the ground
export const HOME = [50, 44, -69], EDGE = -42, FRONT = 5.4;
const SHAKE = .5, ACC = 1.25, FAST = 2, V = 5, WAY = EDGE - HOME[2], REACH = 4.4, G = 9.8, H = 1 / 120, T0 = SHAKE + FAST + (WAY - ACC * FAST * FAST) / V, L = [];
for (let d = 0, v = V, a = 0, w = 0, y = 0, z = 0, vy = 0, vz = 0, free = false; L.length < 600;) {
  if (!free) { w += G * d / (10 + d * d) * H; v += G * sin(a) * H; a += w * H; d += v * H; const Y = -sin(a) * d, Z = cos(a) * d; vy = (Y - y) / H; vz = (Z - z) / H; y = Y; z = Z; free = d > REACH; } else { vy -= G * H; y += vy * H; z += vz * H; a += w * H; }
  L.push([y, z, a]);
}
// the seconds at which its front reaches the railing, and at which nothing holds it any more
export const RAIL = SHAKE + FAST + (WAY - FRONT - ACC * FAST * FAST) / V, FREE = T0 + L.findIndex(([y, z]) => Math.hypot(y, z) > REACH) * H;
export function loose(t, o = {}) {
  const u = t - SHAKE; o.x = HOME[0]; o.y = HOME[1]; o.z = HOME[2]; o.tip = o.roll = 0; if (t <= 0) return o; if (t < T0) { const k = min(1, t * 3) * (u > 0 ? .55 : 1); o.z += u < 0 ? 0 : u < FAST ? ACC * u * u : ACC * FAST * FAST + V * (u - FAST); o.y += Math.abs(sin(t * 31)) * .05 * k; o.roll = sin(t * 23) * .008 * k; o.tip = sin(t * 27) * .005 * k; return o; }
  const i = (t - T0) / H, [a, b] = [L[min(599, Math.floor(i))], L[min(599, Math.floor(i) + 1)]], k = i % 1; o.y += a[0] + (b[0] - a[0]) * k; o.z = EDGE + a[1] + (b[1] - a[1]) * k; o.tip = a[2] + (b[2] - a[2]) * k; return o;
}
const O = {}, M = new THREE.Matrix4(), E = new THREE.Euler(), BACK = new THREE.Matrix4().makeTranslation(-HOME[0], -HOME[1], -HOME[2]);
export const moved = t => { loose(t, O); return M.makeRotationFromEuler(E.set(O.tip, 0, O.roll)).setPosition(O.x, O.y, O.z).clone().multiply(BACK); };
