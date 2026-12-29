// Ways into closed things: drawn walls within his reach with nothing solid in or behind them, that lead into a house, a rock or a tank (gable ends over a wall, rocks that were only drawn). The other way round than hollow.mjs, which walks: this one looks at every drawn wall, also from roofs and ledges. dev/burgle.mjs is the proof by trying.
// node dev/check/open.mjs <places>: lists them. FIX=1 closes them: a rock gets its hull, of a wall the open triangles become solid, as "open" in src/places/bodies.js (written anew each time)
import fs from 'fs'; import { spawnSync } from 'child_process'; import * as THREE from 'three'; import { pathToFileURL } from 'url'; import reach from './reach.mjs'; import { pieces, size, body } from './pieces.mjs'; const V = THREE.Vector3, FILE = 'src/places/bodies.js', DEEP = 1.3, NEAR = 2, AREA = .8, BIG = 30, SKIP = { wood: 1, cloud: 1 };   // only the frames of the market's parasols, and balloons and curtains, which stay soft
const CLIFF = { snow: p => p[0] < -35 && p[1] > 140 };   // the crags beside the summit are scenery: made solid, he gets up on them and stands among more of it
export async function find(C) {
  const G = C.game, S = C.seen(), L = await reach({ ...C, game: G }), cell = new Map(), key = (x, z) => x * 1e4 + z, out = [], t3 = new THREE.Triangle(), q = new V(), n = new V(), o = new V(), back = new V(); for (const c of L) { const k = key(Math.floor(c.x / 3), Math.floor(c.z / 3)); (cell.get(k) || cell.set(k, []).get(k)).push(c); }
  const near = p => { const X = Math.floor(p.x / 3), Z = Math.floor(p.z / 3); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const c of cell.get(key(X + i, Z + j)) || []) if (p.y > c.y - .5 && p.y < c.y + 3.6 && Math.hypot(c.x - p.x, c.z - p.z) < NEAR) return true; return false; };
  const cut = t => { const l = [t[0].distanceTo(t[1]), t[1].distanceTo(t[2]), t[2].distanceTo(t[0])], i = l.indexOf(Math.max(...l)); if (l[i] < 1.2) return [t]; const a = t[i], b = t[(i + 1) % 3], c = t[(i + 2) % 3], m = a.clone().add(b).multiplyScalar(.5); return [...cut([a, m, c]), ...cut([m, b, c])]; };
  const way = u => { q.copy(u[0]).add(u[1]).add(u[2]).divideScalar(3); return near(q) && G.ph.st.bvh.closestPointToPoint(q).distance > .3 && !G.ph.ray(o.copy(q).addScaledVector(n, .1), back.copy(n).negate(), DEEP, false) && S.within(o.copy(q).addScaledVector(n, -.45)) > 4; };
  for (const c of C.J.chunks) { if (c.leaf || c.far || c.own) continue; const s = C.shape(c), I = s.I.filter((_, i) => s.layer(s.I[i - i % 3]) !== 43); /* lit pictures hang a few cm in front of a board, which counts itself */ if (!I.length) continue; for (const T of pieces(s.v, I)) {
    const z = size(T); if (z[0] < 1 || z[1] < .6 || z[0] > BIG) continue; let open = 0, all = 0; const bad = [];
    for (const t of T) { t3.set(...t); t3.getNormal(n); const A = t3.getArea(); all += A; if (n.y > .35 || A < .02) continue; const sub = cut(t), k = sub.filter(way).length; if (k) { open += A * k / sub.length; bad.push(t); } }
    if (open > AREA && !CLIFF[C.id]?.(new THREE.Box3().setFromPoints(bad.flat()).getCenter(new V()).toArray())) { const at = new THREE.Box3().setFromPoints(bad.flat()).getCenter(new V()); out.push({ at: at.toArray(), z, open, all, T, bad, rock: z[2] > .6 && z[0] < 13 && T.length < 260 && open > all * .06 }); }
  } }
  return out.sort((a, b) => b.open - a.open);
}
export default async C => SKIP[C.id] ? [] : (await find(C)).map(q => ({ at: q.at, what: `open wall, ${q.open.toFixed(1)} m2: he gets inside` }));
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fix = process.env.FIX, round = +(process.env.ROUND || 0), read = () => JSON.parse(fs.readFileSync(FILE, 'utf8').slice(15)), write = D => fs.writeFileSync(FILE, 'export default ' + '{\n' + Object.entries(D).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n'), ids = process.argv.slice(2).filter(id => !SKIP[id]), more = [];
  if (fix && !round) { const D = read(); for (const id of ids) if (D[id]) delete D[id].open; write(D); }
  // the bodies are read when load.mjs is, so each round is a process of its own
  const { load } = await import('./load.mjs'); for (const id of ids) { const L = await find(load(id)); console.log(id, L.length, 'open,', L.reduce((a, b) => a + b.open, 0).toFixed(0), 'm2'); for (const q of L.slice(0, +(process.env.N || 20))) console.log('  ', q.at.map(v => v.toFixed(1)).join(' ').padEnd(22), q.z.map(v => v.toFixed(1)).join(' ').padEnd(16), q.open.toFixed(1), 'of', q.all.toFixed(0), q.rock ? 'rock' : 'wall');
    if (fix && L.length) { const D = read(), me = D[id] ??= {}; me.open = [...me.open || [], ...L.flatMap(q => q.rock ? body(q.T, round > 0) : body(q.bad, true))]; write(D); more.push(id); console.log('  closed with', me.open.length / 9, 'triangles'); } }
  // closing one way can show the next, and what the hull of a rock left open gets its own triangles
  if (more.length && round < 2) spawnSync(process.execPath, [process.argv[1], ...more], { env: { ...process.env, ROUND: String(round + 1) }, stdio: 'inherit' });
  process.exit(0);
}
