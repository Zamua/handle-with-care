// Everybody who walks, sits or stands about: does anyone go through a wall, a post or a thing, stand in the air or sink into the ground?
import fs from 'fs'; import esbuild from 'esbuild'; import * as T from 'three';
const { sin, cos, min, abs, hypot, round, PI } = Math, V3 = T.Vector3, DOWN = new V3(0, -1, 0), r1 = L => L.map(v => round(v * 10) / 10);
// the crowd as the page puts it up, with a page of paper
export async function crowd(id, G) {
  class El { constructor() { this.style = {}; this.classList = { contains: () => true }; } getContext() { return new Proxy({}, { get: (o, k) => k in o ? o[k] : () => { }, set: (o, k, v) => (o[k] = v, true) }); } append() { } remove() { } }
  globalThis.document ??= { createElement: () => new El(), createElementNS: () => new El(), body: new El() }; globalThis.innerWidth ??= 844; globalThis.innerHeight ??= 390; globalThis.createImageBitmap ??= async () => ({ width: 4, height: 4, close() { } });
  const OUT = `/tmp/checkpeople${process.pid}.mjs`; await esbuild.build({ stdin: { contents: `export * as THREE from 'three'; export { People, ground } from './src/gfx/people.js'; export { readModels, unpack } from './src/gfx/model.js'; import { PLACES } from './src/places/index.js'; export const place = PLACES['${id}'];`, resolveDir: '.' }, bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'error' });
  const { THREE, People, ground, readModels, unpack, place } = await import(OUT); fs.rmSync(OUT); if (!place.people) return null; await unpack; for (const f of ['people', 'models']) { const B = fs.readFileSync(`public/${f}.bin`); readModels(B.buffer.slice(B.byteOffset, B.byteOffset + B.length)); }
  const R = { qn: 'low', q: { aniso: 1 }, scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(60, 2, .1, 4000), fr: null, r: { initTexture() { } }, addCaster() { }, dropCaster() { } }; const P = new People(R, G, place.people, { voices: null, audio: null, busy: () => false }); P.ground = ground; return P;
}
const OPEN = /^(curb|puddle|rug|leafs?)/;
// the ring children run after each other
export const round_ = (G, c, [x, y, z]) => { const L = []; for (let w = 0; w < PI * 2; w += .4 / c.r) { const k = c.r * (1 + .16 * sin(w * 3)), X = x + sin(w) * k, Z = z + cos(w) * k * (c.oval || 1), h = G.ph.ray(new V3(X, y + 1.4, Z), DOWN, 2.4, true); L.push([X, h ? h.p.y : y, Z]); } return L; };
export const streets = G => { G.step(1 / 30, { x: 0, z: 0, face: 0 }, { f: null, p: new V3() }, new V3()); return G.city.life; };
export const feel = S => { const a = new V3(), b = new V3();
  // how many of eight lines from his middle outwards are cut, at the knee, the hip and the head
  const body = (x, y, z, r, L) => { let n = 0, by = {}; for (const k of L) for (let i = 0; i < 8; i++) { const t = i * PI / 4; a.set(x, y + k, z); b.set(x + sin(t) * r, y + k, z + cos(t) * r); const h = S.cross(a, b); if (h && !OPEN.test(S.name(h))) { n++; by[S.name(h)] = 1; } } if (S.within(a.set(x, y + L.at(-1), z)) > 4) { n += 8; by.inside = 1; } return [n, Object.keys(by).join(', ')]; };
  const ground = (x, y, z) => { const h = S.hit(a.set(x, y + 1, z), DOWN, 4); return h ? h.p.y - y : -9; };
  const bad = (x, y, z) => { const [n, by] = body(x, y, z, .16, [.5, .95, 1.4]), g = ground(x, y, z); return n > 1 ? 'goes into ' + by : g < -.45 ? 'in the air' : g > .45 ? 'in the ground' : null; };
  const badly = (clip, x, y, z) => { const sit = clip === 'sit', [n, by] = body(x, y, z, .16, sit ? [1.1, 1.45] : [.5, .95, 1.4]); if (n > 1) return `goes into ${by}`; if (sit || clip === 'swim') return null; const g = ground(x, y, z); return abs(g) > .3 ? g < 0 ? `stands ${(-g).toFixed(1)} m in the air` : `sinks in by ${g.toFixed(1)} m` : null; };
  return { body, ground, bad, badly };
};
export default async ({ id, J, fresh, seen }) => {
  const G = fresh(), out = [], { bad, badly } = feel(seen());
  const say = (who, x, y, z, what) => out.push({ at: r1([x, y, z]), what: `${who} ${what}` });
  const stand = (who, clip, x, y, z) => { const w = badly(clip, x, y, z); if (w) say(who, x, y, z, `(${clip}) ${w}`); };
  // a way: spots close together. Only what is bad for a while or badly
  const way = (who, L) => { let q = null; const end = () => { if (q && q.m > .3) say(who, ...q.p, `on their way ${q.m.toFixed(1)} m long: ${[...q.by].join(', ')}`); q = null; }; for (const [x, y, z] of L) { const w = bad(x, y, z); if (!w) { if (q && ++q.gap > 3) end(); continue; } q ??= { p: [x, y, z], m: 0, by: new Set(), l: [x, z], gap: 0 }; q.gap = 0; q.by.add(w); q.m += hypot(x - q.l[0], z - q.l[1]); q.l = [x, z]; } end(); };
  if (G.city) {
    const F = streets(G); if (!F) return [{ at: [0, 0, 0], what: 'no life in the streets' }]; const o = {}, done = new Set();
    for (const w of F.walk) { if (w.of) continue; const k = [w.P.x, w.P.z, round(w.out * 2)].map(v => round(v * 2)).join(); if (done.has(k)) continue; done.add(k); const L = []; for (let s = 0; s < w.P.len; s += .5) { w.P.at(s, w.out, o); if (F.past) F.round(o); L.push([o.x, F.Y + .16, o.z]); } way('walkers', L); }
    for (const p of F.talk) stand(p.mine || p.who, p.clip || 'stand', p.x, p.y ?? F.Y, p.z);
  } else {
    const P = await crowd(id, G); if (!P) return out; for (const l of P.loops) { while (!l.learn(G.ph, 1e4)); const L = []; for (let i = 0; i < l.n; i++) if (l.ok[i] > .5) L.push([l.x[i], l.y[i], l.z[i]]); else if (L.length) { way('walkers', L.splice(0)); } if (L.length) way('walkers', L); }
    for (const p of P.stay) if (!p.boat) stand(p.who, p.clip0 || p.clip, p.x, p.y, p.z); for (const c of new Map(P.walk.filter(p => p.chase).map(p => [p.chase.p.join(), p.chase])).values()) { const L = round_(G, c, c.p); way('children', L); }
  }
  return out;
};
