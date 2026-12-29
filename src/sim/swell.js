// A sea that stands up: long storm waves with sharp crests, and what something huge does to the water: rings and walls that run out, a hole where it went down, a bow wave and a wake. The same function twice, once for the rules (the board rides on it) and once for the card (gfx/sea.js bends its net with it): dev/swell.mjs says whether they still agree. No drawing in here.
// Only floats and no vectors in the shader's half, so that the test can read it as it stands.
const { sin, cos, exp, sqrt, min, max, abs } = Math, TAU = 6.283185307, HEAD = 1.2, MEAN = .4198;
// metres from crest to crest, height, which way (radians). Long ones carry the height, or a fast board would only hop
const L = [[172, 11.6, .55], [121, 6.9, 1.35], [86, 2.9, -.20], [62, 1.1, 2.05], [45, .48, .95]].map(([l, a, w]) => { const k = TAU / l; return [k * sin(w), k * cos(w), a * 2, sqrt(9.8 * k)]; });
export const MOST = 10;
// k: how high the storm waves are (0 none, 1 the worst), t: their clock, n: how many events, e: eight numbers each: kind, x, z, then
// 1 ring: radius, height, how long its front, its back | 2 wall: how far it has come, height, sin and cos of its way, half its width (at 8) | 3 hole: radius, depth (below 0: a dome), rim, (at 8) how deep the sea all round sinks towards it | 4 body: radius, height, sin and cos of its way, how long its wake (at 8) | 5 arm: height, x, z of the other end, how thick | 6 dome where a blow will land: radius, height, how far its trembling has run, how strong that is
export const SW = { k: 0, t: 0, n: 0, e: new Float32Array(MOST * 8), clear() { this.k = this.n = 0; } };
const F = n => { const s = n.toFixed(6); return s; }, soft = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// near the town it is a harbor and stays one
export function waves(x, z) {
  if (!(SW.k > 0)) return 0; const t = SW.t, k = SW.k * soft(260, 640, sqrt(x * x + z * z)); if (k <= 0) return 0; const g = .74 + .26 * sin(x * .0061 + z * .0047 - t * .06), h = .74 + .26 * sin(z * .0083 - x * .0032 + t * .075); let y = 0;
  for (let i = 0; i < 5; i++) { const l = L[i]; y += l[2] * (exp(HEAD * (sin(x * l[0] + z * l[1] - t * l[3]) - 1)) - MEAN) * (i === 1 ? h : i === 3 ? h : g); } return y * k;
}
export function events(x, z) {
  let y = 0; const E = SW.e; for (let i = 0; i < SW.n; i++) {
    const o = i * 8, k = E[o], a = x - E[o + 1], b = z - E[o + 2], r = E[o + 3], h = E[o + 4], p = E[o + 5], q = E[o + 6], w = E[o + 7];
    if (k < 1.5) { let d = sqrt(a * a + b * b) - r; d /= d > 0 ? p : q; if (abs(d) < 3) { const g = min(1, 14 / p), m = .14 * g + (p > 22 ? .05 : 0) /* a mountain of water has no level top */; y += h * exp(-d * d) * (1 - m + m * sin((x * .11 + z * .07) * g)); } }
    else if (k < 2.5) { let d = a * p + b * q - r; const s = abs(a * q - b * p) / w; d /= d > 0 ? 4 : 34; if (s < 1 && abs(d) < 3) y += h * exp(-d * d) * (1 - soft(.62, 1, s)); }
    else if (k < 3.5) { const u = sqrt(a * a + b * b) / r; if (u < 7) { const v = (u - 1.6) / .5; y += p * exp(-v * v) - (h < 0 ? h * (1 + .34 * sin(a * min(.37, 14 / r) + h) * sin(b * min(.31, 11.8 / r) + 1)) : h) * exp(-u * u * u) - w * exp(-u * u / 6.8); } }
    else if (k < 4.5) { const f = a * p + b * q, s = abs(a * q - b * p), l = sqrt(a * a + b * b) + .01; if (l < r * 1.6 + w * 6) { const u = (l - r * 1.12) / (r * .34), c = (s - r * .92 + f * .40) / (r * .24 + max(-f, 0) * .07), m = s / r; y += h * (exp(-u * u) * soft(-.35, .55, f / l) + (.62 * exp(-c * c) * soft(r * .5, -r * .3, f) - .42 * exp(-m * m) * soft(0, -r, f)) * exp(min(0, f) / w)); } }
    else if (k > 5.5) { const u = sqrt(a * a + b * b) / r; if (u < 1.7) { const m = u * u * u; y += (h + q * sin(u * 8 - p) + q * .5 * sin(a * .43 + p * 1.7) * sin(b * .39 - p)) * exp(-m * m); } }
    else { const c = h - E[o + 1], d = p - E[o + 2], u = min(1, max(0, (a * c + b * d) / (c * c + d * d + .01))), e = a - c * u, g = b - d * u, l = (e * e + g * g) / (q * q); if (l < 9) y += r * exp(-l); }
  } return y;
}
// how high the water stands there
export const swell = (x, z) => waves(x, z) + (SW.n ? events(x, z) : 0);
// what carries a board: a wall of water pushes him up before it reaches him, or its steep front would throw him ten metres high in a tenth of a second
export function lift(x, z) {
  let y = swell(x, z); const E = SW.e; for (let i = 0; i < SW.n; i++) { const o = i * 8; if (E[o] !== 2) continue; const a = x - E[o + 1], b = z - E[o + 2], p = E[o + 5], q = E[o + 6], d = a * p + b * q - E[o + 3], s = abs(a * q - b * p) / E[o + 7]; if (d > 0 && d < 66 && s < 1) y += E[o + 4] * (exp(-d * d / 484) - exp(-d * d / 16)) * (1 - soft(.62, 1, s)); } return y;
}
// ---- and for the card. uSw: k, t, how many events; far: 1 near the camera, 0 where the net is too wide for the short waves
export const SWELL = `uniform vec3 uSw;uniform vec4 uSwE[${MOST * 2}];
float soft(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}
float swWaves(float x,float z,float far){float k=uSw.x*soft(260.,640.,sqrt(x*x+z*z));if(k<=0.)return 0.;float t=uSw.y;float g=.74+.26*sin(x*.0061+z*.0047-t*.06);float h=.74+.26*sin(z*.0083-x*.0032+t*.075);float y=0.;
${L.map((l, i) => `y+=${F(l[2])}*(exp(${F(HEAD)}*(sin(x*${F(l[0])}+z*${F(l[1])}-t*${F(l[3])})-1.))-${F(MEAN)})*${i === 1 || i === 3 ? 'h' : 'g'}${i > 2 ? '*far' : ''};`).join('\n')}
return y*k;}
float swEvents(float x,float z){float y=0.;for(int i=0;i<int(uSw.z);i++){vec4 A=uSwE[i*2];vec4 B=uSwE[i*2+1];float k=A.x;float a=x-A.y;float b=z-A.z;float r=A.w;float h=B.x;float p=B.y;float q=B.z;float w=B.w;
if(k<1.5){float d=sqrt(a*a+b*b)-r;d/=d>0.?p:q;float g=min(1.,14./p);float m=.14*g+(p>22.?.05:0.);y+=h*exp(-min(d*d,40.))*(1.-m+m*sin((x*.11+z*.07)*g));}
else if(k<2.5){float d=a*p+b*q-r;float s=abs(a*q-b*p)/w;d/=d>0.?4.:34.;y+=h*exp(-min(d*d,40.))*(1.-soft(.62,1.,s));}
else if(k<3.5){float u=sqrt(a*a+b*b)/r;float v=(u-1.6)/.5;float l=h;if(h<0.)l=h*(1.+.34*sin(a*min(.37,14./r)+h)*sin(b*min(.31,11.8/r)+1.));y+=p*exp(-min(v*v,40.))-l*exp(-min(u*u*u,40.))-w*exp(-min(u*u/6.8,40.));}
else if(k<4.5){float f=a*p+b*q;float s=abs(a*q-b*p);float l=sqrt(a*a+b*b)+.01;float u=(l-r*1.12)/(r*.34);float c=(s-r*.92+f*.40)/(r*.24+max(-f,0.)*.07);float m=s/r;y+=h*(exp(-min(u*u,40.))*soft(-.35,.55,f/l)+(.62*exp(-min(c*c,40.))*soft(r*.5,-r*.3,f)-.42*exp(-min(m*m,40.))*soft(0.,-r,f))*exp(min(0.,f)/w));}
else if(k>5.5){float u=sqrt(a*a+b*b)/r;float m=u*u*u;y+=(h+q*sin(u*8.-p)+q*.5*sin(a*.43+p*1.7)*sin(b*.39-p))*exp(-min(m*m,40.));}
else{float c=h-A.y;float d=p-A.z;float u=clamp((a*c+b*d)/(c*c+d*d+.01),0.,1.);float e=a-c*u;float g=b-d*u;y+=r*exp(-min((e*e+g*g)/(q*q),40.));}}
return y;}
`;
// what a material needs for it: the same objects for all of them. fill() before a picture
export const swellU = THREE => { const E = Array.from({ length: MOST * 2 }, () => new THREE.Vector4()), u = { uSw: { value: new THREE.Vector3() }, uSwE: { value: E } }; return { u, fill() { u.uSw.value.set(SW.k, SW.t, SW.n); for (let i = 0; i < SW.n * 2; i++) E[i].fromArray(SW.e, i * 4); } }; };
