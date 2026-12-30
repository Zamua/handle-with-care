// How people, weapons and loose things are lit. Three kinds of model go through here:
//  plain    colour and polish in the corners (attributes col, mr)
//  TEX 1    pictures C (colour), N (rg relief in tangent space, green up, b roughness), M (r metal, g occlusion, b kind: 0 plain, .25 cloth, .5 skin, .75 lacquer, 1 eye)
//  TEX 2    pictures from bake/surfkit.py: C, N (relief in the space of the resting model), M (r occlusion, g roughness, b metal); kind in the corners (mr: skin, cloth, wet, glow)
import { COMMON, SHADOW, LIGHT } from './shaders.js'; import { DYE } from './dye.js';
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
#ifdef DYE
out vec3 vRn;
#endif
out vec3 vP; out vec3 vN; out vec4 vC; out vec4 vM; out vec4 vPr; out vec3 vO;
void main(){vec4 p=vec4(position,1.);vec3 n=normal;vO=position;mat3 R=mat3(1.);
#ifdef DYE
 vRn=normal;
#endif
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
#ifdef DYE
${DYE}
#endif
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
#ifdef GIVE
uniform float uWaits;
#endif
#ifdef HUGE
uniform float uAside,uEyes;
// round knobs with narrow creases between them, in space, so there is no seam. a: 0 in a crease, 1 on top; rgb: which way it rises, worked out and not taken from the neighbouring points, or every glint is a small square. w: how wide a crease is, in knobs. The lattice is bent first, or it looks tiled
vec4 knobs(vec3 p,float w){p+=.18*sin(p.yzx*1.37+vec3(0.,2.1,4.4))+.08*sin(p.zxy*3.1+vec3(1.,3.,5.));vec3 i=floor(p-.5),A=vec3(0.),B=A;float a=9.,b=9.;for(int k=0;k<8;k++){vec3 c=i+vec3(k&1,(k>>1)&1,k>>2),r=fract(sin(vec3(dot(c,vec3(12.7,31.1,74.7)),dot(c,vec3(26.9,18.3,24.6)),dot(c,vec3(11.3,27.1,12.4))))*4375.5),q=p-(c+.5+(r-.5)*.5);float d=length(q);if(d<a){b=a;B=A;a=d;A=q;}else if(d<b){b=d;B=q;}}float t=clamp((b-a)/w,0.,1.);return vec4((B/max(b,1e-3)-A/max(a,1e-3))*6.*t*(1.-t)/w,t*t*(3.-2.*t));}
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
#ifdef HUGE
 // an arm as thick as a house comes down between the camera and Hob: a wide hole opens in it, so he is never lost (uAside 1 on the water, 0 when he climbs on her: there only what is right before the lens)
 if(uHero.w>-.5){vec3 b=uHero.xyz-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/L,r=mix(mix(2.2,1.,clamp(t/L,0.,1.)),mix(15.,3.5,clamp(t/L,0.,1.)),uAside);if(t<L-mix(.7,2.,uAside)&&L<45.)fade*=1.-smoothstep(r,r*.7,length(q-b*(t/L)));/* and the lens never goes through her arm */fade*=mix(1.,smoothstep(7.,19.,dist),uAside);}
#endif
#ifdef GIVE
 // somebody as big as a house: what of him is between the camera and Hob makes way, like a wall
 if(uHero.w>-.5){vec3 b=uHero.xyz-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/L,k=smoothstep(2.4*float(GIVE),float(GIVE),dist),r=mix(2.,.95,clamp(t/max(L,.1),0.,1.))*(float(GIVE)>1.4?1.4:1.);if(t<L-.7&&L<14.)k=max(k,smoothstep(r,r*.55,length(q-b*(t/L))));k=max(k,foeWay(vP));/* one of two who only waits at the lens: he goes as a whole, no speckle stays */k=max(k,uWaits*1.03);fade*=1.-k;}
#endif
 if(fade<.99&&fade<.01+.98*dither())discard;
 float rough,metal,ao,glow,skin=0.,cloth=0.,wet=0.,pit=0.,rain=0.;vec3 alb,N0=N;
#if TEX == 1
 vec4 tn=relief(),tm=texture(uM,vU);alb=texture(uC,vU).rgb;metal=tm.r;ao=tm.g*vM.z;rough=tn.b;glow=vM.y;
 {vec3 px=dFdx(vP),py=dFdy(vP);vec2 ux=dFdx(vU),uy=dFdy(vU);vec3 a=cross(py,G),b=cross(G,px),T=a*ux.x+b*uy.x,B=-(a*ux.y+b*uy.y);float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec2 q=tn.rg*2.-1.;N=normalize((T*q.x+B*q.y)*k+G*sqrt(max(1.-dot(q,q),.02)));}
 {float k=tm.b*4.;cloth=max(0.,1.-abs(k-1.));skin=max(0.,1.-abs(k-2.));wet=smoothstep(2.5,3.,k);}
#elif TEX == 2
 vec4 tm=texture(uM,vU);alb=texture(uC,vU).rgb;ao=tm.r;rough=tm.g;metal=tm.b;N=normalize(vR*(relief().rgb*2.-1.));N0=N;skin=vM.x;cloth=vM.y;wet=vM.z;glow=vM.w;
#ifdef DYE
 // a look won in a rematch (dye.js)
 float ember=0.;{float w=max(length(dFdx(vO)),length(dFdy(vO)));
#if DYE == 1
 bool den=skin<.15&&cloth<.08&&vO.z<-.165&&vO.y>.45&&abs(vO.x)<.21;if(den){if(uHow.x>10.5&&uHow.x<11.5&&fresh(vO)){alb=vec3(.35,.08,.07);metal=0.;rough=min(rough,.32);}if(uHow.x>.5)alb=painted(alb,metal,across(vRn,vO),vO.x,w,true,ember);ember*=uHow.y;}else if(uCut.x>.5&&skin<.15){alb=clothes(alb,cloth,metal,w,ember);ember*=uCut.y;}
#else
 if(uHow.x>.5){bool up=abs(vRn.y)>.7;vec2 at=vec2(up?vO.x:vO.y,vO.z)*1.4;float lit=luma(alb);alb=painted(alb,metal,at,vO.x,w*1.4,false,ember);if(uHow.w>.5)alb=steel(alb,lit,metal,rough,at,w*1.4,ember);ember*=uHow.y;}
#endif
 }
#endif
#else
 alb=vC.rgb*vC.rgb;rough=vC.a;metal=vM.x;ao=vM.z;glow=vM.y;
#endif
#if defined(HUGE) && TEX == 2
 // her cream skin is so pale that the sun burns it white
 if(wet<.9&&skin>.085&&skin<.29)alb/=1.+.8*max(luma(alb)-.30,0.);
 // skin of somebody three hundred metres long, seen from as near as a man sees a wall: her pictures end long before that, so close by it goes on in small knobbly scales. They sit on the resting model and move with her
 // skin: by the number her bake writes into every part (skin .12 to .25; tusks, teeth, weed, tongue and fins have more, horn, lids, brows and wrecks none). On it, gums and mouth are red (only on her head, whose parts shine .4: the sore skin round the irons keeps its scales), barnacles pale and rough, claws pale and far out on the hand: they all stay smooth. What gets smaller than a few points of the picture fades out before it can glitter
 if(dist<150.&&wet<.9){// pt: how much of her a point of the picture covers, from the smooth form: from the flat triangles themselves the scales would end along their edges
  float pt=dist*max(length(dFdx(V)),length(dFdy(V)))/max(sqrt(max(dot(G,V),0.)),.4),hi=max(alb.r,max(alb.g,alb.b)),lo=min(alb.r,min(alb.g,alb.b)),pale=smoothstep(.26,.40,luma(alb))*smoothstep(.62,.42,(hi-lo)/max(hi,.01));
  float k=smoothstep(.085,.115,skin)*smoothstep(.29,.265,skin)*max(smoothstep(2.3,1.6,alb.r/max(alb.g,.004)),max(smoothstep(.37,.33,wet),smoothstep(11.,14.,vO.y)*smoothstep(14.,11.,abs(vO.x)))/* the sore skin round the anchor in her crown has scales too */)*(1.-pale*smoothstep(.50,.62,rough))*smoothstep(vO.z>70.?.24:.17,.045,pt),k2=smoothstep(.040,.012,pt)*k;k*=mix(1.,smoothstep(.12,.05,pt),smoothstep(.24,.42,luma(alb))*step(vO.z,70.));/* from afar pale skin looks like felt with them */
  if(k>.01){float n1=texture(uNoise,vO.xz*.11+vO.y*.07).r,n2=texture(uNoise,vO.zy*.19+vO.x*.13).g,on=.40+1.0*n1;vec4 h1=knobs(vO*2.1,.12+.21*n2+pt*1.4),h2=k2>.01?knobs(vO.zxy*6.7+7.3,.40+pt*7.):vec4(0.,0.,0.,.7);
   mat3 R=vR;if(determinant(R)<0.)R[0]=-R[0];vec3 g=R*(h1.xyz*2.1*.09*k+h2.yzx*6.7*.020*k2)*on;g-=N*dot(g,N);g*=min(1.,.9/max(length(g),1e-4));N=normalize(N-g);
   float soft=max(smoothstep(.24,.42,luma(alb)),smoothstep(1.5,2.3,alb.r/max(alb.g,.004))),in1=(1.-h1.a)*(1.-.62*soft);/* on her pale belly and on sore skin the painted dark would look like joints between cobbles */pit=k*(1.-.5*soft)*(1.-smoothstep(.35,.92,h1.a));alb*=1.-k*(.26*in1*(.45+.8*n2)-.10*(h1.a-.5)*n1)-k2*.14*(1.-h2.a);alb*=mix(1.,.88+.24*n1,k);ao*=1.-.20*in1*k*(.5+.7*n2);rough=mix(rough,clamp(rough+.10-.10*h1.a,.34,1.),k);}
  // her weed (skin and wet both .3, nothing else has that): ribs and slime along each strand, or near by it is smooth green glass
  float we=smoothstep(.28,.294,skin)*smoothstep(.32,.306,skin)*smoothstep(.35,.32,wet)*smoothstep(.12,.03,pt);if(we>.01){float r1=texture(uNoise,vec2((vO.x+vO.z)*.9,vO.y*.07)).r,r2=texture(uNoise,vec2((vO.x-vO.z)*2.3,vO.y*.21)).g,q=r1*.6+r2*.4;alb*=mix(1.,.30+1.15*smoothstep(.28,.72,q),we);rough=mix(rough,.75-.3*q,we);ao*=1.-.35*we*smoothstep(.5,.3,q);}
  // her horns get a grain close up (only they have so little shine and no skin)
  float gr=smoothstep(.03,.01,skin)*smoothstep(.09,.13,wet)*smoothstep(.24,.18,wet)*smoothstep(.14,.04,pt);if(gr>.01){float a=texture(uNoise,vec2(vO.x+vO.z,vO.y)*.55).r+texture(uNoise,vec2(vO.z-vO.x,vO.y)*.23).g-1.+.7*(texture(uNoise,vec2(vO.x-vO.z,vO.y)*1.9).r-.5)*smoothstep(.05,.015,pt);alb*=1.+.55*a*gr;rough=clamp(rough-.25*a*gr,.2,1.);}}
 if(uStorm.z>0.&&wet<.9){float run=texture(uNoise,vec2(vP.x+vP.z,vP.y*.22+uTime*1.6)*.09).r,k=uStorm.z*smoothstep(-.5,.35,G.y+.5*run);rain=uStorm.z;wet=max(wet,k*(.52+.2*run));/* wet skin is darker, and only the water on it shines, in small sharp lights: with a polish of its own every scale got a bright rim and she looked like dry plaster */rough=max(rough,mix(rough,.62,rain));alb*=1.-rain*.16-.26*k;}
#endif
 // relief too fine for this distance turns into roughness instead of glitter
#if TEX > 0
 float bump;{vec3 a=dFdx(N),b=dFdy(N);bump=.5*(dot(a,a)+dot(b,b));rough=sqrt(min(1.,rough*rough+min(bump,.18)));}
#endif
#ifdef INST
 alb*=vX.rgb*vX.rgb;
#endif
 // a weapon that has gone up: its bare metal turns to gold, from the grip to the muzzle
 if(uGilt>0.){float g=smoothstep(.35,.7,metal)*smoothstep(.04,-.04,vO.z+.16-uGilt*.62+(texture(uNoise,vO.xy*3.).r-.5)*.05);alb=mix(alb,vec3(1.,.66,.20)*(.36+.80*luma(alb)),g*.68);rough=mix(rough,rough*.72,g);}
 alb=mix(alb,uTint.rgb,uTint.a);
 if(uSplat.a>.0){float s=texture(uNoise,vO.xy*.9+vO.z*.6).r+texture(uNoise,vO.zy*2.3).g*.5;s+=(texture(uNoise,vec2(vO.x*2.6+vO.z*1.9,vO.y*.35)).r-.5)*.75;float q=s+.10+max(G.y,-.3)*.34,e=1.32-uSplat.a*.39;float k=smoothstep(e,e+.035,q);alb=mix(alb,uSplat.rgb*mix(.45,.8,smoothstep(e,e+.13,q)),k);rough=mix(rough,.18,k);metal*=1.-k;skin*=1.-k;cloth*=1.-k;N=normalize(mix(N,G,k*.7));}
 float sh=shadowAt(vP,G,smoothstep(.25,.6,vPr.a)),ng=dot(G,uSun),nl=dot(N,uSun),nv=max(dot(N,V),0.);float sky=vPr.a*vPr.a*.5+vPr.a*.5;vec3 bnc=vPr.rgb*vPr.rgb*2.*uGi,amb;
 // people stand out: in shade they get more light than the ground under them; a crease (pit) sees little of the sky, or its walls shine like chalk
 {
#ifdef HUGE
 // on her long flanks shade and grazing light lie side by side: what the sun only grazes gets that help too, or it is darker than the shadow next to it, with a hard edge
 float k=mix(mix(2.2,1.7,uStorm.z),1.,sh*smoothstep(.02,.5,ng))*(1.-pit
#else
 float k=mix(2.2,1.,sh)*(1.-pit
#endif
 *mix(.40,.25,sh));sky*=k;bnc*=k;}amb=ambient(N)*sky+bnc;
#if defined(HUGE) && TEX == 2
 amb*=1.+.6*clamp(dot(N-N0,vec3(.42,.80,.42)),-.6,.6);/* her scales stay raised in the shade too, or their relief ends in a line where the light does */
#endif

 float sl=sh*smoothstep(-.02,.12,ng);
#if defined(HUGE) && TEX == 2
 sl*=clamp(max(nl,0.)+2.4*ao*ao-.45,0.,1.);/* deep in a fold no sun gets in, however thin the shadow map makes her: a lit splinter beside the eye */
#endif
vec3 c=lit(alb,N,vP,V,max(rough,.05),metal,sl,sky,bnc,ao);
 // skin: light creeps round the edge of a shadow, red goes furthest, and thin parts glow when the sun is behind them
 if(skin>.01){vec3 k=vec3(.42,.20,.12)*skin;vec3 wr=max((vec3(nl)+k)/(1.+k),0.)-max(nl,0.);c+=alb*uSunCol*sh*wr*.8*mix(vec3(1.),vec3(1.35,.8,.6),skin);float tr=pow(max(dot(V,-normalize(uSun+N*.45)),0.),2.5)*1.1+max(-nl,0.)*.32;c+=alb*sqrt(alb+.002)*uSunCol*tr*(max(skin-.82,0.)*3.6+skin*.05)*mix(.18,1.,sh)*vec3(1.15,.8,.62);c+=alb*amb*.12*skin;}
 // cloth: a soft bright fringe of fibres
 if(cloth>.01){float f=pow(1.-nv,2.6);vec3 fc=mix(alb,vec3(luma(alb)),.25)+.035;c+=fc*cloth*f*(uSunCol*sl*(.35*smoothstep(-.3,.8,nl))+amb*.9)*ao;}
 // a wet or varnished skin on top. Eyes keep the smooth form for it, whatever is painted below
 if(wet>.01){vec3 W=normalize(mix(mix(N,N0,rain*.6),G,smoothstep(.75,.95,wet)*.92+.08));float r2=
#if defined(HUGE) && TEX > 0
 sqrt(sq(mix(.24,.07,wet))+min(bump,.10))
#else
 mix(.24,.07,wet)
#endif
 ,w=max(dot(W,V),mix(.02,.55,pit)),F=.04+
#if defined(HUGE) && TEX > 0
 mix(.12,.96,step(.97,wet))/* round something as big as she is the full sheen of the sky at flat angles is a milky band metres wide */
#else
 .96
#endif
 *pow(1.-w,5.);vec3 h=normalize(V+uSun);float nh=max(dot(W,h),0.),a2=sq(r2*r2),D=a2/(3.1416*sq(nh*nh*(a2-1.)+1.));vec3 r=reflect(-V,W);vec3 e=mix(skyBase(normalize(vec3(r.x,abs(r.y)+.03,r.z))),uGnd*1.2,smoothstep(.10,-.12,r.y))*sky+bnc*.6;c=c*(1.-F*wet*.6)+wet*ao*(uSunCol*sl*min(D*.25,9.)*(.04+
#ifdef HUGE
 .10
#else
 .96
#endif
 *pow(1.-max(dot(V,h),0.),5.))*max(dot(W,uSun),0.)+e*F);if(wet>.97){vec3 r1=normalize(cross(vec3(0.,1.,0.),V)),u1=cross(V,r1);float g=dot(W,normalize(V-r1*.20+u1*.34)),g2=dot(W,normalize(V+r1*.26-u1*.30));c+=(smoothstep(.9945,.9965,g)*2.4+smoothstep(.975,.995,g2)*.10)*(.3+.7*sky)*vec3(1.,.97,.92);}}
 {float e=1.-nv;c+=uNight*e*e*e*.8;} // in a town without lamps everybody has a thin blue edge
 c+=
#ifdef HUGE
 .4*
#endif
 edge(alb,normalize(N*.4+G*.6),V,sh,ao)*(1.-.75*pit)*mix(mix(.75,.38,smoothstep(5.,16.,1./gl_FragCoord.w)),1.05,sh)*mix(.45,1.,smoothstep(.0,.35,sky));
#if TEX > 0
 c+=alb*glow*glow*7.*uGlowCol;
#else
 c+=vC.rgb*vC.rgb*glow*glow*7.*uGlowCol;c+=alb*uSunCol*sh*.10*smoothstep(-.35,.15,nl)*(1.-smoothstep(.0,.35,nl))*vec3(1.2,.7,.5);
#endif
 #ifdef HUGE
 // the lighthouse finds a piece of her, and in the dark her eyes shine by themselves
 if(uBeamD.w>0.){vec3 b=beam(vP);if(b.r>.001){float h=max(dot(N,-uBeamD.xyz),0.);c+=alb*b*h*1.5/(1.+1.4*luma(alb))*ao+b*pow(max(dot(normalize(mix(N,N0,.5)),normalize(V-uBeamD.xyz)),0.),170.)*.22*ao*(1.-pit)*smoothstep(.0,.25,h);/* water: small and sharp. Wide and strong it painted whole scales cream */}}
 if(wet>.97)c+=alb*alb*uEyes*vec3(1.,.72,.30);
 #endif
#if defined(DYE) && TEX == 2
 c+=alb*ember*2.;
#endif
 // hit: the edge goes hot, the body warms a little
 if(uFlash>.001){float e=pow(1.-max(dot(N,V),0.),2.6);c+=uFlash*(vec3(6.5,3.,1.)*e+alb*vec3(.8,.4,.16));}
 c=air(c,vP);o=vec4(clamp(c,0.,60.),0.);}`;
