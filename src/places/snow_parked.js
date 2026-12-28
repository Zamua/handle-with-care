// The wagons that are left standing at the top, beside the station and the turntable: where they stand (snow.js draws them there) and what is solid of them (sim/bodies.js), so that he runs into them and over them
// CARS: which piece, how far behind the engine, and round which middle it was built. PARK: how far up the line the wagons end, UP: a deck over the rails, BOGIE: how far the bogies are from the middle
export const CARS = [['flat', 12, 1000, 0], ['car1a', 26.4, 100, 400], ['car2a', 40.8, 200, 400], ['car1b', 55.2, 100, 400], ['car2b', 69.6, 200, 400]], PARK = 180, UP = 2.9, BOGIE = 4.4;
const { hypot, sin, cos, PI } = Math;
// seen from the middle of a deck, z along the wagon, as bake/snow_train.py and bake/snow_climb.py build them
const F = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
const hull = (p, faces) => faces.flatMap(f => f.slice(2).flatMap((c, i) => [p[f[0]], p[f[i + 1]], p[c]]));
const box = (x, y, z, w, h, d) => { const p = [...Array(8)].map((_, i) => [x + (i & 1 ? w : -w) / 2, y + (i >> 1 & 1) * h, z + (i >> 2 ? d : -d) / 2]); return hull(p, F.map(([a, b, c, e]) => [a, e, c, b])); };
const deck = [...box(0, -.5, 0, 6.4, .5, 13), ...box(0, -1.1, 0, 3.2, .62, 12.4), ...[-1, 1].flatMap(s => box(0, -2.56, s * 3.3, 5.6, 1.7, 3.7))];
// a house across the wagon: w along it, d across, h to the eaves
const walls = (w, d, h) => box(0, 0, 0, d + .06, h, w + .06);
const hip = (w, d, h) => { const e = .45, H = d * .36, k = (w - d) / 2, X = d / 2 + e, Z = w / 2 + e, p = [[-X, h, -Z], [X, h, -Z], [X, h, Z], [-X, h, Z], [0, h + H, -k], [0, h + H, k], [-X, h - .12, -Z], [X, h - .12, -Z], [X, h - .12, Z], [-X, h - .12, Z]]; return hull(p, [[1, 0, 4], [2, 1, 4, 5], [3, 2, 5], [0, 3, 5, 4], [6, 7, 8, 9], [0, 1, 7, 6], [1, 2, 8, 7], [2, 3, 9, 8], [3, 0, 6, 9]]); };
const barrel = (w, d, h) => { const R = w / 2 + .05, X = d / 2 + .1, n = 14, y = h + .25, L = box(0, h, 0, d + .3, .25, w + .3), at = (x, i) => [x, y + sin(PI * i / n) * R * .55, cos(PI * i / n) * R]; for (let i = 0; i < n; i++) L.push(at(X, i), at(-X, i), at(-X, i + 1), at(X, i), at(-X, i + 1), at(X, i + 1), [X, y, 0], at(X, i), at(X, i + 1), [-X, y, 0], at(-X, i + 1), at(-X, i)); return L; };
const FORM = {
  flat: [...deck, ...box(0, 0, -5.4, 5.6, 1.1, 1.4), ...[[-2.2, 3.9], [-1.9, 5.2], [2.3, 4.6]].flatMap(([x, z]) => box(x, 0, z, 1.1, .95, 1.1))],
  car1: [...deck, ...walls(9, 5.6, 5), ...hip(9, 5.6, 5), ...box(-.67, 5.4, -2.52, .8, 2.7, .8)], car2: [...deck, ...walls(10, 5.6, 4.6), ...barrel(10, 5.6, 4.6)],
};
// pts: the line up to the turntable (entity `climb`). Gives corners in metres, nine numbers to a triangle
export function parked(pts) {
  const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2])); const on = s => { let i = 0; while (i < S.length - 2 && S[i + 1] < s) i++; const k = (s - S[i]) / (S[i + 1] - S[i]); return [0, 1, 2].map(j => pts[i][j] + (pts[i + 1][j] - pts[i][j]) * k); }, out = [];
  for (const [name, d] of CARS) {
    const p = on(PARK - d + BOGIE), q = on(PARK - d - BOGIE), a = Math.atan2(p[0] - q[0], p[2] - q[2]) + PI, s = sin(a), c = cos(a), m = p.map((v, i) => (v + q[i]) / 2);   // up here the line is level
    for (const [x, y, z] of FORM[name.slice(0, 4)]) out.push(m[0] + x * c + z * s, m[1] + UP + y, m[2] - x * s + z * c);
  }
  return out;
}
