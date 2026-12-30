// The map: a sheet of paper that comes rolled up from both sides, unfurls and stays wrinkled. fine: 768 x 432 pieces, else a quarter of them. Rest place of a point: mx to the reader's right, my up, both in meters from the middle
import * as THREE from 'three'; import { COMMON } from '../gfx/shaders.js'; import { mat } from '../gfx/render.js'; import { blob } from '../load.js';
export const SIZE = [1.28, .72];
// uP: its middle; uK: open (0: two rolls side by side, 1: flat); uW: how crumpled it is (1 to .16); uC: the corners that curl back; uJ: a jolt; uF: which way its right, its top and its face look; uS: its size
export const CLOTH = /* glsl */`uniform vec3 uP; uniform float uW,uK,uC,uT,uJ,uS; uniform mat3 uF;
float tri(float x){return abs(fract(x)-.5)*2.-.5;}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
// sharp folds: the highest of many slanted planes, one set over another
float fold(vec2 p){float s=0.,a=.62,f=2.3;p+=.10*vec2(vn(p*3.),vn(p*3.+9.));for(int i=0;i<4;i++){float g=float(i)*2.1+.4;vec2 d=vec2(cos(g),sin(g));float u=tri(dot(p,d)*f+g),v=tri(dot(p,vec2(-d.y,d.x))*f*.73+g*1.7);s+=a*max(u,v);a*=.50;f*=1.7;}return s;}
vec3 cloth(vec2 m,out float cr){
 cr=uW*(1.-.5*smoothstep(.24,.08,length((m-vec2(-.37,-.29))*vec2(.7,1.))));   // less crumpled where a name stands at the edge
 float r=length(m)/.73;
 float f=fold(m*2.2);
 // it stands off and is pulled together where it is crumpled
 float lift=(.046*f+.030+.05*smoothstep(.1,.75,r))*(cr-.16)/.84+.0048*(f+.5)*cr*4.+.004;
 vec2 q=m*mix(1.,.80-.05*sin(m.y*11.),(cr-.16)/.84);q+=.018*(cr-.16)*vec2(vn(m*8.)-.5,vn(m*8.+5.)-.5);
 // three corners stay bent
 for(int i=0;i<3;i++){vec2 d=normalize(i==0?vec2(1.,-.8):i==1?vec2(-1.,.7):vec2(1.,.9));float s=dot(m,d)-(i==0?.60:i==1?.625:.655);if(s>0.){float R=i==1?.030:.036,a=s/R*uC;q+=d*(R*sin(a)/max(.2,uC)-s)*uC;lift+=R*(1.-cos(a))*1.1;}}
 // what is not open yet is rolled up towards the reader, the edge innermost
 vec3 p=vec3(q,lift);float w=mix(.044,.72,uK),s=abs(q.x)-w;if(s>0.){float R=.046,a=s/R,g=q.x<0.?-1.:1.,r=R-.0045*a/6.283+.005*(vn(vec2(q.y*13.,sin(a)*1.5+g))-.5),l=mix(lift,.12*lift,smoothstep(0.,.05,s));p=vec3(g*(w+sin(a)*(r-l)),q.y,R-cos(a)*(r-l));}
 p.z+=uJ*.02*sin(m.x*20.+uT*40.)*r;return uP+uF*(p*uS);}
`;
// the same without the graphics card, for the open sheet lying still: where a point of the drawing (0..1, from the left, from the top) comes to lie. Gives right, up, towards the reader
const { sin, cos, floor, abs, hypot, max, min } = Math, fr = x => x - floor(x), tri = x => abs(fr(x) - .5) * 2 - .5, hs = (x, y) => fr(sin(x * 127.1 + y * 311.7) * 43758.5453), ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const vn = (x, y) => { const i = floor(x), j = floor(y), f = ss(0, 1, x - i), g = ss(0, 1, y - j); return mix(mix(hs(i, j), hs(i + 1, j), f), mix(hs(i, j + 1), hs(i + 1, j + 1), f), g); };
const fold = (x, y) => { let s = 0, a = .62, f = 2.3; const n = .1 * vn(x * 3, y * 3), m = .1 * vn(x * 3 + 9, y * 3 + 9); x += n; y += m; for (let i = 0; i < 4; i++) { const g = i * 2.1 + .4, c = cos(g), d = sin(g); s += a * max(tri((x * c + y * d) * f + g), tri((y * c - x * d) * f * .73 + g * 1.7)); a *= .5; f *= 1.7; } return s; };
export const lies = (u, v, W = .75, C = .75) => {
  const x = (u - .5) * SIZE[0], y = (.5 - v) * SIZE[1], cr = W * (1 - .5 * ss(.24, .08, hypot((x + .37) * .7, y + .29))), r = hypot(x, y) / .73, f = fold(x * 2.2, y * 2.2), q = (cr - .16) / .84, k = mix(1, .8 - .05 * sin(y * 11), q), o = [x * k + .018 * (cr - .16) * (vn(x * 8, y * 8) - .5), y * k + .018 * (cr - .16) * (vn(x * 8 + 5, y * 8 + 5) - .5), (.046 * f + .03 + .05 * ss(.1, .75, r)) * q + .0048 * (f + .5) * cr * 4 + .004];
  [[1, -.8, .6, .036], [-1, .7, .625, .03], [1, .9, .655, .036]].forEach(([a, b, d, R]) => { const l = hypot(a, b), s = (x * a + y * b) / l - d; if (s > 0) { const n = s / R * C, t = (R * sin(n) / max(.2, C) - s) * C; o[0] += a / l * t; o[1] += b / l * t; o[2] += R * (1 - cos(n)) * 1.1; } }); return o;
};
export const makePaper = (R, fine = true) => {
  const u = { uP: { value: new THREE.Vector3() }, uW: { value: .75 }, uK: { value: 0 }, uC: { value: 0 }, uT: { value: 0 }, uJ: { value: 0 }, uS: { value: .5 }, uE: { value: 1 }, uF: { value: new THREE.Matrix3() }, uM: { value: null } };
  const g = new THREE.PlaneGeometry(...SIZE, ...(fine ? [768, 432] : [384, 216]));
  const m = new THREE.Mesh(g, mat(COMMON + CLOTH + `out vec3 vP; out vec2 u; out float vC; void main(){u=uv;vec3 p=cloth(position.xy,vC);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    // its own light, the same in every place and at night: from the left, low, so that the wrinkles show. uE: what the place's exposure is evened out with
    COMMON + `uniform sampler2D uM; uniform mat3 uF; uniform float uE; in vec3 vP; in vec2 u; in float vC; out vec4 o; void main(){vec3 V=normalize(uCam-vP),N=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(N,V)<0.)N=-N;
 vec3 a=gl_FrontFacing?texture(uM,u).rgb:vec3(.86,.80,.66)*(.94+.1*texture(uNoise,u*2.).r);a*=a;N=N*uF;
 float nl=dot(N,normalize(vec3(-.84,.24,.49)));vec3 c=a*(vec3(1.,.73,.43)*3.74*(max(nl,0.)+max(-nl,0.)*.35)+vec3(.53,.68,1.19)*(.85+.15*N.y)*mix(1.,.8,vC));o=vec4(c*uE,0.);}`, { side: THREE.DoubleSide, uniforms: u }));
  m.frustumCulled = false; m.visible = false; R.scene.add(m);
  // the drawings that may be on it, each fetched once
  let gone = false, on = null; const got = {}, fetch_ = n => got[n] ??= blob(n).then(async b => { const q = await createImageBitmap(b, { imageOrientation: 'flipY' }); if (gone) return q.close(); const t = new THREE.Texture(q); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; R.r.initTexture(t); return got[n].t = t; }).catch(e => console.error(e));
  const sheet = n => { on = n; const p = fetch_(n); if (p.t) u.uM.value = p.t; else p.then(t => { if (on === n && t) u.uM.value = t; }); };
  return { m, u, sheet, drop() { gone = true; R.scene.remove(m); g.dispose(); m.material.dispose(); for (const k in got) { got[k].t?.image?.close?.(); got[k].t?.dispose(); } } };
};
