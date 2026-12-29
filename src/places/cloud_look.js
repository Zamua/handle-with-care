// What Fairweather draws for itself: the sea of clouds, the wind and its fans, the deck that tips, painted scenery, the curtain, Mr Finch's house, and the buyers in their seats.
import * as THREE from 'three'; import { mat } from '../gfx/render.js'; import { Many } from '../gfx/model.js'; import { HobGfx } from '../gfx/hobgfx.js'; import { Voice, feelers } from '../gfx/voice.js'; import { COMMON, SHADOW, U } from '../gfx/shaders.js'; import { damp, sm, eu, clamp, wrap } from '../gfx/pose.js'; import { STAGE } from './cloud_rules.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q4 = THREE.Quaternion, { sin, cos, min, max, abs, PI, random, hypot, atan2 } = Math, v = (x, y, z) => new V3(x, y, z), rnd = (a, b) => a + random() * (b - a), UP = v(0, 1, 0), a = v(), b = v(), c = v(), a2 = v(), q = new Q4(), q2 = new Q4(), M = new M4(), one = v(1, 1, 1);
// ---- clouds one looks down on: hills of vapour, lit from the side, their tops gold and their valleys violet. uTurn: how the world leans while the deck tips
const HILL = `float puff(vec2 p){float b=texture(uNoise,p).r;b=1.-abs(b-.5)*3.;return b*(2.-abs(b))*.9;}
float hill(vec2 p){float t=uTime*.55;float h=(texture(uNoise,p*.0017+vec2(t*.0006,t*.0002)).r-.5)*16.;float a=puff(p*.0058+vec2(t*.0007,0.)),b=puff(p*.0137-vec2(t*.0010,-t*.0004));return h+a*7.5+b*3.4*(.4+.6*a)-6.;}`;
export class CloudSea {
  constructor(R) {
    this.R = R; const p = [], ix = [], nr = 74, na = 128; for (let i = 0; i <= nr; i++) { const r = i ? 3 * Math.pow(1.083, i) + i * 1.5 : 0; for (let j = 0; j < na; j++) { const f = j / na * PI * 2; p.push(sin(f) * r, 0, cos(f) * r); } } for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const k = i * na + j, s = i * na + (j + 1) % na; ix.push(k, k + na, s, s, k + na, s + na); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix);
    this.u = { uTurn: { value: new M4() }, uTop: { value: v(1, .8, .6) }, uLow: { value: v(.4, .3, .5) } };
    const m = this.m = new THREE.Mesh(G, mat(COMMON + HILL + `uniform mat4 uTurn;out vec3 vP,vQ;out float vD;void main(){vec3 p=position;p.xz+=floor(uCam.xz/6.)*6.;float d=length(p.xz-uCam.xz);vD=d;p.y=-1.+hill(p.xz)*(1.-.45*smoothstep(160.,900.,d))-d*d*.00001;vQ=p;vP=(uTurn*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, COMMON + SHADOW + HILL + /* glsl */`uniform mat4 uTurn;uniform vec3 uTop,uLow;in vec3 vP,vQ;in float vD;out vec4 o;
void main(){float e=mix(1.2,7.,smoothstep(10.,320.,vD));vec2 p=vQ.xz;float h=hill(p),hx=hill(p+vec2(e,0.)),hz=hill(p+vec2(0.,e));vec2 f=(texture(uNoise,p*.030+uTime*.0015).rg-.5)*.9*exp(-vD*.010)+(texture(uNoise,p*.011).gb-.5)*1.3*exp(-vD*.003);vec3 n=normalize(vec3(-(hx-h)/e+f.x,1.05,-(hz-h)/e+f.y));n=normalize(mat3(uTurn)*n);
 vec3 V=normalize(uCam-vP);float w=dot(n,uSun)*.62+.38;w=smoothstep(.10,.95,w);float th=smoothstep(-9.,6.,h+(f.x+f.y)*2.);float sun=shadowAt(vP+n*2.,vec3(0.,1.,0.),1.);float back=pow(max(dot(-V,uSun),0.),6.);
 vec3 c=mix(uLow,uTop,clamp(w*.75+th*.35,0.,1.));c*=.66+.34*th;c+=uSunCol*(.045+.12*back)*w*w*(.35+.65*sun)*(.35+th*.8);c+=uHazeSun*.22*back*th;c+=(uZen*.35+uHor*.18)*(n.y*.5+.5)*(1.-w)*.6;
 float far=smoothstep(220.,1200.,vD);c=mix(c,hazeCol(-V),far*.85);c=mix(c,mix(uLow,uTop,.8),smoothstep(-.5,2.5,vP.y-uCam.y));o=vec4(air(c,vP),0.);}`, { uniforms: this.u })); m.frustumCulled = false; m.renderOrder = 4; m.userData.still = true; R.scene.add(m);
  }
  dispose() { this.R.scene.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}
// ---- everything that stands still, turned about the deck while it tips: the deck is what stays, for him and for the camera, and the camera leans the other way
const ID = new M4();
export class Lean {
  constructor(X) { this.X = X; this.T = new M4(); this.k = 0; this.on = false; }
  step(G, S) {
    const X = this.X, z = G.zones.deck, k = S?.tilt.k || 0; if (k < .001 && !this.on) return; this.on = k >= .001; const th = -k * .175, x = S.tilt.z, y = -S.tilt.x, p = z.p; q.setFromAxisAngle(a.set(x, 0, y).normalize(), this.on ? th : 0); this.q = q.clone();
    this.T.makeRotationFromQuaternion(q).setPosition(b.copy(p).negate().applyQuaternion(q).add(p)); if (!this.on) this.T.copy(ID); U.uLean.value.copy(this.T); U.uStay.value.set(p.x, p.z, 18.6);
    for (const m of X.world().chunks) if (!m.userData.tower) { m.matrix.compose(m.position, c0, m.scale).premultiply(this.T); m.matrixWorld.copy(m.matrix); } X.sky().quaternion.copy(q); this.X.sky().updateMatrixWorld(); return this.T;
  }
  // the part of it that is a roll of the picture; to pitch the camera would spoil his aim
  camera() { if (!this.on) return; const C = this.X.R.cam, f = C.getWorldDirection(a); const r = f.x * 0 + (2 * Math.asin(clamp(this.q.x * f.x + this.q.z * f.z + this.q.y * f.y, -1, 1))); C.quaternion.premultiply(q2.setFromAxisAngle(f, r)); C.updateMatrixWorld(); }
}
const c0 = new Q4();
// ---- wind: blades, and what the air carries
export class Winds {
  constructor(X) { this.X = X; this.f = new Many(X.R, 'fan', 24, false); this.L = []; }
  step(dt, G, S, T) {
    const X = this.X, fx = X.fx, C = X.R.cam.position; this.f.begin();
    for (const w of S.winds) { M.compose(a.copy(w.p).setY(w.p.y - .22), q.setFromAxisAngle(UP, w.a), b.set(w.r * .92, w.r * .92, w.r * .92)); if (T) M.premultiply(T); this.f.add(M); const d = hypot(C.x - w.p.x, C.z - w.p.z); if (d > 70 || w.s < .08) continue; const near = 1 - d / 70; w.gust = max(0, (w.gust || 0) - dt * .5); /* one that a button starts is seen from farther off: thicker streaks, and most of them just after the hit */ const by = w.by ? 1 : 0, n = dt * w.h * w.s * near * (.9 + w.r * .5) * (1 + by * .8 + 2 * w.gust);
      for (let i = n; i > random(); i--) { const A = rnd(0, 6.28), r = w.r * Math.sqrt(random()) * .95, y = w.p.y + random() * w.h * .9, s = w.v * w.s * rnd(1.3, 2.1), k = 1 - (y - w.p.y) / w.h; fx.p({ x: w.p.x + cos(A) * r, y, z: w.p.z + sin(A) * r, vx: -sin(A) * 1.4, vy: s, vz: cos(A) * 1.4, life: rnd(.45, .8), s0: .035 + .035 * by, s1: .02 + .02 * by, a: .62 + .2 * by, c: [1, .93, .82], k: .9 + k * .5, kind: 1, long: rnd(14, 26), pow: .7, in: .3 }); }
      if (random() < dt * 5 * near * w.s) { const A = rnd(0, 6.28), r = w.r * rnd(.3, .9); fx.p({ x: w.p.x + cos(A) * r, y: w.p.y + .3, z: w.p.z + sin(A) * r, vx: -sin(A) * 2, vy: w.v * 1.1, vz: cos(A) * 2, life: w.h / w.v / 1.2, s0: .09, s1: .07, spin: rnd(-7, 7), sway: 9, c: [[1, .36, .42], [1, .82, .4], [.5, .8, .8]][random() * 3 | 0], kind: 5 }, false); }
      // a ring runs up the shaft, so that one sees how far it reaches
      if (d < 45) for (let j = 0; j <= 2 * by; j++) { const u = (X.T * .42 + w.p.x * .13 + j / 3) % 1, P = []; const y = w.p.y + u * w.h, rr = w.r * (1 + .06 * sin(u * 20)); for (let i = 0; i <= 28; i++) P.push(v(w.p.x + cos(i / 28 * 6.2832) * rr, y, w.p.z + sin(i / 28 * 6.2832) * rr)); fx.rib.strip(P, .05 + .09 * by, [1.2, 1.05, .8], (.42 + .3 * by) * w.s * sin(u * PI) * near, C); }
      if (w.beat && !w.hush && w.s > .2) { w.hush = 1; X.snd('whoosh', w.p); } else if (w.s < .1) w.hush = 0; }
    this.f.end();
    for (const g of S.gusts) if (g.p.distanceTo(C) < 60) for (let i = dt * 26; i > random(); i--) { const l = hypot(...g.push), x = g.push[0] / l, z = g.push[1] / l, s = rnd(-1, 1) * g.r; fx.p({ x: g.p.x - x * g.r * rnd(.4, 1.4) - z * s, y: g.p.y + random() * g.h, z: g.p.z - z * g.r * rnd(.4, 1.4) + x * s, vx: x * 15, vy: .4, vz: z * 15, life: .7, s0: .04, s1: .02, a: .6, c: [1, .92, .85], k: 1.2, kind: 1, long: 24, in: .3 }); }
  }
  dispose() { this.f.mesh.parent?.remove(this.f.mesh); this.f.mesh.material.dispose(); }
}
// ---- painted trees and waves on ropes, the curtain in two halves, the vane, his house, and the balloons that hold it
export class Things {
  constructor(X) { this.X = X; const m = (n, k, s) => new Many(X.R, n, k, s); this.fa = m('flatA', 8, true); this.fb = m('flatB', 8, true); this.cu = m('curtain', 2, true); this.va = m('vane', 1, true); this.fi = m('finch', 9, true); this.si = m('silk', 10, true); this.box = new X.Gear(X.R, 'crate_w', 1); this.held = new X.Gear(X.R, 'skyhouse', 1); this.all = [this.fa, this.fb, this.cu, this.va, this.fi, this.si]; this.wind = 0; this.yaw = 0; }
  step(dt, G, S, T) {
    const X = this.X, t = X.T, fx = X.fx, C = X.R.cam.position, put = (g, ...k) => { if (T) M.premultiply(T); g.add(M, ...k); }; for (const g of this.all) g.begin();
    for (const f of S.flats) { if (f.h >= .999) continue; const y = f.p.y + f.h * 15, sw = f.h > 0 ? sin(t * 2.3 + f.id) * .035 : f.shake > 0 ? sin(t * 38) * .02 * (f.shake -= dt) : 0; q.setFromEuler(new THREE.Euler(sw, 0, sw * .6)); M.compose(a.set(f.p.x, y, f.p.z), q, one); put(f.set ? this.fb : this.fa); for (const s of [-1.6, 1.6]) fx.ink.strip([v(f.p.x + s, y + 3.1, f.p.z), v(f.p.x + s, f.p.y + 19, f.p.z)], .035, [.35, .24, .15], .9, C); }
    const d = G.doors.curtain; if (d) { const o = sm(0, .96, d.k); for (const s of [-1, 1]) { const w = 1 - .80 * o, wave = 1 + sin(t * 1.1 + s) * .012; M.makeScale(s * w * wave, 1, s > 0 ? 1 + o * 1.4 : -(1 + o * 1.4)); M.setPosition(s * (7.78 - 7.7 * w * wave), G.zones.back.p.y + .04, -140.4); if (T) M.premultiply(T); this.cu.add(M); } }
    this.yaw = damp(this.yaw, 2.2 + sin(t * .31) * .5 + sin(t * .83) * .18, 2, dt); M.compose(a.set(114, 82.6, -42), q.setFromAxisAngle(UP, this.yaw), one); put(this.va);
    const l = G.lifts.find(l => l.look === 'finch'); if (l) { const p = this.lift === undefined ? l.m.pos : a2.set(l.m.pos.x, 40 + this.lift, l.m.pos.z), sway = sin(t * .8) * .006; a.set(p.x, p.y - 5.2, p.z); q.setFromEuler(new THREE.Euler(sway, 0, sin(t * .67) * .006)); M.compose(a, q, one); put(this.fi); b.set(p.x, p.y + 8.8, p.z); M.compose(b, q, c.set(3.9, 3.9, 3.9)); put(this.si); for (const s of [-1, 1]) for (const e of [-1, 1]) fx.ink.strip([v(p.x + s * 3.3, p.y + .1, p.z + e * 3.3), v(p.x + s * 2.2, p.y + 5, p.z + e * 2.2), v(p.x + s * .6, p.y + 9, p.z + e * .6)], .05, [.42, .30, .18], .95, C); }
    // the balloon they come in, and the houses that go home (scenes only)
    this.box.begin(); if (this.fly) { const p = this.fly; M.compose(p, q.setFromEuler(new THREE.Euler(sin(t * .9) * .03, .5, sin(t * .7) * .04)), c.set(2, 2, 2)); this.box.add(M); M.compose(b.set(p.x, p.y + 4.4, p.z), q, c.set(2.9, 2.9, 2.9)); this.si.add(M); for (const s of [-1, 1]) for (const e of [-1, 1]) fx.ink.strip([v(p.x + s * .85, p.y + 1.8, p.z + e * .85), v(p.x + s * .5, p.y + 4.6, p.z + e * .5)], .03, [.42, .30, .18], .95, C); } if (this.chest) this.box.add(this.chest); this.chest = null; this.box.end();
    if (this.home) { this.home.t += dt; for (const h of this.home.L) { const y = h.y + this.home.t * h.v; a.set(h.x + sin(t * .3 + h.s) * .6, y, h.z); q.setFromEuler(new THREE.Euler(sin(t * .7 + h.s) * .02, h.a, cos(t * .6 + h.s) * .02)); M.compose(a, q, c.set(h.k, h.k, h.k)); this.fi.add(M, ...h.c); M.compose(b.set(a.x, y + 8.4 * h.k, a.z), q, c.set(3.9 * h.k, 3.9 * h.k, 3.9 * h.k)); this.si.add(M); for (const s of [-1, 1]) for (const e of [-1, 1]) fx.ink.strip([v(a.x + s * 3 * h.k, y + 5.2 * h.k, a.z + e * 3 * h.k), v(a.x + s * h.k, y + 9 * h.k, a.z + e * h.k)], .05, [.42, .30, .18], .95, C); } }
    this.held.begin(); if (this.hold) this.held.add(this.hold); this.held.end(); this.hold = null;
    for (const g of this.all) g.end?.();
  }
  dispose() { for (const g of [this.box, this.held]) g.dispose?.(); for (const g of this.all) { this.X.R.scene.remove(g.mesh); this.X.R.dropCaster(g.mesh); g.mesh.material.dispose(); } }
}
// ---- the rich and the silly, in their seats round the stage. They bob, hold up their numbers, and cheer for whoever is winning
const WHO = ['baker', 'elder', 'singer', 'clerk', 'sailor', 'keeper', 'fisher'];
export class Buyers {
  constructor(X, n) { this.X = X; this.L = []; this.joy = 0; this.n = n; this.hat = new Many(X.R, 'tophat', n); this.bon = new Many(X.R, 'bonnet', n); this.pad = new Many(X.R, 'paddle', n); this.bid = 0; const w = this.warm = new X.Body(X.R, WHO[0], 1.5); w.on = false; w.mesh.userData.still = true; /* so that their shader is made behind the loading picture */ }
  fill() { for (let i = 0; i < this.n; i++) { const k = i / (this.n - 1), row = i % 3, A = (-118 + k * 236) * PI / 180, r = 19.6 + row * 2.4, y = 40.9 + row * 1.1, B = new this.X.Body(this.X.R, WHO[(i * 3 + (i / 7 | 0)) % WHO.length], 1.5 /* whoever sits before the lens makes way, as the bosses do */); B.u.uTint.value.set(...[[.35, .10, .22, .35], [.10, .20, .42, .35], [.42, .30, .08, .35], [.10, .32, .28, .35], [0, 0, 0, 0]][i % 5]); this.L.push({ B, A, p: v(STAGE[0] + sin(A) * r, y, STAGE[1] + cos(A) * r), yaw: A + PI, s: random() * 9, e: 0, hat: i % 2, pad: i % 3 === 0, mood: rnd(.7, 1.2) }); } }
  cheer(k) { this.joy = max(this.joy, k); }
  step(dt, G, show, side) {
    const X = this.X, t = X.T; if (show && !this.L.length) this.fill(); this.joy = max(0, this.joy - dt * .45); this.hat.begin(); this.bon.begin(); this.pad.begin(); if (!show) { for (const f of this.L) f.B.on = false; return; } const C = X.R.cam.position, H = G.hero.pos;
    for (const f of this.L) {
      f.B.on = true; const far = f.p.distanceTo(C); f.acc = (f.acc || 0) + dt; if (far > 30 && f.acc < .033) { this.top(f); continue; } const dt1 = f.acc; f.acc = 0; f.e = damp(f.e, clamp(this.joy * f.mood + (sin(t * .7 + f.s) > .93 ? .5 : 0)), 7, dt1); const j = f.B.b, e = f.e, w = t * 2 + f.s, hop = abs(sin(t * 7.5 * f.mood + f.s)) * e, bid = f.pad ? sm(.4, 1, sin(t * .55 + f.s * 2)) : 0, B = f.B, to = clamp(atan2(sin(atan2(H.x - f.p.x, H.z - f.p.z) - f.yaw), cos(atan2(H.x - f.p.x, H.z - f.p.z) - f.yaw)), -.9, .9);
      B.root.compose(a.set(f.p.x, f.p.y + hop * .22 - .0, f.p.z), q.setFromAxisAngle(UP, f.yaw + sin(w * .3) * .06), b.setScalar(1.5)); const sit = 1 - sm(.15, .5, e); j.hips.o.y = -.24 * sit; j.hips.o.z = -.10 * sit; for (const [s, k] of [['L', 1], ['R', -1]]) { eu(j['thigh' + s].q, -1.35 * sit - .1 * hop, k * .06, k * .05); eu(j['shin' + s].q, 1.35 * sit + .2 * hop, 0, 0); eu(j['foot' + s].q, 0, 0, 0); }
      eu(j.spine.q, .06 * sit + sin(w) * .02, to * .2, sin(w * .6) * .03); eu(j.chest.q, -.05 * e, to * .25, sin(t * 6 + f.s) * .08 * e); eu(j.head.q, -.05 - .15 * e + sin(w * .9) * .03, to * .5, sin(w * .7) * .05); if (j.jaw) eu(j.jaw.q, max(0, e * (.3 + .2 * sin(t * 11 + f.s))), 0, 0);
      const up = e, R = max(up, bid); eu(j.armL.q, -.35 * sit - 2.2 * up + sin(t * 9 + f.s) * .3 * up, 0, .25 * up + .05); eu(j.foreL.q, -.8 * sit * (1 - up) - .5 * up, 0, 0); eu(j.armR.q, -.35 * sit * (1 - R) - 2.3 * R + sin(t * 9 + f.s + 1) * .25 * up, 0, -.25 * R - .05); eu(j.foreR.q, -.8 * sit * (1 - R) - .35 * R, 0, 0); B.flush(); this.top(f);
    }
  }
  // is his head see-through by more than half? The same sum as in the shader (charshade.js): then hat and number go with it
  faded(e) {
    const c = this.X.R.cam.position, H = U.uHero.value, F = U.uFoe.value; if (H.w < -.5) return false; const near = (b, wide) => { P1.set(b.x, b.y, b.z).sub(c); const L = P1.length(), t = P0.dot(P1) / L; return [L, t, P1.multiplyScalar(t / L).distanceTo(P0) / wide(t / L)]; };
    P0.set(e[12], e[13], e[14]).sub(c); if (P0.length() < 2.6) return true; const [L, t, k] = near(H, u => (2 - 1.05 * clamp(u, 0, 1)) * 1.4); if (t < L - .7 && L < 14 && k < .8) return true; if (F.w < .5) return false; const [M, s, q] = near(F, u => .9 + 1.9 * u); return s > .2 && s < min(M - 7, 11) - .7 && q < .8;
  }
  top(f) { const h = f.B.b.head.w; if (this.faded(h.elements)) return; const m = f.B.M; f.topY ??= m.lo[1] + m.G.boundingBox.max.y - m.G.boundingBox.min.y - f.B.b.head.r.y - .09; M.copy(h).multiply(M2.makeRotationZ(f.hat ? .08 : -.05).setPosition(0, f.topY, -.02)); (f.hat ? this.hat : this.bon).add(M, ...(f.hat ? [[1, 1, 1], [1.5, .7, .8], [.8, 1.3, 1]][f.s * 3 % 3 | 0] : [[1, 1, 1], [.8, 1.2, 1.3], [1.2, 1.1, .7]][f.s * 3 % 3 | 0])); if (f.pad) { M.copy(f.B.b.handR.w).multiply(M2.makeRotationX(PI * .9).setPosition(-.03, -.07, .04)); this.pad.add(M); } }
  dispose() { for (const f of this.L) f.B.dispose(); this.L.length = 0; this.warm.dispose(); for (const g of [this.hat, this.bon, this.pad]) { this.X.R.scene.remove(g.mesh); this.X.R.dropCaster(g.mesh); g.mesh.material.dispose(); } }
}
const M2 = new M4(), P0 = v(0, 0, 0), P1 = v(0, 0, 0);
// ---- somebody who speaks: the body of a townsman, with a name of his own
export class Person {
  constructor(X, model, who, p, yaw, tint) { this.X = X; this.who = who; const g = this.g = new HobGfx(X.R, model); g.me = who; if (tint) g.B.u.uTint.value.set(...tint); this.h = { pos: p.clone(), vel: v(0, 0, 0), yaw, st: 'ground', kind: 'fall', jumps: 0, tAir: 0, landV: 0, inv: 0, ph: X.G?.ph, turnV: 0 }; this.yaw = yaw; this.seen = 0; }
  put(x, y, z, yaw) { this.h.pos.set(x, y, z); this.h.yaw = this.yaw = yaw; return this; }
  head(o) { return this.g.B.at('head', o); }
  step(dt, on = true, face) {
    const X = this.X, h = this.h, g = this.g; g.on = on; if (!on) { g.B.on = false; return; } h.ph = X.G.ph; const H = X.G.hero.pos, d = hypot(H.x - h.pos.x, H.z - h.pos.z), near = d < 9 && abs(H.y - h.pos.y) < 4, to = face ?? (near ? atan2(H.x - h.pos.x, H.z - h.pos.z) : this.yaw), y0 = h.yaw; h.yaw += clamp(wrap(to - h.yaw), -dt * 2.6, dt * 2.6); h.turnV = wrap(h.yaw - y0) / max(dt, .004); g.free = X.mode === 'scene'; g.line(X.ui.who, X.ui.sp); if (near && !this.seen) { this.seen = 1; g.play('cheer', 1.2); } else if (d > 25) this.seen = 0; if (!g.wp) g.eyeAt = near ? [clamp(wrap(atan2(H.x - h.pos.x, H.z - h.pos.z) - h.yaw), -1.1, 1.1), .1] : null; g.step(dt, h, 0);
  }
  dispose() { this.g.B.dispose(); for (const k in this.g.props) this.g.props[k].dispose(); }
}
// Mrs Ambrose, as in the wood: she rides on her own foot and speaks with her whole neck
export class Snail {
  constructor(X, who = 'ambrose', size = 1) { this.X = X; this.P = new X.Body(X.R, 'ambrose'); this.V = new Voice(who); this.sz = v(size, size, size); this.p = v(0, 0, 0); this.yaw = 0; }
  head(o) { return this.P.at('head', o).add(a.set(0, .24 * this.sz.x, 0)); }
  step(dt, on) {
    const P = this.P, j = P.b, T = this.X.T, V = this.V; P.on = on; if (!on) return; V.step(dt, this.X.ui); P.root.compose(this.p, q.setFromAxisAngle(UP, this.yaw), this.sz); const br = sin(T * 1.7);
    eu(j.neck.q, .04 + br * .03 + V.lean * .22 - V.up * .16 + V.beat.x * .12, V.turn * .3, V.tilt * .8); eu(j.head.q, V.beat.x * .28 + V.nod * .20 - V.up * .06 - V.lean * .12 - .02, V.turn * .4, sin(T * .9) * .04 + V.tilt * 1.8); eu(j.eyeL.q, sin(T * 1.3) * .08 - V.up * .3 - V.beat.x * .3, sin(T * .8) * .12, -.05 - V.up * .15); eu(j.eyeR.q, sin(T * 1.3 + 1) * .08 - V.up * .3 - V.beat.x * .3, sin(T * .8 + .7) * .12, .05 + V.up * .15); eu(j.shell.q, br * .025 - V.lean * .05, 0, sin(T * .85) * .02 - V.tilt * .3); if (j.jaw) { eu(j.jaw.q, V.mouth * .18, 0, 0); const bl = (T * .37) % 1 < .035 ? .9 : 0; eu(j.lidL.q, bl, 0, 0); eu(j.lidR.q, bl, 0, 0); feelers(j, T, V); } eu(j.tail.q, 0, sin(T * 1.2) * .16 + V.beat.x * .5, 0); eu(j.bag.q, V.beat.x * -.3, 0, sin(T * 1.7) * .05); P.flush();
  }
  dispose() { this.P.dispose(); }
}
