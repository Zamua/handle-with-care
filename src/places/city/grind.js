// What the board can slide along in the city, and what it can jump from (bake/city_parts/grind.py). The rules are in sim/grind.js; here is what is seen and heard of it
import { Lines, ramps, GR } from '../../sim/grind.js'; const { sin, cos, PI, hypot, random, min, max, abs } = Math;
// a bench slides on the edge of its back, but not while somebody sits on it
const bench = ([x, y, z, w]) => { const s = sin(w * PI / 180), c = cos(w * PI / 180), at = u => [x + c * u - s * .32, y + .97, z - s * u - c * .32]; return ['w', ...at(-1.15), ...at(1.15)]; };
const LOOK = { r: { hot: '#ffd08a', n: 3, snd: 'clack', hum: [2300, .17] }, s: { hot: '#ffb070', dust: '#d8ccb8', n: 1.4, snd: 'metal', hum: [1150, .15] }, w: { dust: '#d9b98a', n: .5, snd: 'stepwood', hum: [700, .15] }, c: { dust: '#fff4dc', n: 0, snd: 'show_flap', hum: [480, .09] } };
function lines(G, S) { const Q = S.life.sit, B = (S.spots?.bench || []).filter(([x, y, z]) => !Q.some(p => abs(p.x - x) < 1.4 && abs(p.z - z) < 1.4 && abs(p.y - y) < 1)); return new Lines([...S.grinds, ...B.map(bench)]); }
// while he rides on the beam of the trains, the nearer one keeps well away from him, whichever way he goes, and the other one keeps on the far side of the ring
function clear(S, dt) {
  const L = S.life, T = L?.trains, q = S.board.on, n = L?.ring?.len, on = q && q.l.loop && q.l.len > 1000; if (!T || T.length !== 2 || !on && T.every(t => t.v === 13)) return; const gap = (a, b) => { const d = ((a - b) % n + n) % n; return d > n / 2 ? d - n : d; };
  let want = [13, 13]; if (on) { const s = q.s / q.l.len * n, v = q.v * q.dir, d = T.map(t => gap(t.s - 17, s)), i = abs(d[0]) < abs(d[1]) ? 0 : 1, far = abs(d[i]), k = min(1, max(0, (150 - far) / 70)); if (k) want[i] = d[i] > 0 ? max(13, v + (90 - far) * .4) * k + 13 * (1 - k) : min(13, v - (90 - far) * .4) * k + 13 * (1 - k); if (k && v < 0 && d[i] > 0) want[i] = v * k + 13 * (1 - k) + max(0, 90 - far) * .4; want[1 - i] = want[i] + max(-12, min(12, gap(T[i].s + n / 2, T[1 - i].s) * .2)); }
  T.forEach((t, i) => { const w = want[i], a = 26 * dt; t.v += max(-a, min(a, w - t.v)); });
}
export default {
  id: 'grind',
  ent(G, e) { const S = G.city; if (e.k === 'grinds') S.grinds = e.more ? [...S.grinds || [], ...e.L] : e.L; else if (e.k === 'ramps') { S.ramps = ramps(e.L); for (const r of S.ramps) for (let t = 0; t <= r.l + 1; t += 2.5) (S.keep ??= []).push({ x: r.x + r.s * t, z: r.z + r.c * t, r: r.w + .3 }); } else return false; return true; },
  before(G) { const S = G.city, B = S?.board; if (!B || !S.life || B.lines || !S.grinds) return; B.lines = new Lines([]); B.lines = lines(G, S); B.ramps = S.ramps; },
  after(G, dt) { const B = G.city?.board; if (!B) return; clear(G.city, dt); if (B.on && !B.rider) B.on = null; if (B.slid) { G.emit('boardslid', { p: B.pos.clone(), k: B.slid.k, f: B.slid.fall }); B.slid = null; } if (B.fell) { B.fell = 0; G.emit('slip', { p: B.pos.clone() }); } if (B.unslid) { B.unslid = false; G.emit('slideoff', { p: B.pos.clone() }); } if (B.threw) { G.emit('ramp', { p: B.pos.clone(), v: B.threw }); B.threw = 0; } },
  make(X) {
    const { fx, snd, v } = X, a = v(), S = { hum: 0 };
    return {
      on: {
        boardslid({ p, k, f }) { const l = LOOK[k] || LOOK.r; snd(l.snd, p, .7 + f * .4); a.copy(p).setY(p.y + GR.sink); if (l.hot) { fx.sparks(a, 14, l.hot, 6); fx.lamp(a, '#ffb050', 6, 2, .2); } if (l.dust) fx.puff(a, 4, l.dust, .25, 1.4, .5); X.cam.hit(.12 + f * .12); X.hob.clock.set('happy', 1); },
        slip({ p }) { snd('whoosh', p, .8); X.cam.hit(.25); X.hob.clock.set('panic', .9); }, slideoff({ p }) { snd('high', p, .6); }, ramp({ p, v: k }) { snd('whoosh', p); snd('high', p, .7); if (k > 7) X.hob.clock.set('happy', 1.4); },
      },
      leave() { X.audio.gale?.set(0); X.audio.grind?.set(0); },
      tick(dt, G) {
        const B = G.city?.board, q = B?.on, l = q && (LOOK[q.k] || LOOK.r), k = B?.rider ? max(0, min(1, (B.v - 9) / 20)) : 0, c = q ? max(-1, min(1, q.c)) : 0; S.t = (S.t || 0) + dt; S.wind = (S.wind || 0) + (k - (S.wind || 0)) * min(1, dt * 5); const w = S.wind;
        // the faster, the louder and higher the wind, and the more of it is seen: thin white lines that rush past on all sides
        X.audio.gale?.set(w * w * .30, 320 + w * 900 + sin(S.t * 2.1) * 60 * w + (B?.up ? 160 : 0)); if (w > .3) { const s = sin(B.yaw), c = cos(B.yaw); for (let i = dt * 62 * w * w * fx.more + random() | 0; i > 0; i--) { const far = X.rnd(9, 26), an = X.rnd(-.35, PI + .35), r = X.rnd(2.2, 6.5), u = cos(an) * r; fx.p({ x: B.pos.x + s * far + c * u, y: B.pos.y + .5 + max(-.3, sin(an) * r), z: B.pos.z + c * far - s * u, vx: -s * 9, vy: 0, vz: -c * 9, drag: 0, life: X.rnd(.45, .8), s0: .011, s1: .011, a: .32 * w, k: 1.3, c: [1, 1, 1], kind: 1, long: X.rnd(90, 190), in: .3, pow: .6 }); } }
        S.hum = max(0, min(1, S.hum + (q ? 9 : -9) * dt)); if (l) S.l = l; if (S.hum > 0 && S.l) X.audio.grind?.set(S.l.hum[1] * S.hum * (1 + abs(c) * .7), S.l.hum[0] * (.62 + .022 * B.v + abs(c) * .22) + sin(S.t * 13) * 160); if (!q) { S.gap = 0; return; }
        // the joints of a rail, felt faster and faster
        if (q.k === 'r' && (S.gap = (S.gap || 0) + B.v * dt) > 9) { S.gap = 0; snd('clack', B.pos, .22 + .16 * abs(c)); B.bobV -= .35; }
        // sparks fly from where the board touches: under its middle when it lies across, from its tail when it goes straight. In a bend there are more of them, and they fly outwards
        const s = sin(B.yaw), o = cos(B.yaw), back = abs(q.tail) > .8 ? .1 : .5, n = l.n * dt * 60 * min(1, B.v / 16) * (1 + abs(c) * 1.6); a.set(B.pos.x - s * back, B.pos.y + GR.sink + .02, B.pos.z - o * back); for (let i = n + random() | 0; i > 0; i--) { const out = c * X.rnd(1, 7); fx.p({ x: a.x, y: a.y, z: a.z, vx: s * B.v * .3 + o * out + X.rnd(-1.6, 1.6), vy: X.rnd(.6, 3.6), vz: o * B.v * .3 - s * out + X.rnd(-1.6, 1.6), g: 13, drag: .8, life: X.rnd(.10, .30), s0: .015, s1: .004, c: [1, .66, .26], k: 13, kind: 1, long: 15, pow: .7 }); }
        if (l.hot && random() < dt * 24) fx.lamp(a, '#ffa648', 4.5, 1.2, .08); if (l.dust && random() < dt * 26) fx.puff(a, 1, l.dust, .14, .9, .4, .4);
      },
    };
  },
};
