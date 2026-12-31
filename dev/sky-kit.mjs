// For the tests of the races over the roofs: the city from its .bin, and one who rides the tracks by himself. (dev/sky.mjs, dev/sky-way.mjs)
import { load } from './check/load.mjs'; import * as THREE from 'three'; import fs from 'fs';
export function city(on) { const C = load('city'), G = C.fresh({ lvl: 7, done: ['met:dot'], arms: { tacker: { lvl: 4 } }, cur: 'tacker' }, on), z0 = new THREE.Vector3(); G.enter('street'); const step = (I = {}) => G.step(1 / 60, { x: 0, z: 0, face: G.hero.yaw, ...I }, { f: null, p: z0 }, z0); for (let i = 0; i < 40; i++) step(); return { C, G, B: G.city.board, step, sky: C.lib.sky, T: C.lib.skyTracks }; }
// the rider also rides in films: dev/film/sky.js
export const rider = new Function('V3', fs.readFileSync(new URL('./film/sky.js', import.meta.url), 'utf8'))(THREE.Vector3);
// one try with the clock that he sees too
export function race(E, q, o = {}) {
  const { G, B, step, sky, C } = E, c = sky.races.list().find(c => c.id === q.id), r = new C.lib.Race(G, c); r.w = 0; step(); const R = G.skyrun, ride = rider(R, B, G, o); let T = 0, still = 0; while (r.st !== 'done' && T < 60 * 180 && R.falls < (o.trace ? 3 : 8) && still < 180) { still = B.v < 1.5 && R.st === 'run' ? still + 1 : 0; step(ride(T)); T++; }
  if (still >= 180) globalThis.STUCK?.(B.pos); const out = { time: r.time, hits: R.hits, falls: R.falls, done: r.st === 'done', marks: r.marks }; r.stop(); return out;
}
