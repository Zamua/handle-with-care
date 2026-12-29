// What the camera of the last fight keeps clear of: balls [x, y, z, radius] round the parts of the two big bodies, and Mr Finch's balloon
import * as THREE from 'three'; const { sin, cos } = Math, p = new THREE.Vector3(), o = new THREE.Vector3(), PARTS = [['cab', 1.8, 0, -.1, .9], ['hull', 2.2, 0, 1, 0], ['pelvis', 1.4, 0, .3, .4], ['arm', 1.2, -.5, -.3, 0], ['fore', 1.3, 0, -.9, .6], ['fist', 1.4, 0, -.9, .4], ['boom', 1.1, .8, .8, 0], ['boom2', 1, 0, -1.6, .8], ['hook', 1.2, 0, -.6, 0], ['kneeL', 1, 0, -1, 0], ['kneeR', 1, 0, -1, 0]];
// one of the brothers, g: how he is drawn
export const balls = (g, O) => { for (const [n, r, x, y, z] of PARTS) { g.B.at(n, p, o.set(x, y, z)); O.push([p.x, p.y, p.z, r]); } };
// gfx(f): how he is drawn
export const bulk = (G, L, gfx) => {
  const O = []; for (const f of L) { const g = f && !f.dead && gfx(f); if (g) balls(g, O); } for (const o of O) o.push(4.4); /* they turn see-through (GIVE), so it stays that far from Hob */
  const n = G.home.neighbors.find(n => n.id === 'finch_yard'); if (n) O.push([n.p.x + cos(n.yaw) * .98 + sin(n.yaw) * 1.52, n.p.y + 3.6, n.p.z - sin(n.yaw) * .98 + cos(n.yaw) * 1.52, 1]); return O;
};
