// a grind rail where the bake has none: a yellow tube with dark clamps, as everywhere else, and struts that hold its end
import * as THREE from 'three'; import { COMMON, SHADOW } from './shaders.js'; import { mat } from './render.js';
const V3 = THREE.Vector3, { sin, cos, PI, ceil } = Math;
// the shader is there from the start, the shape comes with along()
export function makeWire(R) {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), mat(COMMON + `in vec3 col;in vec2 at;out vec3 vP,vN,vC;out vec2 vA;void main(){vP=position;vN=normal;vC=col;vA=at;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, COMMON + SHADOW + `in vec3 vP,vN,vC;in vec2 vA;out vec4 o;void main(){vec3 N=normalize(vN),V=normalize(uCam-vP);vec4 w=texture(uNoise,vA*vec2(.11,.9)),g=texture(uNoise,vA*vec2(.9,3.));vec3 a=mix(vC,vec3(.10,.07,.045),smoothstep(.60,.70,w.r*.6+g.g*.4)*.8);if(vA.x>=0.){float b=abs(fract(vA.x/1.3)-.5)*1.3;a=mix(a,vec3(.035),smoothstep(.62,.63,b));}
 float sh=shadowAt(vP,N,1.);vec3 r=reflect(-V,N),c=a*(uSunCol*max(dot(N,uSun),0.)*sh*.32+mix(uGnd+uHor*.18,mix(uHor,uZen,.45),N.y*.5+.5));c+=skyBase(vec3(r.x,abs(r.y),r.z))*(.03+.4*pow(1.-max(dot(N,V),0.),4.));c+=uSunCol*sh*pow(max(dot(N,normalize(V+uSun)),0.),50.)*.12;o=vec4(air(c,vP),0.);}`));
  m.frustumCulled = false; m.visible = false; R.scene.add(m); const o = { m, rail: null };
  // rail: of the game. back: how far it goes on behind its start. struts: [from, to] ...
  o.along = (rail, { back = 0, r = .11, struts = [] } = {}) => {
    if (o.rail === rail) return; o.rail = rail; const P = [], N = [], C = [], A = [], I = [], n = 10, a = new V3(), d = new V3(), e = new V3(), f = new V3(), up = new V3(0, 1, 0);
    const tube = (L, rad, col, bands) => { const o0 = P.length / 3; let s = 0; L.forEach((p, i) => { d.copy(L[Math.min(i + 1, L.length - 1)]).sub(L[Math.max(i - 1, 0)]).normalize(); e.crossVectors(up, d).normalize(); f.crossVectors(d, e); if (i) s += p.distanceTo(L[i - 1]); for (let k = 0; k <= n; k++) { const t = k / n * PI * 2; a.copy(e).multiplyScalar(cos(t)).addScaledVector(f, sin(t)); N.push(a.x, a.y, a.z); P.push(p.x + a.x * rad, p.y + a.y * rad, p.z + a.z * rad); C.push(...col); A.push(bands ? s : -1 - s, k / n); } });
      for (let i = 0; i + 1 < L.length; i++) for (let k = 0; k < n; k++) { const q = o0 + i * (n + 1) + k, w = q + n + 1; I.push(q, q + 1, w, q + 1, w + 1, w); } for (const [i, h] of [[0, -1], [L.length - 1, 1]]) { const c = P.length / 3, b = o0 + i * (n + 1); d.copy(L[i]).sub(L[i - h]).normalize(); P.push(L[i].x, L[i].y, L[i].z); N.push(d.x, d.y, d.z); C.push(...col); A.push(-1, .5); for (let k = 0; k < n; k++) h > 0 ? I.push(c, b + k, b + k + 1) : I.push(c, b + k + 1, b + k); } };
    const L = [], g = rail.dir(0), k = ceil(back / 2); for (let i = k; i > 0; i--) L.push(rail.at(0).addScaledVector(g, -i * 2)); for (let i = 0, q = ceil(rail.len / .5); i <= q; i++) L.push(rail.at(i / q * rail.len)); for (const p of L) p.y -= r; tube(L, r, [.78, .45, .035], true); for (const [p, q] of struts) tube([new V3(...p), new V3(...q)], .09, [.42, .035, .02], false);
    const G = new THREE.BufferGeometry(); for (const [n_, v, s] of [['position', P, 3], ['normal', N, 3], ['col', C, 3], ['at', A, 2]]) G.setAttribute(n_, new THREE.Float32BufferAttribute(v, s)); G.setIndex(I); m.geometry.dispose(); m.geometry = G;
  };
  o.dispose = () => { R.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }; return o;
}
