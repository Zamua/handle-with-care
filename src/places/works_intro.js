// How the Sergeant is introduced (a way for introduce() in src/intro.js): a pane of glass with his name in gold leaf falls shut in front of him like the lid of a watch. His own alarm cracks it, and then his fist goes through.
import * as THREE from 'three'; import { mat, PRE } from '../gfx/render.js'; import { COMMON } from '../gfx/shaders.js'; import { hex, noise1 as hash } from '../gfx/flag.js'; import { Sign } from '../gfx/sign.js'; import { curve } from '../gfx/pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, PI, max, min, hypot, sqrt, exp, random, round } = Math, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + random() * (b - a);
const path = (...rows) => { const F = curve(rows); return (k, t) => F(t, []).slice(0, 3); }, line = (...rows) => { const F = curve(rows); return t => F(t, [])[0]; }, jolt = (t, s, k, back = 9) => t < s ? 0 : k * exp(-(t - s) * back);
const ramp = (...R) => t => { let i = 0; while (i < R.length - 2 && R[i + 1][0] <= t) i++; const [a, x] = R[i], [b, y] = R[i + 1]; return mix(x, y, min(1, max(0, (t - a) / (b - a)))); };
// the drum he stands in: its floor rises to both sides
const DRUM = 16, W = 5, H = 1.6, HIT = [.5, .42];
const VS = 'in float k, e; in vec3 q; out vec2 u; out vec3 n,p,r; out float side, edge; void main(){u=uv;n=normal;p=position;r=q;side=k;edge=e;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
// side: 0 the front with the gold on it, 1 the back, 2 where it is broken. edge: metres to where this piece will break off. uC: how far the cracks have come from where it was hit (x, y on the pane)
const FS = COMMON + `uniform sampler2D uT; uniform vec3 uKey, uC; uniform float uK, uShine; in vec2 u; in vec3 n,p,r; in float side, edge; out vec4 o;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
void main(){vec3 N=normalize(n),V=normalize(uCam-p);if(dot(N,V)<0.)N=-N;float fr=pow(1.-max(dot(N,V),0.),3.),s=pow(max(dot(N,normalize(uKey+V)),0.),70.);vec3 R=reflect(-V,N);
 // the lamps of the hall in it: two bright bars that slide over the pane as one goes past
 float b=R.x*2.2+R.y*1.1+(r.x*.10+r.y*.05),bar=smoothstep(.16,.0,abs(fract(b*.5+uShine)-.5)-.05)*.5+smoothstep(.03,.0,abs(fract(b*.5+uShine+.22)-.5))*.6;
 vec3 c=vec3(.30,.55,.50)*.10+vec3(1.,.86,.62)*bar*(.10+.5*fr)+vec3(1.,.92,.78)*s*1.6+vec3(.55,.75,.75)*fr*.5;float a=.10+.35*fr;
 if(side>1.5){c=vec3(.42,.85,.74)*.75+vec3(1.,.95,.85)*s*2.;a=.75;}
 else if(side<.5){vec4 t=texture(uT,u);t.rgb*=t.rgb;float g=smoothstep(.10,.35,t.r-t.b),d=max(dot(normalize(n),uKey),0.);vec3 l=t.rgb*(.62+.55*d)+t.rgb*g*(bar*1.3+s*2.+.18*ns(r.xy*vec2(3.,40.)));
  c=mix(c,l,t.a);a=mix(a,1.,t.a);
  float reach=uC.z*(.72+.55*ns(vec2(atan(r.y-uC.y,r.x-uC.x)*3.,2.))),q=length((r.xy-uC.xy)*vec2(1.,1.5)),on=smoothstep(0.,.25,reach-q),w=max(fwidth(edge),.004),k=on*(1.-smoothstep(.006,.006+w*1.6,edge)),frost=on*.10*smoothstep(.16,.0,edge);
  c=mix(c,vec3(.92,1.,.97)*1.15,k*.92+frost);a=max(a,k*.95+frost);}
 // what flies right past the lens fades, or it would cover half the picture
 o=vec4(c*uK,a)*smoothstep(.7,2.,distance(uCam,p));}`;
export class Pane extends Sign {
  constructor(R) {
    super(R, 'ice', { hit: HIT }); this.mat.dispose(); this.T = .07; this.crack = 0; this.curved = 0;
    this.mat = mat(VS, FS, { transparent: true, side: THREE.DoubleSide, extra: PRE, uniforms: { uT: { value: null }, uKey: { value: new V3(0, 1, 0) }, uC: { value: new V3((HIT[0] * 2 - 1) * W, (HIT[1] * 2 - 1) * H, 0) }, uK: { value: 1 }, uShine: { value: 0 } } });
  }
  // gold leaf with a dark edge, and a double line all round, as on the window of a shop. The rest of it stays clear
  write(name, col, wide, x = .5, room = .8) {
    const c = this.cv, h = 512, w = round(h * wide), k = min(1, 2560 / w), g = (c.width = round(w * k), c.height = h, c.getContext('2d')); g.save(); g.scale(k, 1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '300px L'; const f = min(290, 300 * w * room / g.measureText(name).width), y = h * .52; g.font = f + 'px L';
    const gold = (a, b) => { const q = g.createLinearGradient(0, a, 0, b); ['#fff2b8', '#f6c64e', '#c98718', '#ffdf86'].forEach((s, i) => q.addColorStop(i / 3, s)); return q; };
    for (const [d, l] of [[26, 9], [44, 3]]) { g.strokeStyle = '#1b0f06'; g.lineWidth = l + 6; g.strokeRect(d, d, w - 2 * d, h - 2 * d); g.strokeStyle = gold(0, h); g.lineWidth = l; g.strokeRect(d, d, w - 2 * d, h - 2 * d); } for (const X of [70, w - 70]) for (const Y of [70, h - 70]) { g.fillStyle = '#1b0f06'; g.beginPath(); g.arc(X, Y, 17, 0, 7); g.fill(); g.fillStyle = gold(Y - 12, Y + 12); g.beginPath(); g.arc(X, Y, 12, 0, 7); g.fill(); }
    g.lineWidth = f * .17; g.strokeStyle = '#1b0f06'; g.strokeText(name, w * x + 7, y + 10); g.strokeText(name, w * x, y); g.lineWidth = f * .075; g.strokeStyle = hex(col, .9); g.strokeText(name, w * x, y); g.fillStyle = gold(y - f * .38, y + f * .38); g.fillText(name, w * x, y);
    // the leaf has come off here and there
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 70; i++) { g.globalAlpha = .5; g.beginPath(); g.ellipse(hash(i, 1) * w, hash(i, 2) * h, 2 + 7 * hash(i, 3) ** 3, 1 + 2 * hash(i, 4), hash(i, 5) * 3, 0, 7); g.fill(); }
    g.restore(); this.tex?.dispose(); this.tex = new THREE.CanvasTexture(c); this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.anisotropy = 8; this.mat.uniforms.uT.value = this.tex; this.R.r.initTexture(this.tex);
  }
  // as Sign does it, but every shard as a fan round its middle, so that the shader knows how far it is to the next crack
  cut(w, h) {
    this.w = w; this.h = h; const pos = [], nor = [], uv = [], side = [], edge = [], idx = [], T = this.T / 2, L = this.L = []; let n = 0; const put = (x, y, z, nx, ny, nz, k, e = 1) => { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(x / w * .5 + .5, y / h * .5 + .5); side.push(k); edge.push(e); return n++; };
    for (const s of this.shapes(w, h)) {
      const from = n; let A = 0, cx = 0, cy = 0; s.P.forEach(([x, y], i) => { const [X, Y] = s.P[(i + 1) % s.P.length], k = x * Y - X * y; A += k; cx += (x + X) * k; cy += (y + Y) * k; }); if (abs(A) < .002) continue; cx /= 3 * A; cy /= 3 * A; const P = A < 0 ? s.P.slice().reverse() : s.P;
      P.forEach(([x, y], i) => {
        const [X, Y] = P[(i + 1) % P.length], m = hypot(X - x, Y - y) || 1, nx = (Y - y) / m, ny = (x - X) / m, rim = abs(x) > w - .001 && abs(X) > w - .001 && x * X > 0 || abs(y) > h - .001 && abs(Y) > h - .001 && y * Y > 0, d = rim ? 1 : (x - cx) * nx + (y - cy) * ny, e = rim ? 1 : 0;
        for (const f of [1, -1]) { const q = put(cx, cy, f * T, 0, 0, f, f > 0 ? 0 : 1, d); put(x, y, f * T, nx * .1, ny * .1, f, f > 0 ? 0 : 1, e); put(X, Y, f * T, nx * .1, ny * .1, f, f > 0 ? 0 : 1, e); idx.push(q, q + 1, q + 2); }
        const q = put(x, y, T, nx, ny, 0, 2); put(X, Y, T, nx, ny, 0, 2); put(x, y, -T, nx, ny, 0, 2); put(X, Y, -T, nx, ny, 0, 2); idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
      });
      L.push({ ...s, c: new V3(cx, cy, 0), from, to: n, e: [max(...P.map(p => abs(p[0] - cx))), max(...P.map(p => abs(p[1] - cy))), T], p: new V3(), q: new Q4(), v: new V3(), w: new V3(), st: 0, k: 1, lie: 0 });
    }
    this.rest = new Float32Array(pos); this.rn = new Float32Array(nor); this.n = n; this.mesh?.removeFromParent(); this.geo?.dispose(); const G = this.geo = new THREE.BufferGeometry(), dyn = () => new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); G.setAttribute('position', this.P = dyn()); G.setAttribute('normal', this.N = dyn()); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); G.setAttribute('k', new THREE.BufferAttribute(new Float32Array(side), 1)); G.setAttribute('e', new THREE.BufferAttribute(new Float32Array(edge), 1)); G.setAttribute('q', new THREE.BufferAttribute(this.rest, 3)); G.setIndex(idx);
    this.mesh = new THREE.Mesh(G, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 7; this.R.scene.add(this.mesh);
  }
  // no sun gets in here: the light on the gold comes from above and from in front
  hang(o) { super.hang(o); this.mat.uniforms.uKey.value.copy(this.n0).multiplyScalar(.6).add(new V3(0, .8, 0)).normalize(); this.crack = 0; }
  // it lands on the round of the drum
  fly(l, dt) { const x = a.copy(l.p).sub(this.o).dot(this.ax); this.fl = this.low + DRUM - sqrt(max(1, DRUM * DRUM - x * x)); super.fly(l, dt); }
  step(dt) { const u = this.mat.uniforms; u.uC.value.z = this.crack; u.uShine.value = this.t * .05; super.step(dt); }
}
const a = new V3(), TINK = ['#d8fff2', '#9fe0d0', '#ffffff', '#f6c64e'];
// his right fist x y z, his left one, how far he leans, turns, tips, sinks, and his mouth. Then how far he has come towards us
const BODY = curve([
  [0, -2.35, 2.5, 1.0, 2.35, 2.5, 1.0, 0, 0, 0, 0, 0], [.22, -2.6, 2.2, .8, 2.6, 2.2, .8, .06, 0, 0, .25, 0], [.56, -1.9, 7.9, .2, 1.9, 7.9, .2, -.20, 0, 0, -.12, .5], [.82, -1.9, 8.1, .1, 1.9, 8.1, .1, -.24, 0, 0, -.14, .9], [.90, -2.1, 1.5, 3.7, 2.1, 1.5, 3.7, .40, 0, 0, .65, 1], [1.20, -2.1, 1.5, 3.6, 2.1, 1.5, 3.6, .38, 0, 0, .62, .8], [1.62, -2.6, 2.6, 1.2, 2.6, 2.6, 1.2, -.02, 0, 0, 0, 0],
  [2.60, -2.6, 2.6, 1.2, 2.6, 2.6, 1.2, .02, 0, 0, 0, 0], [2.80, -2.9, 5.0, .6, 2.9, 5.0, .6, .13, 0, 0, .10, 1], [3.44, -3.0, 5.4, .7, 3.0, 5.4, .7, .17, 0, 0, .10, 1], [3.70, -2.7, 4.5, -2.6, 1.7, 3.9, 2.9, -.10, -.42, .05, .15, .1], [3.98, -2.8, 4.6, -3.0, 1.6, 4.0, 3.0, -.14, -.48, .06, .18, .1], [4.12, -.5, 3.1, 4.6, 2.3, 3.4, -.6, .34, .44, -.05, .30, 1], [4.20, .1, 2.8, 6.3, 2.5, 3.2, -1.0, .42, .54, -.06, .36, 1], [4.70, .1, 2.8, 6.1, 2.5, 3.2, -.9, .40, .52, -.06, .35, .8],
  [5.05, -2.2, 3.2, 2.0, 2.5, 3.0, 1.0, .08, .05, 0, .05, 0], [5.46, -2.5, 2.4, 1.3, 2.5, 2.4, 1.3, .02, 0, 0, 0, 0], [5.62, -3.0, 5.0, 1.4, 2.5, 2.2, 1.0, -.05, 0, 0, -.08, 0], [5.72, -2.05, 7.5, .9, 2.5, 2.1, 1.0, .12, 0, 0, -.10, 0], [6.5, -2.05, 7.5, .9, 2.5, 2.1, 1.0, .12, 0, 0, -.10, 0]]), COME = line([0, 0], [4.72, 0], [5.02, 1.3], [5.34, 2.5], [5.5, 2.6], [6.5, 2.6]);
export const glass = {
  at: 1.52, size: [W, H], room: .80, z: 5.2, y: 2.85, sheet: R => new Pane(R),
  pace: ramp([0, 1.1], [.50, 1.7], [.60, .32], [.80, .28], [.84, 1.9], [.90, 1.8], [.92, .28], [1.06, .4], [1.18, 1.5], [1.72, 1.8], [1.80, 1.6], [1.83, .28], [1.94, .24], [2.24, .28], [2.36, 1.3], [2.72, 1.5], [2.80, .6], [3.40, .6], [3.50, 1.6], [3.66, 1.5], [3.74, .32], [3.95, .26], [4.00, 1.9], [4.10, 1.6], [4.125, .07], [4.18, .10], [4.24, .28], [4.44, .30], [4.54, 1.3], [5.00, 1.5], [5.36, 1.3], [5.50, 1.1], [5.70, 1.4], [5.74, .35], [5.95, .6], [6.3, 1]),
  shots: [
    // round him from below while his fists go up, and in front of them when they come down
    { t: 1.26, at: path([0, 6.6, 1.95, 8.2], [.50, 4.2, 1.05, 9.8], [.80, 1.6, .7, 10.8], [.90, .9, .8, 11.2], [1.26, .1, 1.2, 12.0]), look: path([0, 0, 3.4, .6], [.50, 0, 5.0, .4], [.80, 0, 5.8, .2], [.92, 0, 3.2, 1.6], [1.26, 0, 3.8, 1.4]), mm: t => 23 + jolt(t, .90, 7, 7), roll: line([0, .16], [.50, -.06], [.80, -.10], [.92, .07], [1.26, 0]), hand: .8, f: 9, blur: 1 },
    // to the front in one whip. It falls shut, and there is his name
    { t: 1.36, at: path([1.26, -8.6, 3.0, 7.0], [1.50, -5.8, 2.6, 12.4], [1.78, -.8, 2.9, 13.6], [1.90, .2, 3.3, 11.8], [2.30, .5, 3.5, 11.2], [2.62, .4, 3.5, 11.0]), look: path([1.26, 0, 3.6, 1.5], [1.52, 0, 4.6, 4], [1.80, 0, 3.8, 5], [2.62, 0, 3.7, 5]), mm: t => 25 + jolt(t, 1.81, 5, 9), roll: line([1.26, -.20], [1.60, .07], [1.81, -.05], [1.94, .02], [2.62, 0]), hand: .5, f: 19, blur: 1 },
    // he goes off. Close to the pane, and it does not like it
    { t: .88, at: path([2.62, 4.4, 2.0, 11.4], [2.86, 3.6, 2.2, 10.9], [3.50, 2.2, 2.6, 10.0]), look: path([2.62, .4, 4.0, 3.4], [2.86, .1, 4.5, 3.2], [3.50, -.1, 4.2, 3.2]), mm: t => 25 + jolt(t, 2.92, 2.5, 12) + jolt(t, 3.12, 2.5, 12) + jolt(t, 3.30, 3, 12), roll: t => .03 * sin(t * 70) * sm(2.7, 2.85, t) - .07 + .10 * sm(2.62, 3.5, t), hand: 1.6, f: 9, blur: .8 },
    // beside him: the fist goes back
    { t: .58, at: path([3.50, -7.4, 5.0, -3.4], [3.72, -7.0, 5.0, -4.2], [3.96, -6.4, 5.0, -4.0], [4.08, -6.0, 4.6, -1.4]), look: path([3.50, -1.4, 4.4, 1], [3.72, -2.2, 4.6, -1.2], [3.96, -2.2, 4.4, -.8], [4.08, -.6, 3.4, 4.4]), mm: 21, roll: line([3.50, -.10], [3.96, -.14], [4.08, .06]), hand: .7, f: 9, blur: 1 },
    // it comes through
    { t: .96, at: path([4.08, 3.0, 3.0, 10.8], [4.13, 2.8, 3.0, 11.0], [4.24, 2.0, 3.0, 11.8], [4.52, .4, 2.8, 13.0], [5.04, -2.6, 2.2, 13.8]), look: path([4.08, .2, 3.2, 5], [4.24, 0, 3.8, 5.5], [4.52, 0, 3.7, 5], [5.04, 0, 3.9, 4]), mm: t => 24 + jolt(t, 4.125, 6, 10), roll: line([4.08, -.10], [4.14, .09], [4.30, -.05], [5.04, .05]), hand: 1, f: 12, blur: 1 },
    // over the shards, and there he stands, as straight as he can
    { t: 1.36, at: path([5.04, -4.4, 1.1, 11.4], [5.36, -3.4, .85, 11.8], [5.74, 1.0, 2.2, 12.6], [6.40, 1.6, 2.8, 12.4]), look: path([5.04, 0, 2.6, 2.4], [5.36, 0, 3.4, 2.6], [5.74, 0, 4.3, 2.8], [6.40, 0, 4.4, 2.8]), mm: t => 22 + jolt(t, 5.34, 4, 7) + jolt(t, 5.73, 4, 6), roll: line([5.04, .13], [5.36, -.05], [5.74, .03], [6.40, 0]), hand: .9, f: 11, blur: .9 },
  ],
  start(c) { c.f.show = { n: 'glass', k: BODY(0, []) }; c.f.z0 = c.f.z ?? 0; c.f.w = 0; },
  come(c, t) {
    const F = c.flag, s = t - 1.80; F.low = c.home.y; F.crack = c.crack || 0; F.pose(0, 0, 0, s < 0 ? -1.75 * (1 - ((t - 1.52) / .28) ** 2) : -.10 * exp(-s * 9) * abs(sin(s * 26)), 0, 0, [0, H]);
    c.once(1.53, () => c.K.snd('squeak', c.f.pos, .8)); c.once(1.60, () => c.K.snd('whoosh', c.f.pos, .8)); c.once(1.80, () => { c.K.snd('ding', c.f.pos, 1.2); c.K.snd('fit', c.f.pos, .8); c.K.shake(.6); c.K.R.white = .14; c.K.audio?.sting?.('found'); });
  },
  step(c, t, dt) {
    const { K, f, flag: F } = c, { fx } = K, S = f.show, k = BODY(t, []), go = COME(t), ring = sm(2.72, 2.84, t) * (1 - sm(3.40, 3.52, t));
    // the alarm goes off in him: everything on him shakes
    if (ring) { const s = sin(t * 118) * ring; k[0] += s * .10; k[3] += s * .10; k[1] += abs(s) * .12; k[4] += abs(s) * .12; k[8] += s * .035; k[9] -= abs(s) * .06; k[10] = .7 + .3 * sin(t * 60); } S.k = k; S.ring = ring;
    f.pos.copy(c.home).addScaledVector(c.fwd, go); f.z = f.z0 + c.fwd.z * go; c.go = go;
    const dust = (x, z, n) => { for (let i = 0; i < n; i++) { const e = rnd(0, 6.28); fx.puff(c.loc(x + cos(e) * rnd(0, 1.5), .15, z + sin(e) * rnd(0, 1.2)), 1, '#e8c890', rnd(.4, 1), rnd(2, 5), rnd(.6, 1.1), .8); } };
    c.once(.24, () => K.snd('strain', f.pos, .8)); c.once(.52, () => K.snd('whoosh', f.pos, .7)); c.once(.90, () => { K.snd('slam', f.pos); K.snd('metal', f.pos, .6); K.snd('boom', f.pos, .8); K.shake(1); K.R.white = .16; dust(-2.1, 4.4, 14); dust(2.1, 4.4, 14); for (const s of [-1, 1]) fx.sparks(c.loc(s * 2.1, .3, 4.6), 14, '#ffd27a', 6); });
    if (!F.on) return;
    c.once(2.74, () => K.snd('bell', f.pos)); c.once(2.80, () => K.shake(.5)); if (ring && random() < dt * 40) K.shake(.12);
    // the cracks come in jumps
    [[2.92, 1.1], [3.12, 2.4], [3.30, 4.2], [3.42, 7.4]].forEach(([s, r], i) => { c.once(s, () => { K.snd('ice', c.loc(0, 2.6, 5.2), .7 + i * .15); K.snd('tink', c.loc(0, 2.6, 5.2)); K.shake(.25 + i * .1); fx.scrap(c.loc(0, 2.6, 5.35), 3 + i * 2, TINK, false, 3); }); if (t >= s) c.crack = mix(i ? [1.1, 2.4, 4.2][i - 1] : .2, r, min(1, (t - s) / .05)); });
    c.once(3.56, () => K.snd('strain', f.pos, 1.2)); c.once(4.00, () => K.snd('whoosh', f.pos, .7));
    // the front of his fist has come to the pane, and not a moment sooner
    if (!c.broke && t > 4 && k[2] + 1.0 > this.z - .1) {
      c.broke = t; const p = c.loc(0, 2.4, 4.4); F.crack = c.crack = 99; for (const l of F.L) { const x = l.c.x, y = l.c.y, r = hypot(x, y), s = 1 / (1 + r * .30); F.loosen(l, a.set(0, 0, 0).addScaledVector(c.fwd, (15 * s + rnd(0, 3)) * (r > 2.6 ? .35 : 1)).addScaledVector(F.ax, x * s * rnd(1.6, 3.2)).add(new V3(0, y * s * 2.4 + rnd(.4, 3.4) * s, 0)).clone(), new V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(9 * s / max(.35, hypot(l.e[0], l.e[1])))); }
      K.snd('glass', p, 1.2); K.snd('slam', p, .8); K.snd('boom', p, .8); K.shake(1); K.R.white = .32; for (let i = -3; i <= 3; i++) fx.scrap(c.loc(i * 1.2, rnd(1.6, 3.8), 5.4), 16, TINK, false, 11); fx.sparks(c.loc(0, 2.4, 5.6), 20, '#fff2c8', 9);
    }
    c.once(4.34, () => K.snd('glass', f.pos, .8)); c.once(4.56, () => K.snd('glass', f.pos, 1.1)); for (const s of [5.0, 5.34]) c.once(s, () => { K.snd('slam', f.pos, .5); K.snd('ice', f.pos, .6); K.shake(.7); fx.scrap(c.loc(s < 5.2 ? -1 : 1, .3, go + 1), 10, TINK, false, 4); });
    c.once(5.72, () => { K.snd('ding', f.pos); K.snd('clang', f.pos, .6); K.shake(.4); K.R.white = .08; });
  },
  // what is loose bounces off him
  cloth(c) {
    if (!c.broke) return; const { flag: F } = c, o = c.f.show.k, z = c.go || 0, v = a.copy(c.fwd).multiplyScalar(c.t < 4.24 ? 8 : 2).clone(); F.push([{ p: c.loc(o[0], o[1] - .7, o[2] + z), r: 1.05, v }, { p: c.loc(o[3], o[4] - .7, o[5] + z), r: 1.0 }, { p: c.loc(0, 2.4, z), r: 1.6 }, { p: c.loc(0, 4.2, z), r: 1.6 }, { p: c.loc(-.95, .5, z + .3), r: .8 }, { p: c.loc(.95, .5, z + .3), r: .8 }]);
  },
};
