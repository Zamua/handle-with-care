// Stowe's ships and their beam. A ship stands over what it takes, opens the hatch in its belly, and the thing goes up through the light and in; nothing ends in the empty sky.
import * as THREE from 'three'; import { mat, ADD } from './render.js'; import { COMMON, SHADOW } from './shaders.js'; import { Gear } from './gear.js';
const { sin, cos, max, min, PI, random } = Math, V3 = THREE.Vector3, UP = new V3(0, 1, 0), v = new V3(), q = new THREE.Quaternion(), s1 = new V3(), M = new THREE.Matrix4(), sm = THREE.MathUtils.smoothstep, SHIPS = 4;
// the hatch, in the ship's own measure: between two rows of lamps, just under the keel
export const HATCH = { x: 0, y: -4.40, z: -2, w: 8, l: 5.6 };
// what is seen through it: a lit hold with ribs, looked at as if it were really there
const HOLD_V = COMMON + `out vec3 vL,vE,vW; void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;mat4 I=inverse(modelMatrix);vE=(I*vec4(uCam,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const HOLD_F = COMMON + `uniform float uOpen; uniform vec2 uSize; uniform mat4 projectionMatrix,modelMatrix; in vec3 vL,vE,vW; out vec4 o; void main(){vec3 d=normalize(vL-vE);vec2 h=uSize*.5;float D=6.;vec3 p=vL;vec3 e=max(abs(d),1e-4)*sign(d+1e-6);vec3 t=(vec3(h.x*sign(d.x),D,h.y*sign(d.z))-p)/e;float k=min(min(t.x,t.z),t.y);vec3 q=p+d*k;bool top=t.y<=k+1e-4;
 // as deep as it looks: what has gone in stands in front of these walls, until it is through the ceiling
 vec4 z=projectionMatrix*viewMatrix*modelMatrix*vec4(q,1.);gl_FragDepth=abs(p.x)/h.x>uOpen?gl_FragCoord.z:z.z/z.w*.5+.5;
 vec3 c;if(top){vec2 u=fract(q.xz*.8)-.5;float l=smoothstep(.36,.30,max(abs(u.x)*.5,abs(u.y)));c=mix(vec3(.05,.10,.14),vec3(1.5,3.2,3.6),l);}else{float a=t.x<t.z?q.z:q.x;float rib=smoothstep(.10,.07,abs(fract(a*.7)-.5)),lamp=smoothstep(.16,.10,abs(q.y-2.6))*smoothstep(.34,.30,abs(fract(a*.7+.5)-.5));c=mix(vec3(.07,.15,.24),vec3(.22,.30,.36),rib)*(.35+q.y*.28)+vec3(1.,2.6,3.)*lamp*.9;}
 vec2 r=abs(p.xz)/h;float glow=1.-max(r.x,r.y);c+=vec3(.35,1.05,1.25)*(.35+.65*smoothstep(0.,.8,glow))*(.9+.1*sin(uTime*7.));
 // the leaves draw back to the sides
 float gap=abs(p.x)/h.x;if(gap>uOpen)c=mix(vec3(.10,.11,.13),vec3(.9,.42,.08),step(.5,fract((p.x+p.z)*1.1)))*step(gap,1.)*(.35+.5*smoothstep(uOpen+.12,uOpen,gap)*uOpen);
 o=vec4(air(c,vW),0.);}`;
const RIM_V = `out vec3 vW,vN; out vec3 vL; void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const RIM_F = COMMON + `in vec3 vW,vN,vL; out vec4 o; void main(){float s=step(.5,fract((vL.x+vL.z-vL.y)*.9));vec3 c=mix(vec3(.05,.05,.055),vec3(.80,.34,.05),s);vec3 n=normalize(vN);c*=uSunCol*max(dot(n,uSun),0.)*.25+mix(uHor,uZen,.4)*(.5+.3*n.y)+vec3(.35,.9,1.)*.5;o=vec4(air(c,vW),0.);}`;
// the beam: a cone of light with streaks that run upward, thick in the middle, soft at both ends
const BEAM_V = COMMON + `uniform vec4 uA,uB; out vec3 vW,vN; out vec2 u; void main(){float y=position.y;vec3 ax=uB.xyz-uA.xyz;vec3 p=mix(uA.xyz,uB.xyz,y)+vec3(position.x,0.,position.z)*mix(uA.w,uB.w,y);vW=p;vN=normalize(vec3(position.x,0.,position.z));u=vec2(atan(position.z,position.x),y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const BEAM_F = COMMON + `uniform vec4 uA,uB; uniform float uK; in vec3 vW,vN; in vec2 u; out vec4 o; void main(){vec3 V=normalize(uCam-vW);float L=length(uB.xyz-uA.xyz),h=u.y*L;vec2 n=normalize(vN.xz);float e=abs(dot(normalize(vN),normalize(vec3(V.x,V.y*.35,V.z))));float body=smoothstep(0.,.75,e);
 float st=texture(uNoise,vec2(u.x*.55,h*.012-uTime*.22)).r*.6+texture(uNoise,vec2(u.x*1.7,h*.03-uTime*.5)).g*.4;float ring=pow(.5+.5*sin(h*1.1-uTime*9.),14.)*.35;
 float a=body*(.30+.75*smoothstep(.35,.75,st)+ring)*smoothstep(0.,.05,u.y)*(.55+.45*u.y);vec3 c=mix(vec3(.10,.62,1.),vec3(.70,1.,1.),st*st);o=vec4(c*2.2,a*uK);}`;
export class Fleet {
  constructor(R) {
    this.R = R; this.gear = new Gear(R, 'ship', SHIPS, 'GIVE'); for (const l of this.gear.L) l.m.renderOrder = -3; this.n = this.b = 0; this.warm = true;
    const { w, l } = HATCH, plane = new THREE.PlaneGeometry(w, l).rotateX(PI / 2), bar = (x, z, a, b) => new THREE.BoxGeometry(a, .34, b).translate(x, 0, z), rim = join([bar(-w / 2 - .16, 0, .32, l + .64), bar(w / 2 + .16, 0, .32, l + .64), bar(0, -l / 2 - .16, w, .32), bar(0, l / 2 + .16, w, .32)]);
    // hull, hole, hold, in this order: the hole takes away what the hull has written into the depth, so that one really looks in
    const cut = mat(HOLD_V, 'precision highp float; out vec4 o; void main(){gl_FragDepth=1.;o=vec4(0.);}', { extra: { colorWrite: false, depthFunc: THREE.AlwaysDepth } });
    this.H = Array.from({ length: SHIPS }, () => { const c = new THREE.Mesh(plane, cut), g = new THREE.Mesh(plane, mat(HOLD_V, HOLD_F, { uniforms: { uOpen: { value: 0 }, uSize: { value: new THREE.Vector2(w, l) } } })), r = new THREE.Mesh(rim, mat(RIM_V, RIM_F)); c.renderOrder = -2; g.renderOrder = -1; for (const m of [c, g, r]) { m.matrixAutoUpdate = false; m.frustumCulled = false; m.visible = false; R.scene.add(m); } return { c, g, r }; });
    const cone = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, .5, 0); this.B = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(cone, mat(BEAM_V, BEAM_F, { side: THREE.DoubleSide, soft: .8, extra: ADD, uniforms: { uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uK: { value: 0 } } })); m.frustumCulled = false; m.visible = false; m.renderOrder = 58; R.scene.add(m); return m; });
  }
  begin() { this.gear.begin(); this.n = 0; }
  // a ship at p, turned by yaw, k: its size, open 0 to 1. Gives back where the middle of the hatch is
  ship(p, yaw, k, open, out = new V3()) {
    M.compose(p, q.setFromAxisAngle(UP, yaw), s1.setScalar(k)); this.gear.add(M); const h = this.H[this.n++]; out.set(HATCH.x, HATCH.y, HATCH.z).applyMatrix4(M); if (!h) return out; h.g.matrix.copy(M).multiply(T0); h.g.matrixWorld.copy(h.g.matrix); h.r.matrix.copy(h.g.matrix); h.r.matrixWorld.copy(h.g.matrix); h.c.matrixWorld.copy(h.g.matrix); h.c.matrix.copy(h.g.matrix); h.g.material.uniforms.uOpen.value = open; h.c.visible = h.g.visible = h.r.visible = true; return out;
  }
  // from the thing at a (ra wide) up to the hatch at b
  beam(a, ra, b, rb, k = 1) { const m = this.B[this.b++]; if (!m || k <= .005) { if (m) this.b--; return; } const u = m.material.uniforms; u.uA.value.set(a.x, a.y, a.z, ra); u.uB.value.set(b.x, b.y, b.z, rb); u.uK.value = k * .75; m.visible = true; }
  end() { if (this.warm) { this.warm = false; const p = this.R.cam.position; this.ship(v.set(p.x, p.y + 60, p.z).clone(), 0, 1, 1); this.beam(p, 1, v, 1, .01); } this.gear.end(); for (let i = this.n; i < SHIPS; i++) this.H[i].c.visible = this.H[i].g.visible = this.H[i].r.visible = false; for (let i = this.b; i < this.B.length; i++) this.B[i].visible = false; this.b = 0; }
}
const T0 = new THREE.Matrix4().makeTranslation(HATCH.x, HATCH.y, HATCH.z);
// where the middle of a ship must be for its hatch to stand over p
export const over = (p, yaw, k, out = new V3()) => out.set(HATCH.x, HATCH.y, HATCH.z).multiplyScalar(k).applyAxisAngle(UP, yaw).negate().add(p);
// the way of something that is taken: straight up from a, then in under the hatch at b and through it. k 0 to 1
export const rise = (a, b, k, inside = 4, out = new V3()) => { const y = a.y + (b.y + inside - a.y) * k, s = sm(k, .15, .72); return out.set(a.x + (b.x - a.x) * s, y, a.z + (b.z - a.z) * s); };
const join = L => { const P = [], N = [], I = []; let o = 0; for (const g of L) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); I.push(...[...g.index.array].map(i => i + o)); o += g.attributes.position.count; } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setIndex(I); return G; };
