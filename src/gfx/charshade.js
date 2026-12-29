// How people, weapons and loose things are lit. Three kinds of model go through here:
//  plain    colour and polish in the corners (attributes col, mr)
//  TEX 1    pictures C (colour), N (rg relief in tangent space, green up, b roughness), M (r metal, g occlusion, b kind: 0 plain, .25 cloth, .5 skin, .75 lacquer, 1 eye)
//  TEX 2    pictures from bake/surfkit.py: C, N (relief in the space of the resting model), M (r occlusion, g roughness, b metal); kind in the corners (mr: skin, cloth, wet, glow)
import { COMMON, SHADOW, LIGHT } from './shaders.js';
export const SKIN_V = n => /* glsl */`#ifndef TEX
#define TEX 0
#endif
${COMMON}
#if ${n} > 0
uniform vec4 uBones[${n * 3}]; in vec4 bi; in vec4 bw;
#endif
uniform sampler3D uProbe; uniform vec3 uProbeLo,uProbeSz; in vec4 col; in vec4 mr;
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iX; out vec4 vX;
#endif
#if TEX > 0
out vec2 vU;
#endif
#if TEX == 2
in float side; out mat3 vR;
#endif
out vec3 vP; out vec3 vN; out vec4 vC; out vec4 vM; out vec4 vPr; out vec3 vO;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vO=position;mat3 R=mat3(1.);
#if ${n} > 0
 vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int k=0;k<4;k++){int j=int(bi[k]+.5)*3;float w=bw[k];a+=uBones[j]*w;b+=uBones[j+1]*w;c+=uBones[j+2]*w;}
 p=vec4(dot(a,p),dot(b,p),dot(c,p),1.);R=transpose(mat3(a.xyz,b.xyz,c.xyz));
#endif
#ifdef INST
 p=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);R=transpose(mat3(iA.xyz,iB.xyz,iC.xyz))*R;vX=iX;vec4 w=p;
#else
 vec4 w=modelMatrix*p;R=mat3(modelMatrix)*R;
#endif
 vN=normalize(R*n);
#if TEX > 0
 vU=uv;
#endif
#if TEX == 2
 vR=mat3(R[0]*side,R[1],R[2]);
#endif
 vP=w.xyz;vC=col;vM=mr;vPr=textureLod(uProbe,(airAt(vP)+vN*.6-uProbeLo)/uProbeSz,0.);vPr.rgb=max(vPr.rgb*dusk(vP.xz),uNight*1.5);gl_Position=projectionMatrix*viewMatrix*w;}`;
export const SKIN_F = /* glsl */`#ifndef TEX
#define TEX 0
#endif
${COMMON}${SHADOW}${LIGHT}
uniform vec4 uTint; uniform float uFlash,uFade,uGilt; uniform vec4 uSplat; uniform vec3 uGlowCol; in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; in vec4 vPr; in vec3 vO; out vec4 o;
#ifdef INST
in vec4 vX;
#endif
#if TEX > 0
uniform sampler2D uC,uN,uM; in vec2 vU;
#ifdef NZ
uniform sampler2D uZ;
vec4 relief(){return vec4(texture(uN,vU).rg,texture(uZ,vU).r,1.);}
#else
#define relief() texture(uN,vU)
#endif
#endif
#if TEX == 2
in mat3 vR;
#endif
void main(){vec3 V=uCam-vP;float dist=length(V);V/=dist;vec3 G=normalize(vN),N=G;
 float fade=uFade;
#ifdef INST
 fade*=vX.a;
#endif
 // in a film (uHero.w -1) nothing makes way for the camera
 if(uHero.w>-.5)fade*=smoothstep(.22,.55,dist);
#ifdef INST
 if(uHero.w>-.5){vec3 b=uHero.xyz-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/L;if(t<L-.6&&L<12.)fade*=mix(.25,1.,smoothstep(.45,.95,length(q-b*(t/L))));}
#endif
#ifdef GIVE
 // somebody as big as a house: what of him is between the camera and Hob makes way, like a wall
 if(uHero.w>-.5){vec3 b=uHero.xyz-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/L,k=smoothstep(2.4*float(GIVE),float(GIVE),dist),r=mix(2.,.95,clamp(t/max(L,.1),0.,1.))*(float(GIVE)>1.4?1.4:1.);if(t<L-.7&&L<14.)k=max(k,smoothstep(r,r*.55,length(q-b*(t/L))));k=max(k,foeWay(vP));fade*=1.-k;}
#endif
 if(fade<.99&&fade<.01+.98*dither())discard;
 float rough,metal,ao,glow,skin=0.,cloth=0.,wet=0.;vec3 alb;
#if TEX == 1
 vec4 tn=relief(),tm=texture(uM,vU);alb=texture(uC,vU).rgb;metal=tm.r;ao=tm.g*vM.z;rough=tn.b;glow=vM.y;
 {vec3 px=dFdx(vP),py=dFdy(vP);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 a=cross(py,G),b=cross(G,px),T=a*ux.x+b*uy.x,B=-(a*ux.y+b*uy.y);float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec2 q=tn.rg*2.-1.;N=normalize((T*q.x+B*q.y)*k+G*sqrt(max(1.-dot(q,q),.02)));}
 {float k=tm.b*4.;cloth=max(0.,1.-abs(k-1.));skin=max(0.,1.-abs(k-2.));wet=smoothstep(2.5,3.,k);}
#elif TEX == 2
 vec4 tm=texture(uM,vU);alb=texture(uC,vU).rgb;ao=tm.r;rough=tm.g;metal=tm.b;N=normalize(vR*(relief().rgb*2.-1.));skin=vM.x;cloth=vM.y;wet=vM.z;glow=vM.w;
#else
 alb=vC.rgb*vC.rgb;rough=vC.a;metal=vM.x;ao=vM.z;glow=vM.y;
#endif
 // relief too fine for this distance turns into roughness instead of glitter
#if TEX > 0
 {vec3 a=dFdx(N),b=dFdy(N);rough=sqrt(min(1.,rough*rough+min(.5*(dot(a,a)+dot(b,b)),.18)));}
#endif
#ifdef INST
 alb*=vX.rgb*vX.rgb;
#endif
 // a weapon that has gone up: its bare metal turns to gold, from the grip to the muzzle
 if(uGilt>0.){float g=smoothstep(.35,.7,metal)*smoothstep(.04,-.04,vO.z+.16-uGilt*.62+(texture(uNoise,vO.xy*3.).r-.5)*.05);alb=mix(alb,vec3(1.,.66,.20)*(.36+.80*luma(alb)),g*.68);rough=mix(rough,rough*.72,g);}
 alb=mix(alb,uTint.rgb,uTint.a);
 if(uSplat.a>.0){float s=texture(uNoise,vO.xy*.9+vO.z*.6).r+texture(uNoise,vO.zy*2.3).g*.5;s+=(texture(uNoise,vec2(vO.x*2.6+vO.z*1.9,vO.y*.35)).r-.5)*.75;float q=s+.10+max(G.y,-.3)*.34,e=1.32-uSplat.a*.39;float k=smoothstep(e,e+.035,q);alb=mix(alb,uSplat.rgb*mix(.45,.8,smoothstep(e,e+.13,q)),k);rough=mix(rough,.18,k);metal*=1.-k;skin*=1.-k;cloth*=1.-k;N=normalize(mix(N,G,k*.7));}
 float sh=shadowAt(vP,G,smoothstep(.25,.6,vPr.a)),ng=dot(G,uSun),nl=dot(N,uSun),nv=max(dot(N,V),0.);float sky=vPr.a*vPr.a*.5+vPr.a*.5;vec3 bnc=vPr.rgb*vPr.rgb*2.*uGi,amb;
 // people stand out: in shade they get more light than the ground under them
 {float k=mix(2.2,1.,sh);sky*=k;bnc*=k;}amb=ambient(N)*sky+bnc;
 float sl=sh*smoothstep(-.02,.12,ng);vec3 c=lit(alb,N,vP,V,max(rough,.05),metal,sl,sky,bnc,ao);
 // skin: light creeps round the edge of a shadow, red goes furthest, and thin parts glow when the sun is behind them
 if(skin>.01){vec3 k=vec3(.42,.20,.12)*skin;vec3 wr=max((vec3(nl)+k)/(1.+k),0.)-max(nl,0.);c+=alb*uSunCol*sh*wr*.8*mix(vec3(1.),vec3(1.35,.8,.6),skin);float tr=pow(max(dot(V,-normalize(uSun+N*.45)),0.),2.5)*1.1+max(-nl,0.)*.32;c+=alb*sqrt(alb+.002)*uSunCol*tr*(max(skin-.82,0.)*3.6+skin*.05)*mix(.18,1.,sh)*vec3(1.15,.8,.62);c+=alb*amb*.12*skin;}
 // cloth: a soft bright fringe of fibres
 if(cloth>.01){float f=pow(1.-nv,2.6);vec3 fc=mix(alb,vec3(luma(alb)),.25)+.035;c+=fc*cloth*f*(uSunCol*sl*(.35*smoothstep(-.3,.8,nl))+amb*.9)*ao;}
 // a wet or varnished skin on top. Eyes keep the smooth form for it, whatever is painted below
 if(wet>.01){vec3 W=normalize(mix(N,G,smoothstep(.75,.95,wet)*.92+.08));float r2=mix(.24,.07,wet),w=max(dot(W,V),.02),F=.04+.96*pow(1.-w,5.);vec3 h=normalize(V+uSun);float nh=max(dot(W,h),0.),a2=sq(r2*r2),D=a2/(3.1416*sq(nh*nh*(a2-1.)+1.));vec3 r=reflect(-V,W);vec3 e=mix(skyBase(normalize(vec3(r.x,abs(r.y)+.03,r.z))),uGnd*1.2,smoothstep(.10,-.12,r.y))*sky+bnc*.6;c=c*(1.-F*wet*.6)+wet*ao*(uSunCol*sl*min(D*.25,9.)*(.04+.96*pow(1.-max(dot(V,h),0.),5.))*max(dot(W,uSun),0.)+e*F);if(wet>.97){vec3 r1=normalize(cross(vec3(0.,1.,0.),V)),u1=cross(V,r1);float g=dot(W,normalize(V-r1*.20+u1*.34)),g2=dot(W,normalize(V+r1*.26-u1*.30));c+=(smoothstep(.9945,.9965,g)*2.4+smoothstep(.975,.995,g2)*.10)*(.3+.7*sky)*vec3(1.,.97,.92);}}
 {float e=1.-nv;c+=uNight*e*e*e*.8;} // in a town without lamps everybody has a thin blue edge
 c+=edge(alb,normalize(N*.4+G*.6),V,sh,ao)*mix(mix(.75,.38,smoothstep(5.,16.,1./gl_FragCoord.w)),1.05,sh)*mix(.45,1.,smoothstep(.0,.35,sky));
#if TEX > 0
 c+=alb*glow*glow*7.*uGlowCol;
#else
 c+=vC.rgb*vC.rgb*glow*glow*7.*uGlowCol;c+=alb*uSunCol*sh*.10*smoothstep(-.35,.15,nl)*(1.-smoothstep(.0,.35,nl))*vec3(1.2,.7,.5);
#endif
 // hit: the edge goes hot, the body warms a little
 if(uFlash>.001){float e=pow(1.-max(dot(N,V),0.),2.6);c+=uFlash*(vec3(6.5,3.,1.)*e+alb*vec3(.8,.4,.16));}
 c=air(c,vP);o=vec4(clamp(c,0.,60.),0.);}`;
