// The wide wood round the way through Tall Acre (bake/vast_wood.py): what is found there, small groups of robots, places for people, what turns and what rings
const HEAPS = [[-34, 3.03, 85, 'wwm'], [-63, 2.47, 93, 'wms'], [-72, 2.53, 74, 'wwa'], [30, 2.87, 84, 'ww'], [66, 2.51, 99, 'wws'], [19.7, 2, 107.3, 'wmw'], [-19.4, 2.04, 102.7, 'aw'], [-84, 3.91, 90, 'wws'], [-70, 3.58, 27, 'wwm'], [-30, 2.44, 28, 'ww'], [58, 2.59, 20, 'wwa'], [64, 2.73, 30, 'wms'], [-92, 2.64, 50, 'www'],
  [-47, 19.52, -13, 'wwa'], [-28, 22.02, -62, 'wmw'], [16, 20.02, -84, 'aws'], [71.6, 21.02, -67, 'wwm'], [34, 14.02, 23, 'ws'], [80, 17.02, 9, 'wma'], [-36, 34.22, -51.4, 'mws'],
  [186, 4.74, 24, 'wwm'], [231.5, 6.09, 35, 'aws'], [210.8, 5.98, 69.5, 'wms'], [172, 4.56, 54, 'www'], [152, 4.54, 48, 'ww'], [246, 4.78, 30, 'waw'], [222.2, 4.78, -6.1, 'wwm']];
export const more = HEAPS.flatMap(([x, y, z, t], i) => { const a = i * 1.7, c = Math.cos(a) * .47, d = Math.sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, y + .92, z] : [x + (j ? c : -c), y, z + (j ? d : -d)] })); });
export const NAMES = { v_scope: 'Telescope, one eyelash in it', v_nest: 'Bird\'s nest, with a doorbell', v_jam: 'Jam, best before last century', v_glove: 'Glove for a hand with four thumbs', v_saw: 'Saw made of cheese', v_hat: 'Hard hat, very soft', v_gnome: 'Gnome, facing the wall', v_flute: 'Flute, a bee lives in it' };
const lost = (id, ...p) => more.push({ k: 'lost', id, p });
lost('v_jam', -55.2, 2.62, 87.4); lost('v_nest', -58, 3.58, 15); lost('v_scope', -30.8, 34.22, -55); lost('v_flute', 17.4, 20.02, -75.4); lost('v_glove', 81.4, 21.02, -73.6); lost('v_gnome', 57.6, 2.73, 95.6); lost('v_hat', 214.2, 12.1, 7.2); lost('v_saw', 243, 4.8, 27.4);
// robots at work, off the way. They sleep until he comes close, and nobody is shut in with them
const foe = (zone, t, x, y, z, a) => more.push({ k: 'foe', zone, wave: 0, t, p: [x, y, z], a });
foe('v_log', 'packer', 60, 2.52, 88, 200); foe('v_log', 'packer', 63, 2.51, 92, 240); foe('v_log', 'mover', 64.6, 2.5, 84.4, 250); foe('v_log', 'packer', 39, 8.63, 85.4, 90);
foe('v_giant', 'packer', 198, 4.95, 49.6, 250); foe('v_giant', 'packer', 206, 4.95, 53, 250); foe('v_giant', 'packer', 212, 4.95, 55, 250); foe('v_giant', 'lifter', 230, 4.64, 64, 250); foe('v_giant', 'mover', 184, 4.79, 42, 200);
foe('v_mill', 'mover', 236, 4.92, 12, 250); foe('v_mill', 'mover', 236.4, 4.92, 24.6, 290); foe('v_mill', 'drone', 228, 4.77, 18, 270); foe('v_mill', 'drone', 230.4, 4.76, 26.5, 270); foe('v_mill', 'lifter', 224, 4.72, 14, 270);
const spot = (t, x, y, z, a, who) => more.push({ k: 'spot', t, p: [x, y, z], a, who });
spot('fish', 72.4, 2.62, 51.4, 40, 'fisher'); spot('fish', 65.6, 2.62, 44.4, 130, 'child'); spot('fish', -52, 2.73, 61.4, 180, 'elder'); spot('fish', 19.9, 2.47, 60.6, 180, 'fisher');
const { PI, sin, cos, hypot } = Math, WHEEL = [-75.7, 2.6, 55.8], BLADE = [242, 7.984, 17.4], CHIMES = [68.6, 25, -69.2];
export const make = X => {
  const { THREE, snd } = X, M4 = THREE.Matrix4, own = new Map(), A = new M4(), B = new M4(), axis = new THREE.Vector3(), at = new THREE.Vector3(...CHIMES), saw = new THREE.Vector3(...BLADE), S = { T: 0, n: 0, t: 0, hum: 0 };
  const parts = () => { own.clear(); for (const m of X.world().chunks) { const n = m.userData.own; if (n !== 'wheel' && n !== 'blade') continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); } }; parts();
  const turn = (name, p, x, y, z, a) => { A.makeRotationAxis(axis.set(x, y, z), a).setPosition(...p); A.multiply(B.makeTranslation(-p[0], -p[1], -p[2])); for (const o of own.get(name) || []) { o.m.matrix.multiplyMatrices(A, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(A); } };
  return {
    // the long chimes on the east tree: one blow, and they play
    swing() { const G = X.G, p = G.hero.pos; if (hypot(p.x - CHIMES[0], p.z - CHIMES[2]) > 4.6 || Math.abs(p.y - 21.5) > 3 || S.n) return; S.n = 5; S.t = 0; if (!G.done.has('v_chimes')) { G.done.add('v_chimes'); G.pay(at.clone().setY(23.5), 240, 'nut'); } },
    // away: the tree is on its way up, and all this stays far below
    tick(dt, away) {
      S.T += dt; if (away) return; turn('wheel', WHEEL, 0, 0, 1, -S.T * .55); turn('blade', BLADE, 0, 0, 1, S.T * 7);
      if (S.n && (S.t -= dt) < 0) { S.t = .24; S.n--; snd('bell', at); }
      const H = X.G.hero.pos, d = H.distanceTo(saw); if (d < 40 && Math.random() < dt * 24) X.fx.p({ x: saw.x - 1.6, y: saw.y - .6, z: saw.z, vx: -4 - Math.random() * 3, vy: 2 + Math.random() * 2, vz: Math.random() - .5, g: 9, life: 1.1, s0: .07, s1: .04, c: [.72, .50, .26], kind: 5 }, false);
    },
  };
};
export const life = {
  gulls: [[-45, 34, -30, 26, 8], [30, 36, 20, 30, 9], [205, 26, 30, 34, 9], [-20, 26, 90, 30, 8], [150, 60, -100, 30, 8]], pigeons: [8, 20.02, -88, 1.9, 9],
  steam: [[196, 5.6, 22], [-35, 8.4, 77], [-67, 9, 80], [-68, 9, 101], [-44, 9, 109]],
  sails: [[-110, -34, 4, -42, 110, .9, 1], [101, 48, 101, 130, 90, 1., 3], [208, -44, 290, -62, 100, 1.1, 2]],
};
