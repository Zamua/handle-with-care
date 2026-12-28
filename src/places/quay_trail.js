// Pell Quay: where the lane is blocked the way goes on over the house right beside it. Washers show it: cart, balcony, roof, and from roof to roof to the market. Whoever has reached the market has no need of them any more
import * as THREE from 'three'; const V3 = THREE.Vector3;
export const TRAIL = [[-81.2, 11.1, 8.6], [-81.7, 12.6, 7], [-82.4, 12.9, 5.2], [-82.4, 12.9, 3.8], [-84.2, 15.6, 4.6], [-86, 15.2, 4], [-86.6, 15.2, 2], [-87, 17, -.8], [-87, 16.4, -4], [-87, 16.4, -10.6], [-87.2, 18.3, -13.8], [-87.2, 17.2, -17], [-86.8, 17.2, -20.4], [-85.6, 17.2, -23.4]];
export default {
  after(G) { if (G.trail) return; G.trail = true; const m = G.checks.findIndex(k => k.id === 'market'); if (G.zones.market?.fin || m >= 0 && G.checks.indexOf(G.check) >= m) return; for (const p of TRAIL) G.coins.push({ k: 'money', v: 1, look: 'washer', p: new V3(...p), vel: new V3(), t: 1, spin: p[0] + p[2], on: 0, fy: null, rest: true, near: 2.3 }); },
};
