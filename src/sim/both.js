// Every line can be ridden both ways. Which way he goes: the one he comes in, at either end away from it.
// Back up a line that begins on top of a tower or behind a fight he goes only once he has been up there: it takes him back, but never ahead. FREE: lines between two places he may be in at any time.
import { Vector3 as V3 } from 'three'; const { hypot, sin, cos, abs } = Math, d = new V3(), NEAR = 12, FREE = ['cable', 'cable2', 'parkwire', 'goods'];
// how he leaves it at the top; how long the end of a line is, and how far he reaches for it there: some hang high
export const BACK = { out: 5.5, up: 5.5, end: 6, catch: 1.5 };
const word = r => 'up:' + (r.ride ? r.ride.id : r.id), top = r => r.ride ? r.ride.sides[0] : r;
export const mayBack = (G, r) => r.id !== 'line' && G.place !== 'snow' /* the train is caught at its end */ && (FREE.includes(r.id) || G.done.has('end') || G.said.has(word(r)) || !!r.ride && G.done.has('ride:' + r.ride.id));
// he has been where the line begins
export function been(G, H) { if (H.st !== 'ground' && H.st !== 'rail' || H.lock) return; for (const r of G.rails) { if (r.off > G.time + 60) continue; if (H.rail ? H.rail.r !== r || H.rail.w < 0 : r !== top(r)) continue; const p = r.pt[0]; if (!H.rail && (abs(p.y - H.pos.y) > 4 || hypot(p.x - H.pos.x, p.z - H.pos.z) > NEAR)) continue; const w = word(r); if (!G.said.has(w)) G.said.add(w); } }
// s: where on the line he comes down. 1: with it, -1: back, 0: not at all
export function which(G, r, s, H) {
  r.dir(s, d); const l = hypot(d.x, d.z) || 1, v = hypot(H.vel.x, H.vel.z), k = (v > 2 ? (H.vel.x * d.x + H.vel.z * d.z) / v : sin(H.yaw) * d.x + cos(H.yaw) * d.z) / l, end = s > r.len - BACK.end;
  if (r.ride && end && !r.last) return 0; if (!end && (s < BACK.end || k > -.4)) return 1; return k < -.3 && mayBack(G, r) ? -1 : end ? 0 : 1;
}
