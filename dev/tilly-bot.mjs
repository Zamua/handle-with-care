// Somebody who plays Big Tilly with keys alone, for dev/tilly.mjs and dev/tilly-dry.mjs. how: ram (at the wall of water, as it should be), swallow, idle. think() gives the keys for the next step
const process_ = globalThis.process?.env || {}; /* SKIP=n0: he goes past that one at first */
const { sin, cos, atan2, hypot, max, min, abs, PI } = Math;
export function player(K, R, HOW = 'ram') {
const { G, H } = K, S = G.dawn, B = S.ride, T = S.tilly, at = p => atan2(p.x - H.pos.x, p.z - H.pos.z), far = p => hypot(p.x - H.pos.x, p.z - H.pos.z);
const steer = (w, o = {}) => { const d = atan2(sin(w - B.yaw), cos(w - B.yaw)), e = max(-1, min(1, -d * 1.8)), s = sin(B.yaw), c = cos(B.yaw), f = abs(d) > 1.2 ? .3 : 1; return { x: f * s - e * c, z: f * c + e * s, face: B.yaw, fire: false, ...o }; }, SEA = R.SEA.p, mid = { x: SEA[0], z: SEA[1] };
// up the way, one step after the other
let air = 0, wait = 0, step = 0, tries = 0, was = ''; const place = l => H.pos.clone().setFromMatrixPosition(l.M); const climb = () => {
  const C = T.climb, RR = T.round, L = C.L.filter(l => l.R === RR), P = C.left(RR), I = {}; if (!P.length) return I; const near = P.find(p => (process_.SKIP !== p.id || P.length === 1) && H.pos.distanceTo(p.grab) < (p.kind === 'anchor' ? 12.5 : 7.7) + (p.held ? 2.5 : 0)); if (near && H.st === 'ground' && !H.lock) { I.grip = true; wait = 0; return I; }
  if (H.hook) { const n = L.find(l => l.h === H.hook.h), to = place(L[L.indexOf(n) + 1]), w = at(to); I.x = sin(w); I.z = cos(w); I.grip = true; const v = H.vel.x * sin(w) + H.vel.z * cos(w); if (H.hook.t > .5 && v > 5 && H.vel.y > 1 || H.hook.t > 6) { I.grip = false; I.jump = true; step = L.indexOf(n) + 1; } return I; }
  if (T.fly) { step = C.reach?.[RR] ? C.reach[RR].i + 1 : 0; return I; }
  if (H.st === 'ground') { for (let i = L.length - 1; i >= 0; i--) { const l = L[i]; if (!l.h && far(place(l)) < l.w / 2 + .3 && abs(H.pos.y - place(l).y) < .5) { if (step !== i + 1) { step = i + 1; tries = 0; } break; } if (!i && H.pos.y < place(L[0]).y - .5 && step > 0 && far(T.spot[R.UP[RR]]) < 24) step = 0; } air = 0; }
  if (H.cling) return { jump: K.T % .5 < .04, held: false };
  let n = L[step]; if (!n) { const p = T.spot[1]; if (RR === 2) { const w = at(p); return { x: sin(w), z: cos(w), jump: K.T % .6 < .1, held: true }; } return I; }
  if (n.h) { const p = n.h.p, w = at(p); if (H.st === 'ground') { wait += 1 / 60; I.x = sin(w); I.z = cos(w); if (wait > .15) { I.jump = I.held = true; wait = 0; } } else { I.x = sin(w); I.z = cos(w); I.grip = true; I.held = true; air += 1 / 60; if (air > .35 && air < .38) I.jump = true; } return I; }
  const p = place(n), w = at(p), d = far(p); if (H.st === 'ground') { wait += 1 / 60; if (n.k === 'breathe' && n.s < .6 || n.fall) return I; I.x = sin(w); I.z = cos(w); if (wait > .12 && (d < 6.6 || p.y > H.pos.y + .4 && d < 7.4 || !K.G.ph.floor(H.pos.x + sin(w) * .8, H.pos.y + .5, H.pos.z + cos(w) * .8, 2))) { I.jump = true; wait = 0; } I.held = true; }
  else { air += 1 / 60; const k = min(1, d / 1.2); I.x = sin(w) * k; I.z = cos(w) * k; I.held = d > 2; if (H.jumps === 1 && H.vel.y < .6 && (p.y > H.pos.y - .3 || d > 3)) I.jump = true; } return I;
};
return {
  steer, get step() { return step; },
  think() {
    const m = T.move, key = m?.m; if (key !== was) { was = key; if (key === 'on') step = wait = 0; } let I = {}; if (HOW === 'idle') I = B.rider ? { x: 0, z: 0 } : {}; else if (T.st === 'sleep') I = K.dist(T.mid.x, T.mid.z) > 120 ? steer(at(T.mid)) : steer(at(T.mid) + PI / 2); else if (T.st === 'lure') I = steer(at(T.rig.base), { fire: K.dist(T.rig.base.x, T.rig.base.z) > 120 });
  else if (T.st === 'fight') {
    if (T.fly?.up) climb(); if (!B.rider) I = climb(); else {
      const wall = T.waves.find(w => w.k === 'wall' && !w.did), ring = T.waves.find(w => w.k === 'ring' && !w.did && abs(hypot(H.pos.x - w.p.x, H.pos.z - w.p.z) - w.r - 12) < 9), warn = G.warns.find(w => hypot(H.pos.x - w.p.x, H.pos.z - w.p.z) < (w.r || 15) + 12), rope = !T.round && T.climb.left(0)[0], held = rope && rope.held;
      if (wall) I = steer(wall.yaw + PI); else if (m.m === 'gulp' && m.on > 0) I = steer(at(m.mouth) + (HOW === 'swallow' ? 0 : PI), { fire: HOW !== 'swallow' }); else if (held) I = steer(atan2(H.pos.x - T.rig.base.x, H.pos.z - T.rig.base.z), { grip: true, fire: true }); else if (rope && m.m === 'pant') I = steer(at(rope.buoy), { brake: 0, grip: far(rope.buoy) < 19.5 }); else if (warn && m.m !== 'wall') I = steer(atan2(H.pos.x - warn.p.x, H.pos.z - warn.p.z), { fire: true }); else I = K.dist(mid.x, mid.z) > 230 ? steer(at(mid)) : steer(B.yaw + .3); if (ring) I.jump = I.held = true; if (m.m === 'sweep' && m.arm) { const h = T.rig.hand[m.s > 0 ? 0 : 1]; if (hypot(h.w.x - H.pos.x, h.w.z - H.pos.z) < 40) I.jump = I.held = true; } }
  }
    return I;
  } }; }
