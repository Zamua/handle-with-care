// How the two brothers are introduced (a way for introduce() in src/intro.js). There is one name for both of them, on a strap of rubber as it runs under parcels. Both want it, both pull, it gets longer and longer, and then each has his half in his face.
// introduce() knows one boss. Here it gets the place between the two (stand), and whoever moves is moved from here. Their moves: tugA, tugB in src/gfx/foreman.js
import * as THREE from 'three'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js'; import { hex, noise1 as hash } from '../../gfx/flag.js'; import { curve } from '../../gfx/pose.js';
const V3 = THREE.Vector3, { sin, cos, abs, PI, max, min, exp, ceil, floor, round, random } = Math, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + random() * (b - a), UP = new V3(0, 1, 0);
const path = (...rows) => { const F = curve(rows); return (k, t) => F(t, []).slice(0, 3); }, line = (...rows) => { const F = curve(rows); return t => F(t, [])[0]; }, jolt = (t, s, k, back = 9) => t < s ? 0 : k * exp(-(t - s) * back);
const ramp = (...R) => t => { let i = 0; while (i < R.length - 2 && R[i + 1][0] <= t) i++; const [a, x] = R[i], [b, y] = R[i + 1]; return mix(x, y, min(1, max(0, (t - a) / (b - a)))); };
const VS = 'in vec2 k; out vec2 u; out vec3 n,p; out float side, thin; void main(){u=uv;n=normal;p=position;side=k.x;thin=k.y;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
// side: 0 the front with the print, 1 the back with its ribs, 2 the raw rubber at the edges. thin: how far it is stretched there. Where it is, the paint cracks and the rubber turns pale
const FS = COMMON + `uniform sampler2D uT; uniform vec3 uKey; uniform float uK; in vec2 u; in vec3 n,p; in float side, thin; out vec4 o;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
void main(){vec3 N=normalize(n),V=normalize(uCam-p);if(dot(N,V)<0.)N=-N;vec3 rub=vec3(.055,.052,.050)*(.8+.4*ns(u*vec2(220.,40.))),t=texture(uT,u).rgb;t*=t;float s=smoothstep(.45,1.5,thin);
 float cr=smoothstep(.62-.34*s,.70-.30*s,ns(u*vec2(260.,14.))*.6+ns(u*vec2(90.,40.))*.4)*s;vec3 c=side<.5?mix(mix(t,vec3(.80,.74,.62),s*.22),rub*2.2,cr):side<1.5?vec3(.19,.155,.125)*(.75+.35*sin(u.x*420.)):vec3(.26,.20,.15);
 float d=max(dot(N,uKey),0.),g=pow(max(dot(N,normalize(uKey+V)),0.),26.)*.30,fr=pow(1.-max(dot(N,V),0.),4.);o=vec4((c*(.34+.92*d)+vec3(1.,.90,.74)*g+vec3(.45,.55,.75)*fr*.10)*uK,0.);}`;
// ---- the strap: a chain of points with weight. Each end is a narrow strap that goes through his fist at point HAND (hold) and hangs out behind it, until he takes that with his other hand (tail). From HAND on it is wide. N points for each half, LOOP: how long one piece of the narrow end is
const N = 36, HAND = 4, LOOP = .5, ROWS = 6, FALL = 16, T = .07, a = new V3(), b = new V3(), c0 = new V3(), n0 = new V3(), w0 = new V3(), along = i => max(0, i - HAND) / (N - 1 - HAND);
export class Strap {
  constructor(R) {
    this.R = R; this.cv = document.createElement('canvas'); this.tex = null; this.on = false; this.snapped = 0; this.kind = 'strap'; this.hum = 0; this.neck = 0; this.balls = [];
    this.mat = mat(VS, FS, { side: THREE.DoubleSide, uniforms: { uT: { value: null }, uKey: { value: new V3(0, 1, 0) }, uK: { value: 1 } } });
  }
  // one half in the colour of the one, one in that of the other
  write(name, col, wide, x = .5, room = .8) {
    this.room = room; const c = this.cv, H = 512, W = c.width = min(2560, round(H * wide)), k = W / (H * wide); c.height = H; const g = c.getContext('2d'), w = W / k; g.save(); g.scale(k, 1);
    const half = (pts, q) => { const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, hex(q, 1.05, .10)); l.addColorStop(1, hex(q, .66)); g.fillStyle = l; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.fill(); }; half([[0, 0], [w * .5 + 34, 0], [w * .5 - 34, H], [0, H]], col); half([[w * .5 + 34, 0], [w, 0], [w, H], [w * .5 - 34, H]], '#2467b8');
    // black and yellow along both edges, worn off where it has run over the rollers
    for (const y of [0, H - 58]) { g.fillStyle = '#15130f'; g.fillRect(0, y, w, 58); g.save(); g.beginPath(); g.rect(0, y + 9, w, 40); g.clip(); g.fillStyle = '#f0b429'; for (let X = -60; X < w + 60; X += 84) { g.beginPath(); g.moveTo(X, y + 50); g.lineTo(X + 42, y + 50); g.lineTo(X + 78, y + 8); g.lineTo(X + 36, y + 8); g.fill(); } g.restore(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '300px L'; const f = min(290, 300 * w * room / g.measureText(name).width), y = H * .515, X = w * x; g.font = f + 'px L'; const txt = (dx, dy, lw, st, fi) => { if (lw) { g.lineWidth = lw * f / 260; g.strokeStyle = st; g.strokeText(name, X + dx, y + dy); } if (fi) { g.fillStyle = fi; g.fillText(name, X + dx, y + dy); } }, l = g.createLinearGradient(0, y - f * .4, 0, y + f * .4); ['#fff6de', '#fff0c4', '#ffc451'].forEach((q, i) => l.addColorStop(i / 2, q)); txt(8, 11, 44, '#060a10'); txt(0, 0, 42, '#0c1523'); txt(0, 0, 0, 0, l);
    for (let i = 0; i < 300; i++) { g.globalAlpha = .05 + .10 * hash(i, 4); g.fillStyle = i & 1 ? '#f4ead8' : '#000'; g.fillRect(hash(i, 1) * w, hash(i, 2) * H, 20 + 200 * hash(i, 3), 1.5 + 2 * hash(i, 5)); } g.globalAlpha = 1; g.restore();
    this.tex?.dispose(); this.tex = new THREE.CanvasTexture(c); this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.anisotropy = 8; this.mat.uniforms.uT.value = this.tex; this.R.r.initTexture(this.tex);
  }
  // w: half its length from hand to hand without a pull on it, h: half its width
  cut(w, h) {
    this.w = w; this.h = h; this.seg = Array.from({ length: N }, (_, i) => i < HAND ? LOOP : w / (N - 1 - HAND)); const uv = [], k = [], idx = []; let n = 0; this.V = []; const put = (s, i, v, side) => { uv.push(.5 + s * (1 - along(i)) * .5, v * .5 + .5); k.push(side, 0); this.V.push([s, i, v, side]); return n++; };
    // each half: point 0 is where it is held, the last one is the middle of the strap
    for (const s of [-1, 1]) { for (const side of [0, 1]) { const at = n; for (let i = 0; i < N; i++) for (let j = 0; j <= ROWS; j++) put(s, i, j / ROWS * 2 - 1, side); for (let i = 0; i < N - 1; i++) for (let j = 0; j < ROWS; j++) { const q = at + i * (ROWS + 1) + j; idx.push(q, q + 1, q + ROWS + 2, q, q + ROWS + 2, q + ROWS + 1); } } for (const v of [-1, 1]) { const at = n; for (let i = 0; i < N; i++) { put(s, i, v, 2); put(s, i, v, 3); } for (let i = 0; i < N - 1; i++) { const q = at + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } const at = n; for (let j = 0; j <= ROWS; j++) { put(s, N - 1, j / ROWS * 2 - 1, 2); put(s, N - 1, j / ROWS * 2 - 1, 3); } for (let j = 0; j < ROWS; j++) { const q = at + j * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    this.n = n; const half = s => ({ s, p: Array.from({ length: N }, () => new V3()), o: Array.from({ length: N }, () => new V3()), W: Array.from({ length: N }, () => new V3(0, 1, 0)), Q: Array.from({ length: N }, () => new V3()), l: new Float32Array(N).fill(1), hold: null, tail: null, up: new V3(0, 1, 0), free: false, let: false, led: null, k: 0 }); this.H = [half(-1), half(1)];
    this.mesh?.removeFromParent(); this.geo?.dispose(); const G = this.geo = new THREE.BufferGeometry(), dyn = m => new THREE.BufferAttribute(new Float32Array(n * m), m).setUsage(THREE.DynamicDrawUsage); G.setAttribute('position', this.P = dyn(3)); G.setAttribute('normal', this.N = dyn(3)); G.setAttribute('k', this.K = dyn(2)); this.K.array.set(k); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); G.setIndex(idx); this.mesh = new THREE.Mesh(G, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.R.scene.add(this.mesh);
  }
  hang({ o, x, n, floor: fl = 0 }) { this.o = o.clone(); this.ax = x.clone(); this.n0 = n.clone(); this.fl = fl; this.on = true; this.mesh.visible = true; this.mat.uniforms.uKey.value.copy(n).multiplyScalar(.66).addScaledVector(UP, .70).addScaledVector(x, -.28).normalize(); for (const q of this.H) q.p.forEach((p, i) => { p.copy(o).addScaledVector(x, q.s * (this.w * (1 - along(i)) + LOOP * max(0, HAND - i))); q.o[i].copy(p); }); }
  snap() { this.snapped = 1; this.hum = 0; }
  // ---- it moves
  step(dt) {
    if (!this.on || dt <= 0) return; this.mat.uniforms.uK.value = 1 / max(.2, this.R.exposure || 1); this.T = (this.T || 0) + dt; this.hum *= exp(-dt * 3.2); const n = max(1, ceil(dt / .0042)), h = dt / n; for (let i = 0; i < n; i++) this.sub(h, (i + 1) / n); for (const q of this.H) { q.was = q.hold?.clone(); q.was0 = q.tail?.clone(); } this.show();
  }
  sub(h, k) {
    const { H, seg } = this; const drag = exp(-h * (this.snapped ? 1.6 : 15));
    for (const q of H) for (let i = 0; i < N; i++) { const p = q.p[i], o = q.o[i]; a.copy(p).sub(o).multiplyScalar(drag); a.y -= FALL * h * h; if (a.length() > 1.2) a.setLength(1.2); o.copy(p); p.add(a); }
    const pin = () => { for (const q of H) if (q.hold && !q.free) { q.p[HAND].copy(q.was || q.hold).lerp(q.hold, k); if (q.tail) q.p[0].copy(q.was0 || q.tail).lerp(q.tail, k); if (q.aim) q.p[N - 1].copy(q.aim); }
      for (const q of H) if (q.led) for (let i = HAND; i < N; i++) { q.p[i].lerp(q.led[i - HAND], q.k); q.o[i].lerp(q.p[i], q.k); } };
    // rubber gives: a thread that is too long pulls with a part of what is missing, so that the whole of it shares the pull
    const pull = (p, r, x, y, l) => { a.copy(r).sub(p); const d = a.length() || 1e-6; if (d < l) { if (!this.snapped) return; x *= .5; y *= .5; } const e = (d - l) / d; p.addScaledVector(a, e * x); r.addScaledVector(a, -e * y); };
    for (let z = 0; z < 20; z++) { pin(); for (const q of H) for (let i = 0; i < N - 1; i++) pull(q.p[i], q.p[i + 1], .5, .5, seg[i]); if (!this.snapped) { const [l, r] = H, m = a.copy(l.p[N - 1]).add(r.p[N - 1]).multiplyScalar(.5); l.p[N - 1].copy(m); r.p[N - 1].copy(m); } if (z % 4 === 3) this.solid(); } pin();
  }
  // heads and chests: balls it can lie on. And the ground
  solid() { for (const q of this.H) if (!q.led) for (let i = q.free ? 0 : HAND + 4; i < N; i++) { const p = q.p[i]; if (this.snapped) for (const s of this.balls) { const d = a.copy(p).sub(s.p), l = d.length(); if (l < s.r) { d.multiplyScalar((s.r - l) / (l || 1)); p.add(d); q.o[i].add(d).lerp(p, .1); } } if (p.y < this.fl + .1) { p.y = this.fl + .1; q.o[i].lerp(p, .3); } } }
  // how wide it is at point i: a narrow strap at the hand, then all of it. Where it is pulled long it gets narrow, and in the end narrowest in the middle
  wide(i, l) { const e = along(i); return this.h * mix(.16, 1, sm(HAND + 1.5, HAND + 6.5, i)) * max(l, .8) ** -.55 * (1 - this.neck * .62 * exp(-(((1 - e) * 5.2) ** 2))); }
  show() {
    const P = this.P.array, M = this.N.array, K = this.K.array, [L, R] = this.H;
    for (const q of this.H) {
      for (let i = 0; i < N - 1; i++) q.l[i] = q.p[i].distanceTo(q.p[i + 1]) / this.seg[i]; q.l[N - 1] = q.l[N - 2]; let W = w0.copy(q.up);
      // while it is one piece every point of it keeps its upper edge up. A half that flies turns with its own bends
      for (let i = 0; i < N; i++) { if (!this.snapped || i <= HAND) W.copy(q.up); const A = q.p[max(0, i - 1)], B = i === N - 1 ? (this.snapped ? q.p[i] : (q === L ? R : L).p[N - 2]) : q.p[i + 1]; c0.copy(B).sub(A).normalize(); W.addScaledVector(c0, -W.dot(c0)); if (W.lengthSq() < 1e-4) W.set(0, 0, 1).addScaledVector(c0, -c0.z); W.normalize(); q.W[i].copy(W); q.Q[i].crossVectors(c0, W).multiplyScalar(-q.s); }
    }
    this.V.forEach(([s, i, v, side], j) => {
      const q = s < 0 ? L : R, l = q.l[i], p = q.p[i], w = this.wide(i, l), Q = q.Q[i], W = q.W[i], e = along(i), back = side === 1 || side === 3;
      // after the twang it hums. Its raw end is ragged, and both ends fit each other
      const z = (back ? -T : T) * max(.4, 1 - .3 * (l - 1)) + this.hum * sin(e * PI * .5) * cos(this.T * 62 + v * .8) * .34 + .10 * v * v * sm(HAND + 2, HAND + 7, i); a.copy(p).addScaledVector(W, v * w).addScaledVector(Q, z); if (i > N - 4) { const g = (hash(round((v + 1) * 3), 5) - .5) * .85 * this.neck * (i - N + 4) / 3; a.addScaledVector(this.snapped ? b.copy(p).sub(q.p[i - 1]).normalize().multiplyScalar(-s) : this.ax, g); }
      P[j * 3] = a.x; P[j * 3 + 1] = a.y; P[j * 3 + 2] = a.z; if (side < 2) n0.copy(Q).multiplyScalar(back ? -1 : 1).addScaledVector(W, -.12 * v); else n0.copy(W).multiplyScalar(v || 1); M[j * 3] = n0.x; M[j * 3 + 1] = n0.y; M[j * 3 + 2] = n0.z; K[j * 2] = min(side, 2); K[j * 2 + 1] = (i > HAND ? max(0, l - 1) : 0) + (i > HAND + 1 ? this.neck * 1.3 * exp(-(((1 - e) * 4) ** 2)) : 0);
    });
    this.P.needsUpdate = this.N.needsUpdate = this.K.needsUpdate = true;
  }
  drift() { }
  gone() { this.on = false; if (this.mesh) this.mesh.visible = false; }
  end() { this.gone(); this.mesh?.removeFromParent(); this.geo?.dispose(); this.mat.dispose(); this.tex?.dispose(); this.tex = null; }
}
// ---- how far each stands from the middle, how far both of them have been dragged to the one side, how far they have turned to each other, how high they fly when it lets go
const APART = curve([[0, 6.2], [1.7, 6.2], [2.3, 5.4], [3.95, 5.4], [4.32, 9.2], [4.9, 10.3], [5.35, 11.2], [5.44, 11.2], [5.95, 11.7], [8, 11.7]]), DRAG = curve([[3.34, 0], [3.44, -1.3], [3.64, -1.1], [3.76, 1.8], [3.94, 1.5], [4.24, 0], [4.36, -.7], [4.50, -.5], [4.62, .8], [4.76, .6], [4.88, -.9], [5.02, -.6], [5.20, 0]]), FACE = curve([[0, .12], [2, .14], [3.36, .10], [3.94, .16], [4.26, 1.18], [8, 1.18]]), FRONT = curve([[0, 0], [3.95, 0], [4.3, 2.6], [8, 2.6]]), HOP = curve([[5.42, 0], [5.66, 1.0], [5.95, 0]]), GRIT = ['#6b655c', '#8d8474', '#b8ab98'], BITS = ['#1a1917', '#2b2926', '#e8622a', '#2467b8'];
// round the head, in the space of the bone: a box with round corners
const WRAP = Array.from({ length: N - HAND }, (_, i) => { const e = -.85 + 2.15 * i / (N - 1 - HAND), r = (abs(cos(e) / 2.35) ** 3 + abs(sin(e) / 2.0) ** 3) ** (-1 / 3); return [.30 + sin(e) * r, .30 + cos(e) * r]; });
// pair(): the two, he who stands left in the picture first
export const tug = pair => ({
  at: 2.14, size: [4.7, 1.5], room: .74, z: 4.6, y: 9.4, sheet: R => new Strap(R),
  pace: ramp([0, 1.1], [.40, 1.4], [.70, .45], [.92, .30], [.98, 1.9], [1.08, 1.9], [1.10, .35], [1.18, .6], [1.26, 1.7], [1.36, .30], [1.46, .35], [1.51, 2], [1.54, .22], [1.66, .4], [1.78, 1.5], [1.98, .7], [2.10, 1.6], [2.34, 1.6], [2.44, 1.8], [2.52, .22], [2.96, .24], [3.10, .6], [3.34, 1.2], [3.42, .5], [3.60, .55], [3.68, 1.6], [3.76, .5], [3.94, .6], [4.04, 1.7], [4.30, 1.6], [4.36, .7], [4.90, .7], [5.02, 1.2], [5.18, .5], [5.30, .16], [5.348, .10], [5.36, .35], [5.42, .5], [5.45, .11], [5.52, .13], [5.60, 1.3], [5.74, .45], [5.88, .8], [5.95, .30], [6.05, .7], [6.20, 1], [6.60, .9], [6.72, 1.5], [6.80, .8], [7.3, 1]),
  shots: [
    // the one, then in a whip the other, who can do that better
    { t: 1.74, at: path([0, -10.5, .7, 9.0], [.60, -8.6, .6, 11.0], [.92, -6.6, .6, 12.0], [1.10, -5.0, .8, 13.0], [1.36, 2.0, .7, 12.2], [1.53, 4.4, .7, 12.6], [1.74, 4.0, 1.0, 13.6]), look: path([0, -6, 3.4, 1], [.60, -6, 5.6, 1], [.92, -5.8, 7.0, .8], [1.08, -5.6, 2.8, 2.4], [1.18, -4.6, 3.6, 2], [1.36, 5.8, 7.4, .8], [1.45, 6, 7.2, .8], [1.53, 5.8, 2.8, 2.4], [1.74, 5.2, 3.2, 2]), mm: t => 21 + 4 * sm(.6, .92, t) - 3 * sm(1.0, 1.08, t) + jolt(t, 1.08, 5, 9) + jolt(t, 1.53, 7, 7), roll: line([0, -.14], [.92, .08], [1.08, -.05], [1.30, .12], [1.53, -.07], [1.74, 0]), hand: .8, f: 9, blur: .9 },
    // round to the front of both: it drops into their hands
    { t: 1.62, at: path([1.74, 14.5, 1.0, 7.0], [2.06, 10.5, 1.5, 13.5], [2.34, 2.2, 2.0, 16.6], [2.50, .2, 2.3, 16.2], [2.60, -.5, 2.4, 14.8], [2.96, .5, 2.8, 14.2], [3.36, .8, 3.1, 13.9]), look: path([1.74, 0, 3.6, 1], [2.10, 0, 6.2, 2], [2.34, 0, 6.4, 3], [2.50, 0, 4.4, 4], [3.36, 0, 4.4, 4]), mm: t => 23 + jolt(t, 2.50, 5, 9), roll: line([1.74, .18], [2.10, .08], [2.44, -.06], [2.56, .03], [3.0, -.01], [3.36, 0]), hand: .5, f: 20, blur: 1 },
    // mine. No, mine
    { t: .66, at: path([3.36, 8.5, 2.6, 13.6], [3.60, 6.4, 3.0, 14.0], [3.76, -4.4, 3.0, 14.4], [4.02, -6.6, 2.6, 14.6]), look: path([3.36, -1.4, 4.2, 3.6], [3.60, -2.2, 4.8, 2.6], [3.78, 1.6, 4.6, 3], [4.02, 1.8, 4.8, 2.6]), mm: t => 23 + jolt(t, 3.42, 4, 10) + jolt(t, 3.74, 6, 8), roll: line([3.36, .04], [3.44, -.12], [3.62, -.06], [3.76, .14], [4.02, .05]), hand: .9, f: 14, blur: 1 },
    // both of them with all their weight
    { t: 1.02, at: path([4.02, -9.0, 1.0, 16.6], [4.36, -3.6, .7, 18.4], [4.70, .4, .8, 18.6], [5.04, 3.4, 1.1, 17.6]), look: path([4.02, -1, 4.0, 3], [4.36, 0, 4.2, 3], [5.04, 0, 4.2, 3]), mm: t => 20 + [4.36, 4.62, 4.88].reduce((n, s) => n + jolt(t, s, 2.4, 10), 0), roll: line([4.02, -.14], [4.36, .05], [4.62, -.05], [4.88, .06], [5.04, 0]), hand: .9, f: 16, blur: .9 },
    // close to the middle of it, where it gets thinner and thinner
    { t: .40, at: path([5.04, 4.0, 2.6, 13.4], [5.35, .8, 3.0, 12.4], [5.44, .2, 3.2, 14.0]), look: path([5.04, .2, 3.9, 5.0], [5.44, 0, 4.0, 5.0]), mm: t => 24 + 6 * sm(5.06, 5.34, t) - 9 * sm(5.348, 5.38, t), roll: line([5.04, .10], [5.33, -.05], [5.40, .08]), hand: 1.2, f: 5.5, blur: 1, focus: [0, 3.9, 7] },
    // right in the face, and down
    { t: .62, at: path([5.44, -.3, 1.5, 16.0], [5.56, -.3, 1.3, 16.6], [5.94, -.2, .8, 18.6], [6.06, 0, .9, 18.6]), look: path([5.44, 0, 5.2, 2.6], [5.60, 0, 5.4, 2.6], [5.94, 0, 3.0, 2.6], [6.06, 0, 2.9, 2.6]), mm: t => 17.5 + jolt(t, 5.45, 2.5, 9) + jolt(t, 5.95, 5, 8), roll: line([5.44, .10], [5.56, -.05], [5.95, .05], [6.06, 0]), hand: 1.1, f: 13, blur: .8 },
    // there they sit
    { t: 1.40, at: path([6.06, 0, 1.4, 18.4], [6.60, 0, 2.0, 18.2], [6.76, 0, 1.8, 17.8], [7.46, 0, 2.2, 17.4]), look: path([6.06, 0, 3.0, 2.4], [7.46, 0, 3.4, 2.4]), mm: t => 18 + jolt(t, 6.76, 2.5, 7), roll: line([6.06, .03], [6.76, -.02], [7.46, 0]), hand: .6, f: 15, blur: .5 },
  ],
  start(c) { const L = c.pair = pair(); c.G = L.map(f => c.K.foes.get(f)); L.forEach((f, i) => { f.show = { n: i ? 'tugB' : 'tugA', t: 0 }; }); c.at = (i, n, x, y, z) => c.G[i].B.at(n, new V3(), x === undefined ? undefined : new V3(x, y, z)); c.outer = i => c.at(i, i ? 'hook' : 'fist'); c.inner = i => c.at(i, i ? 'fist' : 'hook'); this.place(c, 0); },
  place(c, t) { const [p] = APART(t, []), [d] = DRAG(t, []), [y] = FACE(t, []), [z] = FRONT(t, []), h = t < 5.42 ? 0 : HOP(min(t, 5.95), [])[0]; c.pair.forEach((f, i) => { const s = i ? 1 : -1; c.loc(s * p + d, max(0, h), z, f.pos); f.yaw = c.yaw - s * y; }); },
  // out of the dark, and both reach for it at once
  come(c, t) { const F = c.flag, k = min(1, max(0, (t - 2.14) / .20)); if (t < 2.36) for (const [i, q] of F.H.entries()) { const h = c.outer(i); q.hold = c.loc((i ? 1 : -1) * 4.4, 15.5, 4.4).lerp(h, k * k); } c.once(2.14, () => c.K.snd('whoosh', c.f.pos, .9)); c.once(2.36, () => { c.K.snd('caught', c.f.pos); c.K.snd('land', c.f.pos, 1.2); }); c.once(2.50, () => { const { K } = c; F.hum = 1; K.snd('taut', c.f.pos, .8); K.snd('boing', c.f.pos, .7); K.snd('slam', c.f.pos, .5); K.shake(.8); K.R.white = .18; K.audio?.sting?.('found'); }); },
  step(c, t, dt) {
    const { K, flag: F } = c, { fx } = K, dust = (i, x, z, n, w, s = 1) => { const f = c.pair[i], q = cos(f.yaw), r = sin(f.yaw); for (let j = 0; j < n; j++) { const e = rnd(0, 6.28), l = rnd(0, w), X = x + cos(e) * l, Z = z + sin(e) * l; fx.puff(a.set(f.pos.x + X * q + Z * r, c.home.y + .15, f.pos.z - X * r + Z * q).clone(), 1, '#cfc4b0', rnd(.5, 1.1) * s, rnd(2, 5), rnd(.6, 1.2), .8); } }, foot = i => c.at(i, i ? 'footL' : 'footR');
    this.place(c, t);
    [[1.08, 0, .8], [1.53, 1, 1]].forEach(([x, i, k]) => { c.once(x - .40, () => K.snd('yell', c.pair[i].pos, .6)); c.once(x, () => { K.snd('slam', c.pair[i].pos, k); K.snd('boom', c.pair[i].pos, .8 * k); K.shake(k); K.R.white = .14 * k + .06; dust(i, -3, 4.8, 10, 1.5); dust(i, 3, 5, 10, 1.5); fx.skirt?.(c.loc(i ? 6 : -6, .1, 4.6), 4, '#cfc4b0', .7, 20); }); }); c.once(1.92, () => K.snd('strain', c.f.pos, .5)); if (!F.on) return;
    [[3.42, 0], [3.74, 1]].forEach(([x, i]) => c.once(x, () => { K.snd('taut', c.pair[i].pos, .9 + i * .2); K.snd('strain', c.pair[i].pos, .7); K.snd('slam', c.pair[1 - i].pos, .5); K.shake(.6 + i * .2); F.hum = .6; dust(1 - i, 0, 1, 6, 1.4, .8); }));
    [4.36, 4.62, 4.88].forEach((x, i) => c.once(x, () => { K.snd('strain', c.f.pos, .8 + i * .2); K.snd('taut', c.f.pos, .5 + i * .15); K.shake(.35 + i * .15); F.hum = .35; for (const j of [0, 1]) dust(j, 0, 2, 5, 1.2, .7); }));
    // their feet slide towards each other over the stones
    if (t > 4.34 && t < 5.4 && random() < dt * 40) for (const i of [0, 1]) { const p = foot(i); fx.sparks(p.clone().setY(c.home.y + .1), 2, '#ffd27a', 4); fx.puff(p.setY(c.home.y + .15), 1, '#cfc4b0', .5, 1.5, .7, .6); }
    F.neck = sm(4.60, 5.34, t); if (t > 5.05 && t < 5.35 && random() < dt * 60) fx.scrap(c.loc(rnd(-.4, .4), 4 + rnd(-.8, .8), this.z + .4), 1, BITS, false, 3); for (const x of [5.10, 5.20, 5.28]) c.once(x, () => { K.snd('squeak', c.f.pos, .7 + (x - 5) * 2); K.snd('rip', c.f.pos, .4); K.shake(.2); });
    c.once(5.35, () => { F.snap(); K.snd('crack', c.f.pos, 1.2); K.snd('rip', c.f.pos, 1.2); K.snd('boing', c.f.pos, .8); K.shake(1); K.R.white = .28; const m = F.H[0].p.at(-1).clone(); fx.scrap(m, 22, BITS, false, 9); for (const q of F.H) q.from = m.clone(); });
    // each has his half in his face
    c.once(5.45, () => { K.R.white = .30; K.shake(1); for (const i of [0, 1]) { const p = c.at(i, 'cab', 0, 0, 1.9); K.snd('slam', p, .9); K.snd('clonk', p, .8); fx.scrap(p, 10, BITS, false, 6); fx.puff(p, 8, '#e9dcc0', .5, 4, .5); for (let j = 0; j < 5; j++) fx.star?.(p.clone().add(new V3(rnd(-1.4, 1.4), rnd(0, 2), rnd(-1, 1))), .7, '#ffe06a', .8); } });
    c.once(5.66, () => K.snd('whoosh', c.f.pos, .7)); c.once(5.95, () => { for (const i of [0, 1]) { const f = c.pair[i]; K.snd('slam', f.pos, .8 + i * .2); K.snd('boom', f.pos, .9); K.snd('crumple', f.pos, .7); dust(i, 0, -1.4, 16, 3.2, 1.3); fx.skirt?.(f.pos.clone().setY(c.home.y + .1), 5, '#cfc4b0', .8, 24); fx.scrap(f.pos.clone().setY(c.home.y + .6), 14, GRIT, false, 7); } K.shake(1); K.R.white = .16; });
    c.once(6.20, () => K.snd('clack', c.pair[0].pos)); c.once(6.30, () => K.snd('squeak', c.pair[1].pos, .6)); [[6.72, 0], [7.0, 1]].forEach(([x, i]) => c.once(x, () => K.snd('yell', c.pair[i].pos, .9)));
  },
  // the hands lead it. When it has snapped the free end comes flying: through the air straight at his face, and round it
  cloth(c) {
    const { flag: F, t } = c; F.balls = [0, 1].flatMap(i => [{ p: c.at(i, 'cab', 0, .25, .5), r: 2.05 }, { p: c.at(i, 'hull', 0, 1.0, .6), r: 2.6 }]);
    for (const [i, q] of F.H.entries()) { if (t >= 2.36) q.hold = c.outer(i); q.tail = t > 4.2 && t < 5.5 ? c.inner(i) : null; if (t > 5.50 && !q.free) q.free = true; if (!F.snapped) continue; const u = min(1, (t - 5.35) / .10), face = c.at(i, 'cab', 0, 1.2, 2.3); q.up.set(0, 1, 0).lerp(c.fwd, .8 * sm(5.35, 5.45, t)).normalize(); if (t < 5.47) q.aim = q.from.clone().lerp(face, u * u).addScaledVector(UP, sin(u * PI) * .9); else q.aim = null;
      // there it sticks, from his chin over his eyes and his hat to the back of his head, the print outside, until it slides off
      q.k = sm(5.44, 5.49, t); q.led = q.k && t < 6.5 ? WRAP.map(([y, z]) => c.at(i, 'cab', 0, y, z)) : null; if (t >= 6.5 && !q.let) { q.let = true; q.p.forEach((p, j) => q.o[j].copy(p)); } if (q.led) q.up.copy(c.at(i, 'cab', 1, 0, 0)).sub(c.at(i, 'cab', 0, 0, 0)).multiplyScalar(q.s).normalize(); }
  },
});
