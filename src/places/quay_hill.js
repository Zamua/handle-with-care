// The hill streets of Pell Quay: what is found there, the bell that rings, the clock that tells the right time, the windmill.
// Where things stand comes from bake/vast_hill*.py
export const NAMES = { t_glasses: 'Binoculars for one eye', t_anchor: 'Anchor made of cork', t_flag: 'Pirate flag with a kitten', t_sandwich: 'Sandwich, rings when dropped', t_mill: 'Windmill for a hamster' };
// crates off the way: x, y, z, the lowest two and the one on top
const HEAPS = [[-158.4, 30.02, 8.6, 'wwm'], [-82.6, 23.52, 118.5, 'wws'], [-9.4, 30.02, -109.6, 'wmw'], [-141.5, 30.02, 97.5, 'wwa'], [-105.5, 30.02, 126.5, 'mws'], [-118.2, 23.52, 69.4, 'ww'], [-19.5, 23.52, -91.5, 'wwm'], [-129.6, 29.72, 33.6, 'ws'], [-131, 33.12, 4.6, 'mw']];
export const more = HEAPS.flatMap(([x, y, z, t], i) => { const a = i * 1.7, c = Math.cos(a) * .47, d = Math.sin(a) * .47; return [...t].map((t, j) => ({ k: 'crate', t, a: -a * 57.3 + j * 5, p: j === 2 ? [x, y + .92, z] : [x + (j ? c : -c), y, z + (j ? d : -d)] })); });
// rooms where Hob needs a lamp: x, z and y from and to, where it hangs
export const rooms = [[-154.1, -147.2, -7.1, -.9, 29.8, 36.4, [-151, 34.4, -3.6]], [-131, -124.2, -71.6, -60.6, 23.4, 29, [-126.9, 27.4, -67.6]], [-122.4, -115, -95.4, -88.8, 23.4, 27.5, [-118.1, 26.6, -91.6]]];   // clock room, boat workshop, café
const BELL = [-151, 56.6, -4], CLOCK = [-146.78, 46.9, -4], PEND = [-149.3, 36.2, -4], HUB = [-.015, 38.85, -114], MILLYAW = 25;
export const make = X => {
  const { THREE, snd, cam } = X, M4 = THREE.Matrix4, own = new Map(), A = new M4(), B = new M4(), at = new THREE.Vector3(...BELL), S = { a: 0, v: 0, T: 0, near: false };
  for (const m of X.world().chunks) { const n = m.userData.own; if (!n) continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); }
  // turn a part round the axis (x, y, z) through the point p
  const axis = new THREE.Vector3(), turn = (name, p, x, y, z, a) => { A.makeRotationAxis(axis.set(x, y, z), a).setPosition(...p); A.multiply(B.makeTranslation(-p[0], -p[1], -p[2])); for (const o of own.get(name) || []) { o.m.matrix.multiplyMatrices(A, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(A); } };
  const w = MILLYAW * Math.PI / 180, fx = Math.sin(w), fz = Math.cos(w);
  const ring = () => {
    const G = X.G; if (Math.abs(S.v) > 1.6) return; S.v += 2.4; snd('bell', at); cam.hit(.2); X.fx?.ringUp(at.clone().setY(BELL[1] - 2.6), 3.4, '#ffe2a0', .5);
    if (!G.done.has('hillbell')) { G.done.add('hillbell'); G.pay(at.clone().setY(BELL[1] - 1), 240, 'nut'); }
  };
  return {
    ring, on: { 'h:swing'() { const p = X.G.hero.pos; if (Math.hypot(p.x - BELL[0], p.z - BELL[2]) < 2.9 && p.y > BELL[1] - 5 && p.y < BELL[1]) ring(); } },
    reset() { S.a = S.v = 0; },
    tick(dt) {
      S.T += dt; S.v += (-S.a * 9 - S.v * .5) * dt; S.a += S.v * dt; turn('bell', BELL, 0, 0, 1, S.a * .45);
      const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60, h = d.getHours() % 12 + m / 60; turn('hour', CLOCK, 1, 0, 0, -h / 6 * Math.PI); turn('minute', CLOCK, 1, 0, 0, -m / 30 * Math.PI);
      turn('pendulum', PEND, 1, 0, 0, Math.sin(S.T * Math.PI / 1.5) * .16); turn('sails', HUB, fx, 0, fz, -S.T * .42);
    },
  };
};
