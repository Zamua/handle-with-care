// The rails without a picture. Goes along every rail in small steps and looks whether Hob, standing on it or jumping on it, goes through anything that is drawn, solid or moving, and whether the rail itself, or what it hangs from, goes through anything. Gives back what is wrong, one entry for each stretch
import { Vector3 } from 'three'; import { fence } from './load.mjs';
const TYPES = [Uint8Array, Uint16Array, null, Uint32Array], STEP = .25;
// the room he needs: half as wide as his shoulders with his arms in, from just over the rail to his gills, and what a jump adds
const BODY = { w: .42, lo: .16, up: 2.0, jump: 1.42 }, f1 = v => (+v).toFixed(1);
const reader = (B, J) => { const o = 4 + B.readUInt32LE(0); return (T, [at, len, s]) => { const a = new T(len), w = a.BYTES_PER_ELEMENT, src = o + at; if (!s) { Buffer.from(a.buffer).set(B.subarray(src, src + len * w)); return a; } const x = new TYPES[w - 1](a.buffer), m = len / s; let q = 0; for (let c = 0; c < s; c++) for (let i = 0, v = 0, k = c; i < m; i++, q++, k += s) { let d = B[src + q]; for (let j = 1; j < w; j++) d |= B[src + q + j * len] << 8 * j; v = v + ((d >>> 1) ^ -(d & 1)) | 0; x[k] = v; } return a; }; };
// does a triangle touch a box that lies along the rail? T: nine numbers in the box's own directions, h: half its size
const touch = (T, h) => {
  for (let k = 0; k < 3; k++) if (Math.min(T[k], T[k + 3], T[k + 6]) > h[k] || Math.max(T[k], T[k + 3], T[k + 6]) < -h[k]) return false;
  const E = [0, 3, 6].map(i => { const j = (i + 3) % 9; return [T[j] - T[i], T[j + 1] - T[i + 1], T[j + 2] - T[i + 2]]; }), n = [E[0][1] * E[1][2] - E[0][2] * E[1][1], E[0][2] * E[1][0] - E[0][0] * E[1][2], E[0][0] * E[1][1] - E[0][1] * E[1][0]], L = [n];
  for (const e of E) L.push([0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]);
  for (const a of L) { const r = h[0] * Math.abs(a[0]) + h[1] * Math.abs(a[1]) + h[2] * Math.abs(a[2]), p = [0, 3, 6].map(i => T[i] * a[0] + T[i + 1] * a[1] + T[i + 2] * a[2]); if (Math.min(...p) > r || Math.max(...p) < -r) return false; } return true;
};
// what holds the rail up touches it, of course: of drawn things only what sticks out on both sides counts as going through
export default async ({ J, P, buf, game: G }) => {
  const arr = reader(Buffer.isBuffer(buf) ? buf : Buffer.from(buf.buffer || buf, buf.byteOffset || 0, buf.byteLength)), out = []; const Rail = G.rails[0]?.constructor, RAILS = [...G.rails, ...(P.more || []).flatMap(e => e.k === 'grinds' && Rail ? e.L.map((l, i) => new Rail(Array.from({ length: (l.length - 1) / 3 }, (_, j) => l.slice(1 + j * 3, 4 + j * 3)), 'long' + i)) : [])]; if (!RAILS.length) return out;
  // everything drawn that is within reach of a rail, and everything solid, in a grid of two metres
  const grid = new Map(), key = (x, y, z) => (x + 1024) * 4194304 + (y + 1024) * 2048 + z + 1024, C = 2, want = new Set(), fl = v => Math.floor(v / C); for (const r of RAILS) for (const p of r.pt) for (let x = -2; x < 3; x++) for (let y = -1; y < 4; y++) for (let z = -2; z < 3; z++) want.add(key(fl(p.x) + x, fl(p.y) + y, fl(p.z) + z));
  const T = [], add = (v, what) => { const lo = [0, 1, 2].map(k => fl(Math.min(v[k], v[k + 3], v[k + 6]))), hi = [0, 1, 2].map(k => fl(Math.max(v[k], v[k + 3], v[k + 6]))); let i = -1; for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const c = key(x, y, z); if (!want.has(c)) continue; if (i < 0) { i = T.length; T.push({ v, what }); } let a = grid.get(c); if (!a) grid.set(c, a = []); a.push(i); } };
  const mesh = (c, lo, e, what, M) => { const p = arr(Uint16Array, c.p), I = arr(c.big ? Uint32Array : Uint16Array, c.i), s = e / 65535, q = new Float64Array(p.length / 4 * 3); for (let i = 0, j = 0; i < p.length; i += 4, j += 3) { const x = p[i] * s + lo[0], y = p[i + 1] * s + lo[1], z = p[i + 2] * s + lo[2]; if (M) for (let k = 0; k < 3; k++) q[j + k] = M[k * 4] * x + M[k * 4 + 1] * y + M[k * 4 + 2] * z + M[k * 4 + 3]; else { q[j] = x; q[j + 1] = y; q[j + 2] = z; } } for (let i = 0; i < I.length; i += 3) { const v = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v.push(q[I[i + a] * 3 + b]); add(v, what); } };
  for (const c of J.chunks) if (!c.far && !c.tower && !c.own) mesh(c, c.lo, c.e, c.leaf ? 'leaves' : 'drawn');
  for (const k of J.kinds || []) { const m = arr(Float32Array, k.m), l = k.lods[0], [e, ...lo] = l.at; for (let i = 0; i < k.n; i++) mesh(l, lo, e, k.name, m.subarray(i * 12, i * 12 + 12)); }
  for (const { v, I } of fence(G.ph, P.edges)) for (let i = 0; i < I.length; i += 3) add([0, 1, 2].flatMap(k => [...v.subarray(I[i + k] * 3, I[i + k] * 3 + 3)]), 'fence');
  { const p = arr(Float32Array, J.col.p); for (let i = 0; i < p.length; i += 9) add([...p.subarray(i, i + 9)], 'solid'); }
  // what touches a box round m: side across, up, and along n
  const box = (m, n, h, skip) => { const y = new Vector3(0, 1, 0), a = new Vector3().crossVectors(y, n).normalize(), u = new Vector3().crossVectors(n, a), R = Math.hypot(...h), hit = new Set(), seen = new Set(); for (let x = fl(m.x - R); x <= fl(m.x + R); x++) for (let Y = fl(m.y - R); Y <= fl(m.y + R); Y++) for (let z = fl(m.z - R); z <= fl(m.z + R); z++) for (const i of grid.get(key(x, Y, z)) || []) { if (seen.has(i)) continue; seen.add(i); const { v, what } = T[i], q = []; for (let k = 0; k < 9; k += 3) { const X = v[k] - m.x, Z = v[k + 2] - m.z, V = v[k + 1] - m.y; q.push(X * a.x + V * a.y + Z * a.z, X * u.x + V * u.y + Z * u.z, X * n.x + V * n.y + Z * n.z); } if (!skip?.(v, what) && touch(q, h)) hit.add(what); } return hit; };
  // doors, lifts, cranes, houses under way: where they are over two minutes
  const none = { f: null, p: new Vector3() }, z0 = new Vector3(), moves = []; { const H = G.hero, at = H.pos.clone(); for (let t = 0; t < 120; t += 1 / 30) { G.foes.length = 0; G.fight = null; H.hp = 50; H.put(at.x, at.y + .05, at.z, 0); try { G.step(1 / 30, { x: 0, z: 0, face: 0 }, none, z0); } catch { break; } for (const m of G.ph.movers) if (m.on && !m.crate) { let o = moves.find(o => o.m === m); if (!o) moves.push(o = { m, L: [] }); const l = o.L.at(-1); if (!l || l.p.distanceToSquared(m.pos) > .01 || Math.abs(l.yaw - m.yaw) > .01 || m.q) o.L.push({ p: m.pos.clone(), yaw: m.yaw, q: m.q?.clone() }); } } }
  const mover = c => { for (const { m, L } of moves) for (const l of L) { if (l.p.distanceToSquared(c) > (m.r + 2) ** 2) continue; const q = m.pos.clone(), y = m.yaw, k = m.q?.clone(); m.pos.copy(l.p); m.yaw = l.yaw; if (l.q) m.q.copy(l.q); const h = m.on && m.has(c, .3); m.pos.copy(q); m.yaw = y; if (k) m.q.copy(k); if (h) return 'moving ' + m.id; } return null; };
  for (const r of RAILS) {
    const bads = []; for (let s = .1; s < r.len - .1; s += STEP) {
      const p = r.at(s), n = r.dir(s), flat = new Vector3(n.x, 0, n.z).normalize(), jump = r.free ? 0 : BODY.jump, hi = BODY.up, mid = (BODY.lo + hi) / 2, near = v => { for (let k = 0; k < 9; k += 3) if (r.near(new Vector3(v[k], v[k + 1], v[k + 2])).d > .5) return false; return true; }, own = v => { const o = [0, 3, 6].map(k => (v[k] - p.x) * flat.z - (v[k + 2] - p.z) * flat.x); return Math.min(...o) > -.6 || Math.max(...o) < .6; }, b = new Set();
      for (const w of box(p.clone().setY(p.y + mid), flat, [BODY.w, (hi - BODY.lo) / 2, .15], near)) b.add('body:' + w);
      for (const w of box(p.clone().setY(p.y + hi + jump / 2), flat, [BODY.w * .8, jump / 2 + .01, .15], near)) b.add('jump:' + w);
      for (const w of box(p.clone().setY(p.y - .06), n, [.09, .09, .13], (v, w) => w === 'solid' ? near(v) : w !== 'fence' && own(v))) b.add('rail:' + w);
      for (const y of [.5, 1.1, 1.7]) { const w = mover(p.clone().setY(p.y + y)); if (w) b.add('body:' + w); } for (const c of G.crates) if (c.m.has(p.clone().setY(p.y + 1), .35)) b.add('crate');
      if (b.size) { const w = [...b].sort().join(', '), l = bads.at(-1); if (l && s - l.b < 1) { l.b = s; for (const q of b) l.w.add(q); } else bads.push({ a: s, b: s, w: b, p, e: p }); bads.at(-1).e = p; }
    }
    // what it hangs from: lines from place to place, given with the rail. Only the last end may touch something
    const e = J.ents.find(e => e.k === 'rail' && e.id === r.id); for (const L of e?.rods || []) for (let i = 0; i + 1 < L.length; i++) { const a = new Vector3(...L[i]), b = new Vector3(...L[i + 1]), d = b.clone().sub(a), l = d.length(); d.divideScalar(l); const h = G.ph.ray(a, d, l - (i + 2 === L.length ? .12 : 0), true); if (h) bads.push({ a: 0, b: 0, w: new Set(['rod:solid']), p: h.p, e: h.p }); }
    for (const q of bads) out.push({ at: [q.p.x, q.p.y, q.p.z], what: `rail ${r.id}, ${f1(q.a)} to ${f1(q.b)} of ${f1(r.len)} m: ${[...q.w].join(', ')}` });
  }
  return out;
};
