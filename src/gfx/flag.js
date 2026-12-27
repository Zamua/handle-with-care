// The banner a boss is introduced with: a heavy canvas, wider than the picture, that is pulled across in front of him, with his name on it. It is a real cloth: points with weight, held together by threads (step). Nothing in it moves by itself.
// It gives way where something solid pushes against it from behind (solids), it hangs on what holds it (its two ends, his hands: grip), and it tears where a tear has been prepared, from the hole outwards, as far as he has pulled it (tear).
import * as THREE from 'three'; import { mat } from './render.js'; import { COMMON } from './shaders.js'; import { clamp, sm } from './pose.js';
const V3 = THREE.Vector3, { sin, cos, abs, PI, max, min, hypot, floor, ceil, exp, sqrt, atan2, sign } = Math,
  hash = (i, j = 0) => { const x = sin(i * 127.1 + j * 311.7) * 43758.5453; return x - floor(x); }, wave = (i, j) => hash(i, j) * 2 - 1;
const NX = 80, NY = 22, LX = NX + 1, LY = NY + 1, NC = NX * NY, a = new V3(), b = new V3();
const VS = 'out vec2 u; out vec3 n; out vec3 p; void main(){u=uv;n=normal;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
// thick cloth: the light runs along its folds, the sun shines through it, from behind the print shows pale and the wrong way round, and at a torn edge the raw side shows
const FS = COMMON + `uniform sampler2D uT; uniform vec3 uKey; uniform float uK; in vec2 u; in vec3 n; in vec3 p; out vec4 o;
void main(){vec3 N=normalize(cross(dFdx(p),dFdy(p)));N=normalize(mix(N,normalize(n)*(dot(n,N)<0.?-1.:1.),.80));vec3 V=normalize(uCam-p);if(dot(N,V)<0.)N=-N;
 vec3 c=texture(uT,u).rgb;c*=c;vec3 pr=c;if(!gl_FrontFacing)c=mix(c*.55+.05,vec3(.62,.52,.36),.45);
 float d=dot(N,uKey),l=.26+.95*max(d,0.)+.10*max(-d,0.),e=pow(1.-max(dot(N,V),0.),3.);o=vec4((c*l+pr*.55*max(-d,0.)+vec3(.75,.62,.42)*e*.16)*uK,0.);}`;
export const hex = (h, k = 1, w = 0) => { const n = parseInt(h.slice(1), 16), q = [n >> 16, n >> 8 & 255, n & 255].map(x => min(255, Math.round(x * k + (255 - x * k) * w))); return `rgb(${q})`; };
export class Flag {
  // hole: where he will come through (0 to 1 across, 0 to 1 up), r: how big the hole is, in heights of the canvas
  constructor(R, { hole = [.5, .5], r = .17 } = {}) {
    this.R = R; this.cv = document.createElement('canvas'); this.tex = null; this.on = false; this.hole = hole; this.r = r;
    // no straight tears: the points of the net stand a little off their places, and the print with them
    this.S = []; for (let j = 0; j < LY; j++) for (let i = 0; i < LX; i++) this.S.push(i && i < NX ? (i + wave(i, j) * .30) / NX * 2 - 1 : i / NX * 2 - 1, j && j < NY ? (j + wave(i + 90, j) * .28) / NY * 2 - 1 : j / NY * 2 - 1);
    this.mat = mat(VS, FS, { side: THREE.DoubleSide, uniforms: { uT: { value: null }, uKey: { value: new V3(0, 1, 0) }, uK: { value: 1 } } }); this.geo = null; this.mesh = null;
  }
  // the print: his name and nothing else. wide: width by height, x: where the name stands (0 to 1), room: how much of the width it may take
  write(name, col, wide, x = .5, room = .7) {
    const c = this.cv, H = 448, W = c.width = min(2560, Math.round(H * wide)), k = W / (H * wide); c.height = H; const g = c.getContext('2d'); g.clearRect(0, 0, W, H); g.save(); g.scale(k, 1); const w = W / k, navy = '#0c1d33', cream = '#fff3d6';
    g.fillStyle = navy; g.fillRect(0, 0, w, H); const q = g.createLinearGradient(0, 40, 0, H - 40); q.addColorStop(0, hex(col, 1, .12)); q.addColorStop(1, hex(col, .72)); g.fillStyle = q; g.fillRect(0, 40, w, H - 80);
    // rays from behind the name, dots like print, and his name very large and faint
    const cx = w * x; g.save(); g.beginPath(); g.rect(0, 40, w, H - 80); g.clip(); g.fillStyle = hex(col, 1, .30); for (let i = 0; i < 28; i += 2) { const e = i / 28 * 2 * PI, f = e + PI / 28; g.globalAlpha = .55; g.beginPath(); g.moveTo(cx, H / 2); g.lineTo(cx + cos(e) * w, H / 2 + sin(e) * w); g.lineTo(cx + cos(f) * w, H / 2 + sin(f) * w); g.fill(); }
    g.globalAlpha = .8; g.fillStyle = hex(col, .52); for (let j = 0; j < 14; j++) for (let i = 0; i < w / 15; i++) { const X = i * 15 + (j & 1) * 7.5, r = 7.4 * (1 - j / 13) * (.55 + .45 * abs(X - cx) / w); if (r > .8) { g.beginPath(); g.arc(X, H - 44 - j * 12, r, 0, 7); g.fill(); } } g.restore();
    g.fillStyle = cream; g.fillRect(0, 26, w, 9); g.fillRect(0, H - 35, w, 9); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    let f = 262; g.font = f + 'px L'; const l = g.measureText(name).width; f *= min(1, w * room / l); g.font = f + 'px L'; const y = H * .51, txt = (s, dx, dy, lw, st, fi) => { if (lw) { g.lineWidth = lw; g.strokeStyle = st; g.strokeText(s, cx + dx, y + dy); } if (fi) { g.fillStyle = fi; g.fillText(s, cx + dx, y + dy); } };
    txt(name, 7, 10, 40, '#060f1c'); txt(name, 0, 0, 38, navy); const t = g.createLinearGradient(0, y - f * .4, 0, y + f * .4); t.addColorStop(0, cream); t.addColorStop(.5, '#fff0c4'); t.addColorStop(1, '#ffc451'); txt(name, 0, 0, 0, 0, t);
    // sewn all round, with eyes for the ropes, and washed too often
    g.setLineDash([16, 11]); g.lineWidth = 3; g.strokeStyle = 'rgba(255,243,214,.55)'; for (const Y of [14, H - 14]) { g.beginPath(); g.moveTo(0, Y); g.lineTo(w, Y); g.stroke(); } g.setLineDash([]); for (let X = 60; X < w; X += 150) for (const Y of [14, H - 14]) { g.fillStyle = '#c9a868'; g.beginPath(); g.arc(X, Y, 11, 0, 7); g.fill(); g.fillStyle = '#05080f'; g.beginPath(); g.arc(X, Y, 6, 0, 7); g.fill(); }
    for (let i = 0; i < 260; i++) { const X = hash(i, 1) * w, Y = hash(i, 2) * H, l = 30 + 190 * hash(i, 3); g.globalAlpha = .05 + .06 * hash(i, 4); g.fillStyle = i & 1 ? '#fff' : '#000'; g.fillRect(X, Y, l, 1.5 + 2 * hash(i, 5)); g.fillRect(X, Y, 1.5, l * .4); } g.globalAlpha = 1; g.restore();
    this.tex?.dispose(); this.tex = new THREE.CanvasTexture(c); this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.anisotropy = 8; this.mat.uniforms.uT.value = this.tex; this.R.r.initTexture(this.tex);
  }
  // cuts the cloth, but leaves it closed. Two halves beside a ragged line through the hole, flaps round the hole, strips along the line. Cells that hang together at a corner share a point there, the others have one each
  cut(w, h) {
    this.w = w; this.h = h;
    const { S } = this, [hx, hy] = this.hole, X0 = (hx * 2 - 1) * w, Y0 = (hy * 2 - 1) * h, R = this.r * 2 * h, cell = c => { const i = c % NX, j = floor(c / NX); return [((i + .5) / NX * 2 - 1) * w - X0, ((j + .5) / NY * 2 - 1) * h - Y0, j]; };
    const kind = []; for (let c = 0; c < NC; c++) { const [x, y, j] = cell(c), rag = h * (.10 * sin(j * 1.9 + 1) + .09 * wave(j, 7)), side = x > rag ? 1 : 0, d = hypot(x, y); kind.push([side, d < R * (1 + .25 * wave(c, 3)) ? 1 + floor((atan2(y, x) + PI) / (PI / 3.5) + .35) % 7 : 0, abs(x - rag) < h * (.16 + .55 * hash(floor(j / 3), side + 4)) ? floor((j + side) / 3) : -1]); }
    const cutAt = (c, d) => { const p = kind[c], q = kind[d]; return p[0] !== q[0] || p[1] && q[1] && p[1] !== q[1] || p[2] >= 0 && q[2] >= 0 && p[2] !== q[2]; };
    const X = [], Q = Array.from({ length: NC }, () => [0, 0, 0, 0]), nodes = [];
    for (let j = 0; j < LY; j++) for (let i = 0; i < LX; i++) {
      const at = (x, y) => x >= 0 && x < NX && y >= 0 && y < NY ? y * NX + x : -1, C = [at(i - 1, j - 1), at(i, j - 1), at(i, j), at(i - 1, j)], g = [0, 1, 2, 3]; for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if (C[e] >= 0 && C[f] >= 0 && !cutAt(C[e], C[f])) { const o = g[f], m = g[e]; for (let z = 0; z < 4; z++) if (g[z] === o) g[z] = m; } }
      const k = j * LX + i, own = new Map(); for (let e = 0; e < 4; e++) if (C[e] >= 0) { if (!own.has(g[e])) { own.set(g[e], X.length); X.push(k); } Q[C[e]][[3, 2, 0, 1][e]] = own.get(g[e]); }
      if (own.size > 1) { const x = S[k * 2] * w - X0, y = S[k * 2 + 1] * h - Y0; nodes.push({ q: [...own.values()], d: abs(y) + .9 * abs(x) }); }
    }
    this.half = new Int8Array(X.length); Q.forEach((q, c) => { for (const i of q) this.half[i] = kind[c][0] ? 1 : -1; });
    this.node = X; this.Q = Q; this.nodes = nodes.sort((p, q) => p.d - q.d); this.open = 0; this.front = -1; this.reach = nodes.at(-1).d; const n = this.n = X.length;
    this.x = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.nn = new Float32Array(n * 3); this.pin = new Uint8Array(n);
    // threads: along and across, on the slant, and over two cells, which is what makes it stiff
    const L = [], had = new Set(), rest = this.rest = new Float32Array(n * 2); for (let i = 0; i < n; i++) { rest[i * 2] = S[X[i] * 2] * w; rest[i * 2 + 1] = S[X[i] * 2 + 1] * h; }
    const tie = (p, q, k) => { const id = p < q ? p * 65536 + q : q * 65536 + p; if (p === q || had.has(id)) return; had.add(id); L.push([p, q, hypot(rest[p * 2] - rest[q * 2], rest[p * 2 + 1] - rest[q * 2 + 1]) * (k === 1 ? .990 : 1), k]); };
    for (const [p, q, r, s] of Q) { tie(p, q, 1); tie(p, r, 1); tie(q, s, 1); tie(r, s, 1); } for (const [p, q, r, s] of Q) { tie(p, s, .5); tie(q, r, .5); }
    for (let c = 0; c < NC; c++) { const i = c % NX, j = floor(c / NX); if (i < NX - 1 && Q[c][1] === Q[c + 1][0]) tie(Q[c][0], Q[c + 1][1], .12); if (j < NY - 1 && Q[c][2] === Q[c + NX][0]) tie(Q[c][0], Q[c + NX][2], .12); }
    // not row by row, or a pull runs through it faster one way than the other
    L.sort((p, q) => hash(p[0], p[1]) - hash(q[0], q[1])); this.lk = new Uint16Array(L.flatMap(l => [l[0], l[1]])); this.ll = new Float32Array(L.flatMap(l => [l[2], l[3]]));
    this.mesh?.removeFromParent(); this.geo?.dispose(); const G = this.geo = new THREE.BufferGeometry(), U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { U[i * 2] = S[X[i] * 2] * .5 + .5; U[i * 2 + 1] = S[X[i] * 2 + 1] * .5 + .5; }
    this.P = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); this.N = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); G.setAttribute('position', this.P); G.setAttribute('normal', this.N); G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); G.setIndex(Q.flatMap(([p, q, r, s], c) => (c + floor(c / NX)) & 1 ? [p, q, r, r, q, s] : [p, q, s, p, s, r]));
    this.mesh = new THREE.Mesh(G, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.R.scene.add(this.mesh);
  }
  // it is pulled across and hangs there, tight. o: middle, x: to the right in the picture, n: towards the eye, w, h: half its size, all in the world. floor: how high the ground is
  hang({ o, x, n, tilt = .035, floor: fl = 0 }) {
    this.o = o.clone(); this.n0 = n.clone(); this.ax = x.clone().multiplyScalar(cos(tilt)); this.ax.y = sin(tilt); this.ay = new V3().crossVectors(n, this.ax).normalize(); this.t = 0; this.fl = fl; this.grips = []; this.held = 1; this.solid = []; this.open = 0; this.front = -1; this.v.fill(0);
    this.mat.uniforms.uKey.value.copy(n).multiplyScalar(.62).addScaledVector(this.ay, .72).addScaledVector(this.ax, -.42).normalize(); this.on = this.mesh.visible = true; for (let i = 0; i < this.n; i++) { const k = this.node[i] % LX; this.pin[i] = k === 0 ? 1 : k === NX ? 2 : 0; } this.step(0);
  }
  world(x, y, z, out) { return out.copy(this.o).addScaledVector(this.ax, x).addScaledVector(this.ay, y).addScaledVector(this.n0, z); }
  // ---- what is done to it
  // round things that push against it: [{ p, r }], in the same order in every picture
  solids(L) { const w = this.solid; this.solid = L.map((s, i) => s.m ? { m: s.m.clone(), wm: w[i]?.m || s.m.clone(), c: s.c, e: s.e, side: s.side } : { p: s.p.clone(), r: s.r, was: w[i]?.p || s.p.clone() }); }
  // it is torn as far as d (metres from the hole along the tear). Never closes again
  tear(d) { this.front = max(this.front, d); }
  // a block: m: the bone's place in the world, c: its middle and e: half its size, both in the bone's space. Cloth that gets into it comes out towards the eye, so it always stays in front of a fist; with side it slips off sideways, also what hangs in front of it, for a hand that has gone through the hole
  block(S, u) {
    const M = S.m.elements, W = S.wm.elements, { x, n, pin, n0, q } = this, [ex, ey, ez] = S.e, c = S.c, k = 1 - u, at = r => (M[r] * c[0] + M[r + 4] * c[1] + M[r + 8] * c[2] + M[r + 12]) * u + (W[r] * c[0] + W[r + 4] * c[1] + W[r + 8] * c[2] + W[r + 12]) * k, X = at(0), Y = at(1), Z = at(2), R2 = (sqrt(ex * ex + ey * ey + ez * ez) + (S.side ? FAR : 0)) ** 2, ax = r => n0.x * M[r * 4] + n0.y * M[r * 4 + 1] + n0.z * M[r * 4 + 2], dx = ax(0), dy = ax(1), dz = ax(2), front = S.side ? [dx, dy, dz].map(d => abs(d)).reduce((m, d, i, L) => d > L[m] ? i : m, 0) : -1, out = (p, e, d, i) => abs(p) > e && !(i === front && p * d > 0 && abs(p) < e + FAR);
    for (let i = 0; i < n; i++) { const g = i * 3, a = x[g] - X, b = x[g + 1] - Y, d = x[g + 2] - Z; if (a * a + b * b + d * d > R2 || pin[i]) continue; const px = a * M[0] + b * M[1] + d * M[2], py = a * M[4] + b * M[5] + d * M[6], pz = a * M[8] + b * M[9] + d * M[10]; if (out(px, ex, dx, 0) || out(py, ey, dy, 1) || out(pz, ez, dz, 2)) continue;
      if (!S.side) { const t = min(abs(dx) > .02 ? (ex * sign(dx) - px) / dx : 99, abs(dy) > .02 ? (ey * sign(dy) - py) / dy : 99, abs(dz) > .02 ? (ez * sign(dz) - pz) / dz : 99); x[g] += n0.x * t; x[g + 1] += n0.y * t; x[g + 2] += n0.z * t; continue; }
      // the nearest of the sides that don't look at the eye
      const T = [front === 0 ? 99 : ex - abs(px), front === 1 ? 99 : ey - abs(py), front === 2 ? 99 : ez - abs(pz)], m = T.indexOf(min(...T)), t = min(T[m], .12) * sign([px, py, pz][m]); x[g] += M[m * 4] * t; x[g + 1] += M[m * 4 + 1] * t; x[g + 2] += M[m * 4 + 2] * t; }
  }
  // a hand takes hold: all that is within r of p (or the nearest of it, if that is too little), on its side of the hole (-1, 1; 0: all). Say where the hand is with move(). close: how tightly it bunches up in the hand
  grip(id, p, r, side = 0, close = .45, least = 70) { const { x } = this, L = []; for (let i = 0; i < this.n; i++) if (!this.pin[i] && (!side || this.half[i] === side)) { const o = [x[i * 3] - p.x, x[i * 3 + 1] - p.y, x[i * 3 + 2] - p.z]; L.push({ i, o, d: hypot(...o) }); } L.sort((a, b) => a.d - b.d); const n = L.findIndex((l, i) => l.d > r && i >= least || l.d > r * 2.4); this.grips.push({ id, L: n < 0 ? L : L.slice(0, n), p: p.clone(), was: p.clone(), k: 1, close }); }
  move(id, p) { for (const g of this.grips) if (g.id === id) g.p.copy(p); }
  drop(id) { this.grips = this.grips.filter(g => g.id !== id); }
  // the ends come loose: 1 the left one, 2 the right one
  loose(e) { for (let i = 0; i < this.n; i++) if (this.pin[i] === e) this.pin[i] = 0; this.held = 0; }
  // rags that come off where it tears: soft strips of the same print, thrown from p along d (k: how hard, at: where on the print they come from, 0 to 1), that slow down in the air at once, sway down and stay lying
  shed(p, n, k = 5, d = this.n0, at = this.hole) {
    if (!this.rags) { const G = new THREE.BufferGeometry(), I = []; for (let r = 0; r < RAGS; r++) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const q = r * 21 + i * 3 + j; I.push(q, q + 1, q + 3, q + 3, q + 1, q + 4); } for (const [m, s] of [['position', 3], ['normal', 3], ['uv', 2]]) G.setAttribute(m, new THREE.BufferAttribute(new Float32Array(RAGS * 21 * s), s).setUsage(THREE.DynamicDrawUsage)); G.setIndex(I); const M = new THREE.Mesh(G, this.mat); M.frustumCulled = false; this.R.scene.add(M); this.rags = { G, M, L: [] }; }
    const { L, G } = this.rags, U = G.attributes.uv, R = Math.random, H = this.h * 2, W = this.w * 2;
    for (; n > 0 && L.length < RAGS; n--) { const l = .14 + .42 * R() ** 2, w = l * (.16 + .22 * R()), i = L.length, a = R() * 6.28, ua = at[0] + (R() - .5) * .16, ub = min(.92, max(.08, at[1] + (R() - .5) * .8)), s = R() * 9; for (let e = 0; e < 7; e++) for (let j = 0; j < 3; j++) { const x = (e / 6 - .5) * 2 * l, y = (j - 1) * w; U.setXY(i * 21 + e * 3 + j, ua + (x * cos(a) - y * sin(a)) / W, ub + (x * sin(a) + y * cos(a)) / H); }
      L.push({ p: p.clone().add(new V3(R() - .5, R() - .5, R() - .5).multiplyScalar(.6)), v: d.clone().multiplyScalar(k * (.4 + R() * .8)).add(new V3(R() - .5, R() * .9 - .1, R() - .5).multiplyScalar(k * .8)), q: new THREE.Quaternion().random(), ax: new V3(R() - .5, R() - .5, R() - .5).normalize(), sp: 5 + R() * 8, l, w, s, t: 0, lie: 0, y: .05 + R() * .05 }); }
    U.needsUpdate = true;
  }
  drift(dt) {
    if (!this.rags || dt <= 0) return; const { L, G } = this.rags, P = G.attributes.position, N = G.attributes.normal, q = new THREE.Quaternion(), c = a, m = b, flat = new V3(0, 1, 0), up = new V3();
    L.forEach((r, k) => {
      r.t += dt; const low = this.fl + r.y; if (!r.lie) { const e = exp(-dt * (1.6 + 1.6 * min(1, r.t * 2))); r.v.multiplyScalar(e); r.v.y -= 5.5 * dt; r.v.x += sin(r.t * 4.2 + r.s) * 5 * dt; r.v.z += cos(r.t * 3.6 + r.s * 2) * 4 * dt; r.p.addScaledVector(r.v, dt); r.q.premultiply(q.setFromAxisAngle(r.ax, r.sp * exp(-r.t * 1.2) * dt + 1.1 * sin(r.t * 5 + r.s) * dt)); if (r.p.y < low + .12) r.lie = .001; }
      else { r.lie = min(1, r.lie + dt * 4); r.p.y += (low - r.p.y) * min(1, dt * 12); r.v.multiplyScalar(exp(-dt * 9)); r.p.x += r.v.x * dt; r.p.z += r.v.z * dt; up.set(0, 0, 1).applyQuaternion(r.q); r.q.premultiply(q.setFromUnitVectors(up, up.y < 0 ? c.copy(flat).negate() : flat).slerp(new THREE.Quaternion(), 1 - min(1, dt * 14))); }
      const bend = (1 - r.lie * .82) * .55, T = r.t * 9 + r.s; for (let e = 0; e < 7; e++) { const x = (e / 6 - .5) * 2, z = r.l * bend * (.55 * sin(x * 2.6 - T) + .35 * x * x * sin(T * .45 + r.s) + .16 * sin(x * 6 - T * 1.7)), th = r.l * bend * (1.43 * cos(x * 2.6 - T) + .7 * x * sin(T * .45 + r.s)) / r.l, taper = 1 - .55 * abs(x) ** 3; for (let j = 0; j < 3; j++) { const g = k * 21 + e * 3 + j; c.set(x * r.l * (1 - bend * .25), (j - 1) * r.w * taper * (.75 + .5 * hash(k * 7 + e, j)), z + (j - 1) * r.w * .3 * bend * sin(T + e)).applyQuaternion(r.q).add(r.p); if (c.y < this.fl + .03) c.y = this.fl + .03; m.set(-th, 0, 1).normalize().applyQuaternion(r.q); P.setXYZ(g, c.x, c.y, c.z); N.setXYZ(g, m.x, m.y, m.z); } }
    }); P.needsUpdate = N.needsUpdate = true;
  }
  gone() { this.on = false; if (this.mesh) this.mesh.visible = false; }
  end() { this.gone(); this.mesh?.removeFromParent(); this.geo?.dispose(); this.rags?.M.removeFromParent(); this.rags?.G.dispose(); this.rags = null; this.mat.dispose(); this.tex?.dispose(); this.tex = null; }
  step(dt) {
    if (!this.on) return; this.mat.uniforms.uK.value = 1 / max(.2, this.R.exposure || 1); const was = this.t; this.t += dt; if (this.t < ROLL || was === 0 && dt === 0) this.roll(); else { if (was < ROLL) this.tight(); this.live(dt); } this.show();
  }
  // until it hangs it is a roll that runs across
  roll() { const { w, h, x, rest } = this, k = clamp(this.t / ROLL), F = -w + 2.1 * w * (1 - (1 - k) ** 1.7), r = h * .24; for (let i = 0; i < this.n; i++) { let X = rest[i * 2], Y = rest[i * 2 + 1], z = h * .10 * sin(X / w * 9 - this.t * 30) * (1 - k); if (X > F) { const e = min((X - F) / r, 9), q = r * (1 - e * .045); X = F + q * sin(e); z += r - q * cos(e); } this.world(X, Y, z, b); x[i * 3] = b.x; x[i * 3 + 1] = b.y; x[i * 3 + 2] = b.z; } }
  // the jerk with which it comes tight runs back through it
  tight() { const { v, rest, w, h, n0 } = this; this.roll(); for (let i = 0; i < this.n; i++) { const s = rest[i * 2] / w, q = rest[i * 2 + 1] / h, k = 7 * (1 - s * s) * sin(s * 5 + 1.2) + 2 * sin(s * 13 + q * 2); v[i * 3] = n0.x * k; v[i * 3 + 1] = n0.y * k; v[i * 3 + 2] = n0.z * k; } }
  live(dt) {
    const { n, x, v, q, pin, rest, lk, ll, nodes, n0, ax, ay, o } = this, N = min(30, max(1, ceil(dt * 420 - .01))), H = dt / N; if (dt <= 0) return; this.held *= this.front > 0 ? exp(-dt * 5) : 1;
    while (this.open < nodes.length && nodes[this.open].d < this.front) this.open++; const G = 6 + 8 * (1 - this.held), keep = exp(-H * (this.open < nodes.length ? .55 : 1.7)), T = this.t;
    for (let s = 1; s <= N; s++) {
      const u = s / N, hold = this.held * 26 * H, calm = exp(-this.held * 2.2 * H);
      for (let i = 0; i < n; i++) { const k = i * 3; q[k] = x[k]; q[k + 1] = x[k + 1]; q[k + 2] = x[k + 2]; const X = rest[i * 2], Y = rest[i * 2 + 1], zz = .10 * this.h * sin(X * .8 - T * 1.7) + .05 * this.h * sin(X * 1.9 + Y + T * 2.6);
        // while it hangs tight it wants back to where it was hung, and breathes a little in the wind
        if (pin[i]) { this.world(X, Y, 0, b); x[k] = b.x; x[k + 1] = b.y; x[k + 2] = b.z; v[k] = v[k + 1] = v[k + 2] = 0; continue; }
        if (hold > .001) { const dx = o.x + ax.x * X + ay.x * Y + n0.x * zz - x[k], dy = o.y + ax.y * X + ay.y * Y + n0.y * zz - x[k + 1], dz = o.z + ax.z * X + ay.z * Y + n0.z * zz - x[k + 2]; v[k] = (v[k] + dx * hold) * calm; v[k + 1] = (v[k + 1] + dy * hold) * calm; v[k + 2] = (v[k + 2] + dz * hold) * calm; }
        v[k] *= keep; v[k + 1] = v[k + 1] * keep - G * (1 - this.held) * H; v[k + 2] *= keep; x[k] += v[k] * H; x[k + 1] += v[k + 1] * H; x[k + 2] += v[k + 2] * H; }
      for (const g of this.grips) { const px = g.was.x + (g.p.x - g.was.x) * u, py = g.was.y + (g.p.y - g.was.y) * u, pz = g.was.z + (g.p.z - g.was.z) * u; g.k += (g.close - g.k) * min(1, H * 9); for (const { i, o } of g.L) { x[i * 3] = px + o[0] * g.k; x[i * 3 + 1] = py + o[1] * g.k; x[i * 3 + 2] = pz + o[2] * g.k; } }
      for (let e = 0, m = lk.length; e < m; e += 2) {
        const i = lk[e] * 3, j = lk[e + 1] * 3, wi = pin[lk[e]] ? 0 : 1, wj = pin[lk[e + 1]] ? 0 : 1; if (!wi && !wj) continue; const dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], l = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, d = l - ll[e], K = ll[e + 1];
        // it does not mind being pushed together as much as being pulled
        const f = d / l * (d > 0 ? K === .12 ? .06 : K : K * (K === .12 ? 1 : .35)) / (wi + wj); x[i] += dx * f * wi; x[i + 1] += dy * f * wi; x[i + 2] += dz * f * wi; x[j] -= dx * f * wj; x[j + 1] -= dy * f * wj; x[j + 2] -= dz * f * wj;
      }
      for (const S of this.solid) if (S.m) this.block(S, u); else { const px = S.was.x + (S.p.x - S.was.x) * u, py = S.was.y + (S.p.y - S.was.y) * u, pz = S.was.z + (S.p.z - S.was.z) * u, R2 = S.r * S.r; for (let i = 0; i < n; i++) { const k = i * 3, dx = x[k] - px, dy = x[k + 1] - py, dz = x[k + 2] - pz, d2 = dx * dx + dy * dy + dz * dz; if (d2 < R2 && !pin[i]) { const d = sqrt(d2) || 1e-5, f = S.r / d; x[k] = px + dx * f; x[k + 1] = py + dy * f; x[k + 2] = pz + dz * f; q[k] += (x[k] - q[k] - (S.p.x - S.was.x) / N) * .25; q[k + 1] += (x[k + 1] - q[k + 1] - (S.p.y - S.was.y) / N) * .25; } } }
      // where it is not torn yet all points of a corner are one
      for (let e = this.open; e < nodes.length; e++) { const Q = nodes[e].q, m = 1 / Q.length; let X = 0, Y = 0, Z = 0; for (const i of Q) { X += x[i * 3]; Y += x[i * 3 + 1]; Z += x[i * 3 + 2]; } X *= m; Y *= m; Z *= m; for (const i of Q) { x[i * 3] = X; x[i * 3 + 1] = Y; x[i * 3 + 2] = Z; } }
      const f = this.fl + .06; for (let i = 0; i < n; i++) { const k = i * 3; if (x[k + 1] < f) { x[k + 1] = f; q[k] += (x[k] - q[k]) * .3; q[k + 2] += (x[k + 2] - q[k + 2]) * .3; } let a = (x[k] - q[k]) / H, c = (x[k + 1] - q[k + 1]) / H, d = (x[k + 2] - q[k + 2]) / H; const V = a * a + c * c + d * d; if (V > 1600) { const m = 40 / sqrt(V); a *= m; c *= m; d *= m; } v[k] = a; v[k + 1] = c; v[k + 2] = d; }
    }
    for (const g of this.grips) g.was.copy(g.p); for (const S of this.solid) S.was?.copy(S.p);
  }
  show() {
    const { Q, x, nn } = this; nn.fill(0); for (const [p, q, r, s] of Q) { const A = p * 3, B = q * 3, C = r * 3, D = s * 3, ux = x[D] - x[A], uy = x[D + 1] - x[A + 1], uz = x[D + 2] - x[A + 2], vx = x[C] - x[B], vy = x[C + 1] - x[B + 1], vz = x[C + 2] - x[B + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; for (const k of [A, B, C, D]) { nn[k] += X; nn[k + 1] += Y; nn[k + 2] += Z; } }
    for (let e = this.open; e < this.nodes.length; e++) { const L = this.nodes[e].q; let X = 0, Y = 0, Z = 0; for (const i of L) { X += nn[i * 3]; Y += nn[i * 3 + 1]; Z += nn[i * 3 + 2]; } for (const i of L) { nn[i * 3] = X; nn[i * 3 + 1] = Y; nn[i * 3 + 2] = Z; } }
    for (let i = 0; i < this.n * 3; i += 3) { const m = 1 / (hypot(nn[i], nn[i + 1], nn[i + 2]) || 1); nn[i] *= m; nn[i + 1] *= m; nn[i + 2] *= m; } this.P.array.set(x); this.N.array.set(nn); this.P.needsUpdate = this.N.needsUpdate = true;
  }
}
const ROLL = .26, RAGS = 90, FAR = 2.5;
export { hash as noise1 };
