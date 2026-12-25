// A baked place (bake/worldkit.py): pictures of surfaces, chunks of stone, light in the corners, light in the air.
import * as THREE from 'three';
import { U, WORLD_V, WORLD_F, DEPTH_WORLD_V, DEPTH_F, COMMON, LIGHT, SHADOW } from './shaders.js';
import { mat } from './render.js';
const img = b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
const pixels = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, im.width, im.height).data; im.close(); c.width = c.height = 1; return d; };
export async function loadSurfaces(R, a, b, c, noise) {
  const [A, B, C, N] = (await Promise.all([a, b, c, noise].map(img))).map(pixels), S = 512, W = 2048, tA = new Uint8Array(S * S * 64), tB = new Uint8Array(S * S * 64);
  for (let l = 0; l < 16; l++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const s = (((l >> 2) * S + S - 1 - y) * W + (l & 3) * S + x) * 4, t = ((l * S + y) * S + x) * 4; tA[t] = A[s]; tA[t + 1] = A[s + 1]; tA[t + 2] = A[s + 2]; tA[t + 3] = C[s + 1]; tB[t] = B[s]; tB[t + 1] = B[s + 1]; tB[t + 2] = B[s + 2]; tB[t + 3] = C[s]; }
  const mk = d => { const t = new THREE.DataArrayTexture(d, S, S, 16); t.format = THREE.RGBAFormat; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.anisotropy = R.q.aniso; t.needsUpdate = true; R.r.initTexture(t); t.image.data = null; return t; }; U.uTexA.value = mk(tA); U.uTexB.value = mk(tB);
  const n = new THREE.DataTexture(new Uint8Array(N), 512, 512, THREE.RGBAFormat); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.minFilter = THREE.LinearMipmapLinearFilter; n.magFilter = THREE.LinearFilter; n.generateMipmaps = true; n.needsUpdate = true; U.uNoise.value = n;
}
export function readWorld(buf) { const n = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n; return { J, arr: (T, [at, len]) => new T(buf, o + at, len) }; }
export class WorldGfx {
  constructor(R, W) {
    this.R = R; const { J, arr } = W; this.mats = [mat(WORLD_V, WORLD_F, { defines: { FADE: 1 } }), mat(WORLD_V, WORLD_F, { side: THREE.DoubleSide, defines: { FADE: 1 } })]; const D = mat(DEPTH_WORLD_V, DEPTH_F, { side: THREE.DoubleSide }); this.chunks = [];
    for (const c of J.chunks) {
      const G = new THREE.BufferGeometry(), P = new THREE.InterleavedBuffer(arr(Uint16Array, c.p), 4), N = new THREE.InterleavedBuffer(arr(Int8Array, c.nn), 4); G.setAttribute('position', new THREE.InterleavedBufferAttribute(P, 3, 0, true)); G.setAttribute('layer', new THREE.InterleavedBufferAttribute(P, 1, 3, false)); G.setAttribute('normal', new THREE.InterleavedBufferAttribute(N, 3, 0, true)); G.setAttribute('glow', new THREE.InterleavedBufferAttribute(N, 1, 3, true));
      G.setAttribute('uv', new THREE.BufferAttribute(arr(Int16Array, c.uv), 2, true)); G.setAttribute('tint', new THREE.BufferAttribute(arr(Uint8Array, c.c), 4, true)); G.setAttribute('gi', new THREE.BufferAttribute(arr(Uint8Array, c.g), 4, true)); G.setIndex(new THREE.BufferAttribute(arr(c.big ? Uint32Array : Uint16Array, c.i), 1));
      const h = [0, 1, 2].map(k => (c.hi[k] - c.lo[k]) / c.e / 2); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(...h), Math.hypot(...h)); const m = new THREE.Mesh(G, this.mats[c.leaf]); m.scale.setScalar(c.e); m.position.set(...c.lo); m.updateMatrixWorld(); m.matrixAutoUpdate = false; R.scene.add(m); if (!c.far) R.addCaster(m, D); m.userData.tower = c.tower; this.chunks.push(m);
    }
    const p = J.probe, t = new THREE.Data3DTexture(arr(Uint8Array, p.d), ...p.n); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; U.uProbe.value = t; U.uProbeLo.value.set(...p.lo); U.uProbeSz.value.set(...p.n.map(x => x * p.cell)); this.probe = t;
  }
  dispose() { for (const m of this.chunks) { this.R.scene.remove(m); this.R.dropCaster(m); m.geometry.dispose(); } this.mats.forEach(m => m.dispose()); this.probe.dispose(); }
}
// the sea: small waves, sky in it, foam where it is shallow
export async function makeSea(R, depth, box, o = {}) {
  const d = pixels(await img(depth)), n = Math.round(Math.sqrt(d.length / 4)), a = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) a[i] = d[i * 4]; const t = new THREE.DataTexture(a, n, n, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const p = [], ix = [], nr = 40, na = 64; for (let i = 0; i <= nr; i++) { const r = i ? 4 * Math.pow(1.17, i) - 3 : 0; for (let j = 0; j < na; j++) { const f = j / na * 6.28318; p.push(Math.sin(f) * r, 0, Math.cos(f) * r); } } for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const q = i * na + j, s = i * na + (j + 1) % na; ix.push(q, q + na, s, s, q + na, s + na); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix);
  const m = new THREE.Mesh(G, mat(COMMON + `uniform vec4 uBox;out vec3 vP;void main(){vec3 p=position;p.xz+=floor(uCam.xz/4.)*4.;float t=uTime;float k=exp(-length(position.xz)*.012);p.y+=k*(sin(p.x*.35+t*1.1)*.07+sin(p.z*.27+p.x*.13+t*.9)*.08);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, COMMON + SHADOW + /* glsl */`uniform sampler2D uDeep; uniform vec4 uBox; uniform vec3 uShal,uDark; in vec3 vP; out vec4 o;
vec2 slope(vec2 p){float t=uTime;vec2 s=vec2(0.);s+=(texture(uNoise,p*.031+vec2(t*.011,t*.006)).rg-.5)*1.0;s+=(texture(uNoise,p*.083-vec2(t*.017,-t*.012)).gb-.5)*.8;s+=(texture(uNoise,p*.27+vec2(-t*.03,t*.041)).br-.5)*.5;return s;}
void main(){vec3 V=uCam-vP;float d=length(V);V/=d;vec2 s=slope(vP.xz)*mix(.55,.16,smoothstep(20.,260.,d));vec3 N=normalize(vec3(s.x,1.,s.y));vec2 q=(vP.xz-uBox.xy)/(uBox.zw-uBox.xy);float h=(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)?texture(uDeep,q+s*.0015).r*8.-7.:-7.;float dp=max(0.,-h);
 float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 r=reflect(-V,N);r.y=abs(r.y)+.02;vec3 sky=skyBase(normalize(r));float sh=shadowAt(vP,vec3(0.,1.,0.),1.);
 vec3 body=mix(uShal,uDark,1.-exp(-dp*.55))*(.35+.65*sh)*(luma(uSunCol)*.22+.25);body+=uShal*.35*smoothstep(.05,.5,s.x+s.y)*exp(-d*.01);vec3 c=mix(body,sky,F*.9);vec3 H=normalize(V+uSun);c+=uSunCol*pow(max(dot(N,H),0.),mix(420.,140.,smoothstep(10.,200.,d)))*3.*sh;
 float w=texture(uNoise,vP.xz*.11+uTime*.012).r*.6+texture(uNoise,vP.xz*.37-uTime*.02).g*.4;float line=sin(dp*5.-uTime*1.3+w*5.)*.5+.5;float f=smoothstep(1.15,.0,dp)*smoothstep(.40,.62,w*.75+line*.35)+smoothstep(.22,.0,dp);c=mix(c,(uSunCol*sh*.26+ambientSky())*.95,clamp(f,0.,1.)*.85);
 o=vec4(air(c,vP),0.);}`.replace('void main(){vec3 V', 'vec3 ambientSky(){return mix(uHor,uZen,.4);}\nvoid main(){vec3 V'), { uniforms: { uDeep: { value: t }, uBox: { value: new THREE.Vector4(...box) }, uShal: { value: new THREE.Vector3(...(o.shallow || [.10, .52, .50])) }, uDark: { value: new THREE.Vector3(...(o.deep || [.010, .13, .20])) } } })); m.frustumCulled = false; m.renderOrder = 5; R.scene.add(m); return m;
}
