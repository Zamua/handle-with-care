// What every surface shares: air, sky, sun, shadow, lamps. All colours are linear.
import * as THREE from 'three';
const v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });
export const LAMPS = 8;
export const U = {
  uTime: { value: 0 }, uCam: v3(), uSun: v3(0, 1, 0), uSunCol: v3(), uZen: v3(), uHor: v3(), uHaze: v3(), uHazeSun: v3(), uGnd: v3(),
  uFog: { value: new THREE.Vector4(.003, .05, 0, 1) }, uCloud: { value: .4 }, uStars: { value: 0 }, uNoise: { value: null }, uTexA: { value: null }, uTexB: { value: null }, uLay: { value: new Array(36).fill(0) }, uFine: { value: 1 },
  uShadow: { value: null }, uShadowM: { value: new THREE.Matrix4() }, uShadowP: { value: new THREE.Vector4() }, uShadow2: { value: null }, uShadowM2: { value: new THREE.Matrix4() }, uShadowP2: { value: new THREE.Vector4() },
  // what the renderer knows of the picture so far: shade from the depth, the surroundings as a mirror, the depth of the solid things
  uScreen: { value: null }, uScreenOn: { value: 0 }, uRes: { value: new THREE.Vector4(1, 1, 1, 1) }, uEnv: { value: null }, uEnvOn: { value: 0 }, uDepth: { value: null }, // for the sea: depth of the solid things at half size, the picture before this one and how it was seen
  uPre: { value: null }, uPrev: { value: null }, uPrevOn: { value: 0 }, uVP: { value: new THREE.Matrix4() }, uWas: { value: new THREE.Matrix4() }, uNearFar: { value: new THREE.Vector2(.1, 4000) }, uLampN: { value: LAMPS },
  uLampP: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLampC: { value: Array.from({ length: LAMPS }, () => new THREE.Vector3()) },
  uDusk: { value: Object.assign(new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat), { needsUpdate: true }) }, uDuskBox: { value: new THREE.Vector4(0, 0, 0, 0) }, uNight: v3(0, 0, 0), uFaint: { value: new THREE.Vector4(0, 0, 0, 1) } /* within 22 m of xyz the baked arrows shine only w as strong (the Sergeant's drum); 1: nothing changes */,   // how much of the lamps is on (dusk.js); everywhere else all of it
  uProbe: { value: null }, uProbeLo: v3(), uProbeSz: v3(1, 1, 1), uHero: { value: new THREE.Vector4(0, -99, 0, 0) }, uGive: { value: 0 }, uRide: { value: 0 }, uVast: { value: 0 }, uFoe: { value: new THREE.Vector4(0, 0, 0, 0) }, uSink: { value: 0 }, uLean: { value: new THREE.Matrix4() }, uStay: v3(0, 0, -1), uAirM: { value: new THREE.Matrix4() }, uAirBox: { value: new THREE.Vector4(0, 0, 0, 0) }, uGi: v3(1, 1, 1), uAmb: v3(1, 1, 1),
  // lamps that go on over a whole city: the middle (x, z), how far they are on, how bright the others still are (1: nothing of the kind)
  uWave: { value: new THREE.Vector4(0, 0, 0, 1) },
  // a storm (places/dawn/tilly_sky.js). uStorm: how bad, the flash right now, the rain, the gusts. uWind: metres a second. uDrift: how far the clouds have gone by now. uCeil: how high the clouds hang, how thick. uBolt: where in the sky it flashes, how bright. uBeamP, uBeamD: a lighthouse's light, from where and how wide, which way and how bright
  uStorm: { value: new THREE.Vector4(0, 0, 0, 0) }, uWind: v3(), uDrift: { value: new THREE.Vector2() }, uCeil: { value: new THREE.Vector4(0, 0, 0, 0) }, uFront: { value: 0 }, uBolt: { value: new THREE.Vector4(0, 1, 0, 0) }, uBeamP: { value: new THREE.Vector4(0, 0, 0, .02) }, uBeamD: { value: new THREE.Vector4(0, 0, 1, 0) },
};
export const SOFT = /* glsl */`
#ifndef VERT
float softZ(float fade){float w=1./gl_FragCoord.w,z=texture(uDepth,gl_FragCoord.xy*uRes.zw).r;z=uNearFar.x*uNearFar.y/(uNearFar.y-z*(uNearFar.y-uNearFar.x));float d=z-w;return d<=-.02-w*.002?0.:clamp((d+.02+w*.002)/max(fade,1e-3),0.,1.);}
#endif
`;
export const COMMON = /* glsl */`
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow; precision highp sampler3D;
uniform float uTime, uCloud, uStars, uGive, uRide, uVast; uniform vec3 uAmb, uGi, uCam, uSun, uSunCol, uZen, uHor, uHaze, uHazeSun, uGnd; uniform vec4 uFog, uHero, uWave, uFoe; uniform sampler2D uNoise; uniform sampler2D uDusk; uniform vec4 uDuskBox;
// against a boss (uFoe: his middle, w how far that counts) what stands between the lens and him makes way too, but only close to the lens, so that he himself never does
float foeWay(vec3 p){if(uFoe.w<.01)return 0.;vec3 b=uFoe.xyz-uCam,q=p-uCam;float L=length(b),t=dot(q,b)/L,e=min(L-7.,11.);if(t<.2||t>e)return 0.;float r=mix(.9,2.8,t/L);return uFoe.w*smoothstep(e,e-1.5,t)*smoothstep(r,r*.55,length(q-b*(t/L)));}
// what comes from the night itself in a place whose lamps are out, so that shade is never black
uniform vec3 uNight; uniform vec4 uFaint;
// houses that have moved since their light was baked: what moves in there takes the light of where they stood. uAirBox: the middle (x, z), how far round it, 0: nothing of the kind
uniform mat4 uAirM; uniform vec4 uAirBox;
vec3 airAt(vec3 p){return abs(p.x-uAirBox.x)<uAirBox.z&&abs(p.z-uAirBox.y)<uAirBox.z?(uAirM*vec4(p,1.)).xyz:p;}
float dusk(vec2 p){return textureLod(uDusk,(p-uDuskBox.xy)*uDuskBox.zw,0.).r;}
#define LAMPS ${LAMPS}
uniform vec4 uLampP[LAMPS]; uniform vec3 uLampC[LAMPS]; uniform int uLampN; uniform vec4 uRes; uniform vec2 uNearFar; uniform sampler2D uDepth;
// for see-through things: 0 behind what is solid, 1 when it is fade metres in front
${SOFT}
float sq(float x){return x*x;} float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
uniform vec4 uStorm,uCeil,uBolt,uBeamP,uBeamD; uniform float uFront; uniform vec3 uWind; uniform vec2 uDrift;
vec3 beam(vec3 p){if(uBeamD.w<=0.)return vec3(0.);vec3 q=p-uBeamP.xyz;float t=dot(q,uBeamD.xyz);if(t<1.)return vec3(0.);return vec3(1.,.86,.62)*uBeamD.w*smoothstep(1.,.12,length(q-uBeamD.xyz*t)/(t*uBeamP.w+1.2));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
#define dither() fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))
// in a storm the air has the colour of its clouds, so that what stands far off is swallowed by them
vec3 stormCol(vec3 d){return mix(mix(uZen*.6,uHor*1.05,.36),uHor*1.15,exp(-max(d.y,0.)*9.));}
vec3 hazeCol(vec3 d){float s=max(dot(d,uSun),0.);vec3 h=uHaze+uHazeSun*(pow(s,5.)*.35+pow(s,28.)*.5);return uStorm.x>.01?mix(h,stormCol(d),smoothstep(.02,.45,uStorm.x)):h;}
vec3 skyBase(vec3 d){float y=max(d.y,0.);float s=max(dot(d,uSun),0.);vec3 c=mix(uHor,uZen,1.-exp(-y*3.2));c=mix(c,hazeCol(d),exp(-y*11.));return c+uHazeSun*(pow(s,8.)*.18+pow(s,60.)*.45)*(1.-.6*exp(-y*5.));}
vec3 air(vec3 col,vec3 p){vec3 v=p-uCam;float d=length(v);if(uCeil.y>0.){/* what of the way to it lies in the clouds */float h=uCeil.x+(textureLod(uNoise,p.xz*.0023+uTime*.003,0.).r-.5)*70.,a=p.y-h,b=uCam.y-h,k=max(a,b);if(k>0.)col=mix(col,mix(uHor,uZen,.35)*.9+vec3(.70,.80,1.)*uBolt.w*(pow(max(dot(v/max(d,1e-3),uBolt.xyz),0.),5.)*.8+.04),1.-exp(-d*uCeil.y*(min(a,b)>=0.?1.:k/abs(a-b))*smoothstep(0.,40.,k)));}vec3 n=v/max(d,1e-3);float k=uFog.y*v.y;float f=abs(k)>1e-4?(1.-exp(-k))/k:1.;float low=min(exp(-uFog.y*max(uCam.y-uFog.z,-40.))*f,6.)*d*uFog.w;return mix(col,hazeCol(n),1.-exp(-(uFog.x*max(d-12.,0.)*1.25+low*smoothstep(4.,45.,d)+smoothstep(190.,420.,d)*exp(-max(p.y,0.)*.09)*uFog.w*1600.)));}
`;
export const SHADOW = /* glsl */`
uniform sampler2DShadow uShadow,uShadow2; uniform mat4 uShadowM,uShadowM2; uniform vec4 uShadowP,uShadowP2;
float shTap(sampler2DShadow t,vec3 s,float r){vec2 a=vec2(r,0.),b=vec2(0.,r),c=vec2(r)*.7,d=vec2(c.x,-c.y);float v=texture(t,s)*2.;v+=texture(t,vec3(s.xy+a,s.z))+texture(t,vec3(s.xy-a,s.z))+texture(t,vec3(s.xy+b,s.z))+texture(t,vec3(s.xy-b,s.z));v+=texture(t,vec3(s.xy+c,s.z))+texture(t,vec3(s.xy-c,s.z))+texture(t,vec3(s.xy+d,s.z))+texture(t,vec3(s.xy-d,s.z));return v*.1;}
// a sharp map round the hero, a wide one round that, and beyond it what was baked
float shadowAt(vec3 p,vec3 n,float baked){vec4 q=uShadowM*vec4(p+n*uShadowP.y,1.);float e=max(max(abs(q.x),abs(q.y)),abs(q.z));float near=1.;if(e<1.){near=shTap(uShadow,q.xyz*.5+.5,uShadowP.x*1.9);if(e<.85)return near;}
 vec4 w=uShadowM2*vec4(p+n*uShadowP2.y,1.);float f=max(max(abs(w.x),abs(w.y)),abs(w.z));float far=f<1.?mix(shTap(uShadow2,w.xyz*.5+.5,uShadowP2.x*1.3),baked,smoothstep(.85,1.,f)):baked;return e<1.?mix(near,far,smoothstep(.85,1.,e)):far;}
// how much sun a face gets: what looks away from it needs no look into the maps
float sunOn(vec3 p,vec3 n,float baked){float k=smoothstep(0.,.1,dot(n,uSun)+.03);return k>0.?shadowAt(p,n,baked)*k:0.;}
// one look only, for what is made soft afterwards
float shadowOnce(vec3 p){vec4 q=uShadowM*vec4(p,1.);if(max(max(abs(q.x),abs(q.y)),abs(q.z))<.98)return texture(uShadow,q.xyz*.5+.5);q=uShadowM2*vec4(p,1.);return max(max(abs(q.x),abs(q.y)),abs(q.z))<.98?texture(uShadow2,q.xyz*.5+.5):1.;}
`;
export const LIGHT = /* glsl */`
uniform sampler2D uScreen; uniform float uScreenOn,uEnvOn; uniform samplerCube uEnv;
// x: shade in corners, y: small shadows where things touch
vec2 screenShade(){if(uScreenOn<.5)return vec2(1.);float z=1./gl_FragCoord.w;vec2 s=vec2(textureSize(uScreen,0)),q=gl_FragCoord.xy*uRes.zw*s-.5,f=fract(q);ivec2 i=ivec2(floor(q)),m=ivec2(s)-1;vec2 a=vec2(0.);float w=1e-5;
 for(int k=0;k<4;k++){ivec2 o=ivec2(k&1,k>>1);vec3 t=texelFetch(uScreen,clamp(i+o,ivec2(0),m),0).rgb;float g=(o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y)+.02;g*=exp(-abs(t.b-z)/(.012*z+.01));a+=t.rg*g;w+=g;}return (a+vec2(1e-5))/w;}
vec3 ambient(vec3 n){float t=n.y*.5+.5;float s=dot(n,normalize(vec3(uSun.x,.25,uSun.z)))*.5+.5;return mix(uGnd,mix(uHor,uZen,.62)*1.0+uHaze*.12,t)*uAmb+uHazeSun*.10*s*s;}
vec3 mirror(vec3 r,float rough){vec3 s=mix(skyBase(normalize(vec3(r.x,abs(r.y)*.9+.05,r.z))),ambient(r),rough)*mix(uGnd*1.3,vec3(1.),smoothstep(-.35,.15,r.y));return uEnvOn>.5?mix(textureLod(uEnv,r,sqrt(rough)*6.).rgb,ambient(r),rough*rough*.6):s;}
// a bright edge for people and things that move, so that they stand out: warm towards the sun, sky on the other side
vec3 edge(vec3 alb,vec3 n,vec3 v,float sh,float ao){float w=smoothstep(3.,16.,1./gl_FragCoord.w),f=pow(1.-max(dot(n,v),0.),mix(3.2,1.9,w));float s=smoothstep(-.45,.45,dot(n,uSun));float up=n.y*.35+.65;return (alb*.8+.14)*f*(uSunCol*vec3(1.05,.9,.8)*(.35+.65*sh)*mix(.50,.62,w)*s+ambient(n)*mix(1.5,1.9,w)*up*(1.-s*.6))*mix(ao,1.,.4);}
// sky: how much of the sky gets here, bounce: light that came off other things
vec3 lit(vec3 alb,vec3 n,vec3 p,vec3 v,float rough,float metal,float sh,float sky,vec3 bounce,float ao){
 vec2 sc=screenShade();sh*=sc.y;ao*=sc.x;vec3 dn=dFdx(n),dm=dFdy(n);float vr=min((dot(dn,dn)+dot(dm,dm))*.35,.16);
 float nv=max(dot(n,v),.03),a=sqrt(max(rough*rough*rough*rough,.0006)+vr),a2=a*a,kk=sq(rough+1.)/8.;vec3 F0=mix(vec3(.04),alb,metal),dif=alb*(1.-metal);
 float nl=max(dot(n,uSun),0.);vec3 h=normalize(v+uSun);float nh=max(dot(n,h),0.);float D=a2/(3.14159*sq(nh*nh*(a2-1.)+1.));float G=1./((nl*(1.-kk)+kk)*(nv*(1.-kk)+kk)*4.);vec3 F=F0+(1.-F0)*pow(1.-max(dot(v,h),0.),5.);
#ifdef HUGE
 F=min(F,F0+.10); // against the light all of her long flat sides would go white at once
#endif

 vec3 c=uSunCol*sh*nl*(dif*.70+min(D*G,24.)*F);
 // a corner of a coloured thing is coloured, not black
 vec3 aoc=max(vec3(ao),((ao*(2.0404*alb-.3324)+(-4.7951*alb+.6417))*ao+(2.7552*alb+.6903))*ao);vec3 amb=ambient(n)*sky+bounce;
 vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
#ifdef HUGE
 Fe=min(Fe,F0+.07); // the same for the sky: along her flanks it lay like milk
#endif
float so=clamp(pow(nv+ao,exp2(-16.*rough-1.))-1.+ao,0.,1.);float open=clamp(sky*1.4+luma(bounce)*1.2,.08,1.);
 c+=dif*amb*aoc+mirror(reflect(-v,n),rough)*Fe*so*open*(1.-rough*.35);
 for(int i=0;i<LAMPS;i++){if(i>=uLampN)break;vec4 L=uLampP[i];vec3 l=L.xyz-p;float d2=dot(l,l),R2=L.w*L.w;if(d2<R2){float d=sqrt(d2);l/=d;float k=sq(1.-d2/R2)/(1.+d2*.35);vec3 hh=normalize(l+v);float hn=max(dot(n,hh),0.),a3=max(a2,.004),dd=a3/(3.14159*sq(hn*hn*(a3-1.)+1.));c+=uLampC[i]*k*(dif*(max(dot(n,l),0.)*.85+.15)*mix(ao,1.,.5)+F0*min(dd,12.)*.25*max(dot(n,l),0.));}}
 return c;}
`;
// ---- the world: surface() in surface.js says what a point is made of, the light is here
export const worldF = SURFACE => /* glsl */`${COMMON}${SHADOW}${LIGHT}${SURFACE} out vec4 o;
void main(){
 vec3 V=uCam-vP;float dist=length(V);V/=dist;vec3 Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;
#ifdef FADE
 // uGive: against a boss the lens stands further back and turns more, so more makes way for it
#ifdef INST
 // uRide: on the snowboard he goes past trees so close that they filled the picture. What grows makes way sooner there, and wider
#define FLAT 2.
#define PASS uRide
#else
#define FLAT .75
#define PASS 0.
#endif
 if(uHero.w>-.5){vec3 b=uHero.xyz-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/L,g=vN.y<FLAT?max(uGive,PASS):0.,k=max(smoothstep(mix(1.2,2.,g),mix(.4,.8,g),dist),PASS*smoothstep(8.5,4.5,dist)),r=mix(.75,mix(2.,.95,clamp(t/max(L,.1),0.,1.)),g);if(t<L-.7&&L<mix(11.,14.,g)&&vN.y<FLAT)k=max(k,smoothstep(r,r*mix(.4,.55,g),length(q-b*(t/L))));if(vN.y<FLAT)k=max(k,foeWay(vP));if(k>.01&&k>.02+.98*dither())discard;}
#endif
#ifdef VAST
 // uVast: he has been hidden behind the shaft for a moment (tilly_make.js). Then all of its thickness opens, or the cut through it looks torn
 // on Big Tilly: an anchor as big as a house (1) and the island it sticks in (2, there what one walks on stays: what faces up and lies no higher than he does)
 if(uHero.w>-.5){vec3 b=uHero.xyz-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/max(L,.1),k=VAST>1?smoothstep(4.,1.5,dist):smoothstep(8.,4.,dist),r=mix(3.6,VAST>1?1.7:2.7,clamp(t/max(L,.1),0.,1.));if(t<(VAST>1?L-.9:L+4.)&&L<45.)k=max(k,smoothstep(r,r*.6,length(q-b*(t/max(L,.1))))*(VAST>1?1.:uVast));if(VAST>1)k*=max(smoothstep(.75,.6,vN.y),smoothstep(.2,.9,vP.y-uHero.y));if(k>.01&&k>.02+.98*dither())discard;}
#endif
#ifdef GIVE
 if(uHero.w>-.5){vec3 b=uHero.xyz-uCam,q=vP-uCam;float L=length(b),t=dot(q,b)/L,k=smoothstep(2.4,1.,dist),r=mix(2.,.95,clamp(t/max(L,.1),0.,1.));if(t<L-.7&&L<14.)k=max(k,smoothstep(r,r*.55,length(q-b*(t/L))));k=max(k,foeWay(vP));if(k>.01&&k>.02+.98*dither())discard;}
#endif
 Surf s=surface(V,dist,Ng);vec3 gi=vG.rgb;if(uWave.w<1.){float q=smoothstep(uWave.z,uWave.z-9.,distance(vP.xz,uWave.xy));s.emit*=mix(uWave.w,1.,q);gi*=mix(.72,1.,q);}
 float sh=sunOn(vP,Ng,vT.a),ao=s.ao;
 // where he stands
 {vec2 h=vP.xz-uHero.xz;float dy=uHero.y-.7-vP.y;if(dy>-.35&&Ng.y>.4){float r=length(h);float bl=smoothstep(.55,.05,r)*exp(-max(dy,0.)*.35)*smoothstep(-.35,-.05,dy);ao*=1.-bl*.7;if(uHero.w>.5&&dy>.4)sh*=1.-.75*smoothstep(.42,.30,r);}}
 vec3 c=lit(s.alb,s.n,vP,V,s.rough,s.metal,sh,s.sky,gi*gi*2.*uGi,ao);
 // leaves and cloth let light through
 if(s.thin>0.){float sb=shadowAt(vP,-Ng,vT.a);float th=max(dot(-s.n,uSun),0.);float fw=pow(max(dot(-V,uSun),0.),4.);c+=s.alb*uSunCol*sb*s.thin*(.30*th+.35*fw+.06)*vec3(1.1,1.12,.62)*mix(ao,1.,.4);}
 c+=s.emit;c=air(c,vP);if(!(luma(c)<1e4))c=vec3(0.);
#ifdef STAIN
 o=vec4(min(c,vec3(60.)),s.alpha);
#else
 o=vec4(min(c,vec3(60.)),0.);
#endif
}`;
// ---- people and things: bones, colour in the corners
export const DEPTH_F = `precision highp float; out vec4 o; void main(){o=vec4(1.);}`;
export const DEPTH_SKIN_V = n => `precision highp float;
#if ${n} > 0
uniform vec4 uBones[${n * 3}]; in vec4 bi; in vec4 bw;
#endif
#ifdef INST
in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iX;
#endif
void main(){vec4 p=vec4(position,1.);
#ifdef SLIM
 if(projectionMatrix[3][3]>.5)p.xyz-=normalize(normal)*float(SLIM); // in the sun's map only (seen without perspective)
#endif
#if ${n} > 0
 vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);for(int k=0;k<4;k++){int j=int(bi[k]+.5)*3;float w=bw[k];a+=uBones[j]*w;b+=uBones[j+1]*w;c+=uBones[j+2]*w;}p=vec4(dot(a,p),dot(b,p),dot(c,p),1.);
#endif
#ifdef INST
 p=vec4(dot(iA,p),dot(iB,p),dot(iC,p),1.);gl_Position=projectionMatrix*viewMatrix*p;if(iX.a<.5)gl_Position=vec4(2.,2.,2.,1.);
#else
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;
#endif
}`;
