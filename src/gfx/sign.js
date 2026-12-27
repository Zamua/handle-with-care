// The boards other bosses are introduced with (src/intro.js), each of a stuff that breaks in its own way: 'wood' (planks on two posts), 'card' (corrugated, scored so that it can be folded into a box), 'ice' and 'brass' (on two chains). The cloth one is Flag.
// A board is made of stiff pieces that know their place on it from the start. As long as nothing has happened they hang together (pose moves the whole). Then a piece is either led (somebody holds it: lead) or free (loosen: it flies, falls, bounces and stays lying).
// Brass is one piece that bends (dent), and rings.
import * as THREE from 'three'; import { mat } from './render.js'; import { COMMON } from './shaders.js'; import { clamp } from './pose.js'; import { hex, noise1 as hash } from './flag.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, { sin, cos, abs, PI, max, min, hypot, floor, ceil, exp, random, round } = Math, wave = (i, j) => hash(i, j) * 2 - 1, a = new V3(), b = new V3(), qa = new Q4(), rnd = (p, q) => p + random() * (q - p);
const KIND = { wood: 0, card: 1, ice: 2, brass: 3 }, THICK = { wood: .15, card: .07, ice: .34, brass: .09 }, FALL = 15;
const VS = 'in float k; in vec3 q; out vec2 u; out vec3 n,p,r; out float side; void main(){u=uv;n=normal;p=position;r=q;side=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
// side: 0 the front with the print, 1 the back, 2 where it is cut or broken, 3 the iron of the chains. r: the place on the board in metres
const FS = COMMON + `uniform sampler2D uT; uniform vec3 uKey; uniform vec4 uG[2]; uniform float uK; uniform int uM; in vec2 u; in vec3 n,p,r; in float side; out vec4 o;
float h1(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);} float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
vec3 air(vec3 d){return mix(mix(vec3(.30,.25,.20),vec3(.95,.88,.80),smoothstep(-.25,.05,d.y)),vec3(.32,.52,.90),smoothstep(.05,.8,d.y));}
void main(){vec3 N=normalize(n),V=normalize(uCam-p);bool F=side<.5;vec2 uv=u;vec3 c;float sp=0.,gl=20.;vec3 add=vec3(0.);
 if(uM==2&&F){vec3 X=normalize(dFdx(p)),Y=normalize(dFdy(p));uv+=vec2(dot(V,X)*dFdx(u.x)/max(length(dFdx(p)),1e-5),dot(V,Y)*dFdy(u.y)/max(length(dFdy(p)),1e-5))*-.16;}
 vec3 t=texture(uT,uv).rgb;t*=t;
 if(uM==0){float g=ns(vec2(r.x*1.6,r.y*26.+ns(r.xy*vec2(.5,3.))*5.))*.6+ns(vec2(r.x*7.,r.y*90.))*.4;vec3 raw=mix(vec3(.30,.16,.07),vec3(.66,.42,.21),g);c=F?t:side<1.5?raw*.62:mix(raw,vec3(.86,.62,.36),.55);sp=F?.18:.03;gl=26.;}
 else if(uM==1){vec3 raw=vec3(.50,.33,.18)*(.92+.12*ns(r.xy*30.));c=F?t:side<1.5?raw*(.94+.06*sin(r.x*52.)):raw*(.45+.75*smoothstep(-.2,.5,sin((r.x+r.y)*46.)));}
 else if(uM==2){float f=ns(r.xy*2.2)*.5+ns(r.xy*7.)*.3+ns(r.xy*23.)*.2;vec3 ice=mix(vec3(.10,.34,.52),vec3(.62,.86,.97),f);c=F?mix(t,ice,.05+.30*smoothstep(.66,.92,f)):side<1.5?ice:mix(ice,vec3(.80,.95,1.),.55);sp=F?.35:1.;gl=90.;N=normalize(N+(vec3(ns(r.xy*3.+4.),ns(r.xy*3.+9.),ns(r.xy*3.))-.5)*.35);
  for(int i=0;i<2;i++){vec3 d=uG[i].xyz-p;float z=length(d);add+=vec3(1.,.72,.30)*uG[i].w*exp(-z*z/(5.+1.2*z))*(F?.30:.8);}}
 else{float e=ns(vec2(r.x*1.2,r.y*60.));vec3 m=F?t:side>2.5?vec3(.10,.11,.13):vec3(.62,.36,.10);c=m;float met=F?smoothstep(.10,.24,m.r-m.b):side>2.5?.6:1.;vec3 R=reflect(-V,normalize(N+(e-.5)*.10*vec3(0,1,0)));add=m*air(R)*met*1.25;c=mix(m,m*.22,met);sp=.9;gl=60.;}
 float d=max(dot(N,uKey),0.);vec3 H=normalize(uKey+V);float s=pow(max(dot(N,H),0.),gl)*sp,fr=pow(1.-max(dot(N,V),0.),4.);
 vec3 l=c*(.30+.95*d)+vec3(1.,.93,.80)*s*(uM==3?1.6:.9)+air(reflect(-V,N))*fr*(uM==2?(F?.25:.8):uM==3?.5:.10)+add;if(uM==2)l+=c*max(-dot(N,uKey),0.)*.55;o=vec4(l*uK,0.);}`;
const Z = new V3(0, 0, 1);
export class Sign {
  // hit: where it will be struck, 0 to 1 across and up. The board breaks smallest there
  constructor(R, kind, { hit = [.5, .5], flap = .21, bite = 1.1 } = {}) {
    this.R = R; this.kind = kind; this.hit = hit; this.flap = flap; this.bite = bite; this.T = THICK[kind]; this.cv = document.createElement('canvas'); this.tex = null; this.on = false; this.t = 0; this.L = []; this.off = new V3(); this.turn = new Q4(); this.dents = [];
    this.mat = mat(VS, FS, { side: THREE.DoubleSide, uniforms: { uT: { value: null }, uKey: { value: new V3(0, 1, 0) }, uK: { value: 1 }, uM: { value: KIND[kind] }, uG: { value: [new THREE.Vector4(), new THREE.Vector4()] } } });
  }
  // the board and his name on it, and nothing else
  write(name, col, wide, x = .5, room = .8) {
    const c = this.cv, H = 512, W = c.width = min(2560, round(H * wide)), k = W / (H * wide); c.height = H; const g = c.getContext('2d'); g.save(); g.scale(k, 1); const w = W / k, navy = '#0c1d33', cream = '#fff3d6', K = this.kind, cx = w * x, R = hash; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const words = name.split(' '), card = K === 'card', fit = (L, top) => { g.font = '300px L'; return min(top, ...L.map(l => 300 * w * room / g.measureText(l).width)); }, one = [name], two = words.length > 1 ? [words.slice(0, -1).join(' '), words.at(-1)] : one, rows = !card && fit(two, 205) > fit(one, 300) ? two : one, f = fit(rows, rows === two ? 205 : card ? 215 : 300); g.font = f + 'px L'; const at = rows.map((_, i) => H * .51 + (i - (rows.length - 1) / 2) * f * 1.02);
    // the light in the letters runs over each line anew
    const txt = (dx, dy, lw, st, fi) => rows.forEach((l, i) => { const y = at[i]; if (lw) { g.lineWidth = lw * min(1, f / 200); g.strokeStyle = st; g.strokeText(l, cx + dx, y + dy); } if (fi) { if (Array.isArray(fi)) { const t = g.createLinearGradient(0, y - f * .4, 0, y + f * .4); fi.forEach((q, j) => t.addColorStop(j / 2, q)); g.fillStyle = t; } else g.fillStyle = fi; g.fillText(l, cx + dx, y + dy); } }), grad = (...q) => q;
    if (K === 'wood') {
      for (let j = 0; j < 4; j++) { const t = .86 + .22 * R(j, 1); g.fillStyle = hex(col, t); g.fillRect(0, j * H / 4, w, H / 4); } g.globalAlpha = .10; for (let i = 0; i < 700; i++) { g.fillStyle = i & 1 ? '#fff' : '#000'; g.fillRect(R(i, 1) * w, R(i, 2) * H, 60 + 300 * R(i, 3), 1 + 2 * R(i, 4)); } g.globalAlpha = 1;
      txt(8, 11, 40, '#060f1c'); txt(0, 0, 38, navy); txt(0, 0, 0, 0, grad(cream, '#fff0c4', '#ffc451'));
      // the paint has come off along the grain, and it was nailed on in a hurry
      for (let i = 0; i < 90; i++) { const X = R(i, 5) * w, Y = R(i, 6) * H, l = 14 + 70 * R(i, 7); g.fillStyle = i % 3 ? '#a8763f' : '#7c5228'; g.beginPath(); g.moveTo(X, Y); for (let q = 1; q < 6; q++) g.lineTo(X + l * q / 5, Y - 1 - 4 * R(i, q + 8)); for (let q = 5; q >= 0; q--) g.lineTo(X + l * q / 5, Y + 1 + 4 * R(i, q + 20)); g.fill(); }
      for (let j = 0; j < 4; j++) { g.fillStyle = 'rgba(4,8,16,.75)'; g.fillRect(0, j * H / 4 - 3, w, 6); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, j * H / 4 + 4, w, 3); for (const X of [.17, .83]) for (const d of [-16, 16]) { g.fillStyle = '#20242c'; g.beginPath(); g.arc(w * X + d, (j + .5) * H / 4, 8, 0, 7); g.fill(); g.fillStyle = '#8b93a0'; g.beginPath(); g.arc(w * X + d - 2, (j + .5) * H / 4 - 2, 4, 0, 7); g.fill(); } }
    } else if (K === 'card') {
      g.fillStyle = '#c1946200'.slice(0, 7); g.fillRect(0, 0, w, H); g.globalAlpha = .07; for (let i = 0; i < 1600; i++) { g.fillStyle = i & 1 ? '#fff' : '#5a3a18'; g.fillRect(R(i, 1) * w, R(i, 2) * H, 4 + 30 * R(i, 3), 1.5); } g.globalAlpha = 1; const ink = hex(col, .80);
      // printed cheaply: a frame, two arrows that say which way is up, a shadow that does not quite fit
      const fy = this.flap * H; g.strokeStyle = ink; g.lineWidth = 9; g.strokeRect(22, fy + 18, w - 44, H - 2 * fy - 36); for (let i = 0; i < 4; i++) { g.lineWidth = 5; for (let q = 0; q < 9; q++) { g.beginPath(); g.moveTo(w * (i + .16 + q * .08) / 4, fy * .74); g.lineTo(w * (i + .20 + q * .08) / 4, fy * .40); g.stroke(); } } for (const X of [.045, .955]) { g.fillStyle = ink; for (const d of [-26, 26]) { g.beginPath(); g.moveTo(w * X + d, H * .26); g.lineTo(w * X + d + 22, H * .40); g.lineTo(w * X + d + 8, H * .40); g.lineTo(w * X + d + 8, H * .70); g.lineTo(w * X + d - 8, H * .70); g.lineTo(w * X + d - 8, H * .40); g.lineTo(w * X + d - 22, H * .40); g.fill(); } g.fillRect(w * X - 52, H * .74, 104, 9); }
      txt(9, 9, 0, 0, hex(col, .45)); txt(0, 0, 16, '#f7e6c4'); txt(0, 0, 0, 0, grad(hex(col, 1.05), hex(col, .95), hex(col, .72)));
      g.globalCompositeOperation = 'destination-over'; g.globalCompositeOperation = 'source-over'; g.globalAlpha = .16; for (let i = 0; i < 260; i++) { g.fillStyle = '#c19462'; g.fillRect(R(i, 11) * w, R(i, 12) * H, 20 + 90 * R(i, 13), 1.5); } g.globalAlpha = 1; g.fillStyle = 'rgba(70,42,16,.45)'; for (let i = 1; i < 4; i++) g.fillRect(i * w / 4 - 3, 0, 6, H); for (const y of [this.flap, 1 - this.flap]) g.fillRect(0, y * H - 3, w, 6);
    } else if (K === 'ice') {
      const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#a5dcf0'); q.addColorStop(.5, '#4fa3cc'); q.addColorStop(1, '#256a98'); g.fillStyle = q; g.fillRect(0, 0, w, H);
      txt(8, 12, 60, 'rgba(4,20,40,.6)'); txt(0, 0, 58, '#071a30'); txt(0, 0, 0, 0, grad('#fffaf0', '#ffe9dc', '#ff8a70'));
      // bubbles and frost over it
      for (let i = 0; i < 240; i++) { g.globalAlpha = .10 + .3 * R(i, 1); g.fillStyle = '#fff'; g.beginPath(); g.arc(R(i, 2) * w, R(i, 3) * H, 1 + 4 * R(i, 4) ** 3, 0, 7); g.fill(); } for (let i = 0; i < 46; i++) { g.globalAlpha = .22; g.strokeStyle = '#eafaff'; g.lineWidth = 1 + 2 * R(i, 5); g.beginPath(); let X = R(i, 6) * w, Y = R(i, 7) * H; g.moveTo(X, Y); for (let e = 0; e < 5; e++) { X += 60 * wave(i, e + 8); Y += 50 * wave(i, e + 18); g.lineTo(X, Y); } g.stroke(); } g.globalAlpha = 1;
    } else {
      const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#f0c25a'); q.addColorStop(.5, '#dba23c'); q.addColorStop(1, '#b47a24'); g.fillStyle = q; g.fillRect(0, 0, w, H); g.globalAlpha = .08; for (let i = 0; i < 500; i++) { g.fillStyle = i & 1 ? '#fff' : '#5a3000'; g.fillRect(R(i, 1) * w, R(i, 2) * H, 100 + 500 * R(i, 3), 1.2); } g.globalAlpha = 1;
      g.strokeStyle = '#7a4c12'; g.lineWidth = 7; g.strokeRect(30, 30, w - 60, H - 60); g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; g.strokeRect(36, 36, w - 72, H - 72); for (const X of [58, w - 58]) for (const Y of [58, H - 58]) { g.fillStyle = '#6a4210'; g.beginPath(); g.arc(X, Y, 15, 0, 7); g.fill(); g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(X - 3, Y - 3, 9, 0, 7); g.fill(); }
      // engraved, and filled with enamel
      txt(5, 7, 26, '#ffe9a8'); txt(-3, -4, 26, '#6a4210'); txt(0, 0, 20, '#2a1038'); txt(0, 0, 0, 0, grad(hex(col, 1.2, .1), hex(col, 1), hex(col, .6)));
    }
    g.restore(); this.tex?.dispose(); this.tex = new THREE.CanvasTexture(c); this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter; this.tex.anisotropy = 8; this.mat.uniforms.uT.value = this.tex; this.R.r.initTexture(this.tex);
  }
  // ---- the pieces. Every one a shape (points round it, on the board, in metres), its middle, and how thick it is
  shapes(w, h) {
    const O = [], hx = (this.hit[0] * 2 - 1) * w, hy = (this.hit[1] * 2 - 1) * h, K = this.kind;
    if (K === 'wood') for (let j = 0; j < 4; j++) {
      // a plank breaks along its grain: long teeth. mid: the bit in the middle, which is bitten off (bite: half its width)
      const y0 = -h + j * h / 2 + .012, y1 = y0 + h / 2 - .024, end = s => s * w * (1 - .035 * hash(j, s + 5)), jag = (x, s, d) => Array.from({ length: 8 }, (_, i) => [x + d * (i & 1 ? 1 : -1) * (.12 + .55 * hash(i + s * 9, j + 3)), y0 + (y1 - y0) * i / 7]), B = this.bite, inn = [-1, 1].map(s => jag(hx + s * B * (.85 + .3 * hash(j, s + 2)), s + 1, .30));
      O.push({ P: [...inn[0].slice().reverse(), ...inn[1]], row: j, mid: 1 });
      for (const s of [-1, 1]) { const x = hx + s * (B + (w - B) * (.40 + .25 * hash(j, s + 8))), far = jag(x, s + 4, .4), I = inn[(s + 1) / 2]; if (s < 0) O.push({ P: [[end(-1), y0], ...far, [end(-1), y1]], row: j, half: s }, { P: [...far.slice().reverse(), ...I], row: j, half: s }); else O.push({ P: [...far.slice().reverse(), [end(1), y0], [end(1), y1]], row: j, half: s }, { P: [...I.slice().reverse(), ...far], row: j, half: s }); }
    } else if (K === 'card') { // four sides of a box side by side, each with a flap above and below
      const p = w / 2, y = h * (1 - 2 * this.flap), g = .012; for (let i = 0; i < 4; i++) { const x = -w + i * p; for (const [k, y0, y1] of [[0, -y, y], [1, y + g, h], [-1, -h, -y - g]]) { const c = k ? .10 : g, e = k > 0 ? [[x + g, y0], [x + p - g, y0], [x + p - c, y1], [x + c, y1]] : k ? [[x + c, y0], [x + p - c, y0], [x + p - g, y1], [x + g, y1]] : [[x + g, y0], [x + p - g, y0], [x + p - g, y1], [x + g, y1]]; O.push({ P: e, i, side: k }); } } }
    else if (K === 'ice') {
      const S = [], n = 84; for (let i = 0; i < n; i++) { const e = hash(i, 1) * 2 * PI, r = hash(i, 2) ** 1.5; S.push(i < n * .55 ? [hx + cos(e) * r * h * 2.1, hy + sin(e) * r * h * 1.1] : [w * wave(i, 3), h * wave(i, 4)]); }
      S.forEach(([x, y], i) => { if (abs(x) > w || abs(y) > h) return; let P = [[-w, -h], [w, -h], [w, h], [-w, h]]; S.forEach(([X, Y], j) => { if (i === j || !P.length || abs(X) > w || abs(Y) > h) return; const mx = (x + X) / 2, my = (y + Y) / 2, nx = X - x, ny = Y - y, o = []; for (let e = 0; e < P.length; e++) { const p = P[e], q = P[(e + 1) % P.length], d = (p[0] - mx) * nx + (p[1] - my) * ny, f = (q[0] - mx) * nx + (q[1] - my) * ny; if (d <= 0) o.push(p); if (d * f < 0) { const k = d / (d - f); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } } P = o; }); if (P.length > 2) O.push({ P }); });
    } else O.push({ P: [[-w, -h], [w, -h], [w, h], [-w, h]], grid: [72, 20] });
    return O;
  }
  cut(w, h) {
    this.w = w; this.h = h; const pos = [], nor = [], uv = [], side = [], idx = [], T = this.T / 2, L = this.L = []; let n = 0;
    const put = (x, y, z, nx, ny, nz, k) => { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(x / w * .5 + .5, y / h * .5 + .5); side.push(k); return n++; };
    for (const s of this.shapes(w, h)) {
      const from = n; let A = 0, cx = 0, cy = 0; s.P.forEach(([x, y], i) => { const [X, Y] = s.P[(i + 1) % s.P.length], k = x * Y - X * y; A += k; cx += (x + X) * k; cy += (y + Y) * k; }); cx /= 3 * A; cy /= 3 * A; const P = A < 0 ? s.P.slice().reverse() : s.P;
      if (s.grid) { const [gx, gy] = s.grid; for (const f of [1, -1]) { const at = n; for (let j = 0; j <= gy; j++) for (let i = 0; i <= gx; i++) put((i / gx * 2 - 1) * w, (j / gy * 2 - 1) * h, f * T, 0, 0, f, f > 0 ? 0 : 1); for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const q = at + j * (gx + 1) + i; idx.push(q, q + 1, q + gx + 2, q, q + gx + 2, q + gx + 1); } } const rim = []; for (let i = 0; i < gx; i++) rim.push([i / gx * 2 - 1, -1]); for (let j = 0; j < gy; j++) rim.push([1, j / gy * 2 - 1]); for (let i = gx; i > 0; i--) rim.push([i / gx * 2 - 1, 1]); for (let j = gy; j > 0; j--) rim.push([-1, j / gy * 2 - 1]); rim.forEach(([x, y], i) => { const [X, Y] = rim[(i + 1) % rim.length], nx = (Y - y) * h, ny = (x - X) * w, m = hypot(nx, ny); const q = put(x * w, y * h, T, nx / m, ny / m, 0, 2); put(X * w, Y * h, T, nx / m, ny / m, 0, 2); put(x * w, y * h, -T, nx / m, ny / m, 0, 2); put(X * w, Y * h, -T, nx / m, ny / m, 0, 2); idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }); }
      else { const tri = THREE.ShapeUtils.triangulateShape(P.map(([x, y]) => new THREE.Vector2(x, y)), []); for (const f of [1, -1]) { const at = n; for (const [x, y] of P) { const d = hypot(x - cx, y - cy) || 1, e = this.kind === 'ice' ? .22 : 0; put(x, y, f * T, (x - cx) / d * e, (y - cy) / d * e, f, f > 0 ? 0 : 1); } for (const t of tri) idx.push(at + t[0], at + t[1], at + t[2]); } P.forEach(([x, y], i) => { const [X, Y] = P[(i + 1) % P.length], m = hypot(X - x, Y - y) || 1, nx = (Y - y) / m, ny = (x - X) / m, q = put(x, y, T, nx, ny, 0, 2); put(X, Y, T, nx, ny, 0, 2); put(x, y, -T, nx, ny, 0, 2); put(X, Y, -T, nx, ny, 0, 2); idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }); }
      const xs = P.map(p => abs(p[0] - cx)), ys = P.map(p => abs(p[1] - cy)); L.push({ ...s, c: new V3(cx, cy, 0), from, to: n, e: [max(...xs), max(...ys), T], p: new V3(), q: new Q4(), v: new V3(), w: new V3(), st: 0, k: 1, lie: 0 });
    }
    // a square bar, stiff, without a print
    const bar = (X, W, y0, y1, z, D, o, K = 1) => { const from = n, B = [[X - W, y0], [X + W, y0], [X + W, y1], [X - W, y1]]; for (const f of [D, -D]) { const at = n; for (const [x, y] of B) put(x, y, z + f, 0, 0, Math.sign(f), K); idx.push(at, at + 1, at + 2, at, at + 2, at + 3); } B.forEach(([x, y], i) => { const [X2, Y2] = B[(i + 1) % 4], m = hypot(X2 - x, Y2 - y), nx = (Y2 - y) / m, ny = (x - X2) / m, q = put(x, y, z + D, nx, ny, 0, K); put(X2, Y2, z + D, nx, ny, 0, K); put(x, y, z - D, nx, ny, 0, K); put(X2, Y2, z - D, nx, ny, 0, K); idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }); L.push({ c: new V3(X, (y0 + y1) / 2, z), from, to: n, e: [W, (y1 - y0) / 2, D], p: new V3(), q: new Q4(), v: new V3(), w: new V3(), st: 0, k: 1, lie: 0, ...o }); };
    // two posts behind the planks, two chains for the brass: links that stand crosswise
    if (this.kind === 'wood') for (const s of [-1, 1]) bar(s * .66 * w, .17, -h * 1.9, h * .92, -T - .12, .11, { post: 1, half: s });
    if (this.kind === 'brass') for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const y = h - .12 + i * .34; bar(s * .72 * w, i & 1 ? .11 : .035, y, y + .42, 0, i & 1 ? .035 : .11, { chain: 1 }, 3); }
    this.rest = new Float32Array(pos); this.rn = new Float32Array(nor); this.n = n; this.mesh?.removeFromParent(); this.geo?.dispose(); const G = this.geo = new THREE.BufferGeometry(); this.P = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); this.N = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage); G.setAttribute('position', this.P); G.setAttribute('normal', this.N); G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); G.setAttribute('k', new THREE.BufferAttribute(new Float32Array(side), 1)); G.setAttribute('q', new THREE.BufferAttribute(this.rest, 3)); G.setIndex(idx);
    this.mesh = new THREE.Mesh(G, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.R.scene.add(this.mesh);
  }
  // it is there. o: its middle, x: to the right in the picture, n: towards the eye, floor: how high the ground is
  hang({ o, x, n, tilt = .035, floor: fl = 0 }) { this.o = o.clone(); this.n0 = n.clone(); this.ax = x.clone().multiplyScalar(cos(tilt)); this.ax.y = sin(tilt); this.ay = new V3().crossVectors(n, this.ax).normalize(); this.Q = new Q4().setFromRotationMatrix(new THREE.Matrix4().makeBasis(this.ax, this.ay, this.n0)); this.fl = fl; this.t = 0; this.dents = []; this.on = true; this.mesh.visible = true; this.mat.uniforms.uKey.value.copy(n).multiplyScalar(.62).addScaledVector(this.ay, .72).addScaledVector(this.ax, -.42).normalize(); this.off.set(0, 0, 0); this.turn.identity(); for (const l of this.L) { l.st = 0; l.k = 1; l.lie = 0; l.v.set(0, 0, 0); l.w.set(0, 0, 0); } }
  // the whole board, away from where it hangs: metres (right, up, towards the eye) and turns about its middle, or about pivot (on the board)
  pose(x, y, z, rx = 0, ry = 0, rz = 0, pivot) { this.turn.setFromEuler(new THREE.Euler(rx, ry, rz)); this.off.set(x, y, z); if (pivot) this.off.add(a.set(...pivot, 0)).sub(a.applyQuaternion(this.turn)); }
  world(x, y, z, out) { return out.set(x, y, z).applyQuaternion(this.turn).add(this.off).applyQuaternion(this.Q).add(this.o); }
  place(l) { this.world(l.c.x, l.c.y, l.c.z, l.p); l.q.copy(this.Q).multiply(this.turn); }
  // held: p and q in the world
  lead(l, p, q) { if (l.st === 0) this.place(l); l.st = 2; l.p.copy(p); if (q) l.q.copy(q); }
  // a part of it moves as one stiff thing: G = gather(pieces, pivot in the world), then swing(G, where the pivot is now, how it has turned since)
  gather(pick, p) { const L = this.L.filter(l => l.st !== 1 && pick(l)); for (const l of L) { if (l.st === 0) this.place(l); l.st = 2; l.d0 = l.p.clone().sub(p); l.q0 = l.q.clone(); } return L; }
  swing(L, p, q) { for (const l of L) if (l.st === 2) { l.p.copy(l.d0).applyQuaternion(q).add(p); l.q.copy(q).multiply(l.q0); } }
  // card: the board as a box. m: where its own space is (the board in the middle of it, its second side stays where it was), a: how far the other sides are turned back about their edges, up and dn: the flaps of the four sides
  box(m, a, up, dn) {
    const { w, h } = this, p = w / 2, y = h * (1 - 2 * this.flap), turn = (M, x, y, ax, r) => M.clone().multiply(MA.makeTranslation(x, y, 0)).multiply(ax ? MB.makeRotationX(r) : MB.makeRotationY(r)).multiply(MC.makeTranslation(-x, -y, 0)), S = [turn(m, -p, 0, 0, a[0]), m, turn(m, 0, 0, 0, a[1])]; S.push(turn(S[2], p, 0, 0, a[2]));
    for (const l of this.L) { if (l.st === 1) continue; l.st = 2; const T = l.side ? turn(S[l.i], 0, l.side * y, 1, l.side > 0 ? -up[l.i] : dn[l.i]) : S[l.i]; T.decompose(b, l.q, a_); l.p.copy(l.c).applyMatrix4(T); }
  }
  // comes loose. v: its speed, w: how it turns
  loosen(l, vel, w) { if (l.st === 0) this.place(l); l.st = 1; l.lie = 0; l.v.copy(vel); l.w.copy(w || a.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(4)); }
  // flies apart from a point: k: how fast, in: along which way, far: how far it reaches
  burst(p, k, dir, far = 99, pick = () => true) { for (const l of this.L) { if (l.st === 1 || !pick(l)) continue; if (l.st === 0) this.place(l); const d = a.copy(l.p).sub(p), r = d.length(); if (r > far) continue; const s = k / (1 + r * .22), u = d.divideScalar(r || 1).clone(); this.loosen(l, u.multiplyScalar(s * rnd(.4, .8)).addScaledVector(dir, s * rnd(.5, 1)).add(b.set(0, s * rnd(.05, .4), 0)), new V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(s * .7 / max(.3, hypot(l.e[0], l.e[1])))); } }
  // spheres that push what is loose out of their way: [{ p, r, v }]
  push(S) { for (const l of this.L) if (l.st === 1) for (const s of S) { const d = a.copy(l.p).sub(s.p), r = d.length(), R = s.r + min(l.e[0], l.e[1]) * .5; if (r < R) { d.divideScalar(r || 1); l.p.addScaledVector(d, R - r); const e = l.v.dot(d); if (e < 0) l.v.addScaledVector(d, -1.3 * e); if (s.v) l.v.lerp(s.v, .2); l.lie = 0; } } }
  // brass: a blow from behind at x, y (on the board): k deep, r wide. It stays in it
  dent(x, y, k, r) { this.dents.push({ x, y, k, r, t: 0 }); }
  bend(x, y) { let z = 0; for (const d of this.dents) { const r = hypot(x - d.x, y - d.y), q = min(1, d.t / .035); z += d.k * q * exp(-((r / d.r) ** 2)) * (1 + .35 * exp(-d.t * 7) * sin(d.t * 60)) + d.k * .16 * exp(-d.t * 1.5) * sin(r * 3.4 - d.t * 44) * min(1, max(0, d.t * 26 - r) * .5) * exp(-r * .10); } return z; }
  drift() { }
  gone() { this.on = false; if (this.mesh) this.mesh.visible = false; }
  end() { this.gone(); this.mesh?.removeFromParent(); this.geo?.dispose(); this.mat.dispose(); this.tex?.dispose(); this.tex = null; }
  step(dt) {
    if (!this.on) return; this.mat.uniforms.uK.value = 1 / max(.2, this.R.exposure || 1); this.t += dt; for (const d of this.dents) d.t += dt;
    for (const l of this.L) { if (l.st === 0) this.place(l); if (l.st !== 1) continue; const N = ceil(dt * 120), H = dt / N; for (let i = 0; i < N; i++) this.fly(l, H); }
    this.show();
  }
  fly(l, H) {
    if (l.lie > .6) return; l.v.y -= FALL * H; l.v.multiplyScalar(exp(-H * (this.kind === 'card' ? 1.2 : .12))); l.p.addScaledVector(l.v, H); const m = l.w.length(); if (m > .01) l.q.premultiply(qa.setFromAxisAngle(a.copy(l.w).divideScalar(m), m * H));
    // how deep its lowest corner is
    const s = [a.set(1, 0, 0), b.set(0, 1, 0)].map(x => x.applyQuaternion(l.q).y), nz = a.set(0, 0, 1).applyQuaternion(l.q).y, deep = this.fl + (abs(s[0]) * l.e[0] + abs(s[1]) * l.e[1]) * l.k * .85 + abs(nz) * l.e[2] + .01 - l.p.y; if (deep < 0) { l.lie = max(0, l.lie - H); return; }
    l.p.y += min(deep, .5); const hit = -l.v.y; if (hit > 0) l.v.y = hit > 1.6 ? hit * (this.kind === 'brass' ? .34 : this.kind === 'ice' ? .22 : .28) : 0; if (hit > 3) this.thud?.(l, hit); const f = exp(-H * 9); l.v.x *= f; l.v.z *= f;
    // it tips over on to its flat side
    b.set(0, 0, nz < 0 ? -1 : 1).applyQuaternion(l.q); const tip = a.crossVectors(b, Y); l.w.multiplyScalar(exp(-H * 7)).addScaledVector(tip, H * 60); if (abs(nz) > .97) { l.w.multiplyScalar(exp(-H * 20)); if (l.v.lengthSq() < .5) l.lie += H; } else l.lie = 0;
  }
  show() {
    const { rest, rn } = this, P = this.P.array, N = this.N.array;
    for (const l of this.L) { const bent = l.chain ? 0 : this.dents.length, { x: qx, y: qy, z: qz, w: qw } = l.q, k = l.k; for (let i = l.from * 3; i < l.to * 3; i += 3) {
      let x = (rest[i] - l.c.x) * k, y = (rest[i + 1] - l.c.y) * k, z = (rest[i + 2] - l.c.z) * k, nx = rn[i], ny = rn[i + 1], nz = rn[i + 2]; if (l.cut !== undefined) x = min(x, l.cut);
      if (bent) { const X = rest[i], Y = rest[i + 1], e = this.bend(X, Y); z += e; if (nz) { const gx = (this.bend(X + .08, Y) - e) / .08, gy = (this.bend(X, Y + .08) - e) / .08, m = 1 / hypot(gx, gy, 1); nx = -gx * m * nz; ny = -gy * m * nz; nz *= m; } }
      let tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x); P[i] = x + qw * tx + qy * tz - qz * ty + l.p.x; P[i + 1] = y + qw * ty + qz * tx - qx * tz + l.p.y; P[i + 2] = z + qw * tz + qx * ty - qy * tx + l.p.z;
      tx = 2 * (qy * nz - qz * ny); ty = 2 * (qz * nx - qx * nz); tz = 2 * (qx * ny - qy * nx); N[i] = nx + qw * tx + qy * tz - qz * ty; N[i + 1] = ny + qw * ty + qz * tx - qx * tz; N[i + 2] = nz + qw * tz + qx * ty - qy * tx; } }
    this.P.needsUpdate = this.N.needsUpdate = true;
  }
}
const Y = new V3(0, 1, 0), MA = new THREE.Matrix4(), MB = new THREE.Matrix4(), MC = new THREE.Matrix4(), a_ = new V3();
