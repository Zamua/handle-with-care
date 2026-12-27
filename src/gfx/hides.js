// What stands behind a house is not drawn. The bake lists solid blocks ({ k: 'hides', L: [[x0, x1, y0, y1, z0, z1], ...] }), a little smaller than the houses are;
// something is hidden if all its corners lie behind blocks of one house. The nearest and largest blocks do nearly all of the work
const { max, min, abs, hypot } = Math, MOST = 26, IN = .5;
export class Hides {
  constructor(L) { this.all = L.map((b, i) => ({ b, h: b[6] ?? i, w: hypot(b[1] - b[0], b[5] - b[4]), c: [(b[0] + b[1]) / 2, (b[4] + b[5]) / 2] })); this.on = []; this.x = 1e9; this.off = false; this.n = 0; }
  // where the camera is now: which blocks matter. true if it has moved
  see(p) {
    this.n++; if (abs(p.x - this.x) + abs(p.y - this.y) + abs(p.z - this.z) < .05) return false; this.x = p.x; this.y = p.y; this.z = p.z; if (this.px === undefined || hypot(p.x - this.px, p.z - this.pz) > 2 || abs(p.y - this.py) > 2) {
      this.px = p.x; this.py = p.y; this.pz = p.z; const L = []; for (const a of this.all) { const b = a.b, dx = max(b[0] - p.x, 0, p.x - b[1]), dz = max(b[4] - p.z, 0, p.z - b[5]), d = hypot(dx, dz); if (d < 260) { a.s = a.w * min(40, b[3] - b[2]) / (d + 6) ** 2; L.push(a); } } L.sort((a, b) => b.s - a.s); this.near = L.slice(0, MOST);
    }
    this.on.length = 0; for (const a of this.near) { const b = a.b; if (p.x > b[0] - IN && p.x < b[1] + IN && p.y > b[2] - IN && p.y < b[3] + IN && p.z > b[4] - IN && p.z < b[5] + IN) continue; this.on.push(a); } return true;
  }
  // does the line from the camera to this place go through the block
  cut(b, x, y, z) {
    const ex = this.x, ey = this.y, ez = this.z; let t0 = 0, t1 = 1, d = x - ex, u, v; if (abs(d) < 1e-6) { if (ex < b[0] || ex > b[1]) return false; } else { u = (b[0] - ex) / d; v = (b[1] - ex) / d; if (u > v) { const q = u; u = v; v = q; } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 >= t1) return false; }
    d = z - ez; if (abs(d) < 1e-6) { if (ez < b[4] || ez > b[5]) return false; } else { u = (b[4] - ez) / d; v = (b[5] - ez) / d; if (u > v) { const q = u; u = v; v = q; } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 >= t1) return false; }
    d = y - ey; if (abs(d) < 1e-6) return ey > b[2] && ey < b[3]; u = (b[2] - ey) / d; v = (b[3] - ey) / d; if (u > v) { const q = u; u = v; v = q; } return max(t0, u) < min(t1, v);
  }
  point(x, y, z) { if (this.off) return false; for (const a of this.on) if (this.cut(a.b, x, y, z)) return true; return false; }
  // a box from lo to hi
  box(x0, y0, z0, x1, y1, z1) {
    if (this.off) return false; const L = this.on, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2; main: for (let i = 0; i < L.length; i++) { const a = L[i], b = a.b; if (!this.cut(b, mx, my, mz)) continue; for (let k = 0; k < 8; k++) if (!this.cut(b, k & 1 ? x1 : x0, k & 2 ? y1 : y0, k & 4 ? z1 : z0)) { let other = false; for (let j = 0; j < L.length && !other; j++) if (j !== i && L[j].h === a.h) other = this.cut(L[j].b, k & 1 ? x1 : x0, k & 2 ? y1 : y0, k & 4 ? z1 : z0); if (!other) continue main; } return true; } return false;
  }
}
