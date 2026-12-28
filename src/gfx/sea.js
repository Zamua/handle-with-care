// The sea: long waves that carry boats, small ones out of a picture made here, clear water over what lies in it, the place mirrored in it, foam round everything that stands or swims in it.
import * as THREE from 'three'; import { U, COMMON, SHADOW } from './shaders.js'; import { mat } from './render.js';
const { sin, cos, sqrt, hypot, PI, floor, max, min, round } = Math;
// ---- the long waves. Each: metres from crest to crest, height, which way it runs (x, z). Together never more than 19 cm
const LONG = [[23, .070, .90, .44], [14, .055, .52, -.85], [8.3, .040, -.31, .95], [5.1, .024, .97, -.24]].map(([l, a, x, z]) => { const k = 2 * PI / l; return [x * k, z * k, a, sqrt(9.8 * k) * .8]; });
// how high the sea stands at a spot now, the same as what is drawn. Boats sample it at bow, stern and both sides
export const seaY = (x, z, t = U.uTime.value) => { let y = 0; for (let i = 0; i < LONG.length; i++) { const l = LONG[i]; y += l[2] * sin(x * l[0] + z * l[1] + t * l[3]); } return y; };
// boats in the water, the nearest first, 8 numbers each: x, z, sin(yaw), cos(yaw), half length, half beam at the waterline, speed, 0. HULLS.n says how many there are
export const HULLS = new Float32Array(32 * 8); HULLS.n = 0;
const MOST = 16, F = n => n.toFixed(5), WAVES = LONG.map(([a, b, h, w]) => `q=p.x*${F(a)}+p.y*${F(b)}+uTime*${F(w)};s+=vec3(${F(h * a)},${F(h)},${F(h * b)})*vec3(cos(q),sin(q),cos(q));`).join('');
// ---- a tile of small waves: r, g how it slopes, b how high it is, a lace of foam. It joins up at its edges
let tile; function makeTile(aniso) {
  if (tile) return tile; const N = 256, r = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(77), H = new Float32Array(N * N), f = [new Float32Array(N * N), new Float32Array(N * N)];
  // two sums of plain waves that fit the tile; their crests are pulled sharp
  for (const [o, lo, hi, n] of [[0, 3, 9, 34], [1, 8, 23, 50]]) for (let q = 0; q < n; q++) {
    const k = lo + (hi - lo) * r() ** 1.3, a = .5 + (r() - .5) * 2.5, kx = round(k * cos(a)), kz = round(k * sin(a)), l = hypot(kx, kz); if (!l) continue; const A = l ** -1.15, p = r() * 6.283, X = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const u = kx * i / N * 2 * PI + p; X[i * 2] = sin(u) * A; X[i * 2 + 1] = cos(u) * A; }
    for (let j = 0; j < N; j++) { const u = kz * j / N * 2 * PI, c = cos(u), s = sin(u); for (let i = 0; i < N; i++) f[o][j * N + i] += X[i * 2] * c + X[i * 2 + 1] * s; }
  }
  const norm = F => { let s = 0; for (const x of F) s += x * x; s = 1 / sqrt(s / F.length); for (let i = 0; i < F.length; i++) F[i] *= s; }; f.forEach(norm); const c = x => -sqrt(x * x + .05) / (1 + .55 * Math.abs(x)); for (let i = 0; i < N * N; i++) H[i] = c(f[0][i]) * .8 + f[0][i] * .22 + c(f[1][i]) * .34 + f[1][i] * .06; norm(H);
  // lace: the walls between bubbles of two sizes
  const cells = G => { const P = Array.from({ length: G * G }, () => [r(), r()]), D = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const X = i / N * 2 * PI, Y = j / N * 2 * PI, x = i / N * G + .20 * sin(Y * 5 + 2 * sin(X * 2)) + .11 * sin(X * 11 + Y * 7) + G, y = j / N * G + .20 * sin(X * 6 + 2 * sin(Y * 3)) + .11 * sin(Y * 12 - X * 8) + G, a = floor(x), b = floor(y); let p = 9, q = 9; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const c = P[(b + v + G) % G * G + (a + u + G) % G], d = hypot(a + u + c[0] - x, b + v + c[1] - y); if (d < p) { q = p; p = d; } else if (d < q) q = d; } D[j * N + i] = 1 - min(1, (q - p) * 1.9); } return D; };
  const a = cells(7), b = cells(17), D = new Uint8Array(N * N * 4), by = x => max(0, min(255, x * 127.5 + 127.5));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i, h = (u, v) => H[(j + v + N) % N * N + (i + u + N) % N]; D[q * 4] = by((h(1, 0) - h(-1, 0)) * 1.9); D[q * 4 + 1] = by((h(0, 1) - h(0, -1)) * 1.9); D[q * 4 + 2] = by(H[q] * .38); D[q * 4 + 3] = 255 * min(1, (.62 * a[q] ** 1.5 + .50 * b[q] ** 1.5) * (.78 + .22 * sin(i * .147 + 2 * sin(j * .0736)))); }
  tile = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.minFilter = THREE.LinearMipmapLinearFilter; tile.magFilter = THREE.LinearFilter; tile.generateMipmaps = true; tile.anisotropy = aniso; tile.needsUpdate = true; return tile;
}
const LONGF = `vec3 longs(vec2 p){vec3 s=vec3(0.);float q;${WAVES}return s;}`;
const SEA_V = COMMON + LONGF + `uniform float uY;out vec3 vP;void main(){vec3 p=position;p.xz+=floor(uCam.xz/4.)*4.;p.y=longs(p.xz).y*smoothstep(420.,90.,length(position.xz))+uY;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const SEA_F = COMMON + SHADOW + LONGF + /* glsl */`
uniform sampler2D uDeep,uTile,uPre,uPrev; uniform mat4 uVP,uWas; uniform vec4 uBox,uHull[${MOST * 2}]; uniform vec3 uShal,uDark,uMirror; uniform float uFoam,uCalm,uShore,uScreenOn,uPrevOn; uniform int uHullN,uSteps; in vec3 vP; out vec4 o;
float lin(float z){return uNearFar.x*uNearFar.y/(uNearFar.y-z*(uNearFar.y-uNearFar.x));}
vec3 skyLight(){return mix(uHor,uZen,.4);}
const mat2 R1=mat2(.8,.6,-.6,.8),R2=mat2(.28,-.96,.96,.28);
// slope and height of the small waves: two sizes, each twice and against each other, and a fine one near by
vec2 mild;vec3 small(vec2 p,float d){float t=uTime;vec2 b=R1*p,c=R2*p;vec4 A=texture(uTile,p/31.+t*vec2(.021,.012)),B=texture(uTile,b/23.-t*vec2(.017,-.021)),C=texture(uTile,c/9.7+t*vec2(.031,.043)),D=texture(uTile,p/7.1-t*vec2(.052,.022));
 vec2 s=((A.rg*2.-1.)+(B.rg*2.-1.)*R1)*.34+((C.rg*2.-1.)*R2+(D.rg*2.-1.))*.25;mild=s;if(d<45.){vec2 e=texture(uTile,b/2.6+t*vec2(.09,-.07)).rg*2.-1.;s+=e*R1*.16*smoothstep(45.,8.,d);}
 return vec3(s.x,(A.b+B.b-1.)*.8+(C.b+D.b-1.)*.4,s.y);}
// a small patch of that picture and not one point, or the waves break it up into grains
vec3 soft(vec2 u,float z){vec2 p=vec2(1.7,3.2)/vec2(textureSize(uPrev,0))*clamp(12./z,.6,1.6);vec3 a=vec3(0.);for(int i=0;i<4;i++)a+=min(texture(uPrev,u+p*vec2(i<2?-.5:.5,(i&1)==0?-1.:1.)).rgb,vec3(5.));return a*.22;}
// what stands behind, looked for in the picture before this one
vec3 mirrored(vec3 P,vec3 r,vec3 sky){
 if(uScreenOn<.5||uPrevOn<.5)return sky;vec4 A=uVP*vec4(P,1.),D=uVP*vec4(r,0.);float L=500.;if(A.w+D.w*L<.3)L=(.3-A.w)/D.w;vec4 B=A+D*L;vec2 a=A.xy/A.w,b=B.xy/B.w,e=b-a;float ia=1./A.w,ib=1./B.w,k=1.;
 if(abs(b.x)>1.)k=min(k,(sign(e.x)-a.x)/e.x);if(abs(b.y)>1.)k=min(k,(sign(e.y)-a.y)/e.y);k=clamp(k,0.,1.);float n=float(uSteps),was=A.w,s0=0.;
 for(int i=0;i<uSteps;i++){float s=k*pow((float(i)+.8)/n,1.35),z=1./mix(ia,ib,s),q=lin(texture(uPre,(a+e*s)*.5+.5).r);
  if(z>q&&z-q<abs(z-was)*1.3+.5+z*.02){float lo=s0,hi=s;for(int j=0;j<4;j++){float m=(lo+hi)*.5;if(1./mix(ia,ib,m)>lin(texture(uPre,(a+e*m)*.5+.5).r))hi=m;else lo=m;}
   vec4 w=uWas*vec4(P+r*L*hi*ib/mix(ia,ib,hi),1.);vec2 u=w.xy/w.w;float f=w.w>0.?smoothstep(1.,.86,max(abs(u.x),abs(u.y))):0.;return mix(sky,soft(u*.5+.5,z),f);}
  was=z;s0=s;}
 // nothing near: sky, clouds and hills as they were seen
 if(k<1.||D.w<=0.)return sky;vec4 w=uWas*vec4(uCam+r*3000.,1.);vec2 u=w.xy/w.w;if(w.w<=0.||texture(uPre,b*.5+.5).r<.9999)return sky;return mix(sky,min(texture(uPrev,u*.5+.5).rgb,vec3(8.)),smoothstep(1.,.8,max(abs(u.x),abs(u.y))));}
void main(){
 vec3 V=uCam-vP;float d=length(V);V/=d;vec2 p=vP.xz,q=(p-uBox.xy)/(uBox.zw-uBox.xy);bool in_=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.;vec2 m=in_?texture(uDeep,q).rg:vec2(0.,1.);float dp=max(0.,7.-m.x*8.),sd=uShore>.5?m.y*6.:dp*1.6,open=smoothstep(1.5,5.8,sd);
 float t=uTime,slow=texture(uNoise,p*.035+t*.004).r,gust=smoothstep(.30,.70,texture(uNoise,p*.0083-t*.0012).g);vec3 lw=longs(p),sw=small(p,d)*uCalm*mix(.62,1.25,gust);mild*=uCalm*mix(.62,1.25,gust);float cover=0.,boil=0.;vec2 push=vec2(0.);
 // boats: no water inside a hull, foam round it, two arms and a white trail behind one that moves
 if(d<170.)for(int i=0;i<uHullN;i++){vec4 a=uHull[i*2],b=uHull[i*2+1];vec2 r=p-a.xy;float l=dot(r,a.zw),s=r.x*a.w-r.y*a.z,as=abs(s);if(l>b.x+6.||l<-b.x-34.||as>b.y+13.)continue;float u=l/b.x,w=b.y*(1.-pow(min(abs(u),1.),u>0.?2.2:6.)),e=abs(u)<1.?as-w:length(vec2(abs(l)-b.x,s));if(abs(u)<.9&&as<w*.8)discard;sd=min(sd,max(e,0.)+.04);
  float k=smoothstep(.15,2.2,b.z);if(k>.02){float x=b.x*.85-l;if(x>0.){float arm=x*.30+.15,q=(as-arm)/(.22+x*.045);float c=exp(-q*q)*exp(-x*.085)*k;cover=max(cover,c*.95);push+=normalize(vec2(a.w,-a.z)*sign(s)+a.zw*.6)*q*c*.5;}float y=-b.x*.8-l;if(y>0.){float q=s/(b.y*.65+y*.05);boil=max(boil,exp(-q*q)*exp(-y*.10)*k);}}}
 // he stands in it himself
 {vec2 r=p-uHero.xz;float l=length(r),y=uHero.y-.7;if(y<.1&&y>-1.6&&l<4.){sd=min(sd,max(l-.42,0.)+.05);float c=sin(l*7.-t*9.)*exp(-l*.9);push+=r/max(l,.1)*c*.35;}}
 vec2 s=lw.xz*2.2*uCalm+sw.xz*mix(.75,1.,open)+push;float low=smoothstep(.0,1.2,dp);s*=mix(.45,1.,low);vec3 N=normalize(vec3(-s.x,1.,-s.y));float high=lw.y*3.4*uCalm+sw.y;
 float still=smoothstep(.7,.4,uCalm),sh;
 // on still water the edge of a shadow is soft and sways with the waves, or the bright part looks like a sheet laid on it
 if(still>.5){vec3 w=vP+vec3(sw.x,0.,sw.z)*1.4,u=vec3(0.,1.,0.);sh=.25*(shadowAt(w+vec3(.9,0.,.3),u,1.)+shadowAt(w+vec3(-.3,0.,.9),u,1.)+shadowAt(w+vec3(-.9,0.,-.3),u,1.)+shadowAt(w+vec3(.3,0.,-.9),u,1.));}else sh=shadowAt(vP,vec3(0.,1.,0.),1.);
 float sun=mix(.30+.70*sh,.44+.40*sh,still)*(luma(uSunCol)*.22+.25);
 // how much water lies in front of what stands in it
 float z=1./gl_FragCoord.w,th=99.,zb=0.;if(uScreenOn>.5){zb=texture(uPre,gl_FragCoord.xy*uRes.zw).r;if(zb<.99999){th=lin(zb)-z;if(th<-.05)th=dp;}}else th=dp*1.6;float thick=min(max(th,0.),30.),a=1.-exp(-thick*mix(.85,2.1,still));
 // its colour: turquoise where it is shallow, light in the crests, each wave with a bright and a dark side
 float deep=1.-exp(-dp*.50);vec3 body=mix(uShal,uDark,deep);vec3 glow=mix(uShal,uDark,.35*deep);float face=dot(normalize(vec3(-s.x*1.6,1.,-s.y*1.6)),uSun)/max(uSun.y,.2);
 float lit=smoothstep(-.4,1.5,high);body=mix(body,glow,clamp(lit*.45+.22*gust-.06,0.,1.));body*=sun*mix(1.,clamp(.35+.65*face,.35,1.9),.75);float back=pow(max(dot(-V,normalize(vec3(uSun.x,.12,uSun.z))),0.),3.);body+=glow*uSunCol*.10*back*lit*sh;
 // rays of the sun on the ground under it
 float lace=texture(uTile,p/5.3+s*.05+t*vec2(.018,.011)).a,lac2=texture(uTile,(R1*p)/3.1-t*vec2(.013,-.02)).a;body+=uShal*uSunCol*.16*lace*lac2*exp(-dp*.7)*sh*(1.-low*.4);
 // mirror
 float nv=max(dot(N,V),0.),rough=.10+.14*smoothstep(10.,250.,d)*uCalm;float fr=.02+.98*pow(1.-nv,5.*exp(-2.2*rough))/(1.+16.*pow(rough,1.5));vec2 rs=lw.xz*1.6*uCalm+mild+push;vec3 r=reflect(-V,normalize(vec3(-rs.x*.62,1.,-rs.y*.62)));r.y=max(r.y,.015);r=normalize(r);vec3 up=normalize(vec3(r.x,r.y+rough*.8,r.z)),sky=skyBase(up);if(fr>.03)sky=mirrored(vP,r,sky);sky*=uMirror;fr=min(fr,.82);
 float al=1.-(1.-a)*(1.-fr);vec3 c=mix(body*a,sky,fr);
 // the sun on it: a wide shine and single sparks
 {vec3 h=normalize(V+uSun);float nh=max(dot(N,h),0.),far=smoothstep(20.,260.,d);c+=uSunCol*sh*(pow(nh,mix(900.,220.,far))*mix(1.5,1.6,far)+pow(nh,70.)*.035);}
 // foam: a ring where the water meets something, lines that run in from it, crests out at sea
 float beach=smoothstep(2.4,.4,dp)*(1.-smoothstep(0.,.35,max(0.,sd-5.)));float net=lace*.62+lac2*.5;float e=sd+(slow-.5)*.7+(.40-net)*.62+sin(t*1.1+slow*14.)*.10*(1.+beach*2.);
 float wide=(.40+beach*.55)*mix(.3,1.,uFoam),ring=smoothstep(wide+.10,wide-.16,e);float x=fract(sd/mix(1.1,1.9,beach)+t*mix(.16,.22,beach)+slow*1.6);float line=smoothstep(0.,.10,x)*smoothstep(.55,.10,x)*exp(-sd*mix(1.05,.42,beach))*mix(.75,1.15,beach);cover=max(cover,line);
 float crest=smoothstep(.95,1.75,high)*open*smoothstep(.45,.62,slow+lac2*.1)*step(.6,uCalm);cover=max(cover,crest*.62)*uFoam;ring*=uFoam;float far=smoothstep(35.,150.,d);
 float foam=mix(smoothstep(.98-cover,1.42-cover,net+.18),cover*.55,far)*smoothstep(.10,.38,cover);foam=max(foam,ring*mix(.62+.42*net,.85,far));foam=max(foam,boil*mix(smoothstep(.15,.75,net+boil*.45),.7,far));foam=clamp(foam,0.,1.)*.94;
 vec3 white=(uSunCol*(.05+.17*sh)*(.75+.25*face)+skyLight()*.55);c=mix(c,white,foam);al=1.-(1.-al)*(1.-foam);
 // the haze takes less of it than of the land, so that there is a line where sea and sky meet
 c=mix(c,air(c/max(al,.05),vP)*al,mix(1.,.62,smoothstep(120.,500.,d)));if(!(luma(c)<1e4))c=vec3(0.);o=vec4(min(c,vec3(60.)),al);}`;
const pixels = async b => { const im = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = document.createElement('canvas'), n = c.width = c.height = im.width, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); im.close(); return [n, x.getImageData(0, 0, n, n).data]; };
// depth: <id>_sea.png (bake/shore.py), box: the ground it covers, o: colours, how rough (calm), mirror: a tint for what it mirrors
export async function makeSea(R, depth, box, o = {}) {
  const [n, d] = await pixels(depth), a = new Uint8Array(n * n * 2); let shore = 0; for (let i = 0; i < n * n; i++) { a[i * 2] = d[i * 4]; a[i * 2 + 1] = d[i * 4 + 1]; if (d[i * 4] !== d[i * 4 + 1]) shore = 1; } const t = new THREE.DataTexture(a, n, n, THREE.RGFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  // rings of corners, close together near the camera, out to where sea and sky meet
  const p = [], ix = [], nr = 68, na = 112; for (let i = 0; i <= nr; i++) { const r = 6 * (1.1 ** i - 1); for (let j = 0; j < na; j++) { const f = j / na * 2 * PI; p.push(sin(f) * r, 0, cos(f) * r); } } for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const q = i * na + j, s = i * na + (j + 1) % na; ix.push(q, q + na, s, s, q + na, s + na); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix);
  const V = x => ({ value: new THREE.Vector3(...x) }), H = Array.from({ length: MOST * 2 }, () => new THREE.Vector4()), u = { uY: { value: 0 }, uMirror: V(o.mirror || [1, 1, 1]), uCalm: { value: o.calm || 1 }, uFoam: { value: o.foam ?? 1 }, uShore: { value: shore }, uDeep: { value: t }, uTile: { value: makeTile(R.q.aniso) }, uBox: { value: new THREE.Vector4(...box) }, uShal: V(o.shallow || [.03, .52, .52]), uDark: V(o.deep || [.003, .118, .225]), uHull: { value: H }, uHullN: { value: 0 }, uSteps: { value: 10 } };
  // drawn last of the solid picture and laid over it, so that what stands in the water can be seen through it
  const m = new THREE.Mesh(G, mat(SEA_V, SEA_F, { uniforms: u, extra: { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor } })); m.frustumCulled = false; m.renderOrder = 5; m.userData.still = true;
  m.onBeforeRender = () => { const k = u.uHullN.value = min(HULLS.n, R.qn === 'high' ? MOST : R.qn === 'mid' ? 12 : 8); for (let i = 0; i < k * 2; i++) H[i].fromArray(HULLS, i * 4); u.uSteps.value = { high: 20, mid: 14 }[R.qn] || 8; m.material.uniformsNeedUpdate = true; }; R.scene.add(m); return m;
}
