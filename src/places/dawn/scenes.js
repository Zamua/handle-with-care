// The first two scenes of the last level: they come back to the harbor and see what is falling out of the sky, and the ship comes down.
// The people in them come from cast.js. While the ship falls S.ship is its pose, and S.climb (0 to 1) is how far the engine is out of the wreck: engine.js draws it, and without it there is only smoke and light
import * as THREE from 'three'; import { duo } from '../../film.js'; import { LINES } from '../dawn_story.js'; import { state } from '../dawn_rules.js'; import { HUNG, WRECK } from './sky.js'; import { HOLE, CLIMB } from './engine_make.js'; import { LUNCH } from './cast.js';
const V3 = THREE.Vector3, { sin, cos, min, max, PI, atan2 } = Math, WARM = '#ffd9a0', ROSE = '#ffc4b0', COLD = '#c9d6ff';
// ---- where they stand. FRONT: Hob, and the others in a half circle before him, their backs to the bay. ROCK: under the lighthouse, everybody looks at the water
export const FRONT = { hob: [-28, 3.22, 27, PI / 2], oakley: [-25.6, 24.9], derek: [-24.7, 26.4], tock: [-24.9, 28.2], dot: [-26.4, 30.1], stowe: [-26.5, 27.1] }, ROCK = { hob: [78, 6.22, 44, -PI * .75], oakley: [80.6, 43.2], derek: [80.3, 41.2], tock: [77.2, 47.0], dot: [75.6, 47.4], stowe: [76.7, 42.4] };
export const FALL = 4.6;       // seconds from the moment the last beam goes out until it lies in the water
// the ship on its way down: it tips first, then it drops, and it comes up once more before it lies still
export function fall(t, o = { p: [0, 0, 0] }) {
  const u = min(1, max(0, t / FALL)), k = u * u * (1.6 - .6 * u), a = max(0, t - FALL), bob = -2.6 * Math.exp(-a * 1.1) * sin(a * 2.6), m = (n, e) => HUNG[n] + (WRECK[n] - HUNG[n]) * e, turn = u * u * (3 - 2 * u);
  o.p[0] = HUNG.p[0] + (WRECK.p[0] - HUNG.p[0]) * turn; o.p[1] = HUNG.p[1] + (WRECK.p[1] - HUNG.p[1]) * k + bob; o.p[2] = HUNG.p[2] + (WRECK.p[2] - HUNG.p[2]) * turn; o.yaw = m('yaw', turn); o.tip = m('tip', turn) + .16 * sin(u * PI); o.roll = m('roll', turn) - .12 * sin(u * PI) + bob * .012; o.s = m('s', k); return o;
}
export default {
  id: 'scenes',
  films(K) {
    const { snd, v, sm, hob } = K, H = () => K.G.hero, S = () => state(K.G), F = () => K.folk;
    // in front of a face, w to the side of where it looks, r away
    const face = (n, w, r, y = 0) => () => { const p = F().head(n), a = (F().S.cast[n]?.[3] || 0) + w; return [p.x + sin(a) * r, p.y + y, p.z + cos(a) * r]; }, before = (w, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + w) * r, p.y + y, p.z + cos(h.yaw + w) * r]; };
    const glow = (n, w = .8, r = 1.6, k = 1.1, col = WARM) => ({ at: face(n, w, r, .6), col, r: 4, k }), mine = (w = .6, k = 1, col = WARM) => ({ at: before(w, 1.8, .6), col, r: 4, k });
    const one = (n, w, r, o = {}) => ({ light: [glow(n, w > 0 ? w + .7 : w - .7, 1.6)], cam: { at: face(n, w, r, o.y ?? .04), look: ['e_' + n, 0, o.dy ?? -.06, 0], to: { at: face(n, w * .86, r * .88, o.y ?? .04) }, ease: 'lin', mm: o.mm || 44, hand: .2, f: 3 } });
    // everybody to their place; they look at Hob, or all of them at one point
    const line = (L, y, at) => { const [hx, , hz] = at || L.hob; F().clear(); F().S.faces = {}; for (const n of ['oakley', 'derek', 'tock', 'dot', 'stowe']) { const [x, z] = L[n], c = F().S.cast[n] = [x, y, z, atan2(hx - x, hz - z)]; if (n === 'stowe') c.push(0, undefined, .7, LUNCH); } }, mood = (n, m) => { F().S.faces[n] = m; if (n === 'stowe') F().S.mood = m; };
    const stand = L => { const h = H(), [x, y, z, w] = L.hob; h.put(x, y, z, w); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; };
    const arrive = {
      lines: LINES.arrive, light: [mine()],
      start() { S().bare = true; K.G.quiet = true; K.music('calm'); hob.on = true; hob.watch(v(34, 66, 8)); stand(FRONT); line(FRONT, 3.22, HUNG.p); hob.clock.time = '0:02'; },
      shots: [
        // first light over the bay; then the eye goes up, and there it hangs
        { t: 6.4, card: ['Pell Quay', 'First light'], light: [], cam: { at: [-36, 6.4, 23.5], look: [20, 9, 20], to: { at: [-32, 5.2, 22.5], look: [28, 56, 10] }, d: 5.6, ease: 'io', wait: .8, mm: 24, hand: .15, f: 14 }, do: [[3.4, () => snd('crumple', v(20, 40, 12))]] },
        { say: 0, pre: .2, cut: .55, ...one('oakley', .55, 1.7), go() { mood('oakley', 'wide'); } },
        { on: 1, off: 1, post: .5, light: [], cam: { at: [-34, 5.0, 22], look: [24, 58, 12], to: { look: [20, 50, 14] }, ease: 'lin', mm: 34, hand: .3, f: 14 }, do: [[.3, () => { snd('crumple', v(30, 50, 10)); K.cam.hit(.25); }]] },
        { say: 1, pre: .3, post: .4, ...one('derek', -.5, 1.5), go() { line(FRONT, 3.22); hob.watch(null); mood('derek', 'low'); } },
        { say: 2, pre: .2, post: .5, ...one('tock', .5, 1.55) },
        // he sits in a lunch box, so everybody looks down, and the camera goes down to him
        { say: 3, pre: .9, post: .7, light: [glow('stowe', .8, 1.0, 1.0)], go() { mood('stowe', 'low'); hob.watch(v(FRONT.stowe[0], 3.5, FRONT.stowe[1])); }, cam: { at: face('stowe', -.42, 1.7, .18), look: ['e_stowe', 0, .02, 0], to: { at: face('stowe', -.36, 1.4, .14) }, ease: 'lin', mm: 44, hand: .15, f: 3 } },
        { say: 4, pre: .7, post: .5, mood: 'ok', light: [mine(-.7)], cam: { at: before(-.40, 1.75, -.02), look: ['hob', 0, -.10, 0], to: { at: before(-.32, 1.5, -.02) }, ease: 'lin', mm: 46, hand: .15, f: 3 } },
        { say: 5, pre: .4, post: .5, ...duo(H, .5, 1.75, { col: ROSE }), do: [[.05, () => snd('tick', H().pos)]] },
        { say: 6, pre: .3, cut: .5, mood: 'ok', go() { hob.watch(v(-60, 20, -10)); }, light: [mine(.7)], cam: { at: before(.46, 1.8, .02), look: ['hob', 0, -.08, 0], mm: 44, hand: .15, f: 3 } },
        // where they are needed: over the roofs to the market, the hill and the lighthouse
        { on: 1, off: 1, post: .9, light: [], cam: { at: [-6, 34, 58], look: [-84, 16, -34], to: { at: [6, 36, 40], look: [78, 30, 56] }, ease: 'io', mm: 26, hand: .1, f: 16 } },
        { say: 7, pre: .3, post: .5, ...one('dot', .5, 1.6, { y: .1 }), go() { hob.watch(null); mood('dot', 'glad'); } },
        { t: 2.0, light: [mine(.6)], mood: 'ok', go() { S().bare = false; hob.play('nod', 1); }, cam: { at: [-29.6, 4.7, 22.3], look: ['hob', 0, -.1, 0], to: {}, wait: .6, mm: 32, hand: .15, f: 6, play: 1 } },
      ],
      // they stay where they are and look at him; the rules take them away when the ship comes down
      end() { S().bare = false; hob.watch(null); H().lock = false; K.G.quiet = false; line(FRONT, 3.22); },
    };
    let t0 = 0; const ship = t => { S().ship = fall(t, S().ship); }, fire = () => { const p = S().ship?.p || WRECK.p; const up = S().climb > 0; K.fx.puff(v(p[0] + (up ? 2 + Math.random() * 18 : (Math.random() - .5) * 40), p[1] + 8, p[2] + (up ? 4 + Math.random() * 6 : (Math.random() - .5) * 18)), up ? 1 : 2, '#4a4450', 4, 6, 1.6); };
    const down = {
      lines: LINES.one, light: [mine()],
      start() { K.G.quiet = true; K.music('fight'); hob.on = true; stand(ROCK); line(ROCK, 6.22, [30, 0, 30]); hob.watch(v(...HUNG.p)); S().climb = 0; ship(0); hob.clock.time = '0:02'; },
      shots: [
        { say: 0, pre: .5, cut: .5, ...one('derek', .45, 1.6), go() { mood('derek', 'wide'); snd('crumple', v(...HUNG.p)); K.cam.hit(.3); } },
        // it comes down
        { on: 1, off: 1, t: FALL + 1.6, light: [], go() { snd('fall', v(...HUNG.p)); }, each(t) { ship(t); fire(); if (t < FALL) hob.watch(v(...S().ship.p)); }, cam: { at: [92, 13, 56], look: () => { const p = S().ship.p; return [p[0] + 8, max(9, p[1] * .92), p[2] - 4]; }, to: { at: [89, 11.5, 54] }, ease: 'lin', lag: .2, mm: 24, hand: .4, f: 16 },
          do: [[FALL, () => { const p = v(WRECK.p[0], 0, WRECK.p[2]); snd('boom', p); snd('splash', p); K.cam.hit(1.4); for (let i = 0; i < 12; i++) K.splash?.(v(p.x + sin(i * .52) * 24, 0, p.z + cos(i * .52) * 13), 1.6); K.fx.puff(p.clone().setY(4), 60, '#e6eef4', 4, 22, 2.4); K.fx.puff(p.clone().setY(9), 26, '#4a4450', 4, 9, 2.2); }]] },
        // something moves in it
        { t: 3.4, light: [{ at: [HOLE[0] + 8, 10, HOLE[1] - 12], col: '#ffb060', r: 28, k: t => .9 + .5 * sin(t * 13) * sin(t * 5) }], go() { t0 = 0; snd('crumple', v(...WRECK.p)); }, each(t) { ship(FALL + 1.6 + t); fire(); S().climb = .43 * sm(.8, 3, t); }, cam: { at: [42, 7.5, 38], look: [HOLE[0] + 3, 6, HOLE[1]], to: { at: [38, 6.5, 40], look: [HOLE[0] + 1, 9, HOLE[1]] }, ease: 'io', mm: 32, hand: .5, f: 12 }, do: [[.9, () => { snd('clang', v(...WRECK.p)); K.cam.hit(.6); K.fx.sparks(v(HOLE[0], 10, HOLE[1]), 40, '#ffc070', 12); }], [2.1, () => { snd('slam', v(...WRECK.p)); K.cam.hit(.9); }]] },
        { say: 1, pre: .3, post: .3, light: [glow('stowe', .7, 1.0, 1.1)], go() { mood('stowe', 'wide'); }, cam: { at: face('stowe', .4, 1.7, .16), look: ['e_stowe', 0, .02, 0], to: { at: face('stowe', .35, 1.45, .14) }, ease: 'lin', mm: 44, hand: .35, f: 3 } },
        { say: 2, off: 1, pre: .4, post: 2.4, light: [{ at: [HOLE[0] + 10, 10, HOLE[1] - 20], col: '#ffb060', r: 32, k: 1 }], each(t) { fire(); S().climb = .43 + .57 * sm(0, 4.4, t); }, cam: { at: [38, 4.6, 34], look: [HOLE[0], 11, HOLE[1] - 2], to: { at: [35, 4.2, 28], look: [CLIMB[0], 6, CLIMB[1]] }, ease: 'io', mm: 30, hand: .5, f: 12 }, do: [[.6, () => { snd('slam', v(...WRECK.p)); K.cam.hit(.7); }], [3.5, () => { const p = v(CLIMB[0], 0, CLIMB[1]); snd('slam', p); snd('splash', p); K.splash?.(p, 1.6); K.cam.hit(1); }]] },
        // one tick, and the figure changes
        { say: 3, pre: 1.3, post: .8, go() { hob.watch(null); }, ...duo(H, -.42, 1.55, { mm: 50, f: 3, col: WARM }), do: [[.6, () => { hob.clock.time = '0:01'; snd('tick', H().pos); hob.clock.set('panic', .6); }]] },
        { say: 4, pre: .4, post: .5, mood: 'ok', light: [mine(.6)], cam: { at: before(.40, 1.7, -.02), look: ['hob', 0, -.10, 0], to: { at: before(.34, 1.45, -.02) }, ease: 'lin', mm: 48, hand: .2, f: 3 } },
      ],
      end() { hob.watch(null); H().lock = false; K.G.quiet = false; const s = S(); s.ship = null; s.climb = undefined; F().clear(); hob.clock.time = '0:01'; },
    };
    return { arrive, one: down };
  },
};
