// The rules that hold only in the city: the board, and everybody who is on the move
import * as THREE from 'three'; import { Hover } from '../sim/hover.js'; import { ride, told } from '../sim/ride.js'; import { Life } from './city_life.js'; import { Fauna } from './city_fauna.js'; import { Mover } from '../sim/phys.js'; import { overhear } from './city/overhear.js'; import { PARTS } from './city/parts.js'; import { races } from './city/sky.js';
const V3 = THREE.Vector3, { hypot, abs, min, max, sin, cos, PI } = Math, NONE = () => false; export const state = G => G.city ??= { board: null, life: null, streets: null, spots: null, seen: NONE, lifts: [], hear: null, wake: () => wake(G, G.city) };
// the people and animals. A scene may ask for them before the first step of play
const wake = (G, S) => { if (!S.streets || S.life) return; S.life = new Life(G.ph, S.streets, S.spots, S.lifts); S.life.around(G.nudge?.people); S.life.keep = S.keep ??= []; S.fauna = new Fauna(S.life, S.streets.blocks); };
// a glass lift outside a house: it waits, takes him to the other end when he stands in it, and comes when he stands at an end where it is not
export class Elevator {
  constructor(G, e) {
    const T = [], box = (x0, x1, y0, y1, z0, z1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed().attributes.position.array; T.push(...g); }; box(-1.45, 1.45, -.16, 0, -1.45, 1.45); if (!e.need) box(-1.45, 1.45, 0, 1.1, 1.38, 1.48); /* in the tower that side is a gate */ box(-1.48, -1.38, 0, 1.1, -1.45, 1.45); box(1.38, 1.48, 0, 1.1, -1.45, 1.45); box(-1.45, 1.45, 2.75, 2.9, -1.45, 1.45);
    const m = this.m = new Mover('e:' + e.id, 2.9, 2.9, 2.9, 11, T); this.p = new V3(...e.p); m.pos.copy(this.p); m.yaw = (e.a || 0) * PI / 180; m.r = 5; m.glass = true; G.ph.movers.push(m); this.top = e.to; this.inside = !!e.need; this.y = 0; this.v = 0; this.at = 0; this.t = 0; this.rest = 0; this.dip = 0; this.gate = 1;
    if (e.need) { const g = this.bar = new Mover('e:' + e.id + ':gate', 2.9, 1.1, .1, 11, new THREE.BoxGeometry(2.9, 1.1, .1).translate(0, .55, 1.43).toNonIndexed().attributes.position.array); g.pos.copy(this.p); g.yaw = m.yaw; g.r = 5; g.glass = true; G.ph.movers.push(g); }
  }
  in(p) { const m = this.m, x = p.x - m.pos.x, z = p.z - m.pos.z, y = p.y - m.pos.y; return abs(x) < 1.35 && abs(z) < 1.35 && y > -.4 && y < 2.4; }
  step(G, dt) {
    const H = G.hero, p = H.pos, m = this.m, y0 = m.pos.y, on = this.on = this.in(p) && !H.seat, goal = this.at * this.top, d = goal - this.y; if (abs(d) > .004 || abs(this.v) > .02) { const dir = Math.sign(d), most = Math.sqrt(2 * 3.4 * abs(d)); this.v += max(-dt * 3.4, min(dt * 3.4, dir * min(11, most) - this.v)); if (abs(this.v) > most) this.v = dir * most; let y = this.y + this.v * dt; if ((goal - y) * dir <= .002) { y = goal; this.v = 0; this.rest = 0; G.emit('ding', { p: m.pos.clone() }); } this.y = y; this.rest = 0; }
    else { this.v = 0; this.rest += dt; this.t = on ? this.t + dt : 0; if (on && this.t > .9 && this.rest > (this.rode ? 1e9 : .9)) { this.at = 1 - this.at; this.rode = true; G.emit('liftgo', { p: m.pos.clone() }); } else if (!on) { this.rode = false; const y = p.y - this.p.y, far = hypot(p.x - this.p.x, p.z - this.p.z); if (far < 7 && abs(y - (1 - this.at) * this.top) < 2.5) this.at = 1 - this.at; } }
    // it gives way a little under him, so that he feels it is one to stand on
    this.dip += ((on ? .07 : 0) - this.dip) * min(1, dt * 9); m.pos.y = this.p.y + this.y - this.dip; m.vel.set(0, dt > 0 ? (m.pos.y - y0) / dt : 0, 0);
    // through: open at the back too while it stands below, so that he can walk straight in from there. The gate comes up when it goes
    if (this.bar) { const open = this.through && this.y < .05 && this.at === 0; this.gate += max(-dt * 2.5, min(dt * 5, (open ? 0 : 1) - this.gate)); this.bar.on = this.gate > .3; this.bar.pos.copy(m.pos); this.bar.vel.copy(m.vel); }
    // its roof and its rail are no place to stand: he slides off it, away from the house, or in where it has arrived
    if (!H.seat && !H.lock && H.st === 'ground' && H.gnd?.mover === m && p.y - m.pos.y > .9) { const w = this.inside || this.y > this.top - 1 ? -3.2 : 3.2; p.x += sin(m.yaw) * w * dt; p.z += cos(m.yaw) * w * dt; }
  }
}
// how far the board goes out over the sea: a square with round corners, marked by buoys. b: half its side without the corners, r: how round they are
export const SEA = { b: 340, r: 150 };
// everybody who lives here. A scene that opens the level may need them before the first step
// a vehicle that has him between itself and a wall: there is no side left to come out on, so he ends up on its roof
const mid = new V3(), wedged = (G, dt) => { const H = G.hero, S = G.city; if (!S || H.lock || H.dead) return; const m = G.ph.within(mid.copy(H.pos).setY(H.pos.y + .62)); S.wedge = m ? (S.wedge || 0) + dt : 0; if (S.wedge < .2) return; S.wedge = 0; let y = m.pos.y; for (const o of G.ph.movers) if (o.full && o.has(mid.setY(y + .3))) y = o.pos.y; H.pos.y = y + .05; H.vel.y = 0; const B = H.seat; if (B) { B.pos.y = y + .05; B.vel.y = 0; } };
export function people(G) { const S = state(G); S.wake(); return S.life; }
export default {
  // everybody here lives here: empty hands, until somebody starts a fight
  races, calm: true, taps: G => PARTS.flatMap(p => p.taps?.(G) || []),
  held(G, z) { return PARTS.some(p => p.held?.(G, z)); },
  ent(G, e) { const S = state(G); for (const p of PARTS) if (p.ent?.(G, e)) return true; if (e.k === 'elevator') { S.lifts.push(new Elevator(G, e)); return true; } if (e.k === 'way') (S.ways ??= []).push(e); else if (e.k === 'streets') S.streets = e; else if (e.k === 'spots') S.spots = { ...S.spots, ...e }; else if (e.k === 'folks') S.spots = { ...S.spots, folks: e.L }; else if (e.k === 'goal') (S.goals ??= {})[e.id] = new V3(...e.p); else if (e.k === 'board') S.board = new Hover(G.ph, new V3(...e.p), (e.a || 0) * PI / 180, SEA); else return false; return true; },
  before(G, dt, I) {
    const S = state(G), H = G.hero, B = S.board; G.noboard = G.canRide = G.owns = false; for (const p of PARTS) p.before?.(G, dt, I); people(G); for (const l of S.lifts) l.step(G, dt); overhear(G, S, dt); S.life?.step(dt, H, B); S.fauna?.step(dt, H.pos, B); for (const f of S.fauna?.birds || []) if (f.gone) { f.gone = false; G.emit('flutter', { p: new V3(f.x, S.life.Y + 1, f.z) }); } if (S.life?.honk) { G.emit('honk', { p: new V3(S.life.honk.x, G.hero.pos.y + 1, S.life.honk.z) }); S.life.honk = null; }
    if (!B || !G.done.has('met:dot')) return; ride(G, B, dt, I, { shut: B.shut || G.noboard, keep: G.near?.k === 'part' || !!G.race });
  },
  after(G, dt, I) { for (const p of PARTS) p.after?.(G, dt, I); wedged(G, dt); const B = G.city?.board; if (!B) return; if (B.turned) { B.turned = false; G.emit('home', { p: B.pos.clone() }); if (!G.said.has('c6_sea')) { G.said.add('c6_sea'); G.emit('talk6', { id: 'c6_sea' }); } } told(G, B); },
};
