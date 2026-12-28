// What is seen and heard of the weapons the later bosses give: the cuckoo clock's birds and the beam of the night light. K: the page's tools, as for the places
import * as THREE from 'three';
const { sin, cos, PI, min, max, random } = Math, UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), W = new THREE.Matrix4(), B = new THREE.Matrix4(), S1 = new THREE.Vector3();
export function gunShow(K) {
  const { snd, v, rnd, sm } = K, trails = new Map(); let birds = null, wings = null, down = null, ray = null, on = 0; const loose = [];
  // feathers: they fly up, stay a moment and rock down. Each is a small wing
  const feathers = (p, n, k = 1) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), q = rnd(.6, 2.4) * k; if (loose.length > 69) loose.shift(); loose.push({ x: p.x, y: p.y, z: p.z, vx: cos(a) * q, vy: rnd(.9, 3) * k, vz: sin(a) * q, a, t: 0, life: rnd(.9, 1.7), s: rnd(1, 1.7), w: rnd(4, 7) }); } };
  // where the beam starts: at the lens in his hand, not where it was when the shot was counted
  const lens = o => K.hob.gun ? K.hob.muzzle(o) : o.copy(K.G.hero.pos).setY(K.G.hero.pos.y + .9);
  return {
    on: {
      bird({ p, d, i, n }) { const q = K.hob.gun ? K.hob.muzzle(v()) : p; if (!i) snd('cuckoo', p); snd('flutter', p); K.hob.kick(n > 4 ? .5 : .9); K.fx.star(q, .4, '#ffe9b0', .1); if (n < 5 || i % 4 === 0) K.fx.puff(q, 1, '#e8dcc4', .11, 1.2, .3); feathers(q, n > 4 ? 2 : 4, .7); K.fx.lamp(q.clone(), '#ffd27a', 3.5, .9, .1); K.shake(.05); },
      birdgone({ p }) { feathers(p, 6); K.fx.puff(p, 3, '#e8dcc4', .2, 1, .4); },
      sunray({ rays, k, met, lvl }) {
        if (!ray || ray.t > .22) { snd('lampon', K.G.hero.pos); on = 0; } snd('sunray', K.G.hero.pos, k); if (met.length) snd('sizzle', K.G.hero.pos, met.length); const big = lvl > 4 && k > .95; if (big && !ray?.big) { snd('reveal', K.G.hero.pos); K.fx.star(lens(v()), 1.1, '#fff4d0', .2); K.shake(.3); K.R.shock(lens(v()), 5, .7); }
        ray = { rays, k, t: 0, big }; for (const f of met) { const m = f.mid, r = f.k.r; K.fx.p({ x: m.x, y: m.y, z: m.z, life: .16, s0: r * 1.9 + .2, s1: r * 1.6, c: [1, .72, .30], k: .4 + .7 * k, kind: 9 }); if (random() < .35 + .4 * k) K.fx.sparks(m.clone().setY(m.y + rnd(-.3, .3)), 2, '#ffce6a', 5); if (k > .5 && random() < .5) K.fx.puff(m.clone().setY(f.pos.y + f.k.h), 1, '#d9d2c6', .16, .5, .5, 1.6); }
      },
    },
    // a bird has arrived: beak first
    peck(o) { const p = o.p; snd('peck', p); K.fx.impact(p, o.n, '#ffd070', { s: 1.5 }); K.fx.star(p, .9, '#fff2c8', .14); feathers(p, 9); K.fx.scrap(p, 3, ['#a4632d', '#6b3a1c', '#e2b87c'], true, 3.5, .35); K.shake(.06); },
    step(dt) {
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
      // ---- the beam: it opens in a moment, breathes, and dies away behind the glass
      const live = ray && (ray.t += dt) < .15; on = live ? min(1, on + dt * 9) : max(0, on - dt * 7); if (!ray || on <= 0) return;
      const m = lens(v()), k = ray.k, puls = 1 + .05 * sin(G.time * 31) + .03 * sin(G.time * 53), cold = [1.5, .86, .30], warm = [2.3, 1.75, .95], col = cold.map((x, i) => x + (warm[i] - x) * k);
      ray.rays.forEach((q, j) => {
        const a = q.d, e = m.clone().addScaledVector(a, q.len), n = 9, P = Array.from({ length: n }, (_, i) => m.clone().lerp(e, i / (n - 1))), w0 = .14, w1 = (.24 + .44 * k) * (j ? .7 : 1), wide = f => x => (w0 + (w1 - w0) * x ** .7) * f * puls * on, fade = f => x => f * on * (1 - .55 * x);
        // in full sun light alone cannot be seen, so a thin veil lies under it
        K.fx.ink.strip(P, wide(1.05), [1, .90, .62], fade(.20 + .16 * k), C); rib.strip(P, wide(1.5), col, fade(.10 + .06 * k), C); rib.strip(P, wide(.85), col, fade(.22 + .14 * k), C); rib.strip(P, wide(.24), [4.2, 3.3, 2], fade(.45 + .35 * k), C);
        // the rings of the glass run along it, and dust drifts in it
        for (let i = 0; i < 2; i++) { const u = (G.time * 1.6 + i * .5 + j * .3) % 1, c = m.clone().lerp(e, u); K.fx.p({ x: c.x, y: c.y, z: c.z, now: 1, life: 1, pow: .01, s0: (w0 + (w1 - w0) * u) * 1.5, s1: 1, c: col, k: .32 * on * (1 - u), kind: 4 }); }
        for (let i = 0; i < 3; i++) if (random() < dt * 34) { const u = random(), c = m.clone().lerp(e, u), r = (w0 + (w1 - w0) * u) * .9; K.fx.p({ x: c.x + rnd(-r, r), y: c.y + rnd(-r, r), z: c.z + rnd(-r, r), vx: a.x * 1.2 + rnd(-.3, .3), vy: rnd(-.1, .5), vz: a.z * 1.2 + rnd(-.3, .3), life: rnd(.35, .8), s0: rnd(.018, .045), s1: 0, c: [1, .85, .5], k: 5, kind: i ? 0 : 3 }); }
        // where it ends it lies as a warm disc
        if (q.len < 21.5) { K.fx.p({ x: e.x - a.x * .12, y: e.y - a.y * .12, z: e.z - a.z * .12, now: 1, life: 1, pow: .01, s0: w1 * 2, s1: 1, c: col, k: .5 * on, kind: 9 }); if (random() < dt * (10 + 30 * k)) K.fx.sparks(e.clone().addScaledVector(a, -.1), 2, '#ffd27a', 4, q.n); }
        for (const u of j ? [.7] : [.28, .62, .97]) { const c = m.clone().lerp(e, u); K.fx.lamp(c.setY(c.y + .25), '#ffc873', 5 + 3 * k, (.55 + .9 * k) * on, .05); }
      });
      // the glass itself
      const g = (.55 + .75 * k) * on * puls; K.fx.p({ x: m.x, y: m.y, z: m.z, now: 1, life: 1, pow: .01, s0: g * .62, s1: 1, c: warm, k: .8, kind: 9 }); K.fx.p({ x: m.x, y: m.y, z: m.z, now: 1, life: 1, pow: .01, s0: g * .55, s1: 1, c: col, k: .7, kind: 10, rot: G.time * .5, seed: 2 }); if (ray.t > .3 && on <= 0) ray = null;
    },
  };
}
