// A weapon goes up a level: play stands still, the weapon comes up large out of the hand, falls into its parts, glows, is put together again and goes back. It has a scene and a camera of its own; the world behind it is the last picture that was taken.
import * as THREE from 'three';
import { mat } from './render.js'; import { U, COMMON, DEPTH_SKIN_V, DEPTH_F } from './shaders.js'; import { SKIN_V, SKIN_F } from './charshade.js'; import { models, look } from './model.js'; import { Heap, rgb, spark } from './fx.js'; import { STAGES } from './finale.js'; import { darkness, warmUp } from './stage.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { sin, cos, min, max, PI, random, hypot, exp, ceil } = Math, rnd = (a, b) => a + random() * (b - a), sat = x => min(1, max(0, x)), sm = x => { x = sat(x); return x * x * (3 - 2 * x); }, out3 = x => 1 - (1 - sat(x)) ** 3, MAX = 24;
// ---- the parts of a model: what hangs together is one part, screws and other small things go with the nearest big one
function cut(M) {
  if (M.parts) return M.parts; const P = M.G.attributes.position.array, I = M.G.index.array, n = P.length / 3, up = new Int32Array(n).map((_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, at = new Map(), k = M.e / 16383;
  for (let i = 0; i < n; i++) { const key = `${Math.round(P[i * 3] / k)},${Math.round(P[i * 3 + 1] / k)},${Math.round(P[i * 3 + 2] / k)}`, j = at.get(key); if (j === undefined) at.set(key, i); else up[root(i)] = root(j); } for (let i = 0; i < I.length; i += 3) { up[root(I[i])] = root(I[i + 1]); up[root(I[i + 1])] = root(I[i + 2]); }
  const box = new Map(); for (let i = 0; i < n; i++) { const r = root(i); let b = box.get(r); if (!b) box.set(r, b = { r, n: 0, b: new THREE.Box3() }); b.n++; b.b.expandByPoint(new V3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); }
  const L = [...box.values()]; for (const b of L) { b.c = b.b.getCenter(new V3()); b.s = b.b.getSize(new V3()).length(); } L.sort((a, b) => b.s * (b.n + 40) - a.s * (a.n + 40)); const big = L.filter((b, i) => i < MAX && b.s > M.e * .10); if (!big.length) big.push(L[0]); const id = new Map(); L.forEach(b => { let k = big.indexOf(b); if (k < 0) { let bd = 9; big.forEach((q, i) => { const d = q.b.distanceToPoint(b.c) + q.c.distanceTo(b.c) * .05; if (d < bd) { bd = d; k = i; } }); } id.set(b.r, k); });
  const A = new Uint8Array(n * 4); for (let i = 0; i < n; i++) A[i * 4] = id.get(root(i)); const G = new THREE.BufferGeometry(); for (const k in M.G.attributes) G.setAttribute(k, M.G.attributes[k]); G.setAttribute('part', new THREE.BufferAttribute(A, 4, false)); G.setIndex(M.G.index); return M.parts = { G, c: big.map(b => b.c), s: big.map(b => b.s) };
}
const MOVE = `in vec4 part; uniform vec4 uPq[${MAX}],uPo[${MAX}],uPc[${MAX}]; mat3 turn(vec4 q){vec3 a=q.xyz*2.,x=q.xyz*a.x,y=q.xyz*a.y,z=q.xyz*a.z,w=q.w*a;return mat3(1.-y.y-z.z,x.y+w.z,x.z-w.y,x.y-w.z,1.-x.x-z.z,y.z+w.x,x.z+w.y,y.z-w.x,1.-x.x-y.y);}\n`;
const SOLID_V = SKIN_V(0).replace('void main(){', MOVE + 'void main(){').replace('mat3 R=mat3(1.);', 'int pi=int(part.x+.5);mat3 R=turn(uPq[pi]);p.xyz=R*(p.xyz-uPc[pi].xyz)+uPc[pi].xyz+uPo[pi].xyz;');
const DEEP_V = DEPTH_SKIN_V(0).replace('void main(){vec4 p=vec4(position,1.);', MOVE + 'void main(){int pi=int(part.x+.5);vec4 p=vec4(position,1.);p.xyz=turn(uPq[pi])*(p.xyz-uPc[pi].xyz)+uPc[pi].xyz+uPo[pi].xyz;');
// uMelt: 1 all of it glows; then a hot line runs over it (uLine, along the barrel) and leaves the finished surface behind
const SOLID_F = SKIN_F.replace('void main(){', 'uniform float uMelt,uLine,uLen; uniform vec3 uTone; void main(){').replace(/ c=air\(c,vP\);o=/, ` {float w=texture(uNoise,vO.zy*2.6+vec2(uTime*.12,0.)).r,l=(uLine-vO.z)/uLen+(w-.5)*.10,m=uMelt*smoothstep(.012,-.012,l),f=1.-max(dot(N,V),0.);vec3 a=dFdx(N),b=dFdy(N);float line=sat1(sqrt(dot(a,a)+dot(b,b))*2.2-.10),rim=pow(f,2.1);
 float e=sat1(rim*1.15+line*.9);vec3 h=mix(vec3(.10,.016,.004),vec3(.55,.09,.015),smoothstep(.35,.75,w))+vec3(9.,2.7,.45)*e*e+vec3(6.,4.6,2.2)*pow(e,5.);h+=c*.10;c=mix(c,h,m);c+=vec3(26.,12.,3.6)*exp(-l*l*900.)*uMelt+vec3(3.,1.,.2)*exp(-max(l,0.)*9.)*step(0.,l)*uMelt*(.3+e);}
 o=`).replace('void main(){', 'float sat1(float x){return clamp(x,0.,1.);} void main(){');
class Whole {
  constructor(R, S, name) {
    const M = this.M = models[name], C = this.C = cut(M), v4 = () => Array.from({ length: MAX }, () => new THREE.Vector4(0, 0, 0, 1)); this.S = S; const u = this.u = { uTint: { value: new THREE.Vector4(0, 0, 0, 0) }, uFlash: { value: 0 }, uFade: { value: 1 }, uSplat: { value: new THREE.Vector4(0, 0, 0, 0) }, uGlowCol: { value: new V3(1, 1, 1) }, uGilt: { value: 0 }, uPq: { value: v4() }, uPo: { value: v4() }, uPc: { value: v4() }, uMelt: { value: 1 }, uLine: { value: -9 }, uLen: { value: M.e }, uTone: { value: new V3() } }; C.c.forEach((c, i) => u.uPc.value[i].set(c.x, c.y, c.z, 1));
    this.mat = mat(SOLID_V, SOLID_F, look(R, M, u)); this.deep = mat(DEEP_V, DEPTH_F, { uniforms: u, side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(C.G, this.mat); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; this.mesh.layers.enable(1); S.add(this.mesh);
    this.P = C.c.map((c, i) => ({ c, d: new V3(), q: new Q4(), ax: new V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), w: rnd(-3.2, 3.2), k: 0, t0: 0, in: 9 }));
  }
  dispose() { this.S.remove(this.mesh); this.mat.dispose(); this.deep.dispose(); }
}
const BACK = COMMON + /* glsl */`in vec2 v; out vec4 o; uniform sampler2D kept; uniform vec3 tone; uniform vec2 mid; uniform float open,asp,hot,age,dark;
float cloud(vec2 p){vec2 w=vec2(texture(uNoise,p*.21+age*.006).r,texture(uNoise,p*.21+.43-age*.005).g)-.5;p+=w*1.5;return texture(uNoise,p*.17+vec2(age*.004,0.)).r*.52+texture(uNoise,p*.41-vec2(0.,age*.008)).g*.29+texture(uNoise,p*1.03+w).r*.13+texture(uNoise,p*2.3).g*.06;}
void main(){vec2 p=(v*2.-1.)*vec2(asp,1.),q=p-mid;float d=length(q),n=cloud(p),n2=cloud(p*1.7+3.1);
 vec3 w=texture(kept,mix(v,v+q*.02,dark)).rgb;w=mix(w,vec3(luma(w))*vec3(.62,.74,1.1),dark*.75)*mix(1.,.055,dark);
 float an=atan(q.y,q.x)/6.2832,ray=texture(uNoise,vec2(an*2.,age*.010+.2)).r*.6+texture(uNoise,vec2(an*5.,.7-age*.014)).g*.4;ray=pow(smoothstep(.36,.80,ray),1.6);
 float R=max(open,1e-3),f=smoothstep(.98,.12,d/(R*1.55)+(.5-n)*1.9),core=exp(-d*d/(R*R)*3.4),lit=smoothstep(.30,.72,n+(n2-.5)*.5);
 vec3 c=mix(tone*.05,tone*.62,lit)*f*(.35+1.1*exp(-d*1.1));c+=mix(tone,vec3(1.,.72,.34),.55)*core*(.55+1.0*lit);c+=vec3(1.,.86,.60)*exp(-d*d/(R*R)*9.)*(.55+.5*lit);c+=mix(tone,vec3(1.,.8,.5),.4)*ray*exp(-d*1.25)*1.25*open*smoothstep(.05,.5,d);
 vec2 g=p*24.+age*vec2(.10,.22),id=floor(g);float s=hash(id);vec2 at=g-id-.5-(vec2(hash(id+7.),hash(id+13.))-.5)*.7;c+=mix(tone,vec3(1.),.6)*smoothstep(.10,.0,length(at))*step(.93,s)*(.5+.5*sin(uTime*3.+s*90.))*open*2.2;
 float a=sat1(f*1.05+core)*sat1(open*3.);c=mix(w,w*.35+c,a);c+=vec3(1.,.93,.80)*hot*(3.2*exp(-d*d*1.1)+.22);o=vec4(c*(1.-.35*dot(v-.5,v-.5)*dark),1.);}`.replace('void main(){', 'float sat1(float x){return clamp(x,0.,1.);} void main(){');
// how far up a weapon the gold has come
export const gilt = l => max(0, l - 1) * .17;
export class Upgrade {
  constructor(R) {
    this.R = R; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, .5, 40); this.cam.position.set(0, 0, 8); this.on = false;
    this.back = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, kept: { value: null }, tone: { value: new V3() }, mid: { value: new THREE.Vector2() }, open: { value: 0 }, asp: { value: 1 }, hot: { value: 0 }, age: { value: 0 }, dark: { value: 0 } }, vertexShader: 'out vec2 v; void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: BACK, depthTest: false, depthWrite: false });
    this.bits = new Heap({ scene: this.scene }, 700, true); this.motes = new Heap({ scene: this.scene }, 260, false); this.dark = darkness(U); this.F = null; const t = new THREE.Data3DTexture(new Uint8Array([120, 120, 120, 215]), 1, 1, 1); t.format = THREE.RGBAFormat; t.needsUpdate = true;
    // its own light: a lamp from over the shoulder, two behind
    this.light = { uSun: new V3(-.42, .50, .86).normalize(), uSunCol: new V3(7.5, 6.7, 5.7), uZen: new V3(.5, .58, .72), uHor: new V3(.85, .74, .62), uHaze: new V3(.2, .16, .12), uHazeSun: new V3(.5, .3, .12), uGnd: new V3(.30, .19, .12), uGi: new V3(1, 1, 1), uAmb: new V3(1.2, 1.2, 1.2), uFog: new THREE.Vector4(0, .05, 0, 0), uProbe: t, uProbeLo: new V3(-9, -9, -9), uProbeSz: new V3(18, 18, 18), uHero: new THREE.Vector4(0, -99, 0, 0), uLampN: 3 };
    this.L = Array.from({ length: 8 }, () => new THREE.Vector4(0, -999, 0, 1)); this.LC = Array.from({ length: 8 }, () => new V3()); this.light.uLampP = this.L; this.light.uLampC = this.LC;
  }
  // everything drawn once while the game loads, and one that stays, so that nothing has to be built in a fight
  warm() { this.ready = warmUp(this); this.start([{ model: 'w_tacker', top: 'w5_tacker', lvl: 5, col: '#ffffff', from: { x: 0, y: 0, s: .3 } }], () => { }); this.step(.6); this.W[1].mesh.visible = true; this.burst(3); this.bits.step(0, this.cam.position); this.R.keep(); this.draw(); this.ready.forEach(m => { m.visible = false; }); this.stay = this.W[0]; this.W = [this.W[1]]; this.stay.mesh.visible = false; this.clear(); this.bits.L.length = 0; this.tone = null; this.on = false; }
  p(o) { this.bits.add(spark(o)); }
  // top: what comes last, new at this level (with plain: at any level, over the ones in with, and without gold)
  // list: { model, top, lvl, col, from: place on the picture (-1 to 1) and size of what is in the hand }. on: what to tell the page and the ear
  start(list, on) { this.on = true; this.say = on; this.list = list; this.i = 0; this.T = 0; this.open = this.hot = 0; this.hand = list[0].from; this.age = rnd(0, 60); this.next(); }
  next() {
    const e = this.e = this.list[this.i]; this.clear(); this.t = 0; this.first = this.i === 0; this.last = this.i === this.list.length - 1; this.W = [e.model, ...(e.with || [])].map(n => new Whole(this.R, this.scene, n)); const old = this.W.length; if (e.top && (e.lvl > 4 || e.plain)) this.W.push(new Whole(this.R, this.scene, e.top));
    const b = new THREE.Box3(); for (const w of this.W) b.union(w.M.G.boundingBox); this.c = b.getCenter(new V3()); this.r = b.getSize(new V3()).length() / 2; this.size = 1.42 / this.r; const c = rgb(e.lvl > 4 ? '#7a3cff' : e.col); this.tone ??= new V3(...c); this.to = new V3(...c); this.lo = b.min.z; this.hi = b.max.z;
    // when each part goes out and when it comes home: the biggest first, small ones after, what is new last
    const t0 = this.first ? .42 : .24, home = t0 + .62; let last = 0; for (const [j, w] of this.W.entries()) { const k = j >= old; const n = w.P.length; w.P.forEach((p, i) => { p.d.copy(p.c).sub(this.c); p.d.x += rnd(-.3, .3) * this.r; p.d.normalize(); const far = k ? 3.4 : rnd(.75, 1.45); p.d.multiplyScalar(this.r * far); p.t0 = k ? -9 : t0; p.in = k ? home + .74 + i / n * .5 : home + (i / n) ** .8 * .72; p.hit = false; last = max(last, p.in); }); w.u.uGilt.value = e.plain ? 0 : gilt(e.lvl - 1); w.u.uMelt.value = this.first ? 0 : 1; }
    this.tF = last + .17; this.tO = this.tF + (this.last ? 2.05 : 1.35); this.done = this.shown = this.quick = false; this.say('rise', e); const St = e.lvl > 4 && STAGES[e.arm]; if (St) this.F = new St(this, e, this.W);
  }
  // a press: while the parts still fly, the weapon is whole at once (and at its last level the name stands there); once it is there it may go. Not in the first moment: that press was meant for the fight
  skip() { if (this.F?.on) return this.F.skip(); if (this.on && !this.done) { if (this.t < .7) return; for (const w of this.W) for (const p of w.P) p.hit = true; this.t = max(this.t, this.tF); this.quick = true; return; } if (this.on && this.t > this.tF + .35 && this.t < this.tO) this.tO = this.t; }
  hurry() { if (this.on) { this.i = this.list.length - 1; this.last = true; if (this.t < this.tF) this.t = this.tF; this.tO = min(this.tO, max(this.t, this.tF) + .01); } }
  clear() { this.leave(); for (const w of this.W || []) w.dispose(); this.W = []; }
  // the stage of the last level comes and goes; the picture in between is white
  enter() { this.bits.L.length = 0; this.F.enter(); if (this.quick) this.F.skip(true); }
  leave() { const F = this.F, C = this.cam; if (!F) return; this.F = null; F.end(); this.R.lens = null; this.motes.L.length = this.bits.L.length = 0; this.motes.mesh.visible = false; C.position.set(0, 0, 8); C.quaternion.identity(); C.up.set(0, 1, 0); C.fov = 30; C.near = .5; C.updateProjectionMatrix(); }
  step(dt) {
    if (this.F?.on) { this.F.step(dt); this.bits.step(dt, this.cam.position); this.motes.step(dt, this.cam.position); if (this.F.t < this.F.T) return; this.leave(); this.tO = this.t; this.hot = 1.6; this.shown = true; }
    const e = this.e, C = this.cam, asp = this.R.cam.aspect; C.aspect = asp; C.updateProjectionMatrix(); this.t += dt; this.T += dt; this.age += dt; const t = this.t, H = Math.tan(PI / 12) * 8, fit = min(1, asp * .92), rise = this.first ? out3(t / .42) : out3(t / .3), go = sm((t - this.tO) / .34), lastGo = this.last ? go : 0;
    if (!this.done && t >= this.tF) { this.done = true; this.hot = e.lvl > 4 ? 1.25 : .9; this.say('done', e); this.burst(e.lvl > 4 ? 110 : 70); } if (this.F && t >= this.tF + .30) { this.enter(); return this.step(0); } if (t >= this.tF + .12 && !this.shown && !this.F) { this.shown = true; this.say('name', e); } if (t >= this.tO && !this.gone) { this.gone = true; this.say('go', e); }
    if (t >= this.tO + (this.last ? .34 : .26)) { this.gone = false; if (!this.last) { this.i++; this.next(); return this.step(0); } this.clear(); this.bits.L.length = 0; this.tone = null; this.on = false; this.say('end', e); return; }
    this.tone.lerp(this.to, 1 - exp(-dt * 7)); this.open += ((t > this.tO && this.last ? 0 : 1) - this.open) * (1 - exp(-dt * (this.last && t > this.tO ? 11 : 7))); this.hot *= exp(-dt * 6.5); const near = e.from || this.hand, pull = this.done ? 0 : sm((t - .3) / .5);
    // where it hangs and how it turns: quick at first, slow once it is whole
    const h = this.first ? 1 - rise : 0, back = this.last ? go : 0, k = max(h, back), S = this.size * fit * ((1 - k) + near.s / 1.42 * k) * (this.first ? 1 : .2 + .8 * rise) * (!this.last ? 1 - go * .9 : 1), x = near.x * H * asp * k + (!this.last ? -go * go * H * asp * 1.4 : 0) + (this.first ? 0 : (1 - rise) * H * asp * 1.3), y = near.y * H * k + sin(this.T * 1.7) * .035 * (1 - k);
    const tw = min(t, this.tF), yaw = -PI / 2 + .52 - (1 - out3(tw / this.tF)) * 4.2 + max(0, t - this.tF) * .30 + back * 1.2, m = this.m ??= new M4(), q = this.q ??= new Q4(), eu = this.eu ??= new THREE.Euler(); eu.set(.20 + sin(this.T * .9) * .04, yaw, 0, 'XYZ'); q.setFromEuler(eu); const s = new V3(S, S, S), pos = new V3(x, y, back * 0), off = this.c.clone().multiplyScalar(-S).applyQuaternion(q).add(pos); m.compose(off, q, s);
    const melt = this.done ? 1 - sm((t - this.tF - .55) / .3) : this.first ? sm((t - .05) / .3) : 1, line = this.done ? this.lo - .08 + (this.hi - this.lo + .16) * sat((t - this.tF) / .55) : -9; this.x = x; this.y = y;
    for (const w of this.W) {
      w.mesh.matrix.copy(m); const u = w.u; u.uMelt.value = melt; u.uLine.value = line; u.uLen.value = this.hi - this.lo; if (this.done && !e.plain) u.uGilt.value = gilt(e.lvl);
      w.P.forEach((p, i) => { const o = max(0, t - p.t0), a = (t - (p.in - .20)) / .20, f = p.t0 < 0 ? 1 : out3(o / .34), r = a >= 1 ? 0 : a > 0 ? 1 - a * a * a : 1, d = f * r, w2 = p.w * (p.t0 < 0 ? t : o * .9 + f * .5) * r; if (a >= 1 && !p.hit) { p.hit = true; this.knock(p, m, w); } const Q = p.q.setFromAxisAngle(p.ax, w2 * d); u.uPq.value[i].set(Q.x, Q.y, Q.z, Q.w); const kick = p.hit ? exp(-(t - p.in) * 22) * -.02 : 0; u.uPo.value[i].set(p.d.x * (d + kick), p.d.y * (d + kick) + sin(t * 3 + i) * .012 * d, p.d.z * (d + kick), 0); });
      w.mesh.visible = !(w.P[0].t0 < 0 && t < w.P[0].in - .9);
    }
    // embers that go round
    if (dt > 0) { this.due = (this.due || 0) + dt * (this.done ? 26 : 80) * (1 - lastGo); for (; this.due > 1; this.due--) { const a = rnd(0, 6.28), r = rnd(.5, 2.1) * fit; this.p({ x: x + cos(a) * r, y: y + sin(a) * r * .8, z: rnd(-1.2, 1.4), vx: -sin(a) * rnd(.2, 1.2), vy: cos(a) * rnd(.2, 1) + .3, vz: rnd(-.3, .3), drag: .6, sway: 1.5, life: rnd(.5, 1.4), s0: rnd(.008, .022), s1: .003, c: [1, .45, .10], k: 9, kind: 0, in: .2 }); } }
    const B = this.back.uniforms; B.tone.value.copy(this.tone); B.mid.value.set(x / H, y / H).multiplyScalar(1); B.open.value = this.open * (1 + .08 * this.hot); B.asp.value = asp; B.hot.value = this.hot; B.age.value = this.age; B.dark.value = this.last && t > this.tO ? 1 - go : sm(this.T / .22);
    const T = this.tone; this.L[0].set(x - 1.9, y + 1.0, -1.5, 6); this.LC[0].set(T.x + .5, T.y * .8 + .3, T.z * .6 + .12).multiplyScalar(9); this.L[1].set(x + 2.0, y - .5, -1.3, 6); this.LC[1].set(1, .55, .22).multiplyScalar(8); this.L[2].set(x + .6, y + .4, 3.4, 9); this.LC[2].set(1, .9, .75).multiplyScalar(4 + this.hot * 9);
    this.bits.step(dt, C.position);
  }
  // a part comes home
  knock(p, m, w) { const a = p.c.clone().applyMatrix4(m), big = w.P[0].t0 < 0; this.say('knock', this.e, big); this.hot = max(this.hot, big ? .22 : .05); for (let i = 0; i < (big ? 14 : 6); i++) { const b = rnd(0, 6.28), k = rnd(1.5, 5); this.p({ x: a.x, y: a.y, z: a.z + .2, vx: cos(b) * k, vy: sin(b) * k, vz: rnd(0, 2), g: 5, drag: 2.5, life: rnd(.15, .4), s0: .014, s1: .004, c: [1, .6, .2], k: 13, kind: 1, long: rnd(5, 10) }); } }
  burst(n) { const x = this.x, y = this.y; this.p({ x, y, z: .6, life: .3, s0: 1.2, s1: 3.4, c: [1, .70, .36], k: 1.1, kind: 4, ease: 1, pow: 1.5 }); for (let i = 0; i < n; i++) { const b = rnd(0, 6.28), k = rnd(2, 9), z = rnd(-1, 2.5); this.p({ x: x + cos(b) * .5, y: y + sin(b) * .4, z, vx: cos(b) * k, vy: sin(b) * k, vz: z, g: 3.4, drag: 1.9, life: rnd(.4, 1.3), s0: rnd(.010, .026), s1: .004, c: [1, rnd(.4, .75), .16], k: 12, kind: random() < .7 ? 1 : 0, long: rnd(4, 9), pow: .8 }); } }
  draw(again) { const R = this.R, F = this.F?.on && this.F; if (!R.kept) { again(); R.keep(); } this.back.uniforms.kept.value = R.kept.texture; if (!F) return R.still(this.scene, this.cam, this.back, this.light, this.W); const w = R.white; R.white = F.white; R.still(this.scene, this.cam, this.dark, F.light, [...this.W, ...F.things]); R.white = w; }
}
