// The sheet the Tow Truck is introduced with: a roll-down gate of ribbed tin with his name on it. It doesn't hang like cloth: it drops, booms, takes dents that stay, gets a hole with petals, and folds up sharp when it is pulled out by its middle.
// The same calls as src/gfx/flag.js, so that src/intro.js can use it: write, cut, hang, step, drift, gone, end, on, mesh. What happens to it (all of it from outside, in every picture): dent, burst, pull, wad, flat.
import * as THREE from 'three'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js'; import { clamp, sm, mix } from '../../gfx/pose.js';
const V3 = THREE.Vector3, { sin, cos, abs, PI, max, min, hypot, floor, exp, sqrt, atan2 } = Math, hash = (i, j = 0) => { const x = sin(i * 127.1 + j * 311.7) * 43758.5453; return x - floor(x); }, wave = (i, j) => hash(i, j) * 2 - 1;
const NX = 96, NY = 32, NC = NX * NY, RIB = 9, PETALS = 7, SCRAP = 46, a = new V3(), b = new V3(), hex = (h, k = 1, w = 0) => { const n = parseInt(h.slice(1), 16), q = [n >> 16, n >> 8 & 255, n & 255].map(x => min(255, Math.round(x * k + (255 - x * k) * w))); return `rgb(${q})`; };
const VS = 'out vec2 u; out vec3 n; out vec3 p; void main(){u=uv;n=normal;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
// painted tin: flat faces with sharp edges, a hard shine that runs over the ribs, bare zinc on the back and along every fold (uBent: how much the paint has suffered)
const FS = COMMON + `uniform sampler2D uT; uniform vec3 uKey; uniform vec3 uSky; uniform float uK; uniform float uBent; in vec2 u; in vec3 n; in vec3 p; out vec4 o;
void main(){vec3 F=normalize(cross(dFdx(p),dFdy(p)));vec3 V=normalize(uCam-p);if(dot(F,V)<0.)F=-F;float r=sin(u.y*6.2832*${RIB}.);vec3 N=normalize(F+vec3(0.,1.,0.)*r*.42);
 vec4 t=texture(uT,u);vec3 c=t.rgb;c*=c;float back=gl_FrontFacing?0.:1.;float sc=fract(sin(dot(floor(u*vec2(620.,190.)),vec2(12.9,78.2)))*43758.5);float bare=max(back,smoothstep(.80,.97,sc)*uBent*.8);vec3 zinc=vec3(.42,.44,.47)*(.8+.3*sc);c=mix(c,zinc,bare);
 float d=max(dot(N,uKey),0.);vec3 H=normalize(uKey+V);float s=pow(max(dot(N,H),0.),mix(38.,60.,bare));vec3 R=reflect(-V,N);float e=pow(1.-max(dot(N,V),0.),4.);vec3 sky=mix(vec3(.16,.13,.12),uSky,smoothstep(-.3,.6,R.y));
 o=vec4((c*(.24+.90*d)+sky*(mix(.16,.5,bare)+.5*e)+vec3(1.,.86,.66)*s*mix(.8,1.4,bare)*step(.05,d))*uK*(1.-back*.45),0.);}`;
const tri = x => 1 - 4 * abs(x - floor(x) - .5), QM = new THREE.Quaternion();
export class Shutter {
  // hole: where the hook comes through (0 to 1 across, 0 to 1 up), r: how wide the petals open, in heights of the sheet
  constructor(R, { hole = [.5, .5], r = .2 } = {}) {
    this.R = R; this.hole = hole; this.r = r; this.on = false; this.cv = document.createElement('canvas'); this.tex = null; this.mesh = null; this.geo = null; this.n0 = new V3(0, 0, 1);
    this.mat = mat(VS, FS, { side: THREE.DoubleSide, uniforms: { uT: { value: null }, uKey: { value: new V3(0, 1, 0) }, uSky: { value: new V3(.62, .62, .78) }, uK: { value: 1 }, uBent: { value: 0 } } });
  }
  // the print: his name, warning stripes above and below, and years of doors slammed shut
  write(name, col, wide, x = .5, room = .7) {
    const c = this.cv, H = 512, W = c.width = min(2560, Math.round(H * wide)), k = W / (H * wide); c.height = H; const g = c.getContext('2d'); g.save(); g.scale(k, 1); const w = W / k, navy = '#0c1420', cream = '#fff3d6', cx = w * x;
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, hex(col, 1, .10)); q.addColorStop(1, hex(col, .74)); g.fillStyle = q; g.fillRect(0, 0, w, H);
    for (const y of [0, H - 62]) { g.save(); g.beginPath(); g.rect(0, y, w, 62); g.clip(); g.fillStyle = '#f0b429'; g.fillRect(0, y, w, 62); g.fillStyle = navy; for (let i = -2; i < w / 62; i++) { g.beginPath(); g.moveTo(i * 92, y + 62); g.lineTo(i * 92 + 46, y + 62); g.lineTo(i * 92 + 108, y); g.lineTo(i * 92 + 62, y); g.fill(); } g.restore(); }
    // rust from the rivets, scratches, a few old dents in the paint
    for (let i = 0; i < 70; i++) { const X = hash(i, 1) * w, Y = 62 + hash(i, 2) * (H - 124), l = 14 + 90 * hash(i, 3); g.globalAlpha = .10 + .16 * hash(i, 4); const s = g.createLinearGradient(0, Y, 0, Y + l); s.addColorStop(0, '#5a2a12'); s.addColorStop(1, 'rgba(90,42,18,0)'); g.fillStyle = s; g.fillRect(X, Y, 3 + 9 * hash(i, 5), l); } for (let i = 0; i < 120; i++) { g.globalAlpha = .12 + .2 * hash(i, 6); g.strokeStyle = i & 1 ? '#fff' : navy; g.lineWidth = 1 + 1.6 * hash(i, 7); const X = hash(i, 8) * w, Y = hash(i, 9) * H; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + wave(i, 10) * 90, Y + wave(i, 11) * 26); g.stroke(); } g.globalAlpha = 1;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let f = 288; g.font = f + 'px L'; f *= min(1, w * room / g.measureText(name).width); g.font = f + 'px L'; const y = H * .515; const ink = (dx, dy, lw, st) => { g.lineWidth = lw; g.strokeStyle = st; g.strokeText(name, cx + dx, y + dy); }; ink(8, 11, 42, '#04080f'); ink(0, 0, 40, navy); const t = g.createLinearGradient(0, y - f * .4, 0, y + f * .4); t.addColorStop(0, cream); t.addColorStop(.5, '#fff0c4'); t.addColorStop(1, '#ffc451'); g.fillStyle = t; g.fillText(name, cx, y);
    g.fillStyle = '#2a2f36'; for (let X = 24; X < w; X += 74) for (const Y of [74, H - 74]) { g.beginPath(); g.arc(X, Y, 6, 0, 7); g.fill(); } g.restore();
    this.tex?.dispose(); this.tex = new THREE.CanvasTexture(c); this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.anisotropy = 8; this.mat.uniforms.uT.value = this.tex; this.R.r.initTexture(this.tex);
  }
  cut(w, h) {
    this.w = w; this.h = h; this.X0 = (this.hole[0] * 2 - 1) * w; this.Y0 = (this.hole[1] * 2 - 1) * h; const P = this.P0 = new Float32Array(NC * 8), pet = this.pet = new Int8Array(NC), U = new Float32Array(NC * 8), I = [], R = this.r * 2 * h;
    const S = (i, j) => [(i && i < NX ? i + wave(i, j) * .30 : i) / NX * 2 - 1, (j && j < NY ? j + wave(i + 90, j) * .26 : j) / NY * 2 - 1];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = j * NX + i; let mx = 0, my = 0; [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]].forEach(([x, y], e) => { const [s, q] = S(x, y), o = (c * 4 + e) * 2; P[o] = s * w; P[o + 1] = q * h; mx += s * w / 4; my += q * h / 4; U[o] = s * .5 + .5; U[o + 1] = q * .5 + .5; }); const d = hypot(mx - this.X0, my - this.Y0); pet[c] = d < R ? floor((atan2(my - this.Y0, mx - this.X0) + PI) / (2 * PI) * PETALS) % PETALS : -1; const v = c * 4; (i + j) & 1 ? I.push(v, v + 1, v + 2, v + 2, v + 1, v + 3) : I.push(v, v + 1, v + 3, v, v + 3, v + 2); }
    this.mesh?.removeFromParent(); this.geo?.dispose(); const G = this.geo = new THREE.BufferGeometry(); this.pos = new THREE.BufferAttribute(new Float32Array(NC * 12), 3).setUsage(THREE.DynamicDrawUsage); G.setAttribute('position', this.pos); G.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NC * 12), 3)); G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); G.setIndex(I); this.mesh = new THREE.Mesh(G, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.R.scene.add(this.mesh);
  }
  hang({ o, x, n, floor: fl = 0 }) {
    this.o = o.clone(); this.n0 = n.clone(); this.ax = x.clone(); this.ay = new V3(0, 1, 0); this.fl = fl; this.t = 0; this.D = []; this.boom = []; this.petal = 0; this.k = 0; this.p = null; this.q = new THREE.Quaternion(); this.sq = 0; this.mat.uniforms.uKey.value.copy(n).multiplyScalar(.55).addScaledVector(this.ay, .75).addScaledVector(this.ax, -.45).normalize(); this.on = this.mesh.visible = true; this.step(0);
  }
  world(x, y, z, out = new V3()) { return out.copy(this.o).addScaledVector(this.ax, x).addScaledVector(this.ay, y).addScaledVector(this.n0, z); }
  local(p, out = new V3()) { a.copy(p).sub(this.o); return out.set(a.dot(this.ax), a.dot(this.ay), a.dot(this.n0)); }
  // ---- what is done to it
  // something hits it from behind: at x, y (metres from its middle), r wide, d deep towards the eye. It stays bent, and all of it rings
  dent(x, y, r, d) { this.D.push({ x, y, r, d, t: 0 }); this.ring(d * .5, x, y); }
  ring(k, x = 0, y = 0) { this.boom.push({ k, x, y, t: 0 }); if (this.boom.length > 4) this.boom.shift(); }
  // the hole: k from 0 (shut) to 1 (the petals stand out towards the eye)
  burst(k) { this.petal = max(this.petal, k); }
  // pulled by the hole. k: how far it has folded up towards it (0 to 1), p: where the hook is now, q: how it has turned since, flat: 0 to 1, how much it has been beaten flat on the ground
  pull(k, p, q = null, flat = 0) { this.k = max(this.k, k); this.p = this.local(p, this.p || new V3()); if (q) this.q.copy(q); this.sq = flat; }
  free() { } gone() { this.on = false; if (this.mesh) this.mesh.visible = false; }
  end() { this.gone(); this.mesh?.removeFromParent(); this.geo?.dispose(); if (this.bits) { this.R.scene.remove(this.bits.M); this.bits.G.dispose(); this.bits = null; } this.mat.dispose(); this.tex?.dispose(); this.tex = null; }
  step(dt) {
    if (!this.on) return; const { w, h, X0, Y0, P0, pet, k, p, D } = this, t = this.t += dt, A = this.pos.array, R = this.r * 2 * h, F = .30, top = h * 2.4;
    // it falls like a stone, bangs on its stop, jumps once and stands
    const drop = t < F ? top * (1 - (t / F) ** 2) : h * .16 * abs(sin((t - F) * 17)) * exp(-(t - F) * 13); if (t >= F && !this.down) { this.down = true; this.ring(.30); } for (const l of [...D, ...this.boom]) l.t += dt;
    this.mat.uniforms.uK.value = 1 / max(.2, this.R.exposure || 1); this.mat.uniforms.uBent.value = clamp(D.length * .12 + k * 1.2);
    // how far across and up it is still open, the folds between keep its length
    const sx = mix(1, .085, sm(0, 1, k)), sy = mix(1, .30, sm(.25, 1, k)), fx = sqrt(max(0, 1 - sx * sx)), fy = sqrt(max(0, 1 - sy * sy)), LX = h * .62, LY = h * .74, away = sm(.30, .62, k), px = p ? p.x - X0 : 0, py = p ? p.y - Y0 : 0, pz = p ? p.z : 0;
    for (let c = 0; c < NC; c++) {
      const s = pet[c]; let hx = 0, hy = 0; if (s >= 0 && this.petal) { const g = (s + .5) / PETALS * 2 * PI - PI; hx = cos(g); hy = sin(g); }
      for (let e = 0; e < 4; e++) {
        const i = c * 4 + e, X = P0[i * 2], Y = P0[i * 2 + 1]; let x = X - X0, y = Y - Y0, z = 0; const d = hypot(x, y);
        for (const l of D) { const m = hypot(X - l.x, Y - l.y) / l.r, u = min(1, l.t / .045); if (m < 1.7) z += l.d * u * max(0, 1 - m + .16 * wave(floor(X / h * 5), floor(Y / h * 5))) ** 1.25; } for (const l of this.boom) { const m = hypot(X - l.x, Y - l.y); z += l.k * exp(-l.t * 6) * sin(l.t * 62 - m * 1.6) * (.4 + .6 * cos(X / w * 1.5)); }
        // the petals: each turns round its foot
        if (s >= 0 && this.petal) { const along = max(0, R - (x * hx + y * hy)), th = this.petal * (1.9 + .5 * hash(s, 2)), l = along; x += hx * l * (1 - cos(th)); y += hy * l * (1 - cos(th)); z += l * sin(th); }
        if (k > 0) {
          // folds as tin makes them: straight, sharp, no two as wide as each other
          const ux = X / LX + .5 * hash(floor(Y / h * 2.2), 3) + .25 * y / h, uy = Y / LY + .4 * hash(floor(X / h * 1.3), 4), zx = tri(ux) * LX * .25 * fx * (.6 + .8 * hash(floor(ux), 5)), zy = tri(uy) * LY * .25 * fy * (.6 + .8 * hash(floor(uy), 6)); x = x * sx + zy * .35; y = y * sy + zx * .30 * fy; z = z * (1 - .75 * k) + zx + zy;
          // what is near the hook has gone with it, the rest follows
          const near = max(away, exp(-d / (h * 1.5)) * sm(0, .12, k)); a.set(x, y, z); if (away > 0) a.applyQuaternion(QM.identity().slerp(this.q, away)); if (this.sq) { a.y *= 1 - .72 * this.sq; a.x *= 1 + .35 * this.sq; a.z *= 1 + .25 * this.sq; } x = a.x + px * near; y = a.y + py * near; z = a.z + pz * near;
        }
        const o = i * 3; A[o] = this.o.x + this.ax.x * (x + X0) + this.n0.x * z; A[o + 1] = max(this.fl + .02 + .03 * hash(c, 8), this.o.y + y + Y0 + drop); A[o + 2] = this.o.z + this.ax.z * (x + X0) + this.n0.z * z;
      }
    }
    this.pos.needsUpdate = true;
  }
  // rivets and shreds of tin that fly off, spin, ring on the ground and lie there. d: which way, k: how hard
  shed(p, n, k = 6, d = this.n0) {
    if (!this.bits) { const G = new THREE.BufferGeometry(), I = []; for (let r = 0; r < SCRAP; r++) I.push(r * 4, r * 4 + 1, r * 4 + 2, r * 4 + 2, r * 4 + 1, r * 4 + 3); for (const [m, s] of [['position', 3], ['normal', 3], ['uv', 2]]) G.setAttribute(m, new THREE.BufferAttribute(new Float32Array(SCRAP * 4 * s), s).setUsage(THREE.DynamicDrawUsage)); G.setIndex(I); const M = new THREE.Mesh(G, this.mat); M.frustumCulled = false; this.R.scene.add(M); this.bits = { G, M, L: [] }; }
    const { L, G } = this.bits, U = G.attributes.uv, R = Math.random; for (; n > 0 && L.length < SCRAP; n--) { const i = L.length, s = .05 + .20 * R() ** 2, u = R() * .9, v_ = R() * .85; for (let e = 0; e < 4; e++) U.setXY(i * 4 + e, u + (e & 1) * .03, v_ + (e >> 1) * .08); L.push({ p: p.clone(), v: d.clone().multiplyScalar(k * (.4 + R())).add(new V3(R() - .5, R() * .9, R() - .5).multiplyScalar(k)), q: new THREE.Quaternion().random(), ax: new V3(R() - .5, R() - .5, R() - .5).normalize(), sp: 8 + R() * 16, s, w: s * (.4 + R()), b: R() * .5, n: 0 }); } U.needsUpdate = true;
  }
  drift(dt) {
    if (!this.bits || dt <= 0) return; const { L, G } = this.bits, P = G.attributes.position; L.forEach((r, k) => { r.v.y -= 15 * dt; r.p.addScaledVector(r.v, dt); if (r.p.y < this.fl + .05) { r.p.y = this.fl + .05; if (r.v.y < 0) { r.v.y *= -.38; r.v.x *= .6; r.v.z *= .6; r.sp *= .5; if (r.n++ > 3) { r.v.set(0, 0, 0); r.sp = 0; } } } if (r.sp) r.q.premultiply(QM.setFromAxisAngle(r.ax, r.sp * dt)); for (let e = 0; e < 4; e++) { b.set((e & 1 ? 1 : -1) * r.s, (e >> 1 ? 1 : -1) * r.w, e === 3 ? r.b * r.s : 0).applyQuaternion(r.q).add(r.p); P.setXYZ(k * 4 + e, b.x, max(this.fl + .02, b.y), b.z); } }); P.needsUpdate = true; G.setDrawRange(0, L.length * 6);
  }
}
