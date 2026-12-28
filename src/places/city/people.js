// The people of the city who want something, and those who sell something. Who they are and what they say: people_talk.js. What stands around them: bake/city_parts/people.py
import * as THREE from 'three'; import { CAST, ERRANDS, SELLERS, PAPER } from './people_talk.js'; import { tell, him } from './overhear.js'; import { Round } from '../city_life.js'; import { Fauna } from '../city_fauna.js';
const V3 = THREE.Vector3, { sin, cos, PI, min, max, abs, hypot, atan2, floor, random } = Math, wrap = d => atan2(sin(d), cos(d)), RAD = PI / 180, Y = 4.16, SAND = 4.1, OFF = 1e9;
// [x, y, z, looks at (degrees), what he does]
const AT = {
  poppy: [-150, Y, 14, 180, 'talk'], plum: [159, Y, 36.5, 270, 'talk'], pickle: [172.6, 52, 24.2, -60, 'stand'], penny: [173.6, 52, 25.4, -90, 'stand'], cook: [263.3, Y, -262, 270, 'talk'], reed: [215, SAND, 340, 0, 'sit'], lola: [-30, 4.55, 343.3, 0, 'stand'], moss: [72, Y, 81, 60, 'talk'], rudi: [99.6, 4, 94.6, 0, 'talk'], hatter: [301, Y, -203, 180, 'talk'],
  news: [139, Y, 85, 90, 'talk'], noodles: [205, Y, 125.8, 180, 'talk'], tea: [161, Y, -15.5, 0, 'talk'], ice: [18, SAND, 323.4, 180, 'talk'], balloon: [101.2, Y, 216.5, 180, 'stand'],
};
const FACES = ['child', 'singer', 'local', 'clerk', 'keeper', 'elder', 'baker', 'sailor', 'waiter'];      // as dev/face-city.mjs draws them
const DOG = [-161.5, 23.4, 38], BAR = [22, Y, 193], REST = [60, SAND, 352], LAMPS = [[-34.6, SAND, 345.4, 128], [-25.4, SAND, 345.4, 232], [-30, SAND, 348.6, 180]], STALL = [98.5, 29.15], CANAL = 105, HALF = 7, RAMP = 103.25, WASH = 300, HOT = 60, FLEE = 14, COL = '#ffd36a';
export const ORDER = ['dog', 'keys', 'pigeons', 'lights', 'beach', 'hat', 'soup', 'jump'], OWNER = { dog: 'poppy', keys: 'plum', soup: 'cook', lights: 'lola', pigeons: 'moss', beach: 'waiter', jump: 'rudi', hat: 'hatter' };
const AFTER = { ...OWNER, soup: 'reed' };
// somebody who goes where Hob went. He remembers the way, and jumps where Hob jumped
export class Tail {
  constructor(p, gap, v) { this.x = p[0]; this.y = p[1]; this.z = p[2]; this.gap = gap; this.most = v; this.v = 0; this.yaw = 0; this.L = []; this.hop = null; }
  step(dt, H, B) {
    const p = B?.rider ? B.pos : H.pos, firm = B?.rider ? !B.up : H.st === 'ground', l = this.L.at(-1) || this; if (firm && hypot(p.x - l.x, p.y - l.y, p.z - l.z) > .5) this.L.push({ x: p.x, y: B?.rider ? max(p.y, B.ground ?? 0) : p.y, z: p.z }); let left = 0, q = this; for (const n of this.L) { left += hypot(n.x - q.x, n.z - q.z); q = n; }
    const h = this.hop; if (h) { h.t = min(1, h.t + dt / h.s); this.x = h.a.x + (h.b.x - h.a.x) * h.t; this.z = h.a.z + (h.b.z - h.a.z) * h.t; this.y = h.a.y + (h.b.y - h.a.y) * h.t * (h.b.y < h.a.y ? h.t : 1) + sin(h.t * PI) * h.h; if (h.t >= 1) { this.y = h.b.y; this.hop = null; } return left; }
    const to = left > this.gap ? min(this.most * (left > 45 ? 1.7 : 1), 1 + (left - this.gap) * 2.4) : 0; this.v += (to - this.v) * min(1, dt * 7); let go = this.v * dt; while (go > 0 && this.L.length && left > this.gap * .9) { const n = this.L[0], dx = n.x - this.x, dz = n.z - this.z, d = hypot(dx, dz), up = n.y - this.y; if (d > .02) this.yaw += wrap(atan2(dx, dz) - this.yaw) * min(1, dt * 10); if (d > 1.7 || abs(up) > .75) { this.L.shift(); this.hop = { a: { x: this.x, y: this.y, z: this.z }, b: n, t: 0, s: max(.25, min(1.6, hypot(d, up) / 13)), h: up > 0 ? .8 : min(1.6, d * .15) }; return left; } if (d <= go) { this.x = n.x; this.y = n.y; this.z = n.z; go -= d; left -= d; this.L.shift(); } else { this.x += dx / d * go; this.z += dz / d * go; this.y += up * go / d; left -= go; go = 0; } } return left;
  }
}
const start = G => {
  for (const q of [...['reed', 'ice'].map(k => AT[k]), ...LAMPS, REST]) { const h = G.ph.ray(new V3(q[0], 9, q[2]), new V3(0, -1, 0), 9); if (h) q[1] = h.p.y; }      // how high the sand lies there
  const S = G.city, L = S.life;
  // the ramp goes over the cars, but not over a bus, and whoever walks round the market passes in front of it
  const lp = L.loops.reduce((a, b) => hypot(a.x - RAMP, a.z - 50) < hypot(b.x - RAMP, b.z - 50) ? a : b); for (const c of lp.C) if (c.kind === 'bus' || c.kind === 'van') { c.kind = 'sport'; c.half = 2.1; } const wide = new Map(); for (const w of L.walk) { const q = w.P; if (hypot(q.x - lp.x, q.z - lp.z) > 1) continue; if (!wide.has(q)) wide.set(q, new Round(q.x, q.z - 4.2, q.a, q.b - 4.2, q.r)); w.P = wide.get(q); } for (const o of L.talk) if (abs(o.x - RAMP) < 3 && o.z > 76 && o.z < 98) for (const p of o.pair?.who || [o]) if (abs(p.x - RAMP) < 8) p.x += 9;
  const P = S.people = { by: {}, off: {}, lamps: [0, 0, 0], cat: null, fear: 0, tip: null, call: {}, said: {}, mute: 0, t: 0, up: new Map(), seen: 0 };
  for (const k in AT) { const [x, y, z, a, clip] = AT[k], small = CAST[k][1] === 'child'; P.by[k] = { who: CAST[k][1], x, y, z, yaw: a * RAD, clip, off: (k.length * .37 + x * .013) % 1, size: small ? .82 : 1, tint: [1, 1, 1], mine: k }; L.talk.push(P.by[k]); }
  // the sock seller is one of those behind the stalls: he leaves his talk to the others
  const q = L.talk.filter(o => !o.mine && hypot(o.x - STALL[0], o.z - STALL[1]) < 2)[0]; if (q) { for (const o of q.pair?.who || L.talk.filter(o => o.pair?.who.includes(q)).flatMap(o => o.pair.who)) o.pair = null; for (const o of L.talk) if (o.pair?.who.includes(q)) o.pair = null; Object.assign(q, { mine: 'sock', who: 'local', size: .97 }); P.by.sock = q; }
  P.by.waiter = { who: null, size: .9, x: BAR[0], y: BAR[1], z: BAR[2], yaw: -PI / 2 }; P.cat = { P: new Round(296, -162, 37, 44, 2.2), s: 40, to: 40, x: 0, z: 0, yaw: 0, v: 0, ph: 0, col: [.96, .94, .90], size: 1.15, face: 1 }; place(P.cat);
  P.dog = new Tail(DOG, 2, 9.5); P.waiter = new Tail(BAR, 2.6, 10); const D = G.done, done = id => D.has('e:' + id); if (done('lights')) crowd(G, P); if (done('beach')) Object.assign(P.waiter, { x: REST[0], y: REST[1], z: REST[2], yaw: 0 }); if (done('dog')) home(P); if (done('keys')) gone(L, P); if (done('lights')) P.lamps = [1, 1, 1]; if (done('jump')) P.jump = 0; return P;
};
const o = {}, place = c => { c.P.at(c.s, -4.3, o); c.x = o.x; c.z = o.z; c.way = o.yaw; }, home = P => { P.walk = 0; }, gone = (L, P) => { for (const k of ['pickle', 'penny']) { const i = L.talk.indexOf(P.by[k]); if (i >= 0) L.talk.splice(i, 1); } };
// those who come to hear her
const crowd = (G, P) => { const K = ['local', 'clerk', 'sailor', 'baker', 'elder', 'child', 'fisher', 'singer', 'keeper']; for (let i = 0; i < 14; i++) { const r = 7.6 + (i % 2) * 1.5, a = (-46 + i * 7.2) * RAD, x = AT.lola[0] + sin(a) * r, z = AT.lola[2] + cos(a) * r, c = K[i * 5 % 9]; G.city.life.talk.push({ who: c, x, y: G.ph.ray(new V3(x, 9, z), new V3(0, -1, 0), 9)?.p.y ?? SAND, z, yaw: a + PI, clip: i % 3 ? 'stand' : 'talk', off: i * .37 % 1, size: c === 'child' ? .8 : .97, tint: [1 - i % 3 * .05, .95 + i % 2 * .08, 1], mine: 'fan' }); } P.by.lola.clip = 'talk'; };
const say = (G, P, id) => { P.mute = 5 + (ERRANDS[id.split('_')[0]]?.[id.split('_')[1]]?.length || 1) * 1.5; G.emit('say', { id }); }, asked = (G, id) => G.done.has('a:' + id), done = (G, id) => G.done.has('e:' + id);
const ask = (G, P, id) => { G.done.add('a:' + id); say(G, P, id + '_ask'); G.emit('asked', { id }); }, finish = (G, P, id) => { const H = G.hero; G.done.add('a:' + id); G.done.add('e:' + id); if (P.tip?.id === id) P.tip = null; say(G, P, id + '_end'); G.pay(H.pos.clone().setY(H.pos.y + .6), WASH); G.emit('errand', { id, p: H.pos.clone() }); };
const bubble = (G, P, L) => tell(G.city, L.map(l => [CAST[l[0]]?.[1] || l[0], l[1], l[0]]), L.map(l => P.by[l[0]] || him(G)));
const near = (H, q, r, h = 2.4) => { const x = q.x ?? q[0], y = q.y ?? q[1], z = q.z ?? q[2]; return abs(H.pos.y - y) < h && hypot(H.pos.x - x, H.pos.z - z) < r; };
// what a started errand leads to: a light stands there
export function marks(G, P) {
  const L = [], on = id => asked(G, id) && !done(G, id); if (on('dog')) P.dog.on ? L.push([P.by.poppy, 'dog']) : L.push([P.dog, 'dog']); if (on('keys')) L.push([P.by.pickle, 'keys']); if (on('soup')) L.push([P.soup > 0 ? P.by.reed : P.by.cook, 'soup']); if (on('lights')) LAMPS.forEach((l, i) => P.lamps[i] || L.push([{ x: l[0], y: l[1], z: l[2] }, 'lights'])); if (on('beach')) L.push([{ x: REST[0], y: REST[1], z: REST[2] }, 'beach']); if (on('hat')) L.push([P.cat, 'hat']); if (P.tip) L.push([P.by[OWNER[P.tip.id]], P.tip.id]); return L;
}
const DO = {
  dog(G, P, H, dt) {
    const d = P.dog; if (!d.on) { if (near(H, d, 3.4)) { G.done.add('a:dog'); say(G, P, 'dog_found'); d.on = true; d.L = []; } else d.yaw += wrap(atan2(H.pos.x - d.x, H.pos.z - d.z) - d.yaw) * min(1, dt * 2) * (near(H, d, 20, 6) ? 1 : 0); return; }
    d.step(dt, H, G.city.board); if (near(H, P.by.poppy, 5) && hypot(d.x - H.pos.x, d.z - H.pos.z) < 9) { finish(G, P, 'dog'); d.on = false; home(P); }
  },
  keys(G, P, H) { if (near(H, P.by.pickle, 3.4)) { finish(G, P, 'keys'); P.by.penny.clip = P.by.pickle.clip = 'talk'; } },
  soup(G, P, H, dt) {
    if (P.soup > 0) { if (P.left || (P.left = !near(H, P.by.cook, 7, 6))) P.soup -= dt; if (near(H, P.by.reed, 3.6)) { P.soup = 0; finish(G, P, 'soup'); } else if (P.soup <= 0) { P.soup = 0; say(G, P, 'soup_late'); G.emit('cold', {}); } return; }
    if (near(H, P.by.cook, 3.4) && P.mute <= 0) { P.soup = HOT; P.left = false; say(G, P, 'soup_again'); }
  },
  lights(G, P, H) {
    LAMPS.forEach((l, i) => { if (P.lamps[i]) return; const q = G.crank?.p, hit = H.m && H.m.t > .08 && near(H, l, 2.1) || q && hypot(q.x - l[0], q.z - l[2]) < 1.3 && abs(q.y - l[1] - 1) < 1.6; if (!hit) return; P.lamps[i] = 1; G.emit('lamp', { p: { x: l[0], y: l[1] + 1.2, z: l[2] } }); if (P.lamps.every(Boolean)) { finish(G, P, 'lights'); crowd(G, P); } });
  },
  pigeons(G, P, H) {
    for (const f of G.city.fauna.birds) { const was = P.up.get(f) || 0; P.up.set(f, f.up); if (!(f.up > 0 && !was) || hypot(f.x - AT.moss[0], f.z - AT.moss[2]) > 75 || !asked(G, 'pigeons')) continue; const n = P.birds = (P.birds || 0) + 1; if (n > 2) finish(G, P, 'pigeons'); else say(G, P, n > 1 ? 'pigeons_two' : 'pigeons_one'); }
  },
  beach(G, P, H, dt) {
    const w = P.waiter; w.step(dt, H, G.city.board); if (!P.fast && hypot(H.vel.x, H.vel.z) > 9 && P.mute <= 0) { P.fast = true; say(G, P, 'beach_on'); } if (w.z > 326 && near(H, w, 12, 4)) { finish(G, P, 'beach'); w.L = []; w.rest = true; }
  },
  jump(G, P, H) {
    const B = G.city.board; if (!B) return; if (!B.rider) { P.fly = null; return; } if (B.up && !P.fly) { P.fly = { z: B.pos.z, x: B.pos.x }; if (B.v > 14 && abs(B.pos.x - RAMP) < 3.2 && B.pos.z > 95 && B.pos.z < 99 && B.vel.z > 0) B.vel.y = max(6.5, min(11, B.vel.y)); }      // the ramp throws him up, the same with a jump or without
     const f = P.fly; if (!f) return; const side = z => z < CANAL - HALF + 1.2 ? -1 : z > CANAL + HALF ? 1 : 0; if (B.pos.y < 2) { P.fly = null; if (abs(f.x - AT.rudi[0]) < 30 && side(f.z)) { P.wet = true; } return; } if (B.up) return; P.fly = null; if (side(f.z) && side(B.pos.z) === -side(f.z) && abs(B.pos.x - AT.rudi[0]) < 30) { finish(G, P, 'jump'); P.jump = 0; }
  },
  hat(G, P, H, dt) {
    const c = P.cat, d = hypot(H.pos.x - c.x, H.pos.z - c.z), v = G.city.board?.rider ? 9 : hypot(H.vel.x, H.vel.z) + (H.st === 'ground' ? 0 : 3); if (c.run && abs(c.to - c.s) > .5 || abs(H.pos.y - Y) > 2) return; P.fear = max(0, min(1.2, P.fear + dt * (d < 7.5 && v > 2.6 ? (v - 2.2) * .8 * (1.5 - d / 7.5) : -.45)));
    if (P.fear > 1) { P.fear = 0; const a = c.P.at(c.s + 3, -4.3, {}); c.to = c.s + (hypot(a.x - H.pos.x, a.z - H.pos.z) > d ? 1 : -1) * FLEE; c.run = true; if (P.mute <= 0 && !(P.shy > G.time)) { P.shy = G.time + 14; say(G, P, 'hat_again'); } G.emit('meow', { p: { x: c.x, y: Y, z: c.z } }); } else if (d < 1.7) { finish(G, P, 'hat'); P.fear = 0; }
  },
};
// what one gets for the washers
const GIVE = {
  noodles(G) { G.hero.hp = G.hero.hpMax; }, tea(G) { G.fill(); }, ice(G, P) { G.hero.hp = min(G.hero.hpMax, G.hero.hp + G.hero.hpMax * .5); P.cold = 9; }, balloon(G) { G.done.add('balloon'); }, sock(G) { G.done.add(G.done.has('sock1') ? 'sock2' : 'sock1'); },
  news(G, P) { const id = ORDER.find(k => !done(G, k) && !(P.tip?.id === k) && !((k === 'soup' || k === 'jump') && !G.done.has('met:dot'))); P.tip = id ? { id, t: 90 } : null; say(G, P, 'paper_' + (id || 'none')); },
};
const NAME = { noodles: 'Noodles', tea: 'Bubble tea', ice: 'Ice cream', balloon: 'Balloon', sock: 'Sock', news: 'Paper' };
function shop(G, P, H, I, dt) {
  const B = G.city.board; let best = null, bd = 2.9; for (const k in SELLERS) { const w = P.by[k]; if (!w) continue; const q = SELLERS[k], d = near(H, w, OFF) ? hypot(w.x - H.pos.x, w.z - H.pos.z) : OFF; if (d < bd) { bd = d; best = k; } if (d < 8 && P.mute <= 0 && !G.city.hear && !(P.call[k] > G.time) && !(k === 'balloon' && G.done.has('balloon'))) { P.call[k] = G.time + 90; bubble(G, P, q.call); } }
  if (!best || B?.rider || G.near) return; const D = G.done, second = best === 'sock' && D.has('sock1'); if (best === 'balloon' && D.has('balloon') || D.has('sock2') && best === 'sock') return; const cost = second ? 500 : SELLERS[best].cost; G.near = { k: 'part', say: `${NAME[best]}, ${cost}`, part: best, i: 'cart', p: { x: P.by[best].x, y: H.pos.y, z: P.by[best].z }, h: 2.4 }; if (!I.act || H.dead || H.lock) return; I.act = false; G.near = null;
  if (G.money < cost) { G.emit('poor', {}); return; } G.money -= cost; P.mute = 2; GIVE[best](G, P); const L = second ? SELLERS.sock.more : SELLERS[best].sold; if (L) bubble(G, P, L); G.emit('bought', { id: best, p: H.pos.clone() });
}
export default {
  id: 'people',
  // what the wrench is offered for, with empty hands
  taps: G => { const P = G.city?.people; return P && G.done.has('a:lights') && !G.done.has('e:lights') ? LAMPS.filter((l, i) => !P.lamps[i]).map(l => ({ p: { x: l[0], y: l[1], z: l[2] }, r: 1.9, say: 'Knock' })) : []; },
  who: Object.fromEntries(Object.entries(CAST).map(([k, [n, kind]], i) => [k, [n, FACES.indexOf(kind || 'waiter'), { child: 560, elder: 360, singer: 450, keeper: 250, baker: 230, sailor: 270, local: 320 }[kind] || 640, 'city_face2.webp', FACES.length]])),
  talk: { ...Object.fromEntries(Object.entries(ERRANDS).flatMap(([id, q]) => Object.entries(q).map(([k, L]) => [`${id}_${k}`, L]))), ...Object.fromEntries(Object.entries(PAPER).map(([k, t]) => ['paper_' + k, [['news', t]]])) },
  before(G, dt, I) {
    const S = G.city, L = S.life, H = G.hero; if (!L || !S.cast) return; const P = S.people ??= start(G); P.t += dt; P.mute = max(0, P.mute - dt); P.cold = max(0, (P.cold || 0) - dt); if (P.tip && (P.tip.t -= dt) <= 0) P.tip = null;
    // they step aside for him, and stop for a talk
    (S.keep ??= []); if (!P.kept) { P.kept = true; for (const k in AT) if (AT[k][1] === Y) S.keep.push({ x: AT[k][0], z: AT[k][2], r: 1.3 }); }
    const free = !H.dead && !H.lock && !G.fight && !G.quiet, slow = !(S.board?.rider && S.board.v > 14);
    for (const k of ['poppy', 'plum', 'cook', 'moss', 'rudi', 'hatter', 'news', 'balloon', 'pickle', 'penny']) { const w = P.by[k]; if (w.walk) continue; w.y0 ??= w.yaw; const to = near(H, w, 6) ? atan2(H.pos.x - w.x, H.pos.z - w.z) : w.y0; w.yaw += wrap(to - w.yaw) * min(1, dt * 4); }
    if (free) {
      for (const id of ORDER) {
        if (done(G, id)) { const w = P.by[AFTER[id]]; if (P.mute <= 0 && !S.hear && !(P.said[id] > G.time) && !(P.jump >= 0 && id === 'jump' && P.jump % 11 > 4) && near(H, w, 5)) { P.said[id] = G.time + 150; bubble(G, P, ERRANDS[id].after); } continue; }
        if (asked(G, id) || id === 'dog' || id === 'pigeons') DO[id](G, P, H, dt); if (asked(G, id) || done(G, id) || P.mute > 0 || !slow || (id === 'soup' || id === 'jump') && !G.done.has('met:dot') || !near(H, P.by[OWNER[id]], 3.6)) continue; ask(G, P, id); if (id === 'soup') { P.soup = HOT; P.left = false; } if (id === 'beach') P.waiter.L = [];
      }
      if (P.wet && P.mute <= 0 && near(H, P.by.rudi, 30, 9)) { P.wet = false; say(G, P, 'jump_again'); } shop(G, P, H, I, dt);
    }
    // what goes on without him
    const by = P.by, w = P.waiter; if (done(G, 'beach') && !w.rest) w.rest = true; if (w.rest) { const x = REST[0] - w.x, z = REST[2] - w.z, d = hypot(x, z); w.hop = null; if (d > .1) { const v = min(d, dt * 3); w.x += x / d * v; w.z += z / d * v; w.y += (REST[1] - w.y) * min(1, dt * 5); w.yaw += wrap(atan2(x, z) - w.yaw) * min(1, dt * 6); } else w.yaw += wrap(-w.yaw) * min(1, dt * 4); } Object.assign(by.waiter, { x: w.x, y: w.y, z: w.z });
    if (P.walk !== undefined && P.walk >= 0) { const p = by.poppy, d = P.dog; if (P.mute <= 0 && !near(H, p, 4)) { P.walk += dt * 1.05; const s = P.walk % 72, x = s < 36 ? -150 + s - (s > 18 ? (s - 18) * 2 : 0) : -150 - (s - 36) + (s > 54 ? (s - 54) * 2 : 0), dir = x - p.x; p.x = x; p.walk = true; p.clip = 'walk'; p.yaw += wrap((dir > 0 ? PI / 2 : -PI / 2) - p.yaw) * min(1, dt * 6); } else { p.clip = 'talk'; p.walk = false; } const q = p.yaw, x = p.x + sin(q) * .5, z = p.z + cos(q) * .5 + .8, l = hypot(x - d.x, z - d.z), v = l > 30 ? OFF : 6; d.v = l > .12 ? min(l * 4, v) : 0; if (l > .02) { d.x += (x - d.x) / l * min(l, d.v * dt); d.z += (z - d.z) / l * min(l, d.v * dt); } d.y += (p.y - d.y) * min(1, dt * 6); d.yaw += wrap((l > .3 ? atan2(x - d.x, z - d.z) : q) - d.yaw) * min(1, dt * 7); }
    if (done(G, 'keys') && by.pickle && !by.in && P.mute <= 0 && !near(H, by.pickle, 14, 8) && !S.seen(by.pickle)) { by.in = true; gone(L, P); }
    if (P.jump !== undefined) { P.jump += dt; rudi(by.rudi, P.jump % 11); }
    const c = P.cat, gap = c.to - c.s, rest = abs(gap) < .1; if (rest && P.fear < .05 && random() < dt * .12 && !near(H, c, 9)) { c.to = c.s + (random() < .5 ? -1 : 1) * (2 + random() * 5); c.run = false; } c.v += ((rest ? 0 : min(c.run ? 6.5 : .7, abs(gap) * 3 + .3)) - c.v) * min(1, dt * 8); if (!rest) c.s += Math.sign(gap) * min(abs(gap), c.v * dt); place(c); const face = near(H, c, 9) ? atan2(H.pos.x - c.x, H.pos.z - c.z) : c.way + PI / 2; c.yaw += wrap((c.v > .2 && !rest ? c.way + (gap < 0 ? PI : 0) : face) - c.yaw) * min(1, dt * 7); c.ph += c.v * dt * 13; c.y = Y;
    for (const d of [P.dog, w]) { const a = d.px ?? d.x, b = d.pz ?? d.z; d.sp = min(12, hypot(d.x - a, d.z - b) / max(dt, 1e-4)); d.ph = (d.ph || 0) + d.sp * dt * 9; d.px = d.x; d.pz = d.z; }
  },
  make(X) {
    const { R, U, snd, v, sm } = X, M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), a = v(), b = v(), sz = v(), W = Object.fromEntries(Object.entries({ dog: 1, cat: 1, leg: 8, tail: 2, pigeon: 1, waiter: 1, board: 1, lampP: 3, cathat: 21, balloonP: 2, soupP: 1 }).map(([k, n]) => [k, new X.Gear(R, k, n)])), S = { t: 0, line: null, b: null, str: [] };
    const put = (g, x, y, z, yaw, col = [1, 1, 1], pitch = 0, roll = 0, s = 1) => W[g].add(M.compose(a.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, roll)), sz.setScalar(s)), ...col), yes = () => true, beast = (y, o) => Fauna.prototype.draw.call({ Y: y - .16, t: S.t, dogs: [], cats: [], birds: [], ducks: [], ...o }, put, yes, 1);
    const pot = document.createElement('div'); pot.id = 'pot'; if (globalThis.Image) new Image().src = 'city_face2.webp'; document.body.append(pot);
    return {
      reset() { S.b = null; S.str.length = 0; pot.style.opacity = 0; }, leave() { for (const k in W) W[k].dispose(); pot.remove(); },
      on: { errand({ p }) { X.audio.sting('won'); X.fx.puff(a.set(p.x, p.y + 1, p.z), 10, '#ffe9a8', .3, 2.4, .6); X.store(); }, bought({ id, p }) { snd('solder', p); if (id === 'noodles') X.fx.puff(a.set(p.x, p.y + 1.1, p.z), 6, '#ffffff', .22, .6, .9, 1.4); X.store(); }, poor() { snd('squeak', X.G.hero.pos); }, lamp({ p }) { snd('clang', p); X.fx.puff(a.set(p.x, p.y, p.z), 5, '#ffe0a0', .2, 1.6, .4); }, asked() { X.store(); }, cold() { snd('fold2', X.G.hero.pos); }, meow({ p }) { snd('squeak', a.set(p.x, p.y, p.z)); } },
      tick(dt, G) {
        const C = G.city, P = C?.people, fx = X.fx, E = R.cam.position, T = S.t += dt, play = document.body.classList.contains('play'); for (const k in W) W[k].begin(); if (P) {
          const H = G.hero, by = P.by, close = (p, r) => abs(p.x - E.x) < r && abs(p.z - E.z) < r, D = P.dog, c = P.cat, w = P.waiter;
          if (close(D, 70)) { const h = D.y + .36 * 1.1; beast(D.y, { dogs: [{ x: D.x, z: D.z, yaw: D.yaw, ph: D.ph || 0, col: [.86, .60, .36], size: 1.1, v: min(3, D.sp || 0) }] }); D.on ? 0 : done(G, 'dog') ? put('pigeon', D.x, h + .17, D.z, D.yaw, [.62, .66, .74], sin(T * 1.3) * .1) : put('pigeon', D.x + .9, D.y, D.z + .3, 2.4, [.62, .66, .74], max(0, sin(T * 3)) * .5); if (D.on) put('pigeon', D.x, h + .17, D.z, D.yaw, [.62, .66, .74], sin(T * 9) * .12); }
          const hats = done(G, 'hat'), hat = (c, y) => { const S1 = c.size, run = min(1, c.v / 2), h = y + (.12 + .10 * run) * S1; put('cathat', c.x + sin(c.yaw) * .225 * S1, h + .255 * S1, c.z + cos(c.yaw) * .225 * S1, c.yaw, [1, 1, 1], 0, .12, S1); }; if (close(c, 60)) { beast(c.y ?? Y, { cats: [c] }); if (hats) hat(c, Y); } if (hats) for (const k of C.fauna.cats) if (close(k, 26)) hat(k, C.fauna.Y + .16);
          if (close(w, 90)) put('waiter', w.x, w.y, w.z, w.rest || asked(G, 'beach') ? w.yaw : -PI / 2, [.98, .96, .92], min(.25, (w.sp || 0) * .02), 0, .95);
          LAMPS.forEach(([x, y, z, r], i) => { if (!close({ x, z }, 90)) return; put('lampP', x, y, z, r * RAD, P.lamps[i] ? [1, 1, 1] : [.3, .3, .34]); if (P.lamps[i]) { const s = sin(r * RAD), k = cos(r * RAD), t = a.set(AT.lola[0], AT.lola[1] + .9, AT.lola[2]).clone(), n = new V3(x + s * .3, y + 1.25, z + k * .3); fx.rib.strip([n, t], u => .10 + u * .85, '#ffe2a0', u => .16 * (1 - u * .75), E); if (i === 0) fx.lamp(b.copy(t), '#ffdf9a', 5, .9, .06); } });
          if (P.jump !== undefined && close(by.rudi, 90)) put('board', by.rudi.x, by.rudi.y - .06, by.rudi.z, by.rudi.yaw, [1, .75, .4], by.rudi.tip || 0);
          // the way to what is asked for
          if (play && !G.fight) for (const [p] of marks(G, P)) { const d = hypot(p.x - E.x, p.z - E.z), y = p.y ?? Y; if (d < 7 || d > 900) continue; const k = sm(7, 20, d) * (.34 + min(.3, d * .001) + .06 * sin(T * 2)); fx.rib.strip([new V3(p.x, y + 1.4, p.z), new V3(p.x, y + 9, p.z), new V3(p.x, y + 30 + d * .2, p.z)], () => .10 + d * .0045, COL, u => k * (1 - u), E); }
          // soup: a bowl in front of him that steams, and how long it stays hot
          const hot = P.soup > 0; pot.style.opacity = hot && play ? 1 : 0; if (hot) { const s = Math.ceil(P.soup); if (S.s !== s) { S.s = s; pot.style.top = `calc(env(safe-area-inset-top,0px) + ${document.body.classList.contains('touch') ? 72 : 14}px)`; pot.textContent = `Soup 0:${String(min(59, s)).padStart(2, '0')}`; pot.style.color = s < 11 ? '#ffb4a0' : '#fff6e4'; } const y = H.yaw + 1.25; put('soupP', H.pos.x + sin(y) * .58, H.pos.y + .92, H.pos.z + cos(y) * .58, y); if (random() < dt * 9) fx.puff(b.set(H.pos.x + sin(y) * .58, H.pos.y + 1.09, H.pos.z + cos(y) * .58), 1, '#ffffff', .10, .2, .8, 1); }
          if (P.cold > 0 && random() < dt * 5) fx.puff(b.set(H.pos.x + sin(H.yaw) * .35, H.pos.y + 1.35, H.pos.z + cos(H.yaw) * .35), 1, '#dff4ff', .09, .5, .8, .3);
          // his balloon: it is let go of when the clock's parts are all found
          if (G.done.has('balloon') && !['wheel', 'pendulum', 'hand'].every(k => G.done.has('part:' + k)) && play) { const n = X.back().p, to = b.set(n.x + sin(T * .9) * .12, n.y + 1.35, n.z + cos(T * .7) * .12), s = S.b ??= { p: to.clone(), v: v() }; if (s.p.distanceTo(to) > 6) { s.p.copy(to); s.v.set(0, 0, 0); } const h = min(dt, .033); s.v.addScaledVector(a.copy(to).sub(s.p), 26 * h).multiplyScalar(Math.exp(-3.4 * h)); s.p.addScaledVector(s.v, h); a.copy(s.p).sub(n); const l = a.length(); if (l > 1.6) s.p.copy(n).addScaledVector(a, 1.6 / l); const x = s.p.x - n.x, z = s.p.z - n.z; put('balloonP', s.p.x, s.p.y, s.p.z, 0, [1, 1, 1], z * .5, -x * .5); const m = n.clone().lerp(s.p, .5); m.y -= .10; fx.rib.strip([n.clone(), m, s.p.clone()], () => .006, '#fff4e0', () => .8, E); } else S.b = null;
          { const p = by.balloon; if (close(p, 60)) for (const i of [0]) { const x = p.x + .38, z = p.z - .1, y = p.y + 2.05 + sin(T * 1.1) * .04; put('balloonP', x + sin(T * .8) * .06, y, z, 0); fx.rib.strip([new V3(x, p.y + .85, z), new V3(x + sin(T * .8) * .06, y, z)], () => .006, '#fff4e0', () => .7, E); } }
        } else pot.style.opacity = 0;
        // a voice for what is said in the street, where there is a recording
        const h = C?.hear, l = play && h?.L[h.i]; if (S.line !== l) { S.line = l; if (l) { const who = l[2] || l[0], d = X.voice?.(who, l[1]); if (d && X.shout?.(who, l[1])) h.len = d.len + .35; } }
        for (const k in W) W[k].end();
      },
    };
  },
};
// Rudi has found out that it works: up the ramp and over, a turn, and back. u: metres from the middle of the canal along the way of the ramp
function rudi(p, t) {
  const back = t >= 5.5, s = back ? t - 5.5 : t, k = sm3((s - .6) / 2.4), u = back ? 12 - 42 * k : -30 + 42 * k, r = min(1, max(0, u + 27) / 19.2), air = u > -7.8 && u < 7.6, h = (u + .1) / 7.7; p.x = RAMP; p.z = CANAL + u; p.y = 4.26 + (air ? 3.2 * (7.6 - u) / 15.4 + 2.2 * (1 - h * h) : u < 0 ? .16 + 3.04 * r : 0);
  p.yaw = (back ? PI : 0) + PI * sm3((s - 3.4) / 1.2); p.tip = (air ? h * .4 : u < 0 && r > 0 ? -.16 : 0) * (back ? -1 : 1); p.clip = 'stand'; p.walk = true;
}
const sm3 = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
