// The two Foremen under the carried house: through between their legs, up on them, their hands at the tight spots and where they put it down. For dev/film.mjs with Q='?place=dawn'
const g = window.game, done = ['z:hill', 'z:hill2', 'z:hill3']; g.newGame({ ...g.place.guest, place: 'dawn', check: 'hill', done, said: [...g.place.guest.said, 'd_start'] }); g.ui.page(); g.begin(); g.skip?.(); const G = g.G, H = G.hero, c = G.dawn.carry, V = H.pos.constructor, seg = {}, first = k => !seg[k] && (seg[k] = 1), S = Object.fromEntries(c.stops), ids = c.stops.map(q => q[0]), { min, max, abs, hypot, sign } = Math;
const f0 = g.R.frame.bind(g.R); let cam = null, look, fov = 60; g.R.frame = (...a) => { const C = g.R.cam; if (cam) { C.position.set(...cam); C.up.set(0, 1, 0); C.lookAt(...look); C.fov = fov; C.updateProjectionMatrix(); C.updateMatrixWorld(true); C.matrixWorldInverse.copy(C.matrixWorld).invert(); } return f0(...a); };
const out = (x, y, z) => new V(x, y, z).applyQuaternion(c.m.q).add(c.m.pos), loc = p => p.clone().sub(c.m.pos).applyQuaternion(c.m.q.clone().invert());
const jump = (id, s) => { const i = ids.indexOf(id); c.i = i; c.s = s; c.here = null; c.phase = 'go'; c.v = 2; c.pull = 0; c.roll = c.rv = 0; for (let k = 0; k < i; k++) G.done.add('c:' + ids[k]); c.eng.s = c.engineAt(); c.place(0); }, put = (x, y, z) => { const p = out(x, y, z); H.put(p.x, p.y, p.z, c.yaw); H.vel.set(0, 0, 0); };
const go = (p, r = .3) => { const x = p.x - H.pos.x, z = p.z - H.pos.z, d = hypot(x, z), k = min(1, d / .5) / max(d, .1); return d < r ? {} : { x: x * k, z: z * k, held: true }; };
// up at the back: over the old plates if there are any, else over his belt and the chest on his back
let n = 0; const limb = (name, y, back) => { const m = c.bro.limbs.find(l => l.i && l.f.name === name).m; return loc(new V(0, y, back).applyQuaternion(m.q).add(m.pos)); }, way = c.bro ? [() => limb('step', .07, -.85), () => limb('drawer', .55, 0), () => limb('tools', 1.72, -.05), () => new V(0, 0, -4.5), () => new V(0, 0, -2.4)] : [...c.e.steps.map(s => () => new V(s[0], s[1] + s[4], s[2])), () => new V(0, 0, -4.1), () => new V(0, 0, -2.4)];
const climb = i => { if (n >= way.length) return {}; const q = way[n](), l = loc(H.pos), p = out(q.x, q.y, q.z), d = hypot(p.x - H.pos.x, p.z - H.pos.z), on = H.st === 'ground'; if (on && d < .7 && abs(l.y - q.y) < .6) { n++; return {}; } if (H.cling) return { x: Math.sin(c.yaw), z: Math.cos(c.yaw), held: true, jump: i % 12 === 0 }; return { ...go(p, .05), jump: on && l.y < q.y - .5 && d < (c.bro ? 2.2 : 3.4) || H.st === 'air' && H.jumps < 2 && H.vel.y < 1 && l.y < q.y - (c.bro ? 1.6 : -.1) }; };
// first the two at the windows, before zero
const at = (i, t) => { t -= 6;
  H.hp = H.hpMax; G.foes.length = 0; let I = {}; if (t < 18) c.t = 0; /* the house waits */
  if (t < 0) { const w = t < -3 ? 1 : -1; if (first(0)) { H.put(-101, 17.1, 24, Math.PI); H.vel.set(0, 0, 0); } cam = out(w * 5.6, 1.8, w * 2.1).toArray(); look = out(w * 2.6, 1.15, w * 1.05).toArray(); fov = 48; }
  else if (t < 7) { if (first(1)) { H.put(-101, 17.1, 20, Math.PI); H.lock = false; g.cam().yaw = Math.PI; g.cam().fresh = true; } cam = null; if (t > .8) I = go(new V(-101, 0, -1.5)); }
  else if (t < 18) { if (first(2)) put(0, .2 - c.up, -10.5); { const y = Math.max(H.pos.y - 17, 0); cam = [-98.4, 20 + y * .55, 25.5]; look = [-101, 19.4 + y * .65, 12]; fov = 56; } if (t > 8) I = climb(i); }
  else if (t < 27) { if (first(3)) { jump('tip2', S.tip2 - 17); H.put(-119, 23.6, 10, -1.57); } cam = [-120.5, 33.5, 25]; look = [c.m.pos.x - 1, c.m.pos.y - 1.5, c.m.pos.z]; fov = 62; I = go(out(0, 0, -11), 3); }
  else if (t < 35) { const id = ids.includes('hook') ? 'hook' : 'down'; if (first(4)) { jump(id, S.last + 2); put(0, .3 - c.up, -10.5); } cam = [-138.8, 36.5, -14]; look = [c.m.pos.x - 1.5, c.m.pos.y - 1, c.m.pos.z]; fov = 70; I = go(out(0, 0, -11), 3); }
  else if (t < 62) { if (first(5)) { jump('down', S.down - 7); if ('off' in c) c.off = 1; H.put(-153, 30.1, -8.5, Math.PI); } cam = [-141.5, 42, -25]; look = [-151.5, 32, -14.8]; fov = 64; }
  // the page takes the stick as the camera sees it
  if (I.held) { const w = g.cam().yaw, s = Math.sin(w), k = Math.cos(w), { x, z } = I; delete I.z; I.x = -x * k + z * s; I.y = -x * s - z * k; } return I;
};
return { n: 24 * 68, at };
