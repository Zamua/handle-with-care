// the rail that starts at the ballroom's far door, seen from five sides, then the teapot: from the roof through the hole into the armchair. node dev/film.mjs . out.mp4 1280x720 5 dev/film/ship_tea.js with Q=?place=ship
const g = window.game; g.newGame({ ...g.place.guest, check: '', place: 'ship' }); g.begin(); const G = g.G, H = G.hero; step(.3); g.skip?.(); step(.3); G.time = 9;
let eye = null; const frame = g.R.frame.bind(g.R), C = g.R.cam; g.R.frame = p => { if (eye) { C.position.set(...eye[0]); C.up.set(0, 1, 0); C.lookAt(...eye[1]); C.fov = eye[2] || 60; C.updateProjectionMatrix(); C.updateMatrixWorld(); C.matrixWorldInverse.copy(C.matrixWorld).invert(); } g.R.lens = null; frame(p); };
G.done.add('z:ball'); G.open('ballout');
const S = [[[60, 40.1, 14, 3.14], [[60.9, 42.5, 16], [60.1, 41.6, 4], 62]], [[60, 40.1, 11, 3.14], [[58, 41.9, 10.6], [60.3, 41.3, 7], 70]], [[60, 40.1, 12, 3.14], [[61.6, 42.2, 9.6], [61, 43.5, 0], 66]], [[60, 44.1, -46, 0], [[57, 47.5, -51], [61, 47.5, -38], 62]], [[60, 44.1, -46, 3.4], [[61, 53, -39], [50, 47.5, -69], 34]]];
const N = S.length * 2, LANE = [[54, 46.6, -54.5], [49.4, 49.2, -69], 62], ROOM = [[52.4, 46.4, -69.2], [49.6, 45.4, -71.3], 72]; let go = -1;
return { n: N + 85, at: i => { H.hp = H.hpMax = 999; if (G.says) G.says.length = 0;
  if (i < N) { G.quiet = true; if (i % 2 === 0) { const [p, e] = S[i / 2]; H.put(...p); eye = e; } return {}; }
  if (i === N) { G.quiet = false; H.put(56, 44.1, -47, 3.3); eye = LANE; } const l = G.house9.lid, z = G.zones.shop; for (const f of G.foes) f.stag = 9; if (go < 0 && z.on && i > N + 8) { go = i; l.to('shake'); } if (go >= 0 && l.tea.st === 'hop') eye = ROOM; return {}; } };
