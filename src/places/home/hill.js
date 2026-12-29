// The hill by night. Houses hang from cranes and sway, one of them is being shaken; Mr Finch sends his balloon down when he is called; on the square of the bell tower a crane swings a house round while the fight goes on, and carries Hob up to the last steps of the tower afterwards.
// { k: 'hang', id, p, boxes, hook, sway: [x, z] in metres, T: seconds for one swing, mode, ring: how high over its floor the ropes meet }, { k: 'aboard', id, on, at }: Lost Property on such a house,
// { k: 'turn', p: the middle of the tower, r, foot, top, half, up, jib, ring, boxes }. Made in bake/home_parts/hill.py; boxes: x, foot, z, width, height, depth
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { state } from '../home_rules.js'; import { make as town } from '../quay_hill.js'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, sign, PI } = Math, UP = new V3(0, 1, 0), a = new V3(), b = new V3();
const S = G => G.hill ??= { hang: [], aboard: [], turn: null, down: 0 }, sm = k => { k = min(1, max(0, k)); return k * k * (3 - 2 * k); };
function solid(id, boxes, tag) {
  const P = [], q = [0, 0, 0]; for (const [x, y, z, w, h, d] of boxes) { P.push(...new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z).toNonIndexed().attributes.position.array); q[0] = max(q[0], abs(x) + w / 2); q[1] = max(q[1], abs(y), abs(y + h)); q[2] = max(q[2], abs(z) + d / 2); }
  return new Mover(id, q[0] * 2, q[1], q[2] * 2, tag, P);
}
// ---- the one that is shaken: calm, then it creaks, then it goes to and fro
export const SHAKE = { every: 11, creak: 7, from: 8, to: 10.6 };
const rough = t => t < SHAKE.from || t > SHAKE.to ? 0 : sin((t - SHAKE.from) / (SHAKE.to - SHAKE.from) * PI);
function swing(h, G, dt) {
  const m = h.m, t = h.t += dt, o = b.copy(m.pos); m.pos.set(h.p.x + h.sway[0] * sin(t * 2 * PI / h.T + h.ph), h.p.y, h.p.z + h.sway[1] * sin(t * 2 * PI / h.T * 1.13 + h.ph * 2));
  if (h.mode === 'shaken') { const c = t % SHAKE.every, k = rough(c); m.pos.x += .5 * k * sin(t * 7.2); m.pos.y += .07 * k * sin(t * 15); if (c >= SHAKE.creak && c - dt < SHAKE.creak) G.emit('hillcreak', { p: m.pos.clone() }); h.k = k; }
  if (dt > 0) m.vel.copy(m.pos).sub(o).divideScalar(dt);
}
// ---- the house that goes round the tower. Angle 0 is south, a quarter turn is east: there the street and the rail are, so it never goes that way
const DEG = PI / 180, HOME = -20 * DEG, END = -180 * DEG, SOUTH = 20 * DEG, NORTH = -200 * DEG, RIDE = 13;
class Turn {
  constructor(G, e) { Object.assign(this, { c: new V3(...e.p), R: e.r, foot: e.foot, top: e.top, half: e.half, up: e.up, jib: e.jib, ring: e.ring, q: HOME, w: 0, dir: -1, rest: 0, k: 0, goal: 0, t: 0, y: 0 }); const m = this.m = solid('turn', e.boxes, 4); m.at = p => a.set(this.w * (p.z - this.c.z), this.vy || 0, -this.w * (p.x - this.c.x)); G.ph.movers.push(m); this.place(0); }
  place(dt) { const m = this.m; b.copy(m.pos); m.pos.set(this.c.x + sin(this.q) * this.R, this.c.y + this.foot + this.y, this.c.z + cos(this.q) * this.R); m.yaw = this.q; m.w = this.w; if (dt > 0) m.vel.copy(m.pos).sub(b).divideScalar(dt); }
  // how far a spot is inside it, seen from its middle: [along its way, outward], or null
  inside(p, r, h) { const x = p.x - this.m.pos.x, z = p.z - this.m.pos.z, u = x * cos(this.q) - z * sin(this.q), v = x * sin(this.q) + z * cos(this.q), y = p.y - this.m.pos.y; return abs(u) < this.half[0] + r && abs(v) < this.half[1] + r && y < this.top - this.foot - .3 && y + h > -.3 ? [u, v] : null; }
  step(G, dt) {
    const H = G.hero, z = G.zones.hill, q0 = this.q, y0 = this.y, on = H.st === 'ground' && H.gnd?.mover === this.m && H.pos.y > this.m.pos.y + this.top - this.foot - .4;
    if (!z?.fin) {
      if (z?.on && z.wave >= 1) {      // to and fro over the square, faster in the last wave
        const fast = z.wave > 1 ? .74 : .56, to = this.dir > 0 ? SOUTH : NORTH, left = abs(to - this.q); if (this.rest > 0) { this.rest -= dt; if (this.rest <= 0) G.emit('hillcreak', { p: this.m.pos.clone(), go: 1 }); }
        else { const v = min(fast, Math.sqrt(2 * .5 * left) + .02); this.v = min(v, (this.v || 0) + .5 * dt); this.q += this.dir * this.v * dt; if (left < .02) { this.dir *= -1; this.v = 0; this.rest = 1.5; } }
      } else this.back(dt);
      this.k = this.goal = 0;
    } else if (this.k === 0 && this.goal === 0 && abs(this.q - HOME) > .001) this.back(dt);
    else {
      if (this.k === this.goal) {
        this.t = on && !this.rode ? this.t + dt : 0; if (!on) this.rode = false; const l = hypot(H.pos.x - this.c.x, H.pos.z - this.c.z), high = H.pos.y > this.c.y + 9 && l < 14;
        if (this.t > .8) { this.goal = 1 - this.goal; this.rode = true; G.emit('hillcreak', { p: this.m.pos.clone(), go: 1 }); } else if (!on && l < 34 && H.st === 'ground' && !H.lock && (this.goal ? H.pos.y < this.c.y + 4 : high)) this.goal = 1 - this.goal;
      } else this.k = this.goal > this.k ? min(1, this.k + dt / RIDE) : max(0, this.k - dt / RIDE);
      this.q = HOME + (END - HOME) * sm(this.k); this.y = this.up * sm(this.k);
    }
    if (dt > 0) { this.w = (this.q - q0) / dt; this.vy = (this.y - y0) / dt; } this.place(dt); this.shove(G, dt, on);
  }
  back(dt) { this.v = 0; this.rest = 0; this.dir = -1; this.y = 0; const d = HOME - this.q; this.q += sign(d) * min(abs(d), .5 * dt); }
  // whoever stands in its way is pushed along
  shove(G, dt, on) {
    if (abs(this.w) < .05 && !(this.vy < 0)) return; const H = G.hero, s = sign(this.w), out = (p, i, r) => { const u = i[0], v = i[1], n = this.half[0] + r, k = this.half[1] + r, side = n - abs(u) < k - abs(v); const du = side ? (sign(u) || s) * n - u : 0, dv = side ? 0 : (sign(v) || 1) * k - v; p.x += du * cos(this.q) + dv * sin(this.q); p.z += -du * sin(this.q) + dv * cos(this.q); };
    if (!on && !H.dead && !H.lock && !H.rail && !H.hook) { const i = this.inside(H.pos, .42, 1.5); if (i) { out(H.pos, i, .45); if (abs(this.w) > .2 && G.zones.hill?.on && !(H.inv > 0)) { a.set(H.pos.x - s * cos(this.q), H.pos.y, H.pos.z + s * sin(this.q)); G.hurt(9, a.clone(), 1.6); G.emit('knock', { p: H.pos.clone() }); } } }
    for (const f of G.foes) { if (f.dead || f.gone || f === G.held_) continue; const i = this.inside(f.pos, f.k.r, f.k.h || 1.4); if (!i) continue; out(f.pos, i, f.k.r + .05); if (abs(this.w) > .2 && G.time - (f.bumped ?? -9) > 1.2) { f.bumped = G.time; f.hit(f.k.heavy ? 45 : 80, a.set(f.pos.x - s * cos(this.q), f.pos.y, f.pos.z + s * sin(this.q)).clone(), { push: 7 }); G.emit('knock', { p: f.pos.clone() }); } }
  }
}
const COME = 3.4, FAR = 60;
export default {
  id: 'hill',
  ent(G, e) {
    if (e.k === 'hang') { if (e.id === 'hangA' || e.id === 'hangC') G.done.add('lit:room_' + e.id[4].toLowerCase()); const m = solid('hang:' + e.id, e.boxes, 4), i = S(G).hang.length; m.pos.set(...e.p); G.ph.movers.push(m); S(G).hang.push({ id: e.id, m, p: new V3(...e.p), hook: new V3(...e.hook), sway: e.sway, T: e.T, mode: e.mode, ring: e.ring, t: i * 3.1, ph: i * 1.9, k: 0 }); return true; }
    if (e.k === 'aboard') { G.lostAll = (G.lostAll || 0) + 1; if (!G.found.has(e.id)) { const to = G.lostAt.at?.[e.id], ride = G.lostAt.on?.[e.id], q = { id: e.id, p: new V3(...(to || [])), ride }; G.lost.push(q); if (!to && !ride) S(G).aboard.push({ q, on: e.on, at: new V3(...e.at) }); } return true; }
    if (e.k === 'turn') { S(G).turn = new Turn(G, e); return true; } return false;
  },
  before(G, dt) {
    const h = S(G); for (const o of h.hang) swing(o, G, dt); for (const q of h.aboard) q.q.p.copy(h.hang.find(o => o.id === q.on).m.pos).add(q.at); h.turn?.step(G, dt);
    // Mr Finch: the first time he is called his balloon comes down, and from then on it is there
    const T = state(G), n = T.neighbors.find(n => n.id === 'finch1'), o = T.balloons.find(o => o.id === 'finch'); if (!n || !o) return;
    if (!G.done.has('finch')) n.own ??= { say: () => 'Call the balloon', T: 2.4, pick: () => [{}], step() { G.done.add('finch'); } }; if (G.done.has('finch')) { if (n.st !== 'do') n.own = undefined; if (h.down === 0 && !h.sent) h.down = COME; h.down = min(COME, h.down + dt); } else h.sent = 1;
    if (h.down < COME) { const k = h.down / COME; o.k = o.goal = 0; o.m.on = false; o.m.vel.set(0, 0, 0); o.m.pos.copy(o.a); o.m.pos.y += FAR * (1 - k) ** 2; } else if (!o.m.on) { o.m.on = true; G.emit('balloonhere', { b: o }); }
  },
  // bell, clock, pendulum and windmill go on as in the first level
  make(X) {
    let own = null, G0 = null, day = null, ropes = []; const A = new THREE.Matrix4(), N = new THREE.Matrix4(), t0 = new V3(), M = mat('out vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', COMMON + 'in vec3 vP;out vec4 o;void main(){o=vec4(air(vec3(.012,.014,.02),vP),0.);}'), C = new THREE.CylinderGeometry(.055, .055, 1, 6);
    const find = () => { own = new Map(); for (const m of X.world().chunks) { const n = m.userData.own; if (!n) continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); } }, clean = () => { for (const r of ropes) r.removeFromParent(); ropes = []; };
    const put = n => { for (const o of own.get(n) || own.get('own:' + n) || []) { o.m.matrix.multiplyMatrices(A, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(A); } }, move = (n, x, y, z) => { A.makeTranslation(x, y, z); put(n); };
    const about = (n, c, q, y) => { A.makeRotationY(q).setPosition(c.x, y, c.z).multiply(N.makeTranslation(-c.x, 0, -c.z)); put(n); };
    // a rope from p to q, stretched
    const rope = (i, p, q) => { const r = ropes[i] ??= (() => { const r = new THREE.Mesh(C, M); r.frustumCulled = false; X.R.scene.add(r); return r; })(); t0.copy(q).sub(p); r.position.copy(p).addScaledVector(t0, .5); r.scale.set(1, t0.length(), 1); r.quaternion.setFromUnitVectors(UP, t0.normalize()); };
    return {
      leave() { own = day = null; clean(); }, on: { 'h:swing'() { day?.on['h:swing'](); }, lamps(e) { if (e.id === 'hill') day?.ring(); }, hillcreak(e) { X.snd(e.go ? 'clack' : 'crumple', e.p, .8); }, knock(e) { X.snd('slam', e.p); X.cam.hit(.25); }, balloonhere(e) { X.snd('ding', e.b.m.pos); } },
      tick(dt, G) {
        if (!G) return; if (!own || G0 !== G) { find(); day = town(X); G0 = G; } day.tick(dt); const h = S(G); let i = 0; const p = new V3();
        for (const o of h.hang) { const m = o.m.pos; move(o.id, m.x - o.p.x, m.y - o.p.y, m.z - o.p.z); rope(i++, p.copy(m).setY(m.y + o.ring + .3), o.hook); }
        const t = h.turn; if (t) { about('turn', t.c, t.q, t.y); about('jib', t.c, t.q, 0); const m = t.m.pos; rope(i++, p.copy(m).setY(m.y + t.ring + .3), t0.clone().set(m.x, t.jib, m.z)); }
      },
    };
  },
};
