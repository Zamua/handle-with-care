// What the town is made of: where a corner goes (WORLD_V) and what a point of it is (surface()). The light is in shaders.js.
import { COMMON } from './shaders.js';
export const NAMES = ['plaster', 'panel', 'concrete', 'paving', 'tiles', 'planks', 'corrugated', 'grass', 'rock', 'sand', 'cardboard', 'steel', 'leaves', 'brick', 'cloth', 'plain', 'setts', 'slabs', 'ashlar', 'paintwood', 'rusty', 'cliff', 'soil', 'quay', 'bark', 'wicker', 'canvas', 'sprigs', 'stains', 'signs', 'goods', 'mosaic', 'trunk', 'shingle', 'endgrain', 'earth'];
export const SLOTS = 36;
// The fourth number of a corner: surface (0..63) + 64 * worn edge (0..7) + 512 * wet (0..7) + 4096 * dirt (0..7). 40 is a window with a room behind it, 41 is water in a basin
export const WORLD_V = /* glsl */`${COMMON}
in float layer; in vec4 tint; in vec4 gi; in float glow; out vec3 vP; out vec3 vN; out vec2 vUv; flat out float vL; out vec4 vT; out vec4 vG; out float vE; out vec3 vW;
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iT; uniform float uSink; uniform mat4 uLean; uniform vec3 uStay;
#ifdef AIR
uniform highp sampler3D uProbe; uniform vec3 uProbeLo,uProbeSz;
#else
in vec4 iG;
#endif
#endif
#ifdef HELD
#if HELD>1
in vec3 jQ; in vec4 jR; // many in one shape: each corner knows its place on its own thing, and how that is turned
#else
in vec4 iQ;
#endif
out vec3 vQ; flat out mat3 vQm;
#endif
void main(){float q=floor(layer+.5);vL=mod(q,64.);q=floor(q/64.);vW.x=mod(q,8.);q=floor(q/8.);vW.y=mod(q,8.);vW.z=floor(q/8.);vW/=7.;vUv=uv*32.;vT=tint;vG=gi;vE=glow;
#ifdef INST
 vec4 p=vec4(position,1.);vec4 w=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);
#ifdef SINK
 if(iB.w<100.)w.y-=uSink;if(distance(vec2(iA.w,iC.w),uStay.xy)>uStay.z)w=uLean*w;
#endif
vN=normalize(vec3(dot(iA.xyz,normal),dot(iB.xyz,normal),dot(iC.xyz,normal)));vec3 o=vec3(iA.w,iB.w,iC.w);vT.rgb*=iT.rgb;
#ifdef HELD
 vQm=mat3(normalize(vec3(iA.x,iB.x,iC.x)),normalize(vec3(iA.y,iB.y,iC.y)),normalize(vec3(iA.z,iB.z,iC.z)));
#if HELD>1
 vQ=jQ;{vec4 r=jR;vec3 a=r.xyz*2.,b=r.xyz*a,c=r.w*a;float xy=r.x*a.y,xz=r.x*a.z,yz=r.y*a.z;vQm=vQm*mat3(1.-b.y-b.z,xy+c.z,xz-c.y,xy-c.z,1.-b.x-b.z,yz+c.x,xz+c.y,yz-c.x,1.-b.x-b.y);}
#else
 vQ=position*iQ.w+iQ.xyz;
#endif
#endif
#ifdef AIR
 vec4 air_=textureLod(uProbe,(airAt(w.xyz)+vN*.6-uProbeLo)/uProbeSz,0.);vG=vec4(min(air_.rgb*1.3,vec3(1.)),min(air_.a*1.2,1.)*gi.a);vT.a=smoothstep(.25,.6,air_.a);
#ifdef LOOSE
 vG.rgb*=vec3(.86,.79,.70); // as bright as the snow it lies on
#endif
#else
 vG=vec4(iG.rgb,iG.a*gi.a);vT.a=iT.a;
#endif
#else
 vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vec3 o=w.xyz;
#endif
 if(vL==12.||vL==27.){float k=glow*2.;float t=uTime*1.7,g=.6+.4*sin(uTime*.37+w.x*.05+w.z*.04);w.xyz+=k*g*vec3(sin(t+w.x*.7+w.z*.3)+.4*sin(t*3.1+w.y*2.+w.x*2.),sin(t*1.3+w.z)*.35+.2*sin(t*3.7+w.x*3.),cos(t*.8+w.z*.6)+.4*sin(t*2.7+w.y*2.3))*.055;vE=0.;}
 if(vL==14.||vL==26.){float k=glow*2.;float t=uTime*2.6;w.xyz+=vN*k*(sin(t+w.x*1.7+w.z*1.3)*.05+sin(t*1.7+w.x*3.1)*.025);vE=0.;}
 {float k=dusk(w.xz);vG.rgb=max(vG.rgb*k,uNight);
#ifdef INST
 if(iT.a>1.5)k=1.; // it has a light of its own, whatever the lamps of the town do
#endif
 if(uFaint.w<1.&&vE>0.&&vE<.4&&vL<40.&&distance(w.xyz,uFaint.xyz)<22.){vE*=uFaint.w;vT.rgb*=mix(.35,1.,uFaint.w);}
 if(vE>0.){vE*=k;if(vL<40.)vT.rgb*=mix(.25,1.,k);}}
 vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const DEPTH_WORLD_V = /* glsl */`precision highp float; precision highp int;
in float layer; in vec4 tint; in float glow; out vec2 vUv; flat out float vL; uniform float uTime;
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC; uniform float uSink; uniform mat4 uLean; uniform vec3 uStay;
#endif
void main(){vL=mod(floor(layer+.5),64.);vUv=uv*32.;
#ifdef INST
 vec4 p=vec4(position,1.);vec4 w=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);
#ifdef SINK
 if(iB.w<100.)w.y-=uSink;if(distance(vec2(iA.w,iC.w),uStay.xy)>uStay.z)w=uLean*w;
#endif

#else
 vec4 w=modelMatrix*vec4(position,1.);
#endif
 if(vL==12.||vL==27.){float k=glow*2.;float t=uTime*1.7,g=.6+.4*sin(uTime*.37+w.x*.05+w.z*.04);w.xyz+=k*g*vec3(sin(t+w.x*.7+w.z*.3)+.4*sin(t*3.1+w.y*2.+w.x*2.),sin(t*1.3+w.z)*.35+.2*sin(t*3.7+w.x*3.),cos(t*.8+w.z*.6)+.4*sin(t*2.7+w.y*2.3))*.055;}
 gl_Position=projectionMatrix*viewMatrix*w;}`;
export const DEPTH_WORLD_F = `precision highp float; precision highp sampler2DArray; uniform sampler2DArray uTexA; uniform float uLay[${SLOTS}]; in vec2 vUv; flat in float vL; out vec4 o; void main(){if(vL>=27.&&vL<=29.&&texture(uTexA,vec3(vUv,uLay[int(vL)])).a<.5)discard;o=vec4(1.);}`;
// One shader would carry every branch to every point and make each of them slow, so there are four: ROCK (hills and cliffs), GLASS (windows, basins), CUT (leaves, stains, signs) and none of them (all the rest).
export const SURFACE = /* glsl */`
uniform sampler2DArray uTexA,uTexB; uniform float uLay[${SLOTS}]; uniform float uFine; in vec3 vP; in vec3 vN; in vec2 vUv; flat in float vL; in vec4 vT; in vec4 vG; in float vE; in vec3 vW;
// HELD: a thing that moves and turns while he stands on it. Its stone, moss and dirt lie where they are on the thing (mP, mG), not where they are in the world, or they would slide over it
#ifdef HELD
in vec3 vQ; flat in mat3 vQm;
#define mP vQ
#define mG gQ
#define OUT_(n) normalize(vQm*(n))
#else
#define mP vP
#define mG Ng
#define OUT_(n) (n)
#endif
struct Surf{vec3 alb,n,emit;float rough,metal,ao,thin,sky,alpha;};
#define TA(u,l) texture(uTexA,vec3(u,uLay[l]))
#ifdef PACKED
vec4 tB(vec3 p,vec2 a,vec2 b){p.z*=2.;return vec4(textureGrad(uTexB,p,a,b).rg,textureGrad(uTexB,vec3(p.xy,p.z+1.),a,b).rg);}
vec2 tBn(vec3 p,vec2 a,vec2 b){return textureGrad(uTexB,vec3(p.xy,p.z*2.),a,b).rg;}
#else
#define tB(p,a,b) textureGrad(uTexB,p,a,b)
#define tBn(p,a,b) textureGrad(uTexB,p,a,b).xy
#endif
vec3 linear(vec3 c){return c*c*(c*.2+.8);}
Surf surface(vec3 V,float dist,vec3 Ng){
 Surf s;s.emit=vec3(0.);s.metal=0.;s.thin=0.;s.alpha=1.;s.sky=vG.a;int L=int(vL+.5);vec3 N;
#ifdef GLASS
 if(L==40){ // glass with a room behind it: uv counts panes, tint picks the walls, glow the lamp inside
  vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 u1=dFdx(vUv),u2=dFdy(vUv);vec3 p2=cross(dp2,Ng),p1=cross(Ng,dp1);float det=dot(dp1,p2);vec3 gu=(p2*u1.x+p1*u2.x)/det,gv=(p2*u1.y+p1*u2.y)/det,d=-V;vec2 id=floor(vUv);float h=hash(id+floor(vT.rg*31.)),h2=hash(id*1.7+9.+floor(vT.gb*17.));vec3 rd=vec3(dot(d,gu),dot(d,gv),max(dot(d,-Ng),.05)*(.42+.25*h));vec3 ro=vec3(fract(vUv),0.),iv=1./(abs(rd)+1e-4);vec3 k=vec3(rd.x>0.?1.-ro.x:ro.x,rd.y>0.?1.-ro.y:ro.y,1.)*iv;float t=min(k.x,min(k.y,k.z));vec3 q=ro+rd*t;vec3 wall=mix(vec3(.30,.22,.15),vec3(.14,.20,.20),h2);vec3 c;
  if(t==k.z){int pic=int(h*7.99);vec2 u=vec2(float(pic&1)*.5+.004+q.x*.492,.75-float(pic>>1)*.25+.004+q.y*.242);c=linear(textureGrad(uTexA,vec3(u,uLay[30]),u1*.3,u2*.3).rgb);}
  else if(t==k.y)c=rd.y>0.?vec3(.30,.27,.22):mix(vec3(.16,.09,.05),vec3(.10,.06,.04),step(.5,fract(q.x*6.)));else c=wall*(.8+.2*step(.5,fract(q.z*7.)));
  float cur=smoothstep(.17+.05*h2,.14+.05*h2,min(ro.x,1.-ro.x)+.02*sin(ro.y*9.+h*6.)+.09*(1.-ro.y)*h);vec3 cl=mix(vec3(.50,.42,.30),vec3(.42,.16,.12),step(.6,h))*(.75+.25*sin(ro.x*95.));float lamp=vE*vE;
  float day=exp(-q.z*1.7)*.55;c=c*(day*(uHor*.55+uZen*.3)+luma(uSunCol)*.035*day+vec3(1.9,1.15,.55)*lamp*(.55+.7*smoothstep(1.1,.2,length(q-vec3(.5,.86,.6)))));if(h2<.62)c=mix(c,cl*((uHor+uZen)*.22+vec3(1.4,.85,.4)*lamp*.6),cur);
  vec4 g=texture(uNoise,vP.xy*.31+vP.z*.27);s.alb=vec3(.02);s.emit=c*.86;s.n=normalize(Ng+(g.rgb-.5)*.035);s.rough=.07+.10*smoothstep(.55,.8,g.g);s.ao=1.;return s;}
 if(L==42){ // the wall of a high building: uv counts bays and floors, tint is the wall, glow the share of rooms with a lamp on, wear says which of eight kinds. Lines finer than a point melt into their mean
  vec2 u=vUv,w=max(fwidth(u),vec2(1e-4));int st=int(vW.x*7.+.5);vec4 q=st==0?vec4(.03,.97,.24,.98):st==1?vec4(.20,.80,.24,.84):st==2?vec4(.0,1.,.34,.86):st==3?vec4(.05,.95,.03,.80):st==4?vec4(.13,.87,.04,.98):st==5?vec4(.09,.91,.10,.90):st==6?vec4(.30,.70,.16,.86):vec4(.08,.92,.09,.91);
  vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 u1=dFdx(vUv),u2=dFdy(vUv);vec3 p2=cross(dp2,Ng),p1=cross(Ng,dp1);float det=dot(dp1,p2);vec3 gu=(p2*u1.x+p1*u2.x)/det,gv=(p2*u1.y+p1*u2.y)/det,d=-V;vec3 rd=vec3(dot(d,gu),dot(d,gv),max(dot(d,-Ng),.08));
  float deep=st==0?.10:st==3?1.3:st==7?.9:st==4?.55:.30,far=smoothstep(.10,.45,max(w.x,w.y));vec2 v=u+clamp(rd.xy/rd.z*deep,-.8,.8)*(1.-far),id=floor(u);
#define PULSE(x,a,b,w) clamp(((floor(x+w*.5)-floor(x-w*.5))*(b-a)+clamp(fract(x+w*.5)-a,0.,b-a)-clamp(fract(x-w*.5)-a,0.,b-a))/w,0.,1.)
  float hole=PULSE(u.x,q.x,q.y,w.x)*PULSE(u.y,q.z,q.w,w.y);if(st==5){vec2 e=abs(fract(u)-.5)-vec2(.41,.40)+.22;float r=length(max(e,0.))-.22;hole=mix(smoothstep(w.y,-w.y,r),hole,far);}
  vec2 iv=clamp(v-id,0.,1.);float back=smoothstep(q.x-w.x,q.x+w.x,iv.x)*smoothstep(q.y+w.x,q.y-w.x,iv.x)*smoothstep(q.z-w.y,q.z+w.y,iv.y)*smoothstep(q.w+w.y,q.w-w.y,iv.y);back=mix(back,1.,far);float glass=hole*back,h=hash(id+floor(vT.rg*37.)),h2=hash(id*1.7+3.);
  vec3 wall=vT.rgb*vT.rgb;vec4 nz=texture(uNoise,vP.xz*.021+vP.y*.017),nf=texture(uNoise,vec2(vP.x+vP.z,vP.y)*.11);
  float lit=mix(step(1.-vE,h),vE,smoothstep(.5,1.6,max(w.x,w.y)));vec3 lamp=mix(vec3(1.7,1.02,.46),vec3(1.25,1.2,1.0),step(.72,h2))*(.55+.6*h2);
  vec3 room=(uHor*.45+uZen*.3)*mix(.10,.05,h2)+lamp*lit*.9;
  if(far<.98){ // near by: a back wall with a picture of a room, floor and ceiling
   vec3 ro=vec3(iv,0.),r3=vec3(rd.xy,rd.z*.24),k3=(vec3(r3.x>0.?1.-ro.x:ro.x,r3.y>0.?1.-ro.y:ro.y,1.))/(abs(r3)+1e-4);float t=min(k3.x,min(k3.y,k3.z));vec3 p=ro+r3*t;vec3 c;if(t==k3.z){int pic=int(h*7.99);vec2 a=vec2(float(pic&1)*.5+.004+p.x*.492,.75-float(pic>>1)*.25+.004+p.y*.242);c=linear(textureGrad(uTexA,vec3(a,uLay[30]),u1*.3,u2*.3).rgb);}else if(t==k3.y)c=rd.y>0.?vec3(.40,.37,.32):vec3(.14,.09,.06);else c=mix(vec3(.30,.24,.18),vec3(.16,.22,.24),h2);
   float day=exp(-p.z*1.9)*.5;c=c*(day*(uHor*.5+uZen*.3)+lamp*lit*(.6+.6*smoothstep(1.1,.2,length(p-vec3(.5,.9,.55)))));float cur=step(.55,h2)*smoothstep(.03,.0,min(iv.x,1.-iv.x)-.16-.1*h);c=mix(c,mix(vec3(.45,.40,.32),wall,.4)*((uHor+uZen)*.14+lamp*lit*.35),cur*.85);room=mix(c,room,far);}
  vec3 gt=st==0||st==5?mix(vec3(.30,.44,.50),wall,.45):vec3(.34,.42,.46);float frame=st==2?1.-PULSE(u.x,.02,.98,w.x):st==0?1.-PULSE(u.x,.03,.97,w.x):0.;
  // glass stands a hair out of true, each pane its own way: what it mirrors breaks from pane to pane
  vec2 tilt=(vec2(h,h2)-.5)*.022*(1.-smoothstep(.6,2.,max(w.x,w.y)));s.n=normalize(Ng+(normalize(gu+1e-5)*tilt.x+normalize(gv+1e-5)*tilt.y)*glass+(nf.rgb-.5)*mix(.05,.012,glass));
  vec3 al=wall*(.80+.34*nz.g)*(.94+.12*nf.r)*1.12;if(st==0)al=mix(al,wall*.35,.55);if(st==4){float fin=1.-PULSE(u.x,.10,.90,w.x);al*=mix(.55,1.25,fin);}if(st==3||st==7){float slab=1.-PULSE(u.y,.05,.90,w.y);al=mix(al,vec3(.80,.77,.70),slab*.7);}
  if(st==6){float sh=PULSE(u.x,.13,.28,w.x)+PULSE(u.x,.72,.87,w.x);sh*=PULSE(u.y,.14,.88,w.y);float sl=mix(.72+.28*sin(u.y*150.),.75,smoothstep(.01,.05,w.y));vec3 sc=h>.5?vec3(.06,.30,.32):vec3(.10,.24,.42);al=mix(al,mix(sc,wall*wall,.25)*sl,sh);}
  float reveal=hole*(1.-back);al=mix(al,al*.62,reveal);float streak=smoothstep(.52,.80,texture(uNoise,vec2((vP.x+vP.z)*.23,vP.y*.012)).b);al*=1.-.20*streak*(1.-glass);
  if(st==3||st==7){ // a balcony: a pane of glass as a rail, now and then somebody's plants or a towel
   float rail=PULSE(u.y,.05,.33,w.y)*PULSE(u.x,.04,.96,w.x);float leaf=step(.62,h2)*smoothstep(.40,.60,nf.g+.35*(.36-fract(u.y)))*step(fract(u.y),.5);glass*=1.-rail*.55;al=mix(al,mix(vec3(.55,.68,.68),wall,.35),rail*.7);al=mix(al,vec3(.05,.16,.035),leaf*(1.-far)*hole);glass*=1.-leaf*(1.-far);if(h2<.16&&far<.9){vec3 tc=h<.4?vec3(.75,.12,.08):h<.7?vec3(.85,.55,.08):vec3(.08,.35,.55);float to=step(.25,fract(u.x))*step(fract(u.x),.5)*step(.08,fract(u.y))*step(fract(u.y),.34);al=mix(al,tc,to);glass*=1.-to;}}
  glass*=1.-frame*.9;s.alb=mix(al,gt*.42,glass);s.metal=glass*(st==0?.80:.55);s.rough=mix(.62,.06+.05*nz.r,glass);s.emit=room*glass*mix(1.,.55,st==0?1.:0.);s.ao=1.-.45*reveal;return s;}
 if(L==43){ // a lit screen or a sign of light: a picture out of the signs, its rows of lamps close by
  vec3 c=linear(TA(vUv,12).rgb);vec2 g=vUv*1024.*.5;float dots=mix(.55+.75*smoothstep(.48,.2,length(fract(g)-.5)),1.,smoothstep(.25,.7,max(fwidth(g).x,fwidth(g).y)));float run=1.+.10*sin(vP.y*3.-uTime*2.2);s.alb=mix(c*.8,vec3(.015),smoothstep(0.,.2,vE));s.emit=c*vT.rgb*vE*vE*9.*dots*run;s.n=Ng;s.rough=.16;s.ao=1.;return s;}
 // still water in a basin, rings where the drops fall. uv is metres from the middle
 vec2 q=vUv;float r=length(q);vec2 w=(texture(uNoise,q*.21+uTime*.013).rg-.5)*.5+(texture(uNoise,q*.55-uTime*.03).gb-.5)*.5;for(int i=0;i<5;i++){float a=float(i)*2.4,T=uTime*.9+float(i)*.37,f=fract(T);vec2 c=vec2(cos(a+floor(T)*1.9),sin(a+floor(T)*1.9))*(1.75+.5*fract(float(i)*.61+floor(T)*.37));vec2 e=q-c;float l=length(e);w+=e/max(l,.05)*sin((l-f*1.3)*24.)*exp(-sq((l-f*1.3)*4.))*(1.-f)*1.6;}
 N=normalize(vec3(w.x*.20,1.,w.y*.20));vec3 R=refract(-V,N,.75);vec2 b=q-R.xz/max(-R.y,.2)*.38;vec4 m=TA(b*.55,31);vec3 bed=linear(m.rgb)*mix(vec3(.05,.34,.36),vec3(.50,.46,.34),step(.52,fract(atan(b.y,b.x)*2.546+length(b)*.9)));float ca=texture(uNoise,b*.42+w*.09+uTime*.02).r;ca=pow(1.-abs(ca*2.-1.),9.)*1.8;s.alb=bed*vec3(.62,.86,.84)*(.75+ca*.9);s.n=N;s.rough=.05;s.ao=1.;return s;
#else
#ifdef HELD
 vec3 gQ=Ng*vQm;
#endif
 vec3 tint=vT.rgb*vT.rgb;vec4 A,B,nz=texture(uNoise,mP.xz*.021+mP.y*.013);float gr;
#ifdef ROCK
 // broken stone from the sides it is seen from, cracked downwards, moss in the cracks. A side that hardly counts is not read
 vec3 dx=dFdx(mP),dy=dFdy(mP);const float K=1./5.5;vec3 q=mP*K,gx=dx*K,gy=dy*K;vec3 w=abs(mG);w*=w;w*=w;w=max(w/(w.x+w.y+w.z)-.06,0.);float flatly=1.;
 if(L==7){float top=smoothstep(.72,.86,mG.y);w.y*=1.-top;flatly=1.-top;w.xz+=1e-4;}w/=w.x+w.y+w.z;float lay=uLay[21];A=vec4(0.);B=vec4(0.);vec3 nn=mG;bool near=dist<55.;
 if(flatly>.02){
#define SIDE(u,g1,g2,k,push) if(k>.0){A+=textureGrad(uTexA,vec3(u,lay),g1,g2)*k;if(near){vec4 b=tB(vec3(u,lay),g1,g2);B+=b*k;vec2 m=b.xy*2.-1.;nn+=push*k;}}
  SIDE(q.zy,gx.zy,gy.zy,w.x,vec3(0.,m.y,m.x)) SIDE(q.xz,gx.xz,gy.xz,w.y,vec3(m.x,0.,m.y)) SIDE(q.xy,gx.xy,gy.xy,w.z,vec3(m.x,m.y,0.))}
 else{A=vec4(.5);B=vec4(.5,.5,.86,.9);}
 if(!near)B=vec4(.5,.5,.86,.9);N=normalize(nn);
 float sx=mP.x*.8-mP.z*.6;vec4 c1=texture(uNoise,vec2(sx*.041,mP.y*.010)),c2=texture(uNoise,vec2(sx*.13+7.,mP.y*.037));
#ifdef SNOW
 // a whole mountainside is in view here: far off, wider noise and an even stone, or one sees the same blots in rows
 float far=smoothstep(35.,130.,dist);if(far>.0){c1=mix(c1,texture(uNoise,vec2(sx*.0083,mP.y*.0037)),far);c2=mix(c2,texture(uNoise,vec2(sx*.021+.4,mP.y*.0127)),far*.85);A=mix(A,textureLod(uTexA,vec3(q.xz,lay),9.),far*.7);}
#endif
 gr=c2.b;float cr=smoothstep(.045,.0,abs(c1.r-.5))*.75+smoothstep(.03,.0,abs(c2.g-.5))*.45;A.rgb*=mix(vec3(1.12,.98,.82),vec3(.90,.88,.84),smoothstep(.35,.65,c1.b))*(.66+.5*nz.g+.25*c2.r)*(1.-.62*cr*(1.-mG.y*mG.y));float mo=smoothstep(.52,.70,c2.r*.6+c1.g*.4+max(mG.y,0.)*.22);
#ifdef SNOW
 A.rgb=mix(vec3(dot(A.rgb,vec3(.3,.6,.1))),A.rgb,.22)*vec3(.92,.97,1.10);A.rgb=mix(A.rgb,vec3(.90,.94,1.),smoothstep(.50,.66,mo*.35+mG.y*.55+(c2.r-.5)*.5+A.a*.12)*.9);
#else
 A.rgb=mix(A.rgb,vec3(.33,.37,.17)*(.6+.9*A.a),mo*.6);
#endif
 tint=mix(tint,vec3(1.),.4);
#ifndef SNOW
 if(L==7&&mG.y>.5){ // grass where it is not steep, bare earth in patches, sand by the water
  vec2 p=mP.xz,px=dx.xz,py=dy.xz;float g=smoothstep(.66,.78,mG.y+(nz.r-.5)*.24+(A.a-.5)*-.16);
  if(g>.01){vec4 gA=textureGrad(uTexA,vec3(p/2.6,uLay[7]),px/2.6,py/2.6),gB=near?tB(vec3(p/2.6,uLay[7]),px/2.6,py/2.6):vec4(.5,.5,.9,.9);float so=smoothstep(.50,.63,nz.b+(gA.a-.4)*.22);gA.rgb*=mix(vec3(1.25,1.06,.72),vec3(.82,1.,.86),smoothstep(.35,.65,nz.g));vec3 n2=texture(uNoise,p*.0105).rgb;float dr=smoothstep(.40,.60,n2.r*.62+nz.g*.38);gA.rgb=mix(gA.rgb,vec3(1.75,1.28,.62)*dot(gA.rgb,vec3(.3,.6,.1)),dr*.78);gA.rgb*=1.-.34*smoothstep(.56,.66,nz.r*.6+n2.b*.4);
   if(so>.02){vec4 dA=textureGrad(uTexA,vec3(p/3.1,uLay[22]),px/3.1,py/3.1);gA=mix(gA,dA,so*.85);if(near)gB=mix(gB,tB(vec3(p/3.1,uLay[22]),px/3.1,py/3.1),so*.85);}
   A=mix(A,gA,g);B=mix(B,gB,g);N=normalize(mix(N,normalize(mG+vec3(gB.x*2.-1.,0.,1.-gB.y*2.)*.9),g));s.thin=g*(1.-so)*.35;}
  float sd=smoothstep(2.1,1.5,vP.y+(nz.b-.5)*1.6)*smoothstep(.62,.72,mG.y);if(sd>.01){vec4 sB=tB(vec3(p/4.,uLay[9]),px/4.,py/4.);A=mix(A,textureGrad(uTexA,vec3(p/4.,uLay[9]),px/4.,py/4.)*vec4(.86,.84,.80,1.),sd);B=mix(B,sB,sd);N=normalize(mix(N,normalize(mG+vec3(sB.x*2.-1.,0.,1.-sB.y*2.)),sd));s.thin*=1.-sd;}
  float wet=smoothstep(.75,.1,vP.y);A.rgb*=1.-.35*wet;B.z=mix(B.z,.30,wet);}
#endif
 N=OUT_(N);vec3 alb=linear(A.rgb)*tint*1.25;float rough=B.z,tao=B.w;
#else
 bool stone=(L==3||L==16||L==17||L==23||L==5)&&Ng.y>.8,close=dist<16.;vec2 uv=vUv;
 vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 u1=dFdx(uv),u2=dFdy(uv);vec3 p2=cross(dp2,Ng),p1=cross(Ng,dp1);vec3 T=p2*u1.x+p1*u2.x,Bt=p2*u1.y+p1*u2.y;float im=inversesqrt(max(max(dot(T,T),dot(Bt,Bt)),1e-20));
#ifndef CUT
 if(stone&&uFine>.5&&dist<10.){ // the relief really hides what is behind it
  vec2 st=vec2(dot(-V,T),dot(-V,Bt))/dot(dp1,p2)/max(dot(V,Ng),.2);float H=(L==16?.022:L==3?.020:.012)*smoothstep(10.,6.,dist);int n=int(mix(9.,4.,dot(V,Ng)));float dz=1./float(n),z=0.,h=1.,ph=1.;vec2 du=st*H*dz;for(int i=0;i<n;i++){h=1.-textureGrad(uTexA,vec3(uv,uLay[L]),u1,u2).a;if(z>=h)break;ph=h-z;uv+=du;z+=dz;}float a=clamp((z-h)/max(z-h+ph,1e-4),0.,1.);uv-=du*a;}
#endif
 A=textureGrad(uTexA,vec3(uv,uLay[L]),u1,u2);
#ifdef CUT
 if(L>=27&&L<=29){float w=max(fwidth(A.a),1e-4);s.alpha=L==28?A.a:clamp((A.a-.5)/w+.5,0.,1.);
#ifndef STAIN
  if(s.alpha<.5)discard;
#endif
 }
#endif
 // further off there is less to see: no fine grain, one cloud of noise for everything
 if(dist<45.){B=tB(vec3(uv,uLay[L]),u1,u2);vec2 nm=B.xy*2.-1.;if(dist<5.&&L<27&&L!=11){vec2 f=tBn(vec3(uv*5.3+.37,uLay[0]),u1*5.3,u2*5.3)*2.-1.;nm+=f*.55*smoothstep(5.,2.5,dist);}N=normalize(T*im*nm.x+Bt*im*nm.y+Ng*sqrt(max(.05,1.-min(dot(nm,nm),.95))));}else{B=vec4(.5,.5,L==11?.35:.80,.92);N=Ng;}
 vec4 nd=close?textureLod(uNoise,mP.xz*.37+mP.yx*.31,0.):nz.gbra;gr=nd.g;
 vec3 px=A.rgb;float mx=max(px.r,max(px.g,px.b)),sat=(mx-min(px.r,min(px.g,px.b)))/max(mx,.01);
 // paint keeps to the paint: rust, bare wood and brick are not tinted
 if(L==1||L==6||L==19||L==20)tint=mix(tint,vec3(.72),smoothstep(.10,.24,sat));
 vec3 alb=linear(px)*tint*(L==16?1.5:1.25);float rough=B.z,tao=B.w;
 if(L==11)s.metal=1.;if(L==1&&sat<.09&&mx<.64)s.metal=.8*smoothstep(.64,.56,mx);
 if(L==0||L==2||L==13||L==18)alb*=1.-.26*smoothstep(.48,.8,nz.g)*(1.-abs(Ng.y));
 // worn edges: the outer skin is gone
 if(vW.x>.01){float k=smoothstep(.50,.62,vW.x*.75+(A.a-.5)*.35+(nd.r-.5)*1.1);vec3 u=L==1||L==20||L==6?vec3(.24,.21,.18):L==19?vec3(.26,.16,.09):L==0?vec3(.46,.37,.27):alb*1.55+.015;alb=mix(alb,u,k*(L==0?.8:.65));rough=mix(rough,L==1?.45:.85,k*.6);if(L==1)s.metal=mix(s.metal,.8,k);}
#endif
 // dirt settles where the sky does not reach, and low on walls
 float nook=smoothstep(.62,.12,vG.a)*.55+vW.z;float di=smoothstep(.42,.95,nook*.95+(gr-.5)*1.1+(.5-A.a)*.30);
#ifdef CUT
 if(L>26)di*=.0;
#endif
 alb=mix(alb,alb*vec3(.44,.40,.34)+vec3(.010,.008,.005),di*.75);rough=mix(rough,.92,di*.6*(1.-s.metal*.3));alb*=.84+.34*nz.r;
#ifndef ROCK
 if((L==16||L==17)&&Ng.y>.8)rough=max(rough,.74);
 // water stands in the low places
 if(vW.y>.01){float lv=vW.y*1.25-.12+(nz.b-.5)*.9+(nd.b-.5)*.3;float damp=smoothstep(-.10,.40,lv),pool=smoothstep(.0,.07,lv-.18-A.a*.55)*step(.8,Ng.y);alb*=mix(1.,.52,damp);rough=mix(rough,rough*.55,damp);if(pool>.01){vec2 rip=(texture(uNoise,vP.xz*.35+uTime*.012).rg-.5)*.05;N=normalize(mix(N,normalize(Ng+vec3(rip.x,0.,rip.y)),pool));rough=mix(rough,.035,pool);alb=mix(alb,alb*.55,pool);tao=mix(tao,1.,pool);}}
 if(L==12||L==27)s.thin=1.;if(L==14||L==26)s.thin=.55;
 if(L==27){N=normalize(mix(N,vN,.35));rough=max(rough,.42);}
#endif
#ifdef SNOW
 // snow lies where it is not steep, ice where the wear says so: smooth and blue, with scratches down the middle of the way
 if(L==7){vec2 p=vP.xz;float g=smoothstep(.50,.70,Ng.y+(nz.r-.5)*.22+(gr-.5)*.16);
#ifdef LOOSE
  g=1.;p+=vP.y*vec2(.7,.5); // a heap of snow has no rock in it, however steep it is
#endif
  if(g>.01){vec4 sA=textureGrad(uTexA,vec3(p/3.7,uLay[9]),dFdx(p)/3.7,dFdy(p)/3.7);vec3 sB=near?tB(vec3(p/3.7,uLay[9]),dFdx(p)/3.7,dFdy(p)/3.7).xyz:vec3(.5,.5,.9);vec4 big=texture(uNoise,p*.043+vec2(nz.g*.03,0.)),fine=near?texture(uNoise,p*.61):vec4(.5);float ice=smoothstep(.35,.75,vW.x+(big.g-.5)*.5);
   vec3 sn=mix(vec3(.70,.77,.90),vec3(.90,.92,.95),clamp(sA.a*.6+big.r*.7-.05,0.,1.));vec3 ic=mix(vec3(.30,.52,.68),vec3(.62,.80,.90),smoothstep(.3,.75,big.b*.6+fine.r*.5));
   vec3 n1=normalize(Ng+vec3(sB.x*2.-1.,0.,1.-sB.y*2.)*.55+vec3(big.g-.5,0.,big.b-.5)*.5),n2=normalize(Ng+vec3(fine.g-.5,0.,fine.b-.5)*.10);N=normalize(mix(N,mix(n1,n2,ice),g));alb=mix(alb,mix(sn,ic,ice)*vT.rgb,g);rough=mix(rough,mix(.82,.16,ice),g);tao=mix(tao,mix(mix(.8,1.,sA.a),1.,ice),g);s.thin=max(s.thin,g*.30*(1.-ice));
   if(dist<16.){vec2 c=floor(p*70.);float h=hash(c);s.emit+=vec3(1.1,1.15,1.3)*g*(1.-ice)*step(.9955,fract(h+dot(V.xz,vec2(7.3,5.1))*.35))*smoothstep(16.,4.,dist)*luma(uSunCol)*.18*smoothstep(.4,.9,vG.a);}}}
#endif
 s.alb=min(alb,vec3(.80));s.n=N;s.rough=rough;s.ao=mix(1.,tao,.92);s.sky=vG.a*vG.a*.6+vG.a*.4;if(vE>.01)s.emit+=L==30?s.alb*vE*vE*vec3(15.,11.5,7.5):L==27||L==12||L==14||L==26?vec3(0.):tint*vE*vE*9.*(.55+.45*pow(max(dot(N,V),0.),.7));return s;
#endif
}
`;
