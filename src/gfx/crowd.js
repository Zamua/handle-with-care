// Hundreds of people who only pass by. Each kind of person plays a few things once, at the start (walk, stand, talk, sit), and every picture of that is written down as bones in a texture;
// the graphics chip then plays it for each of them. Who comes close enough to matter is somebody else's job (folk.js).
import * as THREE from 'three'; import { HobGfx } from './hobgfx.js'; import { models, look } from './model.js'; import { mat } from './render.js'; import { FAR } from './crowd_town.js'; import { SKIN_V, SKIN_F } from './charshade.js'; import { DEPTH_SKIN_V, DEPTH_F, U } from './shaders.js'; import { C, pose, blend } from './moves.js'; import { coarse } from './coarse.js';
const { sin, cos, PI, max, min, floor, hypot, abs } = Math, TAU = PI * 2, KEYS = ['iA', 'iB', 'iC', 'iX', 'iF'], F = 24, X = pose();
export const CLIPS = { walk: { len: 1.0, v: 1.35 }, stand: { len: 4 }, talk: { len: 3.2 }, sit: { len: 4 }, look: { len: 4 } }, NAMES = Object.keys(CLIPS);
// where a corner goes: between two pictures of the clip. iF: first row, how many rows, where in the clip, rounds per second
const BONES = `uniform highp sampler2D uClip; in vec4 iF; void rows(int j,out vec4 a,out vec4 b,out vec4 c){float t=fract(iF.z+uTime*iF.w)*iF.y;int r=int(iF.x+.5),n=int(iF.y+.5),p=int(t)%n,q=(p+1)%n;float k=fract(t);a=mix(texelFetch(uClip,ivec2(j,r+p),0),texelFetch(uClip,ivec2(j,r+q),0),k);b=mix(texelFetch(uClip,ivec2(j+1,r+p),0),texelFetch(uClip,ivec2(j+1,r+q),0),k);c=mix(texelFetch(uClip,ivec2(j+2,r+p),0),texelFetch(uClip,ivec2(j+2,r+q),0),k);}`;
// two bones to a corner are enough from three metres on
const LOOP = 'for(int k=0;k<4;k++){int j=int(bi[k]+.5)*3;float w=bw[k];a+=uBones[j]*w;b+=uBones[j+1]*w;c+=uBones[j+2]*w;}', TWO = 'float s_=0.;for(int k=0;k<2;k++){vec4 d,e,f;rows(int(bi[k]+.5)*3,d,e,f);float w=bw[k];s_+=w;a+=d*w;b+=e*w;c+=f*w;}a/=s_;b/=s_;c/=s_;';
const crowdV = (s, n, time) => { const o = s(n).replace(new RegExp(`uniform vec4 uBones\\[${n * 3}\\];`), (time ? 'uniform float uTime;' : '') + BONES).replace(LOOP, TWO); if (o.includes('uBones')) throw new Error('crowd: the body shader has changed'); return o; };
export class Crowd {
  // kinds: names of people; most: how many of one kind may be in the picture
  constructor(R, kinds, most = 90) {
    this.R = R; this.most = most; this.sets = kinds.filter(k => models[k]).map(k => this.record(k)); this.by = Object.fromEntries(this.sets.map(s => [s.name, s]));
  }
  record(name) {
    const R = this.R, g = new HobGfx(R, name), M = g.B.M, n = M.bones.length, rows = F * NAMES.length, D = new Float32Array(n * 3 * rows * 4), P = new THREE.Vector3(), h = { pos: P, vel: new THREE.Vector3(), yaw: 0, st: 'ground', kind: 'fall', jumps: 0, tAir: 0, landV: 0, inv: 0, turnV: 0 }, S = g.S, hip = g.b.hips.r.y; g.me = 'me'; let clip = 'stand'; g.quiet = true;
    g.stance = A => { if (clip === 'sit') { X.set(A); X[C.hy] = (.49 - hip) / S; X[C.hz] = -.02; X[C.rx] = -.06; X[C.sx] = .10; for (const [s, k] of [['L', 1], ['R', -1]]) { X[C[s].fz] = .30 + k * .03; X[C[s].fx] = .03; X[C[s].fk] = .15; X[C[s].fw] = .15; X[C[s].fy] = X[C[s].fp] = 0; X[C[s].ay] = -.55; X[C[s].az] = .62; X[C[s].cu] = .35; } blend(A, X, 1); } };
    NAMES.forEach((c, ci) => {
      const q = CLIPS[c]; clip = c; P.set(0, 0, 0); g.watch?.(c === 'look' ? new THREE.Vector3(0, 11, 8) : null); h.vel.set(0, 0, q.v || 0); g.line(c === 'talk' ? 'me' : null, c === 'talk' ? { text: 'x'.repeat(60) } : null); const run = dt => { P.z += h.vel.z * dt; g.step(dt, h, 0); }; for (let i = 0; i < 90; i++) run(1 / 60);
      // a round of walking is found by its own gait, so that the end fits the start
      let len = q.len; if (q.v) { const f0 = g.ph; let t = 0; while (t < 3) { const was = g.ph; run(1 / 240); t += 1 / 240; if (t > .3 && (was - f0) % 1 > .5 && ((g.ph - f0) % 1 + 1) % 1 < .5) break; } len = t; if (t >= 3) len = q.len; this.pace = q.v; } q.at = q.at || {}; q.at[name] = len;
      for (let f = 0; f < F; f++) { const U = g.B.u.uBones.value; for (let j = 0; j < n * 3; j++) { const o = ((ci * F + f) * n * 3 + j) * 4; D[o] = U[j].x; D[o + 1] = U[j].y; D[o + 2] = U[j].z; D[o + 3] = U[j].w - (j % 3 === 2 ? P.z : 0); } const step = len / F; for (let i = 0; i < 4; i++) run(step / 4); }
      if (!q.v) { const w = F / 5 | 0; for (let f = F - w; f < F; f++) { const k = (f - F + w + 1) / (w + 1); for (let j = 0; j < n * 12; j++) { const o = (ci * F + f) * n * 12 + j, z = ci * F * n * 12 + j; D[o] += (D[z] - D[o]) * k; } } }        // standing about ends where it began
    });
    const T = new THREE.DataTexture(D, n * 3, rows, THREE.RGBAFormat, THREE.FloatType); T.needsUpdate = true; const u = { ...Object.fromEntries(Object.entries(g.B.u).filter(([k]) => k !== 'uBones')), uClip: { value: T } }, I = o => ({ ...o, defines: { ...o.defines, INST: 1 } });
    const lk = look(R, M, u), m = mat(crowdV(SKIN_V, n), SKIN_F, I(lk)), mf = M.rest ? mat(FAR(crowdV(SKIN_V, n)), SKIN_F, { uniforms: lk.uniforms, defines: { INST: 1 } }) : m, d = mat(crowdV(DEPTH_SKIN_V, n, true), DEPTH_F, { uniforms: u, side: THREE.DoubleSide, defines: { INST: 1 } }), lods = M.L.slice(1).sort((a, b) => b.index.count - a.index.count);
    const L = [lods[0], lods.at(-1), coarse(lods.at(-1), M.bones)].map((src, i) => { const G = new THREE.InstancedBufferGeometry(); for (const k in src.attributes) G.setAttribute(k, src.attributes[k]); G.setIndex(src.index); G.instanceCount = 0; const A = KEYS.map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.most * 4), 4); a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(k, a); return a; }), o = new THREE.Mesh(G, i ? mf : m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.visible = false; R.scene.add(o); if (i === 0) R.addCaster(o, d); return { G, A, o, n: 0 }; });
    for (const k in g.props) g.props[k].dispose?.(); g.B.dispose(); return { name, L, m, d, T, S, mf, tall: M.box?.max.y || g.b.head.r.y * 1.28 };
  }
  begin() { for (const s of this.sets) for (const l of s.L) l.n = 0; this.all = 0; }
  static clear = null;   // { p, r }: a film is shot there, nobody stands in it
  // one of them: kind, where, which way he looks, what he does, where in it he is (0..1), how fast, tint
  add(s, x, y, z, yaw, clip, off, pace, size, tint) {
    const q = Crowd.clear; if (q && hypot(x - q.p.x, z - q.p.z) < q.r) return;
    const c = this.R.cam.position, d = hypot(x - c.x, y - c.y, z - c.z), vis = this.way(x, z, c); if (vis < .02) return; const small = this.R.qn === 'low' || this.R.qn === 'least'; if (d > (small ? 95 : 150)) return; const f = this.fr, b = this.ball; b.center.set(x, y + .8, z); if (d > 14 && (f && !f.intersectsSphere(b) || this.hid?.point(x, y + 1.3, z))) return;
    const l = s.L[d > (small ? 24 : 45) ? 2 : d > (small ? 9 : 22) ? 1 : 0]; if (l.n >= this.most) return; const i = l.n++ * 4, ci = NAMES.indexOf(clip), cy = cos(yaw) * size, sy = sin(yaw) * size, [A, B, E, Q, K] = l.A.map(a => a.array); A[i] = cy; A[i + 1] = 0; A[i + 2] = sy; A[i + 3] = x; B[i] = 0; B[i + 1] = size; B[i + 2] = 0; B[i + 3] = y; E[i] = -sy; E[i + 1] = 0; E[i + 2] = cy; E[i + 3] = z; Q[i] = tint[0]; Q[i + 1] = tint[1]; Q[i + 2] = tint[2]; Q[i + 3] = vis; K[i] = ci * F; K[i + 1] = F; K[i + 2] = off; K[i + 3] = pace / CLIPS[clip].at[s.name]; this.all++;
  }
  // whoever stands between the camera and him, or right in front of it, is left out whole: 0 gone, 1 there
  way(x, z, c) { const h = U.uHero.value; if (h.w < -.5) return 1; const bx = h.x - c.x, bz = h.z - c.z, L = hypot(bx, bz), qx = x - c.x, qz = z - c.z, d = hypot(qx, qz); const g = U.uFoe.value, w = max(0, g.w); let k = max(0, min(1, (d - 1.5 - 1.7 * w) / .8)); if (w > .01) { /* nor before the boss */ const fx = g.x - c.x, fz = g.z - c.z, F = hypot(fx, fz) || 1, t = (qx * fx + qz * fz) / F; if (t > -.5 && t < min(F - 5, 13)) k = min(k, max(1 - w, min(1, (abs(qx * fz - qz * fx) / F - .9 - t * .09) / .4))); } if (L > .5 && L < 12) { const t = (qx * bx + qz * bz) / L; if (t > -.5 && t < L - .7) k = min(k, max(0, min(1, (abs(qx * bz - qz * bx) / L - .55) / .4))); } return k; }
  get fr() { return this.R.fr; } get ball() { return this.b_ ??= new THREE.Sphere(new THREE.Vector3(), 1.3); }
  end() { for (const s of this.sets) for (const l of s.L) { l.G.instanceCount = l.n; l.o.visible = l.n > 0; if (l.n) for (const a of l.A) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * 4); a.needsUpdate = true; } } }
  dispose() { for (const s of this.sets) { for (const l of s.L) { this.R.scene.remove(l.o); this.R.dropCaster(l.o); l.G.dispose(); } s.m.dispose(); s.mf.dispose(); s.d.dispose(); s.T.dispose(); } }
}
