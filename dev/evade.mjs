// what somebody does who knows the bosses of the second game (dev/dull2.mjs and the last fights of walk-heap, walk-rust, walk-twice): out of a mark late, over whatever comes along the floor. Whatever new comes along must be taught to him here
const { hypot, sqrt, sign, abs, atan2, PI, sin, cos } = Math, g28 = 28;
export const evader = () => { const seen = new Map(); let j = 0, dash = -9;
  // mid: the middle of the floor he should not leave. Gives { go: [x, z], dodge, jump } or nothing
  return (G, H, f, dt, t, mid) => {
    const p = H.pos, O = {}; let soon = 9; const at = [p.x + H.vel.x * .1, p.z + H.vel.z * .1];
    for (const w of G.warns) { const o = seen.get(w.p), v = o ? Math.max(0, (w.k - o.k) / dt) : 0, q = { k: w.k, v: o && w.k >= o.k ? o.v + (v - o.v) * .3 : 0, x: w.p.x, z: w.p.z, still: o && hypot(o.x - w.p.x, o.z - w.p.z) < .02 ? (o.still || 0) + dt : 0 }; seen.set(w.p, q); if (f.mv === 'clap' || f.st === 'swing' || f.st === 'back') continue;
      const left = q.v > .05 ? (1 - w.k) / q.v : 2, x = p.x - w.p.x, z = p.z - w.p.z, l = hypot(x, z) || 1; if (left > .46 || left > soon || l > w.r + 1) continue; soon = left; let a = x / l, b = z / l; const sp = hypot(H.vel.x, H.vel.z); if (sp > 2) { /* he runs into it: back the way he came */ a -= H.vel.x / sp * 1.4; b -= H.vel.z / sp * 1.4; } const cx = mid[0] - p.x, cz = mid[1] - p.z, cl = hypot(cx, cz); if (cl > mid[2] - 5 && a * cx + b * cz < 0) { a += cx / cl * 1.6; b += cz / cl * 1.6; } O.go = [a, b]; if (l < w.r + .4) O.dodge = true; }
    for (const r of G.rings) { const d = hypot(p.x - r.p.x, p.z - r.p.z) - r.r; if (!r.hit && d > -.5 && d / r.v < .24) O.jump = true; }
    
    if (f.mv === 'clap' && f.st === 'aim' && f.lane) { const left = 1.3 + (f.n ? 0 : .45) - f.s, m = f.lane[1], ax = f.lane[2].x - f.lane[0].x, az = f.lane[2].z - f.lane[0].z, al = hypot(ax, az), nx = -az / al, nz = ax / al, d = (p.x - m.x) * nx + (p.z - m.z) * nz, cx = mid[0] - p.x, cz = mid[1] - p.z, s = abs(cx * nx + cz * nz) > 7 ? sign(cx * nx + cz * nz) : -sign(H.vel.x * nx + H.vel.z * nz) || 1; if (left > -.1 && left < .44 && abs(d) < 5) { const w = j ||= s; O.go = [nx * w, nz * w]; if (abs(d) < 3.6) O.dodge = true; } else j = 0; }
    // the grab along the floor: two jumps, the first one early
    const W = G.sv?.sw; if ((f.st === 'swing' || f.st === 'back') && W?.go && !W.end) { const w = atan2(p.x - W.x, p.z - W.z), d = atan2(sin(w - W.w), cos(w - W.w)) * W.dir * W.r, off = abs(hypot(p.x - W.x, p.z - W.z) - W.r); if (off < 4.5 && d > -3) { if (d / 15 < .75) O.high = true; } }
    for (const q of f.lines || []) { const d = atan2(sin(atan2(p.x, p.z) - q.a), cos(atan2(p.x, p.z) - q.a)) * f.dir; if (q.k === 1 && d > 0 && d / 2.7 < .20) O.jump = true; }
    return O;
  }; };
