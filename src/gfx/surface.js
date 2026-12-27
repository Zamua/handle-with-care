// What the town is made of: where a corner goes (WORLD_V) and what a point of it is (surface()). The light is in shaders.js.
import { COMMON } from './shaders.js';
export const NAMES = ['plaster', 'panel', 'concrete', 'paving', 'tiles', 'planks', 'corrugated', 'grass', 'rock', 'sand', 'cardboard', 'steel', 'leaves', 'brick', 'cloth', 'plain', 'setts', 'slabs', 'ashlar', 'paintwood', 'rusty', 'cliff', 'soil', 'quay', 'bark', 'wicker', 'canvas', 'sprigs', 'stains', 'signs', 'goods', 'mosaic', 'trunk', 'shingle', 'endgrain', 'earth'];
export const SLOTS = 36;
// The fourth number of a corner: surface (0..63) + 64 * worn edge (0..7) + 512 * wet (0..7) + 4096 * dirt (0..7). 40 is a window with a room behind it, 41 is water in a basin
export const WORLD_V = /* glsl */`${COMMON}
in float layer; in vec4 tint; in vec4 gi; in float glow; out vec3 vP; out vec3 vN; out vec2 vUv; flat out float vL; out vec4 vT; out vec4 vG; out float vE; out vec3 vW;
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iT; uniform float uSink;
#ifdef AIR
uniform highp sampler3D uProbe; uniform vec3 uProbeLo,uProbeSz;
#else
in vec4 iG;
#endif
#endif
void main(){float q=floor(layer+.5);vL=mod(q,64.);q=floor(q/64.);vW.x=mod(q,8.);q=floor(q/8.);vW.y=mod(q,8.);vW.z=floor(q/8.);vW/=7.;vUv=uv*32.;vT=tint;vG=gi;vE=glow;
#ifdef INST
 vec4 p=vec4(position,1.);vec4 w=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);
#ifdef SINK
 if(iB.w<100.)w.y-=uSink;
#endif
vN=normalize(vec3(dot(iA.xyz,normal),dot(iB.xyz,normal),dot(iC.xyz,normal)));vec3 o=vec3(iA.w,iB.w,iC.w);vT.rgb*=iT.rgb;
#ifdef AIR
 vec4 air_=textureLod(uProbe,(w.xyz+vN*.6-uProbeLo)/uProbeSz,0.);vG=vec4(min(air_.rgb*1.3,vec3(1.)),min(air_.a*1.2,1.)*gi.a);vT.a=smoothstep(.25,.6,air_.a);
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
 vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const DEPTH_WORLD_V = /* glsl */`precision highp float; precision highp int;
in float layer; in vec4 tint; in float glow; out vec2 vUv; flat out float vL; uniform float uTime;
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC; uniform float uSink;
#endif
void main(){vL=mod(floor(layer+.5),64.);vUv=uv*32.;
#ifdef INST
 vec4 p=vec4(position,1.);vec4 w=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);
#ifdef SINK
 if(iB.w<100.)w.y-=uSink;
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
struct Surf{vec3 alb,n,emit;float rough,metal,ao,thin,sky,alpha;};
#define TA(u,l) texture(uTexA,vec3(u,uLay[l]))
#define TB(u,l) texture(uTexB,vec3(u,uLay[l]))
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
 // still water in a basin, rings where the drops fall. uv is metres from the middle
 vec2 q=vUv;float r=length(q);vec2 w=(texture(uNoise,q*.21+uTime*.013).rg-.5)*.5+(texture(uNoise,q*.55-uTime*.03).gb-.5)*.5;for(int i=0;i<5;i++){float a=float(i)*2.4,T=uTime*.9+float(i)*.37,f=fract(T);vec2 c=vec2(cos(a+floor(T)*1.9),sin(a+floor(T)*1.9))*(1.75+.5*fract(float(i)*.61+floor(T)*.37));vec2 e=q-c;float l=length(e);w+=e/max(l,.05)*sin((l-f*1.3)*24.)*exp(-sq((l-f*1.3)*4.))*(1.-f)*1.6;}
 N=normalize(vec3(w.x*.20,1.,w.y*.20));vec3 R=refract(-V,N,.75);vec2 b=q-R.xz/max(-R.y,.2)*.38;vec4 m=TA(b*.55,31);vec3 bed=linear(m.rgb)*mix(vec3(.05,.34,.36),vec3(.50,.46,.34),step(.52,fract(atan(b.y,b.x)*2.546+length(b)*.9)));float ca=texture(uNoise,b*.42+w*.09+uTime*.02).r;ca=pow(1.-abs(ca*2.-1.),9.)*1.8;s.alb=bed*vec3(.62,.86,.84)*(.75+ca*.9);s.n=N;s.rough=.05;s.ao=1.;return s;
#else
 vec3 tint=vT.rgb*vT.rgb;vec4 A,B,nz=texture(uNoise,vP.xz*.021+vP.y*.013);float gr;
#ifdef ROCK
 // broken stone from the sides it is seen from, cracked downwards, moss in the cracks. A side that hardly counts is not read
 vec3 dx=dFdx(vP),dy=dFdy(vP);const float K=1./5.5;vec3 q=vP*K,gx=dx*K,gy=dy*K;vec3 w=abs(Ng);w*=w;w*=w;w=max(w/(w.x+w.y+w.z)-.06,0.);float flatly=1.;
 if(L==7){float top=smoothstep(.72,.86,Ng.y);w.y*=1.-top;flatly=1.-top;w.xz+=1e-4;}w/=w.x+w.y+w.z;float lay=uLay[21];A=vec4(0.);B=vec4(0.);vec3 nn=Ng;bool near=dist<55.;
 if(flatly>.02){
#define SIDE(u,g1,g2,k,push) if(k>.0){A+=textureGrad(uTexA,vec3(u,lay),g1,g2)*k;if(near){vec4 b=textureGrad(uTexB,vec3(u,lay),g1,g2);B+=b*k;vec2 m=b.xy*2.-1.;nn+=push*k;}}
  SIDE(q.zy,gx.zy,gy.zy,w.x,vec3(0.,m.y,m.x)) SIDE(q.xz,gx.xz,gy.xz,w.y,vec3(m.x,0.,m.y)) SIDE(q.xy,gx.xy,gy.xy,w.z,vec3(m.x,m.y,0.))}
 else{A=vec4(.5);B=vec4(.5,.5,.86,.9);}
 if(!near)B=vec4(.5,.5,.86,.9);N=normalize(nn);
 float sx=vP.x*.8-vP.z*.6;vec4 c1=texture(uNoise,vec2(sx*.041,vP.y*.010)),c2=texture(uNoise,vec2(sx*.13+7.,vP.y*.037));
#ifdef SNOW
 // a whole mountainside is in view here: far off, wider noise and an even stone, or one sees the same blots in rows
 float far=smoothstep(35.,130.,dist);if(far>.0){c1=mix(c1,texture(uNoise,vec2(sx*.0083,vP.y*.0037)),far);c2=mix(c2,texture(uNoise,vec2(sx*.021+.4,vP.y*.0127)),far*.85);A=mix(A,textureLod(uTexA,vec3(q.xz,lay),9.),far*.7);}
#endif
 gr=c2.b;float cr=smoothstep(.045,.0,abs(c1.r-.5))*.75+smoothstep(.03,.0,abs(c2.g-.5))*.45;A.rgb*=mix(vec3(1.12,.98,.82),vec3(.90,.88,.84),smoothstep(.35,.65,c1.b))*(.66+.5*nz.g+.25*c2.r)*(1.-.62*cr*(1.-Ng.y*Ng.y));float mo=smoothstep(.52,.70,c2.r*.6+c1.g*.4+max(Ng.y,0.)*.22);
#ifdef SNOW
 A.rgb=mix(vec3(dot(A.rgb,vec3(.3,.6,.1))),A.rgb,.22)*vec3(.92,.97,1.10);A.rgb=mix(A.rgb,vec3(.90,.94,1.),smoothstep(.50,.66,mo*.35+Ng.y*.55+(c2.r-.5)*.5+A.a*.12)*.9);
#else
 A.rgb=mix(A.rgb,vec3(.33,.37,.17)*(.6+.9*A.a),mo*.6);
#endif
 tint=mix(tint,vec3(1.),.4);
#ifndef SNOW
 if(L==7&&Ng.y>.5){ // grass where it is not steep, bare earth in patches, sand by the water
  vec2 p=vP.xz,px=dx.xz,py=dy.xz;float g=smoothstep(.66,.78,Ng.y+(nz.r-.5)*.24+(A.a-.5)*-.16);
  if(g>.01){vec4 gA=textureGrad(uTexA,vec3(p/2.6,uLay[7]),px/2.6,py/2.6),gB=near?textureGrad(uTexB,vec3(p/2.6,uLay[7]),px/2.6,py/2.6):vec4(.5,.5,.9,.9);float so=smoothstep(.50,.63,nz.b+(gA.a-.4)*.22);gA.rgb*=mix(vec3(1.25,1.06,.72),vec3(.82,1.,.86),smoothstep(.35,.65,nz.g));vec3 n2=texture(uNoise,p*.0105).rgb;float dr=smoothstep(.40,.60,n2.r*.62+nz.g*.38);gA.rgb=mix(gA.rgb,vec3(1.75,1.28,.62)*dot(gA.rgb,vec3(.3,.6,.1)),dr*.78);gA.rgb*=1.-.34*smoothstep(.56,.66,nz.r*.6+n2.b*.4);
   if(so>.02){vec4 dA=textureGrad(uTexA,vec3(p/3.1,uLay[22]),px/3.1,py/3.1);gA=mix(gA,dA,so*.85);if(near)gB=mix(gB,textureGrad(uTexB,vec3(p/3.1,uLay[22]),px/3.1,py/3.1),so*.85);}
   A=mix(A,gA,g);B=mix(B,gB,g);N=normalize(mix(N,normalize(Ng+vec3(gB.x*2.-1.,0.,1.-gB.y*2.)*.9),g));s.thin=g*(1.-so)*.35;}
  float sd=smoothstep(2.1,1.5,vP.y+(nz.b-.5)*1.6)*smoothstep(.62,.72,Ng.y);if(sd>.01){vec4 sB=textureGrad(uTexB,vec3(p/4.,uLay[9]),px/4.,py/4.);A=mix(A,textureGrad(uTexA,vec3(p/4.,uLay[9]),px/4.,py/4.)*vec4(.86,.84,.80,1.),sd);B=mix(B,sB,sd);N=normalize(mix(N,normalize(Ng+vec3(sB.x*2.-1.,0.,1.-sB.y*2.)),sd));s.thin*=1.-sd;}
  float wet=smoothstep(.75,.1,vP.y);A.rgb*=1.-.35*wet;B.z=mix(B.z,.30,wet);}
#endif
 vec3 alb=linear(A.rgb)*tint*1.25;float rough=B.z,tao=B.w;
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
 if(dist<45.){B=textureGrad(uTexB,vec3(uv,uLay[L]),u1,u2);vec2 nm=B.xy*2.-1.;if(dist<5.&&L<27&&L!=11){vec2 f=textureGrad(uTexB,vec3(uv*5.3+.37,uLay[0]),u1*5.3,u2*5.3).xy*2.-1.;nm+=f*.55*smoothstep(5.,2.5,dist);}N=normalize(T*im*nm.x+Bt*im*nm.y+Ng*sqrt(max(.05,1.-min(dot(nm,nm),.95))));}else{B=vec4(.5,.5,L==11?.35:.80,.92);N=Ng;}
 vec4 nd=close?textureLod(uNoise,vP.xz*.37+vP.yx*.31,0.):nz.gbra;gr=nd.g;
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
  if(g>.01){vec4 sA=textureGrad(uTexA,vec3(p/3.7,uLay[9]),dFdx(p)/3.7,dFdy(p)/3.7);vec3 sB=near?textureGrad(uTexB,vec3(p/3.7,uLay[9]),dFdx(p)/3.7,dFdy(p)/3.7).xyz:vec3(.5,.5,.9);vec4 big=texture(uNoise,p*.043+vec2(nz.g*.03,0.)),fine=near?texture(uNoise,p*.61):vec4(.5);float ice=smoothstep(.35,.75,vW.x+(big.g-.5)*.5);
   vec3 sn=mix(vec3(.70,.77,.90),vec3(.90,.92,.95),clamp(sA.a*.6+big.r*.7-.05,0.,1.));vec3 ic=mix(vec3(.30,.52,.68),vec3(.62,.80,.90),smoothstep(.3,.75,big.b*.6+fine.r*.5));
   vec3 n1=normalize(Ng+vec3(sB.x*2.-1.,0.,1.-sB.y*2.)*.55+vec3(big.g-.5,0.,big.b-.5)*.5),n2=normalize(Ng+vec3(fine.g-.5,0.,fine.b-.5)*.10);N=normalize(mix(N,mix(n1,n2,ice),g));alb=mix(alb,mix(sn,ic,ice)*vT.rgb,g);rough=mix(rough,mix(.82,.16,ice),g);tao=mix(tao,mix(mix(.8,1.,sA.a),1.,ice),g);s.thin=max(s.thin,g*.30*(1.-ice));
   if(dist<16.){vec2 c=floor(p*70.);float h=hash(c);s.emit+=vec3(1.1,1.15,1.3)*g*(1.-ice)*step(.9955,fract(h+dot(V.xz,vec2(7.3,5.1))*.35))*smoothstep(16.,4.,dist)*luma(uSunCol)*.18*smoothstep(.4,.9,vG.a);}}}
#endif
 s.alb=min(alb,vec3(.80));s.n=N;s.rough=rough;s.ao=mix(1.,tao,.92);s.sky=vG.a*vG.a*.6+vG.a*.4;if(vE>.01)s.emit+=L==30?s.alb*vE*vE*vec3(15.,11.5,7.5):L==27||L==12||L==14||L==26?vec3(0.):tint*vE*vE*9.*(.55+.45*pow(max(dot(N,V),0.),.7));return s;
#endif
}
`;
