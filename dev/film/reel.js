// the first point that reels him in (level 2, over the stopped lift), as it is played: he runs up, presses once, flies, lands, runs on. window.EYE: 'side' = from the side, 'near' = the point itself from close by
const g = window.game; g.newGame({ ...g.place.guest, check: 'base', place: 'wood' }); g.begin(); const G = g.G, H = G.hero, V = H.pos.constructor, h = G.hooks.find(h => h.id === 'g1'), { sin, cos, atan2, hypot } = Math; step(.3); g.skip?.(); step(.3); G.quiet = true; G.says && (G.says.length = 0); for (const f of G.foes) { f.gone = true; G.emit('gone', { f }); } G.foes = []; for (const [f, q] of [...g.foes]) { q.dispose?.(); g.foes.delete(f); }
H.put(144.3, 12.1, -81.8, atan2(-4, -3)); step(12); g.cam().snap(H, atan2(-4, -3)); step(.3);
let eye = null; const frame = g.R.frame.bind(g.R), C = g.R.cam; g.R.frame = p => { if (eye) { C.position.set(...eye[0]); C.up.set(0, 1, 0); C.lookAt(...eye[1]); C.fov = eye[2] || 60; C.updateProjectionMatrix(); C.updateMatrixWorld(); C.matrixWorldInverse.copy(C.matrixWorld).invert(); } frame(p); };
let st = 0, t0 = 0, down = 0; const to = (x, z, k = 1) => { const y = g.cam().yaw, dx = x - H.pos.x, dz = z - H.pos.z, l = hypot(dx, dz) || 1; return { x: (-dx * cos(y) + dz * sin(y)) / l * k, y: -(dx * sin(y) + dz * cos(y)) / l * k }; };
return { n: window.EYE === 'near' ? 30 : 165, at: (i, t) => {
  for (const f of G.foes) if (!f.dead) { f.drop = false; f.die({}); } G.fight = null; H.hp = H.hpMax; if (window.EYE === 'side') eye = [[128.5, 17.5, -80], [H.pos.x, H.pos.y + 1, H.pos.z], 46]; if (window.EYE === 'near') { const a = t * .5; eye = [[h.p.x + sin(a) * 3.2, h.p.y + .3 + sin(t) * .8, h.p.z + cos(a) * 3.2], h.p.toArray(), 40]; return {}; }
  if (st === 0) { if (hypot(H.pos.x - 140.2, H.pos.z + 84.7) < .5) { st = 1; t0 = t; } return to(140.2, -84.7); }
  if (st === 1) { if (t - t0 > .75) { st = 2; t0 = t; return { grip: true, act: 1 }; } return {}; }
  if (st === 2) { if (t - t0 > .3 && H.st === 'ground' && !down) { down = t; console.log('landed after', (t - t0).toFixed(2), H.pos.toArray().map(v => v.toFixed(1)).join(' ')); } return down && t - down > .15 ? to(133.6, -97) : { grip: t - t0 < .12 }; }
} };
