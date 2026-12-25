// What every surface shares: air, sky, sun, shadow, lamps. All colours are linear.
import * as THREE from 'three';
const v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });
export const LAMPS = 6;
export const U = {
  uTime: { value: 0 }, uCam: v3(), uSun: v3(0, 1, 0), uSunCol: v3(), uZen: v3(), uHor: v3(), uHaze: v3(), uHazeSun: v3(), uGnd: v3(),
  uFog: { value: new THREE.Vector4(.003, .05, 0, 1) }, uCloud: { value: .4 }, uStars: { value: 0 }, uNoise: { value: null }, uTexA: { value: null }, uTexB: { value: null },
  uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowP: { value: new THREE.Vector4() },
  uLampP: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLampC: { value: Array.from({ length: LAMPS }, () => new THREE.Vector3()) },
  uProbe: { value: null }, uProbeLo: v3(), uProbeSz: v3(1, 1, 1), uHero: { value: new THREE.Vector4(0, -99, 0, 0) }, uGi: v3(1, 1, 1),
};
export const COMMON = /* glsl */`
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow; precision highp sampler3D;
uniform float uTime, uCloud, uStars; uniform vec3 uGi, uCam, uSun, uSunCol, uZen, uHor, uHaze, uHazeSun, uGnd; uniform vec4 uFog, uHero; uniform sampler2D uNoise;
#define LAMPS ${LAMPS}
uniform vec4 uLampP[LAMPS]; uniform vec3 uLampC[LAMPS];
float sq(float x){return x*x;} float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
#define dither() fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))
vec3 hazeCol(vec3 d){float s=max(dot(d,uSun),0.);return uHaze+uHazeSun*(pow(s,5.)*.35+pow(s,28.)*.5);}
vec3 skyBase(vec3 d){float y=max(d.y,0.);float s=max(dot(d,uSun),0.);vec3 c=mix(uHor,uZen,1.-exp(-y*3.2));c=mix(c,hazeCol(d),exp(-y*11.));return c+uHazeSun*(pow(s,8.)*.18+pow(s,60.)*.45)*(1.-.6*exp(-y*5.));}
vec3 air(vec3 col,vec3 p){vec3 v=p-uCam;float d=length(v);vec3 n=v/max(d,1e-3);float k=uFog.y*v.y;float f=abs(k)>1e-4?(1.-exp(-k))/k:1.;float low=min(exp(-uFog.y*max(uCam.y-uFog.z,-40.))*f,6.)*d*uFog.w;return mix(col,hazeCol(n),1.-exp(-(uFog.x*d+low)));}
`;
export const SHADOW = /* glsl */`
uniform sampler2DShadow uShadow; uniform mat4 uShadowM; uniform vec4 uShadowP;
float shadowAt(vec3 p,vec3 n,float baked){vec4 q=uShadowM*vec4(p+n*uShadowP.y,1.);vec3 s=q.xyz*.5+.5;float e=max(max(abs(q.x),abs(q.y)),abs(q.z));if(e>=1.)return baked;float r=uShadowP.x*1.25;float a=dither()*6.2832;vec2 u=vec2(cos(a),sin(a))*r,w=vec2(-u.y,u.x);
 float v=texture(uShadow,vec3(s.xy,s.z));v+=texture(uShadow,vec3(s.xy+u,s.z));v+=texture(uShadow,vec3(s.xy-u,s.z));v+=texture(uShadow,vec3(s.xy+w,s.z));v+=texture(uShadow,vec3(s.xy-w,s.z));return mix(v*.2,baked,smoothstep(.82,1.,e));}
`;
export const LIGHT = /* glsl */`
vec3 ambient(vec3 n){float t=n.y*.5+.5;float s=dot(n,normalize(vec3(uSun.x,.25,uSun.z)))*.5+.5;return mix(uGnd,mix(uHor,uZen,.5)*1.05+uHaze*.2,t)+uHazeSun*.10*s*s;}
// sky: how much of the sky gets here, bounce: light that came off other things
vec3 lit(vec3 alb,vec3 n,vec3 p,vec3 v,float rough,float metal,float sh,float sky,vec3 bounce,float ao){
 float nv=max(dot(n,v),.03),a=max(rough*rough,.02),a2=a*a,kk=sq(rough+1.)/8.;vec3 F0=mix(vec3(.04),alb,metal),dif=alb*(1.-metal);
 float nl=max(dot(n,uSun),0.);vec3 h=normalize(v+uSun);float nh=max(dot(n,h),0.);float D=a2/(3.14159*sq(nh*nh*(a2-1.)+1.));float G=1./((nl*(1.-kk)+kk)*(nv*(1.-kk)+kk)*4.);vec3 F=F0+(1.-F0)*pow(1.-max(dot(v,h),0.),5.);
 vec3 c=uSunCol*sh*nl*(dif*.70+min(D*G,20.)*F);
 vec3 amb=ambient(n)*sky+bounce;vec3 r=reflect(-v,n);vec3 env=mix(skyBase(normalize(vec3(r.x,abs(r.y)*.9+.05,r.z))),ambient(r),rough)*mix(uGnd*1.3,vec3(1.),smoothstep(-.35,.15,r.y));vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
 c+=dif*amb*ao+(env*sky+bounce*.8)*Fe*ao*(1.-rough*.45);
 for(int i=0;i<LAMPS;i++){vec4 L=uLampP[i];vec3 l=L.xyz-p;float d2=dot(l,l),R2=L.w*L.w;if(d2<R2){float d=sqrt(d2);l/=d;float k=sq(1.-d2/R2)/(1.+d2*.35);float hn=max(dot(n,normalize(l+v)),0.);c+=uLampC[i]*k*(dif*(max(dot(n,l),0.)*.8+.2)+F0*pow(hn,mix(90.,8.,rough))*(1.-rough)*4.);}}
 return c;}
`;
// ---- the world: one material, sixteen surfaces, light from the bake in its corners
export const WORLD_V = /* glsl */`${COMMON}
in float layer; in vec4 tint; in vec4 gi; in float glow; out vec3 vP; out vec3 vN; out vec2 vUv; flat out float vL; out vec4 vT; out vec4 vG; out float vE;
void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vUv=uv*32.;vL=floor(layer+.5);vT=tint;vG=gi;vE=glow;
 if(vL==12.){float k=glow*2.;float t=uTime*1.7;w.xyz+=k*vec3(sin(t+w.x*.7+w.z*.3),sin(t*1.3+w.z)*.35,cos(t*.8+w.z*.6))*.055;vE=0.;}
 if(vL==14.){float k=glow*2.;float t=uTime*2.6;w.xyz+=vN*k*(sin(t+w.x*1.7+w.z*1.3)*.05+sin(t*1.7+w.x*3.1)*.025);vE=0.;}
 vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const WORLD_F = /* glsl */`${COMMON}${SHADOW}${LIGHT}
uniform sampler2DArray uTexA,uTexB;in vec3 vP;in vec3 vN;in vec2 vUv;flat in float vL;in vec4 vT;in vec4 vG;in float vE;out vec4 o;
void main(){
 vec3 V=uCam-vP;float dist=length(V);V/=dist;vec3 Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;
#ifdef FADE
 {vec3 b=uHero.xyz-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/L,k=smoothstep(1.2,.4,dist);if(t<L-.7&&L<9.&&vN.y<.75)k=max(k,smoothstep(.75,.3,length(q-b*(t/L))));if(k>.01&&k>.02+.98*dither())discard;}
#endif
 vec4 A,B;vec3 N;vec4 nz=texture(uNoise,vP.xz*.021+vP.y*.013);vec3 tint=vT.rgb*vT.rgb;
 if(vL==8.||vL==7.){vec3 w=pow(abs(Ng),vec3(6.));w/=w.x+w.y+w.z;vec3 q=vP/6.5;vec4 ax=texture(uTexA,vec3(q.zy,8.)),ay=texture(uTexA,vec3(q.xz,8.)),az=texture(uTexA,vec3(q.xy,8.)),bx=texture(uTexB,vec3(q.zy,8.)),by=texture(uTexB,vec3(q.xz,8.)),bz=texture(uTexB,vec3(q.xy,8.));A=ax*w.x+ay*w.y+az*w.z;B=bx*w.x+by*w.y+bz*w.z;
  N=normalize(Ng+vec3(0.,bx.y*2.-1.,bx.x*2.-1.)*w.x+vec3(by.x*2.-1.,0.,by.y*2.-1.)*w.y+vec3(bz.x*2.-1.,bz.y*2.-1.,0.)*w.z);A.rgb*=vec3(1.,.93,.84)*(.86+.3*texture(uNoise,vP.xz*.013+vP.y*.05).g);
  if(vL==7.){vec4 gA=texture(uTexA,vec3(vP.xz/3.4,7.)),gB=texture(uTexB,vec3(vP.xz/3.4,7.));float g=smoothstep(.70,.80,Ng.y+(nz.r-.5)*.22+(gA.a-.5)*.10);vec4 far=texture(uTexA,vec3(vP.xz/11.,7.));gA.rgb=mix(gA.rgb,far.rgb,.4)*mix(vec3(1.15,1.05,.8),vec3(.85,1.,.9),smoothstep(.35,.65,nz.g));
   vec4 sA=texture(uTexA,vec3(vP.xz/5.,9.)),sB=texture(uTexB,vec3(vP.xz/5.,9.));float s=smoothstep(2.1,1.5,vP.y+(nz.b-.5)*1.6)*smoothstep(.62,.72,Ng.y);vec3 gN=normalize(Ng+vec3(gB.x*2.-1.,0.,1.-gB.y*2.)*.8),sN=normalize(Ng+vec3(sB.x*2.-1.,0.,1.-sB.y*2.));A=mix(mix(A,gA,g),sA,s);B=mix(mix(B,gB,g),sB,s);N=normalize(mix(mix(N,gN,g),sN,s));float wet=smoothstep(.75,.1,vP.y);A.rgb*=1.-.35*wet;B.z=mix(B.z,.35,wet);}
 }else{A=texture(uTexA,vec3(vUv,vL));B=texture(uTexB,vec3(vUv,vL));
 vec3 dp1=dFdx(vP),dp2=dFdy(vP);vec2 u1=dFdx(vUv),u2=dFdy(vUv);vec3 p2=cross(dp2,Ng),p1=cross(Ng,dp1);vec3 T=p2*u1.x+p1*u2.x,Bt=p2*u1.y+p1*u2.y;float im=inversesqrt(max(max(dot(T,T),dot(Bt,Bt)),1e-12));vec2 nm=B.xy*2.-1.;
 N=normalize(T*im*nm.x+Bt*im*nm.y+Ng*sqrt(max(.05,1.-dot(nm,nm))));}
 vec3 alb=pow(A.rgb,vec3(2.2))*tint*1.25;float rough=B.z,tao=B.w,metal=0.;
 if(vL==11.){metal=.9;}
 if(vL==0.||vL==2.||vL==13.){float wall=1.-abs(Ng.y);vec4 n2=texture(uNoise,vec2(dot(vP.xz,vec2(.7,.7)),vP.y*.12)*.13);alb*=1.-.22*smoothstep(.5,.8,n2.r)*wall;}
 alb*=.86+.30*nz.r;
 if(vL==1.||vL==6.){rough=mix(rough,.75,smoothstep(.45,.8,nz.g));}
 float sh=shadowAt(vP,Ng,vT.a)*smoothstep(0.,.1,dot(Ng,uSun)+.03);
 float ao=mix(1.,tao,.9);
 // where he stands
 {vec2 h=vP.xz-uHero.xz;float dy=uHero.y-.7-vP.y;if(dy>-.35&&Ng.y>.4){float r=length(h);float bl=smoothstep(.55,.05,r)*exp(-max(dy,0.)*.35)*smoothstep(-.35,-.05,dy);ao*=1.-bl*.7;if(uHero.w>.5&&dy>.4)sh*=1.-.75*smoothstep(.42,.30,r);}}
 vec3 bounce=vG.rgb*vG.rgb*2.*uGi;
 vec3 c;
 if(vL==12.){float th=max(dot(-Ng,uSun),0.);Ng=faceforward(Ng,-V,Ng);c=lit(alb,normalize(mix(N,vec3(0.,1.,0.),.35)),vP,V,.55,0.,sh,vG.a,bounce,ao);c+=alb*uSunCol*sh*.30*(.4+th)*vec3(1.1,1.2,.5);}
 else c=lit(alb,N,vP,V,rough,metal,sh,vG.a*vG.a*.6+vG.a*.4,bounce,ao);
 c+=tint*vE*vE*9.*(.55+.45*pow(max(dot(N,V),0.),.7));
 c=air(c,vP);if(!(luma(c)<1e4))c=vec3(0.);o=vec4(min(c,vec3(60.)),0.);}`;
// ---- people and things: bones, colour in the corners
export const SKIN_V = n => /* glsl */`${COMMON}
#if ${n} > 0
uniform vec4 uBones[${n * 3}]; in vec4 bi; in vec4 bw;
#endif
uniform sampler3D uProbe; uniform vec3 uProbeLo,uProbeSz; in vec4 col; in vec4 mr;
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iX; out vec4 vX;
#endif
out vec3 vP; out vec3 vN; out vec4 vC; out vec4 vM; out vec4 vPr; out vec3 vO;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vO=position;
#if ${n} > 0
 vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int k=0;k<4;k++){int j=int(bi[k]+.5)*3;float w=bw[k];a+=uBones[j]*w;b+=uBones[j+1]*w;c+=uBones[j+2]*w;}
 p=vec4(dot(a,p),dot(b,p),dot(c,p),1.);n=vec3(dot(a.xyz,n),dot(b.xyz,n),dot(c.xyz,n));
#endif
#ifdef INST
 p=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);n=vec3(dot(iA.xyz,n),dot(iB.xyz,n),dot(iC.xyz,n));vX=iX;vec4 w=p;vN=normalize(n);
#else
 vec4 w=modelMatrix*p;vN=normalize(mat3(modelMatrix)*n);
#endif
 vP=w.xyz;vC=col;vM=mr;vPr=textureLod(uProbe,(vP+vN*.6-uProbeLo)/uProbeSz,0.);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const SKIN_F = /* glsl */`${COMMON}${SHADOW}${LIGHT}
uniform vec4 uTint; uniform float uFlash,uFade; uniform vec4 uSplat; uniform vec3 uGlowCol; in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; in vec4 vPr; in vec3 vO; out vec4 o;
#ifdef INST
in vec4 vX;
#endif
void main(){vec3 V=uCam-vP;float dist=length(V);V/=dist;vec3 N=normalize(vN);
 float fade=uFade;
#ifdef INST
 fade*=vX.a;
#endif
 fade*=smoothstep(.35,.9,dist);
#ifdef INST
 {vec3 b=uHero.xyz-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/L;if(t<L-.6&&L<12.)fade*=mix(.25,1.,smoothstep(.45,.95,length(q-b*(t/L))));fade*=smoothstep(.5,1.5,dist);}
#endif
 if(fade<.99&&fade<.01+.98*dither())discard;
 vec3 alb=vC.rgb*vC.rgb;float rough=vC.a,metal=vM.x,ao=vM.z;
#ifdef INST
 alb*=vX.rgb*vX.rgb;
#endif
 alb=mix(alb,uTint.rgb,uTint.a);
 if(uSplat.a>.0){float s=texture(uNoise,vO.xy*.9+vO.z*.6).r+texture(uNoise,vO.zy*2.3).g*.5;float k=smoothstep(1.32-uSplat.a*.85,1.36-uSplat.a*.85,s+.25);alb=mix(alb,uSplat.rgb,k);rough=mix(rough,.18,k);metal*=1.-k;}
 float sh=shadowAt(vP,N,smoothstep(.25,.6,vPr.a));float nl=dot(N,uSun);
 vec3 c=lit(alb,N,vP,V,rough,metal,sh*smoothstep(0.,.08,nl+.02),vPr.a*vPr.a*.5+vPr.a*.5,vPr.rgb*vPr.rgb*2.*uGi,ao);
 // light that wraps round the edge, so nobody gets lost in front of a wall
 float rim=pow(1.-max(dot(N,V),0.),3.5);c+=(alb*.7+.12)*rim*(uSunCol*sh*.16*smoothstep(-.6,.5,nl)+ambient(N)*.55)*ao;c+=alb*uSunCol*sh*.10*smoothstep(-.35,.15,nl)*(1.-smoothstep(.0,.35,nl))*vec3(1.2,.7,.5);
 c+=vC.rgb*vC.rgb*vM.y*vM.y*7.*uGlowCol;c=mix(c,vec3(2.6,2.3,1.9),uFlash);
 c=air(c,vP);o=vec4(min(c,vec3(60.)),0.);}`;
export const DEPTH_F = `precision highp float; out vec4 o; void main(){o=vec4(1.);}`;
export const DEPTH_WORLD_V = `void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
export const DEPTH_SKIN_V = n => `precision highp float;
#if ${n} > 0
uniform vec4 uBones[${n * 3}]; in vec4 bi; in vec4 bw;
#endif
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iX;
#endif
void main(){vec4 p=vec4(position,1.);
#if ${n} > 0
 vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int k=0;k<4;k++){int j=int(bi[k]+.5)*3;float w=bw[k];a+=uBones[j]*w;b+=uBones[j+1]*w;c+=uBones[j+2]*w;}p=vec4(dot(a,p),dot(b,p),dot(c,p),1.);
#endif
#ifdef INST
 p=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);gl_Position=projectionMatrix*viewMatrix*p;if(iX.a<.5)gl_Position=vec4(2.,2.,2.,1.);
#else
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;
#endif
}`;
