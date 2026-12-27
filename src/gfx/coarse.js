// A body for far away, made from a finer one when the game starts: corners that lie close together become one, and what falls flat is left out. Every triangle that stays takes its colour from
// one spot of the picture, since corners from different parts of the picture must not be joined. Good for somebody who is some forty points tall, not for anybody near.
import * as THREE from 'three';
const { floor, hypot, min } = Math;
// a leg is never joined to the other leg, nor an arm to the body, and limbs and head keep more corners than the trunk does
const PART = /(clav|shou|upper|arm|elbow|fore|hand|wrist|fing|thumb|indx|midd|ring)|(thigh|hipL|hipR|leg|knee|shin|calf|foot|ankle|toe|ball)|(head|neck|jaw|hat|lid|eye|brow|low|lip|cheek|tongue|hair|ear|nose)/i;
export function coarse(G, bones, most = 480) {
  const kind = bones.map(b => { const m = PART.exec(b.n); return !m ? 0 : m[1] ? 1 : m[2] ? 2 : 3; }), of4 = i => { let k = 0; for (let j = 1; j < 4; j++) if (bw.getComponent(i, j) > bw.getComponent(i, k)) k = j; return kind[bi.getComponent(i, k)]; }, bw = G.attributes.bw;
  const p = G.attributes.position, ix = G.index.array, bi = G.attributes.bi, x = i => p.getX(i), y = i => p.getY(i), z = i => p.getZ(i), used = [...new Set(ix)]; let hi = 0, lo = 1e9; const part = new Uint8Array(p.count); for (const i of used) { part[i] = of4(i); hi = Math.max(hi, y(i)); lo = min(lo, y(i)); }
  const join = s => {
    const by = new Map(), of = new Int32Array(p.count), mid = []; for (const i of used) { const g = part[i], w = s * [1, .5, .62, .7][g], k = `${g},${g === 1 || g === 2 ? x(i) > 0 : 0},${floor(x(i) / w + .5)},${floor((y(i) - lo) / w)},${floor(z(i) / w + .5)}`; let c = by.get(k); if (c === undefined) { by.set(k, c = mid.length); mid.push([0, 0, 0, 0]); } const m = mid[c]; m[0] += x(i); m[1] += y(i); m[2] += z(i); m[3]++; of[i] = c; }
    const rep = mid.map(() => -1), near = mid.map(() => 1e9); for (const i of used) { const c = of[i], m = mid[c], d = hypot(x(i) - m[0] / m[3], y(i) - m[1] / m[3], z(i) - m[2] / m[3]); if (d < near[c]) { near[c] = d; rep[c] = i; } }
    const T = new Map(); for (let t = 0; t < ix.length; t += 3) { const a = of[ix[t]], b = of[ix[t + 1]], c = of[ix[t + 2]]; if (a === b || b === c || a === c) continue; const r = a < b && a < c ? [a, b, c] : b < c ? [b, c, a] : [c, a, b], k = r.join(), u = ix[t], v = ix[t + 1], w = ix[t + 2], e = [x(v) - x(u), y(v) - y(u), z(v) - z(u)], f = [x(w) - x(u), y(w) - y(u), z(w) - z(u)], A = hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]), q = T.get(k); if (!q || A > q.A) T.set(k, { r, t, A }); }
    return { T: [...T.values()], rep };
  };
  let a = .01 * (hi - lo), b = .2 * (hi - lo), R = join(b); for (let i = 0; i < 9; i++) { const s = (a + b) / 2, q = join(s); if (q.T.length > most) a = s; else { b = s; R = q; } }
  const n = R.T.length * 3, g = new THREE.BufferGeometry(); for (const k in G.attributes) {
    const A = G.attributes[k], w = A.itemSize, S = A.isInterleavedBufferAttribute ? A.data.array : A.array, st = A.isInterleavedBufferAttribute ? A.data.stride : w, off = A.isInterleavedBufferAttribute ? A.offset : 0, pad = S.BYTES_PER_ELEMENT * w % 4 ? w + (4 - w % 4) : w, D = new S.constructor(n * pad);
    R.T.forEach(({ r, t }, j) => { for (let c = 0; c < 3; c++) for (let d = 0; d < w; d++) D[(j * 3 + c) * pad + d] = k === 'uv' || k === 'col' || k === 'mr' || k === 'side' ? k === 'side' ? S[ix[t] * st + off + d] : (S[ix[t] * st + off + d] + S[ix[t + 1] * st + off + d] + S[ix[t + 2] * st + off + d]) / 3 : S[R.rep[r[c]] * st + off + d]; });
    if (k === 'mr' && G.attributes.side) for (let i = 0; i < D.length; i++) if (i % 4 < 3) D[i] = 0;   // no fringe of fibres and no shine: with so few corners they show as white patches
    g.setAttribute(k, pad === w ? new THREE.BufferAttribute(D, w, A.normalized) : new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(D, pad), w, 0, A.normalized));
  }
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(n).map((_, i) => i), 1)); return g;
}
