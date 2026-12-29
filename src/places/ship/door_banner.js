// How the Doorman is introduced (a way for introduce() in src/intro.js): a front door with his name on it comes down before him. He is polite, so he knocks. Nobody opens. So one of his own doors opens instead, and the forest that is behind it knocks harder. The frame falls over him, and he bows: it was the right moment.
// He is made of stiff pieces, not of bones: what he does here lies in R.show (doorman_draw.js): pose, k (spring), look, run
import * as THREE from 'three'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js'; import { hex, noise1 as hash } from '../../gfx/flag.js'; import { Sign } from '../../gfx/sign.js'; import { curve } from '../../gfx/pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, PI, max, min, hypot, exp, random, round } = Math, UP = new V3(0, 1, 0), sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + random() * (b - a);
const path = (...rows) => { const F = curve(rows); return (k, t) => F(t, []).slice(0, 3); }, line = (...rows) => { const F = curve(rows); return t => F(t, [])[0]; }, jolt = (t, s, k, back = 9) => t < s ? 0 : k * exp(-(t - s) * back), ramp = (...R) => t => { let i = 0; while (i < R.length - 2 && R[i + 1][0] <= t) i++; const [a, x] = R[i], [b, y] = R[i + 1]; return mix(x, y, min(1, max(0, (t - a) / (b - a)))); };
// half its width and height, how wide the frame is, how far before him it stands; the moment it is hit, and when the frame lies
const W = 5.3, H = 3.2, E = .46, Z = 7.0, HIT = 4.085, OVER = 5.10, DOWN = 5.72, IN = W - E, LOG = 1.75;
const VS = 'in float k; in vec3 q; out vec2 u; out vec3 n,p,r; out float side; void main(){u=uv;n=normal;p=position;r=q;side=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
// side: 0 the front with the paint, 1 the back (bare boards), 2 where it is cut or broken
const FS = COMMON + `uniform sampler2D uT; uniform vec3 uKey; uniform float uK; in vec2 u; in vec3 n,p,r; in float side; out vec4 o;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
void main(){vec3 N=normalize(n),V=normalize(uCam-p);if(dot(N,V)<0.)N=-N;float g=ns(vec2(r.x*26.+ns(r.xy*vec2(3.,.5))*5.,r.y*1.6))*.6+ns(vec2(r.x*90.,r.y*7.))*.4;vec3 raw=mix(vec3(.30,.16,.07),vec3(.66,.42,.21),g),c;float met=0.;
 if(side<.5){c=texture(uT,u).rgb;c*=c;met=smoothstep(.30,.44,c.r-c.b)*smoothstep(.22,.34,c.g);}else c=side<1.5?raw*.7:mix(raw,vec3(.88,.64,.38),.6);
 float d=max(dot(N,uKey),0.);vec3 h=normalize(uKey+V);float s=pow(max(dot(N,h),0.),mix(34.,70.,met))*(side<.5?mix(.16,.7,met):.03),f=pow(1.-max(dot(N,V),0.),4.);
 o=vec4((c*(.34+.92*d)*vec3(1.05,.98,.88)+vec3(1.,.9,.74)*s+vec3(.5,.42,.34)*f*(side<.5?.12:.02))*uK,0.);}`;
// two leaves of four boards in a frame. The two boards on either side of the slit break where the trunk comes through, the others hang on their hinges
export class Door extends Sign {
  constructor(R) { super(R, 'wood'); this.kind = 'door'; this.mat.dispose(); this.T = .20; this.mat = mat(VS, FS, { side: THREE.DoubleSide, uniforms: { uT: { value: null }, uKey: { value: new V3(0, 1, 0) }, uK: { value: 1 } } }); }
  shapes(w, h) {
    const O = [], top = h - E, b = IN / 4, y = LOG - H, teeth = (x0, x1, at, i) => Array.from({ length: 7 }, (_, j) => [x0 + (x1 - x0) * j / 6, at + (j & 1 ? 1 : -1) * (.10 + .34 * hash(j + i * 9, 3))]);
    for (const s of [-1, 1]) { O.push({ P: [[s * IN, -h], [s * w, -h], [s * w, top], [s * IN, top]], frame: s }); for (let j = 0; j < 4; j++) { const x0 = j * b + .012, x1 = (j + 1) * b - .012, q = P => P.map(([x, y]) => [s * x, y]); if (j > 1) { O.push({ P: q([[x0, -h + .03], [x1, -h + .03], [x1, top - .02], [x0, top - .02]]), leaf: s, j }); continue; }
      const cuts = (j ? [y + .15] : [y - .55, y + .75, y + 2.4]).map((c, i) => teeth(x0, x1, c + .3 * (hash(j + i, s + 4) - .5), i + j * 3 + s)); let low = [[x0, -h + .03], [x1, -h + .03]]; for (const c of [...cuts, null]) { O.push({ P: q([...low, ...(c ? [...c].reverse() : [[x1, top - .02], [x0, top - .02]])]), leaf: s, j, bit: 1 }); low = c; } } }
    O.push({ P: [[-w, top], [w, top], [w, h], [-w, h]], frame: 2 }); return O;
  }
  // red paint like his own two leaves, four panels, brass, and his name across the slit
  write(name, col, wide) {
    const c = this.cv, h = 900, w = round(h * wide), k = min(1, 2560 / w), g = (c.width = round(w * k), c.height = round(h * k), c.getContext('2d')), m = h / (2 * H), X = x => (x + W) * m, Y = y => (H - y) * m, box = (x0, y0, x1, y1, f) => { g.fillStyle = f; g.fillRect(X(x0), Y(y1), (x1 - x0) * m, (y1 - y0) * m); }; g.save(); g.scale(k, k);
    g.fillStyle = '#efe0bd'; g.fillRect(0, 0, w, h); for (const [q, f] of [[.05, '#c9ae7c'], [.09, '#fff6dc'], [E - .10, '#b79660'], [E - .05, '#f7e9c6']]) { g.strokeStyle = f; g.lineWidth = 5; g.beginPath(); g.moveTo(X(-W + q), h); g.lineTo(X(-W + q), Y(H - q)); g.lineTo(X(W - q), Y(H - q)); g.lineTo(X(W - q), h); g.stroke(); }
    const top = H - E; for (const s of [-1, 1]) { const a = s < 0 ? -IN : 0, b = a + IN, q = g.createLinearGradient(0, Y(top), 0, h); q.addColorStop(0, hex(col, 1.10, .04)); q.addColorStop(1, hex(col, .70)); box(a, -H, b, top, q);
      for (let j = 0; j < 4; j++) { g.globalAlpha = .05 + .05 * hash(j, s + 3); box(a + j * IN / 4, -H, a + (j + 1) * IN / 4, top, j & 1 ? '#fff' : '#000'); } g.globalAlpha = 1;
      // a wide panel for the name, two small ones below
      for (const [x0, y0, x1, y1] of [[a + .30, -.62, b - .30, top - .28], [a + .30, -H + .34, a + IN / 2 - .14, -.92], [a + IN / 2 + .14, -H + .34, b - .30, -.92]]) { box(x0 - .06, y0 - .06, x1 + .06, y1 + .06, hex(col, .45)); box(x0, y0, x1, y1, hex(col, .86)); g.strokeStyle = hex(col, 1.2, .25); g.lineWidth = 5; g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y0)); g.lineTo(X(x1), Y(y1)); g.stroke(); }
      for (let i = 0; i < 90; i++) { g.globalAlpha = .10 + .15 * hash(i, 5 + s); g.fillStyle = i & 1 ? '#fff' : '#3a0c08'; g.fillRect(X(a + hash(i, s + 9) * IN), hash(i, s + 14) * h, 2, 14 + 70 * hash(i, 8)); } g.globalAlpha = 1;
      // knob, plate, hinges
      const kx = X(s * .30), ky = Y(-.78); g.fillStyle = '#7a4c12'; g.fillRect(kx - 20, ky - 52, 40, 118); g.fillStyle = '#f0bd4c'; g.fillRect(kx - 16, ky - 48, 32, 110); g.fillStyle = '#5a360c'; g.beginPath(); g.arc(kx + 3, ky + 5, 30, 0, 7); g.fill(); const r = g.createRadialGradient(kx - 9, ky - 10, 3, kx, ky, 30); r.addColorStop(0, '#fff3bc'); r.addColorStop(.5, '#f0bd4c'); r.addColorStop(1, '#a8701c'); g.fillStyle = r; g.beginPath(); g.arc(kx, ky, 27, 0, 7); g.fill();
      for (const y of [top - .7, -1.9]) { box(s < 0 ? -IN : IN - .75, y - .10, s < 0 ? -IN + .75 : IN, y + .10, '#f0bd4c'); } }
    g.fillStyle = 'rgba(20,4,2,.85)'; g.fillRect(X(0) - 3, Y(top), 6, h); box(-IN, top - .05, IN, top, 'rgba(20,4,2,.6)');
    // The Doorman: Door on one leaf, man on the other
    const L = name.split(' '), last = L.pop(), cut = /^Doorman$/.test(last) ? 4 : last.length >> 1, A = last.slice(0, cut), B = last.slice(cut); g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '300px L'; const room = (IN - .34) * m, f = min(330, ...[A, B].map(t => 300 * room / g.measureText(t).width)), y0 = Y(.62), gap = .035 * m;
    const put = (t, x, y, f, al) => { g.font = f + 'px L'; g.textAlign = al; const q = g.createLinearGradient(0, y - f * .4, 0, y + f * .4); q.addColorStop(0, '#fffbe8'); q.addColorStop(.5, '#ffe9ae'); q.addColorStop(1, '#ffbf45'); g.lineWidth = f * .20; g.strokeStyle = 'rgba(20,4,2,.55)'; g.strokeText(t, x + f * .03, y + f * .045); g.strokeStyle = '#2a0a0c'; g.lineWidth = f * .17; g.strokeText(t, x, y); g.fillStyle = q; g.fillText(t, x, y); };
    put(A, X(0) - gap, y0, f, 'right'); put(B, X(0) + gap, y0, f, 'left'); if (L.length) put(L.join(' '), X(-IN + .95), Y(2.02), f * .50, 'left');
    g.restore(); this.tex?.dispose(); this.tex = new THREE.CanvasTexture(c); this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.anisotropy = 8; this.mat.uniforms.uT.value = this.tex; this.R.r.initTexture(this.tex);
  }
  hang(o) { super.hang({ tilt: 0, ...o }); this.hinge = [0, 0]; this.leaves = null; this.mat.uniforms.uKey.value.copy(this.n0).multiplyScalar(.75).add(new V3(.25, .75, 0)).normalize(); }
  // each leaf turns on its hinges: a towards us
  swing2(a, b) { if (!this.leaves) this.leaves = [-1, 1].map(s => { const p = this.world(s * IN, 0, 0, new V3()); return { s, p, L: this.gather(l => l.leaf === s, p) }; }); this.leaves.forEach(({ s, p, L }, i) => this.swing(L, p, new Q4().setFromAxisAngle(UP, -s * (i ? b : a)))); }
}
// both arms alike
const both = (q, o) => ({ l: q, r: q, ...o });
const POSE = { bow: { l: [-.7, .9, .3, 0], r: [.9, .1, 1.5, .9], lean: 1.0, brow: -.02, head: .3 }, wide: both([.75, 1.45, .25, -.1], { lean: -.42, brow: .16, head: -.25 }), shut: both([1.25, .1, .6, .5], { lean: .10, brow: .02 }), stand: { l: [.35, .16, 1.15, .1], r: [.05, .20, .35, 0], lean: 0, brow: .05 }, read: { l: [.35, .16, 1.15, .1], r: [.95, .0, 1.9, .5], lean: .12, brow: .13, head: -.10 }, lift: { l: [.35, .16, 1.15, .1], r: [1.35, .0, 1.25, .2], lean: .02, brow: .10, head: -.05 }, rap: { l: [.35, .16, 1.15, .1], r: [1.45, .0, .28, .1], lean: .16, brow: .10, head: 0 }, sour: both([-.25, .75, 1.6, .5], { lean: .04, brow: -.10, head: .12 }), hold: both([.85, -.05, 1.25, .75], { lean: .45, brow: -.12, head: .22 }), heave: both([-1.2, 1.3, .2, 0], { lean: -.85, brow: .12, head: -.35 }), after: { l: [-.4, .8, .3, 0], r: [.9, .1, 1.5, .9], lean: 1.15, brow: .03, head: .35 }, post: { l: [.35, 1.25, .1, 0], r: [.15, .22, 1.55, .9], lean: -.14, brow: .14, head: -.12 } };
// [from second, pose, spring, damping]
const PLAY = [[0, 'bow', 160, 18], [.42, 'wide', 420, 24], [1.10, 'shut', 420, 26], [1.40, 'stand', 90, 14], [2.30, 'read', 110, 15], [2.72, 'lift', 300, 24], [2.88, 'rap', 900, 40], [2.94, 'lift', 500, 30], [3.04, 'rap', 900, 40], [3.10, 'lift', 500, 30], [3.20, 'rap', 900, 40], [3.28, 'read', 150, 18], [3.46, 'sour', 260, 22], [3.66, 'hold', 300, 24], [3.93, 'heave', 700, 30], [4.55, 'stand', 100, 15], [5.12, 'after', 260, 24], [5.86, 'post', 220, 17]];
// how far he has come out at the end of it
export const OUT = 4.9;
// how far before his place he stands, and how high he hops
const GO = curve([[0, 0, 0], [.44, 0, 0], [.60, .3, .75], [.78, .5, .85], [.94, .7, 0], [1.55, .7, 0], [2.30, 4.35, 0], [3.40, 4.35, 0], [3.66, 2.5, 0], [3.90, 2.5, 0], [4.02, 2.3, .22], [4.16, 2.1, 0], [4.52, 2.1, 0], [5.02, 4.9, 0], [7, 4.9, 0]]), RAPS = [2.92, 3.08, 3.24];
const logAt = t => { const u = t - 3.96; return u < 0 ? null : { z: 2.5 + 1.4 + 22 * u * (t < HIT ? 1 : 1) - (t > HIT ? 6 * (t - HIT) : 0), y: .75 + 7.4 * u - 9.8 * u * u }; };
// the lens of the last shot
const LAST = path([5.04, -5.0, .8, 13.6], [5.40, -4.4, .9, 13.0], [5.72, -3.2, 1.0, 12.4], [6.60, -1.4, 1.5, 11.0]);
const DUST = '#cfc4b0', RED = ['#c8322a', '#8d1f1a', '#c98d50', '#e2b377', '#efe0bd'];
export const door = {
  at: 1.50, size: [W, H], room: .84, z: Z, y: H, sheet: R => new Door(R),
  pace: ramp([0, 1.1], [.40, 1.2], [.56, 1.5], [.66, .30], [.80, .28], [.86, 1.7], [.95, .5], [1.10, 1.4], [1.50, 1.7], [1.76, 1.7], [1.80, .28], [1.95, .22], [2.28, .28], [2.40, 1.2], [2.80, 1.0], [3.30, .9], [3.44, .55], [3.62, .8], [3.72, 1.5], [3.86, .45], [3.94, .5], [4.00, 1.6], [4.062, 1.4], [4.072, .22], [4.125, .22], [4.135, .07], [4.19, .09], [4.25, .30], [4.42, .36], [4.52, 1.3], [5.00, 1.3], [5.14, .8], [5.40, .42], [5.56, .40], [5.64, 1.5], [5.73, 1.2], [5.78, .4], [5.95, .8], [6.4, 1]),
  shots: [
    // low, round him: he comes up out of his bow and throws himself open
    { t: 1.30, at: path([0, 4.6, .8, 5.6], [.42, 3.2, .6, 7.0], [.80, .6, .6, 8.2], [.96, -.4, .7, 8.8], [1.30, -1.2, 1.1, 9.4]), look: path([0, 0, 2.2, .6], [.42, 0, 2.6, .6], [.76, 0, 4.0, .6], [.96, 0, 2.8, .8], [1.30, 0, 3.0, .8]), mm: t => 23 + jolt(t, .60, 5, 8) + jolt(t, .95, 6, 7), roll: line([0, .16], [.42, -.05], [.76, -.08], [.96, .06], [1.30, 0]), hand: .8, f: 9, blur: 1, focus: [0, 3, .6] },
    // to the front in one whip, and down it comes
    { t: 1.20, at: path([1.30, -9.5, 1.2, 7.6], [1.54, -6.0, 1.7, 13.6], [1.78, -.9, 2.2, 17.4], [1.90, .3, 2.5, 16.2], [2.28, .6, 2.8, 15.6], [2.50, .5, 2.9, 15.4]), look: path([1.30, 0, 3.0, 2], [1.54, 0, 3.6, 4], [1.80, 0, 3.1, 6.5], [2.50, 0, 3.2, 6.5]), mm: t => 24 + jolt(t, 1.80, 4, 9), roll: line([1.30, -.20], [1.60, .07], [1.80, -.05], [1.92, .02], [2.50, 0]), hand: .5, f: 19, blur: 1 },
    // his side of it: he straightens himself and knocks
    { t: 1.10, at: path([2.50, 6.6, 2.7, 5.9], [2.86, 5.6, 3.0, 5.9], [3.30, 5.1, 3.2, 5.8], [3.60, 4.7, 3.5, 5.6]), look: path([2.50, 0, 3.0, 5.0], [2.86, 0, 3.2, 5.2], [3.30, 0, 3.2, 5.1], [3.60, 0, 3.4, 4.2]), mm: t => 24 + RAPS.reduce((n, s) => n + jolt(t, s, 2, 14), 0), roll: line([2.50, .08], [3.00, -.02], [3.60, .03]), hand: .6, f: 8, blur: .7, focus: [0, 3.6, 4.6] },
    // behind him: his arms go back
    { t: .53, at: path([3.60, 5.8, 1.1, -3.6], [3.90, 5.2, 1.0, -3.0], [4.06, 4.4, 1.3, 1.2], [4.13, 4.2, 1.4, 1.8]), look: path([3.60, .2, 3.0, 4.0], [3.90, .2, 3.0, 4.4], [4.06, 0, 2.0, 6.6], [4.13, 0, 2.0, 7.2]), mm: t => 20 + jolt(t, HIT, 5, 20), roll: line([3.60, -.08], [3.90, -.13], [4.06, .05], [4.13, .02]), hand: .8, f: 9, blur: 1, focus: [0, 3, 3] },
    // through it, at us
    { t: .91, at: path([4.13, 3.2, 1.5, 14.6], [4.17, 3.0, 1.5, 14.8], [4.26, 2.7, 1.6, 15.8], [4.50, 2.3, 1.7, 16.6], [5.04, .8, 1.3, 16.4]), look: path([4.13, 0, 2.3, 6.8], [4.26, 0, 2.6, 7.0], [4.50, 0, 3.0, 6.6], [5.04, 0, 3.2, 5.6]), mm: t => 22 + jolt(t, 4.135, 7, 9), roll: line([4.13, -.10], [4.18, .09], [4.30, -.05], [5.04, .02]), hand: 1.1, f: 13, blur: 1 },
    // he steps into what is left of it, it falls, he bows
    { t: 1.56, at: LAST, look: path([5.04, 0, 3.4, 5.0], [5.40, 0, 3.4, 4.6], [5.72, 0, 2.7, 4.6], [6.60, 0, 3.3, 4.8]), mm: t => 23 + jolt(t, DOWN, 5, 7), roll: line([5.04, .10], [5.40, .03], [5.73, -.05], [6.60, 0]), hand: .8, f: 11, blur: .8, focus: [0, 3.4, 5] },
  ],
  start(c) { const R = c.f.R(); R.show = { pose: POSE.bow, k: [900, 60], look: null, run: 0 }; R.worlds = ['snow']; R.open = 0; R.logs.length = 0; c.z1 = 0; },
  come(c, t) {
    const F = c.flag, s = t - 1.80, d = c.K, z = Z; if (t < OVER) F.pose(0, s < 0 ? 8.5 * (1 - ((t - 1.50) / .30) ** 2) : .14 * exp(-s * 8) * abs(sin(s * 18)), 0, s < 0 ? -.08 : -.08 * exp(-s * 6) * cos(s * 12), 0, s < 0 ? .04 : .04 * exp(-s * 8), [0, -H]);
    c.once(1.51, () => d.snd('whoosh', c.f.pos, .8)); c.once(1.80, () => { d.snd('slam', c.f.pos, 1.1); d.snd('door', c.f.pos, 1.2); d.snd('wood', c.f.pos, .8); d.shake(1); d.R.white = .16; d.audio?.sting?.('found'); for (let i = -5; i <= 5; i += 2) d.fx.puff(c.loc(i, .1, z + .7), 1, DUST, rnd(.5, 1), rnd(2, 4.5), rnd(.7, 1.2), .7); });
  },
  step(c, t, dt) {
    const { K, flag: F } = c, R = c.f.R(), { fx } = K, S = R.show, P = R.pos, [z, y] = GO(t, []), at = (x, y, z) => c.loc(x, y, z), dust = (x, z, n, w = 1.4) => { for (let i = 0; i < n; i++) { const e = rnd(0, 6.28), r = rnd(0, w); fx.puff(at(x + cos(e) * r, .15, z + sin(e) * r), 1, DUST, rnd(.5, 1.1), rnd(2, 4.5), rnd(.7, 1.2), .8); } }, wood = (p, n, v) => { fx.scrap(p, n, RED, true, v); if (random() < .4) fx.puff(p, 1, '#d8b98c', .3, 3, .5, .6); };
    P.copy(c.home).addScaledVector(c.fwd, z); P.y = c.home.y + max(0, y); S.run = min(3, abs(z - c.z1) / max(dt, .001) * (y > .04 ? 0 : 1)); c.z1 = z; if (R.f) { R.f.pos.copy(P); R.f.yaw = R.yaw; }
    const p = PLAY.findLast(p => t >= p[0]) || PLAY[0]; S.pose = POSE[p[1]]; S.k = [p[2], p[3]]; S.look = t < 1.4 ? at(0, 3, 14) : t < 2.7 ? at(0, 4.6, Z) : t < 4.6 ? at(0, 3.4, Z + 2) : at(0, 2, 16);
    // his own front door: wide open at the first beat, and at the last
    R.open = t < 1.2 ? 1.05 * sm(.46, .60, t) * (1 - sm(1.04, 1.12, t)) : 1.15 * sm(3.90, 3.97, t) * (1 - sm(4.62, 4.80, t)) + (t > 3.68 && t < 3.90 ? .05 + .05 * abs(sin(t * 70)) : 0); R.worlds = [t < 1.6 ? 'snow' : 'logs'];
    c.once(.44, () => { K.snd('whoosh', P); K.snd('door', P, .8); }); c.once(.56, () => { K.snd('gust', P, 1.1); K.shake(.6); K.R.white = .14; }); if (t > .54 && t < 1.05) /* small white flakes, past the lens: he and the forest behind his door stay in sight */ for (let i = 0; i < 3; i++) if (random() < dt * 70) { const p = at(rnd(-.6, .6), y + rnd(1.3, 2.7), z + 1.0), v = rnd(7, 13), s = rnd(-2.6, 2.6); fx.p({ x: p.x, y: p.y, z: p.z, vx: c.fwd.x * v + c.fwd.z * s, vy: rnd(-.8, 1.8), vz: c.fwd.z * v - c.fwd.x * s, life: rnd(.7, 1.1), s0: rnd(.03, .07), s1: .03, c: [.92, .96, 1], k: 1, kind: 0 }, true); }
    c.once(.94, () => { K.snd('slam', P); K.snd('boom', P, .7); K.shake(1); K.R.white = .10; dust(-1.6, .8, 3, .6); dust(1.6, .8, 3, .6); fx.skirt?.(at(0, .1, .7), 3, DUST, .5, 10); }); c.once(1.10, () => { K.snd('door', P, 1.2); K.snd('ding', P); });
    for (const x of [1.70, 1.92, 2.12]) c.once(x, () => K.snd('wood', P, .5)); c.once(2.40, () => K.snd('squeak', P, .5));
    if (!F.on) return;
    // knock, knock, knock: polite, and all of it rattles
    if (t > 2.6 && !c.broke) { let r = 0; for (const x of RAPS) { const s = t - x; if (s > 0) r += .055 * exp(-s * 16) * abs(sin(s * 46)); } F.swing2(r, r * .8); } RAPS.forEach((x, i) => c.once(x, () => { const q = at(-1.3, 3.2, Z - .3); K.snd('clonk', q, 1); K.snd('wood', q, 1); K.shake(.22); fx.puff(q, 3, DUST, .25, 1.2, .5); }));
    c.once(3.50, () => K.snd('ding', P, .8)); c.once(3.68, () => K.snd('strain', P)); c.once(3.76, () => { K.snd('clonk', P, .8); K.shake(.3); }); c.once(3.84, () => { K.snd('clonk', P, .7); K.shake(.4); }); c.once(3.92, () => { K.snd('door', P, .8); K.snd('whoosh', P, .7); K.shake(.5); });
    // one trunk out of the forest
    const l = logAt(t); if (l) { const q = R.logs[0] ||= { p: new V3(), d: c.fwd.clone(), yaw: R.yaw, w: 1.15, v: 0, s: 0, t: 0 }; l.y = max(.6, l.y); q.p.copy(at(0, l.y, l.z)); q.s += dt * 9; q.w = t < HIT ? .72 : 1.15; if (l.z > 24) R.logs.length = 0; }
    c.once(HIT, () => {
      c.broke = t; F.swing2(0, 0); const q = at(0, LOG, Z); for (const l of F.L) if (l.bit) { const x = l.c.x, y = l.c.y - (LOG - H), r = hypot(x, y), s = 1 / (1 + r * .22); F.loosen(l, new V3().addScaledVector(c.fwd, (15 + rnd(0, 5)) * s).addScaledVector(F.ax, x * 5.5 * s + rnd(-1, 1)).add(new V3(0, (y * 2.4 + rnd(1, 5)) * s, 0)), new V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(9 * s)); }
      K.snd('slam', q, .8); K.snd('boom', q, .8); K.snd('wood', q, .5); K.snd('crumple', q, .6); K.shake(1); K.R.white = .15; fx.sparks(q, 16, '#ffe2b0', 9); for (let i = -3; i <= 3; i++) wood(at(i * .7, rnd(.8, 3.4), Z + .3), 16, 12); fx.skirt?.(at(0, .1, Z), 4, DUST, .5, 12);
    });
    if (c.broke && t < 4.42) { const k = 1.75 * sm(HIT, HIT + .20, t) + .10 * sin((t - HIT) * 60) * exp(-(t - HIT) * 14); for (const g of F.leaves) g.L = g.L.filter(l => l.st === 2); F.swing2(k, k * .94); }
    // they have had enough of their hinges
    c.once(4.42, () => { for (const { s, L } of F.leaves) for (const l of L) F.loosen(l, new V3().addScaledVector(c.fwd, 3.5 + l.j).addScaledVector(F.ax, s * rnd(3, 5)).add(new V3(0, 2.4, 0)), new V3(rnd(-.6, .6), s * rnd(-3, -1.4), rnd(-1, 1))); K.snd('clang', P, .8); K.snd('rip', P, .6); K.shake(.5); for (const s of [-1, 1]) fx.sparks(at(s * IN, rnd(1.5, 4), Z), 14, '#ffd27a', 6); });
    c.once(4.62, () => { K.snd('slam', P, 1.2); K.snd('wood', P, .7); K.shake(.6); dust(-6, 9.5, 8); dust(6, 9.5, 8); }); for (const x of [4.70, 4.84, 4.98]) c.once(x, () => K.snd('wood', P, .5));
    // what is left of it comes over, slowly at first, and he is standing just where the hole is
    c.once(OVER, () => { K.snd('squeak', P, .7); K.snd('strain', P, .7); }); if (t > OVER) { const k = min(1, (t - OVER) / (DOWN - OVER)), s = t - DOWN; F.pose(0, F.T / 2 * k, 0, s < 0 ? -PI / 2 * k ** 2.3 : -PI / 2 + .035 * exp(-s * 9) * abs(sin(s * 24)), 0, 0, [0, -H]); }
    c.once(5.50, () => K.snd('whoosh', P, .7)); c.once(DOWN, () => { K.snd('slam', P, .8); K.snd('boom', P, .8); K.snd('wood', P, .6); K.shake(1); K.R.white = .10; for (const x of [-5, -3, 0, 3, 5]) dust(x, x ? 3.6 : .9, 7, 1.6); fx.skirt?.(at(0, .1, 3.2), 7, DUST, .8, 30); }); c.once(5.94, () => { K.snd('ding', P, 1); });
  },
  // splinters bounce off him
  cloth(c) { if (!c.broke) return; const S = [{ p: c.f.pos.clone().setY(c.home.y + 1.8), r: 1.9 }]; /* from the cut on nothing hangs before the lens of the last shot, or between it and him */ if (c.t > 5.03) { const e = c.loc(...LAST(0, c.t)), h = c.loc(0, 2.4, 4.9); for (const [k, r] of [[0, 3.0], [.3, 2.3], [.6, 1.6]]) S.push({ p: e.clone().lerp(h, k), r }); } c.flag.push(S); },
  // the pieces stay lying and sink into the floor while the fight begins (doorman_draw.js)
  keep(flag, K) { for (const l of flag.L) l.st = 2; K.G.ballroom.rubble = { flag, t: 0 }; },
};
// he stands in for the foe that introduce() expects: he is drawn from G.ballroom, long before there is a foe
export const stand = R => ({ R, get pos() { return R().pos; }, get yaw() { return R().yaw; }, set yaw(y) { const r = R(); r.yaw = y; if (r.f) { r.f.yaw = y; r.f.pos.copy(r.pos); } }, set show(s) { if (!s) { const r = R(); r.show = null; r.logs.length = 0; r.open = 0; } }, get show() { return R().show; } });
