// Whom the camera of the last fight minds: the one of the two who is about to strike, or else the one who lies there open. Left alone it comes round to him (prey in cam.js)
import * as THREE from 'three'; const { min, exp } = Math, a = new THREE.Vector3(), ACT = /heave|toss|heft|pounce|dive|charge|hook|load|stamp|sweep|fetch|bat|rope/;
const rank = f => ACT.test(f.st) ? 4 : f.st === 'hot' ? 3 : 1;
export class Watch {
  constructor() { this.e = null; }
  // L: the two. Gives back who it is, with a point that glides from one to the other
  step(L, dt) {
    let e = this.e; L = L.filter(f => !f.dead); if (!L.length) return this.e = null; if (e) e.t += dt;
    if (!e || !L.includes(e.f) || e.t > 1.1 || rank(e.f) < 4 && L.some(f => rank(f) === 4)) { let f = L[0]; const q = g => rank(g) + (g === e?.f ? .5 : 0); for (const g of L) if (q(g) > q(f)) f = g; if (f !== e?.f) e = this.e = { f, t: 0, r: 2.6, p: e?.p || f.mid.clone() }; }
    const m = e.f.mid; e.p.lerp(a.set(m.x, min(m.y, e.f.home.y + 6), m.z), 1 - exp(-6 * dt)); return e;
  }
}
