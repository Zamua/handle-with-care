// Every spot he gets to and may stay on, from resets.mjs, kept in /tmp as long as nothing solid changes: for a large level this takes two minutes
import fs from 'fs'; import { createHash } from 'crypto'; import resets from './resets.mjs';
export default async C => {
  const G = C.game, X = G.ph.st.X, h = createHash('sha1').update(fs.readFileSync('dev/check/resets.mjs')).update(Buffer.from(X.buffer, X.byteOffset, X.byteLength)).digest('hex').slice(0, 12), f = `/tmp/reach_${C.id}_${h}.f32`;
  if (fs.existsSync(f)) { const b = fs.readFileSync(f), P = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), L = []; for (let i = 0; i < P.length; i += 3) L.push({ x: P[i], y: P[i + 1], z: P[i + 2] }); return L; }
  const { L } = await resets({ ...C, game: G, reach: true }); fs.writeFileSync(f + process.pid, Buffer.from(new Float32Array(L.flatMap(c => [c.x, c.y, c.z])).buffer)); fs.renameSync(f + process.pid, f); return L;
};
