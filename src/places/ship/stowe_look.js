// How the great shell and whatever comes out of it is drawn. stowe_fight.js says what happens (G.ship.stowe and his foe), bake/ship_gears/stowe.py makes the stiff things: rooms, towers, furniture, hats, coats, plates.
// He himself is the Stowe of every other scene (src/gfx/stowe.js), without his own shell; as long as he has a great one, without his own legs too
import * as THREE from 'three'; import { models, Body } from '../../gfx/model.js'; import { Stowe } from '../../gfx/stowe.js'; import { eu, damp, clamp, sm, mix, wrap, Spring } from '../../gfx/pose.js'; import { LAYER, FLOOR, ARENA, DOME, TRIO, WHIRL, BELT, war, chairAt, own } from './stowe_fight.js';
const { sin, cos, abs, PI, max, min, random, hypot, atan2, sqrt, exp } = Math, V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, v = (x, y, z) => new V3(x, y, z), rnd = (a, b) => a + random() * (b - a), X1 = v(1, 0, 0), Y1 = v(0, 1, 0), Z1 = v(0, 0, 1), hash = i => { const s = sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
export const SMALL = .62; // as large as in the scenes after it
const M = new M4(), N = new M4(), K = new M4(), qa = new Q4(), qb = new Q4(), a = v(), b = v(), c = v(), d = v(), one = v(1, 1, 1), back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
// how many of a kind there may be at once
const MOST = { stroom0: 20, stroom1: 20, stroom2: 20, stroom3: 20, sttower: 14, stknee: 20, stspire: 14, stfurn0: 24, stfurn1: 24, stfurn2: 24, stfurn3: 24, stfurn4: 24, stfurn5: 24, stpost: 14, stclaw: 8, sthat0: 30, sthat1: 30, sthat2: 30, sthat3: 30, stumb: 14, stcoat: 26, stplate: 12, stslat: 60, stside: 8, stjaw: 8, stbox: 12, stvent: 4 };
const DYE = [[.62, .40, .30], [.34, .46, .60], [.80, .62, .34], [.40, .50, .38], [.66, .30, .32], [.86, .82, .74], [.42, .36, .48], [.30, .34, .40], [.74, .52, .44]];
export const bodies = () => { models.greatstowe ??= { ...models.packer, name: 'greatstowe', tex: models.packer.tex || 'packer' }; };
// ---- where the pieces of a shell sit: evenly over a ball, but not in front, where he looks out, and not underneath. Then a point that winds up and back, as on a snail
const KIT = [
  { n: 34, k: i => 'stroom' + i % 4, s: 1.0, front: .74, low: -.62, sit: .80, tip: [['stroom2', .9], ['stroom0', .74], ['stroom3', .56], ['stspire', -.9]] },
  { n: 30, k: i => 'stfurn' + [0, 1, 2, 4, 3, 5][i % 6], s: 1.28, front: .72, low: -.66, sit: .74, tip: [['stfurn2', 1.1], ['stfurn4', .95], ['stfurn3', .8], ['stfurn5', .55]] },
  { n: 34, k: i => 'sthat' + [0, 1, 2, 3, 1, 2][i % 6], s: 1.94, front: .72, low: -.60, sit: .84, tip: [['sthat1', 2.25], ['sthat2', 1.9], ['sthat3', 1.6], ['sthat0', 1.35]] },
];
const PIECES = KIT.map((k, l) => {
  const R = LAYER[l].R, L = [], basis = (n, o) => { a.copy(Y1).addScaledVector(n, -n.y); if (a.lengthSq() < .02) a.set(0, 0, -1); a.normalize(); b.crossVectors(a, n); return o.setFromRotationMatrix(M.makeBasis(b, a, n)); };
  for (let i = 0; i < k.n; i++) { const y = 1 - 2 * (i + .5) / k.n, w = i * 2.39996, r = sqrt(1 - y * y), n = v(sin(w) * r, y, cos(w) * r); if (n.z > k.front || y < k.low) continue; const q = basis(n, new Q4()); q.multiply(new Q4().setFromAxisAngle(Z1, (hash(i) - .5) * .5)); if (l === 2) q.multiply(new Q4().setFromAxisAngle(X1, PI / 2 - .3 + hash(i + 9) * .4)); if (l === 1) q.multiply(new Q4().setFromAxisAngle(X1, (hash(i + 5) - .5) * .7)); const s = k.s * (.86 + .3 * hash(i + 3)), p = n.clone().multiplyScalar(R * k.sit).add(v(0, 0, -.12 * R)); if (l === 1) p.add(v(0, -.9 * s, 0).applyQuaternion(q)); L.push({ k: k.k(i), n, p, q, s, u: hash(i + 11) }); }
  // the winding top
  let h = R * .86; k.tip.forEach(([g, s], i) => { const w = -.35 - i * .42, n = v(0, cos(w), sin(w)), up = l === 0 ? 1.35 * s : l === 1 ? .85 * s : .42 * s; h += up * .6; const p = v(sin(i * 2.1) * .10 * R, cos(w) * h, sin(w) * h - .1 * R), q = new Q4().setFromUnitVectors(Y1, n).multiply(new Q4().setFromAxisAngle(Y1, i * .9)); if (g === 'stspire') { q.multiply(new Q4().setFromAxisAngle(X1, PI)); p.addScaledVector(n, 1.6); s = abs(s); } L.push({ k: g, n, p, q, s, u: .9 }); h += up * .6; }); return L;
});
// coats: round his back, hung one over the other
const COATS = Array.from({ length: 13 }, (_, i) => { const row = i < 6 ? 0 : i < 11 ? 1 : 2, n = [6, 5, 2][row], j = i - [0, 6, 11][row], w = PI + (n > 1 ? (j / (n - 1) - .5) * [4.0, 3.4, 1.0][row] : 0); return { p: v(sin(w) * [.42, .33, .14][row], [1.02, 1.30, 1.50][row], -.22 + cos(w) * [.36, .27, .1][row]), w, s: [.86, .78, .7][row], tip: -.16 - row * .12, u: hash(i), c: DYE[(i * 4) % 9] }; });
// where his six feet want to be (turned from where he looks), and how he lifts them: three and three
const FEET = [[.62, 0], [-.62, 1], [1.55, 1], [-1.55, 0], [2.45, 0], [-2.45, 1]];
const LEG = [{ up: 'sttower', low: 'sttower', k: .95, k2: .74, joint: ['stknee', .95], foot: ['stspire', 1, 2.3], hip: [.62, -.42], l: 4.3, lift: 2.6 }, { up: 'stpost', low: 'stpost', k: 2.5, k2: 2.1, joint: null, foot: ['stclaw', 1.5, .95], hip: [.60, -.40], l: 3.3, lift: 1.7 }, { up: 'stumb', low: 'stumb', k: 2.7, k2: 2.4, joint: null, foot: null, hip: [.55, -.35], l: 2.3, lift: 1.1 }];
export const blank = () => ({ y: 0, z: 0, pitch: 0, yaw: 0, roll: 0, head: 0, look: 0, mood: null, sink: 0 });
export class Great {
  constructor(X) { this.X = X; this.G_ = {}; this.loose = []; this.feet = FEET.map(([w, g]) => ({ w, g, p: null, from: v(), t: 1 })); this.o = { bob: new Spring(60, 9), rx: new Spring(70, 8), rz: new Spring(70, 8) }; this.open = 0; this.age = 9; this.T = 0; this.head = v(); this.sh = new M4(); this.fly = 1; this.big = -1; this.belt = 0; this.dk = 0; }
  get man() { if (!this.S) { this.S = new Stowe(this.X.R); this.S.B.on = false; } return this.S; }
  put(k, m, r = 1, g = 1, b_ = 1) { (this.G_[k] ??= this.gear(k)).add(m, r, g, b_); }
  gear(k) { const g = new this.X.Gear(this.X.R, k, MOST[k]); g.begin(); return g; }
  limb(k, p, q, w) { a.copy(q).sub(p); const l = a.length() || 1; this.put(k, M.compose(p, qa.setFromUnitVectors(Z1, a.divideScalar(l)), c.set(w, w, l))); }
  clear() { this.loose.length = 0; this.big = -1; this.open = 0; this.fly = 1; for (const f of this.feet) f.p = null; if (this.S) this.S.B.on = false; if (this.C) this.C.B.on = false; if (this.D) this.D.on = false; this.crab = null; if (this.wr) this.wr.on = false; }
  dispose() { for (const k in this.G_) this.G_[k].dispose(); this.S?.B.dispose(); this.C?.B.dispose(); this.D?.dispose(); this.wr?.dispose(); }
  // something comes off and falls down
  drop(k, m, vel, col, life = 3) { if (this.loose.length > 80) this.loose.shift(); const p = v(), q = new Q4(), s = v(); m.decompose(p, q, s); this.loose.push({ k, p, q, s, v: vel, w: v(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), sp: rnd(2, 7) / max(1, s.x * .7), t: 0, life: life * rnd(.8, 1.2), col, r: /room|knee|tower/.test(k) ? 1.2 * s.x : /furn/.test(k) ? .6 * s.x : .2 * s.x }); }
  shard(k, p, s) { const w = rnd(0, 6.28); this.drop(k, M.compose(a.set(p.x, FLOOR + .6, p.z), eu(qa, rnd(-1, 1), w, 0), c.setScalar(s)), v(sin(w) * rnd(3, 6), rnd(4, 8), cos(w) * rnd(3, 6)), null, 1.3); }
  // a whole layer goes
  peel(lay) {
    const o = a.setFromMatrixPosition(this.sh).clone(), X = this.X, V = (p, k = 1) => { const n = v().setFromMatrixPosition(p).sub(o); n.y = max(n.y, .1); n.normalize().multiplyScalar(rnd(5, 9.5) * k); n.y += rnd(3, 7) * k; const e = X.R.cam.position, x = e.x - o.x, z = e.z - o.z, l = hypot(x, z) || 1, t = (n.x * x + n.z * z) / l; if (t > 0) { n.x -= x / l * t * .85; n.z -= z / l * t * .85; } return n; };   // nothing big flies at the camera: he and Hob stay in the picture
    if (lay < 3) { for (const q of PIECES[lay]) { N.compose(q.p, q.q, c.setScalar(q.s)).premultiply(this.sh); this.drop(q.k, N, V(N, lay ? .8 : 1)); } for (const L of this.legs || []) { if (!L) continue; for (const m of L) this.drop(m.k, m.m, V(m.m, .6)); } } else for (const q of this.coats || []) this.drop('stcoat', q.m, V(q.m, .5), q.c, 99);
    this.legs = null; X.fx.puff(o, 26, '#cfc0a4', [2, 1.2, .7, .5][lay], 7, 1.1); X.fx.scrap(o, 34, ['#b98452', '#e6d3a8', '#a8433a', '#7f9a6a', '#4f79a8'], true, 11); X.R.shock?.(o, [9, 6, 4, 2.5][lay], 1); this.age = 0; for (const f of this.feet) f.p = null;
  }
  // ---- the six legs of the great shells
  walk(dt, f, lay, shown) {
    const L = LAYER[lay], E = LEG[lay], X = this.X, vel = f.moveV || 0, S = this.sh, hop = f.hop || 0; this.legs = []; const mark = f.st === 'stomp' && f.mark, u = mark ? f.s / 1.2 : 0; if (mark && !f.did && f.leg == null && f.s > .05) { const w = atan2(f.mark.x - f.pos.x, f.mark.z - f.pos.z); f.leg = [0, 1, 2, 3].reduce((x, i) => abs(wrap(f.yaw + FEET[i][0] - w)) < abs(wrap(f.yaw + FEET[x][0] - w)) ? i : x, 0); }
    const busy = [0, 0]; for (const q of this.feet) if (q.t < 1) busy[q.g]++;
    this.feet.forEach((q, i) => {
      const w = f.yaw + q.w, hx = f.pos.x + sin(w) * L.legs, hz = f.pos.z + cos(w) * L.legs; q.p ??= v(hx, FLOOR, hz); let lift = 0;
      if (mark && f.leg === i && u < 1.5) { q.p.x = damp(q.p.x, f.mark.x, 9, dt); q.p.z = damp(q.p.z, f.mark.z, 9, dt); lift = u < 1 ? 8.5 * sm(0, .5, u) * (1 - sm(.82, 1, u) ** 2) : 0; q.t = 1; q.hold = 1; if (u >= .96) q.p.copy(f.mark); }
      else {
        const x = hx + sin(this.dir || 0) * min(vel * .12, L.legs * .3), z = hz + cos(this.dir || 0) * min(vel * .12, L.legs * .3), l = hypot(x - q.p.x, z - q.p.z); if (q.t >= 1 && (l > L.legs * (vel > 1 ? .24 : .10) || q.hold) && !busy[1 - q.g] || l > L.legs * 1.1 && q.t >= 1) { q.from.copy(q.p); q.t = 0; q.hold = 0; busy[q.g]++; }
        if (q.t < 1) { q.t = min(1, q.t + dt / clamp(.44 - lay * .07 - vel * .018, .10, .44)); const e = q.t * q.t * (3 - 2 * q.t); q.p.set(mix(q.from.x, x, e), FLOOR, mix(q.from.z, z, e)); lift = sin(q.t * PI) * E.lift * min(1, .4 + l / L.legs); if (q.t >= 1) { X.snd(['slam', 'clack', 'tick'][lay], q.p, [.34, .4, .5][lay]); if (!lay) { X.fx.skirt(q.p, 1.1, '#cfc4b0', .4, 7); this.o.bob.kick(-.5); if (X.G.hero.pos.distanceTo(q.p) < 14) X.cam.hit(.10); } } }
      }
      const led = i === 0 && f.show?.foot; if (led) { q.p.set(led.x, FLOOR, led.z); q.t = 1; q.hold = 1; } const y = led ? led.y : FLOOR + lift + hop * 2.2, foot = b.set(q.p.x, y, q.p.z).clone(), h = v(sin(q.w) * E.hip[0] * L.R, E.hip[1] * L.R, cos(q.w) * E.hip[0] * L.R - .1 * L.R).applyMatrix4(S), an = foot.clone(), tw = led ? sm(FLOOR + .2, FLOOR + 2.4, led.y) : 0, up_ = v(0, 1, 0); if (tw) up_.lerp(d.copy(h).sub(foot).normalize(), tw * .9).normalize(); if (E.foot) an.addScaledVector(up_, E.foot[2] * E.foot[1]); if (this.fly < 1 && shown) { const k = sm(.02 + i * .05, .30 + i * .05, this.fly); if (k <= 0) { this.legs.push(null); return; } an.y -= (1 - k) * 8; foot.y -= (1 - k) * 8; h.y -= (1 - k) * 8; }
      const D = d.copy(an).sub(h), dl = D.length(), l = max(E.l, dl * .53), up = sqrt(max(.01, l * l - dl * dl / 4)); D.divideScalar(dl); const pole = v(sin(w) * .45, 1, cos(w) * .45), kn = pole.addScaledVector(D, -pole.dot(D)).normalize().multiplyScalar(up).add(h).addScaledVector(D, dl / 2), keep = [];
      this.limb(E.up, h, kn, E.k); keep.push({ k: E.up, m: M.clone() }); this.limb(E.low, kn, an, E.k2); keep.push({ k: E.low, m: M.clone() }); if (E.joint) { this.put(E.joint[0], M.compose(kn, qa.identity(), c.setScalar(E.joint[1]))); keep.push({ k: E.joint[0], m: M.clone() }); this.put(E.joint[0], M.compose(h, qa, c.setScalar(E.joint[1] * 1.15))); } if (E.foot) { this.put(E.foot[0], M.compose(foot, tw ? qa.setFromUnitVectors(Y1, up_) : qa.setFromAxisAngle(Y1, w), c.setScalar(E.foot[1]))); keep.push({ k: E.foot[0], m: M.clone() }); } this.legs.push(keep);
    });
  }
  // ---- everything, once a frame. f: his foe, g: what draws foes (its springs know where he was hit)
  step(dt, G, f, g) {
    const X = this.X, T = this.T += dt, W = war(G), { fx } = X, o = this.o; for (const k in this.G_) this.G_[k].begin(); this.age += dt; this.things(dt, G, W);
    for (const q of [...this.loose]) { q.t += dt; q.v.y -= 20 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < FLOOR + q.r * .5 && q.v.y < 0) { q.p.y = FLOOR + q.r * .5; if (q.v.y < -5 && !q.hit) { q.hit = 1; fx.puff(q.p, q.r > 1 ? 6 : 2, '#cfc0a4', min(1, q.r), 2.5, .6); if (random() < (q.r > 1 ? .5 : .2)) X.snd(q.r > 1 ? 'slam' : 'crate', q.p, .4); } q.v.y *= -.30; q.v.x *= .6; q.v.z *= .6; q.sp *= .4; } q.q.premultiply(qa.setFromAxisAngle(q.w, q.sp * dt)); const k = min(1, max(0, (q.life - q.t) / .5)), dim = 1.5 - .4 * sm(0, 4, q.p.y - FLOOR); if (k <= 0) { this.loose.splice(this.loose.indexOf(q), 1); continue; } this.put(q.k, M.compose(q.p, q.q, c.copy(q.s).multiplyScalar(k)), ...(q.col || [1, 1, 1]).map(x => x * dim)); }
    if (f && f.st !== 'bare' && !f.dead) this.him(dt, G, f, g, W); else { if (this.S && f) this.S.B.on = false; if (W.bare) this.small(dt, G, W.bare); }
    for (const k in this.G_) this.G_[k].end();
  }
  him(dt, G, f, g, W) {
    const X = this.X, T = this.T, { fx } = X, o = this.o, lay = f.lay || 0, L = LAYER[lay], st = f.st, S = this.man, j = S.B.b, sh = f.show, pose = sh?.pose || null, hot = st === 'hot'; if (this.big !== lay) { this.big = lay; this.legs = null; }
    this.fly = sh?.fly ?? 1; const vx = f.pos.x - (this.lx ?? f.pos.x), vz = f.pos.z - (this.lz ?? f.pos.z); if (hypot(vx, vz) > 1e-3) this.dir = atan2(vx, vz); this.lx = f.pos.x; this.lz = f.pos.z;
    // what hits him rocks him, what he does leans him
    const LX = g?.rock?.[0] || 0, LZ = g?.rock?.[1] || 0; o.bob.step(0, dt); this.open = damp(this.open, hot ? 1 : 0, hot ? 7 : 10, dt); const op = this.open, run = clamp((f.moveV || 0) / L.speed, 0, 2.4), u = st === 'stomp' ? f.s / 1.2 : 0, big = [.5, .7, 1, 1][lay];
    let pitch = run * .06 + LX * .5, roll = LZ * .5 + sin(T * 1.3) * .012, y = sin(T * 1.9) * .015 * L.R + o.bob.x * .4 * L.R * .1, tw = 0;
    if (st === 'stomp') { pitch += -.16 * sm(0, .5, u) + .34 * sm(.82, 1, u) * (1 - sm(1.1, 1.5, u)); y -= .05 * L.R * sm(.85, 1, u) * (1 - sm(1.2, 1.5, u)); } if (st === 'throw') { const q = (f.s - .7) / .42, k = f.s > .45 ? max(0, cos(q * 2 * PI)) : 0; pitch += -.14 * k; y -= .05 * L.R * k; } if (st === 'charge') pitch += f.did ? .30 : -.20 * sm(0, .7, f.s); if (st === 'belts') { y -= .16 * L.R * sm(0, 1, f.s); roll += sin(T * 6) * .015; } if (st === 'whirl') { y -= .10 * L.R; tw = 0; roll += sin(T * 5) * .05; }
    if (st === 'roar') { const q = sm(.1, .5, f.s) * (1 - sm(1.7, 2.3, f.s)); pitch -= .22 * q; roll += sin(T * 27) * .035 * q; y += .10 * L.R * q; } if (hot) { roll += sin(T * 8.5) * .055 * op + sin(T * 21) * .012; pitch += .10 * op + sin(T * 5.3) * .035; y -= .12 * L.R * op; }
    if (pose) { pitch += pose.pitch; roll += pose.roll; tw += pose.yaw; y += pose.y; } this.pitch = damp(this.pitch || 0, pitch, pose ? 40 : 13, dt); this.roll = damp(this.roll || 0, roll, pose ? 40 : 15, dt); this.y = damp(this.y || 0, y, pose ? 40 : 11, dt); this.tw = damp(this.tw || 0, tw, 14, dt);
    const hop = f.hop || 0, cy = L.y + this.y + hop * (1.4 + L.R * .3), q0 = qb.setFromAxisAngle(Y1, f.yaw).multiply(eu(qa, this.pitch, this.tw, this.roll)).clone(); this.sh.compose(a.set(f.pos.x, FLOOR + cy, f.pos.z), q0, one); const hid = st === 'trio' && W.trio && W.trio.t > .5;
    // ---- the shell. While it is open every piece stands a little off the others
    const pop = i => lay ? clamp((this.age - .10 - i * .012) / .42) : 1;
    if (lay < 3 && !hid) {
      PIECES[lay].forEach((q, i) => {
        const k = pop(i); if (k <= 0) return; a.copy(q.p); if (op > .01) a.addScaledVector(q.n, op * L.R * (.10 + .05 * sin(T * 9 + q.u * 20))); if (f.flash > .2) a.addScaledVector(q.n, f.flash * .05 * q.u * L.R * big);
        if (this.fly < 1) { // out of the dark, through the panes, in to him
          const t0 = .12 + q.u * .66, e = clamp((this.fly - t0) / .16); if (e <= 0) return; const far = (1 - e) ** 1.6; N.compose(a, q.q, c.setScalar(q.s)).premultiply(this.sh); N.decompose(b, qa, d); const w = q.u * 40, D = 46 * far; b.x += sin(w) * D; b.z += cos(w) * D; b.y += D * .35 + sin(e * PI) * 2; qa.multiply(eu(new Q4(), far * 5, far * 7, 0)); this.put(q.k, M.compose(b, qa, d)); if (e >= 1 && !(this.sat ??= new Set()).has(i)) { this.sat.add(i); X.snd('slam', b, .5); X.cam.hit(.18); fx.puff(b, 5, '#cfc0a4', .7, 3, .6); o.bob.kick(-.4); } return;
        }
        this.put(q.k, N.compose(a, q.q, c.setScalar(q.s * back(k))).premultiply(this.sh));
      }); if (this.fly >= 1) this.sat = null; this.walk(dt, f, lay, true);
    }
    // ---- he himself. In the great shells he looks out in front; when he looks for something that fits he turns round in there and rummages
    S.B.on = !hid && (this.fly >= 1 || !sh || sh.man !== 0); const up = this.up = damp(this.up || 0, W.dome?.up ? 1 : 0, 6, dt), s = pose?.size ?? L.head * (lay ? .3 + .7 * back(clamp(this.age / .4)) : 1), mood = pose?.mood || (st === 'roar' ? lay > 1 ? 'wide' : 'cross' : hot ? up > .5 ? 'wide' : 'low' : ['smug', 'cross', 'wide', 'wide'][lay]);
    if (lay < 3 && !pose?.bare) { for (const n of ['leg0L', 'leg1L', 'leg2L', 'leg0R', 'leg1R', 'leg2R']) if (j[n]) j[n].s.setScalar(.001); const turnd = PI * op, out = .62 * L.R - .34 * L.R * op; N.compose(a.set(0, -1.02 * s + .02 * L.R, out), eu(qa, -this.pitch * .6 + op * .25, turnd + sin(T * 7) * .18 * op, sin(T * 11) * .06 * op), c.setScalar(s)); S.B.root.multiplyMatrices(this.sh, N); S.onstep = null; }
    else { for (const n of ['leg0L', 'leg1L', 'leg2L', 'leg0R', 'leg1R', 'leg2R']) if (j[n]) j[n].s.setScalar(1); const y1 = up * (DOME.h - 1.06 * s + .10 * sin(T * 3.1) + .12 * max(0, sin(T * 1.1))) + (hop) * 1.5, tr = hot && up < .5 ? sin(T * 44) * .012 : 0; S.B.root.compose(a.set(f.pos.x + tr, FLOOR + y1 + (pose?.y || 0), f.pos.z), eu(qa, (hot && up < .5 ? .25 : 0) + LX * .3, f.yaw + (up > .5 ? sin(T * 1.7) * .9 : 0) + (pose?.yaw || 0), LZ * .3), c.setScalar(s)); S.onstep = this.step_ ??= (p, k) => X.snd('clack', p, k); }
    if (j.shell) j.shell.s.setScalar(pose?.shell ?? .001); S.step(dt, X.ui, { mood, look: pose?.look || 0, up: hop > .2 && lay === 3 ? 1 : 0, tuck: up > .5 ? .5 : 1, ride: hop > .05 });
    // who rides on his own shell
    const rider = !!pose?.shell && !!models.derek; if (rider || this.D) { const D = this.D ??= new Body(X.R, 'derek'); D.on = rider && S.B.on; if (D.on) { D.root.copy(j.shell.w).multiply(N.compose(a.set(0, .50, -.10), eu(qa, sin(T * 1.2) * .04, 0, sin(T * .9) * .05), c.setScalar(.62 / (D.M.e || .6)))); D.flush(); (this.derek ??= v()).setFromMatrixPosition((D.b.head || D.B[0]).w); } }
    if (lay === 3) { this.coats = []; const bone = j.chest.w; COATS.forEach((q, i) => { const k = back(clamp((this.age - .1 - i * .03) / .4)); if (k <= 0) return; const fl = sin(T * 6 + i) * .05 * (1 + run) + op * .10 * sin(T * 13 + i * 2); N.compose(a.set(q.p.x, q.p.y - .72, q.p.z), eu(qa, 0, q.w, 0).multiply(eu(new Q4(), q.tip - run * .18 + fl, 0, fl * .5)), c.setScalar(q.s * k)).premultiply(bone); this.put('stcoat', N, ...q.c); this.coats.push({ m: N.clone(), c: q.c }); }); }
    // where the camera of a scene finds his face
    S.B.at('head', this.head); const cab = g?.B.b.cab; if (cab) cab.w.copy(j.head.w).multiply(K.makeScale(1 / s, 1 / s, 1 / s)).multiply(K.makeTranslation(0, .12, -1.4));
    if (hot && lay < 3) { a.set(f.pos.x, FLOOR + cy, f.pos.z); b.copy(this.head).sub(X.R.cam.position); if (random() < dt * 26) { const w = rnd(0, 6.28), k = L.R * rnd(.5, 1); fx.p({ x: a.x + sin(w) * k, y: a.y + rnd(-.3, .8) * L.R, z: a.z + cos(w) * k, vx: sin(w) * 2, vy: rnd(1, 3), vz: cos(w) * 2, g: 3, life: .7, s0: .07, s1: .02, c: [1, .72, .3], k: 3, kind: 0 }); } fx.fill?.(1, a, '#ffb050', L.R * 2.4, .7 * op); if (random() < dt * 2.2) { const w = rnd(0, 6.28); this.drop(PIECES[lay][random() * 12 | 0].k, M.compose(a.clone().add(v(sin(w) * L.R, L.R * .7, cos(w) * L.R)), qa.identity(), c.setScalar([.34, .5, .8][lay])), v(sin(w) * 5, rnd(4, 7), cos(w) * 5), null, 1.4); } }
  }
  // ---- what he throws, lays and turns
  things(dt, G, W) {
    const X = this.X, T = this.T, { fx } = X, f = W.f;
    for (const q of W.air) { const r = q.k === 'rooms', s = r ? .92 : 1.75; eu(qa, q.spin + q.t * 3.1, q.spin * 2 + q.t * 2.3, 0); this.put(r ? 'stroom' + q.n % 4 : 'stfurn' + q.n % 6, M.compose(a.copy(q.p).add(b.set(0, r ? 1.1 : .6, 0)), qa, c.setScalar(s * min(1, .3 + q.t * 4)))); }
    if (W.belts.length && f) {
      const k = W.belts.k ?? 0, e = sm(0, 1, k); for (const q of W.belts) {
        const n = 13, len = BELT.L / n, run = q.run || 0, L = BELT.L * e; qb.setFromAxisAngle(Y1, q.yaw); for (let i = 0; i < n; i++) { const s = ((i + run / len) % n) * len; if (BELT.L - s > L) continue; const at = BELT.L / 2 - (BELT.L - s); this.put('stslat', M.compose(a.set(q.p.x + q.dx * at, q.p.y, q.p.z + q.dz * at), qb, c.set(BELT.w - .1, 1, len))); } const st = BELT.L / 2 - L; for (const s of [-1, 1]) this.put('stside', M.compose(a.set(q.p.x + q.dx * st + q.dz * s * BELT.w / 2, q.p.y, q.p.z + q.dz * st - q.dx * s * BELT.w / 2), qb, c.set(1, 1, max(.01, L)))); for (const o of q.boxes) if (o.m.on) this.put('stbox', M.compose(a.copy(o.m.pos).add(b.set(0, -o.m.size[1] / 2, 0)), qb, c.set(o.m.size[0] * 2, o.m.size[1], o.m.size[2] * 2)));
        // two halves of a door that snap where the belt goes in
        const g = abs(sin(T * 4.2 + q.w0 * 2)) ** .6 * 1.25 * e, at = BELT.L / 2 + .15; for (const s of [-1, 1]) { qa.copy(qb).multiply(new Q4().setFromAxisAngle(Y1, s > 0 ? 0 : PI)); this.put('stjaw', M.compose(a.set(q.p.x + q.dx * at + q.dz * -s * g, FLOOR, q.p.z + q.dz * at + q.dx * s * g), qa, c.set(e, e, 1))); } if (g < .16 && !(q.snap > 0) && k >= 1) { q.snap = .4; X.snd('clack', b.set(q.p.x + q.dx * at, FLOOR, q.p.z + q.dz * at), .7); } q.snap = (q.snap || 0) - dt;
      }
    }
    if (W.whirl && f) {
      const Q = W.whirl, k = sm(0, 1, Q.k); for (const q of Q.L) { chairAt(Q, q, a); if (hypot(a.x, a.z) > ARENA + 1.5) continue; const s = 1.12 * (.2 + .8 * k), h = a.y + (1 - k) * 4 + abs(sin(T * 3 + q.w * 3)) * .14; a.lerp(b.set(Q.c.x, a.y, Q.c.z), 1 - k); a.y = h; this.put('stfurn' + q.k, M.compose(a, eu(qa, sin(T * 4 + q.k) * .16, q.w * 1.0 + T * q.way * 2.2, .10 * q.way), c.setScalar(s))); if (random() < dt * 1.2 * k) fx.puff(b.set(a.x, FLOOR + .1, a.z), 1, '#cfc4b0', .5, 1.4, .5, .3); }
      for (const p of Q.V) { this.put('stvent', M.compose(a.copy(p.p).setY(FLOOR + .02), qa.identity(), c.set(k, 1, k))); if (random() < dt * 34 * k) { const w = rnd(0, 6.28), r = rnd(.3, 1.9); fx.p({ x: p.p.x + sin(w) * r, y: FLOOR + .2, z: p.p.z + cos(w) * r, vx: cos(w) * 1.6, vy: rnd(7, 11), vz: -sin(w) * 1.6, life: rnd(.7, 1.0), s0: .07, s1: .03, a: .8, c: [1.2, 1.05, .8], kind: 0 }); } }
    }
    for (const q of W.hats) { const k = min(1, q.t * 5) * min(1, max(0, (1.9 - q.t) * 5)); this.put('sthat' + q.k, M.compose(q.p, eu(qa, .10, T * 15 + q.w, 0), c.setScalar(1.75 * k))); if (random() < dt * 14) fx.p({ x: q.p.x, y: q.p.y, z: q.p.z, vx: 0, vy: .3, vz: 0, life: .35, s0: .16, s1: .02, a: .5, c: [1, .9, .7], kind: 0 }); }
    if (W.trio) W.trio.L.forEach((h, i) => { const mine = i === W.trio.me && W.trio.look, w = mine ? sin(T * 26) * .018 : 0, tip = min(.20, h.v * .012); qb.setFromAxisAngle(Y1, atan2(h.p.x - (h.lx ?? h.p.x), h.p.z - (h.lz ?? h.p.z)) || 0); h.lx = h.p.x; h.lz = h.p.z; this.put('sthat0', M.compose(a.set(h.p.x, h.m.pos.y - TRIO.h + .05 + (mine ? abs(sin(T * 3)) * .10 : 0), h.p.z), qb.multiply(eu(qa, tip, 0, w)), c.set(5.6, 5.75, 5.6))); if (h.v > 4 && random() < dt * 12) fx.puff(b.set(h.p.x, FLOOR + .1, h.p.z), 1, '#cfc4b0', .7, 2, .5, .3); });
    const D = W.dome; if (D) for (let i = 0; i < 12; i++) { const w = D.m.yaw + (i + .5) * PI / 6, k = clamp(D.k * 1.5 - (i % 3) * .25), e = D.open ? D.k : back(k), z = D.soon ? sin(T * 60 + i) * .02 : 0; if (k <= 0) continue; this.put('stplate', M.compose(a.set(D.m.pos.x + sin(w) * 2.898, FLOOR + .01, D.m.pos.z + cos(w) * 2.898), qb.setFromAxisAngle(Y1, w).multiply(qa.setFromAxisAngle(X1, (1 - e) * 1.75 + z)), c.setScalar(min(1, k * 3)))); }
  }
  // ---- what is left when everything has come off. Eyes shut, and then not
  small(dt, G, Q) {
    const X = this.X, C = this.C ??= new Stowe(X.R, models.crab ? 'crab' : 'stowe'), j = C.B.b, t = Q.t, H = G.hero, s = this.size = SMALL; C.B.on = t > .5; if (j.shell && !models.crab) j.shell.s.setScalar(.001); const calm = Q.down ? sm(.9, 2.0, Q.d) : 0, w = this.cw ??= atan2(H.pos.x - Q.p.x, H.pos.z - Q.p.z), tr = sin(X.T * 47) * .006 * (1 - calm); this.crab = { p: Q.p, S: C, yaw: w };
    C.B.root.compose(a.set(Q.p.x + tr, FLOOR + (Q.y || 0), Q.p.z), qa.setFromAxisAngle(Y1, w), c.setScalar(s * back(clamp((t - .5) / .4)))); C.step(dt, X.ui, { mood: calm > .5 ? 'wide' : 'low', tuck: .72 + .2 * calm, look: 0 }); const shut = 1 - calm; for (const n of ['lidL', 'lidR']) if (j[n]) { eu(qa, mix(0, 1.2, shut), 0, 0); j[n].q.slerp(qa, shut); } if (j.chest) { j.chest.o.y = -.12 * shut; eu(j.head.q, .30 * shut, 0, 0); } C.B.flush(); C.B.at('head', this.head); if (X.mode !== 'scene') X.fx.fill?.(0, a.set(Q.p.x + sin(w) * .9, FLOOR + 1.9, Q.p.z + cos(w) * .9), '#ffe2b8', 7, 1.6);
    // the wrench, on the floor between them
    if (Q.down && Q.d > 1.0) { if (!this.wr) { this.wr = new X.Prop(X.R, 'crank'); this.wr.mesh.matrixAutoUpdate = false; } const o = Q.at ??= (() => { const l = hypot(H.pos.x - Q.p.x, H.pos.z - Q.p.z) || 1; return { x: H.pos.x + (Q.p.x - H.pos.x) / l * .62, z: H.pos.z + (Q.p.z - H.pos.z) / l * .62, w: atan2(H.pos.x - Q.p.x, H.pos.z - Q.p.z) + 1.3 }; })(); this.wr.on = true; this.wr.mesh.matrix.compose(a.set(o.x, FLOOR + .06, o.z), qa.setFromAxisAngle(Y1, o.w).multiply(qb.setFromAxisAngle(X1, PI / 2)), one); this.wr.mesh.matrixWorld.copy(this.wr.mesh.matrix); }
  }
}
// his foe is drawn here; what FoeGfx has is only the shape of a packer nobody sees, and the springs
export function draw(dt, t, f, b_, fx, G, LX, LZ) { b_.cab ??= { w: new M4() }; this.boss ??= {}; this.rock = [LX, LZ, 0]; for (const n of ['body', 'legL', 'legR']) if (b_[n]) b_[n].s.setScalar(.001); this.B.on = false; }
