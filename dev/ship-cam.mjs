// node dev/ship-cam.mjs: the camera of the short ride stays inside the corridor, on the handrail and on the bookcase too. python3 bake/ship.py dry first
import esbuild from 'esbuild'; import { start, THREE } from './ship-kit.mjs'; import { fileURLToPath } from 'url';
const out = `/tmp/shipcam${process.pid}.mjs`; await esbuild.build({ entryPoints: [fileURLToPath(new URL('../src/cam.js', import.meta.url))], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' }); const { Cam } = await import(out);
let ok = true; for (const n of ['rail', 'ramp', 'middle']) {
  const K = start({ done: ['r:room1', 'r:room2', 'r:room3', 'z:belts', 'z:stairs'] }, { at: 'ride', silent: true }), { G, H } = K, eye = new THREE.PerspectiveCamera(60, 16 / 9, .1, 500), cam = new Cam(eye, G.ph), step = G.step.bind(G), I = { look: [0, 0], aim: false, touch: true }, a = new THREE.Vector3(), d = new THREE.Vector3(), m = new THREE.Vector3(); let all = 0, bad = 0, near = 9, where = []; cam.snap(H);
  G.step = (dt, ...r) => { step(dt, ...r); I.still = H.lock; cam.step(dt, H, I, {}); if (!H.seat || H.pos.x < -50) return; all++; a.copy(H.pos).y += 1; d.copy(eye.position).sub(a); const l = d.length(), h = G.ph.ray(a, d.divideScalar(l), l, 3); m.set(Math.cos(cam.yaw), 0, -Math.sin(cam.yaw)); for (const s of [-1, 1]) { const q = G.ph.ray(eye.position, d.copy(m).multiplyScalar(s), 9, 3); if (q) near = Math.min(near, q.d); } if (h) { bad++; if (bad % 5 === 1) where.push([H.pos.x, H.pos.z, eye.position.x, eye.position.z, l].map(v => +v.toFixed(1)).join(' ')); } };
  if (n === 'middle') K.dash([[-60, 63.6], [-44, 74.6], [-22, 84], [0, 87.4], [24, 84], [42, 73], [49, 66]]); else K.grind(n);
  ok &&= !bad && near > .5; console.log(bad ? '!! ' : 'ok ', n, `behind a wall in ${bad} of ${all} pictures, nearest wall ${near.toFixed(2)}`, where.join(' | '));
}
console.log(ok ? 'ALL GOOD' : 'NOT GOOD'); process.exit(ok ? 0 : 1);
