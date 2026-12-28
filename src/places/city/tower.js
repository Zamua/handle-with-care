// The clock tower: three bolts put the parts back, and what waits in the street when it has struck. Heights count from the top of the steps (T.o.y).
// Here is what happens; tower_boss.js has the fight, tower_draw.js the look, tower_film.js the scenes, tower_story.js the words
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js'; import { Elevator } from '../city_rules.js'; import cast, { fight, clear } from './tower_boss.js'; import make from './tower_draw.js'; import films from './tower_film.js'; import { WHO, TALK } from './tower_story.js'; import { wayUp } from './tower_way.js';
const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, PI } = Math, ORDER = ['wheel', 'pendulum', 'hand'];
const disc = (r, h, n = 20) => new THREE.CylinderGeometry(r, r, h, n).translate(0, -h / 2, 0).toNonIndexed().attributes.position.array;
export const turned = (G, id) => G.done.has('d:clock-' + id);
export class Tower {
  constructor(G, e) {
    this.e = e; this.o = new V3(...e.p); this.t = 0; this.run = 0; this.a = 0; this.sw = 0; this.swing = 0; this.lifts = this.lifts || []; const m = (id, w, h, d, tag, shape) => { const q = new Mover('tw:' + id, w, h, d, tag, shape); G.ph.movers.push(q); return q; };
    this.cogs = e.cogs.map(([x, y, z, r, w], i) => { const q = m('cog' + i, 2 * r, .35, 2 * r, 0, disc(r, .3)); q.pos.set(x, y, z).add(this.o); return { m: q, r, w }; });
    this.steps = Array.from({ length: e.wheel[4] }, (_, i) => m('step' + i, 2.3, .16, 2.2, 0)); this.tray = m('tray', 3.2, .16, 2.2, 0); this.bob = m('bob', 3, 3, .4, 11, new THREE.CylinderGeometry(1.6, 1.6, .4, 18).rotateX(PI / 2).translate(0, -1.8, 0).toNonIndexed().attributes.position.array); this.tray.on = this.bob.on = false;
    if (turned(G, 'wheel')) this.run = 1; if (turned(G, 'pendulum')) this.swing = 1; this.place(0);
  }
  place(dt) {
    const o = this.o, set = (m, x, y, z) => { if (dt > 0) m.vel.set((x - m.pos.x) / dt, (y - m.pos.y) / dt, (z - m.pos.z) / dt); else m.vel.set(0, 0, 0); m.pos.set(x, y, z); }, [cx, cy, cz, R, n] = this.e.wheel;
    this.steps.forEach((m, i) => { const w = this.a * .42 + i / n * 2 * PI; set(m, o.x + cx - sin(w) * R, o.y + cy - cos(w) * R, o.z + cz); }); for (const c of this.cogs) c.m.yaw = this.a * c.w;
    const [px, py, pz, L, A] = this.e.pend, w = this.ang = Math.asin(A / L) * this.swing * sin(this.sw); set(this.tray, o.x + px + sin(w) * L, o.y + py - cos(w) * L, o.z + pz); this.bob.pos.copy(this.tray.pos); this.bob.vel.copy(this.tray.vel);
  }
  step(G, dt) {
    const H = G.hero, on = turned(G, 'wheel'); this.t += dt; this.run += max(-dt, min(dt * .5, (on ? 1 : 0) - this.run)); this.a += dt * this.run; const pend = turned(G, 'pendulum'); this.tray.on = this.bob.on = pend; if (pend) { this.swing = min(1, this.swing + dt * .3); this.sw += dt * 2 * PI / 7; }
    // a wheel that turns takes along who stands on it
    const g = H.gnd?.mover, c = g && H.st === 'ground' && this.cogs.find(c => c.m === g); if (c) { const w = c.w * this.run * dt, x = H.pos.x - g.pos.x, z = H.pos.z - g.pos.z, s = sin(w), k = cos(w); H.pos.x = g.pos.x + x * k + z * s; H.pos.z = g.pos.z - x * s + z * k; H.yaw += w; }
    this.place(dt); for (const l of this.lifts) if (turned(G, l.need)) l.step(G, dt);
  }
}
// the line of light from a bolt to where he goes next (for the lift round the corner and in at its door), and while he turns a view with that in it
const LEAD = { wheel: [-1.92, [-6.6, -9.6], [-6.6, -7.6]], pendulum: [-2.02, [-6.4, 5.6]] }, lead = (T, id, v) => { const q = LEAD[id]; if (v && q) { const L = q.slice(1).map(([x, z]) => [T.o.x + x, T.o.z + z]); v.view = q[0]; v.to = L.pop(); v.via = L; } return v; };
const near = (T, p, r = 60) => hypot(p.x - T.o.x, p.z - T.o.z) < r;
export default {
  id: 'tower', who: WHO, talk: TALK, near: {}, films, cast, place: { boss: 'city_boss', bossName: 'The Tow Truck', sells: 'toast', staged: [], plan: [['hook', 'cars', 'hook', 'drive'], ['drive', 'hook', 'cars', 'hook'], ['cars', 'drive', 'hook', 'drive', 'hook']], beaten: { zone: 'tower', t: 'tow', who: 'tow', at: [98.5, 5, -39.4, PI], fall: 1.1 } },
  ent(G, e) {
    if (e.k === 'tower') { G.tower = Object.assign(new Tower(G, e), { lifts: G.tower?.lifts || [] }); return true; }
    if (e.k === 'elevator' && e.need) { const l = new Elevator(G, e); l.need = e.need; l.through = e.need === 'wheel'; ((G.tower ??= {}).lifts ??= []).push(l); return true; }
    return e.k === 'towerway';
  },
  held(G, z) { return z.id === 'tower' && (!G.done.has('struck') || G.time < (G.tower?.ring ?? -9) + 2); }, /* first the bell, whose scene brings him in */
  before(G, dt, I) {
    const T = G.tower; if (!T?.o) return; T.step(G, dt); const H = G.hero, p = H.pos; if (p.y - T.o.y > 6 && max(abs(p.x - T.o.x), abs(p.z - T.o.z)) < 15) G.noboard = true;   // up in the tower he climbs on foot
    // a bolt comes up when its part has been brought, and the three have an order: the way up needs the one below
    for (const id of ORDER) { const v = T['v' + id] ??= lead(T, id, G.valves.find(v => v.opens === 'clock-' + id)); if (!v) continue; if (v.after && G.done.has('part:' + id)) v.after = null; if (v.k >= 1 && !turned(G, id)) { G.done.add('d:clock-' + id); G.emit('clock', { id, p: v.p.clone() }); } }
    if (!H.lock && !H.dead && H.st === 'ground' && near(T, p, 34)) { const y = p.y - T.o.y, x = p.x - T.o.x, z = p.z - T.o.z, say = (id, ok) => { if (ok && !G.said.has(id)) { G.said.add(id); G.emit('say', { id }); } }, all = ORDER.every(i => G.done.has('part:' + i)); if (!G.done.has('struck')) { say('t_front', all && y < 2 && z > 12 && hypot(x, z - 15) < 9); say('t_in', y > 7.5 && y < 10 && hypot(x, z) < 15 && z < 9.6 && G.done.has('part:wheel') && !turned(G, 'wheel')); say('t_pend', abs(y - 48) < 3 && G.done.has('part:pendulum') && !turned(G, 'pendulum')); say('t_face', y > 99 && y < 102 && z > 6); } }
    if (H.st === 'ground') T.hy = p.y - T.o.y; T.way = wayUp(G);
    // all three turned: it strikes, while he is up there and also while he still holds on to the last, or on the ground if he has jumped at once. Never in the fight. An older game may have missed that and is up there with nothing left to do: then it strikes now
    const all = ORDER.every(i => turned(G, i)), begun = !!T.war || !!G.fight || ['towed', 'beat', 'z:tower'].some(k => G.done.has(k)); if (all && begun && !G.done.has('struck')) G.done.add('struck'); const late = all && !T.rung && !begun && G.done.has('struck') && p.y - T.o.y > 7 && near(T, p, 16);
    if ((late || all && !G.done.has('struck')) && !H.lock && !H.dead && H.st === 'ground') { T.wait = (T.wait || 0) + dt; if (T.wait > .9) { T.wait = 0; if (H.turn) { H.emit('unlock', { o: H.turn.o }); H.turn = null; H.vel.set(0, 0, 0); } G.done.add('struck'); T.rung = true; T.ring = G.time; G.emit('clockstrikes', {}); } }
    // who sails down from up there may land far out in the streets: what waits for him comes there too
    const Z = G.zones.tower; if (Z) { if (!G.done.has('struck') || Z.on || Z.fin || H.dead) T.sail = false; else if (p.y - T.o.y > 20 && near(T, p, 16)) T.sail = true; Z.reach = T.sail ? 70 : 0; T.far = T.sail && (T.far || H.st === 'ground') && !near(T, p, 16); }
    fight(G, T, dt, I);
  },
  after(G) { if (!G.fight && G.tower?.war) clear(G, G.tower); }, make,
};
