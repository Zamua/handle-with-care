// Smoke, dust and fire that were simulated once (bake/fx_sim.py) and are played back as pictures.
// A picture knows how much light comes through from each of six sides, so the clouds are lit by the sun, the sky and every lamp near them.
import * as THREE from 'three'; import { mat, PRE } from './render.js'; import { COMMON, SHADOW, U } from './shaders.js'; import BOOKS from './books.json'; import { sent } from './world.js';
export { BOOKS }; const NAMES = Object.keys(BOOKS), tex = {}, blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
export const BOOK_FILES = NAMES.map(n => `fx_${n}.webp`);
const slot = i => (tex[i] ??= [{ value: blank }, { value: blank }]);
// eight grey panes become two pictures of four channels. Phones take half the size
export async function loadBooks(R, blobs) {
  const half = R.qn === 'low' || R.qn === 'least';
  await Promise.all(blobs.map(async (b, i) => {
    const im = await createImageBitmap(b, { colorSpaceConversion: 'none' }), w = im.width / 4, h = im.height / 2, W = half ? w >> 1 : w, H = half ? h >> 1 : h, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; const D = [new Uint8Array(W * H * 4), new Uint8Array(W * H * 4)];
    for (let k = 0; k < 8; k++) { x.drawImage(im, k % 4 * w, (k >> 2) * h, w, h, 0, 0, W, H); const p = x.getImageData(0, 0, W, H).data, d = D[k >> 2]; for (let j = 0, o = k & 3; j < p.length; j += 4) d[j + o] = p[j]; } im.close();
    slot(i).forEach((u, k) => { const t = new THREE.DataTexture(D[k], W, H); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; R.r.initTexture(sent(t)); if (u.value !== blank) u.value.dispose(); u.value = t; });
  }));
}
const Z = NAMES.map(n => { const z = BOOKS[n].z; return z.map(q => new THREE.Vector4(...q, 0)); });
const V = `${COMMON}${SHADOW}
uniform vec4 uZ0[${Z[0].length}],uZ1[${Z[1].length}];
in vec4 iP; in vec4 iC; in vec4 iS; in vec4 iH; out vec2 uA; out vec2 uB; out vec2 vU; flat out vec4 kF; flat out vec4 kC; flat out vec4 kH; flat out vec3 l0; flat out vec3 l1; flat out vec3 l2; flat out vec3 l3; flat out vec3 l4; flat out vec3 l5; flat out vec3 vHz; flat out vec3 vTr;
vec4 at(int b,int i){return b==0?uZ0[i]:uZ1[i];}
void main(){int b=int(iS.x+.5);int n=b==0?${Z[0].length}:${Z[1].length};float f=clamp(iS.z,0.,1.)*float(n-1);int i=int(min(f,float(n-2)));float m=f-float(i);vec4 a=at(b,i),c=at(b,i+1),q=mix(a,c,m);float mir=iS.w;
 vec2 d=q.xy+position.xy*q.z;uA=(d-a.xy)/a.z;uB=(d-c.xy)/c.z;vU=d;kF=vec4(float(i),m,float(b),0.);kC=iC;kH=iH;
 vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),z=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);float cs=cos(iS.y),sn=sin(iS.y);vec3 X=(r*cs+u*sn)*mir,Y=u*cs-r*sn;
 vec3 o=iP.xyz,P=o+(X*d.x+Y*d.y)*iP.w,O=o+(X*q.x+Y*q.y)*iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 float sh=shadowAt(O+uSun*iP.w*.3,uSun,1.);vec3 S=uSunCol*sh*.42;vec3 e[6];e[0]=X;e[1]=-X;e[2]=Y;e[3]=-Y;e[4]=z;e[5]=-z;vec3 l[6];for(int j=0;j<6;j++){float k=max(dot(e[j],uSun),0.);l[j]=S*k*k+mix(uGnd*1.5,mix(uHor,uZen,.5),e[j].y*.5+.5)*.32;}
 for(int j=0;j<LAMPS;j++){if(j>=uLampN)break;vec4 L=uLampP[j];vec3 v=L.xyz-O;float d2=dot(v,v),R2=L.w*L.w;if(d2<R2){v/=sqrt(d2)+iP.w*.4;vec3 g=uLampC[j]*sq(1.-d2/R2)/(1.+d2*.35)*.8;for(int s=0;s<6;s++){float k=max(dot(e[s],v),0.);l[s]+=g*(k*k+.04);}}}
 l0=l[0];l1=l[1];l2=l[2];l3=l[3];l4=l[4];l5=l[5];vHz=air(vec3(0.),O);vTr=air(vec3(1.),O)-vHz;}`;
const Fr = `${COMMON}
uniform sampler2D uT0,uT1,uT2,uT3; in vec2 uA; in vec2 uB; in vec2 vU; flat in vec4 kF; flat in vec4 kC; flat in vec4 kH; flat in vec3 l0; flat in vec3 l1; flat in vec3 l2; flat in vec3 l3; flat in vec3 l4; flat in vec3 l5; flat in vec3 vHz; flat in vec3 vTr; out vec4 o;
void cell(sampler2D s,sampler2D t,vec2 u,float f,float c,out vec4 a,out vec4 b){vec2 q=clamp(vec2(u.x,-u.y),-.985,.985)*.5+.5;vec2 p=(vec2(mod(f,c),floor(f/c))+q)/c;a=texture(s,p);b=texture(t,p);if(max(abs(u.x),abs(u.y))>1.)b.ba=vec2(0.);}
void main(){vec4 a,b,c,d;float i=kF.x;vec2 w=(texture(uNoise,vU*.55+kH.w).rg-.5)*.05;vec2 A=uA+w,B=uB+w;
 if(kF.z<.5){cell(uT0,uT1,A,i,${BOOKS[NAMES[0]].cols}.,a,b);cell(uT0,uT1,B,i+1.,${BOOKS[NAMES[0]].cols}.,c,d);}else{cell(uT2,uT3,A,i,${BOOKS[NAMES[1]].cols}.,a,b);cell(uT2,uT3,B,i+1.,${BOOKS[NAMES[1]].cols}.,c,d);}
 a=mix(a,c,kF.y);b=mix(b,d,kF.y);float al=b.b,h=b.a*kH.r;
 vec3 q=kC.rgb*(l0*a.r+l1*a.g+l2*a.b+l3*a.a+l4*b.r+l5*b.g);q=(q*vTr+vHz)*al;
 float k=h*h*6.;vec3 fire=kH.g<.5?vec3(1.9*k,k*(.10+.44*smoothstep(.2,1.,h)*h),k*(.008+.22*smoothstep(.55,1.05,h)*h)):kC.rgb*k*1.6+vec3(k*.8)*smoothstep(.5,1.,h);
 al=clamp(al*kC.a,0.,1.);o=vec4(min(q*min(kC.a,1.)+fire*kH.b*vTr,vec3(28.)),al);if(al+k<.004||!(o.r+o.g+o.b<1e4))discard;}`;
export class Clouds {
  constructor(R, n = 180) {
    this.n = n; const G = this.G = new THREE.InstancedBufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); G.setIndex([0, 1, 2, 0, 2, 3]); this.a = ['iP', 'iC', 'iS', 'iH'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(k, a); return a; });
    const s0 = slot(0), s1 = slot(1), m = this.mesh = new THREE.Mesh(G, mat(V, Fr, { extra: PRE, soft: .45, side: THREE.DoubleSide, depthWrite: false, uniforms: { uZ0: { value: Z[0] }, uZ1: { value: Z[1] }, uT0: s0[0], uT1: s0[1], uT2: s1[0], uT3: s1[1] } })); m.frustumCulled = false; m.renderOrder = 60; R.scene.add(m); this.L = []; G.instanceCount = 0;
  }
  // book 0 fire and smoke, 1 dust. size: half the width of the whole sheet in metres, wait: seconds before it starts, from/to: which part of the book is played, hot: how much of the fire shows, own: fire in its own colour
  add(o) { if (this.L.length >= this.n) this.L.shift(); this.L.push({ book: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, drag: 0, size: 1, grow: 0, rot: 0, mir: Math.random() < .5 ? -1 : 1, c: [.5, .5, .5], a: 1, hot: 1, own: 0, glow: 5, wait: 0, t: 0, life: 1, from: 0, to: 1, seed: Math.random() * 9, ...o }); }
  step(dt, cam) {
    const L = this.L; let j = 0; for (const p of L) { if (p.wait > 0) { p.wait -= dt; L[j++] = p; continue; } p.t += dt; if (p.t >= p.life) continue; L[j++] = p; const f = p.drag ? Math.exp(-p.drag * dt) : 1; p.vx *= f; p.vy *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.d = (p.x - cam.x) ** 2 + (p.y - cam.y) ** 2 + (p.z - cam.z) ** 2; } L.length = j; L.sort((a, b) => b.d - a.d);
    const [P, C, S, H] = this.a.map(x => x.array); let i = 0; for (const p of L) { if (p.wait > 0) continue; const k = i * 4, q = p.t / p.life, e = p.ease ? 1 - (1 - q) ** p.ease : q, near = Math.min(1, Math.max(0, (Math.sqrt(p.d) - .6) / Math.max(1.6, p.size * (1 + p.grow * q) * 2.2) /* a big one right before the lens would fill the whole picture */)); if (p.a * near < .02 && !(p.hot && p.book === 0)) continue; /* hardly to be seen, and right before the lens the dearest of all */ i++; P[k] = p.x; P[k + 1] = p.y; P[k + 2] = p.z; P[k + 3] = p.size * (1 + p.grow * q); C[k] = p.c[0]; C[k + 1] = p.c[1]; C[k + 2] = p.c[2]; C[k + 3] = p.a * near * Math.min(1, (1 - q) * 4); S[k] = p.book; S[k + 1] = p.rot; S[k + 2] = p.from + (p.to - p.from) * e; S[k + 3] = p.mir; H[k] = p.hot; H[k + 1] = p.own; H[k + 2] = p.glow; H[k + 3] = p.seed; }
    this.G.instanceCount = i; this.mesh.visible = i > 0; for (const a of this.a) { a.clearUpdateRanges(); a.addUpdateRange(0, i * 4); a.needsUpdate = true; }
  }
}
