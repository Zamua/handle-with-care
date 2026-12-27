// Where a place ends: lines on the ground that he cannot cross outwards, only back in. Something he can see stands there: a wall, or a fence that src/gfx/fence.js puts up where a point says so.
// place.edges: [[x, z, what], ...] each. what: 1 = put up a fence from here to the next point, 2 = something not solid stands there already. The inside is to the left on a map with x to the right and z down, walking from point to point
const { hypot, min, max } = Math, R = .36;
export const sides = edges => (edges || []).flatMap(L => L.slice(1).map(([x, z], i) => { const [a, b, fence] = L[i], l = hypot(x - a, z - b), dx = (x - a) / l, dz = (z - b) / l; return { a, b, x, z, l, dx, dz, nx: dz, nz: -dx, fence: fence === 1, seen: !!fence }; }));
export const off = (s, x, z) => (x - s.a) * s.nx + (z - s.b) * s.nz, along = (s, x, z) => (x - s.a) * s.dx + (z - s.b) * s.dz;
// the first line between two points, from the inside out
export const crossed = (S, x0, z0, x1, z1) => S.find(s => { const p = off(s, x0, z0), q = off(s, x1, z1); if (p < 0 || q >= 0) return false; const k = p / (p - q), u = along(s, x0 + (x1 - x0) * k, z0 + (z1 - z0) * k); return u >= 0 && u <= s.l; });
export function hold(S, H, x0, z0) {
  const p = H.pos, v = H.vel; for (let n = 0; n < 2; n++) for (const s of S) { const d = off(s, p.x, p.z); if (d >= R || off(s, x0, z0) < 0) continue; const u = along(s, p.x, p.z); if (u < -R || u > s.l + R) continue; p.x += s.nx * (R - d); p.z += s.nz * (R - d); const o = v.x * s.nx + v.z * s.nz; if (o < 0) { v.x -= o * s.nx; v.z -= o * s.nz; } }
}
