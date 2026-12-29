// Calling the neighbors. Each stands at a window or a door with a lamp that is out. A press beside them, or the thrown wrench through their lamp, and they do their thing, once every half minute.
// The button says what will happen (say), and is only there when there is somebody it can happen to.
// They open the moment, he uses it: nobody here ever finishes a robot that is worth something, only the small ones. But it has to help so much that he sees it
// The very first call is one without danger: { k: 'heap', id, p, bolt } is a pile of lost things on top of a bolt, which can't be turned until the hoover has had it.
// { k: 'neighbor', id, p, a, who, say, r }: p where they stand, r how far their help reaches. Drawing: whoever makes the part, from G.home.neighbors (st: 'wait' | 'do' | 'rest', t: seconds in it, f or L: whom it concerns)
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { state } from '../home_rules.js'; const V3 = THREE.Vector3, { min, max, hypot, PI } = Math, a = new V3();
export const REST = 28, SMALL = new Set(['packer', 'drone']);
const wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
// where the lamp hangs, seen from where they stand: aside, up, ahead. The one with the wings needs room
const LAMP = { pelican: [1.85, 2.10, -.30] }, ahead = (n, x, y, z, yaw = n.yaw) => new V3(n.p.x + Math.cos(yaw) * x + Math.sin(yaw) * z, n.p.y + y, n.p.z - Math.sin(yaw) * x + Math.cos(yaw) * z);
export const heaps = G => state(G).heaps ??= [];
const near = (G, p, r, ok) => G.foes.filter(f => !f.dead && !f.gone && f.st !== 'sleep' && !f.held_ && ok(f) && hypot(f.pos.x - p.x, f.pos.z - p.z) < r && Math.abs(f.pos.y - p.y) < 8.5).sort((x, y) => x.pos.distanceToSquared(p) - y.pos.distanceToSquared(p));
// of those within reach the one that is nearest to Hob, so that he sees what happens
const seen = (G, L) => L.sort((x, y) => x.pos.distanceToSquared(G.hero.pos) - y.pos.distanceToSquared(G.hero.pos)).slice(0, 1);
// each: T seconds it takes, pick -> whom, step(G, n, dt), end(G, n)
export const DO = {
  // into the hoover with up to six small ones, and out again over the sea. When nobody is about, the pile on the bolt
  oakley: { say: (G, n, job) => job ? 'Clear the pile' : 'Hoover them up', T: 2.6, other: (G, n) => heaps(G).find(h => !h.t && h.p.distanceTo(n.p) < n.r), pick: (G, n) => near(G, n.p, n.r, f => SMALL.has(f.t)).slice(0, 6), step(G, n, dt) { const h = n.job; if (h && n.t > .5) { h.t += dt; if (h.t > HEAP && !h.gone) { h.gone = true; h.m.on = false; G.done.add('heap:' + h.id); G.emit('heapgone', { h, n }); } } for (const [i, f] of n.L.entries()) { if (f.dead) continue; const k = min(1, max(0, n.t - .5 - i * .12) / .9); f.stag = .3; f.vel.set(0, 0, 0); f.leap = false; if (k > 0) { f.from ??= f.pos.clone(); f.pos.lerpVectors(f.from, n.mouth, k * k); f.pos.y += Math.sin(k * PI) * .8; f.shrink = 1 - .85 * k * k; } if (k >= 1) { G.emit('swallow', { n, f }); f.die({ sucked: 1, away: 1 }); } } } },
  // a roll the size of a cushion: a big one sticks to the ground for seven seconds
  baker: { say: () => 'Stick the big one', T: 1.6, pick: (G, n) => seen(G, near(G, n.p, n.r, f => f.k.heavy || f.k.boss)), step(G, n) { const f = n.L[0]; if (f && !n.hit && n.t > 1.1) { n.hit = 1; if (f.k.boss) f.dough = 3.2; else { f.stag = 7; f.vel.set(0, 0, 0); } f.stuck = f.k.boss ? 3.2 : 7; G.emit('dough', { n, f }); } } },
  // a balloon on a hook: one of them goes up with it and comes down so hard that it is nearly done for, and whoever stands there falls over
  finch: { say: () => 'Lift one up', T: 3.8, pick: (G, n) => seen(G, near(G, n.p, n.r, f => !f.k.boss && !f.k.fly && !SMALL.has(f.t))), step(G, n, dt) { const f = n.L[0]; if (!f || f.dead) return; const t = n.t - .9; if (t < 0) return; f.y0 ??= f.pos.y; f.stag = .4; f.vel.set(0, 0, 0); f.gnd = true; f.pos.y = f.y0 + (t < 2.3 ? 5.5 * Math.sin(min(1, t / 2) * PI / 2) : max(0, 5.5 - 26 * (t - 2.3) ** 2)); if (t > 2.3 && f.pos.y <= f.y0 + .01 && !n.hit) { n.hit = 1; f.pos.y = f.y0; f.y0 = undefined; f.hit(f.max * .75, f.pos.clone().setY(f.pos.y + 6), {}); if (!f.dead) f.stag = 2.5; for (const o of near(G, f.pos, 4, o => o !== f && !o.k.boss)) { o.hit(o.max * .2, f.pos.clone(), {}); if (!o.dead) o.stag = 1.2; } G.emit('pound', { p: f.pos.clone(), k: .8 }); } } },
  // comes down out of the dark and carries one off
  pelican: { say: () => 'Carry one off', T: 2.4, pick: (G, n) => near(G, G.hero.pos, n.r, f => !f.k.boss && !f.k.heavy).slice(0, 1), step(G, n, dt) { const f = n.L[0]; if (!f || f.dead) return; const t = n.t - 1.1; f.stag = .4; if (t < 0) return; f.gnd = false; f.vel.set(0, 0, 0); f.up ??= f.pos.clone(); lift(t, f.pos).add(f.up); if (t > 1.1) f.die({ taken: 1, away: 1 }); } },
};
// they turn towards what they are called for, as far as the porch lets them
function aimed(G, n) { const q = n.job?.p || n.L[0]?.pos, w = q ? wrap(Math.atan2(q.x - n.p.x, q.z - n.p.z) - n.yaw) : 0; n.face = n.yaw + max(-.7, min(.7, w)); n.mouth.copy(ahead(n, 0, 1, 1.2, n.face)); }
// how the pelican carries somebody off: out over the sea, slowly at first. t from the moment he has hold of them
export const lift = (t, o) => o.set(10 * t * t / (t + .35), 7.5 * t * t, 0);
// how long the hoover takes over the whole pile
export const HEAP = 1.9;
// a neighbor may have something else to do than usual: n.own = { T, pick, step }
const how = n => n.own || DO[n.who];
export default {
  id: 'calls',
  ent(G, e) {
    if (e.k === 'heap') { const p = new V3(...e.p), gone = G.done.has('heap:' + e.id), m = new Mover('heap:' + e.id, 1.9, 1.5, 1.9, 3); m.pos.copy(p).y += 1.5; m.yaw = .4; m.on = !gone; G.ph.movers.push(m); heaps(G).push({ id: e.id, p, m, bolt: e.bolt, t: gone ? 99 : 0, gone }); return true; }
    if (e.k !== 'neighbor') return false; const p = new V3(...e.p), yaw = (e.a || 0) * PI / 180, who = e.who || e.id, n = { id: e.id, who, need: e.need, p, yaw, face: yaw, r: e.r || 16, st: 'wait', t: 0, L: [] }; n.lamp = ahead(n, ...(LAMP[who] || [0, 2.3, .5])); n.mouth = ahead(n, 0, 1, 1.2);
    // what they stand in: the wall behind them and a post on each side, or the post one sits on
    const solid = (x, h, z, sx, sz) => { const m = new Mover('porch', sx, h, sz, 3); m.pos.copy(ahead(n, x, h, z)); m.yaw = yaw; G.ph.movers.push(m); }; if (who === 'pelican') { solid(0, .84, 0, .5, .5); solid(1.85, 2.5, -.62, .12, .12); } else { solid(0, 2.95, -.68, 1.78, .14); for (const x of [-.8, .8]) solid(x, .9, -.05, .1, 1.26); }
    state(G).neighbors.push(n); return true;
  },
  before(G, dt, I) {
    const S = state(G), H = G.hero; for (const h of heaps(G)) { const v = G.valves.find(v => v.id === h.bolt); if (v && v.k < 1) { if (!h.gone) v.st = 'under'; else if (v.st === 'under') { v.st = 'wait'; v.t = 0; } } }
    for (const n of S.neighbors) {
      n.t += dt; n.ready = n.st === 'wait' && (!n.need || G.done.has(n.need)); if (n.st === 'do') { how(n).step(G, n, dt); if (n.t > how(n).T) { n.st = 'rest'; n.t = 0; n.L = []; n.job = null; } continue; } if (n.st === 'rest') { if (n.t > REST) { n.st = 'wait'; n.t = 0; G.emit('neighborready', { n }); } continue; }
      if (!n.ready || H.dead || H.lock) continue; let go = false; if (G.crank && !G.crank.back && G.crank.p.distanceTo(n.lamp) < 1.5) go = true; else if (H.pos.distanceTo(n.p) < 2.8 && !G.near) { const d = how(n), L = d.pick(G, n), job = !L.length && d.other?.(G, n); if (L.length || job) G.near = { k: 'part', say: (d.say || DO[n.who]?.say || (() => 'Get help'))(G, n, job), i: 'talk', p: n.p, h: 2.5 }; if (I.act && G.near) { I.act = false; go = true; } }
      if (go) { n.L = how(n).pick(G, n); n.job = n.L.length ? null : how(n).other?.(G, n) || null; aimed(G, n); n.hit = 0; n.t = 0; n.st = 'do'; if (G.crank) G.crank.back = true; const none = !n.L.length && !n.job; G.emit('called', { n, none }); if (none) { n.st = 'wait'; n.job = null; } }
    }
  },
};
