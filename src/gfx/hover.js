// How he stands on the hoverboard: the same stance as on the snow (gfx/board.js), over a street that is much smoother. Numbers from sim/hover.js
import { Rider } from './board.js';
export function pose(B, q = new Rider()) { return (dt, t, h, A) => { h.yaw += B.tail + B.spin; return q.step(dt, t, { board: B, landT: h.landT, landV: h.landV }, A); }; }
