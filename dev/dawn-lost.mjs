// node dev/dawn-lost.mjs: the Lost Property of the last level that lies in hard places. Each one is fetched by keys alone, from the ground that anybody walks on. Bake first: python3 bake/dawn.py dry
process.env.PLACE = 'dawn'; const { start, THREE } = await import('./home-kit.mjs'); let bad = 0;
// a jump to x, z, on to y: straight there, the second jump at the top, then the glide. h: when to jump again
const hop = (K, x, y, z, q = {}) => { const { H } = K; let t = 0, two = 0; while (t < 7) { const d = K.dist(x, z), k = Math.min(1, d / .7), I = { x: (x - H.pos.x) / (d || 1) * k, z: (z - H.pos.z) / (d || 1) * k, held: d > 4 || H.vel.y > 0 }; if (!t) I.jump = true; else if (H.st === 'air' && !two && H.vel.y < (q.h ?? 1)) { I.jump = true; two = 1; } K.tick(I); t += 1 / 60; if (t > .3 && H.st === 'ground' && Math.abs(H.pos.y - y) < .8 && K.dist(x, z) < 1.3) return true; if (t > .5 && H.st === 'ground' && Math.abs(H.pos.y - y) > 1.2) break; } return false; };
const way = (id, from, steps, save = {}) => { for (let a = 0; a < 6; a++) { const K = start(save, { silent: 1 }), G = K.G, H = K.H; G.quiet = true; K.wait(.5); H.put(...from, 0); K.wait(.4); let i = 0; for (; i < steps.length; i++) { const s = steps[i]; if (typeof s === 'function' ? !s(K) : !hop(K, s[0], s[1], s[2], { h: 2 - a * 1.2, ...(s[3] || {}) }) && !G.found.has(id)) break; K.wait(.15); } if (G.found.has(id)) return console.log('ok ', id, 'after', i, 'moves'); if (a === 5) { bad++; console.log('NO ', id, 'stopped at move', i + 1, K.at(), H.st); } } };
const run = (x, z) => K => { let t = 0; while (K.dist(x, z) > .5 && t < 9) { const d = K.dist(x, z), k = Math.min(1, d); K.tick({ x: (x - K.H.pos.x) / d * k * .9, z: (z - K.H.pos.z) / d * k * .9, held: true }); t += 1 / 60; } return K.dist(x, z) < .8; };
// on to the cable, over to the one beside it, and up from there at the right moment
const cables = K => { const { H, G } = K; let r0 = null, up = 0; for (let t = 0; t < 16; t += 1 / 60) { const on = H.st === 'rail', I = on ? {} : { x: 1, jump: t < .02 }; if (on) { r0 ??= H.rail.r; if (H.rail.r === r0 && H.pos.x > 0) I.z = 1; if (H.rail.r !== r0 && !up && H.pos.x > 19.5) up = I.jump = true; } K.tick(I); if (G.found.has('z_quay1')) return true; } return false; };
const CRANE = [[53, 8, -41.6], run(53.4, -43.6), [60, 12.8, -46], run(64.7, -46), [66.3, 14.6, -46], [63.4, 18.5, -43]];
way('z_quay2', [50, 3.1, -46], [...CRANE, run(62, -20.6)]);
way('z_quay3', [50, 3.1, -46], [...CRANE, run(62.4, -26), [77, 20.5, -26, { h: -4 }], run(77, -7)]);
way('z_quay1', [-37, 16.6, -60], [cables]);
way('z_market1', [-45, 20.3, -90], [[-38, 21.2, -76], [-38, 24.2, -75]]);
way('z_rock1', [50, 3.1, -46], [[53, 8, -41.6], run(52.6, -40.6), [51.3, 13, -37.5, { h: 0 }]]);
way('z_hill1', [-151, 52.75, -1.8], [[-151, 55.6, 1], run(-152, 2), [-153, 58.4, -.2], [-150, 63.4, -4, { h: 0 }]]);
console.log(bad ? 'NOT YET' : 'ALL CAN BE FETCHED'); process.exit(bad);
