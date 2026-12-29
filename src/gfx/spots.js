// What is seen and heard of the places where the parts for his guns are hidden (rules: sim/spots.js): the tower and the hollow trunk (bake/spots.py), and the shutter, the hatch, the stump and the clam in fixed and moving pieces (bake/parts.py). Each hums and glows until it is empty. One for the whole game: it sets itself up anew when the game or the place is another one
import * as THREE from 'three'; import { Strips } from './strips.js'; import { MagBoots } from './magboots.js'; import { spotAt, owns, HUM, LOG } from '../sim/spots.js'; import { PARTS } from '../sim/parts.js'; import { slotOf } from '../ui.js';
const { sin, cos, min, max, PI, random, hypot, exp } = Math, V3 = THREE.Vector3, UP = new V3(0, 1, 0), X = new V3(1, 0, 0), Z = new V3(0, 0, 1), GOLD = '#ffa030', LIVE = 45;
// a model with its middle at 0, so that it can turn and fly: the parts are made where they sit on the gun
const mid = new Map(), centred = M => { if (mid.has(M)) return mid.get(M); M.G.boundingSphere || M.G.computeBoundingSphere(); const c = M.G.boundingSphere.center, P = M.G.attributes.position, A = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { A[i * 3] = P.getX(i) - c.x; A[i * 3 + 1] = P.getY(i) - c.y; A[i * 3 + 2] = P.getZ(i) - c.z; } const g = new THREE.BufferGeometry(); for (const k in M.G.attributes) g.setAttribute(k, M.G.attributes[k]); g.setAttribute('position', new THREE.BufferAttribute(A, 3)); g.setIndex(M.G.index); g.boundingSphere = new THREE.Sphere(new V3(), M.G.boundingSphere.radius); mid.set(M, g); return g; };
export const found = (K, gun) => { const n = gun === 'tacker' ? 'o_wool' : PARTS[gun].model, p = new K.Prop(K.R, n); p.mesh.geometry = centred(p.M); p.r = p.mesh.geometry.boundingSphere.radius; return p; };
// the strip of the tower as strips.js wants it: a way with round corners, w across (`rounded` in bake/works.py)
function way(s) {
  const Q = [[0, .05, 8.6], [0, .05, 3.92], [0, 24.12, 3.92], [0, 24.12, 1]].map(p => new V3(...p)), R = [1.7, .8], P = [Q[0]], N = [UP.clone()]; let n = UP.clone();
  for (let c = 1; c < 3; c++) { const a = Q[c].clone().sub(Q[c - 1]).normalize(), b = Q[c + 1].clone().sub(Q[c]).normalize(), r = R[c - 1], q = Math.acos(a.dot(b)), x = a.clone().cross(b).normalize(), l = r * Math.tan(q / 2), m = max(2, Math.round(q * 180 / PI / 8)), o = x.clone().cross(a), from = Q[c].clone().addScaledVector(a, -l), n0 = n; for (let i = 0; i <= m; i++) { const t = q * i / m; P.push(from.clone().addScaledVector(a, r * sin(t)).addScaledVector(o, r * (1 - cos(t)))); N.push(n = n0.clone().applyAxisAngle(x, t)); } }
  P.push(Q[3]); N.push(n); const L = P.map((p, i) => [p, N[i]]).filter(([p], i) => !i || p.distanceTo(P[i - 1]) > .02); return { w: 2.2, gaps: [[], []], P: L.map(([p]) => spotAt(s, p.x, p.y, p.z).toArray()), N: L.map(([, q]) => q.clone().applyAxisAngle(UP, s.yaw).toArray()) };
}
export class Spots {
  constructor(K) { this.K = K; this.L = []; this.T = 0; this.G = null; this.boots = null; }
  clear() { for (const o of this.L) { for (const p of o.all) p.dispose(); o.gear?.dispose(); o.strips?.dispose(); } this.L = []; this.boots?.dispose(); this.boots = null; }
  build(G) {
    this.clear(); this.G = G; const K = this.K, H = G.hero, M = new THREE.Matrix4();
    this.L = G.spots.map(s => {
      const o = { s, all: [], beat: 0, ph: random(), away: 0 }, k = s.s || 1, prop = (n, x = 0, y = 0, z = 0) => { const p = new K.Prop(K.R, n); p.mesh.scale.setScalar(k); p.at = [x * k, y * k, z * k]; o.all.push(p); return p; };
      if (s.id === 'tower' || s.id === 'tunnel') { o.gear = new K.Gear(K.R, s.id === 'tower' ? 'sp_tower' : 'sp_log', 1); o.M = M.clone().makeRotationY(s.yaw).setPosition(s.o); if (s.id === 'tower') { o.strips = new Strips(K.R, [way(s)]); o.strips.on = owns(G, 'boots'); } }
      if (s.id === 'shutter') { o.fix = [prop('s_sh_case')]; o.slats = prop('s_sh_slats', 0, .81, -.012); o.seam = prop('s_sh_seam'); }
      if (s.id === 'hatch') { o.fix = [prop('s_ha_curb')]; o.doors = [prop('s_ha_door', -.42, .166, 0), prop('s_ha_door', .42, .166, 0)]; o.nut = prop('s_ha_nut'); o.seam = prop('s_ha_seam', 0, .012, 0); }
      if (s.id === 'cork') { o.fix = [prop('s_co_stump')]; o.cork = prop('s_co_cork'); o.seam = prop('s_co_seam'); }
      if (s.id === 'clam') { o.fix = [prop('s_cl_bed')]; o.lid = prop('s_cl_lid', 0, .27, -.38); o.seam = prop('s_cl_seam'); }
      if (!s.got) { o.part = found(K, s.gun); o.all.push(o.part); } return o;
    });
  }
  // a piece at its place in the frame of its spot, moved by x y z (in sizes of the spot) and turned
  set(o, p, q, x = 0, y = 0, z = 0) { const k = o.s.s || 1, m = p.mesh; spotAt(o.s, p.at[0] + x * k, p.at[1] + y * k, p.at[2] + z * k, m.position); m.quaternion.setFromAxisAngle(UP, o.s.yaw); if (q) m.quaternion.multiply(q); }
  step(dt, G) {
    if (G !== this.G || G.spots !== this.spots) { this.build(G); this.spots = G.spots; } const K = this.K, { fx, audio } = K, H = G.hero, C = K.R.cam.position, h = G.hum, T = this.T += dt, q = this.q ??= new THREE.Quaternion(), q2 = this.q2 ??= new THREE.Quaternion(), v = this.v ??= new V3(), play = K.mode === 'play';
    const near = h && play && !H.dead ? max(0, min(1, 1 - (h.d - 2) / (HUM.near - 2))) : 0; audio.hum?.(near, G.fight ? .35 : 1);
    for (const o of this.L) {
      const { s } = o, k = s.s || 1, d = C.distanceTo(s.o), sh = s.shake ? sin(T * 63) * .012 * s.shake : 0, e = s.st === 'shut' ? 0 : s.st === 'open' ? 1 : s.k, out = e * e * (3 - 2 * e), mine = h?.s === s ? near : 0;
      o.ph += dt * (.8 + mine * 2.9); const b = o.beat = (.5 + .5 * cos(o.ph * 2 * PI)) ** 2, hums = !s.got && !s.taken;
      if (o.gear) { o.gear.begin(); o.gear.add(o.M, 1, 1, 1, 2); o.gear.end(); } o.strips?.step(dt, T);
      for (const p of o.fix || []) this.set(o, p, null, sh * .4);
      if (o.slats) { this.set(o, o.slats, null, sh); o.slats.mesh.scale.y = k * (1 - .91 * out); }
      if (o.doors) o.doors.forEach((p, i) => { q.setFromAxisAngle(UP, i * PI).multiply(q2.setFromAxisAngle(Z, 1.95 * out + max(0, sin(out * PI * 3)) * .05 * (1 - out) + .010 * mine * b * (1 - e))); this.set(o, p, q); });
      if (o.nut) { const a = s.st === 'shut' ? s.k : 1, f = s.st === 'shut' ? 0 : s.st === 'open' ? 1 : min(1, s.t / .75); q.setFromAxisAngle(UP, a * 7.5 + sh * 3); if (f && f < 1) q.multiply(q2.setFromAxisAngle(Z, f * PI * 2)); this.set(o, o.nut, q, -.80 * f, .176 * (1 - f) + a * .03 * (1 - f) + sin(f * PI) * .75, .22 * f); }
      if (o.cork) { const a = s.st === 'shut' ? s.k : 1, f = s.st === 'shut' ? 0 : s.st === 'open' ? 1 : min(1, s.t / .8), g = f * (2 - f); q.setFromAxisAngle(UP, .75 * g).multiply(q2.setFromAxisAngle(Z, sh * 4 + a * .7 + g * 4)); this.set(o, o.cork, q, sh + .74 * g, .42 - .21 * f * f + sin(f * PI) * .16, .38 + .13 * a + .52 * g); }
      if (o.lid) { q.setFromAxisAngle(X, -(.92 * out + sin(min(1, e * 1.0) * PI) * .16 + .018 * mine * b * (1 - e))); this.set(o, o.lid, q); }
      if (o.seam) { o.seam.on = s.st === 'shut'; if (o.seam.on) this.set(o, o.seam); }
      // what lies in it: it turns, shines and hums
      if (o.part) { const p = o.part; p.on = hums && s.st !== 'shut' && d < 140; if (p.on) { const z = (s.id === 'tunnel' ? .62 : s.id === 'tower' ? .46 : .40) / p.r * (s.st === 'opening' ? min(1, .3 + e) : 1); p.mesh.position.copy(s.now); p.mesh.position.y += sin(T * 2.2) * .06; p.mesh.quaternion.setFromAxisAngle(UP, T * 1.5); p.mesh.scale.setScalar(z * (1 + .05 * b * mine)); } if (s.got && !p.gone) { p.gone = true; p.on = false; } }
      if (hums && d < LIVE + 25) {
        const g = s.st === 'shut' ? this.front(o, v) : v.copy(s.now); fx.lamp(g.clone(), GOLD, s.id === 'tower' ? 10 : s.st === 'shut' ? 5.5 : 5, (.5 + 1.5 * b) * (.55 + .6 * mine) * (s.id === 'cork' && s.st === 'shut' ? .45 : s.id === 'tunnel' ? 1.7 : 1), .05);
        if (random() < dt * (3 + 16 * mine) * (.4 + b)) { const w = s.st === 'shut' ? .42 * k : .5; fx.p({ x: g.x + (random() - .5) * w, y: g.y + (random() - .5) * .5, z: g.z + (random() - .5) * w, vx: 0, vy: .5 + random() * .4, vz: 0, g: 0, life: 1 + random() * .5, s0: .055, s1: 0, c: [6, 3.4, .9], k: 1.6, kind: 3 }); }
        if (s.id === 'tower' && d > 9 && b > .2) { spotAt(s, 0, 20, 4.9, v); fx.lamp(v.clone(), GOLD, 7, 1.3 * b, .05); }
      }
      if (s.id === 'tower' && H.pos.y > s.o.y + 19 && d < 60) for (const x of [1, -1]) fx.lamp(spotAt(s, x * 3.4, 26.1, 1.2, new V3()), '#ffc27a', 7, .95, .05);
      if (s.id === 'tunnel' && d < 40) { v.copy(H.pos).sub(s.o); const z = v.x * sin(s.yaw) + v.z * cos(s.yaw), x = v.x * cos(s.yaw) - v.z * sin(s.yaw); if (hypot(x) < 8 && z > -14 && z < LOG.len) for (const i of [0, 1]) { const a = max(2.6, min(22, z + 1 + i * 5)); fx.lamp(spotAt(s, i ? 1.5 : -1.5, 1.9, a, new V3()), '#63e0c4', 5.5, .8, .05); } }
    }
    // near the tower he has the magnet boots on, in places that know nothing of them
    if (!K.place.magnets) { if (G.mag) { (this.boots ??= new MagBoots(K.R, K.Gear, K.hob)).begin(); this.boots.worn(K, G); this.boots.end(); } else if (this.boots) { this.boots.begin(); this.boots.end(); } }
  }
  // where light comes out of it while it is shut
  front(o, v) { const { s } = o, k = s.s || 1; return s.id === 'shutter' ? spotAt(s, 0, .16 * k, .30 * k, v) : s.id === 'hatch' ? spotAt(s, 0, .40 * k, 0, v) : s.id === 'cork' ? spotAt(s, 0, .42 * k, .72 * k, v) : spotAt(s, 0, .30 * k, .55 * k, v); }
}
// what its events look like. say: as in main.js, gift: puts something found into the queue of award.js
export function spotShow(K, { gift }) {
  const { snd } = K, first = id => { const G = K.G; if (G.said.has('t:' + id)) return false; G.said.add('t:' + id); return true; };
  return {
    // one hears it before one sees it: Dennis first
    humming({ s, far }) { if (s.id === 'tower' && !far) K.say('p_boots'); else if (far) { if (first('hum')) K.say('p_hum'); else K.say(s.id === 'tower' && first('tower') ? 'p_tower' : 'p_again'); } else K.say('p_loud'); },
    spotopen({ s }) { const p = spotAt(s, 0, .4 * s.s, .3 * s.s), fx = K.fx; snd({ shutter: 'door', hatch: 'boltup', cork: 'show_pop', clam: 'clamsnap' }[s.id], p); snd('ding', p); K.audio.sting('found'); fx.star(p, 1.4, '#fff2c8', .3); fx.lamp(p.clone(), GOLD, 9, 3, .6); fx.ringUp(p, 3, '#ffd98a', .5); fx.puff(p, 12, s.id === 'clam' ? '#eaf6ff' : '#d8cdb8', .5, 2.6, .7); if (s.id === 'shutter' || s.id === 'hatch') fx.sparks(p, 14, '#ffd88a', 6); K.shake(.3); K.buzz(30); K.hob.clock.set('happy', 1.6); K.store(); },
    spotstuck({ s }) { snd('boltlock', s.grip || s.o); K.ui.got(-1, 'Needs wrench ' + s.lvl, '', 2400); K.hob.clock.set('panic', .8); },
    spotzap({ s, p }) { snd('cables', p); K.fx.sparks(p, 24, '#9fe4ff', 7); K.fx.star(p, .9, '#dff6ff', .2); K.fx.lamp(p.clone(), '#6ac8ff', 7, 2.4, .35); s.shake = 1; },
    spotknock({ s }) { for (const t of [0, .22, .5]) K.G.later.push([t, () => { snd('knock', s.at); s.shake = 1; K.fx.puff(K.G.hero.pos.clone().lerp(s.at, .6), 2, '#e6dfd4', .2, .8, .3); }]); K.hob.play('tap', .9); },
    partgot({ s, p, id, give }) { const o = PARTS[id]; /* he turns to the open side: the camera stands there, and what he has opened is behind him */ K.G.hero.yaw = s.yaw + (s.id === 'tunnel' ? PI : 0); if (s.id === 'tunnel') { const H = K.G.hero, y = H.pos.y; spotAt(s, 0, 0, 22.1, H.pos); H.pos.y = y; } /* to the middle, away from the low sides */ gift({ p, item: { name: o.name, band: '#ffb43a', hand: true, ...{ tunnel: { yaw: s.yaw }, cork: { yaw: s.yaw + PI }, clam: { yaw: s.yaw + PI }, shutter: { yaw: s.yaw + PI } }[s.id] /* which way he looks afterwards: the camera of the game has room behind him there */, got: false, make: () => found(K, id), give() { if (this.got) return; this.got = true; give(); }, over() { K.ui.got(slotOf(id), o.name, o.does, 4200); K.store(); K.G.later.push([.6, () => K.say('p_' + id)]); } } }); },
    fitted() { snd('fit', K.G.hero.pos); },
  };
}
