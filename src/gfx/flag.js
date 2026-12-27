// The banner a boss is introduced with: a sheet of printed paper as wide as the picture that rolls out behind him, with his name on it. Unlike the ribbon of a new weapon (banner.js) it hangs in the world, so that he can stand in front of it, take hold of it and do away with it.
// It is a net of points worked out anew in every picture. What can happen to it: gather (into a fist, a ball or a mouth), fold, shred, smash.
import * as THREE from 'three'; import { mat } from './render.js'; import { COMMON } from './shaders.js'; import { clamp, sm, mix, curve } from './pose.js';
const V3 = THREE.Vector3, { sin, cos, abs, PI, max, min, hypot, floor, ceil, exp } = Math, hash = (i, j = 0) => { const x = sin(i * 127.1 + j * 311.7) * 43758.5453; return x - floor(x); }, wave = (i, j) => hash(i, j) * 2 - 1;
const NX = 64, NY = 14, LX = NX + 1, LY = NY + 1, NL = LX * LY, NC = NX * NY, a = new V3(), b = new V3();
// uF: from x to y (0 to 1 along the sheet) it begins to count as if it were only z away from the eye, so that no lamp post and no branch covers the name. w: how much of that
const VS = 'uniform vec4 uF; in vec4 pc; out vec2 u; out vec3 n; out vec3 p; void main(){u=uv;n=normal;p=position;vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;q.z=mix(q.z,max(q.z,-uF.z),uF.w*smoothstep(uF.x,uF.y,uv.x));q=projectionMatrix*q;gl_Position.z=q.z/q.w*gl_Position.w;}';
const FS = COMMON + `uniform sampler2D uT; uniform vec3 uKey; uniform vec4 uDark; uniform float uK; in vec2 u; in vec3 n; in vec3 p; out vec4 o;
void main(){vec3 N=normalize(cross(dFdx(p),dFdy(p)));N=normalize(mix(N,normalize(n)*(dot(n,N)<0.?-1.:1.),.55));if(dot(N,uCam-p)<0.)N=-N;
 vec3 c=texture(uT,u).rgb;c*=c;if(!gl_FrontFacing)c=mix(c,vec3(.80,.70,.52),.80);
 float l=.42+.72*max(dot(N,uKey),0.);vec2 d=(u-uDark.xy)/uDark.zw;l*=1.-.50*exp(-dot(d,d));o=vec4(c*l*uK,0.);}`;
const hex = (h, k = 1, w = 0) => { const n = parseInt(h.slice(1), 16), q = [n >> 16, n >> 8 & 255, n & 255].map(x => min(255, Math.round(x * k + (255 - x * k) * w))); return `rgb(${q})`; };
export class Flag {
  constructor(R) {
    this.R = R; this.cv = document.createElement('canvas'); this.tex = null; this.L = new Float32Array(NL * 3); this.H = new Float32Array(NL * 3); this.n = new Float32Array(NL * 3); this.on = false;
    const G = this.geo = new THREE.BufferGeometry(), at = (n, s) => new THREE.BufferAttribute(new Float32Array(NC * 4 * n), n).setUsage(s); this.P = at(3, THREE.DynamicDrawUsage); this.N = at(3, THREE.DynamicDrawUsage); this.U = at(2, THREE.StaticDrawUsage);
    G.setAttribute('position', this.P); G.setAttribute('normal', this.N); G.setAttribute('uv', this.U); const I = []; this.S = []; this.Q = [];
    // no straight tears: the points of the net stand a little off their places, and the print with them
    for (let j = 0; j < LY; j++) for (let i = 0; i < LX; i++) this.S.push(i && i < NX ? (i + wave(i, j) * .34) / NX * 2 - 1 : i / NX * 2 - 1, j && j < NY ? (j + wave(i + 90, j) * .30) / NY * 2 - 1 : j / NY * 2 - 1);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = j * NX + i, q = [j * LX + i, j * LX + i + 1, (j + 1) * LX + i, (j + 1) * LX + i + 1]; this.Q.push(q); q.forEach((k, e) => this.U.setXY(c * 4 + e, this.S[k * 2] * .5 + .5, this.S[k * 2 + 1] * .5 + .5)); I.push(c * 4, c * 4 + 1, c * 4 + 2, c * 4 + 2, c * 4 + 1, c * 4 + 3); }
    G.setIndex(I); this.mat = mat(VS, FS, { side: THREE.DoubleSide, uniforms: { uT: { value: null }, uKey: { value: new V3(0, 1, 0) }, uDark: { value: new THREE.Vector4(.5, .5, .1, .5) }, uK: { value: 1 }, uF: { value: new THREE.Vector4(.47, .53, 1, 0) } } }); this.mesh = new THREE.Mesh(G, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; R.scene.add(this.mesh);
  }
  // the print. wide: width by height, x: where the name stands (0 to 1), room: how much of the width it may take
  write(name, sub, col, wide, x, room) {
    const c = this.cv, H = 448, W = c.width = min(2560, Math.round(H * wide)), k = W / (H * wide); c.height = H; const g = c.getContext('2d'); g.clearRect(0, 0, W, H); g.save(); g.scale(k, 1); const w = W / k, navy = '#0c1d33', cream = '#fff3d6';
    g.fillStyle = navy; g.fillRect(0, 0, w, H); const q = g.createLinearGradient(0, 40, 0, H - 40); q.addColorStop(0, hex(col, 1, .12)); q.addColorStop(1, hex(col, .72)); g.fillStyle = q; g.fillRect(0, 40, w, H - 80);
    // rays from behind the name, dots like print, and his name very large and faint
    const cx = w * x; g.save(); g.beginPath(); g.rect(0, 40, w, H - 80); g.clip(); g.fillStyle = hex(col, 1, .30); for (let i = 0; i < 28; i += 2) { const e = i / 28 * 2 * PI, f = e + PI / 28; g.globalAlpha = .55; g.beginPath(); g.moveTo(cx, H / 2); g.lineTo(cx + cos(e) * w, H / 2 + sin(e) * w); g.lineTo(cx + cos(f) * w, H / 2 + sin(f) * w); g.fill(); }
    g.globalAlpha = .8; g.fillStyle = hex(col, .52); for (let j = 0; j < 14; j++) for (let i = 0; i < w / 15; i++) { const X = i * 15 + (j & 1) * 7.5, r = 7.4 * (1 - j / 13) * (.55 + .45 * abs(X - cx) / w); if (r > .8) { g.beginPath(); g.arc(X, H - 44 - j * 12, r, 0, 7); g.fill(); } } g.restore();
    g.fillStyle = cream; g.fillRect(0, 26, w, 9); g.fillRect(0, H - 35, w, 9); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    let f = 218; g.font = f + 'px L'; const l = g.measureText(name).width; f *= min(1, w * room / l); g.font = f + 'px L'; const y = H * (sub ? .435 : .51), txt = (s, dx, dy, lw, st, fi) => { if (lw) { g.lineWidth = lw; g.strokeStyle = st; g.strokeText(s, cx + dx, y + dy); } if (fi) { g.fillStyle = fi; g.fillText(s, cx + dx, y + dy); } };
    txt(name, 7, 10, 40, '#060f1c'); txt(name, 0, 0, 38, navy); const t = g.createLinearGradient(0, y - f * .4, 0, y + f * .4); t.addColorStop(0, cream); t.addColorStop(.5, '#fff0c4'); t.addColorStop(1, '#ffc451'); txt(name, 0, 0, 0, 0, t);
    if (sub) { g.font = '58px L'; const m = g.measureText(sub).width + 70, y2 = y + f * .5 + 62; g.save(); g.translate(cx, min(H - 78, y2)); g.rotate(-.012); g.fillStyle = navy; g.fillRect(-m / 2, -39, m, 78); g.fillStyle = cream; g.fillText(sub, 0, 4); g.restore(); } g.restore();
    this.tex?.dispose(); this.tex = new THREE.CanvasTexture(c); this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.anisotropy = 8; this.mat.uniforms.uT.value = this.tex; this.R.r.initTexture(this.tex);
  }
  // it rolls out. o: middle, x: to the right in the picture, n: towards the eye, w, h: half its size, all in the world. boss: where he stands in it, -1 to 1, and how much he shades. near: see uF, until free() is called
  hang({ o, x, n, w, h, tilt = .05, boss = [0, 0, .2, .8], k = 1, near = 0 }) {
    this.o = o.clone(); this.w = w; this.h = h; this.n0 = n.clone(); this.x = x.clone().multiplyScalar(cos(tilt)); this.x.y = sin(tilt); this.y = new V3().crossVectors(n, this.x).normalize(); this.t = 0; this.T = 0; this.how = null; this.on = this.mesh.visible = true; this.k = k;
    this.front = !!near; this.mat.uniforms.uF.value.z = near || 1; this.mat.uniforms.uF.value.w = near ? 1 : 0; this.mat.uniforms.uKey.value.copy(n).multiplyScalar(.8).addScaledVector(this.y, .55).addScaledVector(this.x, -.25).normalize(); this.mat.uniforms.uDark.value.set(boss[0] * .5 + .5, boss[1] * .5 + .5, boss[2] * .5, boss[3] * .5); this.step(0);
  }
  world(x, y, z, out) { return out.copy(this.o).addScaledVector(this.x, x).addScaledVector(this.y, y).addScaledVector(this.n0, z); }
  local(p, out) { a.copy(p).sub(this.o); return out.set(a.dot(this.x), a.dot(this.y), a.dot(this.n0)); }
  // ---- what happens to it. All of them take k, from 0 to 1, and are called anew in every picture
  // it runs together at p (a hand, a mouth), beginning at `from`, where it was taken hold of. r: how big the ball is, turn: how far the ball has rolled
  gather(k, p, from, r, turn = 0) { this.how = 'gather'; this.g = { k, p: this.local(p, (this.gp ??= new V3())), q: from ? this.local(from, (this.gq ??= new V3())) : (this.gq ??= new V3()), r, turn }; }
  // edge on edge, again and again, and on the way to p
  fold(k, p, s = 1) { this.how = 'fold'; this.g = { k, p: this.local(p, (this.gp ??= new V3())), s }; }
  // into strips, one after the other from the side `dir` comes from. t: seconds since it began, over: how long it takes to get to the other side
  shred(t, over = .5, dir = 1) { if (this.how !== 'shred') this.cut((i, j) => floor(i / 2.4) + 40 * floor(((i * 7 % 3) + j) / 7)); this.how = 'shred'; this.g = { t, over, dir }; }
  // to pieces, from the point p outwards
  smash(t, p) { if (this.how !== 'smash') { const E = [...Array(34)].map((_, i) => [hash(i, 3) * NX, hash(i, 9) * NY]); this.cut((i, j) => { let m = 0, d = 1e9; E.forEach(([x, y], e) => { const q = (x - i) ** 2 + ((y - j) * 1.6) ** 2; if (q < d) { d = q; m = e; } }); return m; }); } this.how = 'smash'; this.g = { t, p: this.local(p, (this.gp ??= new V3())) }; }
  // which cell belongs to which piece, and where the middle of each piece is
  cut(f) { const M = this.pc = new Map(); this.pi = this.Q.map((q, c) => { const k = f(c % NX, floor(c / NX)); let m = M.get(k); if (!m) M.set(k, m = { k: M.size + 1, x: 0, y: 0, n: 0 }); m.x += this.S[q[0] * 2]; m.y += this.S[q[0] * 2 + 1]; m.n++; return m; }); for (const m of M.values()) { m.x *= this.w / m.n; m.y *= this.h / m.n; m.ax = new V3(wave(m.k, 1), wave(m.k, 2), wave(m.k, 3)).normalize(); m.q = new THREE.Quaternion(); m.p = new V3(); } }
  free() { this.front = false; }
  gone() { this.on = this.mesh.visible = false; }
  end() { this.gone(); this.R.scene.remove(this.mesh); this.geo.dispose(); this.mat.dispose(); this.tex?.dispose(); this.tex = null; }
  step(dt) {
    if (!this.on) return; const { L, w, h, S } = this, t = this.t += dt, F = -w + 2.12 * w * (1 - (1 - clamp(t / .42)) ** 2.4), r0 = h * .20, G = this.g, how = this.how, jolt = exp(-max(0, t - .3) * 5) * sin(t * 26) * .10 * h; this.mat.uniforms.uK.value = this.k / max(.2, this.R.exposure || 1);  if (!this.front) this.mat.uniforms.uF.value.w *= exp(-dt * 25); if (how) this.mat.uniforms.uDark.value.z = max(.001, this.mat.uniforms.uDark.value.z * exp(-dt * 9));
    let far = 1; if (how === 'gather') { const q = G.q; far = hypot(max(abs(-w - q.x), abs(w - q.x)), h + abs(q.y)); }
    for (let i = 0; i < NL; i++) {
      const s = S[i * 2], q = S[i * 2 + 1]; let x = s * w, y = q * h, z = h * (.07 * sin(s * 7 - t * 2.6) + .035 * sin(s * 17 + q * 2 - t * 4.1)) + jolt * (1 - s * s);
      if (x > F) { const e = min((x - F) / r0, 5.4); x = F + r0 * sin(e); z += r0 * (1 - cos(e)); }
      if (how === 'gather') {
        const d = hypot(x - G.q.x, y - G.q.y) / far, e = sm(0, 1, (G.k * 1.75 - d) / .75), m = sin(e * PI), u = s * 9.4 + G.turn, c = q * PI / 2, R = G.r * (.70 + .42 * hash(i)); const bx = G.p.x + R * cos(c) * cos(u), by = G.p.y + R * sin(c), bz = G.p.z + R * cos(c) * sin(u);
        x = mix(x, bx, e) + m * h * .16 * wave(i, 5); y = mix(y, by, e) + m * h * .16 * wave(i, 6); z = mix(z, bz, e) + m * h * .34 * sin(s * 31 + q * 3);
      } else if (how === 'fold') {
        let k = G.k * 5, W = w, Y = h, lay = 0; z *= 1 - clamp(k); for (let m = 0; m < 5; m++) { const e = sm(0, 1, clamp(k - m)), th = e * PI * .995; if (m === 1 || m === 3) { if (y > 0) { const l = y; y = l * cos(th); z += l * sin(th) + .02 * e * (m + 1); } y += Y / 2 * e; Y -= Y / 2 * e; } else { if (x > 0) { const l = x; x = l * cos(th); z += l * sin(th) + .02 * e * (m + 1); } x += W / 2 * e; W -= W / 2 * e; } }
        const c = sm(.15, .95, G.k), up = sin(c * PI) * h * .9, sc = mix(1, G.s, sm(.4, 1, G.k)); x = x * sc + G.p.x * c; y = y * sc + G.p.y * c + up; z = z * sc + G.p.z * c;
      }
      this.world(x, y, z, b); L[i * 3] = b.x; L[i * 3 + 1] = b.y; L[i * 3 + 2] = b.z;
    }
    // normals from the neighbours, then every cell gets its own four corners, moved with its piece if it is in pieces
    const n = this.n; for (let j = 0; j < LY; j++) for (let i = 0; i < LX; i++) { const l = (j * LX + max(0, i - 1)) * 3, r = (j * LX + min(NX, i + 1)) * 3, d = (max(0, j - 1) * LX + i) * 3, u = (min(NY, j + 1) * LX + i) * 3, k = (j * LX + i) * 3, ax = L[r] - L[l], ay = L[r + 1] - L[l + 1], az = L[r + 2] - L[l + 2], bx = L[u] - L[d], by = L[u + 1] - L[d + 1], bz = L[u + 2] - L[d + 2]; const X = ay * bz - az * by, Y = az * bx - ax * bz, Z = ax * by - ay * bx, m = 1 / (hypot(X, Y, Z) || 1); n[k] = X * m; n[k + 1] = Y * m; n[k + 2] = Z * m; }
    const P = this.P.array, N = this.N.array, parts = how === 'shred' || how === 'smash'; if (parts) for (const m of this.pc.values()) this.piece(m, G, how);
    for (let c = 0, o = 0; c < NC; c++) { const q = this.Q[c], m = parts ? this.pi[c] : null; for (let e = 0; e < 4; e++, o += 3) { const k = q[e] * 3; if (m && m.e > 0) { a.set(L[k] - m.c.x, L[k + 1] - m.c.y, L[k + 2] - m.c.z).multiplyScalar(m.s).applyQuaternion(m.q); P[o] = m.c.x + a.x + m.p.x; P[o + 1] = m.c.y + a.y + m.p.y; P[o + 2] = m.c.z + a.z + m.p.z; a.set(n[k], n[k + 1], n[k + 2]).applyQuaternion(m.q); N[o] = a.x; N[o + 1] = a.y; N[o + 2] = a.z; } else { P[o] = L[k]; P[o + 1] = L[k + 1]; P[o + 2] = L[k + 2]; N[o] = n[k]; N[o + 1] = n[k + 1]; N[o + 2] = n[k + 2]; } } }
    this.P.needsUpdate = this.N.needsUpdate = true;
  }
  // where one piece is by now
  piece(m, G, how) {
    const { w, h } = this, R = i => hash(m.k, i), W = i => wave(m.k, i); m.c ??= this.world(m.x, m.y, 0, new V3()); const out = m.x / w;
    if (how === 'shred') { const t0 = (G.dir > 0 ? 1 - out : 1 + out) * .5 * G.over + R(4) * .10, e = m.e = max(0, G.t - t0), v = 1 - exp(-e * 2.2); b.copy(this.x).multiplyScalar(-G.dir * (7 + 5 * R(5)) * v + sin(e * 5 + R(6) * 6) * .5 * v).addScaledVector(this.n0, (1 + 6 * R(7)) * v); b.y += (4 + 5 * R(8)) * v - 3.6 * e * e; m.p.copy(b); m.q.setFromAxisAngle(m.ax, e * (4 + 6 * R(9))); m.s = 1 - sm(1.1, 1.7, e); }
    else { const dx = m.x - G.p.x, dy = m.y - G.p.y, d = hypot(dx, dy), e = m.e = max(0, G.t - d * .012), v = 1 - exp(-e * 2.5); b.copy(this.x).multiplyScalar((dx / (d + 2) * 5 + W(5) * 2) * v).addScaledVector(this.n0, (2 + 5 * R(7)) * v); b.y += (dy / (d + 2) * 4 + 3 * R(8)) * v - 9 * e * e; m.p.copy(b); m.q.setFromAxisAngle(m.ax, e * (2 + 5 * R(9))); m.s = 1 - sm(.9, 1.4, e); }
  }
}
