// What the town is made of: where a corner goes (WORLD_V) and what a point of it is (surface()). The light is in shaders.js.
import { COMMON } from './shaders.js';
export const NAMES = ['plaster', 'panel', 'concrete', 'paving', 'tiles', 'planks', 'corrugated', 'grass', 'rock', 'sand', 'cardboard', 'steel', 'leaves', 'brick', 'cloth', 'plain', 'setts', 'slabs', 'ashlar', 'paintwood', 'rusty', 'cliff', 'soil', 'quay', 'bark', 'wicker', 'canvas', 'sprigs', 'stains', 'signs', 'goods', 'mosaic', 'trunk', 'shingle'];
export const SLOTS = 36;
// The fourth number of a corner: surface (0..63) + 64 * worn edge (0..7) + 512 * wet (0..7) + 4096 * dirt (0..7). 40 is a window with a room behind it, 41 is water in a basin
export const WORLD_V = /* glsl */`${COMMON}
in float layer; in vec4 tint; in vec4 gi; in float glow; out vec3 vP; out vec3 vN; out vec2 vUv; flat out float vL; out vec4 vT; out vec4 vG; out float vE; out vec3 vW;
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iT;
#ifdef AIR
uniform highp sampler3D uProbe; uniform vec3 uProbeLo,uProbeSz;
#else
in vec4 iG;
#endif
#endif
void main(){float q=floor(layer+.5);vL=mod(q,64.);q=floor(q/64.);vW.x=mod(q,8.);q=floor(q/8.);vW.y=mod(q,8.);vW.z=floor(q/8.);vW/=7.;vUv=uv*32.;vT=tint;vG=gi;vE=glow;
#ifdef INST
 vec4 p=vec4(position,1.);vec4 w=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);vN=normalize(vec3(dot(iA.xyz,normal),dot(iB.xyz,normal),dot(iC.xyz,normal)));vec3 o=vec3(iA.w,iB.w,iC.w);vT.rgb*=iT.rgb;
#ifdef AIR
 vec4 air_=textureLod(uProbe,(w.xyz+vN*.6-uProbeLo)/uProbeSz,0.);vG=vec4(min(air_.rgb*1.3,vec3(1.)),min(air_.a*1.2,1.)*gi.a);vT.a=smoothstep(.25,.6,air_.a);
#else
 vG=vec4(iG.rgb,iG.a*gi.a);vT.a=iT.a;
#endif
#else
 vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vec3 o=w.xyz;
#endif
 if(vL==12.||vL==27.){float k=glow*2.;float t=uTime*1.7,g=.6+.4*sin(uTime*.37+w.x*.05+w.z*.04);w.xyz+=k*g*vec3(sin(t+w.x*.7+w.z*.3)+.4*sin(t*3.1+w.y*2.+w.x*2.),sin(t*1.3+w.z)*.35+.2*sin(t*3.7+w.x*3.),cos(t*.8+w.z*.6)+.4*sin(t*2.7+w.y*2.3))*.055;vE=0.;}
 if(vL==14.||vL==26.){float k=glow*2.;float t=uTime*2.6;w.xyz+=vN*k*(sin(t+w.x*1.7+w.z*1.3)*.05+sin(t*1.7+w.x*3.1)*.025);vE=0.;}
 vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const DEPTH_WORLD_V = /* glsl */`precision highp float; precision highp int;
in float layer; in vec4 tint; in float glow; out vec2 vUv; flat out float vL; uniform float uTime;
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC;
#endif
void main(){vL=mod(floor(layer+.5),64.);vUv=uv*32.;
#ifdef INST
 vec4 p=vec4(position,1.);vec4 w=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);
#else
 vec4 w=modelMatrix*vec4(position,1.);
#endif
 if(vL==12.||vL==27.){float k=glow*2.;float t=uTime*1.7,g=.6+.4*sin(uTime*.37+w.x*.05+w.z*.04);w.xyz+=k*g*vec3(sin(t+w.x*.7+w.z*.3)+.4*sin(t*3.1+w.y*2.+w.x*2.),sin(t*1.3+w.z)*.35+.2*sin(t*3.7+w.x*3.),cos(t*.8+w.z*.6)+.4*sin(t*2.7+w.y*2.3))*.055;}
 gl_Position=projectionMatrix*viewMatrix*w;}`;
export const DEPTH_WORLD_F = `precision highp float; precision highp sampler2DArray; uniform sampler2DArray uTexA; uniform float uLay[${SLOTS}]; in vec2 vUv; flat in float vL; out vec4 o; void main(){if(vL>=27.&&vL<=29.&&texture(uTexA,vec3(vUv,uLay[int(vL)])).a<.5)discard;o=vec4(1.);}`;
export const SURFACE = /* glsl */`
uniform sampler2DArray uTexA,uTexB; uniform float uLay[${SLOTS}]; uniform float uFine; in vec3 vP; in vec3 vN; in vec2 vUv; flat in float vL; in vec4 vT; in vec4 vG; in float vE; in vec3 vW;
struct Surf{vec3 alb,n,emit;float rough,metal,ao,thin,sky,alpha;};
#define TA(u,l) texture(uTexA,vec3(u,uLay[l]))
#define TB(u,l) texture(uTexB,vec3(u,uLay[l]))
// broken stone from three sides, with a coarser copy over it so that it does not repeat
void triplanar(int l,vec3 q,vec3 Ng,out vec4 A,out vec4 B,out vec3 N){vec3 w=pow(abs(Ng),vec3(5.));w/=w.x+w.y+w.z;vec4 ax=TA(q.zy,l),ay=TA(q.xz,l),az=TA(q.xy,l),bx=TB(q.zy,l),by=TB(q.xz,l),bz=TB(q.xy,l);A=ax*w.x+ay*w.y+az*w.z;B=bx*w.x+by*w.y+bz*w.z;N=normalize(Ng+vec3(0.,bx.y*2.-1.,bx.x*2.-1.)*w.x+vec3(by.x*2.-1.,0.,by.y*2.-1.)*w.y+vec3(bz.x*2.-1.,bz.y*2.-1.,0.)*w.z);}
Surf surface(vec3 V,float dist,vec3 Ng){
 Surf s;s.emit=vec3(0.);s.metal=0.;s.thin=0.;s.alpha=1.;s.sky=vG.a;int L=int(vL+.5);vec3 tint=vT.rgb*vT.rgb;vec4 nz=texture(uNoise,vP.xz*.021+vP.y*.013);vec4 A,B;vec3 N;
 vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 u1=dFdx(vUv),u2=dFdy(vUv);vec3 p2=cross(dp2,Ng),p1=cross(Ng,dp1);vec3 T=p2*u1.x+p1*u2.x,Bt=p2*u1.y+p1*u2.y;float det=dot(dp1,p2);float im=inversesqrt(max(max(dot(T,T),dot(Bt,Bt)),1e-20));
 if(L==40){ // glass with a room behind it: uv counts panes, tint picks the walls, glow the lamp inside
  vec3 gu=T/det,gv=Bt/det,d=-V;vec2 id=floor(vUv);float h=hash(id+floor(vT.rg*31.)),h2=hash(id*1.7+9.+floor(vT.gb*17.));vec3 rd=vec3(dot(d,gu),dot(d,gv),max(dot(d,-Ng),.05)*(.42+.25*h));vec3 ro=vec3(fract(vUv),0.),iv=1./(abs(rd)+1e-4);vec3 k=vec3(rd.x>0.?1.-ro.x:ro.x,rd.y>0.?1.-ro.y:ro.y,1.)*iv;float t=min(k.x,min(k.y,k.z));vec3 q=ro+rd*t;vec3 wall=mix(vec3(.30,.22,.15),vec3(.14,.20,.20),h2);vec3 c;
  if(t==k.z){int pic=int(h*7.99);vec2 u=vec2(float(pic&1)*.5+.004+q.x*.492,.75-float(pic>>1)*.25+.004+q.y*.242);c=pow(textureGrad(uTexA,vec3(u,uLay[30]),u1*.3,u2*.3).rgb,vec3(2.2));}
  else if(t==k.y)c=rd.y>0.?vec3(.30,.27,.22):mix(vec3(.16,.09,.05),vec3(.10,.06,.04),step(.5,fract(q.x*6.)));else c=wall*(.8+.2*step(.5,fract(q.z*7.)));
  float cur=smoothstep(.17+.05*h2,.14+.05*h2,min(ro.x,1.-ro.x)+.02*sin(ro.y*9.+h*6.)+.09*(1.-ro.y)*h);vec3 cl=mix(vec3(.50,.42,.30),vec3(.42,.16,.12),step(.6,h))*(.75+.25*sin(ro.x*95.));float lamp=vE*vE;
  float day=exp(-q.z*1.7)*.55;c=c*(day*(uHor*.55+uZen*.3)+luma(uSunCol)*.035*day+vec3(1.9,1.15,.55)*lamp*(.55+.7*smoothstep(1.1,.2,length(q-vec3(.5,.86,.6)))));if(h2<.62)c=mix(c,cl*((uHor+uZen)*.22+vec3(1.4,.85,.4)*lamp*.6),cur);
  vec4 g=texture(uNoise,vP.xy*.31+vP.z*.27);s.alb=vec3(.02);s.emit=c*.86;s.n=normalize(Ng+(g.rgb-.5)*.035);s.rough=.07+.10*smoothstep(.55,.8,g.g);s.ao=1.;return s;}
 if(L==41){ // still water in a basin, rings where the drops fall. uv is metres from the middle
  vec2 q=vUv;float r=length(q);vec2 w=(texture(uNoise,q*.21+uTime*.013).rg-.5)*.5+(texture(uNoise,q*.55-uTime*.03).gb-.5)*.5;for(int i=0;i<5;i++){float a=float(i)*2.4,T=uTime*.9+float(i)*.37,f=fract(T);vec2 c=vec2(cos(a+floor(T)*1.9),sin(a+floor(T)*1.9))*(1.75+.5*fract(float(i)*.61+floor(T)*.37));vec2 e=q-c;float l=length(e);w+=e/max(l,.05)*sin((l-f*1.3)*24.)*exp(-sq((l-f*1.3)*4.))*(1.-f)*1.6;}
  N=normalize(vec3(w.x*.20,1.,w.y*.20));vec3 R=refract(-V,N,.75);vec2 b=q-R.xz/max(-R.y,.2)*.38;vec4 m=TA(b*.55,31);vec3 bed=pow(m.rgb,vec3(2.2))*mix(vec3(.05,.34,.36),vec3(.50,.46,.34),step(.52,fract(atan(b.y,b.x)*2.546+length(b)*.9)));float ca=texture(uNoise,b*.42+w*.09+uTime*.02).r;ca=pow(1.-abs(ca*2.-1.),9.)*1.8;s.alb=bed*vec3(.62,.86,.84)*(.75+ca*.9);s.n=N;s.rough=.05;s.ao=1.;return s;}
 vec2 uv=vUv;bool stone=L==3||L==16||L==17||L==23||L==5&&Ng.y>.8;
 if(stone&&uFine>.5&&dist<16.&&Ng.y>.6){ // the relief really hides what is behind it
  vec2 st=vec2(dot(-V,T),dot(-V,Bt))/det/max(dot(V,Ng),.16);float H=(L==16?.022:L==3?.020:L==5?.012:.012)*smoothstep(16.,9.,dist);int n=int(mix(14.,5.,dot(V,Ng)));float dz=1./float(n),z=0.,h=1.,ph=1.;vec2 du=st*H*dz;for(int i=0;i<n;i++){h=1.-textureGrad(uTexA,vec3(uv,uLay[L]),u1,u2).a;if(z>=h)break;ph=h-z;uv+=du;z+=dz;}float a=clamp((z-h)/max(z-h+ph,1e-4),0.,1.);uv-=du*a;}
 if(L==7||L==8||L==21){
  if(dist<90.){triplanar(21,vP/5.5,Ng,A,B,N);vec4 far=TA(vec2(vP.x+vP.z,vP.y)/19.,21);A.rgb*=.55+.8*far.rgb;}else{A=TA(vec2(vP.x+vP.z,vP.y)/16.,21);B=vec4(.5,.5,.86,.9);N=Ng;}
  {float sx=vP.x*.8-vP.z*.6;vec4 c1=texture(uNoise,vec2(sx*.041,vP.y*.010)),c2=texture(uNoise,vec2(sx*.13+7.,vP.y*.037));float cr=smoothstep(.045,.0,abs(c1.r-.5))*.75+smoothstep(.03,.0,abs(c2.g-.5))*.45;A.rgb*=mix(vec3(1.12,.98,.82),vec3(.90,.88,.84),smoothstep(.35,.65,c1.b))*(.80+.42*texture(uNoise,vP.xz*.013+vP.y*.05).g)*(1.-.62*cr*(1.-Ng.y*Ng.y));float mo=smoothstep(.52,.70,c2.r*.6+c1.g*.4+max(Ng.y,0.)*.22);A.rgb=mix(A.rgb,vec3(.33,.37,.17)*(.6+.9*A.a),mo*.6);}tint=mix(tint,vec3(1.),.4);
  if(L==7){vec4 gA=TA(vP.xz/2.6,7),gB=TB(vP.xz/2.6,7),fr=TA(vP.xz/11.,7);float g=smoothstep(.66,.78,Ng.y+(nz.r-.5)*.24+(A.a-.5)*-.16);float so=smoothstep(.50,.63,nz.b+(gA.a-.4)*.22);gA.rgb=mix(gA.rgb,fr.rgb,.45)*mix(vec3(1.25,1.06,.72),vec3(.82,1.,.86),smoothstep(.35,.65,nz.g));{vec3 n2=texture(uNoise,vP.xz*.0105).rgb,n3=texture(uNoise,vP.xz*.047+.3).rgb;float dr=smoothstep(.40,.60,n2.r*.62+n3.g*.38);float l=dot(gA.rgb,vec3(.3,.6,.1));gA.rgb=mix(gA.rgb,vec3(1.75,1.28,.62)*l,dr*.78);gA.rgb*=1.-.34*smoothstep(.56,.66,n3.b*.6+n2.b*.4);}vec4 dA=TA(vP.xz/3.1,22),dB=TB(vP.xz/3.1,22);gA=mix(gA,dA,so*.85);gB=mix(gB,dB,so*.85);
   vec4 sA=TA(vP.xz/4.,9)*vec4(.86,.84,.80,1.),sB=TB(vP.xz/4.,9);float sd=smoothstep(2.1,1.5,vP.y+(nz.b-.5)*1.6)*smoothstep(.62,.72,Ng.y);vec3 gN=normalize(Ng+vec3(gB.x*2.-1.,0.,1.-gB.y*2.)*.9),sN=normalize(Ng+vec3(sB.x*2.-1.,0.,1.-sB.y*2.));A=mix(mix(A,gA,g),sA,sd);B=mix(mix(B,gB,g),sB,sd);N=normalize(mix(mix(N,gN,g),sN,sd));s.thin=g*(1.-sd)*(1.-so)*.35;float wet=smoothstep(.75,.1,vP.y);A.rgb*=1.-.35*wet;B.z=mix(B.z,.30,wet);}
 }else{A=textureGrad(uTexA,vec3(uv,uLay[L]),u1,u2);B=textureGrad(uTexB,vec3(uv,uLay[L]),u1,u2);
  if(L>=27&&L<=29){float w=max(fwidth(A.a),1e-4);s.alpha=L==28?A.a:clamp((A.a-.5)/w+.5,0.,1.);
#ifndef STAIN
   if(s.alpha<.5)discard;
#endif
  }
  vec2 nm=B.xy*2.-1.;
  // seen from near, a finer grain lies over it
  if(dist<7.&&L!=27&&L!=11){vec2 f=TB(uv*5.3+.37,0).xy*2.-1.;nm+=f*.55*smoothstep(7.,2.5,dist);}
  N=normalize(T*im*nm.x+Bt*im*nm.y+Ng*sqrt(max(.05,1.-min(dot(nm,nm),.95))));}
 vec3 px=A.rgb;float mx=max(px.r,max(px.g,px.b)),sat=(mx-min(px.r,min(px.g,px.b)))/max(mx,.01);
 // paint keeps to the paint: rust, bare wood and brick are not tinted
 if(L==1||L==6||L==19||L==20)tint=mix(tint,vec3(.72),smoothstep(.10,.24,sat));
 // the ground stays quiet, so that what walks on it is seen
 if((L==3||L==16||L==17)&&Ng.y>.8)px=mix(px,textureLod(uTexA,vec3(uv,uLay[L]),7.).rgb,L==16?.58:.42);
 vec3 alb=pow(px,vec3(2.2))*tint*(L==16?1.5:1.25);float rough=B.z,tao=B.w;
 if(L==11)s.metal=1.;if(L==1&&sat<.09&&mx<.64)s.metal=.8*smoothstep(.64,.56,mx);if(L==28&&vE>0.)s.metal=.0;
 float wall=1.-abs(Ng.y),gr=texture(uNoise,vP.xz*.17+vP.y*.23).g;
 if(L==0||L==2||L==13||L==18){vec4 n2=texture(uNoise,vec2(dot(vP.xz,vec2(.7,.7)),vP.y*.12)*.13);alb*=1.-.26*smoothstep(.48,.8,n2.r)*wall;}
 // worn edges: the outer skin is gone
 if(vW.x>.01){float k=smoothstep(.50,.62,vW.x*.75+(A.a-.5)*.35+(texture(uNoise,vP.xz*.61+vP.yx*.53).r-.5)*1.1);vec3 u=L==1||L==20||L==6?vec3(.24,.21,.18):L==19?vec3(.26,.16,.09):L==0?vec3(.46,.37,.27):alb*1.55+.015;alb=mix(alb,u,k*(L==0?.8:.65));rough=mix(rough,L==1?.45:.85,k*.6);if(L==1)s.metal=mix(s.metal,.8,k);}
 // dirt settles where the sky does not reach, and low on walls
 float nook=smoothstep(.62,.12,vG.a)*.55+vW.z;float di=smoothstep(.42,.95,nook*.95+(gr-.5)*1.1+(.5-A.a)*.30);if(L<27)alb=mix(alb,alb*vec3(.44,.40,.34)+vec3(.010,.008,.005),di*.75);rough=mix(rough,.92,di*.6*(1.-s.metal*.3));
 alb*=.84+.34*nz.r;if((L==16||L==17)&&Ng.y>.8)rough=max(rough,.74);
 // water stands in the low places
 if(vW.y>.01){float lv=vW.y*1.25-.12+(nz.b-.5)*.9+(texture(uNoise,vP.xz*.09).r-.5)*.5;float damp=smoothstep(-.10,.40,lv),pool=smoothstep(.0,.07,lv-.18-A.a*.55)*step(.8,Ng.y);alb*=mix(1.,.52,damp);rough=mix(rough,rough*.55,damp);vec2 rip=(texture(uNoise,vP.xz*.35+uTime*.012).rg-.5)*.05;N=normalize(mix(N,normalize(Ng+vec3(rip.x,0.,rip.y)),pool));rough=mix(rough,.035,pool);alb=mix(alb,alb*.55,pool);tao=mix(tao,1.,pool);}
 if(L==12||L==27)s.thin=1.;if(L==14||L==26)s.thin=.55;
 if(L==27){N=normalize(mix(N,vN,.35));rough=max(rough,.42);}
 s.alb=min(alb,vec3(.80));s.n=N;s.rough=rough;s.ao=mix(1.,tao,.92);s.sky=vG.a*vG.a*.6+vG.a*.4;s.emit=L==30?s.alb*vE*vE*vec3(15.,11.5,7.5):L==27||L==12||L==14||L==26?vec3(0.):tint*vE*vE*9.*(.55+.45*pow(max(dot(N,V),0.),.7));return s;}
`;
