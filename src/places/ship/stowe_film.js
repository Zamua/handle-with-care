// How the last one is introduced (a way for introduce() in src/intro.js), and the scene before it. What stands in front of him is a piece of a wall out of somebody's house, bricks with wallpaper on them and his name on that. One of his towers goes through it.
import * as THREE from 'three'; import { introduce } from '../../intro.js'; import { duo } from '../../film.js'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js'; import { hex, noise1 as hash } from '../../gfx/flag.js'; import { Sign } from '../../gfx/sign.js'; import { curve } from '../../gfx/pose.js'; import { LINES } from '../ship_story.js'; import { blank } from './stowe_look.js';
const V3 = THREE.Vector3, { sin, cos, abs, PI, max, min, hypot, exp, random, round, floor } = Math, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, rnd = (a, b) => a + random() * (b - a), a = new V3();
const path = (...rows) => { const F = curve(rows); return (k, t) => F(t, []).slice(0, 3); }, line = (...rows) => { const F = curve(rows); return t => F(t, [])[0]; }, jolt = (t, s, k, back = 9) => t < s ? 0 : k * exp(-(t - s) * back);
const ramp = (...R) => t => { let i = 0; while (i < R.length - 2 && R[i + 1][0] <= t) i++; const [a, x] = R[i], [b, y] = R[i + 1]; return mix(x, y, min(1, max(0, (t - a) / (b - a)))); };
const W = 7.4, H = 2.75, Z = 11.2, HIT = [.52, .44], ROW = 11;
const VS = 'in float k; in vec3 q; out vec2 u; out vec3 n,p,r; out float side; void main(){u=uv;n=normal;p=position;r=q;side=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
// side: 0 the front with the paper, 1 the back, 2 where it is broken. r: the place on the wall in meters
const FS = COMMON + `uniform sampler2D uT; uniform vec3 uKey; uniform float uK; in vec2 u; in vec3 n,p,r; in float side; out vec4 o;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
vec3 brick(vec2 q){vec2 s=vec2(.42,.1667);q.y+=20.*s.y;float w=floor(q.y/s.y);q.x+=mod(w,2.)*.5*s.x;vec2 i=vec2(floor(q.x/s.x),w),f=vec2(fract(q.x/s.x)*s.x,fract(q.y/s.y)*s.y);float e=min(min(f.x,s.x-f.x),min(f.y,s.y-f.y)),j=smoothstep(.006,.016,e);vec3 c=mix(vec3(.42,.13,.075),vec3(.60,.25,.14),h1(i))*(.8+.35*ns(q*26.));return mix(vec3(.50,.46,.40)*(.85+.3*ns(q*40.)),c,j);}
void main(){vec3 N=normalize(n),V=normalize(uCam-p);if(dot(N,V)<0.)N=-N;vec3 c;
 if(side<.5){vec4 t=texture(uT,u);t.rgb*=t.rgb;c=mix(brick(r.xy),t.rgb*(.94+.09*ns(r.xy*34.)),t.a);}
 else if(side<1.5)c=brick(r.xy*vec2(-1.,1.));
 else{float f=smoothstep(.17,.19,r.z);c=mix(mix(vec3(.46,.15,.08),vec3(.66,.31,.18),ns(r.xy*9.+r.z*7.))*(.7+.5*ns(r.xy*31.+r.z*20.)),vec3(.80,.76,.68),f);}
 float d=max(dot(N,uKey),0.);o=vec4(c*(.34+.92*d)*vec3(1.05,.98,.88)*uK,0.);}`;
export class Wall extends Sign {
  constructor(R) { super(R, 'wood', { hit: HIT }); this.mat.dispose(); this.T = .44; this.mat = mat(VS, FS, { side: THREE.DoubleSide, uniforms: { uT: { value: null }, uKey: { value: new V3(0, 1, 0) }, uK: { value: 1 } } }); }
  // bricks as large as three by three and a bit, laid in bond, so that the ends are toothed where it was torn off
  shapes(w, h) { const O = [], rh = 2 * h / ROW, L = 1.22; for (let j = 0; j < ROW; j++) { const y0 = -h + j * rh, y1 = y0 + rh, off = (j & 1) * L / 2, n = Math.ceil(2 * w / L) + 1; for (let i = 0; i < n; i++) { let x0 = -w - L / 2 + off + i * L, x1 = x0 + L; if (x1 > w + .02 || x0 < -w - .02) continue; if (j === ROW - 1 && hash(i, 3) < .42 || j === ROW - 2 && hash(i, 5) < .10) continue; O.push({ P: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] }); } } return O; }
  // striped paper with a sprig on every other stripe, a painted dado below, and his name as large as it will go
  write(name, col, wide, x = .5, room = .8) {
    const c = this.cv, h = 700, w = round(h * wide), k = min(1, 2560 / w), g = (c.width = round(w * k), c.height = h, c.getContext('2d')); g.clearRect(0, 0, c.width, h); g.save(); g.scale(k, 1); const S = w / 26;
    for (let i = 0; i < 26; i++) { g.fillStyle = i & 1 ? '#e9d8ae' : '#dcc592'; g.fillRect(i * S, 0, S + 1, h); if (i & 1) for (let j = 0; j < 9; j++) { const X = (i + .5) * S, Y = (j + (i % 4 === 1 ? .5 : 0)) * 84; g.strokeStyle = '#6f8f66'; g.lineWidth = 4; g.beginPath(); g.moveTo(X, Y + 22); g.quadraticCurveTo(X - 9, Y + 6, X, Y - 12); g.stroke(); for (const [dx, dy, q] of [[0, -16, '#b8483c'], [-12, 2, '#6f8f66'], [11, 8, '#6f8f66']]) { g.fillStyle = q; g.beginPath(); g.ellipse(X + dx, Y + dy, 8, 6, dx * .08, 0, 7); g.fill(); } } }
    // a rail and boards at the foot of it
    g.fillStyle = '#5d8079'; g.fillRect(0, h * .83, w, h * .17); g.fillStyle = '#f0e6cd'; g.fillRect(0, h * .815, w, 16); g.fillStyle = 'rgba(20,30,28,.35)'; g.fillRect(0, h * .815 + 16, w, 6); for (let i = 0; i < 34; i++) { g.fillStyle = 'rgba(16,30,28,.30)'; g.fillRect(i * w / 34, h * .85, 4, h * .15); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '300px L'; const f = min(330, 300 * w * room / g.measureText(name).width), y = h * .43; g.font = f + 'px L'; g.lineWidth = f * .22; g.strokeStyle = 'rgba(40,18,10,.45)'; g.strokeText(name, w * x + 9, y + 13); g.strokeStyle = '#2a1410'; g.strokeText(name, w * x, y); const q = g.createLinearGradient(0, y - f * .4, 0, y + f * .4); q.addColorStop(0, hex(col, 1.35, .25)); q.addColorStop(.55, hex(col, 1.05)); q.addColorStop(1, hex(col, .72)); g.lineWidth = f * .10; g.strokeStyle = '#fff1cf'; g.strokeText(name, w * x, y); g.fillStyle = q; g.fillText(name, w * x, y);
    // a light patch where a picture has hung; torn off at the edges, and here and there a strip has come away
    g.strokeStyle = 'rgba(255,250,230,.0)'; g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const tear = (X, Y, rx, ry, i) => { g.beginPath(); for (let j = 0; j <= 18; j++) { const t = j / 18 * 2 * PI, r = .72 + .5 * hash(i, j % 18); g.lineTo(X + cos(t) * rx * r, Y + sin(t) * ry * r); } g.fill(); };
    for (let i = 0; i < 16; i++) { tear(i / 15 * w, -4, 60 + 50 * hash(i, 71), 14 + 46 * hash(i, 72) ** 2, i); } for (const s of [0, 1]) for (let j = 0; j < 9; j++) tear(s * w, j * h / 8, 26 + 60 * hash(j, 80 + s), 60, j + 40 * s); for (const [X, Y, r, t] of [[.09, .20, 46, 70], [.93, .30, 60, 60], [.30, .74, 70, 24], [.80, .76, 50, 22]]) tear(X * w, Y * h, r, t, round(X * 100));
    g.restore(); this.tex?.dispose(); this.tex = new THREE.CanvasTexture(c); this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.anisotropy = 8; this.mat.uniforms.uT.value = this.tex; this.R.r.initTexture(this.tex);
  }
  hang(o) { super.hang({ tilt: 0, ...o }); this.mat.uniforms.uKey.value.copy(this.n0).multiplyScalar(.75).add(new V3(.25, .75, 0)).normalize(); }
  thud(l, hit) { if (hit > 4 && random() < .16) this.onthud?.(l); }
}
// him: how high, how far he leans forward, tips to a side, turns. Then his left front foot: where its tip is (x to his left, y up, z ahead), 0 in the last place: it stands where it likes
const BODY = curve([[0, 0, 0, 0, 0], [.20, -.7, .06, 0, 0], [.60, 1.5, -.26, 0, 0], [.84, 1.6, -.28, 0, 0], [.93, -1.7, .30, 0, 0], [1.25, -1.3, .22, 0, 0], [1.75, 0, 0, 0, 0], [2.60, 0, -.02, 0, 0], [2.85, .5, .20, .03, .05], [3.35, .6, .26, .05, .09], [3.62, .3, -.12, .10, -.16], [3.98, .4, -.20, .13, -.22], [4.12, .0, .16, -.08, .20], [4.30, .0, .20, -.10, .24], [4.80, .1, .16, -.08, .20], [5.20, -.3, .06, .04, .05], [5.34, -1.3, .18, .06, 0], [5.80, -.5, .10, 0, 0], [6.4, -.2, .06, 0, 0]]);
const FOOT = curve([[3.36, 4.9, 0, 6.9], [3.60, 5.6, 4.6, 4.4], [3.80, 6.0, 6.0, 3.0], [3.98, 6.0, 6.2, 2.6], [4.06, 4.2, 4.9, 6.6], [4.115, 1.6, 3.3, 11.2], [4.18, .6, 3.0, 14.6], [4.34, .3, 3.2, 15.4], [4.80, .4, 3.4, 15.2], [5.10, 2.6, 3.6, 12.2], [5.32, 4.6, 0, 8.4], [6.5, 4.6, 0, 8.4]]);
const RED = ['#b0573a', '#8d3a26', '#c9c0b0', '#e6d3a8', '#5d8079'];
export const brick = {
  at: 1.50, size: [W, H], room: .84, z: Z, y: H, sheet: R => new Wall(R),
  pace: ramp([0, 1.1], [.52, 1.6], [.62, .34], [.82, .30], [.86, 1.9], [.93, 1.8], [.95, .26], [1.10, .4], [1.22, 1.5], [1.70, 1.8], [1.80, 1.6], [1.82, .24], [1.95, .22], [2.30, .26], [2.42, 1.3], [2.74, 1.5], [2.84, .5], [3.30, .55], [3.42, 1.5], [3.72, 1.5], [3.80, .34], [3.97, .26], [4.01, 1.9], [4.09, 1.6], [4.112, .06], [4.17, .09], [4.24, .26], [4.46, .30], [4.56, 1.3], [5.05, 1.5], [5.32, 1.3], [5.36, .4], [5.6, .7], [6.3, 1]),
  shots: [
    // low, round him while he rears up over us, and in front of his feet when they come down
    { t: 1.28, at: path([0, 10.4, 1.0, 14.6], [.52, 7.0, .7, 17.0], [.84, 3.0, .7, 18.4], [.95, 1.8, .8, 18.8], [1.28, .4, 1.3, 19.6]), look: path([0, 0, 6.0, .6], [.52, 0, 8.4, .4], [.84, 0, 9.2, .2], [.96, 0, 5.4, 2.0], [1.28, 0, 6.2, 2]), mm: t => 20 + jolt(t, .93, 6, 7), roll: line([0, .15], [.52, -.06], [.84, -.10], [.95, .07], [1.28, 0]), hand: .8, f: 12, blur: 1, focus: [0, 7, 3] },
    // to the front in one whip, and down comes the wall
    { t: 1.34, at: path([1.28, -14.5, 2.0, 10.6], [1.50, -9.6, 2.4, 18.6], [1.78, -1.4, 2.4, 21.6], [1.90, .3, 2.6, 19.8], [2.30, .7, 2.8, 19.0], [2.62, .5, 2.9, 18.8]), look: path([1.28, 0, 6.4, 2], [1.52, 0, 6.6, 6], [1.80, 0, 3.9, 9], [2.62, 0, 3.8, 9]), mm: t => 22 + jolt(t, 1.81, 4, 9), roll: line([1.28, -.20], [1.60, .07], [1.81, -.05], [1.94, .02], [2.62, 0]), hand: .5, f: 19, blur: 1 },
    // his face over the edge of it
    { t: .78, at: path([2.62, 3.4, 5.2, 17.6], [2.88, 2.2, 5.8, 15.8], [3.40, 1.2, 5.9, 15.0]), look: path([2.62, .2, 6.6, 5], [2.88, .1, 7.4, 4.6], [3.40, 0, 7.5, 4.6]), mm: line([2.62, 26], [2.88, 36], [3.40, 40]), roll: line([2.62, 0], [2.88, -.07], [3.40, -.03]), hand: .8, f: 10, blur: .8, focus: [0, 7.4, 4.8] },
    // beside him: a whole tower is drawn back
    { t: .66, at: path([3.40, 13.6, 4.6, -3.0], [3.70, 13.2, 4.4, -3.8], [3.96, 12.8, 4.2, -3.4], [4.06, 12.2, 3.8, -.6]), look: path([3.40, 4.4, 4.6, 5], [3.70, 5.0, 5.6, 3.4], [3.96, 5.0, 5.6, 3.6], [4.06, 2.4, 4.0, 8.6]), mm: 19, roll: line([3.40, -.10], [3.96, -.14], [4.06, .06]), hand: .7, f: 12, blur: 1, focus: [5.6, 5, 3.4] },
    // through it, at us
    { t: 1.00, at: path([4.06, 3.6, 2.4, 19.0], [4.12, 3.4, 2.4, 19.2], [4.24, 2.6, 2.4, 20.2], [4.52, .6, 2.1, 21.6], [5.06, -3.4, 1.4, 21.8]), look: path([4.06, .4, 3.4, 9], [4.24, .2, 3.9, 9.5], [4.52, 0, 4.4, 8], [5.06, 0, 5.4, 5]), mm: t => 22 + jolt(t, 4.112, 6, 10), roll: line([4.06, -.10], [4.13, .09], [4.30, -.05], [5.06, .05]), hand: 1, f: 14, blur: 1 },
    // over the bricks, and there he stands
    { t: 1.30, at: path([5.06, -6.8, .6, 18.8], [5.36, -5.6, .55, 19.2], [5.80, -2.4, .8, 20.0], [6.36, -.8, 1.2, 20.4]), look: path([5.06, 0, 4.4, 3], [5.36, 0, 5.4, 3], [5.80, 0, 6.8, 3], [6.36, 0, 7.0, 3]), mm: t => 19 + jolt(t, 5.33, 4, 7), roll: line([5.06, .13], [5.36, -.05], [5.80, .03], [6.36, 0]), hand: .9, f: 14, blur: .9, focus: [0, 7, 4] },
  ],
  start(c) { c.f.show = { n: 'brick', fly: 1, pose: { ...blank(), mood: 'cross' } }; },
  come(c, t) {
    const F = c.flag, s = t - 1.80, d = c.K; F.low = c.home.y; F.pose(0, s < 0 ? 15 * (1 - ((t - 1.50) / .30) ** 2) : .16 * exp(-s * 7) * abs(sin(s * 17)), 0, s < 0 ? -.10 : -.10 * exp(-s * 6) * cos(s * 11), 0, s < 0 ? .05 : .05 * exp(-s * 8), [0, -H]);
    c.once(1.52, () => d.snd('whoosh', c.f.pos, .8)); c.once(1.80, () => { d.snd('slam', c.f.pos, 1.2); d.snd('boom', c.f.pos, .7); d.shake(1); d.R.white = .14; d.audio?.sting?.('found'); for (let i = -6; i <= 6; i++) { d.fx.puff(c.loc(i * 1.2, .2, Z + .8), 2, '#d8cdb8', rnd(.6, 1.2), rnd(2, 5), rnd(.7, 1.3), .7); d.fx.scrap(c.loc(i * 1.2, .5, Z + .4), 2, RED, false, 3); } F.onthud = l => d.snd('crate', l.p, .35); });
  },
  step(c, t, dt) {
    const { K, f, flag: F } = c, { fx } = K, S = f.show, B = BODY(t, []), p = S.pose; p.y = B[0]; p.pitch = B[1]; p.roll = B[2]; p.yaw = B[3]; p.mood = t < 1.2 ? 'cross' : t < 4 ? 'sour' : 'cross'; S.foot = t > 3.36 ? c.loc(...FOOT(t, []).slice(0, 3)) : null;
    const dust = (x, z, n) => { for (let i = 0; i < n; i++) { const e = rnd(0, 6.28); fx.puff(c.loc(x + cos(e) * rnd(0, 1.8), .15, z + sin(e) * rnd(0, 1.6)), 1, '#d8cdb8', rnd(.6, 1.4), rnd(2, 6), rnd(.7, 1.3), .8); } };
    c.once(.10, () => K.snd('strain', f.pos, .9)); c.once(.50, () => K.snd('whoosh', f.pos, .7)); c.once(.93, () => { K.snd('slam', f.pos, 1.2); K.snd('boom', f.pos, .9); K.shake(1); K.R.white = .16; dust(-5, 7, 14); dust(5, 7, 14); fx.skirt(c.loc(0, .1, 5), 7, '#cfc4b0', .8, 28); });
    c.once(2.70, () => K.snd('squeak', f.pos, .6)); c.once(3.44, () => K.snd('strain', f.pos, 1.2)); c.once(4.00, () => K.snd('whoosh', f.pos, 1)); if (!F.on) return;
    // the tip of the tower has come to the wall, and not a moment sooner
    const tip = t > 3.9 ? FOOT(t, [])[2] : 0;
    if (!c.broke && tip > Z - .3) {
      c.broke = t; const P = c.loc(1.5, 3.3, Z), hx = 1.5, hy = 3.3 - H; for (const l of F.L) { const x = l.c.x - hx, y = l.c.y - hy, r = hypot(x, y), s = 1 / (1 + r * .30), near = r < 3.2 ? 1 : .42; F.loosen(l, new V3(0, 0, 0).addScaledVector(c.fwd, (17 * s + rnd(0, 3)) * near).addScaledVector(F.ax, x * s * rnd(1.4, 3)).add(new V3(0, y * s * 2.6 + rnd(.6, 4.5) * s, 0)), new V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(11 * s)); }
      K.snd('slam', P, 1.2); K.snd('boom', P, 1); K.snd('crate', P, 1); K.shake(1); K.R.white = .30; for (let i = -4; i <= 4; i++) { fx.scrap(c.loc(1.5 + i * .9, rnd(1.6, 4.4), Z + .4), 14, RED, false, 11); fx.puff(c.loc(1.5 + i * .8, rnd(1, 4.6), Z), 3, '#d8c4ae', 1.1, 5, .9, .6); }
    }
    c.once(4.40, () => K.snd('crate', f.pos, .9)); c.once(4.60, () => K.snd('slam', f.pos, .6)); c.once(4.80, () => K.snd('crate', f.pos, .7)); c.once(5.33, () => { K.snd('slam', f.pos, 1.1); K.shake(1); dust(4.6, 8.4, 16); });
  },
  // what is loose bounces off his towers
  cloth(c) { if (!c.broke) return; const q = FOOT(c.t, []), v = a.copy(c.fwd).multiplyScalar(c.t < 4.24 ? 9 : 2).clone(); c.flag.push([{ p: c.loc(q[0], q[1] + .8, q[2] - .8), r: 1.1, v }, { p: c.loc(q[0] * .8 + .6, q[1] + 1.6, q[2] - 2.6), r: 1.0, v }, { p: c.loc(-4.9, 1.0, 6.9), r: .9 }]); },
};
// ---- the scene. He stands in the middle of his room; Hob has come in by the door in the north
export default K => {
  const { act, snd, v, ui } = K, G = () => K.G, h = () => G().hero, hob = K.hob, F0 = 28, put = (x, z, yaw) => { h().put(x, F0 + .05, z, yaw); h().vel.set(0, 0, 0); h().st = 'ground'; h().lock = true; h().landT = 9; }, me = () => act.boss, WARM = '#ffd9a0';
  const lamp = (w = .6, r = 1.8, y = .5, k = 1) => ({ at: () => { const q = h(); return [q.pos.x + sin(q.yaw + w) * r, q.pos.y + 1.1 + y, q.pos.z + cos(q.yaw + w) * r]; }, col: WARM, r: 4, k }), before = (w, r, y = 0) => () => { const q = h(), p = K.who('hob', v()); return [p.x + sin(q.yaw + w) * r, p.y + y, p.z + cos(q.yaw + w) * r]; };
  const him = (x, y, z) => () => { const f = me(), s = sin(f.yaw), c = cos(f.yaw); return [f.pos.x + x * c + z * s, F0 + y, f.pos.z - x * s + z * c]; }, by = (x, y, z, k = 1.2) => ({ at: him(x, y, z), col: WARM, r: 5, k }), pose = o => { me().show = { n: 'scene', fly: 0, pose: { ...blank(), bare: 1, shell: 1, size: 1, ...o } }; }, fly = (from, to, sec, wait = 0) => t => { me().show.fly = from + (to - from) * min(1, max(0, (t - wait) / sec)); };
  const boss = introduce(K, {
    lines: LINES.boss, light: [lamp(-.6, 1.9, .5, .9)],
    start() { K.own.go.greatstowe(); me().yaw = PI; pose({ mood: 'cross' }); put(0, -7.6, 0); hob.watch(v(0, F0 + 1.3, 0)); },
    shots: [
      // the whole hall: one chair, one cup, and him in front of them
      { t: 3.2, light: [{ at: [1.5, F0 + 4, 21], col: WARM, r: 7, k: 1.4 }], cam: { at: [1.6, F0 + .75, 26 - 4.2], look: [-.3, F0 + .7, 24.2], to: { at: [2.6, F0 + 2.2, 17], look: [0, F0 + 1.4, -2] }, ease: 'io', wait: 1.1, mm: 28, hand: .12, f: 10 } },
      { say: 0, pre: .4, post: .4, light: [by(1.2, 2.3, 2.4)], go() { pose({ mood: 'cross' }); }, cam: { at: him(-.75, 1.45, 3.3), look: him(0, 1.45, 0), to: { at: him(-.6, 1.45, 2.9) }, ease: 'lin', mm: 35, hand: .25, f: 4 }, do: [[.2, () => K.shake(.2)]] },
      { say: 1, pre: .5, post: .5, ...duo(h, .5, 1.85, { col: WARM }), do: [[.7, () => hob.gesture('open')]] },
      { say: 2, pre: .3, post: .4, light: [by(1.2, 2.3, 2.4)], go() { pose({ mood: 'sour' }); }, each() { /* Dennis is already up on the shoulder when the picture cuts to him */ hob.peek(1); hob.pside = hob.load ? -hob.load : -1; hob.pk = 1; }, cam: { at: him(.8, 1.45, 3.1), look: him(0, 1.62, 0), to: { at: him(.65, 1.45, 2.8) }, ease: 'lin', mm: 29, hand: .25, f: 4 } },
      { say: 3, pre: .3, post: .4, mood: 'wide', cam: { at: before(-.40, 1.6, 0), look: ['dennis', 0, 0, 0], to: { at: before(-.36, 1.4, 0) }, ease: 'lin', mm: 48, hand: .25, f: 3, focus: 'dennis' } },
      { say: 4, pre: .3, post: .3, light: [by(-1.2, 2.3, 2.2)], go() { pose({ mood: 'wide', look: 1.1 }); }, cam: { at: him(-.9, 1.5, 2.9), look: him(0, 1.62, 0), mm: 29, hand: .3, f: 4 } },
      { say: 5, pre: .2, post: .5, light: [by(1.6, 2.6, 1.6)], go() { pose({ mood: 'cross', look: .9 }); }, cam: { at: him(1.35, 2.15, 2.0), look: him(0, 2.0, -.1), to: { at: him(1.2, 2.1, 1.8) }, ease: 'lin', mm: 36, hand: .2, f: 3.4, focus: 'derek' } },
      // all of it
      { say: 6, pre: .3, post: 1.5, light: [by(1.0, 2.6, 2.6, 1.4)], go() { pose({ mood: 'cross' }); snd('beam', me().pos); }, each: fly(.0, .17, 2.0, 1.1), cam: { at: him(-.9, .8, 4.0), look: him(0, 1.5, 0), to: { at: him(-2.6, .7, 8.5), look: him(0, 3.4, 0) }, ease: 'io', wait: .8, mm: 30, hand: .5, f: 6 }, do: [[1.2, () => { snd('glass', v(0, F0 + 9, 20)); K.shake(.5); }], [1.7, () => { snd('glass', v(16, F0 + 8, 6)); K.shake(.6); }]] },
      { t: 4.6, light: [{ at: [6, F0 + 9, -14], col: WARM, r: 16, k: 1.6 }], go() { const q = me(); q.show = { n: 'scene', fly: .17, man: 0, pose: { ...blank(), mood: 'cross', y: -1.4 } }; put(3.4, -17.4, .1); hob.watch(v(0, F0 + 8, 0)); snd('steam', q.pos, .8); }, each(t, dt) { fly(.17, 1, 3.3)(t); const q = me().show; q.pose.y = -1.4 + 1.4 * min(1, t / 3.6); if (t > 3.3) q.man = 1; if (random() < dt * 5 && t < 3.2) { const w = rnd(0, 6.28); snd(random() < .4 ? 'glass' : 'crate', v(sin(w) * 9, F0 + 7, cos(w) * 9), .7); K.fx.scrap(v(sin(w) * 22, F0 + 9, cos(w) * 22), 8, ['#d8f0ff', '#ffffff', '#bfe0ee'], false, 8); } }, cam: { at: [5.6, F0 + 1.0, -21.6], look: [0, F0 + 4.2, 0], to: { at: [4.2, F0 + .8, -20.8], look: [0, F0 + 7.2, 0] }, ease: 'io', mm: 18, hand: .8, f: 14 } },
      { t: 2.2, card: ['Gordon Stowe', 'Everything on at once'], light: [], go() { const f = me(); f.show = null; f.to('roar'); f.phase = 0; snd('roar', f.pos, .8); snd('slam', f.pos); K.shake(1); put(0, -17, 0); hob.watch(null); }, cam: { at: [1.8, F0 + 1.1, -21.4], look: [0, F0 + 7.0, 0], wait: 1.5, mm: 20, to: {}, hand: .8, f: 14, play: 1 } },
    ],
    end() { const f = me(); if (f) f.show = null; hob.watch(null); },
  }, { name: 'Gordon Stowe', col: '#c8402e', foe: me, act: brick, light: [{ at: [0, F0 + 8, -13], col: WARM, r: 18, k: 1.7 }] });
  return { ship_boss: boss };
};
