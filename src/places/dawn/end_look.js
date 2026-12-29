// What the last scenes draw: the mist over the bay, the houses that hang in it and wake up one after another, and the light of the lighthouse. Who stands about: cast.js. Everything is made while the place loads
import * as THREE from 'three'; import { CloudSea } from '../cloud_look.js'; import { HOUSES } from './sky.js'; import { state } from '../dawn_rules.js'; import { env, SUNRISE } from '../dawn_light.js';
const { sin, cos, min, max, abs, hypot, atan2, PI, exp } = Math, V3 = THREE.Vector3, v = (x = 0, y = 0, z = 0) => new V3(x, y, z), sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, wrap = a => atan2(sin(a), cos(a)), mix = (a, b, k) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * k) : a + (b - a) * k;
export const UP = [-24, 88, 12], HOME = [-95, 16, 4], LAMP = v(78, 35.5, 63.5), NEAR = HOUSES.length;
// how light it is (0 to 1), and how thick the mist is where he stands (0 to 1)
export const air = (k, m) => { const o = Object.fromEntries(Object.keys(env).map(n => [n, mix(env[n], SUNRISE[n], min(1, k))])); o.fog = [o.fog[0] + m * .016, .045, 0, o.fog[3] + m * .006]; o.haze = mix(o.haze, [.50, .47, .54], m * .7); o.rays = o.rays * (1 - m * .6); return o; };
// ---- where every house hangs, when its lamps go on (order: 1 is the first), and where it is while they all steer home. No drawing in here
const dice = (() => { let s = 4711; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), CLOSE = [[-2, 9, -16], [17, 4, 13], [-19, 1, 19], [22, 12, -6], [-26, 8, -13], [5, -3, 31], [30, -4, -27]], put = [];
export const FLEET = (() => {
  const L = Array.from({ length: 320 }, (_, i) => {
    const near = i < NEAR, h = near ? HOUSES[i] : null, q = CLOSE[i], s = near ? h.s : 1.15 + dice() * .4; let x, y, z, n = 0;
    do { const w = dice() * PI * 2, r = near ? 40 + dice() * 90 : 130 + dice() ** .8 * 330; x = q ? UP[0] + q[0] : UP[0] + 20 + sin(w) * r; z = q ? UP[2] + q[2] : UP[2] + cos(w) * r; y = q ? UP[1] - 26 + q[1] : near ? 47 + dice() * 18 : 44 + dice() * 20; } while (!q && n++ < 60 && put.some(o => hypot(o[0] - x, o[1] - z) < 17)); // nobody hangs in somebody else's garden
    put.push([x, z]); const d = hypot(x - UP[0], z - UP[2]);
    return { i, near, x, y, z, k: near ? h.k : 'ABC'[i % 3], s, t: near ? h.t : [.8 + dice() * .35, .8 + dice() * .3, .75 + dice() * .35], yaw: q ? atan2(UP[0] - x, UP[2] - z) + (i % 2 ? .35 : -.3) : dice() * 6.28, tip: (dice() - .5) * (q ? .10 : .26), roll: (dice() - .5) * (q ? .12 : .30), o: dice() * 9, at: i < CLOSE.length ? i + 1 : 9 + d / 460 * 20 + dice() * 2.5, late: dice() * .45 };
  });
  // home over the whole town: they keep their order on the way, so that no two of them meet
  const W = 18, by = [...L].sort((a, b) => a.x - b.x); for (let c = 0; c * W < by.length; c++) by.slice(c * W, c * W + W).sort((a, b) => a.z - b.z).forEach((h, r) => { h.tx = HOME[0] + (c - 9) * 19 + (dice() - .5) * 4; h.tz = HOME[2] + (r - 8.5) * 19 + (dice() - .5) * 4; h.ty = 26 + dice() * 26; });
  return L;
})();
// home: 0 they hang still, 1 they have arrived
export function pose(h, T, home, o) {
  const e = sm(0, 1, (home * 1.45 - h.late)), dx = h.tx - h.x, dz = h.tz - h.z, turn = sm(0, .22, home * 1.45 - h.late), still = 1 - e; o.x = h.x + dx * e; o.z = h.z + dz * e; o.y = h.y + (h.ty - h.y) * e * e + sin(T * .23 + h.o) * .9 + sin(PI * e) * 5; o.yaw = h.yaw + wrap(atan2(dx, dz) - h.yaw) * turn + sin(T * .12 + h.o) * .06; o.tip = (h.tip + sin(T * .31 + h.o) * .04) * still + sin(PI * e) * .05; o.roll = (h.roll + sin(T * .27 + h.o * 2) * .05) * still;
  o.y -= 20 * sm(0, .04, e) * (1 - sm(8, 24, hypot(o.x - UP[0], o.z - UP[2]))); return o; // they pass below the two of them
}
// what one sees through his window early in the day: the sky, and the hill with the sun on it, all of it soft
const morning = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 240; const g = c.getContext('2d'), G = g.createLinearGradient(0, 0, 0, 240); G.addColorStop(0, '#a9cdec'); G.addColorStop(.55, '#fbe9cb'); G.addColorStop(1, '#ffd9a0'); g.fillStyle = G; g.fillRect(0, 0, 256, 240); const far = [['#c9cfae', 150, 14, 40], ['#a4b27a', 176, 12, 27], ['#7f9458', 204, 9, 19]]; for (const [col, y, h, w] of far) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 240); for (let x = 0; x <= 256; x += 4) g.lineTo(x, y - h * sin(x / w + y) - 10 * sin(x / 90)); g.lineTo(256, 240); g.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export class Look {
  constructor(X) {
    this.X = X; const R = X.R, g = (n, k) => new X.Gear(R, n, k); this.sea = new CloudSea(R); this.sea.m.visible = false; this.G = { homeA: g('homeA', 60), homeB: g('homeB', 60), homeC: g('homeC', 60), homeAn: g('homeAn', 60), homeBn: g('homeBn', 60), homeCn: g('homeCn', 60), farN: g('farN', 320), farL: g('farL', 320), drape: g('drape', 4) };
    this.pane = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.6), new THREE.MeshBasicMaterial({ map: morning(), side: THREE.DoubleSide })); this.pane.position.set(-79.65, 9.86, 49.44); this.pane.visible = false; R.scene.add(this.pane); this.o = {}; this.lamps = new Set(); this.clear();
  }
  // S.cast, S.things, S.held, S.tray, S.mood, S.pot: the people and what lies about, as in cast.js. S.lit: how far the lamps have come. S.home: how far the houses are. S.top: how high the mist lies, null: none. S.fog: how thick it is round him. S.under: he is still below it, and from there it is only white air, no sheet. S.skip: [middle, metres], houses left out because they hang before the camera. S.pane: the morning behind the window of Hob's living room. S.empty: nobody hangs in the sky any more. S.sun as in dawn_rules
  clear() { const F = this.X.folk, S = this.S = { lit: 0, home: 0, houses: false, top: null, fog: 0, sun: undefined, lamp: 0, turn: 0, smoke: 0, drape: null, skip: null, under: false, pane: false }; F.clear(); for (const n of ['cast', 'things', 'held', 'tray', 'mood', 'pot']) Object.defineProperty(S, n, { get: () => F.S[n], set: x => { F.S[n] = x; } }); this.was = null; this.lamps?.clear(); }
  get P() { return this.X.folk.P; } head(n, o) { return this.X.folk.head(n, o); }
  place(h, T = this.X.T) { return pose(h, T, this.S.home, {}); }
  tick(dt, G) {
    const X = this.X, S = this.S, T = X.T, fx = X.fx, C = X.R.cam.position, D = state(G), E = new THREE.Euler(0, 0, 0, 'YXZ'), q = new THREE.Quaternion(), M = new THREE.Matrix4(), p = v(), s = v();
    for (const n in this.G) this.G[n].begin(); this.pane.visible = !!S.pane; D.houses = S.houses || S.empty || G.done.has('end') ? () => ({ on: false }) : null; D.sun = S.sun;
    // the sky and the air belong to sky.js until a scene wants them otherwise
    const k = S.sun ?? (G.done.has('end') ? 1 : .72), key = S.env ? S.env : k.toFixed(3) + ' ' + S.fog.toFixed(3); if (S.on && key !== this.was) { this.was = key; X.R.env(S.env || air(k, S.fog)); } if (!S.on && this.was) { this.was = null; D.fresh = true; X.R.env(air(k, 0)); }
    const m = this.sea.m, on = m.visible = S.top !== null && !S.under; if (on) { const u = this.sea.u, w = sm(.7, 1.5, k); u.uTurn.value.makeTranslation(0, S.top, 0); u.uTop.value.set(.40 + .62 * w, .36 + .36 * w, .46 + .06 * w); u.uLow.value.set(.13 + .40 * w, .14 + .25 * w, .24 + .20 * w); }
    let n = 0; if (S.houses) for (const h of FLEET) {
      const a = pose(h, T, S.home, this.o), lit = S.lit >= h.at; p.set(a.x, a.y, a.z); if (S.skip && p.distanceTo(S.skip[0]) < S.skip[1]) continue; M.compose(p, q.setFromEuler(E.set(a.tip, a.yaw, a.roll)), s.setScalar(h.s)); this.G[C.distanceTo(p) < 110 && n++ < 90 ? 'home' + h.k + (lit ? '' : 'n') : lit ? 'farL' : 'farN'].add(M, ...h.t);
      if (lit && !this.lamps.has(h.i)) { this.lamps.add(h.i); if (h.near) { const d = C.distanceTo(p); if (d < 90) { X.snd('window', p); fx.star(v(p.x, p.y + 3.4 * h.s, p.z), min(2.4, .5 + d * .03), '#ffd98a', .5); } } } else if (!lit) this.lamps.delete(h.i);
      if (S.drape !== null && h.i === 0) for (const x of [-1.458, 1.458]) for (const e of [-1, 1]) { const open = S.drape; M.compose(p.set(x + e * (.015 + .36 * open) + (e < 0 ? -.49 * (1 - open * .55) : 0), 3.38, 2.60), new THREE.Quaternion(), s.set(1 - open * .55, 1, 1)).premultiply(new THREE.Matrix4().compose(v(a.x, a.y, a.z), q, v(h.s, h.s, h.s))); this.G.drape.add(M); } }
    // the light that goes round, seen as soon as the mist has gone down below it
    if (S.lamp > 0) { fx.p({ x: LAMP.x, y: LAMP.y, z: LAMP.z, now: 1, life: 1, pow: .01, s0: 9, s1: 9, c: [1, .86, .55], k: 5 * S.lamp, kind: 9 }); const w = T * .75; for (const e of [0, PI]) { const d = v(sin(w + e), .02, cos(w + e)), P = [0, .2, .5, 1].map(u => LAMP.clone().addScaledVector(d, 4 + u * 260)); fx.rib.strip(P, u => .8 + u * 13, '#ffe6b0', u => .34 * S.lamp * (1 - u) ** 1.3, C); } }
    // one chimney
    if (S.smoke || G.done.has('end')) if ((this.puff = (this.puff || 0) - dt) < 0 && C.distanceTo(CHIMNEY) < 260) { this.puff = .22; fx.p({ x: CHIMNEY.x, y: CHIMNEY.y, z: CHIMNEY.z, vx: .35, vy: 1.5, vz: -.2, drag: .12, life: 6.5, s0: .28, s1: 1.9, a: .62, c: [.80, .76, .76], k: .9, kind: 2, sway: .5 }, false); }
    for (const n in this.G) this.G[n].end();
  }
  dispose() { this.sea.dispose(); this.X.R.scene.remove(this.pane); this.pane.geometry.dispose(); this.pane.material.map.dispose(); this.pane.material.dispose(); for (const n in this.G) this.G[n].dispose(); }
}
// the pipe of his stove, above the roof
export const CHIMNEY = v(-82.95, 14.6, 49.2);
