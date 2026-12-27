// The picture: scene in high range, one shadow map that follows the hero, glow, sun rays, tone.
import * as THREE from 'three';
import { U, COMMON, SHADOW, SOFT, LAMPS } from './shaders.js';
import { makeScreen } from './screen.js';
const G3 = THREE.GLSL3, V3 = THREE.Vector3;
// a see-through material is tested against the depth of the solid picture and fades out where it meets it. soft: over how many metres, own: true if the shader does all that itself
const veil = (fs, soft, pre) => { const head = fs.includes('softZ') ? '' : `precision highp float;uniform vec4 uRes;uniform vec2 uNearFar;uniform sampler2D uDepth;${SOFT}`; return head + fs.replace('void main(', 'void main0(') + `\nvoid main(){float kZ=softZ(${soft.toFixed(3)});if(kZ<=0.)discard;main0();o.a*=kZ;${pre ? 'o.rgb*=kZ;' : ''}}`; };
export const mat = (vs, fs, o = {}) => new THREE.ShaderMaterial({ glslVersion: G3, uniforms: { ...U, ...(o.uniforms || {}) }, vertexShader: '#define VERT\n' + vs, fragmentShader: (o.transparent || o.extra?.transparent) && !o.own ? veil(fs, o.soft ?? .15, o.extra?.blendSrc === THREE.OneFactor) : fs, defines: o.defines || {}, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, depthTest: o.depthTest ?? true, ...(o.extra || {}) });
// see-through things have a picture of their own: its alpha says how much of what lies behind is hidden
const B = { blending: THREE.CustomBlending, transparent: true, depthWrite: false };
export const ADD = { ...B, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export const MIX = { ...B, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
export const PRE = { ...B, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
// near, far: the two sun maps and how far they reach. veil: size of the see-through picture. ao, haze: how many steps
export const QUALITY = {
  high: { shadow: 2048, near: 13, far: 62, msaa: 4, pr: 2, aniso: 8, max: 1.9e6, veil: 1, ao: 11, haze: 12, env: 128, lamps: 8 }, mid: { shadow: 1536, near: 12, far: 52, msaa: 2, pr: 1.5, aniso: 4, max: 1.05e6, veil: 1, ao: 9, haze: 10, env: 96, lamps: 8 },
  low: { shadow: 1024, near: 10, far: 42, msaa: 2, pr: 1.15, aniso: 2, max: .75e6, veil: .5, ao: 7, haze: 8, env: 64, lamps: 4 }, least: { shadow: 1024, near: 9, far: 34, msaa: 0, pr: 1, aniso: 1, max: .5e6, veil: .5, ao: 0, haze: 0, env: 64, lamps: 4 },
};
export class Render {
  constructor(canvas, q = 'mid') {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, 1, .1, 4000); this.casters = []; this.fade = 0; this.white = 0; this.exposure = 1; this.sat = 1; this.bloom = 1; this.rays = .2; this.hurt = 0; this.shocks = [];
    this.shCam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 300); this.shCam.layers.set(1); this.eyeCam = new THREE.CubeCamera(.3, 900, new THREE.WebGLCubeRenderTarget(2)); this.eyeCam.children.forEach(c => c.layers.set(3)); this.scr = makeScreen(); this.hots = []; this.iris = new V3(.5, .5, 9); this.blur = 0; this.haze = 1; this.tick = 0; this.motes = makeMotes(this); this.initPost(); this.quality(q);
  }
  quality(name) {
    this.qn = name; const q = this.q = QUALITY[name]; for (const s of this.sun || []) s.rt.dispose(); this.cube?.forEach(c => c.dispose());
    this.sun = [['uShadow', 'uShadowM', 'uShadowP', q.near], ['uShadow2', 'uShadowM2', 'uShadowP2', q.far]].map(([t, m, p, range]) => {
      const rt = new THREE.WebGLRenderTarget(q.shadow, q.shadow, { depthBuffer: true, generateMipmaps: false }), d = rt.depthTexture = new THREE.DepthTexture(q.shadow, q.shadow, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; U[t].value = d; U[p].value.set(1 / q.shadow, 2.2 * range / q.shadow, 0, 0); return { rt, t, m, range, at: null };
    });
    // the surroundings as a mirror: one is looked into while the other is drawn, a side in every frame
    this.cube = [0, 1].map(() => new THREE.WebGLCubeRenderTarget(q.env, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter })); this.eye = { side: 0, at: null, front: 0, ready: false }; U.uEnvOn.value = 0; U.uEnv.value = this.cube[0].texture; U.uLampN.value = q.lamps; if (this.w) this.size(this.w, this.h);
  }
  size(w, h) {
    this.w = w; this.h = h; let pr = Math.min(this.q.pr, devicePixelRatio || 1); pr = Math.min(pr, Math.sqrt(this.q.max / (w * h))); if (this.fixed) pr = this.fixed; const W = Math.max(2, Math.round(w * pr)), H = Math.max(2, Math.round(h * pr)); this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.W = W; this.H = H;
    this.kept = null; this.all?.forEach(t => t.dispose()); this.all = []; this.film = null; const o = { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }, mk = (a, b, x = o) => { const t = new THREE.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), x); this.all.push(t); return t; }, deep = (a, b, x) => { const t = mk(a, b, x); t.depthTexture = new THREE.DepthTexture(t.width, t.height, THREE.UnsignedIntType); t.depthTexture.minFilter = t.depthTexture.magFilter = THREE.NearestFilter; return t; };
    this.rt = deep(W, H, { type: THREE.HalfFloatType, samples: this.q.msaa, depthBuffer: true, generateMipmaps: false }); this.mid = mk(W, H); this.veil = mk(W * this.q.veil, H * this.q.veil); this.pre = deep(W / 2, H / 2, { depthBuffer: true, generateMipmaps: false }); this.shade = [0, 1].map(() => mk(W / 2, H / 2, { ...o, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })); this.air = [0, 1].map(() => mk(W / 4, H / 4)); U.uScreen.value = this.shade[0].texture;
    this.mips = []; let a = W, b = H; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push([mk(a, b), mk(a, b)]); } this.ray = [0, 1].map(() => mk(W >> 2, H >> 2));
  }
  env(e) {
    const az = e.az * Math.PI / 180, el = e.el * Math.PI / 180, set = (u, c, k = 1) => u.value.set(c[0] * k, c[1] * k, c[2] * k); U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); set(U.uSunCol, e.sun, e.sunI); set(U.uZen, e.zen); set(U.uHor, e.hor); set(U.uHaze, e.haze); set(U.uHazeSun, e.hazeSun); set(U.uGnd, e.gnd);
    U.uGi.value.set(...(e.gi || [1, 1, 1])); U.uFog.value.set(...e.fog); U.uCloud.value = e.cloud; U.uStars.value = e.stars || 0; this.exposure = e.exposure; this.sat = e.sat; this.bloom = e.bloom; this.rays = e.rays; this.haze = e.air ?? 1; this.inside = e.inside || null; if (!e.inside && this.sun) this.sun[1].at = null; U.uAmb.value.set(...(e.amb || [1, 1, 1]));
  }
  addCaster(m, depth) { depth.polygonOffset = true; depth.polygonOffsetFactor = 1.6; depth.polygonOffsetUnits = 4; m.layers.enable(1); this.casters.push([m, m.material, depth]); return m; }
  dropCaster(m) { const i = this.casters.findIndex(c => c[0] === m); if (i >= 0) this.casters.splice(i, 1); }
  initPost() {
    this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.fs = new THREE.Mesh(g); this.fs.frustumCulled = false; this.fsScene = new THREE.Scene(); this.fsScene.add(this.fs);
    const vs = `out vec2 v; void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`, M = (fs, u) => new THREE.ShaderMaterial({ glslVersion: G3, uniforms: u, vertexShader: vs, fragmentShader: `precision highp float; in vec2 v; out vec4 o; ` + fs, depthTest: false, depthWrite: false }), t = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() });
    this.pDown = M(`uniform sampler2D t; uniform vec2 px; uniform float first; vec3 s(vec2 q){vec3 c=clamp(texture(t,q).rgb,vec3(0.),vec3(30.));if(first>.5){float l=max(c.r,max(c.g,c.b));c*=max(l-1.1,0.)/max(l,1e-3)*.9+.05;}return c;} void main(){vec3 a=s(v)*.25;a+=(s(v+px)+s(v-px)+s(v+px*vec2(1.,-1.))+s(v+px*vec2(-1.,1.)))*.125;a+=(s(v+px*vec2(2.,0.))+s(v-px*vec2(2.,0.))+s(v+px*vec2(0.,2.))+s(v-px*vec2(0.,2.)))*.0625;o=vec4(a,1.);}`, { t: t(), px: v2(), first: { value: 0 } });
    this.pUp = M(`uniform sampler2D t,b; uniform vec2 px; void main(){vec3 a=texture(t,v).rgb*.25;a+=(texture(t,v+px*vec2(1.,0.)).rgb+texture(t,v-px*vec2(1.,0.)).rgb+texture(t,v+px*vec2(0.,1.)).rgb+texture(t,v-px*vec2(0.,1.)).rgb)*.125;a+=(texture(t,v+px).rgb+texture(t,v-px).rgb+texture(t,v+px*vec2(1.,-1.)).rgb+texture(t,v+px*vec2(-1.,1.)).rgb)*.0625;o=vec4(texture(b,v).rgb+a*.92,1.);}`, { t: t(), b: t(), px: v2() });
    this.pRay = M(`uniform sampler2D t; uniform vec2 s; uniform float len, first; void main(){vec2 d=(s-v)*len/10.;vec3 a=vec3(0.);float w=0.;vec2 p=v;for(int i=0;i<10;i++){vec4 c=texture(t,p);vec3 q=first>.5?min(c.rgb,vec3(3.))*smoothstep(.6,1.,c.a):c.rgb;float k=1.-float(i)*.06;a+=q*k;w+=k;p+=d;}o=vec4(a/w,1.);}`, { t: t(), s: v2(), len: { value: .3 }, first: { value: 1 } });
    this.pOut = M(/* glsl */`uniform sampler2D t,bl,ry,d; uniform mat4 was; uniform vec2 nf; uniform float blur,focus; uniform float ex,bk,rk,time,fade,white,sat,asp,hurt,grey; uniform vec3 iris; uniform vec2 res; uniform vec4 shock[3]; uniform float shK[3]; uniform mat4 iVP; uniform vec3 cam;
vec3 mid(){vec4 q=iVP*vec4(0.,0.,1.,1.);return q.xyz/q.w-cam;}
vec3 tm(vec3 x){x=max(x,0.);return (x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);}
void main(){vec2 u=v;float sw=0.;vec4 q=iVP*vec4(v*2.-1.,1.,1.);vec3 rd=normalize(q.xyz/q.w-cam);for(int i=0;i<3;i++){if(shK[i]>.001){vec3 oc=shock[i].xyz-cam;float al=dot(oc,rd);float b=length(oc-rd*max(al,0.)),r=shock[i].w,w=.35+r*.08,e=(b-r)/w,g=exp(-e*e)*shK[i];vec2 c0=normalize(v-.5+1e-4);u-=c0*g*.016*sign(-e)*min(abs(e)*2.,1.);sw+=g;}}
 vec3 c;vec2 ca=(v-.5)*(.0008+sw*.004+hurt*.006);c.r=texture(t,u+ca).r;c.g=texture(t,u).g;c.b=texture(t,u-ca).b;vec2 ps=1./res;vec3 nb=texture(t,u+vec2(ps.x,0.)).rgb+texture(t,u-vec2(ps.x,0.)).rgb+texture(t,u+vec2(0.,ps.y)).rgb+texture(t,u-vec2(0.,ps.y)).rgb;vec3 sh=c-nb*.25;c+=clamp(sh*.30,-.12*c-.02,.12*c+.02);
 // speed: smeared along the way the picture moved, not nearer than the hero
 if(blur>.01){float z=nf.x*nf.y/(nf.y-texture(d,u).r*(nf.y-nf.x));vec3 w=cam+rd*z/max(dot(rd,normalize(mid())),.2);vec4 q0=was*vec4(w,1.);vec2 mv=(u-(q0.xy/q0.w*.5+.5))*.9;mv+=(v-.5)*.05*dot(v-.5,v-.5)*4.;float far=smoothstep(focus*1.02,focus*1.5,z);mv*=blur*far;float ml=length(mv);mv*=min(1.,.06/max(ml,1e-5));if(ml>.0006){vec3 a=c;float n=1.,jt=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;for(int i=1;i<8;i++){vec2 p=u-mv*((float(i)+jt)/7.-.571);float zz=nf.x*nf.y/(nf.y-texture(d,p).r*(nf.y-nf.x));float k=step(focus*1.02,zz);a+=texture(t,p).rgb*k;n+=k;}c=a/n;}}
 c+=texture(bl,u).rgb*bk;c+=texture(ry,u).rgb*rk;c*=ex;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat*1.08*(1.-grey));
 vec3 m=vec3(.59719*c.r+.35458*c.g+.04823*c.b,.07600*c.r+.90834*c.g+.01566*c.b,.02840*c.r+.13383*c.g+.83777*c.b);c=tm(m*1.05);c=clamp(vec3(1.60475*c.r-.53108*c.g-.07367*c.b,-.10208*c.r+1.10813*c.g-.00605*c.b,-.00327*c.r-.07276*c.g+1.07602*c.b),0.,1.);
 c=mix(c,c*c*(3.-2.*c),.22);vec2 vg=(v-.5)*vec2(min(asp,1.6)*.78,1.);float e=smoothstep(.32,.95,length(vg));c*=1.-.30*e;c=mix(c,vec3(.75,.05,.02),hurt*smoothstep(.34,.95,length(vg))*.5);
 c=mix(c,vec3(1.,.98,.94),white)*(1.-fade);c=pow(max(c,0.),vec3(1./2.2));float gr=fract(sin(dot(gl_FragCoord.xy+fract(time)*61.,vec2(12.9898,78.233)))*43758.5453);c+=(gr-.5)*.014;
 // a circle that shuts round him: where, how wide (parts of the picture's height), a warm line at its edge
 if(iris.z<5.){float d=length((v-iris.xy)*vec2(asp,1.))-iris.z,e=1.5/res.y;c=mix(c,vec3(1.,.80,.42),smoothstep(-.011-e,-.011+e,d)*step(.012,iris.z));c=mix(c,vec3(.035,.050,.085),smoothstep(-e,e,d));}
 o=vec4(c,1.);}`, { t: t(), bl: t(), ry: t(), d: t(), was: { value: new THREE.Matrix4() }, nf: v2(), blur: { value: 0 }, focus: { value: 5 }, ex: { value: 1 }, bk: { value: .1 }, rk: { value: 0 }, time: { value: 0 }, fade: { value: 0 }, white: { value: 0 }, sat: { value: 1 }, asp: { value: 1 }, hurt: { value: 0 }, grey: { value: 0 }, iris: { value: this.iris }, res: v2(), shock: { value: [0, 0, 0].map(() => new THREE.Vector4()) }, shK: { value: [0, 0, 0] }, iVP: { value: new THREE.Matrix4() }, cam: { value: new V3() } });
  }
  pass(m, rt) { this.fs.material = m; this.r.setRenderTarget(rt); this.r.render(this.fsScene, this.fsCam); }
  shock(p, size = 4, power = 1) { this.shocks.push({ p: p.clone(), t: 0, size, power }); if (this.shocks.length > 3) this.shocks.shift(); }
  step(dt) { for (const s of this.shocks) s.t += dt; this.shocks = this.shocks.filter(s => s.t < .45); for (const h of this.hots) h.t += dt; this.hots = this.hots.filter(h => h.t < h.life); }
  // hot air over p for a while
  heat(p, size = 1.5, power = 1, life = .6) { this.hots.push({ p: p.clone(), size, power, life, t: 0 }); if (this.hots.length > 4) this.hots.shift(); }
  swap(on) { for (const q of this.casters) { q[0].material = q[on ? 2 : 1]; if (q[0].L) q[0].geometry = q[0].L[on ? 1 : 0]; } }   // L: the mesh to be seen, and a lighter one for shadows and depth
  sunMap(s, focus) {
    const R = s.range, q = this.q.shadow, c = this.shCam, tex = 2 * R / q, S = U.uSun.value; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 240; c.updateProjectionMatrix(); c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(-S.x, -S.y, -S.z); c.updateMatrixWorld();
    const f = focus.clone().applyMatrix4(c.matrixWorld.clone().invert()); f.x = Math.round(f.x / tex) * tex; f.y = Math.round(f.y / tex) * tex; f.applyMatrix4(c.matrixWorld); c.position.copy(f).addScaledVector(S, 120); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); U[s.m].value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const k = U[s.t].value; U[s.t].value = null; this.r.setRenderTarget(s.rt); this.r.clear(); this.r.render(this.scene, c); U[s.t].value = k;
  }
  // the near map always, the wide one every third time or when the hero has gone some way
  shadows(focus) {
    if (this.inside) { if (this.inside !== this.sun) { this.inside = this.sun; for (const q of this.sun) { U[q.m].value.makeTranslation(1e4, 0, 0); q.at = null; this.r.setRenderTarget(q.rt); this.r.clear(); } this.r.setRenderTarget(null); } return; }   // under one roof nobody throws a shadow in the moonlight: the light of such a place is baked
    this.swap(true); const [a, b] = this.sun; this.sunMap(a, focus); if (!b.at || this.tick % 3 === 0 || b.at.distanceTo(focus) > 4 || !b.sun.equals(U.uSun.value)) { this.sunMap(b, focus); (b.at ??= new V3()).copy(focus); (b.sun ??= new V3()).copy(U.uSun.value); }
  }
  mirror(focus) {
    const e = this.eye, r = this.r; if (!e.at) { if (e.last && e.last.distanceTo(focus) < 3 && e.sun.equals(U.uSun.value)) return; e.at = focus.clone(); e.at.y += .9; e.side = 0; }
    const back = this.cube[1 - e.front], C = this.eyeCam, cam = U.uCam.value.clone(); if (C.coordinateSystem !== r.coordinateSystem) { C.coordinateSystem = r.coordinateSystem; C.updateCoordinateSystem(); } C.position.copy(e.at); C.updateMatrixWorld(true); U.uCam.value.copy(e.at); const on = U.uEnvOn.value; U.uEnvOn.value = 0; U.uScreenOn.value = 0;
    this.rough?.(true); for (const n = e.ready ? 1 : 6, t = e.side + n; e.side < t && e.side < 6; e.side++) { back.texture.generateMipmaps = e.side === 5; r.setRenderTarget(back, e.side); r.clear(); r.render(this.scene, C.children[e.side]); } this.rough?.(false); U.uCam.value.copy(cam); U.uEnvOn.value = on;
    if (e.side >= 6) { e.front = 1 - e.front; U.uEnv.value = back.texture; U.uEnvOn.value = 1; e.ready = true; (e.last ??= new V3()).copy(e.at); e.last.y -= .9; (e.sun ??= new V3()).copy(U.uSun.value); e.at = null; }
  }
  // which things belong to which drawing: 0 solid, 1 throws a shadow, 2 see-through, 3 stands still and shows in mirrors
  sort() { this.scene.traverse(o => { const m = o.material; if (!m) return; const v = m.transparent, l = o.layers; if (v !== l.isEnabled(2)) { if (v) { l.disable(0); l.enable(2); } else { l.enable(0); l.disable(2); } } if (o.userData.still && !l.isEnabled(3)) l.enable(3); }); }
  lamps() { // the strongest first, so that a phone may stop after four
    const P = U.uLampP.value, C = U.uLampC.value, k = P.map((p, i) => p.w > 0 ? (C[i].x + C[i].y + C[i].z) * p.w : -1); for (let i = 1; i < LAMPS; i++) for (let j = i; j > 0 && k[j] > k[j - 1]; j--) for (const A of [P, C, k]) [A[j], A[j - 1]] = [A[j - 1], A[j]];
  }
  // the last picture, kept at half size, for something to be shown in front of it
  keep() { const w = Math.max(2, this.W >> 1), h = Math.max(2, this.H >> 1); this.kept = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }); this.all.push(this.kept); this.copy ??= new THREE.ShaderMaterial({ glslVersion: G3, uniforms: { t: { value: null } }, vertexShader: 'out vec2 v; void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float; in vec2 v; out vec4 o; uniform sampler2D t; void main(){o=vec4(min(texture(t,v).rgb,vec3(20.)),1.);}', depthTest: false, depthWrite: false }); this.copy.uniforms.t.value = this.mid.texture; this.pass(this.copy, this.kept); }
  // makes the programs of everything in the place, also of what is hidden or behind him
  ready() { this.r.setRenderTarget(this.rt); this.r.compile(this.scene, this.cam); this.r.setRenderTarget(null); }
  drop() { if (this.kept) { this.all.splice(this.all.indexOf(this.kept), 1); this.kept.dispose(); this.kept = null; } }
  // a small scene of its own with its own light over a backdrop. The world is not drawn: this is cheaper than a frame of play
  still(scene, cam, back, light, things) {
    const r = this.r, was = {}, old = [this.scene, this.cam, this.shocks, this.hots, this.was?.clone(), this.blur, this.rays, this.exposure, this.sat, this.bloom, this.hurt, this.grey]; for (const k in light) { was[k] = U[k].value; U[k].value = light[k]; } const on = U.uScreenOn.value; U.uScreenOn.value = 0;
    this.scene = scene; this.cam = cam; this.shocks = []; this.hots = []; this.blur = this.rays = this.hurt = this.grey = 0; this.exposure = 1; this.sat = 1.12; this.bloom = 1.25; r.info.reset(); cam.updateMatrixWorld(); scene.updateMatrixWorld(); this.sort(); U.uCam.value.copy(cam.position); (this.vp ??= new THREE.Matrix4()).multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); (this.iVP ??= new THREE.Matrix4()).copy(this.vp).invert(); U.uNearFar.value.set(cam.near, cam.far);
    const O = new V3(); r.setClearColor(0, 0); for (const w of things) w.mesh.material = w.deep; this.sunMap(this.sun[0], O); for (const w of things) w.mesh.material = w.mat; this.sun[1].at = null; U.uShadowM2.value.makeTranslation(1e4, 0, 0);
    r.setRenderTarget(this.air[0]); r.clear(); U.uRes.value.set(this.W, this.H, 1 / this.W, 1 / this.H); r.setRenderTarget(this.rt); r.clear(); this.fs.material = back; r.render(this.fsScene, this.fsCam); r.render(scene, cam); this.finish(O);
    for (const k in was) U[k].value = was[k]; U.uScreenOn.value = on; [this.scene, this.cam, this.shocks, this.hots, this.was, this.blur, this.rays, this.exposure, this.sat, this.bloom, this.hurt, this.grey] = old; U.uCam.value.copy(this.cam.position);
  }
  frame(focus) {
    const r = this.r, cam = this.cam, S = this.scr, q = this.q, set = (m, o) => { for (const n in o) m.uniforms[n].value = o[n]; }; this.tick++; r.info.reset(); cam.updateMatrixWorld(); this.before?.(focus || cam.position); cam.layers.set(0); U.uCam.value.copy(cam.position); (this.fr ??= new THREE.Frustum()).setFromProjectionMatrix((this.frM ??= new THREE.Matrix4()).multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); this.scene.updateMatrixWorld(); this.sort(); this.lamps(); r.setClearColor(0, 0); const at = focus || cam.position; this.shadows(at);
    U.uNearFar.value.set(cam.near, cam.far); const vp = this.vp ??= new THREE.Matrix4(), iVP = this.iVP ??= new THREE.Matrix4(); vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); iVP.copy(vp).invert(); const ty = Math.tan(cam.fov * Math.PI / 360);
    if (q.ao) { // depth of the solid things at half size, and what follows from it
      const a = S.ao.uniforms, p = this.pre; cam.layers.set(1); r.setRenderTarget(p); r.clear(); r.render(this.scene, cam); cam.layers.set(0); a.d.value = p.depthTexture; a.px.value.set(1 / p.width, 1 / p.height); a.nf.value.set(cam.near, cam.far); a.ta.value.set(ty * cam.aspect, ty); a.sun.value.copy(U.uSun.value).transformDirection(cam.matrixWorldInverse); a.N.value = q.ao; a.K.value = q.ao > 8 ? 8 : 5;
      this.pass(S.ao, this.shade[1]); const s = S.soft.uniforms; s.t.value = this.shade[1].texture; s.px.value.set(1 / p.width, 0); this.pass(S.soft, this.shade[0]); s.t.value = this.shade[0].texture; s.px.value.set(0, 1 / p.height); this.pass(S.soft, this.shade[1]); U.uScreen.value = this.shade[1].texture;
    }
    this.swap(false); this.mirror(at); U.uScreenOn.value = q.ao ? 1 : 0; U.uPre.value = this.pre.depthTexture; U.uPrev.value = this.mid.texture; U.uPrevOn.value = this.was ? 1 : 0; U.uVP.value.copy(vp); if (this.was) U.uWas.value.copy(this.was); U.uRes.value.set(this.W, this.H, 1 / this.W, 1 / this.H); r.setClearColor(0, 1); r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, cam); r.setClearColor(0, 0);
    const deep = this.rt.depthTexture; if (q.haze) { const h = S.haze.uniforms, s = S.hazeSoft.uniforms; h.d.value = deep; h.iVP.value.copy(iVP); h.N.value = q.haze; h.thick.value = .012 * this.haze; this.pass(S.haze, this.air[0]); s.t.value = this.air[0].texture; s.px.value.set(1 / this.air[0].width, 0); this.pass(S.hazeSoft, this.air[1]); s.t.value = this.air[1].texture; s.px.value.set(0, 1 / this.air[0].height); this.pass(S.hazeSoft, this.air[0]); }
    this.finish(at);
  }
  // see-through things, joining, glow, tone
  finish(at) {
    const q = this.q, r = this.r, cam = this.cam, S = this.scr, vp = this.vp, iVP = this.iVP, deep = this.rt.depthTexture, set = (m, o) => { for (const n in o) m.uniforms[n].value = o[n]; }; U.uDepth.value = deep;
    { const v = this.veil; U.uRes.value.set(v.width, v.height, 1 / v.width, 1 / v.height); cam.layers.set(2); r.setRenderTarget(v); r.clear(); r.render(this.scene, cam); cam.layers.set(0); }
    { const j = S.join.uniforms; set(S.join, { c: this.rt.texture, f: this.veil.texture, h: this.air[0].texture, time: U.uTime.value }); j.iVP.value.copy(iVP); j.cam.value.copy(cam.position); for (let i = 0; i < 4; i++) { const h = this.hots[i]; j.hk.value[i] = h ? h.power * Math.max(0, 1 - h.t / h.life) : 0; if (h) j.hot.value[i].set(h.p.x, h.p.y + h.t * .8, h.p.z, h.size); } this.pass(S.join, this.mid); }
    // scenes only. lens: { z: metres to the focus, n: f-stop, mm }
    let pic = this.mid; if (this.lens) { const L = this.lens, f = L.mm / 1000, k = f * f / (L.n * Math.max(.2, L.z - f)) / .024, l = [k, L.z, .024]; if (!this.film) { const o = { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }, m = (a, b) => { const t = new THREE.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), o); this.all.push(t); return t; }; this.film = [m(this.W / 2, this.H / 2), m(this.W / 2, this.H / 2), m(this.W, this.H)]; } const [A, Z, F] = this.film, a = S.coc.uniforms, b = S.bokeh.uniforms, c = S.focus.uniforms;
      a.c.value = this.mid.texture; a.d.value = deep; a.px.value.set(1 / this.W, 1 / this.H); a.nf.value.set(cam.near, cam.far); a.le.value.set(...l); this.pass(S.coc, A); b.t.value = A.texture; b.px.value.set(1 / A.width, 1 / A.height); b.mx.value = l[2]; b.N.value = q.ao > 8 ? 40 : 22; this.pass(S.bokeh, Z); c.c.value = this.mid.texture; c.b.value = Z.texture; c.d.value = deep; c.nf.value.set(cam.near, cam.far); c.px.value.set(1 / this.W, 1 / this.H); c.le.value.set(...l); this.pass(S.focus, F); pic = F; }
    let src = pic; const D = this.pDown.uniforms, P = this.pUp.uniforms, O = this.pOut.uniforms, Y = this.pRay.uniforms;
    for (let i = 0; i < 6; i++) { D.t.value = src.texture; D.px.value.set(1 / src.width, 1 / src.height); D.first.value = i ? 0 : 1; this.pass(this.pDown, this.mips[i][0]); src = this.mips[i][0]; }
    let up = this.mips[5][0]; for (let i = 4; i >= 0; i--) { P.t.value = up.texture; P.b.value = this.mips[i][0].texture; P.px.value.set(1 / up.width, 1 / up.height); this.pass(this.pUp, this.mips[i][1]); up = this.mips[i][1]; }
    const sp = U.uSun.value.clone().multiplyScalar(1000).add(cam.position).project(cam), fw = cam.getWorldDirection(new V3()).dot(U.uSun.value), rk = Math.max(0, fw - .1) / .9 * this.rays;
    if (rk > .01) { Y.s.value.set(sp.x * .5 + .5, sp.y * .5 + .5); Y.t.value = this.mid.texture; Y.first.value = 1; Y.len.value = .16; this.pass(this.pRay, this.ray[0]); Y.first.value = 0; Y.t.value = this.ray[0].texture; Y.len.value = .75; this.pass(this.pRay, this.ray[1]); }
    set(this.pOut, { t: (this.look ? this[this.look][1] || this[this.look] : pic).texture, bl: up.texture, ry: this.ray[1].texture, d: deep, rk: rk > .01 ? rk : 0, ex: this.exposure, bk: .085 * this.bloom, time: U.uTime.value, fade: this.fade, white: this.white, sat: this.sat, hurt: this.hurt, grey: this.grey || 0, asp: cam.aspect, blur: this.was ? this.blur : 0 }); O.nf.value.set(cam.near, cam.far); O.res.value.set(this.W, this.H); O.cam.value.copy(cam.position); O.iVP.value.copy(iVP); O.was.value.copy(this.was || vp); O.focus.value = at.distanceTo(cam.position);
    for (let i = 0; i < 3; i++) { const s = this.shocks[i]; O.shK.value[i] = s ? s.power * (1 - s.t / .45) ** 2 : 0; if (s) O.shock.value[i].set(s.p.x, s.p.y, s.p.z, .3 + s.size * (1 - (1 - s.t / .45) ** 2)); } this.pass(this.pOut, null); if (this.over) this.over(); (this.was ??= new THREE.Matrix4()).copy(vp);
  }
}
// dust in the air round the camera, seen where the sun gets to it
export function makeMotes(R, n = 260) {
  const p = new Float32Array(n * 3).map(() => Math.random()), G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(G, mat(COMMON + SHADOW + `out vec4 c;void main(){vec3 b=vec3(16.,9.,16.),q=position*b+vec3(sin(uTime*.13+position.y*40.)*.8,sin(uTime*.21+position.x*30.)*.5-uTime*.04,cos(uTime*.11+position.z*50.)*.8);vec3 w=mod(q-uCam,b)-b*.5+uCam;float d=length(w-uCam);float s=max(dot(normalize(w-uCam),uSun),0.);c=vec4(uSunCol*(.10+.55*pow(s,4.)),shadowAt(w,vec3(0.),1.)*smoothstep(.6,2.,d)*smoothstep(8.,5.,d)*(.35+.65*fract(position.x*91.7))*(.6+.4*sin(uTime*(1.+position.z*2.)+position.x*90.)));vec4 g=projectionMatrix*viewMatrix*vec4(w,1.);gl_PointSize=max(1.,uRes.y*.0065*(.5+fract(position.y*57.3))/d*2.);if(c.a<.02)g=vec4(2.,2.,2.,1.);gl_Position=g;}`,
    `in vec4 c;out vec4 o;void main(){float d=length(gl_PointCoord*2.-1.);o=vec4(c.rgb,c.a*exp(-d*d*3.)*smoothstep(1.,.6,d));}`, { transparent: true, extra: ADD })); m.frustumCulled = false; m.renderOrder = 7; R.scene.add(m); return m;
}
// ---- the sky with clouds and, if the place has them, worlds hanging in it
export function makeSky(place) {
  const planets = place.planets || [], glsl = planets.map((p, i) => { const f = a => a.map(x => Number(x).toFixed(4)).join(','), l = Math.hypot(...p.at); return `c=planet(c,n,vec3(${f(p.at.map(x => x / l))}),${p.r.toFixed(4)},vec3(${f(p.a)}),vec3(${f(p.b)}),vec3(${f(p.ax || [.2, 1, .1])}),${(p.ring || 0).toFixed(3)},${(p.haze ?? .35).toFixed(3)},${i}.);`; }).join('\n');
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), mat(`out vec3 d; void main(){d=mat3(modelMatrix)*position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*10.,1.);gl_Position=p.xyww;}`, COMMON + /* glsl */`in vec3 d; out vec4 o;
float dens(vec2 p){vec4 a=texture(uNoise,p*.06+uTime*.0005),b=texture(uNoise,p*.21+uTime*.0009);return smoothstep(1.-uCloud,1.35-uCloud*.6,a.r*.66+b.g*.34+texture(uNoise,p*.7).b*.12);}
// at: where, r: angular size, a and b: colours, ax: axis, ring: how wide
vec3 planet(vec3 c,vec3 n,vec3 at,float r,vec3 a,vec3 b,vec3 ax,float ring,float hz,float id){ax=normalize(ax);float cs=dot(n,at);if(cs<.2)return c;vec3 q=n/cs-at;float d=length(q)/r;float front=0.;vec3 rc=vec3(0.);float ra=0.;
 if(ring>0.){float den=dot(n,ax);float t=dot(at,ax)/den;vec3 h=n*t-at;float R=length(h)/r;if(t>0.&&R>1.25&&R<1.25+ring){float k=(R-1.25)/ring;float s=texture(uNoise,vec2(k*.9+id*.3,.37)).r;s=smoothstep(.35,.62,s+.12*sin(k*60.));ra=s*smoothstep(0.,.06,k)*smoothstep(1.,.85,k)*.85;rc=mix(a,b,texture(uNoise,vec2(k*2.,.7)).g)*1.15;front=t<1.?1.:0.;vec3 back=h+uSun*2.;float sh=dot(h,uSun);rc*=1.-.6*smoothstep(.02,-.10,sh)*smoothstep(r*1.12,r*.72,length(h-uSun*sh));}}
 vec3 air=c;if(ra>0.&&front<.5)c=mix(c,rc*uSunCol*.13+air*.75,ra);
 if(d<1.){vec3 N=normalize(q/r-at*sqrt(1.-d*d));float lat=dot(N,ax);vec3 sd=normalize(cross(ax,vec3(.3,.1,.9)));float lon=atan(dot(N,sd),dot(N,cross(ax,sd)));vec4 w=texture(uNoise,vec2(lon*.16,lat*.5)+id*.37);float band=texture(uNoise,vec2(.13+id*.2,lat*.55+w.g*.07)).r+.25*(w.b-.5);vec3 s=mix(a,b,smoothstep(.38,.62,band));s*=.85+.3*w.g;float l=smoothstep(-.12,.7,dot(N,uSun));float rm=pow(d,7.);vec3 pc=s*s*uSunCol*.105*(l+.04);pc+=air*mix(mix(.97,.30,l)+.4*rm*l,.26+.5*rm,min(uStars*2.,1.))+uSunCol*vec3(1.,.42,.14)*.30*rm*smoothstep(-.2,.6,dot(N,uSun));c=mix(c,pc,smoothstep(1.,.992,d));}
 if(ra>0.&&front>.5)c=mix(c,rc*uSunCol*.13+air*.75,ra);return c;}
void main(){vec3 n=normalize(d);vec3 c=skyBase(n);float s=max(dot(n,uSun),0.);
 if(uStars>.01){vec3 q=n*220.;vec3 id=floor(q),fr=fract(q)-.5;float h=hash(id.xy+id.z*17.3);float st=smoothstep(.986,1.,h)*smoothstep(.42,0.,length(fr))*(.6+.4*sin(uTime*(1.+h*3.)+h*600.));vec4 mn=texture(uNoise,n.xy*.7+n.z*.4),m2=texture(uNoise,n.zy*1.7+n.x*.3);c+=uStars*(st*vec3(1.6,1.7,2.)+smoothstep(.45,.85,mn.r)*mix(uHaze,uHazeSun,m2.g)*.8);}
 ${glsl}
 c+=uSunCol*smoothstep(.99955,.99972,dot(n,uSun))*7.*(1.-uCloud*.5);
 if(n.y>.004&&uCloud>.01){vec2 p=n.xz/(n.y+.12);float dn=dens(p);${planets.length ? `dn*=1.-.72*smoothstep(${(planets[0].r * 1.05).toFixed(3)},${(planets[0].r * .8).toFixed(3)},length(n-vec3(${planets[0].at.map(x => (x / Math.hypot(...planets[0].at)).toFixed(4)).join(',')})));` : ''}vec2 l=normalize(uSun.xz)*.5;float sh=dens(p+l)*.7+dens(p+l*2.)*.4;vec3 lt=uSunCol*(.27+.35*pow(s,6.)+.7*pow(s,40.))*(exp(-sh*1.6)+.25*exp(-sh*.4));vec3 cl=mix(uHor,vec3(luma(uHor)),.55)*.95+uHazeSun*.16+lt*1.15;c=mix(c,mix(hazeCol(n),cl,smoothstep(0.,.25,n.y)),dn*smoothstep(.004,.13,n.y)*.92);}
 c=mix(hazeCol(n),c,smoothstep(-.02,.05,n.y));o=vec4(c,1.);}`, { depthWrite: false, side: THREE.BackSide })); m.frustumCulled = false; m.renderOrder = 50; m.userData.still = true; return m;
}
