// The hand comes loose, falls down the whole tower and lands in a lorry that is just going by
import { falls, loose } from './sign.js';
export const LINES = { g_drop: [['dennis', 'Oh no! It\'s landed in that lorry!'], ['hob', 'The driver hasn\'t noticed. Quick, let\'s get the board!']] };
export default K => {
  const T = () => K.G.toast, H = () => K.G.hero, L = () => T().L, h = () => T().hand.p, { sin, cos } = Math, before = (a, r, y) => () => { const o = H(); return [o.pos.x + sin(o.yaw + a) * r, o.pos.y + y, o.pos.z + cos(o.yaw + a) * r]; }, lorry = (x, y, z) => () => { const o = L().o; return [o.x + x, L().y + y, o.z + z]; }, tip = d => () => { const q = T().hand, t = Math.max(0, q.t - 1.15), y = q.st === 'in' ? L().y + 4 : q.p.y - 4 - 11.5 * t * t; return [q.p.x, y + d, q.p.z]; };
  return { g_drop: {
    lines: LINES.g_drop, step(dt) { falls(K.G, dt); K.G.city.life?.step(dt, H(), K.G.city.board); },
    start() { loose(K.G); const p = h(), o = H(); o.put(p.x + .2, p.y + 1.35, p.z - .6, -Math.PI / 2); o.vel.set(0, 0, 0); o.st = 'ground'; o.lock = true; o.landT = 9; K.snd('squeak', p); },
    shots: [
      { t: 1.7, cam: { at: () => [h().x - 6.5, h().y + 2.4, h().z + 8.5], look: () => [h().x + 1.5, h().y - 2.2, h().z], ease: 'lin', mm: 26, hand: .25, f: 9 } },
      { t: 1.9, go() { K.snd('whoosh', h()); }, cam: { at: () => [h().x + 1.6, h().y + 5.2, h().z + 2.6], look: tip(0), mm: 24, hand: .3, f: 14 } },
      { say: 0, pre: 1.2, post: .3, cam: { at: () => [h().x - 9, L().y + 2.6, h().z - 17], look: lorry(0, 2.4, 0), mm: 30, hand: .3, f: 9 } },
      { say: 1, pre: .3, post: .4, mood: 'ok', cam: { at: before(-.4, 2.0, 1.15), look: ['hob', 0, -.08, 0], to: { at: before(-.35, 1.75, 1.15) }, ease: 'lin', mm: 40, hand: .25, f: 4 } },
    ],
    end() { const G = K.G; G.hero.lock = false; for (let i = 0; i < 400 && G.toast.hand.st !== 'in'; i++) falls(G, 1 / 60); },
  } };
};
