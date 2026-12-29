// What belongs to nobody's part: coats and furniture that travel under the roof, the leaves of the doors, the panes of the glass hall, the sea and the harbor far below, and when the scenes of the way begin.
// What stands there: bake/ship_parts/coats.py, base.py, belly.py. The scenes: film.js
import * as THREE from 'three'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js'; import films from './film.js'; import { Mover } from '../../sim/phys.js'; import { Cast } from './cast.js'; import { bodies } from '../works_foes.js'; import { moved } from './loose.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, { sin, cos, min, max, PI, hypot, floor, abs } = Math, UP = new V3(0, 1, 0), M = new M4(), N = new M4(), P1 = new M4(), P2 = new M4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), a = new V3(), b = new V3(), one = new V3(1, 1, 1), rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const PALE = ['#d86a4a', '#5a8f8a', '#e0b04a', '#7a86b8', '#a05a78', '#8a9a5a', '#c9b89a', '#4f6a86', '#b84a3a', '#e8dcc4', '#6a4f3e', '#3f5a4a'].map(rgb), hash = n => { const x = sin(n * 127.1) * 43758.5453; return x - floor(x); };
// ---- the two rails under the roof (RAILS in bake/ship_parts/base.py): how many things, how fast round
const RAILS = [{ r: 44, y: 79, n: 13, v: 2.1 }, { r: 88, y: 93, n: 24, v: -2.8 }];
// ---- the rail over the coats: once round the hall
const LINE = { x0: 19.4, x1: 54.4, z0: 62.6, z1: 76.4, y: 16.6, n: 58, v: 1.15 }, W = LINE.x1 - LINE.x0, D = LINE.z1 - LINE.z0, ALL = 2 * (W + D);
const along = s => { s = (s % ALL + ALL) % ALL; const { x0, x1, z0, z1 } = LINE; return s < W ? [x0 + s, z0, 0] : s < W + D ? [x1, z0 + s - W, PI / 2] : s < 2 * W + D ? [x1 - (s - W - D), z1, 0] : [x0, z1 - (s - 2 * W - D), PI / 2]; };
const HALL = { r: 26.98, y: 28, h: 27 };
const GLASS_V = COMMON + `out vec3 vW, vN; void main(){vW=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, GLASS_F = COMMON + `in vec3 vW, vN; out vec4 o; void main(){vec3 e=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(normalize(vN),e)),3.),s=smoothstep(.55,.62,fract(vW.y*.11+atan(vW.x,vW.z)*2.6))*smoothstep(.80,.73,fract(vW.y*.11+atan(vW.x,vW.z)*2.6));vec3 c=mix(vec3(1.,.66,.32),vec3(.75,.86,1.),.35+.5*f)*(.35+.9*f+.35*s);o=vec4(air(c,vW),.045+.30*f+.05*s);}`;
// far below: the sea in the moonlight, and the harbor with the few lamps that are still on
const SEA_F = COMMON + `in vec3 vW; out vec4 o; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vW.xz;float w=n(p*.06+uTime*.12)*n(p*.11-uTime*.09);vec3 c=mix(vec3(.004,.012,.028),vec3(.03,.07,.12),w*w*2.);float l=length((p-vec2(-30.,60.))/vec2(1.25,1.))+n(p*.035)*46.-n(p*.12)*9.,land=smoothstep(92.,89.,l);c=mix(c,mix(vec3(.012,.017,.022),vec3(.035,.04,.045),n(p*.3)),land);c+=vec3(.05,.08,.10)*smoothstep(4.,0.,abs(l-92.));
vec2 g=p/7.,i=floor(g),f=fract(g)-.5-(vec2(h(i),h(i+7.))-.5)*.6;float on=step(.70,h(i+3.))*land*smoothstep(90.,84.,l),d=length(f);float far=length(fwidth(g));c+=vec3(1.,.60,.24)*on*(.7+.3*sin(uTime*2.+h(i)*40.))*(exp(-d*d*mix(160.,14.,min(1.,far)))*mix(2.6,.6,min(1.,far))+exp(-d*d*9.)*.10);float hz=1.-exp(-length(vW-cameraPosition)*.0011);o=vec4(mix(c*1.6,uHor*.8,hz*hz),1.);}`;
// the way into the glass hall, in the north, where a pane is missing (bake/ship.py): a brass frame with bulbs and a red carpet, or nobody finds it. Built round x 0, y 28, z -27
const solidF = (col, lamp) => COMMON + `in vec3 vW, vN; out vec4 o; void main(){vec3 n=normalize(vN);vec3 c=${lamp ? `vec3(${col})*(1.+.12*sin(uTime*2.+vW.y*3.+vW.x*2.))` : `vec3(${col})*(.34+.5*max(n.y,0.)+.30*max(dot(n,normalize(vec3(.3,.2,-1.))),0.)+.12*abs(n.x))`};o=vec4(air(c,vW),1.);}`;
// the carpet goes over the dark edge of the floor in three low steps, which carry him (z, depth, height)
const STEP = [[-27.72, .5, .20], [-27.05, .84, .40], [-26.38, .5, .20]];
function entrance() {
  const g = new THREE.Group(), M_ = Object.fromEntries([['brass', '.80,.47,.17'], ['dark', '.16,.08,.04'], ['red', '.50,.045,.04'], ['gold', '.86,.56,.20'], ['lamp', '3.4,2.1,.95', 1]].map(([n, c, l]) => [n, mat(GLASS_V, solidF(c, l), {})]));
  const add = (m, geo, x, y, z) => { const o = new THREE.Mesh(geo.translate(x, y, z), M_[m]); g.add(o); return o; }, box = (m, x, y, z, w, h, d) => add(m, new THREE.BoxGeometry(w, h, d), x, y, z), Y = HALL.y, Z = -26.9;
  for (const s of [-1, 1]) { box('brass', s * 3.02, Y + 2.3, Z, .34, 4.6, .44); box('dark', s * 3.02, Y + .28, Z, .56, .56, .66); box('gold', s * 3.02, Y + 4.66, Z, .56, .14, .66); for (let i = 0; i < 8; i++) for (const f of [-1, 1]) add('lamp', new THREE.SphereGeometry(.075, 10, 8), s * 3.02, Y + .85 + i * .5, Z + f * .24); }
  box('brass', 0, Y + 4.9, Z, 6.6, .4, .44); box('gold', 0, Y + 5.16, Z, 6.9, .12, .62); for (let i = 0; i < 11; i++) for (const f of [-1, 1]) add('lamp', new THREE.SphereGeometry(.075, 10, 8), -2.6 + i * .52, Y + 4.9, Z + f * .24);
  // the carpet: up to the edge of the floor, and on behind it
  for (const [a_, b_] of [[-32.6, -27.97], [-26.13, -18.4]]) { box('red', 0, Y + .02, (a_ + b_) / 2, 2.6, .04, b_ - a_); for (const s of [-1, 1]) box('gold', s * 1.16, Y + .024, (a_ + b_) / 2, .10, .045, b_ - a_); }
  for (const [z, d, y] of STEP) { box('red', 0, Y + y / 2, z, 2.6, y, d); for (const s of [-1, 1]) box('gold', s * 1.16, Y + y / 2 + .004, z, .10, y, d + .008); }
  g.dispose = () => { for (const o of g.children) o.geometry.dispose(); for (const k in M_) M_[k].dispose(); }; g.traverse(o => { o.frustumCulled = false; }); return g;
}
export default {
  id: 'base', films,
  before(G) { if (G.ship && !G.ship.gate) { G.ship.gate = true; for (const [z, d, y] of STEP) { const m = new Mover('gate', 2.6, y, d, 3); m.pos.set(0, HALL.y + y, z); G.ph.movers.push(m); } } },
  after(G) { const H = G.hero; if (H.dead || H.lock) return; if (!G.said.has('derek') && G.done.has('d:out') && abs(H.pos.y - 28) < 3 && hypot(H.pos.x - 1, H.pos.z + 30) < 4.4 && H.st === 'ground') { G.said.add('derek'); G.emit('say', { id: 'derek' }); } if (G.done.has('bare') && !G.said.has('ending')) { G.said.add('ending'); G.emit('say', { id: 'ending' }); } },
  make(X) {
    bodies();     let loose = false, K = null, panes = null, sea = null, cast = null, gate = null; const { Gear, R } = X;
    const begin = G => {
      K = {}; for (const [n, k] of [['coat0', 40], ['coat1', 40], ['coat2', 40], ['runner', 70], ['haul0', 12], ['haul1', 12], ['haul2', 12], ['haul3', 12], ['haul4', 12], ['haul5', 12], ['trolley', 40], ['line1', 40], ['leaf', 16], ['wdrum', 12], ['wkey', 12]]) K[n] = new Gear(R, n, k); cast ??= new Cast(X, G);
      const P = Array.from({ length: 12 }, (_, i) => { const w = i / 11 * PI / 2 * .97; return new THREE.Vector2(HALL.r * cos(w), HALL.y + HALL.h * sin(w)); }), m = mat(GLASS_V, GLASS_F, { transparent: true, side: THREE.DoubleSide, depthWrite: false }), g = (p, ...w) => { const o = new THREE.Mesh(new THREE.LatheGeometry(p, 64, ...w), m); o.renderOrder = 6; o.frustumCulled = false; R.scene.add(o); return o; }, low = P.filter(p => p.y < 34), cut = low.at(-1); panes = [g(low, 187 * PI / 180, 346 * PI / 180), g([cut, ...P.filter(p => p.y >= 34)])];
      sea = new THREE.Mesh(new THREE.CircleGeometry(1500, 48).rotateX(-PI / 2).translate(0, -250, 0), mat(COMMON + `out vec3 vW; void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, SEA_F, {})); sea.frustumCulled = false; R.scene.add(sea); gate = entrance(); R.scene.add(gate);
    };
    const doors = G => { for (const d of Object.values(G.doors)) { if (d.mine) continue; const k = d.k * d.k * (3 - 2 * d.k), c = rgb({ coats: '#7d3f34', ballout: '#3f6a5e', out: '#4f6a86' }[d.id] || '#8a5a3a'); for (const s of [-1, 1]) { const p = d.m.pos; a.set(p.x + s * cos(d.yaw) * d.w / 2, d.y0 - d.h, p.z - s * sin(d.yaw) * d.w / 2); K.leaf.add(M.compose(a, q.setFromAxisAngle(UP, d.yaw + (s < 0 ? -k * 1.85 : PI + k * 1.85)), b.set(d.w / 4, d.h / 4.4, 1)), ...c); } } };
    return {
      go: { cast: () => cast ??= new Cast(X, X.G) }, who: { oakley: o => o.set(5.4, 11.52, 83.4), baker: o => o.set(13.6, 11.5, 91.6), derek: o => cast ? cast.at('derek', o) : o, small: o => cast ? cast.at('crab', o) : o, pot: o => cast ? cast.at('pot', o) : o, key: o => cast ? o.copy(cast.S.key.p) : o, machine: o => o.set(0, 27, 0) },
      over: {
        arrive() { X.begin(); }, coats() { const G = X.G; if (!G.doors.coats.open) G.open('coats'); X.play_('calm'); }, derek() { X.play_('calm'); },
        // two scenes, one after the other: first it is quiet, then the ship tips
        ending() { X.G.said.add('tipping'); X.play('tipping'); }, tipping() { X.ending(); },
      },
      leave() { for (const k in K) K[k].dispose(); for (const o of [...panes || [], sea]) if (o) { R.scene.remove(o); o.geometry.dispose(); o.material.dispose(); } cast?.dispose(); if (gate) { R.scene.remove(gate); gate.dispose(); } K = panes = sea = cast = gate = null; }, reset() { cast?.clear(); },
      tick(dt, G) {
        if (!G) return; if (!K) begin(G); const T = X.T, C = R.cam.position; for (const k in K) K[k].begin();
        // the coats, as long as one can see into the hall
        if (hypot(C.x - 37, C.z - 69) < 62 && C.y < 40) for (let i = 0; i < LINE.n; i++) { const [x, z, w] = along(i * ALL / LINE.n + T * LINE.v), h = hash(i), jig = sin(T * 3 + i * 1.7) * .05; K['coat' + floor(h * 3)].add(M.compose(a.set(x, LINE.y - .16, z), q.setFromEuler(eu.set(jig, w + PI / 2 + sin(i * 3) * .2, jig * .6, 'YXZ')), one), ...PALE[floor(hash(i + 90) * PALE.length)]); K.runner.add(M.compose(a.set(x, LINE.y - .19, z), q.setFromAxisAngle(UP, w), one)); }
        // the furniture. Each hangs on a rope of its own length and swings behind a little
        for (const [j, o] of RAILS.entries()) for (let i = 0; i < o.n; i++) { const w = i / o.n * PI * 2 + T * o.v / o.r, h = hash(i + j * 50), L = 1 + h * 9, sw = sin(T * (1.5 - L * .06) + i) * .035 - Math.sign(o.v) * .03, x = sin(w) * o.r, z = cos(w) * o.r; K.trolley.add(M.compose(a.set(x, o.y + .02, z), q.setFromAxisAngle(UP, w + 0), one)); q.setFromEuler(eu.set(0, w, sw, 'YXZ')); b.set(0, -L, 0).applyQuaternion(q); K.line1.add(M.compose(a.set(x + b.x, o.y - .4 + b.y, z + b.z), q, b.set(1, L, 1))); K['haul' + floor(hash(i * 3 + j) * 6)].add(M.compose(a, q, one), ...PALE[floor(hash(i + 7 + j * 9) * PALE.length)]); }
        doors(G);
        if (gate) { const d = hypot(C.x, C.y - 30, C.z + 27); gate.visible = d < 110; if (d < 30 && C.z < -22) for (const s of [-1, 1]) X.fx.lamp(a.set(s * 2.6, 30.6, -27.6), '#ffb45a', 7, .9, .05); }
        // what a winder carries on his back: his spring in its drum, and the key, which stands still when he has run down
        for (const [f, g] of X.foes) if (f.t === 'winder' && g.B.on !== false && !f.dead) { N.copy(g.B.b.body.w); K.wdrum.add(M.compose(a.set(0, .10, -.27), q.setFromEuler(eu.set(PI / 2, 0, 0, 'YXZ')), b.setScalar(.15)).premultiply(N)); K.wkey.add(M.compose(a.set(0, .10, -.40), q.setFromEuler(eu.set(0, 0, g.key || 0, 'YXZ')), b.setScalar(.26)).premultiply(N)); }
        // only in the last scene: what the beam still fetches, and the house that comes loose
        const S = cast.S; if (S.rise) for (let i = 0; i < 9; i++) { const h = hash(i + 3), u = (T * .11 + i / 9) % 1, w = i * 2.4 + T * .5, r = 6 + h * 13; K['haul' + i % 5].add(M.compose(a.set(sin(w) * r, -13 + u * 31, cos(w) * r), q.setFromEuler(eu.set(T * .6 + i, T * .4 * (h - .5) + i, 0, 'YXZ')), b.setScalar(3 * min(1, (1 - u) * 6))), ...PALE[floor(h * PALE.length)]); }
        if (S.loose !== undefined || loose) { const t = S.loose ?? -1; loose = t >= 0; X.act.hobhouse = loose ? moved(t) : null; }
        for (const k in K) K[k].end(); cast.step(dt, G);
      },
    };
  },
};
