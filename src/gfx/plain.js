// Reads <id>.plain (dev/plainer.mjs): the plainer shapes of a place as a Map, see farther() in world.js
export function plainOf(buf) {
  const l = new DataView(buf).getUint32(0, true), { n, J } = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, l))), o = new Uint8Array(buf, 4 + l), M = new Map();
  for (const k in J) { const [at, len] = J[k], X = new Uint32Array(len); for (let i = 0, j = at, v = 0; i < len; i++, j++) { const z = o[j] | o[j + n] << 8 | o[j + 2 * n] << 16; v += (z >>> 1) ^ -(z & 1); X[i] = v; } M.set(k, X); }
  return M;
}
