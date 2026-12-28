// A lift shows where to stand: a ring of the bolts' blue light on its floor, which fills while he stands in it and it gets ready to go.
// call: it waits for him, so it also shows from afar, with the column of light a bolt has
import * as THREE from 'three';
const V3 = THREE.Vector3, { sin, cos, min, max, PI } = Math, sat = x => min(1, max(0, x)), N = 28, DEEP = [.05, .72, 2.4], MID = [.2, 1.6, 2.4], WHITE = [.9, 1.3, 1.5], ring = Array.from({ length: N + 1 }, () => new V3()), a = new V3(), part = [];
export function liftPad(X, l, dt, call = false, wait = .9) {
  const p = l.m.pos, f = X.fx, C = X.R.cam.position, d = p.distanceTo(C), T = X.T; if (d > (call ? 70 : 24)) return; const still = abs0(l.v) < .02, on = l.on && still, k = l.rode ? 0 : sat(l.t / wait), beat = on ? 1 : .7 + .3 * sin(T * 4), g = still ? beat * (call ? 1 : .45) : .25, r = .98, y = p.y + .035;
  ring.forEach((q, i) => { const w = i / N * 2 * PI; q.set(p.x + sin(w) * r, y, p.z + cos(w) * r); }); f.rib.strip(ring, .13, DEEP, .55 * g, C); f.rib.strip(ring, .035, MID, .9 * g, C);
  if (on && k > .03) { part.length = 0; for (let i = 0; i <= N * k; i++) part.push(ring[i]); if (part.length > 1) f.rib.strip(part, .08, WHITE, 1, C); f.lamp(a.set(p.x, p.y + .5, p.z), '#5fd8ff', 4, .5 * k, .05); }
  if (!call || !still || l.on) return;
  way(X, l, beat); const by = sat((d - 4) / 5); f.lamp(a.set(p.x, p.y + 1.2, p.z), '#5fd8ff', 5, .8 * beat, .05); if ((l.ringT = (l.ringT || 0) - dt) <= 0) { l.ringT = 1.1; f.ringUp(a.set(p.x, y + .03, p.z), 2.3, '#5fd8ff', .8); }
  if (by > .01) { const up = h => a.clone().set(p.x, p.y + h, p.z); f.rib.strip([up(.05), up(6)], s => 1.1 * (1 - s * .35), DEEP, s => .55 * by * beat * (1 - s) ** 1.2, C); f.rib.strip([up(.05), up(4.6)], s => .2 * (1 - s * .5), MID, s => .6 * by * beat * (1 - s) ** 1.5, C); }
}
// its way in, l.through: at the back. A door of light, and arrows that run in through it
const door = [], tip = [new V3(), new V3(), new V3()], at = (l, q, x, y, z) => { const p = l.m.pos, s = sin(l.m.yaw), c = cos(l.m.yaw); return q.set(p.x + x * c + z * s, p.y + y, p.z - x * s + z * c); };
function way(X, l, beat) {
  const f = X.fx.rib, C = X.R.cam.position, s = l.through ? 1 : -1, z = 1.46 * s; for (let i = 0; i < 4; i++) at(l, door[i] ??= new V3(), i === 1 || i === 2 ? 1.33 : -1.33, i < 2 ? .05 : 2.62, z);
  const P = [door[3], door[0], door[1], door[2]]; f.strip(P, .20, DEEP, .55 * beat, C); f.strip(P, .05, MID, beat, C); f.strip([door[0], door[1]], .12, WHITE, .9 * beat, C);
  for (let i = 0; i < 3; i++) { const u = (X.T * .8 + i / 3) % 1, d = (2.25 - u * 1.9) * s, k = sin(u * PI); at(l, tip[0], -.42, .05, d + .34 * s); at(l, tip[1], 0, .05, d); at(l, tip[2], .42, .05, d + .34 * s); f.strip(tip, .12, MID, .9 * k, C); }
}
const abs0 = Math.abs;
