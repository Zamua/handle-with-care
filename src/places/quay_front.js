// The harbor front (bake/vast_front.py): crates, lost things, people's places, boats that sail by. Ground at 3.2
const G = 3.22, HEAPS = [[-52, G, 11, 'wwm'], [-44.4, G, -13.6, 'www'], [-25.6, G, -13.4, 'wmw'], [-30, G, 41, 'ww'], [-41, G, 40.8, 'ww', 5.62], [-48, G, 57.6, 'wwa'], [-57, G, 72, 'wms'], [-26, G, 72, 'wwm'], [-44.6, G, 60.4, 'aw'], [-2.6, 2.77, 1.6, 'ww'], [10.4, 3, 64.2, 'wms'], [-58.4, G, 45.4, 'wsw']];
const more = HEAPS.flatMap(([x, y, z, t, Y = y], i) => { const a = i * 1.3 + .4, c = Math.cos(a) * .47, d = Math.sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, Y + .92, z] : [x + (j ? c : -c), Y, z + (j ? d : -d)] })); });
// one on the ridge of the fish hall, one in the barrel on the ferry's mast, one on the light at the end of the mole
more.push({ k: 'lost', id: 'brolly', p: [-34.5, 13.0, -9.6] }, { k: 'lost', id: 'bottle', p: [-14.3, 10.7, 43.1] }, { k: 'lost', id: 'welly', p: [13.2, 7.3, 62.7] });
// where people stand and sit (src/sim thread of the townspeople): p on the ground, a the way they look
const spot = (t, x, y, z, a, who) => more.push({ k: 'spot', t, p: [x, y, z], a, who });
for (const z of [-9.2, .2]) spot('stall', -37.4, G + .16, z, 90, 'fisher');
spot('stall', -31.6, G + .16, -4.6, -90, 'fisher'); spot('bench', -43.4, G, 15.4, 45); spot('bench', -24.4, G, 21, 90, 'elder'); spot('bench', -24.4, G, 38, 90); spot('table', -28.4, G, 44, 10); spot('table', -28.2, G, 51, 100); spot('table', -39, 8.42, 35, 20, 'sailor');
spot('pair', -48.6, G, 21.5, 60); spot('pair', -39.4, G, 29.4, 200); spot('work', -36.6, G, 69.3, 180, 'fisher'); spot('work', -53.4, G, 71.4, 0, 'local'); spot('door', -50.4, G, 57.9, 90); spot('sweep', -49, G, 8.4, 80, 'keeper'); spot('fish', .8, 2.77, 6.6, 90, 'fisher'); spot('fish', 1.4, 2.77, 30.6, 90, 'child');
spot('edge', -8, 2.77, 63, 0, 'child'); spot('wall', 2, 3, 70.6, 20, 'elder'); spot('wall', -11.4, 5.97, 52.8, 90, 'sailor'); spot('bench', -54.9, G, 50.4, 180, 'elder');
export default {
  more, names: { brolly: 'Umbrella, inside out', bottle: 'Letter in a bottle, unread', welly: 'Left boot, full of sea' },
  // x, z to X, Z, seconds, size, colour
  sails: [[24, -6, 14, 40, 95, 1.1, 1], [30, 40, 44, -14, 120, 1.3, 3], [60, 100, -50, 108, 130, 1.4, 2]],
};
