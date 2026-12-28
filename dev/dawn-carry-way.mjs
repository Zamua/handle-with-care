// The way with the carried house, by keys alone. Used by dawn-carry.mjs and walk-dawn.mjs
import * as THREE from 'three'; import { boarder } from './board-kit.mjs'; import { hauls } from './dawn-haul-way.mjs';
export function carryWay(K) {
  const { G, H, tick, wait } = K, c = () => G.dawn.carry, { hypot, sin, cos, random } = Math, dt = 1 / 60, W = {};
  W.ok = (n, v) => { if (v) console.log('  ok', n); else K.bad(n); return v; };
  // beside the house, wherever it goes; from (x, z) seen from it: ahead is z
  const beside = (x, z) => { const m = c().m.pos, y = c().yaw; return [m.x + cos(y) * x + sin(y) * z, m.z - sin(y) * x + cos(y) * z]; };
  W.to = (x, z, r = 1) => { const d = K.dist(x, z); return d < r ? {} : { x: (x - H.pos.x) / d, z: (z - H.pos.z) / d, held: true, jump: (K.T % 1.7 < dt * 1.5 || K.T % 1.7 > .3 && K.T % 1.7 < .3 + dt * 1.5 && H.st === 'air') && Math.abs(H.vel.x) + Math.abs(H.vel.z) < 1 }; };
  // he came down into a yard or a street below: up again on foot, the way a player would look for
  W.up = (x, y, z) => { const L = boarder(K, THREE).find(H.pos, [x, y, z], 4); if (!L) return false; console.log('  up again from ' + K.at() + ', ' + L.length + ' steps'); let t = 0; for (let i = 1; i < L.length && t < 60;) { const q = L[i], d = K.dist(q.x, q.z), slow = Math.abs(H.vel.x) + Math.abs(H.vel.z) < 1; if (d < 1 && H.pos.y > q.y - .8) { i++; continue; } tick({ x: (q.x - H.pos.x) / Math.max(d, .1), z: (q.z - H.pos.z) / Math.max(d, .1), held: true, jump: (q.hop && d < 3 || slow) && (K.T % .9 < dt * 1.5 || K.T % .9 > .3 && K.T % .9 < .3 + dt * 1.5 && H.st === 'air') }); t += dt; } return true; };
  // if a wall stands between them (he may have come down into a yard), he tries round it, further each time
  W.follow = (id, t = 60) => { let n = 0, idle = 0, side = 1, far = 1.5; const was = H.pos.clone(); while (!G.done.has('c:' + id) && c().here !== id && n < t) { const [x, z] = beside(0, -11), d = K.dist(x, z); if (G.fight || d < 3 || Math.hypot(H.pos.x - was.x, H.pos.z - was.z) > 1) { was.copy(H.pos); idle = 0; } else if ((idle += dt) > 4) { for (let q = 0; q < 1 && H.st !== 'ground' && H.pos.y < c().m.pos.y - 4; q += dt, n += dt) tick({}); if (H.pos.y < c().m.pos.y - 4 && H.st === 'ground' && W.up(x, c().m.pos.y, z)) { idle = 0; continue; } /* an alley too narrow for the board: out at one of its ends */ if (H.pos.y < c().m.pos.y - 4 && H.st === 'ground') { const w = Math.floor(Math.random() * 4) * Math.PI / 2; for (let q = 0; q < 3; q += dt, n += dt) tick({ x: sin(w), z: cos(w), held: true, jump: K.T % 1.2 < dt * 1.5 }); idle = 3; continue; } const a = (x - H.pos.x) / d, b = (z - H.pos.z) / d; for (let q = 0; q < far; q += dt, n += dt) tick({ x: b * side - a * .3, z: -a * side - b * .3, held: true, jump: K.T % 1.2 < dt * 1.5 }); side = -side; far += .7; idle = 0; continue; } tick(G.fight ? { x: sin(K.T) * .7, z: cos(K.T) * .7 } : W.to(x, z, 2)); n += dt; } return W.ok('it comes to ' + id + ' ' + n.toFixed(0) + 's, ' + K.at(), c().here === id || G.done.has('c:' + id)); };
  // out at the door and down, when who is left waits on the ground
  const leave = () => { const m = c().m.pos, y = c().yaw, X = H.pos.x - m.x, Z = H.pos.z - m.z, x = X * cos(y) - Z * sin(y), z = X * sin(y) + Z * cos(y); tick(W.to(...(H.pos.y - m.y > 2 ? beside(9, z) : Math.abs(x) > .5 && z > -3 ? beside(0, Math.max(z - .8, -2.4)) : beside(0, -9)), .1)); };
  const leaveIt = () => { let t = 0; while (H.pos.y - c().m.pos.y > -6.4 && t < 25) { if (K.dist(c().m.pos.x, c().m.pos.z) < 5.5) leave(); else tick(W.to(...beside(t % 6 < 3 ? 0 : 9, -13), .1)); t += dt; } };
  // up the brother at the back and in at the door: the step on his belt, the chest on his back, the porch. x: where he stands in the end
  W.climb = (x, z = 0) => { for (let n = 0; n < 2; n++) if (climb(x, z)) return W.ok('aboard', true); return W.ok('aboard', climb(x, z)); };
  const climb = (x, z) => {
    const inv = () => c().m.q.clone().invert(), loc = p => p.clone().sub(c().m.pos).applyQuaternion(inv()), limb = (n, y, back) => () => { const m = c().bro.limbs.find(l => l.i && l.f.name === n).m, p = H.pos.clone().set(0, y, back).applyQuaternion(m.q).add(m.pos), l = loc(p); return [l.x, l.z, l.y]; };
    const B = [limb('step', .07, -.85), limb('drawer', .55, 0), limb('tools', 1.72, -.05), () => [0, -4.5, 0], () => [0, -2.4, 0], () => [x, z, 0]]; let t = 0, i = 0;
    while (i < B.length && t < 26) {
      const [X, Z, Y] = B[i](), l = loc(H.pos), p = H.pos.clone().set(X, Y, Z).applyQuaternion(c().m.q).add(c().m.pos), d = K.dist(p.x, p.z), on = H.st === 'ground'; if (on && d < .7 && Math.abs(l.y - Y) < .6) { i++; continue; } if (on && i && l.y < Y - 3) { i = 0; continue; }
      // hanging at an edge: up he goes, with the stick ahead
      if (H.cling) { const y = c().yaw; tick({ x: sin(y), z: cos(y), held: true, jump: K.T % .5 < dt }); t += dt; continue; } if (on && i + 1 < B.length && Math.abs(l.y - B[i + 1]()[2]) < .6 && l.z > B[i + 1]()[1] - .7) { i++; continue; }
      // first behind him, then straight at him
      if (i === 0 && on && (l.z > Z - .9 || Math.abs(l.x - X) > .8)) { const [bx, bz] = beside(Math.abs(l.x) < 5 && l.z > Z ? 6 * Math.sign(l.x || 1) : 0, l.z > Z && Math.abs(l.x) < 5 ? l.z : -10); tick(W.to(bx, bz, .3)); t += dt; continue; }
      const k = Math.min(1, d / .5); tick({ x: (p.x - H.pos.x) / Math.max(d, .1) * k, z: (p.z - H.pos.z) / Math.max(d, .1) * k, held: true, jump: on && l.y < Y - .5 && d < 2.2 || H.st === 'air' && H.jumps < 2 && H.vel.y < 1 && l.y < Y - 1.6 }); t += dt;
    }
    return i >= B.length;
  };
  W.pull = id => { let t = 0; const [x, z] = beside(0, -10); while (!G.done.has('c:' + id) && t < 14) { tick({ ...(t < 3 ? W.to(x, z, 2) : {}), ...(H.cling?.hold ? { x: H.cling.hold.n.x, z: H.cling.hold.n.z } : {}), grip: t > 3 }); t += dt; } return W.ok('pulled straight', G.done.has('c:' + id)); };
  W.all = put => {
    if (put !== false) H.put(-98, 17.1, 22, Math.PI); wait(.3); /* under both of them */ K.go(-101, 17); K.go(-101, 1); const Q = hauls(K, THREE); if (!G.zones.hill.fin && !Q.heap()) return false; if (!W.follow('go', 20)) return false; wait(1.2);
    if (!W.follow('tip1')) return false; wait(1); W.climb(1.9); { let t = 0; while (!G.done.has('c:tip1') && t < 12) { tick(); t += dt; } if (!W.ok('straight again', G.done.has('c:tip1'))) return false; }
    { let t = 0; while (c().here !== 'tree' && t < 40) { tick(); t += dt; } W.ok('he rides along ' + K.at(), c().here === 'tree' && c().aboard(H)); } leaveIt(); Q.tree(); if (!W.ok('the tree is off the road', G.done.has('c:tree'))) return false; if (!W.follow('tip2')) return false; if (!W.pull('tip2')) return false;
    if (!W.follow('last')) return false; if (!W.follow('hook')) return false; Q.hooks(); if (!W.ok('the front one can go', G.done.has('c:hook'))) return false; if (!W.follow('down')) return false; { let t = 0; while (!G.done.has('c:down') && t < 15) { tick(); t += dt; } W.ok('the house stands on its plot', G.done.has('c:down')); } K.screw('lamps_hill'); return W.ok('the hill is right', G.done.has('lit:hill'));
  };
  return W;
}
