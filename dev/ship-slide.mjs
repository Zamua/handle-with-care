// node dev/ship-slide.mjs: level 9's ice slide without a page. Whoever steers little or not at all has to get down without falling too
import * as THREE from 'three'; import { load } from './check/load.mjs';
const W = load('ship'), dt = 1 / 60, mz = new THREE.Vector3(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)); let bad = 0;
for (const [who, much] of [['hands off', 0], ['steers a little', .25], ['steers well', 1]]) {
  let falls = 0, on = false, t = 0; const G = W.fresh({ done: ['iron'] }, k => { if (k === 'wipe') falls++; }), H = G.hero, L = G.snow.slides[0], p = L.at(4), d = L.dir(4); H.put(p.x, p.y + .5, p.z, Math.atan2(d.x, d.z)); G.snow.iron = true;
  while (t < 40) {
    const B = H.board; if (on && !B && !G.snow.wipe) break; let e = 0, way = 0;
    if (B) { on = true; way = B.yaw; const q = L.dir(Math.min(L.len, B.s + 8)), a = B.yaw - Math.atan2(q.x, q.z); e = much * clamp((Math.atan2(Math.sin(a), Math.cos(a)) + B.n.side * .1) * 2.2, -1, 1); }
    mz.copy(H.pos); G.step(dt, { x: -e * Math.cos(way), z: e * Math.sin(way), face: way }, { f: null, p: new THREE.Vector3() }, mz); t += dt;
  }
  const ok = on && t < 40 && !falls; if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', who, '- seconds', t.toFixed(0), 'falls', falls);
}
console.log(bad ? 'NOT YET' : 'ALL GOOD'); process.exit(bad ? 1 : 0);
