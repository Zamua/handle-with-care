// Holes in a floor: a small piece without any ground, with firm ground of the same height all round it, where he would fall into the sea or out of the place. What is meant to be open (a canal, the gap between two roofs) is larger or open on a side. Walls and rails close a side too
import { Vector3, Ray, DoubleSide } from 'three';
const S = .4, OFF = .148, MOST = 60, LEAST = .6, STEP = .6, HIGH = 1.7, UP = new Vector3(0, 1, 0), DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export default async ({ game: G }) => {
  const st = G.ph.st, bvh = st.bvh, g = st.geo || bvh.geometry, A = g.attributes.position.array, ix = g.index.array, SEA = G.floorY ?? .25, DEEP = SEA - (G.sea ? .65 : 0);      // he can wade (WADE in src/sim/game.js)
  // the heights of all ground over each square
  g.computeBoundingBox(); const { min, max } = g.boundingBox, i0 = Math.floor(min.x / S) - 2, j0 = Math.floor(min.z / S) - 2, NX = Math.ceil(max.x / S) + 3 - i0, NZ = Math.ceil(max.z / S) + 3 - j0, first = new Int32Array(NX * NZ).fill(-1); let next = new Int32Array(1 << 20), high = new Float32Array(1 << 20), n = 0;
  const X = i => (i + i0) * S + OFF, Z = j => (j + j0) * S + OFF;
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t] * 3, b = ix[t + 1] * 3, c = ix[t + 2] * 3, ax = A[a], ay = A[a + 1], az = A[a + 2], ux = A[b] - ax, uy = A[b + 1] - ay, uz = A[b + 2] - az, vx = A[c] - ax, vy = A[c + 1] - ay, vz = A[c + 2] - az, ny = uz * vx - ux * vz; if (Math.abs(ny) < .5 * Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx) || Math.max(ay, A[b + 1], A[c + 1]) < SEA || !ny) continue;
    const x0 = Math.ceil((Math.min(ax, A[b], A[c]) - OFF) / S) - i0, x1 = (Math.max(ax, A[b], A[c]) - OFF) / S - i0, z0 = Math.ceil((Math.min(az, A[b + 2], A[c + 2]) - OFF) / S) - j0, z1 = (Math.max(az, A[b + 2], A[c + 2]) - OFF) / S - j0;
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const px = X(i) - ax, pz = Z(j) - az, s = (pz * vx - px * vz) / ny, q = (px * uz - pz * ux) / ny; if (s < -1e-5 || q < -1e-5 || s + q > 1.00001) continue; if (n === high.length) { const N = new Int32Array(n * 2), H = new Float32Array(n * 2); N.set(next); H.set(high); next = N; high = H; } high[n] = ay + s * uy + q * vy; next[n] = first[i * NZ + j]; first[i * NZ + j] = n++; }
  }
  const ray = new Ray(), DOWN = new Vector3(0, -1, 0), shut = (x, y, z, d, far) => { ray.origin.set(x, y, z); ray.direction.copy(d); return bvh.raycastFirst(ray, DoubleSide, 0, far); }, D = DIRS.map(([a, b]) => new Vector3(a, 0, b)), wall = (i, j, y, d) => shut(X(i), y + .75, Z(j), D[d], S);
  // is there anything to land on, or to stand on, below this height? So does a steep slope, and what is too low to go under
  const held = (k, y) => { for (let e = first[k]; e >= 0; e = next[e]) if (high[e] >= SEA && high[e] < y + HIGH) return true; return !!shut(X(Math.floor(k / NZ)), y + STEP, Z(k % NZ), DOWN, y + STEP - DEEP); };
  // inside a trunk, a hut or a rock: most ways out lead through the back of a wall. Nobody gets there
  const inside = (x, y, z) => D.filter(d => { const h = shut(x, y + .75, z, d, 40); return h && h.face.normal.dot(d) > .3; }).length > 1;
  const seen = new Map(), out = [];
  for (let i = 1; i < NX - 1; i++) for (let j = 1; j < NZ - 1; j++) for (let e = first[i * NZ + j]; e >= 0; e = next[e]) {
    const y = high[e]; if (y < SEA) continue; for (let d = 0; d < 4; d++) {
      const a = i + DIRS[d][0], b = j + DIRS[d][1], k = a * NZ + b; if (held(k, y)) continue; const L = seen.get(k); if (L?.some(h => Math.abs(h - y) < STEP)) continue;
      if (shut(X(i), y + .05, Z(j), UP, HIGH) || wall(i, j, y, d)) continue;       // no room to stand there, or no way over
      const q = [[a, b]], own = new Set([k]); let open = false, rim = 0, firm = 0; while (q.length) { const [u, w] = q.pop(); for (let f = 0; f < 4; f++) { const c = u + DIRS[f][0], v = w + DIRS[f][1], m = c * NZ + v; if (c < 0 || v < 0 || c >= NX || v >= NZ) { open = true; continue; } if (own.has(m)) continue; rim++; if (held(m, y)) { for (let r = first[m]; r >= 0; r = next[r]) if (Math.abs(high[r] - y) < STEP) { firm++; break; } continue; } if (wall(u, w, y, f)) continue; rim--; own.add(m); q.push([c, v]); } if (own.size * S * S > MOST) { open = true; break; } }
      for (const m of own) (seen.get(m) || seen.set(m, []).get(m)).push(y);
      if (open || own.size * S * S < LEAST || firm < rim * .5) continue; const mid = [...own].find(m => [1, -1, NZ, -NZ].every(o => own.has(m + o))); if (mid === undefined || inside(X(i), y, Z(j)) || inside(X(Math.floor(mid / NZ)), y, Z(mid % NZ))) continue;      // too narrow to fall through
      out.push({ at: [X(Math.floor(mid / NZ)), y, Z(mid % NZ)], what: `a hole of ${(own.size * S * S).toFixed(1)} m2 in the floor, over ${G.sea ? 'the sea' : 'nothing'}` });
    } }
  return out;
};
