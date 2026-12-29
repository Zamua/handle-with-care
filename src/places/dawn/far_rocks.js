// The big old rocks far out (group 'far' in bake/quay.py): only a picture in the .bin, so here is how wide each one is at the waterline: middle x, z, and its radius all round (48 steps from +z over +x)
const { hypot, atan2, floor, PI } = Math;
export const ROCKS = [
  [427,164,[88, 88, 91, 90, 84, 74, 75, 79, 79, 72, 80, 85, 85, 85, 83, 87, 90, 91, 90, 87, 80, 80, 81, 81, 78, 78, 79, 90, 94, 92, 101, 106, 105, 98, 107, 118, 118, 115, 107, 107, 106, 98, 86, 75, 71, 73, 73, 75]],
  [570,-74,[116, 125, 131, 136, 137, 138, 137, 132, 135, 136, 153, 163, 164, 157, 144, 133, 122, 114, 103, 109, 118, 119, 121, 124, 126, 126, 126, 125, 128, 135, 150, 163, 169, 164, 133, 110, 115, 117, 125, 131, 125, 126, 119, 109, 106, 105, 107, 109]],
  [369,-324,[98, 103, 107, 107, 108, 117, 117, 116, 117, 117, 117, 113, 108, 114, 117, 118, 122, 119, 112, 108, 108, 106, 106, 105, 101, 101, 102, 112, 118, 126, 126, 121, 131, 136, 139, 158, 156, 138, 125, 110, 87, 87, 87, 88, 93, 94, 92, 92]],
  [130,526,[109, 120, 119, 112, 107, 111, 111, 111, 111, 109, 132, 141, 144, 143, 137, 129, 124, 124, 129, 128, 119, 110, 105, 104, 108, 107, 108, 112, 118, 126, 129, 130, 131, 135, 138, 143, 147, 146, 139, 128, 112, 84, 84, 88, 90, 96, 106, 107]],
  [-153,524,[79, 90, 89, 84, 80, 83, 83, 83, 83, 84, 85, 85, 87, 91, 92, 92, 85, 80, 77, 69, 74, 76, 76, 79, 81, 82, 88, 101, 105, 108, 107, 101, 98, 95, 97, 92, 102, 107, 109, 105, 102, 98, 94, 92, 82, 73, 67, 67]],
  [648,335,[84, 94, 97, 102, 104, 102, 98, 92, 96, 97, 105, 115, 118, 106, 105, 105, 105, 104, 99, 95, 90, 87, 88, 89, 91, 95, 98, 105, 117, 118, 119, 118, 114, 114, 109, 112, 112, 115, 115, 99, 95, 92, 89, 90, 85, 76, 80, 85]]
];
const wide = (L, a) => { const n = L.length, t = ((a / (2 * PI)) % 1 + 1) % 1 * n - .5, i = floor(t), k = t - i; return L[(i + n) % n] * (1 - k) + L[(i + 1) % n] * k; };
// how far a spot is from the nearest rock, and which way is out of it. Less than 0: inside
export function rockAt(x, z, o = {}) { o.d = 1e9; for (const [X, Z, L] of ROCKS) { const a = x - X, b = z - Z, l = hypot(a, b) || 1, d = l - wide(L, atan2(a, b)); if (d < o.d) { o.d = d; o.x = a / l; o.z = b / l; } } return o; }
// the board glides along them: it only loses the pace straight at the rock
const O = {};
export function alongRocks(B) { const p = B.pos, v = B.vel; if (p.x < 200 && p.z < 350) return; const o = rockAt(p.x, p.z, O); if (o.d > 1.2) return; const e = .5, R = O.d, dx = rockAt(p.x + e, p.z, {}).d - R, dz = rockAt(p.x, p.z + e, {}).d - R, l = hypot(dx, dz) || 1, nx = dx / l, nz = dz / l, u = v.x * nx + v.z * nz; if (u < 0) { v.x -= nx * u; v.z -= nz * u; } p.x += nx * (1.2 - R); p.z += nz * (1.2 - R); }
