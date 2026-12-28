// The way of the carried house in six pieces, seen from outside. For dev/film.mjs with Q='?place=dawn'; 24 pictures a second
const g = window.game, done = ['z:hill', 'z:hill2', 'z:hill3']; g.newGame({ ...g.place.guest, place: 'dawn', check: 'hill', done, said: [...g.place.guest.said, 'd_start'] }); g.ui.page(); g.begin(); g.skip?.(); const G = g.G, H = G.hero, c = G.dawn.carry, V = H.pos.constructor, seg = {}, first = k => !seg[k] && (seg[k] = 1);
const f0 = g.R.frame.bind(g.R); let cam = [-94, 23, -6], look = [-101, 21, 12], fov = 60; g.R.frame = (...a) => { const C = g.R.cam; C.position.set(...cam); C.up.set(0, 1, 0); C.lookAt(...look); C.fov = fov; C.updateProjectionMatrix(); C.updateMatrixWorld(true); C.matrixWorldInverse.copy(C.matrixWorld).invert(); return f0(...a); };
const jump = (i, s, phase = 'go') => { c.i = i; c.s = s; c.here = null; c.phase = phase; c.v = 2; c.pull = 0; c.roll = c.rv = 0; for (let k = 0; k < i; k++) G.done.add('c:' + c.stops[k][0]); c.eng.s = c.engineAt(); c.place(0); }, on = (x, z) => { const p = new V(x, .1, z).applyQuaternion(c.m.q).add(c.m.pos); H.put(p.x, p.y, p.z, c.yaw); H.vel.set(0, 0, 0); }, mid = (k = 0) => [c.m.pos.x, c.m.pos.y + k, c.m.pos.z], S = c.stops.map(q => q[1]);
const at = (i, t) => {
  H.hp = H.hpMax; G.foes.length = 0; let I = {};
  if (t < 9) { if (first(1)) { H.put(-97.2, 17.1, 6, 0); H.yaw = 0; } cam = [-95.6, 20 + t * .4, -9 + t * .5]; look = mid(-2 - t * .1); }
  else if (t < 20) { if (first(2)) { jump(1, S[1] - 7); H.put(-100, 17.1, -17.4, 0); } cam = [-97.5, 27.5, -27]; look = mid(-1.5); if (t > 14 && first(21)) on(1.9, 0); if (t > 15 && t < 17) { cam = mid(1.9); const p = new V(-1.6, 1.9, -2.7).applyQuaternion(c.m.q).add(c.m.pos), q = new V(1.4, .9, 1.4).applyQuaternion(c.m.q).add(c.m.pos); cam = p.toArray(); look = q.toArray(); fov = 78; } else fov = 60; }
  else if (t < 30) { if (first(3)) { jump(2, S[2] - 5); H.put(-121.6, 23.6, 11.4, -Math.PI / 2); } cam = [-117.4, 31, 24]; look = [-122, 27, 8]; if (t > 24.5) I = { grip: true }; }
  else if (t < 41) { if (first(4)) { jump(3, S[3] - 7); H.put(-119, 23.6, 10, -Math.PI / 2); } cam = [-116.4, 29, 1.5]; look = mid(-2); if (t > 36) I = { grip: true }; }
  else if (t < 51) { if (first(5)) { jump(4, S[4] - 2); H.put(-147.4, 30.1, 0, 0); } cam = [-148.5, 41, -27]; look = mid(-1); }
  else { if (first(6)) { jump(5, S[5] - 9); H.put(-153, 30.1, -11.8, Math.PI); } cam = [-141.5, 43, -19]; look = [-155, 32, -14.8]; }
  return I;
};
return { n: 24 * 72, at };
