// the second big fight of the great ship. RUN=lift|slam|hole|bell|back [own: through the game's own camera]
const [K, OWN] = window.ENV.RUN.split(' '), g = window.game; g.newGame({ place: 'ship', check: 'house', lvl: 11, cur: 'tacker', arms: { tacker: { lvl: 4, ammo: 110 } }, said: ['t:boom', 't:hot', 't:solder'], done: ['r:room1', 'r:room2', 'r:room3', 'z:belts', 'z:stairs', 'z:ball', 'd:ballout'] }); g.begin();
const G = g.G, H = G.hero, S9 = G.house9, l = S9.lid, z = G.zones.shop, keep = () => { H.hpMax = H.hp = 9e5; }, kill = f => { f.gone = true; G.emit('gone', { f }); }, none = () => { for (const f of [...G.foes]) kill(f); G.foes = []; };
const wave1 = () => { none(); S9.go = true; z.on = true; G.fight = z; z.wave = 0; z.left = 0; G.wave(z, 1); step(.05); }, until = (st, max = 40) => { let t = 0; while (l.st !== st && t < max) { keep(); step(.05); t += .05; } }, cam = f => t => OWN ? null : f(t);
const R = {
  lift() { put(56, 44.05, -52, Math.PI + .5); wave1(); return { t: 9.5, each: keep, cam: cam(() => [[64, 50, -46], [51, 49, -67], 58]) }; },
  slam() { put(56, 44.05, -50, Math.PI + .5); wave1(); until('seek'); return { t: 9, each: keep, keys: t => t > 3.2 && t < 4.6 ? { x: 1, z: .2 } : {}, cam: cam(() => [[66.5, 51, -43], [52, 47, -55], 60]) }; },
  hole() { put(54, 44.05, -50, Math.PI + .5); wave1(); until('aim'); none(); return { t: 7, each: keep, keys: () => { const x = l.p.x - 1.2 - H.pos.x, d = l.p.z - .6 - H.pos.z, q = Math.hypot(x, d) || 1, k = Math.min(1, q / .8); return l.st === 'aim' ? { x: x / q * k, z: d / q * k } : {}; }, cam: cam(() => [[l.p.x + 7, 50.5, l.p.z + 9], [l.p.x - 1, 45.6, l.p.z], 56]) }; },
  bell() { put(67.6, 44.05, -53.6, Math.PI / 2); wave1(); let n = 0; for (const f of G.foes) f.pos.set(50 + n++ * 2.4, 44.05, -52); return { t: 17, at: [[.6, { act: true }]], each: keep, keys: t => t > 1 && t < 2 ? { x: -.3, z: -1 } : {}, cam: cam(t => t < 3 ? [[62, 46.4, -47], [70, 45.4, -53], 56] : [[55, 49, -44], [64, 45.4, -53.4], 62]) }; },
  back() { put(56, 44.05, -52, Math.PI + .5); wave1(); until('hover'); none(); z.wave = 2; z.left = 0; l.falls = 5; return { t: 14, each: keep, cam: cam(() => [[62, 51, -48], [50, 48, -67], 58]) }; },
};
return R[K]();
