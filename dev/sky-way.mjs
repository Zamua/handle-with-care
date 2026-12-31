// node dev/sky-way.mjs [id]: the way of a track from side to side: roofs, gaps, how high each lies and what stands within 3 m of it
import { city } from './sky-kit.mjs'; import * as THREE from 'three'; const { G, sky, T } = city(() => { }), V3 = THREE.Vector3, D = new V3(0, -1, 0), a = new V3();
for (const q of T.TRACKS.filter(t => !process.argv[2] || t.id === process.argv[2])) {
  const w = sky.lay(q, G.ph), M = sky.solids(sky.stood(q, G.ph)); G.ph.movers.push(...M); console.log(`\n${q.id} "${q.name}" ${w.len.toFixed(0)} m, ${w.gates.length} gates`); let last = null;
  const ev = []; for (let i = 0; i < w.L.length; i++) { const p = w.L[i], h = G.ph.ray(a.set(p.x, p.y + 6, p.z), D, 60, 2), y = h ? h.p.y : 0, n = w.L[Math.min(i + 1, w.L.length - 1)], m = w.L[Math.max(0, i - 1)], dx = n.x - m.x, dz = n.z - m.z, l = Math.hypot(dx, dz) || 1, near = []; for (const o of [-3, -1.5, 0, 1.5, 3]) { const k = h && G.ph.ray(a.set(p.x + dz / l * o, y + 4, p.z - dx / l * o), D, 3, 2); if (k) near.push(o + '+' + (k.p.y - y).toFixed(1)); }
    const f = Math.abs(y - p.y) < 6 ? y : -1, d = Math.abs(f - (last?.f ?? 99)) > .45; if (!last || d) { last = { f, i, x: p.x, z: p.z }; ev.push([i * w.step, f, p, near]); } else if (near.length) ev.push([i * w.step, f, p, near]); }
  let prev = null; for (const [s, f, p, near] of ev) { console.log(`${s.toFixed(0).padStart(5)} m  ${f < 0 ? 'GAP  ' : 'y ' + f.toFixed(1)}  at ${p.x.toFixed(0)} ${p.z.toFixed(0)} way y ${p.y.toFixed(1)} ${near.length ? '  stands: ' + near.join(' ') : ''}`); }
  console.log('gates', w.gates.map(g => `${g.s.toFixed(0)}(${g.p.x.toFixed(0)} ${g.p.y.toFixed(1)} ${g.p.z.toFixed(0)} ${(g.yaw * 57.3).toFixed(0)}°${g.air ? ' air' : ''})`).join('  ')); G.ph.movers = G.ph.movers.filter(m => !M.includes(m));
}
process.exit(0);
