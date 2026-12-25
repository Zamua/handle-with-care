// The picture: scene in high range, one shadow map that follows the hero, glow, sun rays, tone.
import * as THREE from 'three';
import { U, COMMON } from './shaders.js';
const G3 = THREE.GLSL3, V3 = THREE.Vector3;
export const mat = (vs, fs, o = {}) => new THREE.ShaderMaterial({ glslVersion: G3, uniforms: { ...U, ...(o.uniforms || {}) }, vertexShader: vs, fragmentShader: fs, defines: o.defines || {}, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, depthTest: o.depthTest ?? true, ...(o.extra || {}) });
// see-through things leave the sky mask in alpha alone
const B = { blending: THREE.CustomBlending, transparent: true, depthWrite: false };
export const ADD = { ...B, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export const MIX = { ...B, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export const PRE = { ...B, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export const QUALITY = {
  high: { shadow: 2048, range: 34, msaa: 4, pr: 2, aniso: 8, max: 2.4e6 }, mid: { shadow: 1536, range: 30, msaa: 4, pr: 1.5, aniso: 4, max: 1.3e6 },
  low: { shadow: 1024, range: 26, msaa: 2, pr: 1.15, aniso: 2, max: .75e6 }, least: { shadow: 1024, range: 22, msaa: 0, pr: 1, aniso: 1, max: .5e6 },
};
export class Render {
  constructor(canvas, q = 'mid') {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, 1, .1, 4000); this.casters = []; this.fade = 0; this.white = 0; this.exposure = 1; this.sat = 1; this.bloom = 1; this.rays = .2; this.hurt = 0; this.shocks = [];
    this.shCam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 300); this.shCam.layers.set(1); this.initPost(); this.quality(q);
  }
  quality(name) {
    this.qn = name; const q = this.q = QUALITY[name]; this.shRT?.dispose(); this.shRT = new THREE.WebGLRenderTarget(q.shadow, q.shadow, { depthBuffer: true, generateMipmaps: false });
    const d = this.shRT.depthTexture = new THREE.DepthTexture(q.shadow, q.shadow, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; U.uShadow.value = d; U.uShadowP.value.set(1 / q.shadow, 1.9 * q.range / q.shadow, 0, 0); if (this.w) this.size(this.w, this.h);
  }
  size(w, h) {
    this.w = w; this.h = h; let pr = Math.min(this.q.pr, devicePixelRatio || 1); pr = Math.min(pr, Math.sqrt(this.q.max / (w * h))); if (this.fixed) pr = this.fixed; const W = Math.max(2, Math.round(w * pr)), H = Math.max(2, Math.round(h * pr)); this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.W = W; this.H = H;
    this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.q.msaa, depthBuffer: true, generateMipmaps: false });
    (this.mips || []).flat().forEach(t => t.dispose()); this.mips = []; const o = { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }; let a = W, b = H; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push([new THREE.WebGLRenderTarget(a, b, o), new THREE.WebGLRenderTarget(a, b, o)]); }
    this.ray?.forEach(t => t.dispose()); this.ray = [0, 1].map(() => new THREE.WebGLRenderTarget(Math.max(2, W >> 2), Math.max(2, H >> 2), o));
  }
  env(e) {
    const az = e.az * Math.PI / 180, el = e.el * Math.PI / 180, set = (u, c, k = 1) => u.value.set(c[0] * k, c[1] * k, c[2] * k); U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); set(U.uSunCol, e.sun, e.sunI); set(U.uZen, e.zen); set(U.uHor, e.hor); set(U.uHaze, e.haze); set(U.uHazeSun, e.hazeSun); set(U.uGnd, e.gnd);
    U.uGi.value.set(...(e.gi || [1, 1, 1])); U.uFog.value.set(...e.fog); U.uCloud.value = e.cloud; U.uStars.value = e.stars || 0; this.exposure = e.exposure; this.sat = e.sat; this.bloom = e.bloom; this.rays = e.rays;
  }
  addCaster(m, depth) { depth.polygonOffset = true; depth.polygonOffsetFactor = 1.6; depth.polygonOffsetUnits = 4; m.layers.enable(1); this.casters.push([m, m.material, depth]); return m; }
  dropCaster(m) { const i = this.casters.findIndex(c => c[0] === m); if (i >= 0) this.casters.splice(i, 1); }
  initPost() {
    this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.fs = new THREE.Mesh(g); this.fs.frustumCulled = false; this.fsScene = new THREE.Scene(); this.fsScene.add(this.fs);
    const vs = `out vec2 v; void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`, M = (fs, u) => new THREE.ShaderMaterial({ glslVersion: G3, uniforms: u, vertexShader: vs, fragmentShader: `precision highp float; in vec2 v; out vec4 o; ` + fs, depthTest: false, depthWrite: false }), t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });
    this.pDown = M(`uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 q){vec3 c=min(texture(t,q).rgb,vec3(30.));if(first>.5){float l=max(c.r,max(c.g,c.b));c*=max(l-1.1,0.)/max(l,1e-3)*.9+.05;}return c;} void main(){vec3 a=s(v)*.25;a+=(s(v+px)+s(v-px)+s(v+px*vec2(1.,-1.))+s(v+px*vec2(-1.,1.)))*.125;a+=(s(v+px*vec2(2.,0.))+s(v-px*vec2(2.,0.))+s(v+px*vec2(0.,2.))+s(v-px*vec2(0.,2.)))*.0625;o=vec4(a,1.);}`, { t: t(), px: v2(), first: { value: 0 } });
    this.pUp = M(`uniform sampler2D t,b; uniform vec2 px; void main(){vec3 a=texture(t,v).rgb*.25;a+=(texture(t,v+px*vec2(1.,0.)).rgb+texture(t,v-px*vec2(1.,0.)).rgb+texture(t,v+px*vec2(0.,1.)).rgb+texture(t,v-px*vec2(0.,1.)).rgb)*.125;a+=(texture(t,v+px).rgb+texture(t,v-px).rgb+texture(t,v+px*vec2(1.,-1.)).rgb+texture(t,v+px*vec2(-1.,1.)).rgb)*.0625;o=vec4(texture(b,v).rgb+a*.92,1.);}`, { t: t(), b: t(), px: v2() });
    this.pRay = M(`uniform sampler2D t; uniform vec2 s; uniform float len, first; void main(){vec2 d=(s-v)*len/10.;vec3 a=vec3(0.);float w=0.;vec2 p=v;for(int i=0;i<10;i++){vec4 c=texture(t,p);vec3 q=first>.5?min(c.rgb,vec3(3.))*smoothstep(.6,1.,c.a):c.rgb;float k=1.-float(i)*.06;a+=q*k;w+=k;p+=d;}o=vec4(a/w,1.);}`, { t: t(), s: v2(), len: { value: .3 }, first: { value: 1 } });
    this.pOut = M(/* glsl */`uniform sampler2D t,bl,ry; uniform float ex,bk,rk,time,fade,white,sat,asp,hurt,grey; uniform vec2 res; uniform vec4 shock[3]; uniform float shK[3]; uniform mat4 iVP; uniform vec3 cam;
vec3 tm(vec3 x){x=max(x,0.);return (x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);}
void main(){vec2 u=v;float sw=0.;vec4 q=iVP*vec4(v*2.-1.,1.,1.);vec3 rd=normalize(q.xyz/q.w-cam);for(int i=0;i<3;i++){if(shK[i]>.001){vec3 oc=shock[i].xyz-cam;float al=dot(oc,rd);float b=length(oc-rd*max(al,0.)),r=shock[i].w,w=.35+r*.08,e=(b-r)/w,g=exp(-e*e)*shK[i];vec2 c0=normalize(v-.5+1e-4);u-=c0*g*.03*sign(-e)*min(abs(e)*2.,1.);sw+=g;}}
 vec3 c;vec2 ca=(v-.5)*(.0008+sw*.004+hurt*.006);c.r=texture(t,u+ca).r;c.g=texture(t,u).g;c.b=texture(t,u-ca).b;vec2 ps=1./res;vec3 nb=texture(t,u+vec2(ps.x,0.)).rgb+texture(t,u-vec2(ps.x,0.)).rgb+texture(t,u+vec2(0.,ps.y)).rgb+texture(t,u-vec2(0.,ps.y)).rgb;vec3 sh=c-nb*.25;c+=clamp(sh*.30,-.12*c-.02,.12*c+.02);
 c+=texture(bl,u).rgb*bk;c+=texture(ry,u).rgb*rk;c*=ex;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat*1.08*(1.-grey));
 vec3 m=vec3(.59719*c.r+.35458*c.g+.04823*c.b,.07600*c.r+.90834*c.g+.01566*c.b,.02840*c.r+.13383*c.g+.83777*c.b);c=tm(m*1.05);c=clamp(vec3(1.60475*c.r-.53108*c.g-.07367*c.b,-.10208*c.r+1.10813*c.g-.00605*c.b,-.00327*c.r-.07276*c.g+1.07602*c.b),0.,1.);
 c=mix(c,c*c*(3.-2.*c),.22);vec2 vg=(v-.5)*vec2(min(asp,1.6)*.78,1.);float e=smoothstep(.32,.95,length(vg));c*=1.-.30*e;c=mix(c,vec3(.75,.05,.02),hurt*smoothstep(.25,.85,length(vg))*.75);
 c=mix(c,vec3(1.,.98,.94),white)*(1.-fade);c=pow(max(c,0.),vec3(1./2.2));float gr=fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453);c+=(gr-.5)*.014;o=vec4(c,1.);}`, { t: t(), bl: t(), ry: t(), ex: { value: 1 }, bk: { value: .1 }, rk: { value: 0 }, time: { value: 0 }, fade: { value: 0 }, white: { value: 0 }, sat: { value: 1 }, asp: { value: 1 }, hurt: { value: 0 }, grey: { value: 0 }, res: v2(), shock: { value: [0, 0, 0].map(() => new THREE.Vector4()) }, shK: { value: [0, 0, 0] }, iVP: { value: new THREE.Matrix4() }, cam: { value: new V3() } });
  }
  pass(m, rt) { this.fs.material = m; this.r.setRenderTarget(rt); this.r.render(this.fsScene, this.fsCam); }
  shock(p, size = 4, power = 1) { this.shocks.push({ p: p.clone(), t: 0, size, power }); if (this.shocks.length > 3) this.shocks.shift(); }
  step(dt) { for (const s of this.shocks) s.t += dt; this.shocks = this.shocks.filter(s => s.t < .45); }
  shadows(focus) {
    const R = this.q.range, c = this.shCam, tex = 2 * R / this.q.shadow, S = U.uSun.value; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 240; c.updateProjectionMatrix(); c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(-S.x, -S.y, -S.z); c.updateMatrixWorld();
    const f = focus.clone().applyMatrix4(c.matrixWorld.clone().invert()); f.x = Math.round(f.x / tex) * tex; f.y = Math.round(f.y / tex) * tex; f.applyMatrix4(c.matrixWorld); c.position.copy(f).addScaledVector(S, 120); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); U.uShadowM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    for (const q of this.casters) q[0].material = q[2]; const sh = U.uShadow.value; U.uShadow.value = null; this.r.setRenderTarget(this.shRT); this.r.clear(); this.r.render(this.scene, c); U.uShadow.value = sh; for (const q of this.casters) q[0].material = q[1];
  }
  frame(focus) {
    const r = this.r, cam = this.cam; r.info.reset(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); this.scene.updateMatrixWorld(); this.shadows(focus || cam.position);
    r.setRenderTarget(this.rt); r.setClearColor(0, 1); r.clear(); r.render(this.scene, cam); let src = this.rt; const D = this.pDown.uniforms, P = this.pUp.uniforms, O = this.pOut.uniforms, Y = this.pRay.uniforms;
    for (let i = 0; i < 6; i++) { D.t.value = src.texture; D.px.value.set(1 / src.width, 1 / src.height); D.first.value = i ? 0 : 1; this.pass(this.pDown, this.mips[i][0]); src = this.mips[i][0]; }
    let up = this.mips[5][0]; for (let i = 4; i >= 0; i--) { P.t.value = up.texture; P.b.value = this.mips[i][0].texture; P.px.value.set(1 / up.width, 1 / up.height); this.pass(this.pUp, this.mips[i][1]); up = this.mips[i][1]; }
    const sp = U.uSun.value.clone().multiplyScalar(1000).add(cam.position).project(cam), fw = cam.getWorldDirection(new V3()).dot(U.uSun.value), rk = Math.max(0, fw - .1) / .9 * this.rays;
    if (rk > .01) { Y.s.value.set(sp.x * .5 + .5, sp.y * .5 + .5); Y.t.value = this.rt.texture; Y.first.value = 1; Y.len.value = .16; this.pass(this.pRay, this.ray[0]); Y.first.value = 0; Y.t.value = this.ray[0].texture; Y.len.value = .75; this.pass(this.pRay, this.ray[1]); }
    O.t.value = this.rt.texture; O.bl.value = up.texture; O.ry.value = this.ray[1].texture; O.rk.value = rk > .01 ? rk : 0; O.ex.value = this.exposure; O.bk.value = .085 * this.bloom; O.time.value = U.uTime.value; O.fade.value = this.fade; O.white.value = this.white; O.sat.value = this.sat; O.hurt.value = this.hurt; O.grey.value = this.grey || 0; O.asp.value = cam.aspect; O.res.value.set(this.W, this.H); O.cam.value.copy(cam.position); O.iVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert();
    for (let i = 0; i < 3; i++) { const s = this.shocks[i]; O.shK.value[i] = s ? s.power * (1 - s.t / .45) ** 2 : 0; if (s) O.shock.value[i].set(s.p.x, s.p.y, s.p.z, .3 + s.size * (1 - (1 - s.t / .45) ** 2)); } this.pass(this.pOut, null);
  }
}
// ---- the sky with clouds and, if the place has them, worlds hanging in it
export function makeSky(place) {
  const planets = place.planets || [], glsl = planets.map((p, i) => { const f = a => a.map(x => Number(x).toFixed(4)).join(','), l = Math.hypot(...p.at); return `c=planet(c,n,vec3(${f(p.at.map(x => x / l))}),${p.r.toFixed(4)},vec3(${f(p.a)}),vec3(${f(p.b)}),vec3(${f(p.ax || [.2, 1, .1])}),${(p.ring || 0).toFixed(3)},${(p.haze ?? .35).toFixed(3)},${i}.);`; }).join('\n');
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat(`out vec3 d; void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*10.,1.);gl_Position=p.xyww;}`, COMMON + /* glsl */`in vec3 d; out vec4 o;
float dens(vec2 p){vec4 a=texture(uNoise,p*.06+uTime*.0005),b=texture(uNoise,p*.21+uTime*.0009);return smoothstep(1.-uCloud,1.35-uCloud*.6,a.r*.66+b.g*.34+texture(uNoise,p*.7).b*.12);}
// at: where, r: angular size, a and b: colours, ax: axis, ring: how wide
vec3 planet(vec3 c,vec3 n,vec3 at,float r,vec3 a,vec3 b,vec3 ax,float ring,float hz,float id){ax=normalize(ax);float cs=dot(n,at);if(cs<.2)return c;vec3 q=n/cs-at;float d=length(q)/r;float front=0.;vec3 rc=vec3(0.);float ra=0.;
 if(ring>0.){float den=dot(n,ax);float t=dot(at,ax)/den;vec3 h=n*t-at;float R=length(h)/r;if(t>0.&&R>1.25&&R<1.25+ring){float k=(R-1.25)/ring;float s=texture(uNoise,vec2(k*.9+id*.3,.37)).r;s=smoothstep(.35,.62,s+.12*sin(k*60.));ra=s*smoothstep(0.,.06,k)*smoothstep(1.,.85,k)*.85;rc=mix(a,b,texture(uNoise,vec2(k*2.,.7)).g)*1.15;front=t<1.?1.:0.;vec3 back=h+uSun*2.;float sh=dot(h,uSun);if(sh<0.&&length(h-uSun*sh)<r)rc*=.18;}}
 vec3 air=c;if(ra>0.&&front<.5)c=mix(c,rc*uSunCol*.24+air*hz,ra);
 if(d<1.){vec3 N=normalize(q/r-at*sqrt(1.-d*d));float lat=dot(N,ax);vec3 sd=normalize(cross(ax,vec3(.3,.1,.9)));float lon=atan(dot(N,sd),dot(N,cross(ax,sd)));vec4 w=texture(uNoise,vec2(lon*.16,lat*.5)+id*.37);float band=texture(uNoise,vec2(.13+id*.2,lat*.55+w.g*.07)).r+.25*(w.b-.5);vec3 s=mix(a,b,smoothstep(.38,.62,band));s*=.85+.3*w.g;float l=smoothstep(-.12,.7,dot(N,uSun));vec3 pc=s*uSunCol*.40*l;pc+=air*(hz*.6+.35*pow(1.-sqrt(1.-d*d),2.));c=mix(c,pc,smoothstep(1.,.992,d));}
 if(ra>0.&&front>.5)c=mix(c,rc*uSunCol*.24+air*hz,ra);return c;}
void main(){vec3 n=normalize(d);vec3 c=skyBase(n);float s=max(dot(n,uSun),0.);
 if(uStars>.01){vec3 q=n*220.;vec3 id=floor(q),fr=fract(q)-.5;float h=hash(id.xy+id.z*17.3);float st=smoothstep(.986,1.,h)*smoothstep(.42,0.,length(fr))*(.6+.4*sin(uTime*(1.+h*3.)+h*600.));vec4 mn=texture(uNoise,n.xy*.7+n.z*.4),m2=texture(uNoise,n.zy*1.7+n.x*.3);c+=uStars*(st*vec3(1.6,1.7,2.)+smoothstep(.45,.85,mn.r)*mix(uHaze,uHazeSun,m2.g)*.8);}
 ${glsl}
 c+=uSunCol*smoothstep(.99955,.99972,dot(n,uSun))*7.*(1.-uCloud*.5);
 if(n.y>.004&&uCloud>.01){vec2 p=n.xz/(n.y+.12);float dn=dens(p);vec2 l=normalize(uSun.xz)*.5;float sh=dens(p+l)*.7+dens(p+l*2.)*.4;vec3 lt=uSunCol*(.24+.5*pow(s,6.)+pow(s,40.))*exp(-sh*1.3);vec3 cl=mix(uHor,uZen,.25)*.75+uHazeSun*.12+lt;c=mix(c,mix(hazeCol(n),cl,smoothstep(0.,.25,n.y)),dn*smoothstep(.004,.13,n.y)*.92);}
 c=mix(hazeCol(n),c,smoothstep(-.02,.05,n.y));o=vec4(c,1.);}`, { depthWrite: false, side: THREE.BackSide })); m.frustumCulled = false; m.renderOrder = 50; return m;
}
