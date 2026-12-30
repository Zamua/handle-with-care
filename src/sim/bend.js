// Where Hob will be in t seconds if he goes on as he does now, his bend included: whoever only runs round a boss runs into it, whoever stops, turns or rolls out of it late does not. watch() once a step by the boss who wants to know, then where()
import { Vector3 } from 'three';
const { hypot, atan2, sin, cos, PI, min, max } = Math, wrap = x => atan2(sin(x), cos(x)), TOP = 7, TURN = 2.2;
export function watch(G, dt) {
  const B = G.bend ??= { w: 0, yaw: null }, v = G.hero.vel, s = hypot(v.x, v.z); if (s < 1.5) { B.yaw = null; B.w *= Math.exp(-dt * 6); return; }
  const y = atan2(v.x, v.z); if (B.yaw !== null) { const w = wrap(y - B.yaw) / dt; /* a sharp turn is a new way, not a bend */ if (Math.abs(w) > 9) B.w = 0; else B.w += (max(-TURN, min(TURN, w)) - B.w) * min(1, dt * 4); } B.yaw = y;
}
export function where(G, t, o = new Vector3()) {
  const H = G.hero, s = min(TOP, hypot(H.vel.x, H.vel.z)), w = G.bend?.w || 0, y = atan2(H.vel.x, H.vel.z); o.copy(H.pos); if (s < .5 || t <= 0) return o; const n = 6, e = s * t / n; for (let i = 0; i < n; i++) { const a = y + w * t * (i + .5) / n; o.x += sin(a) * e; o.z += cos(a) * e; } return o;
}
