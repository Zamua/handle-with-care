// Dennis's parachute: eight gores sewn from red and cream cloth, eight lines, and a way to fold it away. Where it hangs is told by hero.chute (src/sim/hero.js).
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { Prop, models } from './model.js'; import { Spring, sm, clamp, eu } from './pose.js';
const V3 = THREE.Vector3, { PI, sin, cos, abs, max, min } = Math, TAU = PI * 2, N = 8, RED = [.86, .17, .10], CREAM = [.96, .90, .76], LINE = [.93, .86, .70], PATCH = [.80, .58, .32], UP = new V3(0, 1, 0);
// metres from the harness between his shoulders: hem, top, how wide
const HEM = .98, TOP = 1.62, WIDE = .98;
const paint = (g, col, rough = .9) => { const n = g.attributes.position.count, c = new Uint8Array(n * 4), m = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const [r, q, b] = typeof col === 'function' ? col(i) : col; c.set([r * 255, q * 255, b * 255, rough * 255], i * 4); m.set([0, 0, 240, 0], i * 4); } g.deleteAttribute('uv'); g.setAttribute('col', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('mr', new THREE.BufferAttribute(m, 4, true)); return g; };
// k: 0 at the top to 1 at the hem, w: -.5 to .5 across one gore. The cloth stands out between the seams and is cut in a bow at the hem
const spot = (i, k, w, d) => { const a = (i + .5 + w) / N * TAU, q = k * PI * .54, puff = cos(w * PI) ** .7, r = (sin(q) / sin(PI * .5)) * (WIDE - d) * (1 - .075 * (1 - puff) * k + .02 * puff * k), y = HEM + (TOP - HEM - d) * (cos(q) - cos(PI * .54)) / (1 - cos(PI * .54)) + .10 * puff * k ** 5; return [sin(a) * r, y, cos(a) * r]; };
function gore(i, inside) {
  const A = 10, B = 12, p = [], ix = []; for (let y = 0; y <= B; y++) for (let x = 0; x <= A; x++) p.push(...spot(i, .035 + .965 * y / B, x / A - .5, inside ? .012 : 0)); for (let y = 0; y < B; y++) for (let x = 0; x < A; x++) { const a = y * (A + 1) + x, b = a + 1, c = a + A + 1, d = c + 1; inside ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const col = i % 2 ? CREAM : RED; return paint(g, j => { const x = j % (A + 1), y = j / (A + 1) | 0, seam = x === 0 || x === A || y === B, s = (inside ? .72 : 1) * (seam ? .80 : 1), c = !inside && i === 3 && x > 2 && x < 8 && y > 6 && y < 10 ? PATCH : col; return c.map(v => v * s); });
}
const rod = (a, b, r) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 5, 1, true); return g.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new V3(1, 1, 1))); };
function build() {
  const P = []; for (let i = 0; i < N; i++) { P.push(gore(i), gore(i, true)); const a = new V3(...spot(i, 1, -.5, .004)), s = a.x > .02 ? 1 : a.x < -.02 ? -1 : 0, k = new V3(s * .13, .34, 0); P.push(paint(rod(k, a, .008), LINE)); }
  for (const s of [-1, 1]) P.push(paint(rod(new V3(s * .10, -.02, 0), new V3(s * .13, .35, 0), .014), PATCH)); P.push(paint(new THREE.SphereGeometry(.05, 12, 8).translate(0, TOP, 0), PATCH));
  const G = mergeGeometries(P.map(g => { g.morphAttributes = {}; return g; })); G.computeBoundingSphere(); models.chute = { name: 'chute', G, L: [G], bones: [], e: 1 };
}
const p = new V3(), q = new THREE.Quaternion();
export class Chute {
  constructor(R) { build(); this.P = new Prop(R, 'chute'); this.P.mesh.frustumCulled = false; this.P.on = false; this.open = new Spring(210, 15); this.lx = new Spring(26, 3.2); this.lz = new Spring(30, 3.4); this.off = 9; this.t = 0; }
  // once a picture, after the hero's body
  step(dt, H, hob) {
    const c = H.chute, up = c && !c.bare, m = this.P.mesh; this.t += dt; if (up && !this.was) { this.open.x = .55; this.open.v = 6; this.lx.x = .16; this.lx.v = 0; this.lz.x = (Math.random() < .5 ? -1 : 1) * .13; this.lz.v = 0; this.off = 9; } if (!up && this.was) this.off = 0; this.was = up; if (!up) this.off += dt;
    // landed: it tips over behind him, falls in and is pulled back into Dennis
    const FOLD = .55, f = clamp(this.off / FOLD); this.P.on = hob.show && (up || this.off < FOLD); if (!this.P.on) return; this.lean = [this.lx.step(0, dt), this.lz.step(0, dt)]; const w = this.open.step(1, dt), air = 1 + sin(this.t * 13) * .012, b = up ? 0 : sm(0, .75, f), z = up ? 1 : 1 - sm(.35, 1, f);
    p.set(0, .93, -.06).applyAxisAngle(UP, H.yaw).add(H.pos); m.position.copy(p); m.quaternion.setFromAxisAngle(UP, H.yaw).multiply(eu(q, this.lean[0] - b * 1.35, b * .3, this.lean[1])); const wide = max(.03, w * air * (1 - b * .45) * z); m.scale.set(wide, max(.03, (1.12 - .12 * w) * (1 - b * .30) * z), wide);
  }
}
