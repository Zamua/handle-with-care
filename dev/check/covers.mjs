// Floors and ceilings that are drawn across his way but not solid, such as a slab over a flight of stairs: from every spot he can stand on up to the top of his head. Hats of awnings, parasols and leaves stay soft
// node dev/check/covers.mjs <places>: lists them. FIX=1 gives each the body of its drawing, as "cover" and "coverOf" in src/places/bodies.js (written anew each time); a slab over a staircase wants a hole instead, in the bake: NOT=place leaves out what belongs to the place itself
import fs from 'fs'; import * as THREE from 'three'; import { pathToFileURL } from 'url'; import reach from './reach.mjs'; import { pieces, size, body } from './pieces.mjs'; const V = THREE.Vector3, STEP = .5, HEAD = 1.55, WIDE = .8, OFTEN = 4, SOFT = /^(pine|cafe|shop|parasol|s_coat|bay|crown|head|bush)\w*$/, UP = new V(0, 1, 0), DOWN = new V(0, -1, 0);
export async function find(C) {
  const G = C.game, ph = G.ph, S = C.seen(), L = await reach({ ...C, game: G }), done = new Set(), out = [], o = new V(), q = new V();
  for (const c of L) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
    o.set(c.x + i * STEP, c.y + 1.2, c.z + j * STEP); const f = ph.ray(o, DOWN, 2.4, true); if (!f || f.back || f.n.y < .7) continue; const y = 1.2 - f.d + c.y, k = Math.round(o.x / STEP) + ' ' + Math.round(o.z / STEP) + ' ' + Math.round(y); if (done.has(k)) continue; done.add(k);
    o.y = y + .4; const h = S.hit(o, UP, HEAD - .4); if (!h || Math.abs(h.n.y) < .9 || SOFT.test(S.name(h)) || ph.ray(o, UP, h.d + .5, false)) continue;
    // wide enough to be a floor, and nothing solid just beside it at the same height
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => { const g = S.hit(q.set(o.x + a * WIDE / 2, o.y, o.z + b * WIDE / 2), UP, HEAD); return g && Math.abs(g.p.y - h.p.y) < .25; })) continue;
    const name = S.name(h), e = out.find(e => e.name === name && Math.hypot(e.at[0] - o.x, e.at[2] - o.z) < 9 && Math.abs(e.top - h.p.y) < .6); if (e) { e.n++; e.all.push(h.p.clone()); } else out.push({ at: [o.x, y, o.z], top: h.p.y, p: h.p.clone(), own: h.own, which: h.which, name, n: 1, all: [h.p.clone()] });
  }
  return out.filter(e => e.n >= OFTEN).sort((a, b) => b.n - a.n);
}
export default async C => (await find(C)).map(q => ({ at: q.at, what: `${q.name === 'place' ? 'a floor' : q.name} drawn across his way at ${q.top.toFixed(1)}, not solid` }));
const FILE = 'src/places/bodies.js', read = () => JSON.parse(fs.readFileSync(FILE, 'utf8').slice(15)), write = D => fs.writeFileSync(FILE, 'export default ' + '{\n' + Object.entries(D).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
// the drawn piece a point lies on
const under = (lists, p) => { let best = null; const t3 = new THREE.Triangle(), c = new V(); for (const T of lists) for (const t of T) { t3.set(...t); t3.closestPointToPoint(p, c); const d = c.distanceTo(p); if (d < (best?.d ?? .05)) best = { d, T }; } return best?.T; };
function fix(C, L) {
  const place = new Set(), kinds = {}, parts = new Map(), J = C.J, get = (k, c) => parts.get(k) || parts.set(k, (s => pieces(s.v, s.I))(C.shape(c))).get(k), solid = T => body(T, size(T)[0] > 6);
  for (const e of L) for (const p of e.all) { if (!e.own) { const near = J.chunks.filter(c => !c.leaf && !c.far && !c.own && p.toArray().every((v, j) => v > c.lo[j] - .3 && v < (c.hi?.[j] ?? c.lo[j] + c.e) + .3)), T = under(near.flatMap(c => get(c, c)), p); if (T) place.add(T); continue; }
    const k = J.kinds[e.own - 1]; if (!k) continue; const m = C.arr(Float32Array, k.m).subarray(e.which * 12, e.which * 12 + 12), q = p.clone().applyMatrix4(new THREE.Matrix4().set(...m, 0, 0, 0, 1).invert()), T = under(get(k, k.lods.find(l => l.i[1] / 3 * k.n < 4e5) || k.lods.at(-1)), q); if (T) (kinds[k.name] ??= new Set()).add(T); }
  return { cover: [...place].flatMap(solid), coverOf: Object.fromEntries(Object.entries(kinds).map(([k, S]) => [k, [...S].flatMap(solid)])) };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ids = process.argv.slice(2), FIX = process.env.FIX; if (FIX) { const D = read(); for (const id of ids) if (D[id]) { delete D[id].cover; delete D[id].coverOf; } write(D); }
  const { load } = await import('./load.mjs'); for (const id of ids) { const C = load(id), L = await find(C); console.log(id, L.length); for (const q of L) console.log('  ', q.at.map(v => v.toFixed(1)).join(' ').padEnd(22), 'at', q.top.toFixed(2), q.name.padEnd(8), q.n); if (FIX && L.length) { const F = fix(C, L.filter(q => q.name !== process.env.NOT)), D = read(); Object.assign(D[id] ??= {}, F); write(D); console.log('  closed with', F.cover.length / 9, 'triangles and', Object.entries(F.coverOf).map(([k, b]) => `${k} ${b.length / 9}`).join(', ')); } } process.exit(0);
}
