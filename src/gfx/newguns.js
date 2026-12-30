// What is seen and heard of the weapons the later bosses give: the cuckoo clock's birds and the beam of the night light. K: the page's tools, as for the places
import * as THREE from 'three'; import { along, lob, wide } from '../sim/held.js'; import { clamShow } from './clam.js'; import { spinShow } from './spinshow.js'; import { bottleShow } from './bottleshow.js'; import { twoShow } from './twoshow.js';
const { sin, cos, PI, min, max, random } = Math, UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), W = new THREE.Matrix4(), B = new THREE.Matrix4(), S1 = new THREE.Vector3();
export function gunShow(K) {
  const { snd, v, rnd, sm } = K, trails = new Map(); let birds = null, wings = null, down = null, hum = 0; const loose = [], beams = [], clam = clamShow(K), spin = spinShow(K), ship = bottleShow(K), two = twoShow(K);
  // feathers: they fly up, stay a moment and rock down. Each is a small wing
  const feathers = (p, n, k = 1) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), q = rnd(.6, 2.4) * k; if (loose.length > 69) loose.shift(); loose.push({ x: p.x, y: p.y, z: p.z, vx: cos(a) * q, vy: rnd(.9, 3) * k, vz: sin(a) * q, a, t: 0, life: rnd(.9, 1.7), s: rnd(1, 1.7), w: rnd(4, 7) }); } };
  // where the beam starts: at the lens in his hand, not where it was when the shot was counted
  const lens = o => K.hob.gun ? K.hob.muzzle(o) : o.copy(K.G.hero.pos).setY(K.G.hero.pos.y + .9);
  return {
    press: (g, f) => clam.press(g, f), spun: (p, d, k) => spin.shot(p, d, k), corked: (p, d) => ship.shot(p, d), labelled: (p, d) => two.shot(p, d), clear: () => clam.clear(),
    on: {
      ...clam.on, ...spin.on, ...ship.on, ...two.on,
      bird({ p, d, i, n }) { const q = K.hob.gun ? K.hob.muzzle(v()) : p; if (!i) snd('cuckoo', p); snd('flutter', p); K.hob.kick(n > 4 ? .5 : .9); K.fx.star(q, .4, '#ffe9b0', .1); if (n < 5 || i % 4 === 0) K.fx.puff(q, 1, '#e8dcc4', .11, 1.2, .3); feathers(q, n > 4 ? 2 : 4, .7); K.fx.lamp(q.clone(), '#ffd27a', 3.5, .9, .1); K.shake(.05); },
      birdgone({ p }) { feathers(p, 6); K.fx.puff(p, 3, '#e8dcc4', .2, 1, .4); },
      // the toaster: his arm swings, and a moment later it is out of his hand
      tossed() { K.hob.toss(); snd('fling', K.G.hero.pos); },
      // the night light is full: a click, a glint, a breath of light
      lampfull() { const p = lens(v()); snd('lampfull', K.G.hero.pos); K.fx.star(p, .9, '#fff4d0', .22); K.fx.ringUp(p, 1.1, '#ffe2a0', .28); K.buzz(18); },
      laser({ rays, k, met, lvl }) {
        const m = lens(v()), big = k === 1; snd('laser', K.G.hero.pos, k); hum = 0; K.hob.brace = 0; K.shake(.08 + .34 * k); K.buzz(big ? 45 : 12 + 20 * k);  beams.push({ m, rays, k, t: 0, life: .24 + .56 * k, seed: random() * 9 });
        K.fx.star(m, .35 + .45 * k, '#fff4d0', .12); K.fx.lamp(m, '#ffd890', 5 + 3 * k, 1 + 1.6 * k, .2); if (big && lvl > 4) snd('reveal', K.G.hero.pos);
        for (const q of rays) { const e = m.clone().addScaledVector(q.d, q.len); if (!q.n) continue; const n = q.n; K.fx.impact(e, n, '#ffd070', { s: 1 + 2 * k }); K.fx.star(e, .6 + 1.6 * k, '#fff2c8', .2); K.fx.marks.add(e, n, .22 + .75 * k, '#000', 1, 14); K.fx.lamp(e.clone().addScaledVector(n, .4), '#ffb85a', 4 + 6 * k, 1.5 + 4 * k, .3); if (k > .5) { K.fx.puff(e.clone().addScaledVector(n, .2), 4, '#cfc4b0', .3 + .3 * k, 1.6, .7); K.R.shock(e, 2.5 * k, .6); } }
        for (const { f, p } of met) { K.fx.impact(p, rays[0].d.clone().negate(), '#ffce6a', { s: 1 + 2 * k }); K.fx.star(p, f.k.r + 1.1 * k, '#fff6dc', .16); K.fx.sparks(p, 5 + 14 * k, '#ffce6a', 5 + 6 * k, rays[0].d); }
        if (met.length) snd('sear', met[0].p, k);
      },
    },
    // a bird has arrived: beak first
    peck(o) { const p = o.p; snd('peck', p); K.fx.impact(p, o.n, '#ffd070', { s: 1.5 }); K.fx.star(p, .9, '#fff2c8', .14); feathers(p, 9); K.fx.scrap(p, 3, ['#a4632d', '#6b3a1c', '#e2b87c'], true, 3.5, .35); K.shake(.06); },
    step(dt) {
      clam.step(dt); spin.step(dt); ship.step(dt); two.step(dt);
      const G = K.G, C = K.R.cam.position, rib = K.fx.rib;
      // ---- the birds
      const L = G.shots.filter(s => s.k === 'bird'); if (L.length && !birds) { birds = new K.Many(K.R, 'cuckoo', 40, false); wings = new K.Many(K.R, 'cuckoowing', 80, false); down = new K.Many(K.R, 'cuckoowing', 70, false); }
      if (birds) {
        birds.begin(); wings.begin(); for (const s of trails.keys()) if (!L.includes(s)) trails.delete(s);
        for (const s of L) {
          const d = s.v.clone().normalize(), z = 3 * min(1, .3 + s.t * 4), T = trails.get(s) || trails.set(s, []).get(s), was = s.dir || d, turn = was.x * d.z - was.z * d.x; s.dir = d; s.bank = (s.bank || 0) + ((max(-1.1, min(1.1, turn * 9))) - (s.bank || 0)) * min(1, dt * 9);
          // nose ahead, leaning into the bend, and up and down a little with every beat
          const beat = s.t * 34 + s.i * 1.7, fl = sin(beat), p = s.p.clone(); p.y += -.035 * fl; M.lookAt(v(), d.clone().negate(), UP); M.multiply(W.makeRotationZ(-s.bank)); M.scale(S1.setScalar(z)).setPosition(p); birds.add(M);
          for (const q of [1, -1]) { B.copy(M).multiply(W.makeTranslation(q * .013, .008, .004)); if (q < 0) B.multiply(W.makeRotationZ(PI)); B.multiply(W.makeRotationZ(q * (.25 + .95 * fl))); wings.add(B); }
          T.push(p); if (T.length > 13) T.shift(); if (T.length > 2) { rib.strip(T, x => .10 * x, '#ffc95c', x => 1.1 * x * x, C); rib.strip(T, x => .028 * x, '#fff6dc', x => 2.4 * x * x, C); K.fx.ink.strip(T, x => .085 * x, [.95, .80, .48], x => .5 * x * x, C); } if (random() < dt * 9) feathers(p, 1, .4);
        }
        birds.end(); wings.end();
        down.begin(); let n = 0; for (const f of loose) { if ((f.t += dt) > f.life) continue; loose[n++] = f; const q = Math.exp(-2.6 * dt), r = sin(f.t * f.w + f.a); f.vx *= q; f.vz *= q; f.vy = max(-.75, f.vy * q - 3.2 * dt); f.x += (f.vx + cos(f.a) * r * .5) * dt; f.y += f.vy * dt; f.z += (f.vz + sin(f.a) * r * .5) * dt; const s = f.s * min(1, (f.life - f.t) * 4); M.makeRotationY(f.a).multiply(W.makeRotationZ(r * .9)).multiply(W.makeRotationX(.4 + f.t * 1.5)).scale(S1.set(s, s, s * .55)).setPosition(f.x, f.y, f.z); down.add(M); } loose.length = n; down.end();
      }
      // ---- the toaster, held: its way through the air and the place where it will stand
      const q = G.hold; K.hob.cock = q?.arm === 'toast' ? 1 : 0; const white = K.place.id === 'snow', near = q ? min(1, (q.t + .02) * 9) : 0; if (q?.arm === 'toast' && q.spot && K.mode === 'play') {
        const { p, n } = q.spot, m = lens(v()), { T, v: V } = lob(m, p), u0 = (G.time * .9) % 1 / 7, at = u => along(m, V, T * u, v()), foot = p.clone().addScaledVector(n, .04);
        // drawn over everything, also over him. Dashes that run towards the place, and there a ring with four teeth that close in on it
        const top = K.fx.top, small = innerHeight < 500 ? 1.3 : 1 /* a phone */, z = small * max(1, C.distanceTo(foot) / 8), hot = [2.3, .50, .02], dark = [.05, .02, .01], line = (P, w) => { top.strip(P, w * 1.75, dark, .55 * near, C); top.strip(P, w, hot, .98 * near, C); };
        for (let i = 0; i < 7; i++) { const x0 = .10 + i / 7 + u0, x1 = min(1, x0 + .085); if (x0 >= .97) continue; line([0, 1, 2, 3].map(j => at(x0 + (x1 - x0) * j / 3)), .05 * (1 + (z - 1) * x0)); }
        const t = S1.set(n.y, -n.x, 0).normalize().clone(), b = t.clone().cross(n), on = (r, w) => foot.clone().addScaledVector(t, cos(w) * r).addScaledVector(b, sin(w) * r), r = .72 + .16 * small + .05 * sin(G.time * 7), P = []; for (let i = 0; i <= 40; i++) P.push(on(r, i * PI / 20)); line(P, .075 * z);
        for (let i = 0; i < 4; i++) { const w = i * PI / 2 + G.time * 1.2, k = .40 + .06 * sin(G.time * 7); line([on(r - .10, w), on(k + .12, w), on(k, w)], .075 * z); } K.fx.marks.now.push({ p: foot, n, r: r * 1.1, c: K.rgb('#ff6a10'), kind: 0, prog: 0, a: .30 * near, rot: 0, seed: 0 });
      }
      // what is thrown leaves a track in the air
      for (const s of G.shots) if (s.k === 'toaster' && s.mid) { const T = s.track ??= []; T.push(s.mid.clone()); if (T.length > 14) T.shift(); if (T.length > 2) { K.fx.ink.strip(T, x => .20 * x, [1, .62, .30], x => .34 * x * x, C); rib.strip(T, x => .07 * x, '#ffd9a0', x => .7 * x * x, C); } }
      // ---- the night light, held: light runs together in the glass, and a thin line shows where it would hit
      const glass = q?.arm === 'lamp' && K.hob.gun ? q : null, k0 = glass ? glass.k : 0; hum += ((glass ? 1 : 0) - hum) * min(1, dt * 14); K.hob.brace = glass ? .25 + .75 * k0 : 0; K.ui.charge(glass ? k0 : -1);
      if (glass) {
        const m = lens(v()), e = glass.to?.p, full = k0 === 1, beat = full ? 1 + .16 * sin(G.time * 38) : 1 + .05 * sin(G.time * 21), s = (.16 + .55 * k0 ** 1.3) * beat * hum; if (dt) snd('lampcharge', G.hero.pos, k0); const col = [1 + 1.2 * k0, .78 + .9 * k0, .34 + .6 * k0];
        K.fx.p({ x: m.x, y: m.y, z: m.z, now: 1, life: 1, pow: .01, s0: s, s1: 1, c: col, k: 1.0 + 1.2 * k0, kind: 9 }); K.fx.p({ x: m.x, y: m.y, z: m.z, now: 1, life: 1, pow: .01, s0: s * .8, s1: 1, c: col, k: .6 + 2 * k0, kind: 10, rot: G.time * (.6 + 2 * k0), seed: 2 }); K.fx.p({ x: m.x, y: m.y, z: m.z, now: 1, life: 1, pow: .01, s0: .06 + .13 * k0 * beat, s1: 1, c: [1, .97, .88], k: 6 + 8 * k0, kind: 0 }); K.fx.lamp(m, '#ffd890', 3 + 4 * k0, (.5 + 2 * k0) * hum, .05);
        for (let i = 0; i < 3; i++) if (random() < dt * (14 + 40 * k0)) { const w = rnd(0, 6.28), y = rnd(-.9, .9), r = rnd(.5, .75 + .5 * k0), h = Math.sqrt(1 - y * y), x = cos(w) * h, z = sin(w) * h, t = rnd(.18, .30); K.fx.p({ x: m.x + x * r, y: m.y + y * r, z: m.z + z * r, vx: -x * r / t, vy: -y * r / t, vz: -z * r / t, life: t, s0: .020 + .015 * k0, s1: .01, c: [1, .82, .45], k: 9, kind: 1, long: 4, pow: .1 }); }
        if (full && random() < dt * 22) K.fx.sparks(m, 1, '#ffe6a0', 3);
        if (e) { const L = [m, e], tight = .010 + .016 * k0; K.fx.ink.strip(L, tight * 2.2, [.16, .09, .03], (.18 + .25 * k0) * hum, C); rib.strip(L, tight, [2.4, 1.7, .7], (.30 + .6 * k0) * hum, C); const away = C.distanceTo(e), z = max(.10, away * .018); K.fx.p({ x: e.x + (C.x - e.x) / away * .08, y: e.y + (C.y - e.y) / away * .08, z: e.z + (C.z - e.z) / away * .08, now: 1, life: 1, pow: .01, s0: z * (2.6 - 1.4 * k0) * beat, s1: 1, c: glass.to.f ? [1, .45, .2] : [1, .8, .4], k: 2 + 2 * k0, kind: 4 }); }
      }
      // ---- and let go: white in the middle, it stands for a moment, tears and is gone
      let n = 0; for (const o of beams) {
        if ((o.t += dt) > o.life) continue; beams[n++] = o; const x = o.t / o.life, k = o.k, on = (1 - x) ** 1.6, line = 1 - sm(.55, 1, x), w = wide(k) * (.18 + .97 * (1 - x) ** 2.2) * (1 + .10 * sin(o.t * 90) * (1 - x)), hot = [2.6 + 2 * k, 1.9 + 1.6 * k, 1 + 1.2 * k], out = [1.7, .85, .26];
        o.rays.forEach((r, j) => {
          const e = o.m.clone().addScaledVector(r.d, r.len), N = 24, P = Array.from({ length: N }, (_, i) => o.m.clone().lerp(e, i / (N - 1))), f = j ? .75 : 1, W = q => y => w * f * q * min(1, .35 + y * 14), torn = s => y => on * (1 - x * (.5 + .5 * sin(y * r.len * 1.7 + o.seed + s)));
          K.fx.ink.strip(P, W(1.5), [1, .80, .42], .6 * on, C); K.fx.ink.strip(P, W(.6), [1.6, 1.45, 1.1], .8 * line, C); rib.strip(P, W(2.3), out, torn(0) , C); rib.strip(P, W(1.15), out.map(c => c * 1.8), torn(2), C); rib.strip(P, W(.52), hot, line, C); /* the bright line is the last to go */
          // rings that ran ahead of it, and sparks that fall out of it
          if (k > .35 && x < .5) for (let i = 1; i < 5; i++) { const y = (i + .6) / 5 * min(1, r.len / 16) + x * .06, c = o.m.clone().lerp(e, min(1, y)); K.fx.p({ x: c.x, y: c.y, z: c.z, now: 1, life: 1, pow: .01, s0: w * (2.2 + 5 * x), s1: 1, c: out, k: .9 * on * k * (1 - 2 * x), kind: 4 }); }
          for (let i = 0; i < 4; i++) if (random() < dt * 60 * k) { const c = o.m.clone().lerp(e, random()); K.fx.p({ x: c.x + rnd(-w, w), y: c.y + rnd(-w, w), z: c.z + rnd(-w, w), vx: rnd(-.8, .8), vy: rnd(-.2, 1.2), vz: rnd(-.8, .8), g: 2, life: rnd(.3, .8), s0: rnd(.02, .05), s1: 0, c: [1, .8, .42], k: 7, kind: i ? 0 : 3 }); }
          for (const u of j ? [.4] : [.1, .35, .7]) { const c = o.m.clone().lerp(e, u); K.fx.lamp(c, '#ffc873', 5 + 4 * k, (1 + 3 * k) * on, .05); }
        });
      } beams.length = n;
    },
  };
}
