// The looks he wins in rematches (../sim/bouts.js): one a boss, each with a pattern and its colours, for his clothes, Dennis, the wrench, the weapons and the hoverboard. Colour only: the pictures of the models keep their folds, dirt and letters, only what is painted or woven changes.
import * as THREE from 'three';
const C = h => new THREE.Color(h), V3 = THREE.Vector3;
// pat: which pattern (the numbers in DYE). coat, legs, scarf, boots, belt; a, b: the colours of the pattern; cap: Dennis's cream parts; metal: tint of bare metal; low: how much of the pattern is on legs and boots
export const LOOKS = {
  foreman: { name: 'Hazard', pat: 1, coat: '#f2701a', legs: '#2b3440', scarf: '#ffd21f', boots: '#23262b', belt: '#2a2622', a: '#1d1f22', b: '#ffffff', cap: '#23262b' },
  night: { name: 'Midnight', pat: 2, coat: '#1c2660', legs: '#151a3a', scarf: '#f3d27a', boots: '#3a3f7a', belt: '#3b2f55', a: '#ffe28a', b: '#ffffff', cap: '#c9cfe8', metal: '#b9c4ff', low: .6, glow: .4 },
  stacker: { name: 'Cardboard', pat: 3, coat: '#c08a50', legs: '#8a5f38', scarf: '#d8372b', boots: '#e9dfc8', belt: '#6b4a2c', a: '#d63a2a', b: '#5a3a1e', cap: '#e9dfc8' },
  plough: { name: 'Snow Day', pat: 4, coat: '#e9eef2', legs: '#2c5a8c', scarf: '#d42f35', boots: '#c8353a', belt: '#7b5638', a: '#cf2f36', b: '#7fb4dc', cap: '#d42f35' },
  auction: { name: 'Going Gold', pat: 5, coat: '#5a1f7a', legs: '#2a1636', scarf: '#e8c25a', boots: '#241a2e', belt: '#3a1f3f', a: '#e9bd4c', b: '#ffffff', cap: '#e8c25a', metal: '#ffd06a' },
  tow: { name: 'Race Day', pat: 6, coat: '#f4f1e8', legs: '#c8231f', scarf: '#f2c61e', boots: '#1c1d20', belt: '#26262a', a: '#17181b', b: '#c8231f', cap: '#c8231f' },
  sergeant: { name: 'Parade', pat: 7, coat: '#c22026', legs: '#f1ead9', scarf: '#f0c24a', boots: '#15161a', belt: '#f1ead9', a: '#f2c550', b: '#ffffff', cap: '#f1ead9', metal: '#ffd87a' },
  duo: { name: 'Half and Half', pat: 8, coat: '#f08a1c', legs: '#4a4f57', scarf: '#f5ecd6', boots: '#2f7f86', belt: '#6a4326', a: '#1f8f98', b: '#fff4dc', cap: '#2f7f86' },
  stowe: { name: 'Tweed', pat: 9, coat: '#8a9a5a', legs: '#4d3a28', scarf: '#a8332c', boots: '#5b3a22', belt: '#4a2f1c', a: '#33401f', b: '#d9b04a', cap: '#d9b04a', metal: '#e8c070' },
  engine: { name: 'Embers', pat: 10, coat: '#25272b', legs: '#1a1b1e', scarf: '#ff7a1f', boots: '#131416', belt: '#2a2320', a: '#ff6a12', b: '#ffd27a', cap: '#3a3c42', metal: '#6b6e78', low: .75, glow: 2.2 },
};
// the second Dennis: white all over, with one pink line. Not a look to be won, he is another one
const TWO = { pat: 11, coat: '#f7f8f6', scarf: '#f7f8f6', a: '#ff5a9e', b: '#c2241c', cap: '#dfe8ec' }; let two = false; export const WHITE = { value: 0 };
// ---- the numbers in the shader. One set for each thing that can have a look of its own; everything made of it reads the same ones, so a change shows at once
const set = n => ({ c: { value: Array.from({ length: n }, () => new V3()) }, k: { value: new THREE.Vector4() } }), S = { coat: set(7), dennis: set(5), crank: set(5), guns: set(5) }, at = (v, h) => { const c = C(h); v.set(c.r, c.g, c.b); };
function fill(q, id, coat) { const L = q === W2 || two && q === S.dennis ? TWO : LOOKS[id], k = q.k.value; if (!L) { k.set(0, 0, 0, 0); return; } (coat ? [L.coat, L.legs, L.scarf, L.boots, L.belt, L.a, L.b] : [L.coat, L.scarf, L.a, L.b, L.metal || '#ffffff']).forEach((h, i) => at(q.c.value[i], h)); k.set(L.pat, L.glow || 0, coat ? L.low || 0 : L.metal ? 1 : 0, q === S.crank ? 1 : 0); if ((q === S.dennis || q === W2)) at(q.c.value[1], L.cap); }
const W2 = set(5); fill(W2);
export const worn = {};
// wear: { coat, dennis, crank, guns, board: id of a look }, what is missing looks as ever
export function put(wear = {}) { for (const p of ['coat', 'dennis', 'crank', 'guns', 'board']) { worn[p] = LOOKS[wear[p]] ? wear[p] : null; if (S[p]) fill(S[p], worn[p], p === 'coat'); } }
put();
// which Dennis is on his back
export function second(on) { two = !!on; WHITE.value = two ? 1 : 0; fill(S.dennis, worn.dennis); }
// the numbers for a white one who flies beside a red one: they go into the uniforms of his own body
export const white = () => ({ uThing: W2.c, uHow: W2.k });
// a scratch in his paint, and how much one sees of it (0 to 1)
export function scratch(k) { S.dennis.k.value.y = two ? k : 0; }
// for whom the shader is built with it: he himself (1), or a thing he carries (2)
export const dyed = name => name === 'hob' ? 1 : /^(w5?_|crank)/.test(name) ? 2 : 0;
export function dye(name, o) { const k = dyed(name); if (!k || !o.defines?.TEX || o.defines.TEX !== 2) return o; const t = k === 1 ? S.dennis : /^crank/.test(name) ? S.crank : S.guns; Object.assign(o.uniforms, { uThing: t.c, uHow: t.k, ...k === 1 && { uCoat: S.coat.c, uCut: S.coat.k } }); return { ...o, defines: { ...o.defines, DYE: k } }; }
export const DYE = /* glsl */`
uniform vec3 uThing[5]; uniform vec4 uHow; in vec3 vRn;
float s3(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h2(vec2 i,float s){return fract(sin(i.x*12.9898+i.y*78.233+s*37.7)*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i,0.),h2(i+vec2(1.,0.),0.),f.x),mix(h2(i+vec2(0.,1.),0.),h2(i+1.,0.),f.x),f.y);}
// p: metres across and up, x: from his middle, w: how many metres one point of the picture covers. Gives how much there is of the first and the second colour, and how much of it glows
vec3 weave(int k,vec2 p,float x,float w){float u=p.x,v=p.y;
 if(k==1){float e=.04+w*9.;return vec3(s3(.5-e,.5+e,abs(fract((u+v)*9.)-.5)*2.),0.,0.);}
 if(k==2){vec2 q=p*14.,i=floor(q),f=q-i-.5;f-=(vec2(h2(i,1.),h2(i,2.))-.5)*.4;float s=sqrt((.10+.16*h2(i,3.))*2.),m=s3(s,s-.10-w*14.,sqrt(abs(f.x))+sqrt(abs(f.y)))*step(.45,h2(i,0.));return vec3(m,0.,m);}
 if(k==3){float t=min(1.,s3(.030,.026-w,abs(v-.70+u*.25))+s3(.030,.026-w,abs(v-.36-u*.15)));return vec3(t,s3(.25,.75,abs(fract(v*70.)-.5)*2.)*.22*(1.-t)*s3(.008,.003,w),0.);}
 if(k==4){float y=fract(v*7.5),e=w*7.5,z=abs(fract(u*14.)-.5)*2.,a=s3(.07+e,.03,abs(y-.30-z*.22))+s3(.05+e,.02,abs(y-.78))+s3(.5,.35,z+abs(y-.40)*9.);return vec3(min(a,1.),.18*s3(.2,.5,abs(fract(u*90.+mod(floor(v*110.),2.)*.5)-.5))*s3(.006,.002,w),0.);}
 if(k==5){float a=fract(u*8.)-.5,b=fract(v*6.+mod(floor(u*8.),2.)*.5)-.5,d=abs(a)+abs(b)*.9,e=w*8.;return vec3(min(1.,s3(.035+e,.005,abs(d-.34))+s3(.12+e,.08,d)+s3(.025+e,.005,abs(d-.20))),0.,0.);}
 if(k==6){vec2 q=p*13.,f=abs(fract(q)-.5),e=vec2(max(.02,w*13.));vec2 s=mix(vec2(-1.),vec2(1.),step(.5,fract(q*.5)))*smoothstep(vec2(.5),vec2(.5)-e,f);return vec3(.5-.5*s.x*s.y,0.,0.);}
 if(k==7){return vec3(s3(.20+w*17.,.14,abs(fract(v*17.)-.5))*s3(.17,.155,abs(u)),0.,0.);}
 if(k==8){return vec3(s3(-.002-w,.002+w,x),s3(.010+w,.007,abs(abs(x)-.018))*step(.45,fract(v*28.)),0.);}
 if(k==9){vec2 q=step(.5,fract(p*9.));float t=step(.5,fract((u+v)*36.));t=mix(.5,t,s3(.012,.005,w));return vec3((q.x==q.y?1.-q.x:t)*.75,s3(.045+w*3.,.03,abs(fract(u*3.)-.5))*.8,0.);}
 if(k==11){float q=clamp((u+.085)/.115,0.,1.),y=v-.735-.045-q*.075-.006*sin(u*210.),e=.0105*sqrt(max(0.,q*(1.-q)*4.));return vec3(s3(.011+w,.007,abs(v-.735)),uHow.y*(max(s3(e+w,e*.6,abs(y)),s3(e*.6+w,e*.3,abs(y+.022+q*.01))*step(.25,q))),0.);}
 float n=n2(p*16.)*.6+n2(p*37.+5.)*.4,c=s3(.055+w*8.,0.,abs(n-.5));return vec3(c,0.,c);}
// the enamel of the second Dennis, his body and fins without screen and motor: nobody has scratched it yet, so what is chipped, rusty or sooty there counts as whole paint (sizes from bake/dennis.py)
bool fresh(vec3 o){vec3 d=o-vec3(0.,.78,-.292);float r=length(d.xz);return (r<.150&&d.y>-.102&&d.y<.236&&!(d.z<-.080&&abs(d.x)<.096&&abs(d.y-.035)<.070))||(r>.088&&d.y>-.226&&d.y<=.0);}
float lap(vec3 c){return max(c.r,max(c.g,c.b));}
vec2 across(vec3 n,vec3 q){return abs(n.x)>abs(n.z)?q.zy:q.xy;}
// something painted: its coloured paint becomes the first colour with the pattern on it, red (or, on Dennis, all that is not red) the second, bare metal is tinted. Black, white and letters stay
vec3 painted(vec3 alb,float metal,vec2 p,float x,float w,bool den,inout float lamp){vec3 pt=weave(int(uHow.x+.5),p,x,w);float m=lap(alb),sat=(m-min(alb.r,min(alb.g,alb.b)))/max(m,.01),red=s3(2.2,2.6,alb.r/max(alb.g,.003))*step(.6,sat);
 if(metal>=.5&&den&&uHow.x>10.5&&uHow.x<11.5)return mix(vec3(.60,.63,.67),alb,.12); /* the second Dennis is brand new: no bare spots, and all his steel is chrome */
 if(metal>=.5)return uHow.z>.5?alb*.25+uThing[4]*luma(alb)*1.5:alb;
 float k=s3(.45,.6,sat)*s3(.03,.08,m),a=den?1.-red:red;vec3 q=mix(mix(uThing[0],uThing[2],pt.x),uThing[3],pt.y)*clamp(m/(den?.35:.62),.4,1.4),r=uThing[1]*clamp(m/(den?.6:.5),.4,1.4);lamp+=pt.z*k*(1.-a);
 vec3 o=mix(alb,mix(q,r,a),k);if(den)o=mix(o,uThing[1]*clamp(luma(alb)/.6,.4,1.3),(1.-k)*s3(.2,.3,luma(alb)));return o;}
// the wrench is nearly all bare steel, so there was hardly anything to colour: its shaft, the cheeks of the axe and the body of the hammer are painted too. Edges, claws and the hammer's face stay steel
vec3 steel(vec3 alb,float L,inout float metal,inout float rough,vec2 p,float w,inout float lamp){float y=vO.y,z=vO.z,in1=s3(.190,.196,y)*s3(.432,.426,y)*s3(.10,.09,abs(z)),in2=s3(-.075,-.083,z)*s3(.212,.206,length(vec2(y-.54,z))),in3=s3(.085,.092,z)*s3(.200,.194,z)*s3(.42,.43,y),k=max(in1,max(in2,in3))*step(.5,metal)*s3(.62,.45,L);
 vec3 pt=weave(int(uHow.x+.5),p,vO.x,w),q=mix(mix(uThing[0],uThing[2],pt.x),uThing[3],pt.y)*clamp(.45+L*2.6,.55,1.3);lamp+=pt.z*k;metal*=1.-k;rough=mix(rough,.42,k);return mix(alb,q,k);}
#if DYE == 1
uniform vec3 uCoat[7]; uniform vec4 uCut;
// his clothes, told apart by the number of their cloth (bake/hob2.py): jacket .45, trousers .50, scarf .90. Boots, gloves and straps are neither cloth nor skin
vec3 clothes(vec3 alb,float cl,float metal,float w,inout float lamp){vec3 pt=weave(int(uCut.x+.5),across(vRn,vO),vO.x,w);float L=luma(alb),m=lap(alb),sat=(m-min(alb.r,min(alb.g,alb.b)))/max(m,.01),f=1.;vec3 b;float ref;
 if(abs(cl-.451)<.02){if(sat<.35&&L>.25)return alb;b=uCoat[0];ref=.24;}else if(abs(cl-.502)<.02){b=uCoat[1];ref=.055;f=uCut.z;if(int(uCut.x+.5)==7)b=mix(b,uCoat[0],s3(.72,.78,abs(vRn.x)));}else if(abs(cl-.902)<.03){b=uCoat[2];ref=.05;f=0.;}
 else if(cl<.08&&metal<.4){if(vO.y<.30){if(sat<.45)return alb;b=uCoat[3];ref=.16;f=uCut.z;}else{b=uCoat[4];ref=.09;f=0.;}}else return alb;
 lamp+=pt.z*f;return mix(mix(b,uCoat[5],pt.x*f),uCoat[6],pt.y*f)*pow(clamp(L/ref,.35,1.7),.8);}
#endif
`;
// ---- the board is a thing of another kind (gear.js): its colours stand in its corners. White is its paint, two thin stripes run along it, its edges glow in two colours
const EDGE = ['#38dcff', '#ff4f9a']; export const edges = () => { const L = LOOKS[worn.board]; return L ? [L.pat === 2 || L.pat === 10 ? L.a : L.scarf, L.pat === 10 ? L.b : L.metal || L.cap] : EDGE; };
export function deck(gear) {
  const id = worn.board || ''; if (gear.dyed === id || !gear.dyed && !id) return; gear.dyed = id; const L = LOOKS[id], [e0, e1] = edges(), t = new V3(); for (const l of gear.L) { const A = l.G.attributes.tint, P = l.G.attributes.position; l.was ??= A.array.slice(); const W = l.was, o = A.array; o.set(W); if (L) for (let i = 0; i < A.count; i++) { const [r, g, b] = [0, 1, 2].map(k => W[i * 4 + k]), z = P.getZ(i), h = r > 235 && g > 235 ? L.coat : r < 60 && g > 180 ? e0 : r > 235 && g < 90 ? e1 : r > 150 && g < 80 ? L.scarf : r > 200 && b > 170 && b < 215 ? L.a : null; if (!h) continue; at(t, h); t.toArray().forEach((x, k) => { o[i * 4 + k] = Math.round(255 * Math.sqrt(x)); }); } A.needsUpdate = true; }
}
