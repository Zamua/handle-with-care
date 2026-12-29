// The picture while he stands on a wall or a ceiling. Body and camera are worked out as if his plate were level ground, each in a frame of its own (sim/tilt.js), and laid into the world afterwards. The camera turns after him, slower than he does
import * as THREE from 'three'; import { Frame, Tilted, TILT, facing, upOf } from '../sim/tilt.js'; import { within } from '../sim/plate.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { atan2, hypot, min, exp } = Math, UP = new V3(0, 1, 0), ONE = new V3(1, 1, 1), a = new V3(), b = new V3(), M = new M4(), fold = new Q4(), Q = new Q4();
// soft: how closely the camera follows a bend, fast: how fast it may turn at most (rad/s)
export const VIEW_TURN = { soft: 7, fast: 4.4 };
// him, as something that stands in this frame sees him
function seen(H, F, ph, pos, up) { const v = Object.create(H); const d = F.near(facing(H, a), a); v.pos = pos; v.vel = F.near(H.vel); v.yaw = up || hypot(d.x, d.z) < .05 ? H.yaw : atan2(d.x, d.z); v.ph = ph; v.tilt = null; return v; }
// ---- the camera. set.upright: the picture never turns
export function camStep(cam, dt, H, I, set) {
  follow(cam, dt, H, I, set); if (cam.keep) { /* never into what stands at both ends of the room, however close to it he is */ const p = cam.c.position, z = Math.min(cam.keep[1], Math.max(cam.keep[0], p.z)); if (z !== p.z) { p.z = z; cam.eye.copy(p); } } const w = cam.perch, k = cam.pk = (cam.pk || 0) + ((w && cam.free > .5 ? 1 : 0) - (cam.pk || 0)) * (1 - exp(-dt * (w ? 4 : 7))); if (w) { cam.pw ??= { eye: w.eye.clone(), at: w.at.clone() }; const e = 1 - exp(-dt * 5); cam.pw.eye.lerp(w.eye, e); cam.pw.at.lerp(w.at, e); } if (!cam.pw) return; if (k < .004) { cam.pw = null; cam.pk = 0; return; }
  // perch { eye, at }: somebody up on a wall has a place chosen for the picture, until he looks round himself
  const c = cam.c, q = k * k * (3 - 2 * k); c.position.lerp(cam.pw.eye, q); M.lookAt(c.position, cam.pw.at, UP); c.quaternion.slerp(Q.setFromRotationMatrix(M), q); cam.eye.copy(c.position); c.getWorldDirection(cam.fwd); cam.lookAt.copy(cam.fwd).multiplyScalar(30).add(cam.eye);
}
function follow(cam, dt, H, I, set) {
  const up = set?.upright ? UP : upOf(H); let C = cam.tilt; if (!C && up.y > 1 - 1e-6 && !H.tilt) return cam.step(dt, H, I, set); if (!C) C = cam.tilt = new Frame();
  const mid = b.copy(H.pos).addScaledVector(upOf(H), TILT.mid).clone(), ang = C.up.angleTo(up), rest = C.lean(up, min(VIEW_TURN.fast * dt * min(1, (cam.go = (cam.go || 0) + dt * 5)), ang * (1 - exp(-dt * VIEW_TURN.soft))), mid, cam.fwd); if (rest < .02) cam.go = 0;
  const ph = cam.ph, p = C.in(mid); p.y -= TILT.mid; const v = seen(H, C, C.ph ??= new Tilted(ph, C), p); { const u = upOf(H); if (C.up.dot(u) > -.98) { fold.setFromUnitVectors(u, C.up); C.near(v.vel.copy(H.vel).applyQuaternion(fold), v.vel); const d = C.near(facing(H, a).applyQuaternion(fold), a); v.yaw = atan2(d.x, d.z); } } cam.ph = C.ph; const pr = cam.prey; if (pr) cam.prey = { ...pr, p: C.in(pr.p) }; try { cam.step(dt, v, I, set); } finally { cam.ph = ph; cam.prey = pr; }
  const c = cam.c; C.out(c.position, c.position); c.quaternion.premultiply(C.q); C.out(cam.eye, cam.eye); C.far(cam.fwd, cam.fwd); C.out(cam.lookAt, cam.lookAt);
  if (rest < .01 && up.y > 1 - 1e-6 && !H.tilt) { const y = C.yaw; a.set(cam.at.x, cam.y, cam.at.z); C.out(a, a); cam.at.copy(a); cam.y = a.y; cam.gy = H.pos.y; cam.was = H.pos.clone(); cam.px.v = H.vel.x; cam.py_.v = H.vel.y; cam.pz.v = H.vel.z; cam.yaw += y; cam.py = H.yaw; cam.tilt = null; cam.go = 0; }
}
// ---- his body and all he carries. step: draws him in the frame he is given
export function bodyStep(hob, R, H, step) {
  const F = H.tilt; if (!F) { if (hob.tilted) { hob.tilted = null; hob.p0 = null; hob.lock = [null, null]; } return step(H); }
  if (!hob.tilted) { hob.tilted = F; hob.p0 = null; hob.lock = [null, null]; } const v = seen(H, F, F.ph ??= new Tilted(H.ph, F), F.in(H.pos), true), C = R.cam.position, c0 = C.clone(); F.in(C, C); step(v); C.copy(c0);
  M.compose(F.t, F.q, ONE); hob.B.root.premultiply(M); hob.b.dennis.loose?.premultiply(M); hob.B.flush(); hob.rocket?.moved(M, F.q); for (const p of new Set([hob.crank, ...Object.values(hob.props)])) if (p?.on) { p.mesh.position.applyMatrix4(M); p.mesh.quaternion.premultiply(F.q); } hob.grown?.follow(hob.crank); hob.q?.matrix.premultiply(M);
}
// ---- a robot on a wall. What flies off him is handed over in the world
const spots = ['puff', 'star', 'sparks', 'scrap', 'lamp', 'skirt', 'ringUp', 'boom'];
export function foeStep(g, dt, fx, G) {
  const f = g.f, F = f.tilt; if (!F || g.parts) return g.step(dt, fx, G); const X = Object.create(fx); X.p = (o, ...r) => { F.out(a.set(o.x, o.y, o.z), a); b.set(o.vx || 0, o.vy || 0, o.vz || 0); F.far(b, b); return fx.p({ ...o, x: a.x, y: a.y, z: a.z, vx: b.x, vy: b.y, vz: b.z }, ...r); }; for (const n of spots) if (fx[n]) X[n] = (p, ...r) => fx[n](p?.isVector3 ? F.out(p) : p, ...r);
  within(f, V => g.step(dt, X, V)); if (g.parts) return; M.compose(F.t, F.q, ONE); g.B.root.premultiply(M); g.B.flush();
}
