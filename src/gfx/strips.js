// The light of the magnet strips: arrows from edge to edge and a line of glass in each rim. bake/works.py (ribbon) lays the steel and tells where it goes.
// Dark glass until he has the boots, then light runs along them from where he stands: wake(p). One mesh and one draw for all of them
import * as THREE from 'three'; import { mat } from './render.js'; import { COMMON } from './shaders.js';
const V3 = THREE.Vector3, { min, max, floor, hypot } = Math;
export const GLOW = [.03, .66, 1.0];
const EVERY = 2.4, LIFT = .05;
class Line {
  constructor(P, N) { this.P = P.map(p => new V3(...p)); this.N = N.map(p => new V3(...p).normalize()); this.D = [0]; for (let i = 1; i < P.length; i++) this.D.push(this.D[i - 1] + this.P[i].distanceTo(this.P[i - 1])); this.len = this.D[P.length - 1]; this.S = this.N.map((n, i) => new V3().crossVectors(n, this.P[min(i + 1, P.length - 1)].clone().sub(this.P[max(i - 1, 0)])).normalize()); }
  // d along, x across (to his left), up from the copper
  at(d, x, up, o) { let i = 0; while (i < this.D.length - 2 && this.D[i + 1] < d) i++; const f = (d - this.D[i]) / (this.D[i + 1] - this.D[i]), a = (A, k) => A[i].clone().lerp(A[i + 1], f).multiplyScalar(k); return o.copy(a(this.P, 1)).add(a(this.S, x)).add(a(this.N, up)); }
}
export class Strips {
  constructor(R, list) {
    this.R = R; const pos = [], inf = [], ix = [], p = new V3(); let n = 0; const dot = (L, d, x, up, kind) => { L.at(min(L.len, max(0, d)), x, up, p); pos.push(p.x, p.y, p.z); inf.push(d, kind); return n++; }, quad = (a, b, c, d) => ix.push(a, b, c, a, c, d);
    for (const e of list) { const L = new Line(e.P, e.N), h = e.w / 2, lanes = max(1, Math.round((e.w - .4) / 2)), B = (e.w - .4) / lanes, W = min(.8, B * .36), k = max(1, floor((L.len - .8) / EVERY)), d0 = (L.len - (k - 1) * EVERY) / 2;
      // arrows from edge to edge, in lanes. Each has two arms in four pieces, so that it lies on a bend
      for (let q = 0; q < lanes; q++) for (let i = 0; i < k; i++) { const d = d0 + i * EVERY, x0 = (q + .5) * B - (e.w - .4) / 2, row = []; for (let j = -4; j <= 4; j++) { const x = x0 + j / 4 * W, s = d + .52 - Math.abs(j) / 4 * W * .72; row.push([dot(L, s - .5, x, LIFT, 0), dot(L, s, x, LIFT, 0)]); } for (let j = 0; j < 8; j++) quad(row[j + 1][0], row[j][0], row[j][1], row[j + 1][1]); }
      // the glass in the rims
      for (const s of [1, -1]) { const G = e.gaps[s > 0 ? 0 : 1]; let was = null; for (let i = 0; i < L.D.length; i++) { const d = L.D[i], a = dot(L, d, s * (h + .05), .175, 1), b = dot(L, d, s * (h + .21), .175, 1), open = i && G.some(([u, v]) => u <= (d + L.D[i - 1]) / 2 && (d + L.D[i - 1]) / 2 <= v); if (was && !open) s > 0 ? quad(was[1], was[0], a, b) : quad(was[0], was[1], b, a); was = [a, b]; } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(inf, 2)); g.setIndex(ix); this.u = { uT: { value: 0 }, uOn: { value: 1 }, uWake: { value: new THREE.Vector4(0, 0, 0, 1e6) }, uGlow: { value: new V3(...GLOW) } };
    this.mesh = new THREE.Mesh(g, mat(`out vec2 u; out vec3 p; void main(){u=uv;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, `${COMMON}
      in vec2 u; in vec3 p; uniform float uT,uOn; uniform vec4 uWake; uniform vec3 uGlow; out vec4 o;
      void main(){ float r=distance(p,uWake.xyz), on=uOn*smoothstep(0.,3.,uWake.w-r), front=uOn*exp(-abs(uWake.w-r)*.35)*step(uWake.w,9e5);
        float run=fract(u.x/14.4-uT*.55), k=u.y>.5?1.05+.35*pow(run,3.):.75+1.5*pow(run,5.);
        vec3 c=mix(vec3(.012,.026,.055),uGlow*k*1.45,on)+uGlow*front*3.; float d=distance(p,uCam); o=vec4(mix(air(c,p),c,on*exp(-d*.006)),1.); }`, { uniforms: this.u, side: THREE.DoubleSide, extra: { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 } }));
    this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; R.scene.add(this.mesh);
  }
  // on: he has the boots. wake: light runs out from p, over all of them
  set on(v) { this.u.uOn.value = v ? 1 : 0; } wake(p) { this.u.uOn.value = 1; this.u.uWake.value.set(p.x, p.y, p.z, 0); }
  step(dt, T) { this.u.uT.value = T; const w = this.u.uWake.value; if (w.w < 1e6) w.w = w.w > 900 ? 1e6 : w.w + dt * (14 + w.w * .8); }
  dispose() { this.R.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
