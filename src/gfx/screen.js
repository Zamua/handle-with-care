// What is worked out from the depth of the picture: shade in corners, small contact shadows, haze with the sun in it, and the last joining of it all.
import * as THREE from 'three';
import { U, COMMON, SHADOW } from './shaders.js';
const t = () => ({ value: null }), n = v => ({ value: v }), v2 = () => ({ value: new THREE.Vector2() }), v4 = () => ({ value: new THREE.Vector4() }), m4 = () => ({ value: new THREE.Matrix4() });
const M = (fs, u, common) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: common ? { ...U, ...u } : u, vertexShader: `out vec2 v; void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`, fragmentShader: (common || 'precision highp float; ') + `in vec2 v; out vec4 o; ` + fs, depthTest: false, depthWrite: false });
export const makeScreen = () => ({
  // r shade, g contact shadow, b how far away
  ao: M(/* glsl */`uniform sampler2D d; uniform vec2 px,nf,ta; uniform vec3 sun; uniform float reach; uniform int N,K;
float lin(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));} vec3 at(vec2 q){float z=lin(texture(d,q).r);return vec3((q*2.-1.)*ta*z,-z);}
void main(){vec3 P=at(v);float z=-P.z;if(z>140.){o=vec4(1.,1.,z,1.);return;}
 vec3 l=P-at(v-vec2(px.x,0.)),r=at(v+vec2(px.x,0.))-P,b=P-at(v-vec2(0.,px.y)),u=at(v+vec2(0.,px.y))-P;vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(u.z)?b:u));
 float g=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),R=reach*(1.+z*.03);vec2 s=min(R/(ta*z)*.5,vec2(.16));float sum=0.;
 for(int i=0;i<N;i++){float k=(float(i)+g*.9+.1)/float(N),a=float(i)*2.39996+g*6.2832;vec3 w=at(v+vec2(cos(a),sin(a))*s*k*sqrt(k))-P;float q=dot(w,w);sum+=max(0.,1.-q/(R*R))*max(0.,dot(w,n)-.004-z*.0012)/sqrt(q+1e-4);}
 float ao=max(0.,1.-sum/float(N)*4.6);ao*=mix(ao,1.,.45);float sh=1.;float L=.10+z*.022;vec3 q=P+n*(.004+z*.0011),st=sun*L/float(K);
 if(dot(n,sun)>.02&&z<45.){q+=st*g;for(int i=0;i<K;i++){vec2 c=q.xy/(-q.z*ta)*.5+.5;float e=-q.z-lin(texture(d,c).r);if(e>.002+z*.0008&&e<.06+z*.02){sh=mix(.12,1.,float(i)/float(K)*.8);break;}q+=st;}sh=mix(sh,1.,smoothstep(28.,45.,z));}
 o=vec4(ao,sh,z,1.);}`, { d: t(), px: v2(), nf: v2(), ta: v2(), sun: n(new THREE.Vector3()), reach: n(1.15), N: n(12), K: n(8) }),
  soft: M(`uniform sampler2D t; uniform vec2 px; void main(){vec4 c=texture(t,v);vec2 a=c.rg*.3;float w=.3;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture(t,v+px*float(i));float k=.18*exp(-abs(q.b-c.b)/(.02*c.b+.02)*1.6);a+=q.rg*k;w+=k;}o=vec4(a/w,c.b,1.);}`, { t: t(), px: v2() }),
  // sunlight on the haze between here and what is seen
  haze: M(/* glsl */`uniform sampler2D d; uniform mat4 iVP; uniform int N; uniform float thick;
void main(){float z=texture(d,v).r;vec4 q=iVP*vec4(v*2.-1.,z*2.-1.,1.);vec3 w=q.xyz/q.w-uCam;float L=length(w);vec3 r=w/L;L=min(L,70.);float g=dither(),s=max(dot(r,uSun),0.);float ph=.07+.30*pow(s,3.)+.55*pow(s,16.);float a=0.,T=1.,pr=0.;
 for(int i=0;i<N;i++){float k=(float(i)+g)/float(N);float x=L*k*k,ds=x-pr;pr=x;vec3 p=uCam+r*x;float den=thick*smoothstep(3.,26.,x)*1.7*(.35+.65*exp(-max(p.y-uFog.z,0.)*.045))*(.55+.9*texture(uNoise,p.xz*.017+vec2(p.y*.05+uTime*.004,uTime*.003)).r);T*=exp(-den*ds);a+=shadowAt(p,vec3(0.),1.)*den*ds*T;}
 o=vec4(uSunCol*mix(uZen/max(luma(uZen),.01)*.55,vec3(1.05,.92,.72),smoothstep(-.1,.75,dot(r,uSun)))*a*ph,1.);}`, { d: t(), iVP: m4(), N: n(14), thick: n(.012) }, COMMON + SHADOW),
  hazeSoft: M(`uniform sampler2D t; uniform vec2 px; void main(){vec3 a=texture(t,v).rgb*.2;for(int i=1;i<=3;i++){vec2 k=px*float(i);a+=(texture(t,v+k).rgb+texture(t,v-k).rgb)*(i==1?.17:i==2?.13:.10);}o=vec4(a,1.);}`, { t: t(), px: v2() }),
  // hot air bends what lies behind it; see-through things over it all
  join: M(/* glsl */`uniform sampler2D c,f,h; uniform mat4 iVP; uniform vec3 cam; uniform vec4 hot[4]; uniform float hk[4],time; uniform sampler2D noise;
// one point whose colour is no number would spread into a dark or coloured blot with the glow: its neighbours stand in for it, in every place
float most(vec4 a){return max(a.r,max(a.g,a.b));}
vec4 ok(vec2 u){vec4 a=texture(c,u);bool fine=all(lessThan(abs(a),vec4(1e4)));float m=most(a);if(fine&&(m<4.||m<9.*max(min(a.r,min(a.g,a.b)),.02)))return a;
 // no number, or one glaring pure colour: kept only if the points beside it are bright too
 vec2 p=2./vec2(textureSize(c,0));vec4 g=vec4(0.);float n=0.,w=0.;for(int i=0;i<4;i++){vec4 b=texture(c,u+p*vec2(i<2?float(i*2-1):0.,i>1?float(i*2-5):0.));if(all(lessThan(abs(b),vec4(1e4)))){g+=b;n++;w=max(w,most(b));}}return fine&&m<w*3.?a:g/max(n,1.);}
void main(){vec2 u=v;vec4 q=iVP*vec4(v*2.-1.,1.,1.);vec3 r=normalize(q.xyz/q.w-cam);for(int i=0;i<4;i++)if(hk[i]>.001){vec3 e=hot[i].xyz-cam;float al=max(dot(e,r),0.),b=length(e-r*al)/hot[i].w;if(b<1.){vec2 w=texture(noise,v*2.2*vec2(1.6,1.)-vec2(0.,time*.55)).rg-.5;u+=w*hk[i]*(1.-b*b)*.05/max(1.,al*.16);}}
 vec4 a=ok(u),s=texture(f,u);if(!all(lessThan(abs(s),vec4(1e4))))s=vec4(0.);o=vec4((a.rgb+texture(h,v).rgb)*(1.-s.a)+s.rgb,a.a*(1.-s.a));o.rgb=max(o.rgb,0.);}`, { c: t(), f: t(), h: t(), iVP: m4(), cam: n(new THREE.Vector3()), hot: n([0, 0, 0, 0].map(() => new THREE.Vector4())), hk: n([0, 0, 0, 0]), time: n(0), noise: U.uNoise }),
  // a lens: what lies before or behind the focus goes soft. A half size picture with the size of the blur in a (shares of the height, minus: nearer than the focus), the blur itself, and both put together
  coc: M(`uniform sampler2D c,d; uniform vec2 px,nf; uniform vec3 le; float lin(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
void main(){float z=1e9;vec3 s=vec3(0.);float n=0.;for(int i=0;i<4;i++){vec2 q=v+px*(vec2(float(i&1),float(i>>1))-.5);z=min(z,lin(texture(d,q).r));vec3 a=min(texture(c,q).rgb,vec3(24.));float w=1./(1.+max(a.r,max(a.g,a.b))*.25);s+=a*w;n+=w;}o=vec4(s/n,clamp(le.x*(z-le.y)/z,-le.z*1.2,le.z));}`, { c: t(), d: t(), px: v2(), nf: v2(), le: n(new THREE.Vector3()) }),
  bokeh: M(`uniform sampler2D t; uniform vec2 px; uniform float mx; uniform int N;
void main(){vec4 c=texture(t,v);float h=1./px.y,cc=c.a*h,R=mx*h*1.2,g=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.2832;vec3 a=c.rgb;float w=1.,near=0.;
 for(int i=0;i<N;i++){float r=sqrt((float(i)+.5)/float(N))*R,an=float(i)*2.39996+g;vec4 s=texture(t,v+vec2(cos(an),sin(an))*r*px);float sc=s.a*h;if(sc>cc)sc=clamp(sc,0.,abs(cc)*2.);float k=smoothstep(r-1.,r+1.,abs(sc));a+=mix(a/w,s.rgb,k);w+=1.;if(s.a<0.)near+=k;}
 o=vec4(a/w,clamp(near/float(N)*2.2,0.,1.));}`, { t: t(), px: v2(), mx: n(.02), N: n(32) }),
  focus: M(`uniform sampler2D c,b,d; uniform vec2 nf,px; uniform vec3 le; void main(){float z=nf.x*nf.y/(nf.y-texture(d,v).r*(nf.y-nf.x)),k=clamp(le.x*(z-le.y)/z,-le.z*1.2,le.z)/px.y;vec4 a=texture(c,v);vec2 q=px*1.;vec4 s=(texture(b,v+q)+texture(b,v-q)+texture(b,v+vec2(q.x,-q.y))+texture(b,v+vec2(-q.x,q.y)))*.25;o=vec4(mix(a.rgb,s.rgb,max(smoothstep(.7,2.6,abs(k)),s.a)),a.a);}`, { c: t(), b: t(), d: t(), nf: v2(), px: v2(), le: n(new THREE.Vector3()) }),
});
