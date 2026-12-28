// The market. The Stacker catches houses and puts them one on top of the other, and his tower goes crooked. Hob climbs it, by balconies and through kitchens, and puts it straight at three bolts; then three more houses go in underneath while he stands on the roof, and he slides down a rain gutter.
// What stands there is made in bake/dawn_parts/stack.py: { k: 'stack', p: the middle of the lowest floor, pitch, w, d, h }, { k: 'stackpart', id, p, boxes }: houses that move as one, { k: 'stackrail', pts }, { k: 'stacklift' }, { k: 'stacklost' }: Lost Property on the tower, { k: 'stackwho' }: where the two big ones stand.
// All of it is baked as it stands at the end. What the fights up there and the bolts say of themselves is true for a straight tower that is still three houses lower ("low")
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { Rail } from '../../sim/game.js'; import { right, isRight, mild } from '../dawn_rules.js'; import { Folk } from '../../gfx/folk.js'; import { KIND } from '../../sim/foes.js'; import { loudAt } from '../../speech.js'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, Q4 = THREE.Quaternion, { sin, cos, min, max, abs, hypot, PI, random } = Math, DEG = PI / 180, UP = new V3(0, 1, 0), X1 = new V3(1, 0, 0), Z1 = new V3(0, 0, 1), one = new V3(1, 1, 1);
const a = new V3(), b = new V3(), qa = new Q4(), A = new M4(), B = new M4(), sm = (x, y, t) => { const k = min(1, max(0, (t - x) / (y - x))); return k * k * (3 - 2 * k); }, UNDER = ['st2', 'st1', 'st0'];
// where it bends: over which floor (counted while three houses are missing), round which edge, how far
export const LEAN = [{ i: 0, e: [-3.2, 0], ax: Z1, w: 5 * DEG }, { i: 2, e: [3.2, 0], ax: Z1, w: -9 * DEG }, { i: 4, e: [0, -3], ax: X1, w: -9 * DEG }], BENDS = { stA: 1, stB: 2, stC: 3 };
// the end, seconds: he shouts, then one house after the other: it falls into his hands, he claps it down, the tower goes up, it slides in
export const GROW = { first: 3.2, each: 4.6, fall: 1.2, slam: 1.7, down: 2.25, up: 2.4, over: 3.5, in: 3.9, slide: 2.2 }, WHOLE = GROW.first + 3 * GROW.each + GROW.slide;
const LIFT = { v: 6.5, wait: .6, back: 3 };
const solid = (id, boxes, tag) => { const P = [], q = [0, 0, 0]; for (const [x, y, z, w, h, d] of boxes) { P.push(...new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z).toNonIndexed().attributes.position.array); q[0] = max(q[0], abs(x) + w / 2); q[1] = max(q[1], abs(y), abs(y + h)); q[2] = max(q[2], abs(z) + d / 2); } return new Mover(id, q[0] * 2, q[1], q[2] * 2, tag, P); };
const OVER = [new V3(-62, 31, -30), new V3(-83, 30, -61)];
class Tower {
  constructor(G, e) { this.p = new V3(...e.p); this.P = e.pitch; this.w = e.w; this.d = e.d; this.h = e.h; this.parts = {}; this.lost = []; this.who = {}; this.k = [0, 0, 0]; this.g = 0; this.t = -1; this.T = 0; this.shake = 0; this.lean = LEAN.map(() => new M4()); }
  part(G, e) { const m = solid('stack', e.boxes, 4), q = this.parts[e.id] = { id: e.id, m, o: new V3(...e.p), M: new M4(), was: new M4(), D: new M4(), go: false }; m.q = new Q4(); m.has = () => false; m.at = (p, o = new V3()) => q.go ? o.copy(p).applyMatrix4(q.D).sub(p).divideScalar(q.dt) : o.set(0, 0, 0); m.pos.copy(q.o); G.ph.movers.push(m); }
  // straight, or not yet
  bent(G, i) { return !(isRight(G, 'market') || G.done.has('d:stack' + (i + 1))); }
  grown(G) { return isRight(G, 'market') || G.done.has('stack4'); }
  // from "low" to where it is now, for the houses over the first n bends
  now(n, o) { o.makeTranslation(0, this.up, 0); for (let i = 0; i < n; i++) o.multiply(this.lean[i]); return o; }
  init(G) {
    this.ready = true; if (this.grown(G)) { this.g = 3; this.t = WHOLE; } this.rail.off = this.t < WHOLE ? 1e9 : 0; G.rails.push(this.rail);
    this.bolts = LEAN.map((l, i) => { const o = G.valves.find(o => o.id === 'stack' + (i + 1)); if (o && !this.bent(G, i)) { o.k = 1; o.st = 'done'; o.up = 0; G.done.add('d:stack' + (i + 1)); } return { o, p: o.p.clone(), n: i }; });      // each stands on the houses over the bends before it: the second is on the house that it puts straight
    this.bolts[1].n = 2; this.bolts[2].n = 3; for (const [id, n] of [['stack2', 2], ['stack3', 3]]) { const z = G.zones[id]; z.low = z.p.clone(); z.n = n; for (const w of z.waves) for (const e of w || []) e.low = new V3(...e.p); }
  }
  // the state that G.done tells, at once (pictures jump from one to another)
  again(G) {
    if (!this.ready) return; this.first = undefined; this.moved = false; this.t = this.grown(G) ? WHOLE : -1; this.g = this.t < 0 ? 0 : 3; this.rail.off = this.g ? 0 : 1e9; this.onT = 0; this.wide = this.rest = 0;
    for (const b of this.bolts) if (!this.bent(G, b.n < 2 ? 0 : b.n - 1)) { b.o.k = 1; b.o.st = 'done'; b.o.up = 0; }
  }
  step(G, dt) {
    if (!this.ready) this.init(G); const H = G.hero, was = this.g; this.T += dt;
    for (let i = 0; i < 3; i++) { const o = this.bolts[i].o; if (o.k >= 1 && !G.done.has('d:stack' + (i + 1))) { G.done.add('d:stack' + (i + 1)); G.emit('straight', { i, p: o.p.clone() }); } const to = this.bent(G, i) ? o.k * .96 : 1; this.k[i] = this.first === undefined ? to : this.k[i] + (to - this.k[i]) * min(1, dt * 9); }
    this.first = false; this.grow(G, dt); this.up = this.g * this.P;
    // while they pull at it, it trembles
    const pull = i => { const z = i && G.zones['stack' + (i + 1)]; return z?.on && !z.fin ? 1 : 0; };
    LEAN.forEach((l, i) => { const w = l.w * (1 - this.k[i]) + (pull(i) * sin(this.T * 2.3) * .22 * DEG) + this.shake * sin(this.T * 17) * .25 * DEG * (i === 0 ? 1 : 0), y = this.p.y + l.i * this.P - .25; this.lean[i].makeTranslation(this.p.x + l.e[0], y, this.p.z + l.e[1]).multiply(B.makeRotationAxis(l.ax, w)).multiply(B.makeTranslation(-this.p.x - l.e[0], -y, -this.p.z - l.e[1])); }); this.shake = max(0, this.shake - dt * 1.4);
    for (const q of Object.values(this.parts)) {
      q.was.copy(q.M); const n = BENDS[q.id]; if (n) this.now(n, q.M).multiply(B.makeTranslation(0, -3 * this.P, 0)); else this.under(q);
      q.dt = dt; q.go = dt > 0 && this.moved === true && !q.M.equals(q.was) && (n || q.m.on); if (q.go) q.D.copy(q.was).invert().premultiply(q.M); q.m.pos.copy(q.o).applyMatrix4(q.M); q.m.q.setFromRotationMatrix(q.M); q.m.vel.set(0, 0, 0); if (q.go) q.m.at(H.pos, q.m.vel);
    }
    this.moved = true;
    for (const { o, p, n } of this.bolts) { if (n) { o.p.copy(p).applyMatrix4(this.now(n, A)); (o.q ??= new Q4()).setFromRotationMatrix(A); } for (const m of o.pads) if (n) { m.pos.copy(o.p); m.pos.y += .045; (m.q ??= new Q4()).copy(o.q).multiply(qa.setFromAxisAngle(UP, m.yaw)); } }
    for (const l of this.lost) l.q.p.copy(l.p).applyMatrix4(this.parts[l.on].M);
    for (const id of ['stack2', 'stack3']) { const z = G.zones[id]; this.now(z.n, A); z.p.copy(z.low).applyMatrix4(A); if (z.wave < z.waves.length) for (const w of z.waves) for (const e of w || []) e.p = b.copy(e.low).applyMatrix4(A).setY(b.y + .05).toArray(); }
    this.ride(G, dt);
  }
  // number k of the three: in the sky, in his hands, on the ground before him, in its place
  under(q) {
    const k = UNDER.indexOf(q.id), i = 2 - k, t = this.t - GROW.first - k * GROW.each, C = this.who.stacker, dy = (this.g - 3) * this.P; q.m.on = t >= GROW.in; q.off = k > 0 && t < 0; if (t >= GROW.in) { q.M.makeTranslation(0, dy, 0); return; }
    const S = C.now, hold = 8.95 + .25, x = S.x + sin(C.yaw) * .15, z = S.z + cos(C.yaw) * .15, fall = k ? min(1, t / GROW.fall) : 1, y0 = 11.05 + hold + (1 - fall * fall) * 48 - (k ? .5 : .25) * max(0, sin(min(1, (t - GROW.fall) / .45) * PI)), sl = sm(GROW.slam, GROW.down, t), fx = S.x + sin(C.yaw) * 3.9, fz = S.z + cos(C.yaw) * 3.9, s2 = sm(GROW.over - .05, GROW.in, t);
    const px = x + (fx - x) * sm(0, .7, sl) + (this.p.x - fx) * s2, pz = z + (fz - z) * sm(0, .7, sl) + (this.p.z - fz) * s2, py = y0 + (this.p.y - y0) * sl * sl; q.M.makeRotationY((1 - s2) * .12 * sin(this.T * 1.1 + k)); q.M.setPosition(px, py, pz).multiply(B.makeTranslation(-this.p.x, -this.p.y - i * this.P, -this.p.z));
  }
  roof() { return this.p.y + (6 + this.g) * this.P + this.h + .25; }
  grow(G, dt) {
    const H = G.hero, S = this.who.stacker; if (this.t < 0) {
      if (!G.zones.stack3.fin || LEAN.some((l, i) => this.bent(G, i))) return; const on = H.st === 'ground' && H.gnd?.mover === this.parts.stC.m && H.pos.y > this.roof() - .5; this.onT = on ? (this.onT || 0) + dt : 0; if (this.onT > .4) { this.t = 0; G.emit('stackgo', {}); } return;
    }
    if (this.t >= WHOLE) { if (!isRight(G, 'market') && H.st === 'ground' && !H.lock && !H.dead && H.pos.y < 14 && hypot(H.pos.x - this.p.x, H.pos.z - this.p.z) < 60) right(G, 'market', H.pos.clone()); return; }
    const t0 = this.t, t = this.t += dt, at = x => t0 < x && t >= x; let g = 0; for (let k = 0; k < 3; k++) { const u = GROW.first + k * GROW.each; g += sm(u + GROW.up, u + GROW.over, t); for (const n of ['fall', 'slam', 'down', 'up', 'in']) if (at(u + GROW[n])) { if (n === 'in') this.shake = 1; G.emit('stackhouse', { k, n, p: n === 'fall' || n === 'slam' ? a.copy(S.now).setY(20).clone() : this.p.clone() }); } if (at(u - .6)) G.emit('stackcall', { k }); } this.g = g;
    if (at(WHOLE - GROW.slide)) G.emit('stacktop', {}); if (this.t >= WHOLE) { this.g = 3; this.rail.off = 0; G.done.add('stack4'); G.emit('stackslide', { p: this.rail.pt[0].clone() }); }
  }
  // the lift. It goes to the highest terrace he has been on, and to the roof when all is done
  ride(G, dt) {
    const L = this.lift, H = G.hero, m = L.m, on = H.st === 'ground' && H.gnd?.mover === m, z2 = G.zones.stack2, z3 = G.zones.stack3; let y = null;
    if (this.t >= WHOLE) y = this.roof() + .3; else if (this.t < 0 && (z3.on || z3.fin)) y = b.set(this.p.x + 6.4, this.p.y + 4 * this.P, this.p.z + 4.5).applyMatrix4(this.now(3, A)).y; else if (this.t < 0 && (z2.on || z2.fin)) y = b.set(this.p.x + 4.5, this.p.y + 2 * this.P, this.p.z + 6.4).applyMatrix4(this.now(2, A)).y;
    L.able = y !== null; const top = y ?? L.y0, up = L.goal ? top : L.y0, y0 = m.pos.y; if (!L.able) L.goal = 0; L.t = on && !L.rode ? L.t + dt : 0; if (!on) L.rode = false; if (abs(y0 - up) < .02) { if (L.able && L.t > LIFT.wait) { L.goal = 1 - L.goal; L.rode = true; G.emit('stacklift', { p: m.pos.clone() }); } else if (L.goal && !on && (L.idle = (L.idle || 0) + dt) > LIFT.back && !(hypot(H.pos.x - m.pos.x, H.pos.z - m.pos.z) < 5 && abs(H.pos.y - m.pos.y) < 3)) { L.goal = 0; L.idle = 0; } } else L.idle = 0;
    const v = min(LIFT.v, abs(up - y0) * 2.4 + .25) * dt, s = max(-v, min(v, up - y0)); m.pos.y = y0 + s; m.vel.set(0, dt > 0 ? s / dt : 0, 0);
  }
  // is he up there? Where things on his floor stood when the light was baked, into M
  air(p, M) { const q = this.spot(p); if (q.i < 0 || q.i === 0 && q.y < .9 || max(abs(q.x), abs(q.z)) > 8) return null; M.copy(this.parts[q.id].M).invert(); return q; }
  // the camera, while nobody turns it. Jammed between a wall and his back it swings out over the railing; it looks to where the slide will be; as long as he stands still up there while the tower grows, the picture is taken from over the square (over)
  eye(cam, H, q, dt) {
    const top = q && this.t >= 0 && this.t < WHOLE + 3 && H.pos.y > this.roof() - .6 && cam.free > .5 && !H.rail, last = this.t > WHOLE - GROW.slide - 1.4; if (top || this.off) { const want = top && last ? 1.5 : 1; cam.far += (want - cam.far) * (1 - Math.exp(-3 * dt)); this.off = top || abs(cam.far - 1) > .01; if (!this.off) cam.far = 1; }
    this.rest = top && hypot(H.vel.x, H.vel.z) < .6 && H.st === 'ground' ? (this.rest || 0) + dt : 0; this.wide = min(1, max(0, (this.wide || 0) + (this.rest > .8 && !last ? dt / 1.6 : -dt / 1.1)));
    if (!q || cam.free < .5 || H.turn || H.rail) return; const to = (yaw, k) => { cam.yaw += Math.atan2(sin(yaw - cam.yaw), cos(yaw - cam.yaw)) * (1 - Math.exp(-k * dt)); };
    if (this.t >= 0 && H.pos.y > this.roof() - .6) { if (top) { const r = this.rail.pt[min(8, this.rail.pt.length - 1)]; to(Math.atan2(r.x - H.pos.x, r.z - H.pos.z), 1.8); cam.pitch += (.16 - cam.pitch) * (1 - Math.exp(-1.8 * dt)); } return; }
    const ox = max(0, abs(q.x) - this.w / 2), oz = max(0, abs(q.z) - this.d / 2); this.jam = (ox || oz) && cam.cur < 2.8 ? .7 : max(0, (this.jam || 0) - dt); if (!(ox || oz) || !this.jam) return;
    const yaw = Math.atan2(ox > oz ? -Math.sign(q.x) : 0, ox > oz ? 0 : -Math.sign(q.z)), d = Math.atan2(sin(yaw - cam.yaw), cos(yaw - cam.yaw)), over = abs(d) - .7; if (over > 0) to(cam.yaw + Math.sign(d) * over, 3.2);
  }
  // from over the square: the whole tower, him on top, the Stacker at its foot and every house that comes down. C: what the picture is taken with, already where the game's camera is
  over(C) { if (!this.wide) return; const k = sm(0, 1, this.wide); qa.setFromRotationMatrix(B.lookAt(OVER[0], OVER[1], UP)); C.position.lerp(OVER[0], k); C.quaternion.slerp(qa, k); C.updateMatrixWorld(); C.matrixWorldInverse.copy(C.matrixWorld).invert(); }
  // on which floor he is, counted while three are missing, and where on it
  spot(p) { for (const [id, n] of [['stC', 3], ['stB', 2], ['stA', 1]]) { a.copy(p).applyMatrix4(this.now(n, A).invert()).sub(this.p); const i = Math.floor((a.y + .5) / this.P); if (i >= { stA: 0, stB: 2, stC: 4 }[id]) return { i, x: a.x, y: a.y - i * this.P, z: a.z, id }; } return { i: -1, x: 0, y: 0, z: 0 }; }
}
// ---------------------------------------------------------------- people on the tower: who, on which part, x, height over the lowest floor of the tower as built (in houses), z, which way, what they do
const FOLK = [['local', 'stB', -1.85, 5, 1.62, 180, 'sit', 'm_3'], ['child', 'stB', -3.0 + .1, 5, .1, 90, 'sit'], ['baker', 'stB', 1.5, 5, -1.5, 100, 'chat'], ['elder', 'stC', -.4, 7, -.6, 30, 'chat', 'm_7'], ['child', 'stC', 1.3, 7, 1.9, -150, 'chat', 'm_8'], ['singer', 'stA', 4.2, 4, -.6, 80, 'chat'], ['fisher', 'stB', -4.2, 6, 0, -70, 'chat'], ['elder', 'stC', .2, 8, 3.9, 10, 'chat'], ['local', 'stC', -4.2, 9, 1., -80, 'chat']];
export default {
  id: 'stack',
  ent(G, e) {
    if (!/^stack/.test(e.k)) return false; const S = G.stack;
    if (e.k === 'stack') G.stack = new Tower(G, e); else if (e.k === 'stackpart') S.part(G, e); else if (e.k === 'stackrail') S.rail = Object.assign(new Rail(e.pts, 'gutter'), { free: 1 }); else if (e.k === 'stacklift') { const m = new Mover('stacklift', ...e.size, 4); m.pos.set(...e.p); m.has = () => false; G.ph.movers.push(m); S.lift = { m, y0: e.p[1], goal: 0, t: 0 }; }
    else if (e.k === 'stacklost') { G.lostAll = (G.lostAll || 0) + 1; if (!G.found.has(e.id)) { const q = { id: e.id, p: new V3(...e.p) }; G.lost.push(q); S.lost.push({ q, on: e.on, p: q.p.clone() }); } }
    else if (e.k === 'stackwho') { const m = new Mover('big', 2.6, 6.5, 2.2, 4), p = new V3(...e.p); m.has = () => false; m.pos.copy(p).y += 6.5; m.yaw = (e.a || 0) * DEG; G.ph.movers.push(m); S.who[e.who] = { m, p, now: p.clone(), to: e.to && new V3(...e.to), yaw: m.yaw, yaw0: m.yaw }; } return true;
  },
  // the two fights up there begin when he stands on the terrace, one after the other
  held(G, z) { const S = G.stack; if (!S || z.id !== 'stack2' && z.id !== 'stack3') return false; if (isRight(G, 'market') || S.bent(G, z.id === 'stack2' ? 0 : 1) || G.hero.st !== 'ground') return true; const q = S.spot(G.hero.pos); return z.id === 'stack2' ? !(q.i === 2 && q.z > 3.3) : !(q.i === 4 && q.x > 3.5); },
  before(G, dt) {
    const S = G.stack; if (!S) return; const C = S.who.stacker, k = isRight(G, 'market') || S.t > WHOLE ? 1 : sm(0, GROW.first - .4, S.t); C.now.lerpVectors(C.p, C.to, k); C.v = S.t > 0 && k < 1 ? C.p.distanceTo(C.to) / (GROW.first - .4) : 0; C.yaw = C.yaw0 + (-PI / 2 - C.yaw0) * sm(0, .8, k); C.m.pos.copy(C.now).y += 6.5; C.m.yaw = C.yaw;
    S.step(G, dt);
  },
  // who is thrown off up there does not come back
  after(G) { const z = G.fight; if (z?.low) for (const f of G.foes) if (!f.dead && f.zone === z && f.pos.y < z.p.y - 3.2) f.die({ quiet: true }); },
  talk: {
    m_1: [['stacker', 'Oh no, that one\'s crooked. Hob, could you push it, please?']], m_2: [['auction', 'A pink house with a cat in the window! Who\'s missing a pink house?']], m_3: [['local', 'Come in, come in! Mind the butter, it keeps sliding down the table!']], m_4: [['stacker', 'That\'s the highest one I\'ve ever made. Can we leave it like this until Sunday?']],
    m_5: [['stacker', 'Oh, that\'s much better, thank you! But now the next one up is crooked.']], m_6: [['dennis', 'Those little robots are pulling the houses crooked!'], ['hob', 'Then we\'d better stop them.']], m_7: [['elder', 'Have you seen my egg? It rolled out of the door when the house tipped over.']], m_8: [['child', 'The whole house moved! Can you do it again?']], m_9: [['stacker', 'Hold on tight up there! I\'ve got three more to put underneath!']],
    m_10: [['auction', 'A blue house with a very wet umbrella! Does anybody know this umbrella?']], m_11: [['auction', 'And a green house with a tuba in the bath! I think we all know whose that is.']], m_12: [['dennis', 'Look, Hob! There\'s a slide that goes all the way down!']],
  },
  lend: ['hall_models.bin', 'cloud_models.bin'],
  make(X) {
    const { R, U, snd, v } = X; let own = null, G0 = null, big = {}, folk = [], gear = null, ropes = [], T = 0; const fake = { fight: null, quiet: true, done: new Set() }, W = { door: () => null }, qe = new Q4(), line = mat('out vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', COMMON + 'in vec3 vP;out vec4 o;void main(){o=vec4(air(vec3(.05,.045,.04),vP),0.);}'), stick = new THREE.CylinderGeometry(.03, .03, 1, 6);
    const once = (id, t = 0) => { const G = X.G; if (!G.said.has(id)) { G.said.add(id); G.later.push([t, () => X.say(id)]); } };
    const find = () => { own = new Map(); for (const m of X.world().chunks) { const n = m.userData.own?.replace('own:', ''); if (!n?.startsWith('st')) continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); } };
    const put = (n, M) => { for (const o of own.get(n) || []) { o.m.matrix.multiplyMatrices(M, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(M); } };
    const rope = (i, p, q) => { const r = ropes[i] ??= (() => { const r = new THREE.Mesh(stick, line); r.frustumCulled = false; R.scene.add(r); return r; })(); r.visible = !!p; if (!p) return; b.copy(q).sub(p); r.position.copy(p).addScaledVector(b, .5); r.scale.set(1, b.length(), 1); r.quaternion.setFromUnitVectors(UP, b.normalize()); };
    // the two big ones: the bodies they fought in, without a fight
    const giant = (n, C) => { if (big[n]) return big[n]; const f = { t: n, seed: n === 'auction' ? 1.7 : .4, pos: C.now.clone(), yaw: C.yaw, vel: v(), mid: v(), home: C.now.clone(), st: 'enter', s: 0, k: KIND[n], hp: 1, max: 1, phase: 0, moveV: 0, gnd: true, stag: 0, flash: 0, slow: 0, holds: true, talk: 0 }, g = new X.FoeGfx(R, f); g.in = 1; return big[n] = { f, g }; };
    const loud = n => { const sp = X.ui.who === n && X.ui.sp; return sp ? sp.loud ? loudAt(sp, sp.t + .03) : sp.n < sp.text.length ? .5 + .5 * sin(T * 24) : 0 : 0; }, turnTo = (f, st) => { if (f.st !== st) { f.st = st; f.s = 0; f.did = 0; } };
    function giants(dt, G, S) {
      const cam = R.cam.position; for (const n of ['stacker', 'auction']) {
        const C = S.who[n], far = C.now.distanceTo(cam) > 170, { f, g } = giant(n, C); g.B.on = !far; if (far) { if (g.boss?.box) g.boss.box.on = false; continue; } f.pos.copy(C.now); f.yaw = C.yaw; f.s += dt; f.jaw = f.talk = loud(n); f.mid.copy(f.pos).y += f.k.mid; f.vel.set(0, 0, 0);
        if (n === 'stacker') {      // a house over his head, a clap, hands behind his back again
          const t = S.t - GROW.first, k = Math.floor(t / GROW.each), u = t - k * GROW.each, box = f.box ??= { p: v(), yaw: 0, st: 'held', m: new M4() }; box.p.set(f.pos.x + sin(f.yaw) * 3.6, f.pos.y, f.pos.z + cos(f.yaw) * 3.6); box.yaw = f.yaw; box.st = 'held'; f.mark = null;
          if (S.t >= WHOLE - GROW.slide) { f.box = null; turnTo(f, f.st === 'enter' || (S.top = (S.top || 0) + dt) > 2.4 ? 'enter' : 'roar'); } else if (t < 0) turnTo(f, 'aim'); else if (u < GROW.slam) turnTo(f, 'aim'); else if (u < GROW.over + .2) { turnTo(f, 'slam'); if (f.s > .5) box.st = 'down'; } else turnTo(f, k < 2 ? 'lift' : 'enter');
          if (f.st === 'lift') f.box = null; f.phase = 0; g.step(dt, X.fx, { ...mild(G), emit(k, e) { if (k === 'thud') X.cam.hit(.08 * max(0, 1 - e.p.distanceTo(cam) / 30)); } }); g.boss.box.on = false; g.boss.parcel.on = false;
        } else { if (f.st === 'gavel' && f.s > 2.2) turnTo(f, 'enter'); g.step(dt, X.fx, mild(G)); }
      }
    }
    // people. Where they stand moves with the houses; they stand upright all the same
    function people(dt, G, S) {
      fake.hero = G.hero; const cam = R.cam.position; if (!folk.length) for (const [who, on, x, i, z, yaw, act, id] of FOLK) if (X.models[who]) { const p = v(S.p.x + x, S.p.y + i * S.P, S.p.z + z), g = new Folk(R, { who, p: p.toArray(), a: yaw, act, seat: .46 }, G); folk.push({ g, on, p, id, who, k: 0 }); }
      for (const q of folk) { const g = q.g; a.copy(q.p).applyMatrix4(S.parts[q.on].M); g.h.pos.add(b.copy(a).sub(q.at ??= a.clone())); q.at.copy(a); g.home.copy(a); if (g.act === 'sit') g.h.pos.copy(a); else g.h.pos.y = a.y; const sp = q.id && X.ui.who === q.who && X.ui.sp; g.step(dt, fake, W, cam); if (sp) g.g.line('me', sp); else if (q.sp) g.g.line(null, null); q.sp = !!sp; }
    }
    return {
      who: { stacker: o => big.stacker?.g.B.on ? big.stacker.g.B.at('cab', o) : X.G?.stack ? o.copy(X.G.stack.who.stacker.now).setY(18) : o, auction: o => X.G?.stack ? o.copy(X.G.stack.who.auction.now).setY(16) : o, tower: o => X.G?.stack ? o.copy(X.G.stack.p) : o },
      on: {
        won({ z }) { if (z.id === 'market') once('m_1', .8); }, zone({ z }) { if (z?.id === 'stack2') once('m_6', .6); },
        straight({ i, p }) { snd('ding', p); snd('crumple', p); X.cam.hit(.5); X.fx.puff(p, 14, '#d6cbb6', .6, 3, .7); if (i === 0) once('m_5', .6); if (X.town?.crowd) X.town.crowd.joy = 4; },
        stacklift({ p }) { snd('clack', p, .7); }, stackgo() { once('m_9', .1); X.cam.hit(.2); }, stackcall({ k }) { once(['m_2', 'm_10', 'm_11'][k], k ? 0 : .3); },
        stackhouse({ k, n, p }) { const S = X.G.stack, A_ = big.auction?.f; if (n === 'fall' && k) { snd('slam', p, .7); X.cam.hit(.25); } if (n === 'slam') snd('whoosh', p); if (n === 'down') { snd('slam', p); X.cam.hit(.5); if (A_) { A_.words = [0, .35, .7]; A_.st = 'gavel'; A_.s = 0; } } if (n === 'up') { snd('whoosh', X.G.hero.pos, .8); X.fx.puff(p, 26, '#d6cbb6', 1, 6, .9); } if (n === 'in') { snd('boom', p, .5); X.cam.hit(.6); X.fx.puff(p, 20, '#d6cbb6', .9, 5, .9); } },
        stacktop() { once('m_4', .2); if (X.town?.crowd) X.town.crowd.joy = 9; }, stackslide({ p }) { snd('ding', p); once('m_12', 3.2); X.fx.ringUp(p.clone(), 2, '#5fd8ff', .8); },
      },
      reset() { X.G?.stack?.again(X.G); for (const q of folk) q.at = null; }, leave() { U.uAirBox.value.set(0, 0, 0, 0); own = null; for (const k in big) big[k].g.dispose?.(); big = {}; for (const q of folk) q.g.dispose(); folk = []; for (const r of ropes) r.removeFromParent(); ropes = []; for (const k in gear || {}) gear[k].dispose(); gear = null; },
      tick(dt, G) {
        const S = G?.stack; if (!S?.moved) return; T += dt; if (!own || G0 !== G) { find(); G0 = G; for (const q of folk) q.at = null; } gear ??= { tug: new X.Gear(R, 'tug', 1), butter: new X.Gear(R, 'butter', 1), egg: new X.Gear(R, 'egg', 1) };
        for (const [n, q] of Object.entries(S.parts)) { if (q.off) A.makeTranslation(0, -400, 0); else A.copy(q.M); put(n, A); }
        put('stSlide', A.makeTranslation(0, S.t >= WHOLE ? 0 : S.t > WHOLE - GROW.slide ? 40 * (1 - sm(WHOLE - GROW.slide, WHOLE, S.t)) : -400, 0)); const L = S.lift, m = L.m.pos; put('stLift', A.makeTranslation(0, m.y - L.y0, 0));
        // what the lift hangs from, the ropes they pull at the houses with, the butter, the egg
        for (const k in gear) gear[k].begin(); const y = 66 + sin(T * .6) * .15; gear.tug.add(A.compose(a.set(m.x, y, m.z), qe.setFromAxisAngle(UP, .7), one)); rope(0, v(m.x, m.y + 4.4, m.z), v(m.x, y, m.z)); let i = 1;
        for (const f of G.foes) if (!f.dead && f.t === 'drone' && f.zone?.low && i < 4) { const n = f.zone.n, id = n === 2 ? 'stB' : 'stC'; rope(i++, v(S.p.x + (n === 2 ? 3.1 : 1.6 * (i - 2.5)), S.p.y + (n === 2 ? 6.9 : 8.9) * S.P, S.p.z + (n === 2 ? 1.6 * (i - 2.5) : -2.9)).applyMatrix4(S.parts[id].M), f.mid.clone()); } for (; i < 4; i++) rope(i);
        // it slides down the table, and somebody pushes it up again
        const u = T % 5, k1 = 1 - S.k[1], s = k1 * (u < 1.6 ? sm(.4, 1.6, u) ** 2 : 1 - sm(3.2, 4.6, u)), e = S.parts.stB.M; gear.butter.add(A.copy(e).multiply(B.makeTranslation(S.p.x - 2.25 + s * .95, S.p.y + 5 * S.P + .776, S.p.z + .25))); gear.egg.add(A.copy(S.parts.stC.M).multiply(B.makeTranslation(S.p.x + 4.4, S.p.y + 7 * S.P + .07, S.p.z - 4.1 + .3 * sin(T * .8)))); for (const k in gear) gear[k].end();
        const at = S.air(G.hero.pos, U.uAirM.value); U.uAirBox.value.set(S.p.x, S.p.z, at ? 9 : 0, 0); if (X.mode === 'play') { S.eye(X.cam, G.hero, at, dt); S.over(R.cam); }
        giants(dt, G, S); people(dt, G, S);
        const q = X.mode === 'play' && !G.fight ? S.spot(G.hero.pos) : null; if (q && G.hero.st === 'ground' && S.t < 0) { const in_ = abs(q.x) < 3 && abs(q.z) < 2.8; if (q.i === 2 && in_ && q.y < 2.5) once('m_3'); if (q.i === 4 && in_ && q.y < 2.5) { once('m_7'); } if (q.i === 4 && !S.bent(G, 2)) once('m_8', 1.2); if (q.i === 2 && !S.bent(G, 1)) G.said.add('m_3'); }
      },
    };
  },
};
