// The map: a ball of paper that is pulled open and stays wrinkled. fine: 768 x 432 pieces, else a quarter of them. Rest place of a point: mx to the reader's right, my up, both in meters from the middle
import * as THREE from 'three'; import { WINSUN, INSUN } from './cab.js'; import { COMMON, SHADOW } from '../gfx/shaders.js'; import { mat } from '../gfx/render.js'; import { blob } from '../load.js';
export const SIZE = [1.28, .72];
// uP: middle on the wall, uB: middle of the ball and its turn; uK: open (0 ball, 1 on the wall); uW.x: how crumpled the open sheet is (1 to .16); uC: the corner that curls back; uJ: a jolt; uF: which way its right, its top and its face look; uS: its size
export const CLOTH = /* glsl */`uniform vec3 uP,uB; const float uB1=.86; uniform vec4 uW; uniform float uK,uC,uT,uJ,uS; uniform mat3 uF;
float tri(float x){return abs(fract(x)-.5)*2.-.5;}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
// sharp folds: the highest of many slanted planes, one set over another
float fold(vec2 p){float s=0.,a=.62,f=2.3;p+=.10*vec2(vn(p*3.),vn(p*3.+9.));for(int i=0;i<4;i++){float g=float(i)*2.1+.4;vec2 d=vec2(cos(g),sin(g));float u=tri(dot(p,d)*f+g),v=tri(dot(p,vec2(-d.y,d.x))*f*.73+g*1.7);s+=a*max(u,v);a*=.50;f*=1.7;}return s;}
vec3 cloth(vec2 m,out float cr){
 cr=uW.x*(1.-.5*smoothstep(.24,.08,length((m-vec2(-.37,-.29))*vec2(.7,1.))));   // less crumpled where a name stands at the edge
 float r=length(m)/.73,k=smoothstep(0.,1.,clamp(uK*1.7-.7*r,0.,1.));
 float f=fold(m*2.2);
 // on the wall: what is not wiped yet stands off and is pulled together
 float lift=(.046*f+.030+.05*smoothstep(.1,.75,r))*(cr-.16)/.84+.0048*(f+.5)*cr*4.+.004;
 vec2 q=m*mix(1.,.80-.05*sin(m.y*11.),(cr-.16)/.84);q+=.018*(cr-.16)*vec2(vn(m*8.)-.5,vn(m*8.+5.)-.5);
 // three corners stay bent
 for(int i=0;i<3;i++){vec2 d=normalize(i==0?vec2(1.,-.8):i==1?vec2(-1.,.7):vec2(1.,.9));float s=dot(m,d)-(i==0?.60:i==1?.625:.655);if(s>0.){float R=i==1?.030:.036,a=s/R*uC;q+=d*(R*sin(a)/max(.2,uC)-s)*uC;lift+=R*(1.-cos(a))*1.1;}}
 vec3 flat_=uF*(vec3(q.x,q.y,lift+uJ*.02*sin(m.x*20.+uT*40.)*r)*uS);
 // the ball
 float th=m.x/1.28*9.4,ph=m.y/.72*2.9;float R=.082+.030*f+.018*(vn(m*14.)-.5);vec3 b=vec3(cos(ph)*cos(th),sin(ph)*.9,cos(ph)*sin(th))*R;
 float c=cos(uT*.6),s_=sin(uT*.6);b.xy=mat2(c,s_,-s_,c)*b.xy;
 cr=mix(1.,cr,k);return mix(uB+uF*(b*uB1),uP+flat_,k);}
`;
export const makePaper = (R, fine = true) => {
  const u = { uP: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uW: { value: new THREE.Vector4() }, uK: { value: 0 }, uC: { value: 0 }, uT: { value: 0 }, uJ: { value: 0 }, uS: { value: .56 }, uF: { value: new THREE.Matrix3() }, uM: { value: null }, uVan: { value: new THREE.Vector3() }, uInS: { value: INSUN } };
  const g = new THREE.PlaneGeometry(...SIZE, ...(fine ? [768, 432] : [384, 216]));
  const m = new THREE.Mesh(g, mat(COMMON + CLOTH + `out vec3 vP; out vec2 u; out float vC; void main(){u=uv;vec3 p=cloth(position.xy,vC);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    COMMON + SHADOW + WINSUN + `uniform sampler2D uM; in vec3 vP; in vec2 u; in float vC; out vec4 o; void main(){vec3 V=normalize(uCam-vP),N=normalize(cross(dFdx(vP),dFdy(vP)));if(dot(N,V)<0.)N=-N;
 vec3 a=gl_FrontFacing?texture(uM,u).rgb:vec3(.86,.80,.66)*(.94+.1*texture(uNoise,u*2.).r);a*=a;
 vec3 S=vec3(-uInS.x,uInS.y,-uInS.z);float sh=winSun(vP),nl=dot(N,S);vec3 amb=mix(uGnd+uHor*.18,mix(uHor,uZen,.45),N.y*.5+.5);
 // thin paper: some of the sun comes through from behind
 vec3 c=a*(uSunCol*(max(nl,0.)+max(-nl,0.)*.35)*sh*.48+amb*mix(1.,.80,vC)*1.35);o=vec4(air(c,vP),0.);}`, { side: THREE.DoubleSide, uniforms: u }));
  m.frustumCulled = false; m.visible = false; R.scene.add(m); R.addCaster(m, mat(COMMON + CLOTH + `void main(){float c;vec3 p=cloth(position.xy,c);p-=uF*vec3(0.,0.,.016);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, `precision highp float; out vec4 o; void main(){o=vec4(1.);}`, { side: THREE.DoubleSide, uniforms: u }));
  let gone = false; blob('vanmap.webp').then(async b => { const q = await createImageBitmap(b, { imageOrientation: 'flipY' }); if (gone) return q.close(); const t = new THREE.Texture(q); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; u.uM.value = t; R.r.initTexture(t); }).catch(e => console.error(e));
  return { m, u, drop() { gone = true; const D = R.casters.find(c => c[0] === m)?.[2]; R.dropCaster(m); R.scene.remove(m); g.dispose(); m.material.dispose(); D?.dispose(); u.uM.value?.image?.close?.(); u.uM.value?.dispose(); } };
};
