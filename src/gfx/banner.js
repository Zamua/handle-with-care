// A new weapon's name on a ribbon right across the picture, with Hob standing in front of it. It is drawn over the finished picture, like a button, but he is left out of it: he is drawn once more as a white shape, and where that is, no ribbon.
import * as THREE from 'three';
const V4 = THREE.Vector4, rgb = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3(n >> 16, n >> 8 & 255, n & 255).divideScalar(255); };
const FS = /* glsl */`precision highp float; in vec2 v; out vec4 o; uniform sampler2D mask,name; uniform vec3 col; uniform vec4 at,txt; uniform vec2 px; uniform float asp,t,out_,pop;
float hash(float n){return fract(sin(n*127.1)*43758.5453);} float n1(float x){float i=floor(x),f=x-i;return mix(hash(i),hash(i+1.),f*f*(3.-2.*f));}
float body(vec2 u){return texture(mask,u).r;}
void over(inout vec4 c,vec3 a,float k){c=vec4(mix(c.rgb*c.a,a,k),c.a+(1.-c.a)*k);c.rgb/=max(c.a,1e-4);}
void main(){
 vec2 p=(v-.5)*vec2(asp,1.)-at.xy;float ca=cos(at.w),sa=sin(at.w);vec2 q=vec2(ca*p.x+sa*p.y,-sa*p.x+ca*p.y);float h=at.z,e=1.6*px.y,W=asp*.62+.2,far=(q.x+W)/(2.*W);
 // it shoots in from the left, each stripe a little later, and leaves to the right
 float tear=(n1(q.y*46.)-.5)*.10+(n1(q.y*13.+4.)-.5)*.10;
 #define RUN(d,s) (smoothstep(0.,.012,(1.-pow(1.-clamp((t-d)/s,0.,1.),3.))*1.25-far+tear)*smoothstep(0.,.012,far+tear+.12-(out_>d*.6?pow(clamp((out_-d*.6)/.20,0.,1.),1.7)*1.4:0.)))
 vec4 c=vec4(0.);vec3 navy=vec3(.035,.085,.16),cream=vec3(1.,.965,.87);
 float r0=RUN(.05,.26),r1=RUN(0.,.20),r2=RUN(.09,.30),y=q.y+(q.x*.035);
 over(c,navy*.5,.42*smoothstep(h*1.9,h*.9,abs(q.y+h*.22))*r1);
 over(c,navy,smoothstep(e,0.,abs(q.y-q.x*.030)-h*1.22)*r0);
 over(c,cream,smoothstep(e,0.,abs(abs(y)-h*1.13)-h*.045)*r2);
 // the ribbon: streaks that rush by, dots like print, its own name very large and faint
 {float k=q.y/h,s=n1(q.y*90.+3.)*.6+n1(q.y*31.)*.4,sp=n1(q.x*(1.3+s)-t*(5.+9.*s)+s*40.),st=smoothstep(.55,.95,sp)*smoothstep(.35,.8,s);vec3 a=mix(col*vec3(.70,.62,.72),col,smoothstep(-1.1,.5,k));a=mix(a,mix(col,vec3(1.),.45),st*.55);
  vec2 g=mat2(.7071,-.7071,.7071,.7071)*q/(h*.115);float d=length(fract(g)-.5),z=clamp(.52-far*.62-k*.10,0.,.5);a=mix(a,col*vec3(.55,.46,.58),smoothstep(z+.06,z-.06,d)*.55*step(.02,z));
  vec2 b=vec2((q.x+t*.16)/(txt.z*2.3)+.5,q.y/(txt.w*2.3)+.5);b.x=fract(b.x);a=mix(a,mix(col,vec3(1.),.30),texture(name,b).r*.28);
  a+=.12*smoothstep(.86,1.,k);over(c,a,smoothstep(e,0.,abs(q.y)-h)*r1);}
 // the name
 {float g=clamp((t-.12)/.22,0.,1.),b=1.-pow(1.-g,3.),z=1.+(1.-b)*1.1;vec2 u=(q-vec2(txt.x+(1.-b)*.5-(t-.3)*.012,txt.y))/(txt.zw*z)+.5;float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.),on=smoothstep(0.,.35,g)*r1;
  vec2 u2=u+vec2(-.010*txt.w/txt.z*4.,.055);float i2=step(0.,u2.x)*step(u2.x,1.)*step(0.,u2.y)*step(u2.y,1.);vec4 m=texture(name,u)*in_;
  over(c,navy*.55,texture(name,u2).g*i2*.75*on);over(c,navy,m.g*on);
  float sh=smoothstep(.05,0.,abs(u.x-u.y*.10-(t-.55)*1.5+.05));vec3 w=mix(vec3(1.,.80,.36),cream,smoothstep(.30,.62,u.y));w=mix(w,vec3(1.),sh);over(c,w,m.r*on);}
 // Hob: his shadow falls on it, a light line goes round him
 vec2 so=vec2(.020/asp,-.022);float s=0.;for(int i=0;i<8;i++){float a=float(i)*.785;s+=textureLod(mask,v-so+vec2(cos(a)/asp,sin(a))*.012,3.).r;}c.rgb*=1.-.55*smoothstep(0.,1.,s/8.);
 float m=body(v),l=m;for(int i=0;i<12;i++){float a=float(i)*.5236;l=max(l,body(v+vec2(cos(a)/asp,sin(a))*.0065));}over(c,cream,smoothstep(.2,.8,l)*c.a);
 c.a*=1.-m;float f=pop*exp(-dot(p,p)*1.2);o=vec4(c.rgb*c.a+vec3(1.,.95,.84)*f*(1.-c.a*.5),c.a);}`;
export class Banner {
  constructor(R) {
    this.R = R; const c = this.cv = document.createElement('canvas'); c.width = 1536; c.height = 320; this.tex = new THREE.CanvasTexture(c); this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.anisotropy = 4; this.on = false;
    this.mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { mask: { value: null }, name: { value: this.tex }, col: { value: rgb('#ff8a1f') }, at: { value: new V4() }, txt: { value: new V4() }, px: { value: new THREE.Vector2() }, asp: { value: 1 }, t: { value: 0 }, out_: { value: 0 }, pop: { value: 0 } }, vertexShader: 'out vec2 v; void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  }
  // the letters: red is what is filled, green is that and the thick line round it
  write(name) {
    if (this.name === name) return; this.name = name; const c = this.cv, x = c.getContext('2d'); let f = 230; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.font = f + 'px L'; const w = x.measureText(name).width; if (w > c.width - 90) f *= (c.width - 90) / w; x.font = f + 'px L'; this.wide = Math.min(w, c.width - 90) + 70; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 44; x.strokeStyle = '#0f0'; x.fillStyle = '#ff0'; x.strokeText(name, c.width / 2, c.height * .52); x.fillText(name, c.width / 2, c.height * .52); this.tex.needsUpdate = true;
  }
  // ahead of time: the letters are drawn and on the graphics chip before the name is wanted
  ready(name) { this.write(name); this.R.r.initTexture(this.tex); }
  // who: the hero's drawing. side: where he stands, -1 the left edge to 1 the right one
  show(name, col, who, side = -.48) { this.write(name); this.mat.uniforms.col.value.copy(rgb(col)); this.who = who; this.side = side; this.t = 0; this.out = 0; this.on = true; this.R.over = () => this.draw(); }
  // s seconds until it has gone
  hide() { if (this.on && !this.out) this.out = 1e-3; }
  end() { this.on = false; this.R.over = null; this.rt?.dispose(); this.rt = null; }
  step(dt) { if (!this.on) return; this.t += dt; if (this.out && (this.out += dt) > .34) this.end(); }
  draw() {
    const R = this.R, r = R.r, u = this.mat.uniforms, asp = R.cam.aspect, H = this.who, L = [H.B.mesh, H.gun?.mesh, ...(H.extras?.() || [])].filter(m => m?.visible), was = L.map(m => m.material); if (!this.rt || this.rt.width !== R.W || this.rt.height !== R.H) { this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(R.W, R.H, { samples: 4, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); }
    const cam = R.cam; for (const m of L) { m.layers.enable(4); const c = R.casters.find(c => c[0] === m); if (c) m.material = c[2]; } cam.layers.set(4); r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear(); if (H.show) r.render(R.scene, cam); cam.layers.set(0); L.forEach((m, i) => { m.material = was[i]; m.layers.disable(4); });
    // the ribbon keeps its share of the picture; on a tall one it goes above his middle, with the name over the whole width
    const tall = asp < 1, h = tall ? .085 * Math.max(.75, asp / .5) : Math.min(.165, .105 * asp), room = tall ? asp * .90 : asp * .60, cx = tall ? 0 : asp * .175, w = Math.min(room, h * 1.62 * this.wide / 230), k = w / this.wide;
    u.mask.value = this.rt.texture; u.asp.value = asp; u.px.value.set(1 / R.W, 1 / R.H); u.at.value.set(0, tall ? .10 : -.03, h, tall ? .09 : .075); u.txt.value.set(this.side > 0 ? -cx : cx, 0, k * this.cv.width, k * this.cv.height); u.t.value = this.t; u.out_.value = this.out; u.pop.value = .75 * Math.exp(-this.t * 7); R.pass(this.mat, null);
  }
}
