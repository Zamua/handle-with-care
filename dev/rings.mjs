// Are the swing rings far enough apart? node dev/rings.mjs
// Let go of a ring and Hob is 10 to 12 m past it after one second: ring to ring 17 to 20 m, heights within 1 m, the edge before a row 11 to 14 m from its first ring.
import fs from 'fs'; let bad = 0; const f = v => v.toFixed(1);
for (const id of ['quay', 'wood', 'hall', 'snow', 'cloud']) {
  const b = fs.readFileSync(`${process.env.BIN || 'public'}/${id}.bin`), n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)); const H = [...J.ents, ...((await import(`../src/places/${id}.js`)).default.more || [])].filter(e => e.k === 'hook');
  for (let i = 0; i < H.length; i++) { let near = null, d = 99; for (let j = 0; j < H.length; j++) if (j !== i) { const D = Math.hypot(H[i].p[0] - H[j].p[0], H[i].p[2] - H[j].p[2]); if (D < d) { d = D; near = H[j]; } } const no = near && d < 40 && (d < 17 || d < 24 && Math.abs(near.p[1] - H[i].p[1]) > 1); if (no) bad++; console.log(id.padEnd(6), String(H[i].id).padEnd(6), H[i].p.map(f).join(' ').padEnd(22), near && d < 40 ? `next ring ${near.id} at ${f(d)} m` : 'alone', no ? 'TOO CLOSE OR UNEVEN' : ''); }
}
console.log(bad ? bad + ' bad' : 'all good'); process.exit(bad ? 1 : 0);
