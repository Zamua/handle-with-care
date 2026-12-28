// node dev/brothers-shape.mjs: what is solid about a Foreman who carries houses, out of the body one sees (public/people.bin). Writes src/places/dawn/brothers_shape.js
import fs from 'fs'; import * as THREE from 'three'; import { ConvexHull } from 'three/examples/jsm/math/ConvexHull.js'; import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'; await MeshoptDecoder.ready;
const b = fs.readFileSync('public/people.bin'), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), n = new DataView(buf).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))).foreman, o = 4 + n;
const arr = (T, [at, len, bytes, st]) => { if (!bytes) return new T(buf.slice(o + at, o + at + len * T.BYTES_PER_ELEMENT)); const r = new T(len); MeshoptDecoder.decodeVertexBuffer(new Uint8Array(r.buffer), r.byteLength / st, st, new Uint8Array(buf, o + at, bytes)); return r; };
const P = arr(Uint16Array, M.p), BI = arr(Uint8Array, M.bi), BW = arr(Uint8Array, M.bw), V = {};
for (let i = 0; i < M.n; i++) { let k = 0; for (let j = 1; j < 4; j++) if (BW[i * 4 + j] > BW[i * 4 + k]) k = j; (V[M.bones[BI[i * 4 + k]][0]] ??= []).push([0, 1, 2].map(c => M.lo[c] + P[i * 4 + c] / 65535 * M.e)); }
// name, the bone it hangs on, whose skin, and which part of it
const all = () => true, PARTS = [];
for (const s of ['L', 'R']) PARTS.push(['sole' + s, 'foot' + s, ['foot' + s], p => p[1] < .34], ['rod' + s, 'knee' + s, ['knee' + s], p => p[1] < 1.35], ['shin' + s, 'knee' + s, ['knee' + s], p => p[1] > 1.2], ['hip' + s, 'hip' + s, ['hip' + s], all]);
PARTS.push(['hips', 'pelvis', ['pelvis'], p => p[1] < 3.42 && p[2] < -1.0], ['bellows', 'pelvis', ['pelvis'], p => p[1] > 3.1], ['belly', 'hull', ['hull'], p => p[1] < 6.25 && Math.abs(p[0]) < 2.2], ['chest', 'hull', ['hull'], p => p[1] > 5.4 && p[1] < 6.95 && p[2] < .6], ['pipes', 'hull', ['hull'], p => p[1] > 6.8 && p[0] < -.9], ['rack', 'rack', ['rack'], all],
  ['head', 'cab', ['cab'], all], ['jaw', 'jaw', ['jaw'], all], ['hat', 'hat', ['hat'], all], ['motor', 'boom', ['boom'], p => p[0] < 3.05], ['boom', 'boom', ['boom'], p => p[0] > 2.8], ['mast', 'boom2', ['boom2'], all], ['claw', 'hook', ['hook', 'tal0', 'tal1', 'tal2', 'tal3'], all],
  ['plate', 'arm', ['plateA'], all], ['shoulder', 'arm', ['arm'], p => p[1] > 5], ['upper', 'arm', ['arm'], p => p[0] < -2.5 && p[1] < 5.6], ['elbow', 'fore', ['fore'], p => p[1] > 3], ['fore', 'fore', ['fore'], p => p[1] < 3.8], ['fist', 'fist', ['fist'], all]);
const at = Object.fromEntries(M.bones.map(q => [q[0], q.slice(2, 5)])), out = [];
for (const [name, bone, from, is] of PARTS) {
  // the fewest corners that leave nothing of the skin further out than 4 cm
  const L = from.flatMap(k => V[k]).filter(is).map(p => new THREE.Vector3(...p)), far = (x, y, z) => L.reduce((m, p) => p.x * x + p.y * y + p.z * z > m.x * x + m.y * y + m.z * z ? p : m), pick = new Set([[1, .1, .02], [-1, .02, .1], [.1, 1, .02], [.02, -1, .1], [.02, .1, 1], [.1, .02, -1]].map(d => far(...d))); let off = 0, h;
  for (let k = 0; k < 70; k++) { h = new ConvexHull().setFromPoints([...pick]); let m = null; off = 0; for (const f of h.faces) for (const p of L) { const d = f.distanceToPoint(p); if (d > off) { off = d; m = p; } } if (off < .04) break; pick.add(m); }
  const Q = [...pick].flatMap(p => p.toArray().map((v, k) => Math.round((v - at[bone][k]) * 100))); out.push([name, bone, Q]); console.log(name.padEnd(9), bone.padEnd(7), String(pick.size).padStart(3) + ' corners, ' + (off * 100).toFixed(1) + ' cm short of the skin at most');
}
fs.writeFileSync('src/places/dawn/brothers_shape.js', '// Made by dev/brothers-shape.mjs out of the body in people.bin: [name, bone, corners in cm from the middle of the bone]\nexport default ' + JSON.stringify(out) + ';\n'); console.log((fs.statSync('src/places/dawn/brothers_shape.js').size / 1024).toFixed(0) + ' KB');
