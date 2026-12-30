// What The Big Plough makes out of the snow in its last fight: walls it throws up beside its way, and big balls it rolls up on its blade and butts over the floor. Only the rules, snow_edge.js draws them. A wall is as high as a kerb for giants: Hob jumps it, balls burst on it, and the plough goes through it
import * as THREE from 'three'; import { Mover } from '../sim/phys.js';
const V3 = THREE.Vector3, { sin, cos, hypot, atan2, min, max } = Math;
export const WALL = { h: .85, thick: .9, step: 1.9, most: 20, rise: .3, out: 17 }, BALL = { v: 11.5, dmg: 11, out: 18.6 };
const pool = G => G.snow.walls ??= Array.from({ length: WALL.most }, (_, i) => { const m = new Mover('snowwall' + i, WALL.thick, WALL.h, WALL.step + .3, 0); m.on = false; m.up = 0; G.ph.movers.push(m); return m; });
// from one spot to the next one along its way. The oldest goes when there are too many
export function wall(G, x0, z0, x1, z1, y, c) {
  const L = pool(G), H = G.hero.pos, x = (x0 + x1) / 2, z = (z0 + z1) / 2; if (hypot(x - c.x, z - c.z) > WALL.out || hypot(x - H.x, z - H.z) < 1.5) return; let m = L.find(q => !q.on); if (!m) crumble(G, m = L.reduce((a, b) => a.t < b.t ? a : b), 0);
  m.pos.set(x, y + WALL.h, z); m.yaw = atan2(x1 - x0, z1 - z0); m.on = true; m.t = G.time; m.up = 0; G.emit('wallup', { m });
}
export function crumble(G, m, k = 1, yaw = 0) { if (!m.on) return; m.on = false; G.emit('wallgone', { m, k, yaw }); }
export const balls = G => G.snow.balls ??= [];
// one that it is still pushing (held: by whom), r gets bigger as it does
export function heap(G, f, c) { const q = { p: new V3(f.pos.x, c.y, f.pos.z), yaw: f.yaw, v: 0, r: .35, held: f, c }; balls(G).push(q); return q; }
// where it is going to roll, up to the edge
export function path(G, q, k) { const L = q.marks ??= Array.from({ length: 10 }, () => new V3()); L.forEach((m, i) => { const l = q.r + i * 3.4; m.set(q.p.x + sin(q.yaw) * l, q.c.y, q.p.z + cos(q.yaw) * l); if (hypot(m.x - q.c.x, m.z - q.c.z) < 17.5) G.warn(m, max(1.75, q.r * 1.05), k); }); }
export function clear(G, k = 0) { if (!G.snow) return; for (const m of G.snow.walls || []) crumble(G, m, k); if (G.snow.balls) G.snow.balls.length = 0; }
export function walls(G, S, dt) {
  if (!S.walls && !S.balls) return; const boss = G.foes.some(f => f.t === 'plough' && !f.dead); if (!boss) return clear(G, .5);
  const L = S.balls || [], H = G.hero; for (let i = L.length - 1; i >= 0; i--) { const q = L[i], p = q.p; let gone = false; if (q.held) gone = q.held.dead || q.held.st !== 'balls' || q.held.ball !== q; else { q.v = min(BALL.v, q.v + 20 * dt); p.x += sin(q.yaw) * q.v * dt; p.z += cos(q.yaw) * q.v * dt; p.y = q.c.y + q.r * .94; path(G, q, 1); gone = hypot(p.x - q.c.x, p.z - q.c.z) > BALL.out;
      for (const m of S.walls || []) if (!gone && m.has(p, q.r * .5)) { crumble(G, m, .8, q.yaw); gone = true; } }
    if (!gone && q.r > .7 && !H.dead && !H.lock && hypot(p.x - H.pos.x, p.z - H.pos.z) < q.r + .2 && H.pos.y < p.y + q.r * .8) { G.hurt(BALL.dmg, p.clone(), 2.2); gone = !q.held; }
    if (!gone) for (const f of [...G.foes]) if (!f.k.boss && !f.dead && !f.k.fly && !f.walk && hypot(p.x - f.pos.x, p.z - f.pos.z) < q.r + f.k.r) f.die({ flat: true });
    if (gone) { L.splice(i, 1); G.emit('snowburst', { q }); } }
}
