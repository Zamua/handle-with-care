// What the board can slide along in the city, and what it can jump from (bake/city_parts/grind.py). The rules are in sim/grind.js; here is what is seen and heard of it
import { Lines, ramps, GR } from '../../sim/grind.js'; const { sin, cos, PI, hypot, random, min, max, abs } = Math;
// a bench slides on the edge of its back, but not while somebody sits on it
const bench = ([x, y, z, w]) => { const s = sin(w * PI / 180), c = cos(w * PI / 180), at = u => [x + c * u - s * .32, y + .97, z - s * u - c * .32]; return ['w', ...at(-1.15), ...at(1.15)]; };
const LOOK = { r: { hot: '#ffd08a', n: 3, snd: 'clack', hum: [2300, .11] }, s: { hot: '#ffb070', dust: '#d8ccb8', n: 1.4, snd: 'metal', hum: [1150, .10] }, w: { dust: '#d9b98a', n: .5, snd: 'stepwood', hum: [700, .10] }, c: { dust: '#fff4dc', n: 0, snd: 'show_flap', hum: [480, .06] } };
function lines(G, S) { const Q = S.life.sit, B = (S.spots?.bench || []).filter(([x, y, z]) => !Q.some(p => abs(p.x - x) < 1.4 && abs(p.z - z) < 1.4 && abs(p.y - y) < 1)); return new Lines([...S.grinds, ...B.map(bench)]); }
export default {
  id: 'grind',
  ent(G, e) { const S = G.city; if (e.k === 'grinds') S.grinds = e.L; else if (e.k === 'ramps') { S.ramps = ramps(e.L); for (const r of S.ramps) for (let t = 0; t <= r.l + 1; t += 2.5) (S.keep ??= []).push({ x: r.x + r.s * t, z: r.z + r.c * t, r: r.w + .3 }); } else return false; return true; },
  before(G) { const S = G.city, B = S?.board; if (!B || !S.life || B.lines || !S.grinds) return; B.lines = new Lines([]); B.lines = lines(G, S); B.ramps = S.ramps; },
  after(G) { const B = G.city?.board; if (!B) return; if (B.on && !B.rider) B.on = null; if (B.slid) { G.emit('slide', { p: B.pos.clone(), k: B.slid.k, f: B.slid.fall }); B.slid = null; } if (B.unslid) { B.unslid = false; G.emit('slideoff', { p: B.pos.clone() }); } if (B.threw) { G.emit('ramp', { p: B.pos.clone(), v: B.threw }); B.threw = 0; } },
  make(X) {
    const { fx, snd, v } = X, a = v(), S = { hum: 0 };
    return {
      on: {
        slide({ p, k, f }) { const l = LOOK[k] || LOOK.r; snd(l.snd, p, .7 + f * .4); a.copy(p).setY(p.y + GR.sink); if (l.hot) { fx.sparks(a, 14, l.hot, 6); fx.lamp(a, '#ffb050', 6, 2, .2); } if (l.dust) fx.puff(a, 4, l.dust, .25, 1.4, .5); X.cam.hit(.12 + f * .12); X.hob.clock.set('happy', 1); },
        slideoff({ p }) { snd('high', p, .6); }, ramp({ p, v: k }) { snd('whoosh', p); snd('high', p, .7); if (k > 7) X.hob.clock.set('happy', 1.4); },
      },
      tick(dt, G) {
        const B = G.city?.board, q = B?.on, l = q && (LOOK[q.k] || LOOK.r); S.hum = max(0, min(1, S.hum + (q ? 9 : -9) * dt)); if (l) S.l = l; if (S.hum > 0 && S.l) X.audio.grind?.set(S.l.hum[1] * S.hum, S.l.hum[0] + (B.v - 14) * 22 + sin(S.t = (S.t || 0) + dt * 13) * 160); if (!q) return;
        // sparks fly from where the board touches: under its middle when it lies across, from its tail when it goes straight
        const s = sin(B.yaw), c = cos(B.yaw), back = abs(q.tail) > .8 ? .1 : .5, n = l.n * dt * 60 * min(1, B.v / 16); a.set(B.pos.x - s * back, B.pos.y + GR.sink + .02, B.pos.z - c * back); for (let i = n + random() | 0; i > 0; i--) fx.p({ x: a.x, y: a.y, z: a.z, vx: -s * B.v * .25 + X.rnd(-1.6, 1.6), vy: X.rnd(.6, 3.6), vz: -c * B.v * .25 + X.rnd(-1.6, 1.6), g: 13, drag: .8, life: X.rnd(.2, .6), s0: .03, s1: .008, c: [1, .72, .34], k: 13, kind: 1, long: 8, pow: .7 });
        if (l.hot && random() < dt * 24) fx.lamp(a, '#ffa648', 4.5, 1.2, .08); if (l.dust && random() < dt * 26) fx.puff(a, 1, l.dust, .14, .9, .4, .4);
      },
    };
  },
};
