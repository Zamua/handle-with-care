// Two for One seen and heard: a label flies, sticks and shines, a yellow tape runs from robot to robot and hums when one of them is hit, and the last helping comes along it with a till's bell. The rules are src/sim/two.js. K: the page's tools (newguns.js)
import * as THREE from 'three';
const { sin, cos, PI, min, max, random, sqrt } = Math, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S1 = V(), Z = V(0, 0, 1), YEL = [1, .82, .16], RED = [.90, .20, .18];
export function twoShow(K) {
  const { snd, rnd } = K; let tags = null; const bits = [], runs = [];
  const muzzle = o => K.hob.gun ? K.hob.muzzle(o) : o.copy(K.G.hero.pos).setY(K.G.hero.pos.y + .9);
  // little price tickets that whirl about
  const tickets = (p, n, k = 1) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), q = rnd(1, 4) * k; if (bits.length > 40) bits.shift(); bits.push({ x: p.x, y: p.y, z: p.z, vx: cos(a) * q, vy: rnd(1, 4.5) * k, vz: sin(a) * q, t: 0, life: rnd(.7, 1.5), s: rnd(.5, .9), a, w: rnd(5, 11) }); } };
  // where the label sits on him: on the chest, on the side that looks at the camera
  const chest = (f, o) => { const c = K.R.cam.position; o.copy(f.mid); const x = c.x - o.x, z = c.z - o.z, l = sqrt(x * x + z * z) || 1, r = f.k.boss ? min(3.4, f.k.r) : f.k.r * .95; if (f.spot && f.k.boss) o.copy(f.spot); o.x += x / l * r; o.z += z / l * r; o.y += f.k.h * .10; return o; };
  // the tape between two, hanging a little when they are near each other, tight and trembling when it is pulled
  const line = (a, b, t, ph) => { const l = a.distanceTo(b), sag = max(0, .7 - l * .06), L = []; for (let i = 0; i <= 14; i++) { const x = i / 14, p = a.clone().lerp(b, x); p.y -= sag * 4 * x * (1 - x); p.y += .05 * sin(x * 19 + t * 31 + ph) * sin(x * PI) * (l > 5 ? 1 : .3); L.push(p); } return L; };
  return {
    on: {
      labelled({ f }) { const p = chest(f, V()); snd('tink', p); snd('land', p, .5); K.fx.star(p, .7, '#ffe98a', .14); tickets(p, 2, .7); },
      taped({ f, L }) { const p = chest(f, V()); snd('tink', p); snd('clack', p, .8); K.fx.star(p, 1, '#fff0a0', .18); for (let i = 1; i < L.length; i++) { const a = chest(L[i - 1], V()), b = chest(L[i], V()); K.fx.star(b, .9, '#fff0a0', .18); K.fx.ringUp(b, 1.2, '#ffe04a', .2); runs.push({ a: L[i - 1], b: L[i], t: 0, k: .5 }); tickets(a.lerp(b, .5), 3); } K.shake(.06); K.buzz(16); },
      untaped({ L }) { for (const f of L) { const p = chest(f, V()); tickets(p, 3); snd('tick', p, .6); } },
      freebie({ f, a, b }) { snd('coin', b); snd('bell', b, 1); snd('boom', b, .5); K.fx.boom(b, .9, '#ffe98a'); K.fx.star(b, 1.9, '#fff6c8', .22); K.fx.ringUp(b, 2.4, '#ffe04a', .3); tickets(b, 12, 1.4); runs.push({ a: { mid: a }, b: { mid: b }, t: 0, k: 1 }); K.shake(.22); K.buzz(30); },
    },
    shot(p, d) { const m = muzzle(V()); snd('clack', m, .9); snd('tacker', m, .55); K.hob.kick(.8); K.fx.star(m, .45, '#fff0a0', .08); K.fx.lamp(m, '#ffe04a', 3, .8, .07); tickets(m, 1, .5); K.cam.jolt?.(-d.x, .05, -d.z, .2); K.shake(.05); },
    step(dt) {
      const G = K.G, C = K.R.cam.position, T = G.twos || [], fly = G.shots.filter(s => s.k === 'label'); if (tags && tags.M !== K.models.twolabel) { tags.dispose(); tags = null; } if ((T.length || fly.length || bits.length) && !tags && K.models.twolabel) tags = new K.Many(K.R, 'twolabel', 70, false); if (tags) tags.begin();
      for (const s of fly) { const P = s.track ??= []; P.push(s.p.clone()); if (P.length > 9) P.shift(); if (P.length > 2) { K.fx.ink.strip(P, x => .10 * x, YEL, x => .7 * x * x, C); K.fx.rib.strip(P, x => .05 * x, [1.6, 1.1, .2], x => x * x, C); } if (tags) { Q.setFromUnitVectors(Z, S1.copy(s.v).normalize()).multiply(Q2.setFromAxisAngle(Z, s.t * 26)); tags.add(M.compose(s.p, Q, S1.setScalar(1.5))); } }
      for (const q of T) {
        const end = q.t < 1.4 ? .45 + .55 * (sin(q.t * 22) > 0) : 1, pop = min(1, (q.age = (q.age || 0) + dt) * 6), P = q.L.map(f => chest(f, V()));
        P.forEach((p, i) => { const f = q.L[i], s = (f.k.boss ? 5 : f.k.heavy ? 2.6 : 1.8) * (1 + .5 * sin(pop * PI)) * (1 + .3 * f.flash); if (!tags) return; Q.setFromUnitVectors(Z, S1.copy(C).sub(p).normalize()).multiply(Q2.setFromAxisAngle(Z, .16 * sin(G.time * 3 + i))); tags.add(M.compose(p, Q, S1.setScalar(s))); });
        for (let i = 1; i < P.length; i++) { const L = line(P[i - 1], P[i], G.time, i), hot = max(q.L[i].flash, q.L[i - 1].flash); K.fx.ink.strip(L, .15, [.24, .15, .03], .75 * end, C); K.fx.ink.strip(L, .105, YEL, .98 * end, C); K.fx.ink.strip(L, .034, RED, .95 * end, C); if (hot > .1) K.fx.rib.strip(L, .22 * hot, [2.2, 1.5, .3], hot * end, C); }
        if (P.length < 2 && random() < dt * 4) K.fx.ringUp(P[0], 1.6, '#ffe04a', .3);
      }
      // what runs along the tape
      let n = 0; for (const r of runs) { if ((r.t += dt) > .22) continue; runs[n++] = r; const x = r.t / .22, a = r.a.pos ? chest(r.a, V()) : r.a.mid, b = r.b.pos ? chest(r.b, V()) : r.b.mid, p = a.clone().lerp(b, x), u = a.clone().lerp(b, max(0, x - .35)); K.fx.rib.strip([u, p], y => (.10 + .22 * r.k) * y, [3, 2, .5], y => y, C); K.fx.p({ x: p.x, y: p.y, z: p.z, now: 1, life: 1, pow: .01, s0: .3 + .4 * r.k, s1: 1, c: [1, .85, .3], k: 4, kind: 9 }); } runs.length = n;
      n = 0; for (const b of bits) { if ((b.t += dt) > b.life) continue; bits[n++] = b; const e = Math.exp(-2.4 * dt); b.vx *= e; b.vz *= e; b.vy = max(-1.3, b.vy * e - 5 * dt); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const s = b.s * min(1, (b.life - b.t) * 5); if (tags) { Q.setFromAxisAngle(S1.set(sin(b.a), .4, cos(b.a)).normalize(), b.t * b.w); tags.add(M.compose(V(b.x, b.y, b.z), Q, S1.setScalar(s))); } } bits.length = n; if (tags) tags.end();
    },
  };
}
