// The wide mountain round the way through (bake/vast_snow.py, vast_whistle.py): what is found there, small groups of robots, places for people, what rings and what smokes
const HEAPS = [[58, 104.02, 112, 'wwa'], [92, 104.02, 101, 'wsm'], [78, 104.02, 125, 'www'], [44, 104.76, 114, 'ww'], [12, 101.67, 118, 'wwa'], [-22, 97.66, 108, 'ws'], [2, 100.73, 127, 'wwm'],
  [-88, 89.82, 118, 'wwm'], [-45, 91.32, 113.6, 'aws'], [-66, 89.42, 128, 'ww'], [-37, 89.52, 123, 'wma'], [-94, 82.02, 145, 'wws'], [-60, 82.02, 143.6, 'wwa'], [-86, 82.02, 161.6, 'www'], [-43, 82.02, 157.5, 'ms'],
  [-89, 74.32, 180.8, 'wwa'], [-104, 74.33, 182, 'ws'], [-119, 75.07, 205, 'wwm'], [-34, 74.32, 216, 'aws'], [-76, 74.32, 233.6, 'wma'], [-50, 74.32, 184, 'ww'], [-85, 89.82, 126.8, 'w'],
  [-153, 83.02, 186, 'wwa'], [-139, 83.02, 172, 'wms'], [-119, 92.02, 124, 'wwm'], [-143, 88.29, 146, 'ww'],
  [-49, 30.02, -150, 'wwa'], [18, 30.02, -158, 'wms'], [-22, 30.04, -187, 'aws'], [-34, 30.04, -189.6, 'wwm'], [1, 30.02, -192, 'ww'], [14, 30.02, -181, 'mwa'], [-13, 30.02, -174, 'www'], [-50, 30.02, -176, 'ws']];
export const more = HEAPS.flatMap(([x, y, z, t], i) => { const a = i * 1.7, c = Math.cos(a) * .47, d = Math.sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, y + .92, z] : [x + (j ? c : -c), y, z + (j ? d : -d)] })); });
export const NAMES = { v_tophat: 'Hat box, for a very big head', v_key: 'Key to wind up a clock', v_fish: 'Fish, frozen, still surprised', v_boot: 'Boot, a mouse lives in it', v_icicle: 'Icicle, kept as a pet', v_whistle: 'Whistle, blows bubbles', v_pie: 'Pie, for emergencies', v_slipper: 'Slipper, warm on one side' };
const lost = (id, ...p) => more.push({ k: 'lost', id, p });
lost('v_tophat', 82.4, 122.32, 106.3); lost('v_key', -52.9, 97.32, 143.3); lost('v_fish', -99, 74.02, 219.4); lost('v_boot', -161.6, 83.02, 178); lost('v_icicle', -37, 74.32, 224.6); lost('v_whistle', 13.6, 37.27, -173.6); lost('v_pie', -39.8, 30.04, -190.4); lost('v_slipper', -56.4, 92.76, 123.35);
// robots, off the way. They sleep until he comes close, and nobody is shut in with them
const foe = (zone, t, x, y, z, a) => more.push({ k: 'foe', zone, wave: 0, t, p: [x, y, z], a });
foe('v_pines', 'packer', -148, 86.09, 154, 180); foe('v_pines', 'packer', -145, 87.04, 151, 180); foe('v_pines', 'packer', -141, 88.53, 146, 160); foe('v_pines', 'mover', -147, 87.2, 149, 180);
foe('v_shore', 'packer', -36, 74.98, 194, 270); foe('v_shore', 'packer', -34, 74.32, 219, 300); foe('v_shore', 'drone', -38, 74.32, 222, 300); foe('v_shore', 'mover', -40, 74.03, 218, 300);
foe('v_works', 'packer', -6, 30.02, -173, 0); foe('v_works', 'packer', 3, 30.02, -177, 340); foe('v_works', 'mover', -11, 30.02, -179, 0); foe('v_works', 'drone', -2, 30.02, -181, 0); foe('v_works', 'lifter', 6, 30.02, -183.6, 340);
foe('v_stall', 'blower', -25, 30.04, -186, 0); foe('v_stall', 'packer', -27, 30.04, -181, 0); foe('v_stall', 'packer', -34, 30.04, -183, 0);
const spot = (t, x, y, z, a, who) => more.push({ k: 'spot', t, p: [x, y, z], a, who });
spot('fish', -100.4, 74.02, 217.4, 180, 'fisher'); spot('fish', -95.4, 74.02, 219, 180, 'elder'); spot('fish', -103.6, 74.02, 210.4, 180, 'sailor'); spot('fish', -94.2, 74.02, 216.6, 315, 'child');
// where the new land ends: a fence down on the slopes, below it is only fog
export const edges = [
  [[-262, 247], [-200, 248], [-160, 278], [-118, 280], [-108.6, 280], [-95, 302], [-78, 309], [-68, 298], [-66, 292], [-53, 290], [-30, 280], [0, 257], [40, 238], [58, 222], [100, 212], [130, 194], [150, 184], [175, 142], [190, 133], [218, 130], [226, 118], [226, 64.5], [105.4, 64.5], [103.2, 62.75], [99.6, 64.2], [76, 65]],
  [[55, 58], [60, 50], [65, 40], [70, 30], [77, 20], [83, 10], [85, 0], [84, -10], [80, -20], [74, -30], [66, -40], [56, -52]],   // under the summit, where the snow bends down into the deep valley: nothing there to land on
  [[94, -50], [138, -50], [138, -140], [118, -157], [88, -157], [88, -140]],   // the slopes round the far side of the bridge, for whoever glides there from the railway or over the hole
  [[47, -127.8], [34, -146], [34, -172], [28, -200], [16, -218], [-50, -219], [-66, -213], [-77, -198], [-79, -166], [-90, -155], [-114, -152], [-128, -162], [-134, -178]],
].map(L => L.map(p => [...p, 1]));
const { sin, hypot, abs, max, exp, PI } = Math, BELL = [-126, 97.4, 128], TOWER = [-50, 99.6, 146];
export const make = X => {
  const { THREE, snd } = X, M4 = THREE.Matrix4, A = new M4(), B = new M4(), bell = [], at = new THREE.Vector3(...BELL), up = new THREE.Vector3(...TOWER), S = { t: 99, n: 0 };
  for (const m of X.world().chunks) if (m.userData.own === 'bell') { m.updateMatrix(); bell.push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); }
  const once = (id, p) => { const G = X.G; if (!G.done.has(id)) { G.done.add(id); G.pay(p, 240, 'nut'); } };
  return {
    // the big bell on the rock and the one in the clock tower: a blow, and the valley hears it
    swing() { const p = X.G.hero.pos; if (hypot(p.x - at.x, p.z - at.z) < 3 && abs(p.y - 92) < 3 && S.t > 1.2) { S.t = S.n = 0; snd('bell', at); once('v_bell', at.clone().setY(94)); } else if (hypot(p.x - up.x, p.z - up.z) < 4.4 && abs(p.y - 97.3) < 3) { snd('bell', up); once('v_clock', up.clone().setY(99)); } },
    tick(dt, away) {
      if (away) return; S.t += dt; const k = exp(-S.t * .42), a = sin(S.t * 3.1) * .62 * k; if (S.t < 7 && S.n < 5 && S.t > (S.n + 1) * PI / 3.1) { S.n++; snd('bell', at, max(.15, k)); }
      if (S.t < 14 || !S.still) { S.still = S.t >= 14; A.makeRotationZ(a).setPosition(...BELL); A.multiply(B.makeTranslation(-BELL[0], -BELL[1], -BELL[2])); for (const o of bell) { o.m.matrix.multiplyMatrices(A, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(A); } }
    },
  };
};
// the last board of the snowboard hire at the start (bake/snow.py), and which way its striped side looks
more.push({ k: 'hire', p: [18.2, 106, 101], a: -90 });
export const life = {
  gulls: [[-70, 116, 200, 34, 9], [60, 128, 120, 30, 7], [-120, 122, 140, 26, 6], [-10, 62, -170, 32, 8]], pigeons: [-72, 82.03, 158.6, 2.4, 11],
  steam: [[-47.6, 90.2, 162.1], [-72, 94.2, 165.7], [-86.2, 91.1, 143.1], [-78.1, 97.5, 128.3], [-64.5, 82.3, 178.3], [-87.1, 100.7, 128.6], [-90.3, 93.2, 166.6], [-47.9, 100.7, 114.2], [-73.6, 98.6, 114.1], [-97.8, 90, 160.2], [-38.7, 97.7, 114.6], [-83.1, 101.7, 114.5], [-11, 107.8, 129.7], [-28.5, 85.5, 210.9], [7.7, 109.4, 132.8], [-121.3, 82.5, 195.3], [-108.5, 94.5, 84.9], [-121.8, 83.4, 211.7], [31.3, 114, 136.2], [-157.2, 92.1, 167.8], [31.9, 67.1, 233.3], [-146.9, 64.8, 259]],
};
