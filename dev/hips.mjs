// node dev/hips.mjs [name]: does Hob's own body go evenly while he walks and runs? His real body, moved by the real code over flat ground, stairs and slopes, without a page. LOG=1: every picture of the first way (WAY=run: only that one). FROM=dir: src of another version
//   hips, head: how far they leave the line between the picture before and the one after, in cm, usual (rms) / worst. drop: the most his hips move up or down in one picture, beyond the ground he runs on
//   sink, float: how deep a sole that carries him is in the ground, how high above it, worst in cm. slide: how fast it goes over the ground, cm in one picture, usual
import fs from 'fs'; import path from 'path'; import esbuild from 'esbuild'; const E = process.env, SRC = path.resolve(E.FROM || 'src'), only = process.argv[2], F = `/tmp/hips${process.pid}.mjs`;
let seed = 7919; Math.random = () => { seed = Math.imul(seed, 1103515245) + 12345 & 0x7fffffff; return seed / 0x7fffffff; };
globalThis.document = { createElement: () => ({ getContext: () => ({ fillRect() { } }) }) }; globalThis.createImageBitmap = async () => ({ width: 1, height: 1, close() { } });
await esbuild.build({ stdin: { contents: `export * as THREE from 'three'; export { models, unpack, readModels } from '${SRC}/gfx/model.js'; export { HobGfx } from '${SRC}/gfx/hobgfx.js'; export { Tread } from '${SRC}/gfx/tread.js'; export { C } from '${SRC}/gfx/moves.js';`, resolveDir: process.cwd() }, nodePaths: [path.resolve('node_modules')], bundle: true, format: 'esm', platform: 'node', outfile: F, logLevel: 'error' }); const { THREE, models, unpack, readModels, HobGfx, Tread, C } = await import(F); fs.rmSync(F);
await unpack; for (const f of ['models', 'people', 'arms', 'guns', 'wrench']) { const b = fs.readFileSync(`public/${f}.bin`); readModels(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
const V = THREE.Vector3, { sin, cos, min, max, abs, floor, hypot, sqrt } = Math, none = () => { }, v = (x = 0, y = 0, z = 0) => new V(x, y, z);
const R = { scene: { add: none, remove: none }, addCaster: none, dropCaster: none, qn: 'high', q: { aniso: 1 }, r: { initTexture: none }, cam: new THREE.PerspectiveCamera(40, 16 / 9, .05, 100) }, hob = new HobGfx(R);
// ---- the ground: how high it is at z, and which way it looks. He runs along z. rise: a step of 16 cm to 32 cm of way, as in the towns
const G = { flat: [() => 0, 0], stairs: [z => .16 * floor(max(0, z) / .32), 0], 'stairs down': [z => -.16 * floor(max(0, z) / .32), 0], 'slope up': [z => z * .3, .3], 'slope down': [z => z * -.3, -.3], 'steep up': [z => z * .55, .55], cobbles: [z => .025 * abs(sin(floor(z / .25) * 12.9898) * 43758.5453 % 1), 0] };
const world = ([f, s]) => ({ ray(o, d, l) { if (d.y > -.5) return null; const y = f(o.z), t = o.y - y; return t >= 0 && t <= l ? { d: t, n: v(0, 1, -s).normalize(), p: v(o.x, y, o.z) } : null; } });
const at = n => { const e = hob.b[n].w.elements; return v(e[12], e[13], e[14]); }, SOLE = hob.b.footL.r.y;
export function go(g, sp, beat = 1 / 60) {
  seed = 7919; const H = { pos: v(0, 0, -3), vel: v(), st: 'ground', yaw: 0, kind: 'jump', tAir: 0, jumps: 0, landT: 9, landV: 0, inv: 0, wlvl: 1, ph: world(g), floor: () => null, crouch: false, lock: false, turnV: 0, aimP: 0 }, tr = new Tread(), L = [];
  Object.assign(hob, { act: null, clips: [], st: undefined, alert: 0, ready: 0, aim: 0, cr: 0, mv: 0, idle: 0, lock: [null, null], p0: null, low: 0, gh: [0, 0], ph: 0, runk: 0, fast: 0, give: undefined }); hob.pv.set(0, 0, 0); hob.hold('w_tacker'); hob.gn = undefined; let s = 0;
  for (let t = 0; t < 5; t += beat) { s = min(sp, s + 40 * beat); H.vel.set(0, g[1] * s, s); H.pos.z += s * beat; H.pos.y = g[0](H.pos.z); H.lookYaw = 0; H.lookPitch = 0; tr.lend(beat, H); hob.idle = 0; hob.step(beat, H, 0, false); const y = H.pos.y; tr.back(); L.push({ t, y, z: H.pos.z, ph: hob.ph, hips: at('hips'), head: at('head'), f: ['L', 'R'].map((k, i) => { const p = at('foot' + k); return { p, up: hob.A[C[k].fy], h: p.y - SOLE - g[0](p.z + .05), miss: p.y - y - hob.ft[i].y }; }) }); } return L.filter(l => l.t > 1);
}
const WAY = { stand: 0, walk: 2, trot: 4.2, run: 6.6, fast: 8 }, cm = x => (x * 100).toFixed(1).padStart(5); let bad = 0;
// what is allowed, in cm, at 60 pictures: hips and head usual, worst; the most in one picture; float. The bounce of the run itself is about 1 / 2.5 / 4.6
const MAY = { flat: [1.6, 3.6, 5.8, 1.5], cobbles: [1.6, 3.6, 5.8, 2.6], 'stairs down': [2.3, 5.4, 10.5], 'slope down': [1.9, 4, 7.2, 4.2] }, ANY = [2, 4.4, 6.5];
console.log(' beat ground       way    hips         head         drop   sink  float  slide');
for (const [bn, beat] of [['60', 1 / 60], ['120', 1 / 120]]) for (const [n, g] of Object.entries(G)) for (const [w, sp] of Object.entries(WAY)) {
  if (only && n !== only || E.WAY && w !== E.WAY) continue; const L = go(g, sp, beat), r = { hips: [0, 0], head: [0, 0] }; let N = 0, drop = 0, sink = 0, fl = 0, sl = 0, ns = 0;
  for (let i = 1; i < L.length - 1; i++) { const [a, b, c] = [L[i - 1], L[i], L[i + 1]]; N++; for (const k in r) { const d = abs(b[k].y - (a[k].y + c[k].y) / 2); r[k][0] += d * d; r[k][1] = max(r[k][1], d); } drop = max(drop, abs(b.hips.y - a.hips.y - (b.y - a.y)));
    for (const j of [0, 1]) { const f = b.f[j], p = a.f[j]; if (f.up < .025) { sink = max(sink, -f.h); fl = max(fl, f.h - f.up); if (p.up < .025) { sl += abs(f.p.z - p.p.z); ns++; } } }
    if (E.LOG) console.log(b.t.toFixed(3), 'ph', b.ph.toFixed(2), 'hips', cm(b.hips.y - b.y), 'head', cm(b.head.y - b.y), 'feet', b.f.map(f => 'up' + cm(f.up) + ' h' + cm(f.h) + ' miss' + cm(f.miss) + ' z' + cm(f.p.z - b.z)).join(' | ')); }
  const M = MAY[n] || ANY, ko = ['hips', 'head'].some(k => sqrt(r[k][0] / N) * 100 > M[0] || r[k][1] * 100 > M[1]) || drop * 100 > M[2] || M[3] && fl * 100 > M[3]; if (ko) bad++;
  console.log((ko ? '!' : ' ') + bn.padEnd(5) + n.padEnd(12) + w.padEnd(6), ...Object.values(r).map(([a, b]) => cm(sqrt(a / N)) + '/' + cm(b)), cm(drop) + '  ' + cm(sink) + '  ' + cm(fl) + '  ' + cm(ns ? sl / ns : 0)); if (E.LOG) break;
}
console.log(bad ? bad + ' uneven' : 'ALL EVEN'); process.exit(bad ? 1 : 0);
