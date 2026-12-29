// The inside of the van, as Hob sees it from the driver's seat. Metres in the van's own frame: x to the left, y up, z ahead
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const { sin, cos, PI } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SEAT = .36, WHEEL = [SEAT, 1.10, .93];
// what a thing is made of: 0 painted metal, 1 padded vinyl, 2 bare metal, 3 bakelite, 4 cloth of the roof, 5 a picture, 6 rubber, 7 mirror
const VINYL = 1, CHROME = 2, HORN = 3, CLOTH = 4, PICTURE = 5, RUBBER = 6, MIRROR = 7;
const ink = (n, w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
// all pictures on one sheet of 1024: two dials, a sticker, the badge, a photo
const sheet = () => ink('cab', 1024, 1024, g => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024); const dial = (x, y, name, nums, hot) => {
    g.save(); g.translate(x, y); g.fillStyle = '#16181a'; g.fillRect(-256, -256, 512, 512); const q = g.createRadialGradient(0, 0, 40, 0, 0, 250); q.addColorStop(0, '#f6ecd2'); q.addColorStop(.8, '#efe0ba'); q.addColorStop(1, '#c9b283'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 238, 0, 7); g.fill(); g.lineCap = 'butt';
    for (let i = 0; i <= 40; i++) { const a = -225 / 180 * PI + i / 40 * 1.5 * PI, b = i % 5 === 0; g.strokeStyle = i > hot ? '#b53a22' : '#2a2320'; g.lineWidth = b ? 9 : 4; g.beginPath(); g.moveTo(cos(a) * (b ? 182 : 200), sin(a) * (b ? 182 : 200)); g.lineTo(cos(a) * 222, sin(a) * 222); g.stroke(); }
    g.fillStyle = '#2a2320'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '46px L, sans-serif'; nums.forEach((n, i) => { const a = -225 / 180 * PI + i / (nums.length - 1) * 1.5 * PI; g.fillText(n, cos(a) * 140, sin(a) * 140); }); g.font = '34px L, sans-serif'; g.fillText(name, 0, 92); g.restore(); };
  dial(256, 256, 'SPEED', ['0', '20', '40', '60', '80'], 34); dial(768, 256, 'FUEL', ['E', '', '½', '', 'F'], 99);
  // the sticker on the dashboard
  g.fillStyle = '#f0e4c8'; g.fillRect(0, 512, 640, 224); g.strokeStyle = '#a8321f'; g.lineWidth = 14; g.strokeRect(16, 528, 608, 192); g.fillStyle = '#a8321f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '88px L, sans-serif'; g.fillText('HANDLE', 320, 584); g.fillText('WITH CARE', 320, 668);
  g.fillStyle = '#b3301f'; g.fillRect(640, 512, 384, 384); g.fillStyle = '#f1e6cf'; g.font = '250px L, sans-serif'; g.fillText('H', 832, 716);
  // a photo of the sea and a lighthouse, stuck behind the mirror
  g.fillStyle = '#f7f1e2'; g.fillRect(0, 768, 256, 256); g.fillStyle = '#7fb4c6'; g.fillRect(18, 786, 220, 178); g.fillStyle = '#2f7488'; g.fillRect(18, 890, 220, 74); g.fillStyle = '#6d8a4c'; g.beginPath(); g.ellipse(150, 900, 80, 22, 0, 0, 7); g.fill(); g.fillStyle = '#f4ece0'; g.fillRect(140, 820, 26, 76); g.fillStyle = '#b9473a'; g.fillRect(140, 840, 26, 18); g.fillRect(136, 806, 34, 16);
});
// The quarter shades the van where it stands, so the light in here has a sun of its own, a little lower than the one outside: it comes in by the window of the driver's door. In the van's frame
export const INSUN = V(.84, .24, -.49).normalize();
export const WINSUN = `uniform vec3 uVan,uInS;float winSun(vec3 p){vec3 l=vec3(uVan.x-p.x,p.y-uVan.y,uVan.z-p.z),d=uInS;float t=(.915-l.x)/d.x;vec2 q=abs((l+d*t).zy-vec2(.62,1.52))-vec2(.35,.27)+.06;float e=length(max(q,0.))+min(max(q.x,q.y),0.)-.06;return smoothstep(.022,-.022,e)*step(0.,t);}`;
const FRAG = `uniform sampler2D uCab; ${WINSUN} in vec3 vP,vN,vL,vC; in vec2 vU; flat in float vK; out vec4 o;
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;int k=int(vK+.5);vec3 a=vC;float ro=.5,me=0.,sp=1.;
 vec3 w=abs(normalize(vN));vec2 q=w.y>.6?vL.xz:w.x>.6?vL.zy:vL.xy;vec4 n=texture(uNoise,q*1.3),f=texture(uNoise,q*5.7+.3),g=texture(uNoise,q*vec2(23.,17.));
 if(k==0){ro=.32+.25*n.r;vec4 big=texture(uNoise,q*.31+.17);float ch=smoothstep(.77,.83,f.g*.42+n.b*.30+big.r*.42);a=mix(a*(.88+.24*n.g),mix(vec3(.23,.10,.05),vec3(.38,.36,.33),f.r),ch);ro=mix(ro,.6,ch);a=mix(a,vec3(.33,.25,.15),.30*smoothstep(.45,.85,n.a+.25*f.b));}
 else if(k==1){float gr=g.r*.6+f.r*.4;a*=.86+.28*gr;ro=.62;N=normalize(N+.10*(vec3(g.g,g.b,g.r)-.5));float c=smoothstep(.012,.0,abs(f.a-.5))*smoothstep(.55,.7,n.r);a=mix(a,vec3(.55,.45,.30),c*.5);a=mix(a,vec3(.45,.36,.24),.10*smoothstep(.3,1.,n.b)*max(N.y,0.));}
 else if(k==2){me=1.;ro=.16+.35*f.r*n.g;a*=mix(1.,.6,smoothstep(.6,.8,n.b*.6+f.g*.5));}
 else if(k==3){ro=.22+.25*n.g;a*=.85+.3*f.r*n.r+.05;a=mix(a,a*.5,smoothstep(.62,.72,f.b*.6+n.a*.5)*.5);}
 else if(k==4){float t=sin(q.x*900.)*sin(q.y*900.);a*=.86+.10*t+.22*(n.g-.4);a=mix(a,vec3(.40,.30,.18),.45*smoothstep(.55,.85,n.r));ro=.95;}
 else if(k==5){a=texture(uCab,vU).rgb;a*=a;a*=.86+.2*n.g;ro=.4;}
 else if(k==6){a*=.8+.4*n.g;ro=.7;}
 else {me=1.;ro=.05;}
 float ao=mix(.55,1.,smoothstep(.72,1.30,vL.y));vec3 S=vec3(-uInS.x,uInS.y,-uInS.z);float sh=winSun(vP),nl=max(dot(N,S),0.);vec3 amb=mix(uGnd+uHor*.18,mix(uHor,uZen,.45),N.y*.5+.5)*ao;
 vec3 r=reflect(-V,N),e=skyBase(normalize(vec3(r.x,abs(r.y)*.8+.1,r.z)));e=mix(e,amb,ro)*mix(.35,1.,smoothstep(-.3,.4,r.y));if(me>.5)e=mix(e,vec3(dot(e,vec3(.3,.5,.2)))*vec3(1.04,1.,.94),.75);float fr=pow(1.-max(dot(N,V),0.),5.);
 vec3 c=a*(uSunCol*nl*sh*.5+amb*1.5)*(1.-me);c+=e*mix(vec3(.04+.35*fr)*(1.-ro),a,me)*(k==7?.9:.75);float h=max(dot(N,normalize(V+S)),0.);c+=uSunCol*sh*mix(vec3(.10),a*.6,me)*pow(h,mix(220.,14.,sqrt(ro)))*(1.-ro);
 o=vec4(air(c,vP),0.);}`;
const VERT = `in vec3 col; in float kind; out vec3 vP,vN,vL,vC; out vec2 vU; flat out float vK; void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vL=position;vN=mat3(modelMatrix)*normal;vC=col;vU=uv;vK=kind;gl_Position=projectionMatrix*viewMatrix*w;}`;
const lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const cabShape = () => {
  const L = [], M = new THREE.Matrix4(), Q = (rx = 0, ry = 0, rz = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), one = V(1, 1, 1);
  const put = (g, kind, col, p = [0, 0, 0], r = [0, 0, 0], cast = 0, s = [1, 1, 1]) => { if (g.index) g = g.toNonIndexed(); g.applyMatrix4(M.compose(V(...p), Q(...r), V(...s))); const n = g.attributes.position.count, c = lin(col); g.setAttribute('col', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => c[i % 3]), 3)); g.setAttribute('kind', new THREE.BufferAttribute(new Float32Array(n).fill(kind), 1)); for (const k in g.attributes) if (!['position', 'normal', 'uv', 'col', 'kind'].includes(k)) g.deleteAttribute(k); L.push([g, cast]); return g; };
  const round = (w, h, r, x = 0, y = 0, S = THREE.Shape) => { const s = new S(); s.moveTo(x - w + r, y - h); s.lineTo(x + w - r, y - h); s.quadraticCurveTo(x + w, y - h, x + w, y - h + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x - w + r, y + h); s.quadraticCurveTo(x - w, y + h, x - w, y + h - r); s.lineTo(x - w, y - h + r); s.quadraticCurveTo(x - w, y - h, x - w + r, y - h); return s; };
  const slab = (s, d, b = .006) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 10 }), box = (w, h, d, b = .01) => { const g = slab(round(w - b, h - b, Math.min(w, h, .03)), 2 * (d - b), b); g.translate(0, 0, -d + b); return g; };
  const tube = (pts, r, n = 40, k = 10, shut = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), shut), n, r, k, shut);
  const uvs = (g, x, y, w, h) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, x + u.getX(i) * w, 1 - y - (1 - u.getY(i)) * h); return g; };
  const Y = '#f0a51c', DARK = '#2a2624', SILVER = '#c9cbcb', IV = '#ead9b0';
  // ---- the dashboard: a padded top that rolls over the edge, a painted face, a shelf below. A line in z and y, drawn out across the van
  const across = (P, x0, x1, kind, col, cast) => { const s = new THREE.Shape(); P.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }); put(g, kind, col, [x1, 0, 0], [0, -PI / 2, 0], cast); };
  const roll = Array.from({ length: 13 }, (_, i) => { const a = PI / 2 + i / 12 * PI; return [1.085 + cos(a) * .035, 1.200 + sin(a) * .035]; });
  across([[1.46, 1.262], ...roll, [1.12, 1.165], [1.46, 1.165]], -.90, .90, VINYL, '#3a2c24', 1); across([[1.11, 1.17], [1.095, 1.165], [1.13, .90], [1.20, .90], [1.20, 1.17]], -.90, .90, 0, Y); across([[1.10, .905], [1.06, .895], [1.06, .875], [1.25, .875], [1.25, .905]], -.90, .90, 0, IV);
  put(tube([[-.88, 1.158, 1.090], [0, 1.158, 1.088], [.88, 1.158, 1.090]], .006, 30, 8), CHROME, SILVER); for (let i = 0; i < 46; i++) put(box(.0075, .0016, .0016, .001), RUBBER, '#cdb68a', [-.88 + i * .039, 1.2375, 1.098], [0, 0, 0]);   // the seam
  put(box(.92, .30, .02, .01), RUBBER, '#1d1a18', [0, .62, 1.30]); put(box(.92, .02, .80, .01), RUBBER, '#2a2420', [0, .40, .60]);
  // ---- two dials under a hood, right behind the wheel
  { const face = [-.10, PI, 0], at = (dx, dy, dz) => [SEAT + dx, 1.165 + dy, 1.055 + dz]; put(box(.185, .080, .040, .03), VINYL, '#322722', at(0, .020, .050), [.10, 0, 0], 1);
    [[.086, 0], [-.086, .5]].forEach(([x, u], i) => { put(uvs(new THREE.CircleGeometry(.064, 40), u, 0, .5, .5), PICTURE, '#ffffff', at(x, .016, -.004), face); put(new THREE.TorusGeometry(.066, .0075, 12, 48), CHROME, SILVER, at(x, .016, -.006), face); const a = i ? .55 : 2.25; put(box(.0022, .027, .0012, .001), 0, '#b5321c', at(x + sin(a) * .020, .016 + cos(a) * .020, -.010), [-.10, PI, a]); put(new THREE.SphereGeometry(.009, 14, 10), HORN, DARK, at(x, .016, -.010)); }); }
  // knobs, a drawer, the sticker, a mug
  [[.06, 0], [-.01, 1], [-.08, 0]].forEach(([x, k]) => { put(new THREE.CylinderGeometry(.017, .020, .022, 20), HORN, k ? '#b8412a' : IV, [x, 1.075, 1.088], [PI / 2 - .1, 0, 0]); put(new THREE.TorusGeometry(.022, .003, 8, 28), CHROME, SILVER, [x, 1.075, 1.101], [-.13, 0, 0]); });
  put(box(.20, .082, .008, .006), 0, '#e39a17', [-.50, 1.035, 1.106], [-.13, 0, 0]); put(box(.034, .008, .010, .004), CHROME, SILVER, [-.50, 1.088, 1.088], [-.13, 0, 0]); put(uvs(new THREE.PlaneGeometry(.17, .060), 0, .5, .625, .21875), PICTURE, '#ffffff', [-.50, 1.030, 1.092], [-.13, PI, .05]);
  { const p = [-.30, 1.292, 1.20]; put(new THREE.CylinderGeometry(.036, .034, .078, 28, 1, true), 0, '#f1e8d2', p, [0, 0, 0], 1); put(new THREE.CylinderGeometry(.033, .031, .074, 28, 1, true), 0, '#d8ccb0', p); put(new THREE.CircleGeometry(.033, 28), HORN, '#3a2114', [p[0], p[1] + .024, p[2]], [-PI / 2, 0, 0]); put(new THREE.TorusGeometry(.036, .0028, 8, 30), 0, '#2f6f8c', [p[0], p[1] + .039, p[2]], [PI / 2, 0, 0]); put(new THREE.TorusGeometry(.021, .0055, 8, 20, PI), 0, '#f1e8d2', [p[0] - .034, p[1], p[2] - .010], [0, .3, PI / 2]); }
  // ---- the wheel: a thin old rim with grips, three spokes, the badge in the middle
  { const W = WHEEL, tilt = .42, P = new THREE.Matrix4().compose(V(...W), Q(tilt, 0, 0), one), on = (g, kind, col, cast) => { g.applyMatrix4(P); put(g, kind, col, undefined, undefined, cast); }, R = .172; const rim = new THREE.TorusGeometry(R, .0125, 14, 96), a = rim.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), w = Math.atan2(y, x), l = Math.hypot(x, y) || 1, b = 1 + .10 * Math.max(0, sin(w * 40)) ** 2, n = (l - R) * b + R; a.setXYZ(i, x / l * n, y / l * n, z * b); } rim.computeVertexNormals(); on(rim, HORN, '#4a2c1a', 1);
    for (const w of [PI * .5 + PI, .16, PI - .16]) { const p = [cos(w), sin(w)]; for (const d of [-.010, .010]) on(tube([[p[0] * .03 - p[1] * d, p[1] * .03 + p[0] * d, .020], [p[0] * .10 - p[1] * d, p[1] * .10 + p[0] * d, .012], [p[0] * R - p[1] * d, p[1] * R + p[0] * d, 0]], .0038, 14, 8), CHROME, SILVER, 1); }
    { const g = new THREE.CylinderGeometry(.040, .046, .030, 36); g.rotateX(PI / 2); g.translate(0, 0, .014); on(g, HORN, '#3a2418', 1); const c = uvs(new THREE.CircleGeometry(.030, 36), .625, .5, .375, .375); c.rotateY(PI); c.translate(0, 0, -.0035); on(c, PICTURE, '#fff'); on(new THREE.TorusGeometry(.032, .003, 8, 40).translate(0, 0, -.003), CHROME, SILVER); const d = new THREE.CylinderGeometry(.026, .030, .34, 20); d.rotateX(PI / 2); d.translate(0, 0, .19); on(d, 0, '#4a4340'); const l = tube([[-.03, .0, .07], [-.12, .012, .055], [-.20, .02, .050]], .006, 12, 8); on(l, CHROME, SILVER); on(new THREE.SphereGeometry(.014, 16, 12).translate(-.205, .02, .050), HORN, '#b8412a'); } }
  // ---- the front wall with the windscreen, as the van leans it; its rubber, the shelf, the posts
  { const lean = [-24 / 180 * PI, 0, 0], C = [0, 1.505, 1.30], wall = new THREE.Shape(); wall.moveTo(-.95, -.34); wall.lineTo(.95, -.34); wall.lineTo(.95, .50); wall.lineTo(-.95, .50); wall.closePath(); wall.holes.push(round(.715, .235, .07, 0, 0, THREE.Path)); put(slab(wall, .05, .010), 0, Y, C, lean, 1); const e = round(.722, .242, .075).getPoints(12).map(p => [p.x, p.y, -.012]); e.pop(); put(tube(e, .013, 160, 10, true), RUBBER, '#1a1817', C, lean);
    // the wipers outside, lying along the lower edge of the glass
    for (const x of [.62, -.06]) { const y = 1.322, z = 1.425; put(tube([[x, y - .030, z + .012], [x - .05, y + .004, z + .004], [x - .30, y + .012, z]], .006, 16, 8), CHROME, '#8d8f8f'); put(box(.25, .007, .005, .003), RUBBER, '#1a1817', [x - .29, y + .004, z - .004], [0, 0, -.02]); }
    // the mirror on its arm, a photo behind it, two sun visors
    put(tube([[0, 1.80, 1.10], [0, 1.765, 1.065], [0, 1.735, 1.055]], .007, 12, 8), CHROME, SILVER); put(box(.125, .036, .012, .010), RUBBER, '#26221f', [0, 1.705, 1.05], [.10, -.22, 0]); put(new THREE.PlaneGeometry(.232, .056), MIRROR, '#c8d2d4', [.003, 1.7045, 1.0365], [.10, PI - .22, 0]);
    for (const x of [.48, -.48]) { put(box(.26, .060, .013, .012), CLOTH, '#c9b083', [x, 1.782, 1.055], [-.95, 0, 0], 1); put(tube([[x - .25, 1.822, 1.025], [x + .25, 1.822, 1.025]], .005, 8, 8), CHROME, SILVER); } put(uvs(new THREE.PlaneGeometry(.085, .085), 0, .75, .25, .25), PICTURE, '#fff', [-.24, 1.742, 1.115], [-.42, PI, -.12]); }
  // ---- doors with their windows, the roof with its ribs
  for (const s of [1, -1]) { const d = new THREE.Shape(); d.moveTo(-.9, .5); d.lineTo(1.6, .5); d.lineTo(1.6, 2.0); d.lineTo(-.9, 2.0); d.closePath(); d.holes.push(round(.35, .27, .06, .62, 1.52, THREE.Path)); const g = slab(d, .04, .008); put(g, 0, Y, [s * .915 + (s < 0 ? -.04 : 0), 0, 0], [0, -PI / 2, 0], 0, [1, 1, s > 0 ? -1 : -1]); const e = round(.355, .275, .06, .62, 1.52).getPoints(10).map(p => [s * .905, p.y, p.x]); e.pop(); put(tube(e, .012, 100, 8, true), RUBBER, '#1a1817'); put(box(.012, .13, .36, .010), CLOTH, '#b98d55', [s * .895, 1.05, .62]); put(tube([[s * .87, 1.14, .74], [s * .85, 1.12, .80], [s * .85, 1.08, .84]], .006, 10, 8), CHROME, SILVER); }
  { const g = new THREE.PlaneGeometry(1.9, 2.4, 30, 40), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getY(i); a.setXYZ(i, x, 1.92 - .06 * (x / .95) ** 4 - .012 * Math.max(0, cos(z * PI / .3)) ** 8, z + .1); } g.computeVertexNormals(); put(g, CLOTH, '#d8c69e', undefined, undefined, 1); for (let z = -.8; z < 1.1; z += .3) put(tube([[-.9, 1.852, z + .1], [-.5, 1.898, z + .1], [0, 1.902, z + .1], [.5, 1.898, z + .1], [.9, 1.852, z + .1]], .006, 24, 6), CLOTH, '#a88f62'); }
  return { all: mergeGeometries(L.map(l => l[0])), cast: mergeGeometries(L.filter(l => l[1]).map(l => l[0])) };
};
// mat, head: the game's own material and the head of its shaders
export const makeCab = (mat, head) => {
  const S = cabShape(), T = new THREE.CanvasTexture(sheet()); T.anisotropy = 8; T.colorSpace = THREE.NoColorSpace; const m = new THREE.Mesh(S.all, mat(head + VERT, head + FRAG, { side: THREE.DoubleSide, uniforms: { uCab: { value: T }, uVan: { value: V(0, 0, 0) }, uInS: { value: INSUN } } })); m.frustumCulled = false; Promise.all([document.fonts?.load('34px L')]).then(() => { T.image = sheet(); T.needsUpdate = true; }, () => { });
  const c = new THREE.Mesh(S.cast, m.material); c.frustumCulled = false; return { m, c };
};
// in the game: its light comes in by the windows. root: where the van stands
export const cabIn = (R, mat, head, root) => {
  const { m, c } = makeCab(mat, head), D = mat(`void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`, 'precision highp float; out vec4 o; void main(){o=vec4(1.);}', { side: THREE.DoubleSide });
  for (const q of [m, c]) { q.matrixAutoUpdate = false; q.matrix.copy(root); q.matrixWorldNeedsUpdate = true; q.visible = false; R.scene.add(q); } R.addCaster(c, D); c.layers.disable(0); return { m, c, set on(v) { m.visible = c.visible = !!v; }, drop() { for (const q of [m, c]) { R.scene.remove(q); q.geometry.dispose(); } R.dropCaster(c); m.material.uniforms.uCab.value.dispose(); m.material.dispose(); D.dispose(); } };
};
