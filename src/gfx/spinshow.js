// Spin Cycle seen and heard: water drawn in from all sides, a drum that turns faster the longer it is held, foam where they land. The rules are src/sim/spin.js. K: the page's tools (newguns.js)
import * as THREE from 'three';
const { sin, cos, PI, min, max, random, sqrt } = Math, V = () => new THREE.Vector3(), M = new THREE.Matrix4(), W = new THREE.Matrix4(), S1 = V(), WET = [.62, .93, 1], MOUTH = [0, .150, .125];
export function spinShow(K) {
  const { snd, v, rnd } = K; let drum = null, wash = null, turn = 0, sp = 0, hiss = 0; const bubbles = [];
  const mouth = o => K.hob.gun ? K.hob.muzzle(o) : o.copy(K.G.hero.pos).setY(K.G.hero.pos.y + .9);
  const foam = (p, n, k = 1) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), q = rnd(.5, 3) * k; if (bubbles.length > 60) bubbles.shift(); bubbles.push({ x: p.x, y: p.y, z: p.z, vx: cos(a) * q, vy: rnd(.6, 3.2) * k, vz: sin(a) * q, t: 0, life: rnd(.6, 1.7), s: rnd(.07, .2), a }); } };
  const wet = (p, n, k) => { K.fx.splash(p, '#bfeaf4', k, n); K.fx.ringUp(p, k * 1.3, '#c8f6ff', .32); };
  return {
    on: {
      spinon() { snd('spinup', K.G.hero.pos); K.buzz(14); },
      sucked({ f }) { snd('sucked', f.pos); K.fx.star(f.mid, .8, '#d8fbff', .16); K.fx.puff(f.pos, 3, '#e8f4f4', .3, 1.4, .4); },
      gulp({ n, of }) { const p = mouth(v()); snd('gulp', p); snd('spingulp', p, n / of); foam(p, 6); K.hob.kick(.9); K.fx.star(p, .8, '#e6fdff', .14); K.shake(.14); K.buzz(24); },
      spinhit({ p, r, f }) { snd('splash', p); snd(f ? 'metal' : 'splat', p); wet(p, f ? 26 : 16, r * .55); foam(p, f ? 16 : 9, 1.4); K.fx.puff(p, 5, '#eef8f8', .5, 2.6, .5); if (f) { K.fx.sparks(p, 10, '#ffe0a0', 6); K.R.shock(p, r, .5); } K.shake(f ? .3 : .16); },
    },
    shot(p, d, k) { const m = mouth(v()); snd('fling', m); snd('spinout', m); K.hob.kick(k ? 1.5 : 1.0); foam(m, k ? 7 : 4, 1.2); wet(m, 8, .5); K.cam.jolt?.(-d.x, .1, -d.z, .5); K.shake(.18); },
    step(dt) {
      const G = K.G, C = K.R.cam.position, q = G.spin, pr = K.hob.gun, held = pr && pr.M.name === 'w_spin';
      // the drum in its mouth: a sleepy turn when nothing is going on
      sp += ((q ? 13 + 16 * min(1, q.t) + 6 * q.k : .8) - sp) * min(1, dt * (q ? 5 : 1.4)); turn += sp * dt; if (drum && drum.M !== K.models.spindrum) { drum.dispose(); drum = null; } if (wash && wash.M !== K.models.spinwash) { wash.dispose(); wash = null; } if (held && !drum && K.models.spindrum) drum = new K.Prop(K.R, 'spindrum'); if (drum) { drum.on = !!held && pr.on; if (drum.on) { const m = pr.mesh, D = drum.mesh; D.position.set(...MOUTH).multiply(m.scale).applyQuaternion(m.quaternion).add(m.position); D.quaternion.copy(m.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(S1.set(0, 0, 1), turn)); D.scale.copy(m.scale); } }
      if (q && K.mode === 'play') {
        const m = mouth(v()), d = v(); K.G.hero && d.set(0, 0, 1); if (pr) d.applyQuaternion(pr.mesh.quaternion); const s = v().set(d.z, 0, -d.x).normalize(), u = v().crossVectors(d, s).negate(), on = min(1, q.t * 3), reach = 5.5;
        if ((hiss -= dt) < 0) { hiss = .11; snd('spinhum', G.hero.pos, min(1, q.t / 1.2)); } K.hob.brace = .5; K.shake(.02 + .03 * q.k);
        // three bands of water wind their way into the drum
        for (let j = 0; j < 3; j++) { const P = []; for (let i = 0; i <= 14; i++) { const x = i / 14, w = j * 2.094 - G.time * 11 + x * 5.2, r = .10 + 1.25 * x * sqrt(x); P.push(m.clone().addScaledVector(d, x * reach * on).addScaledVector(s, cos(w) * r).addScaledVector(u, sin(w) * r)); } K.fx.ink.strip(P, x => .05 + .10 * (1 - x), [.72, .94, 1], x => .42 * on * (1 - x) ** .3 * x, C); K.fx.rib.strip(P, x => .02 + .03 * x, [.7, 1.2, 1.4], x => .5 * on * x * x, C); }
        for (let i = 0; i < 4; i++) if (random() < dt * 34) { const w = rnd(0, 6.28), r = rnd(.6, 1.8), l = rnd(2.5, reach + 1), t = rnd(.2, .34), x = m.clone().addScaledVector(d, l).addScaledVector(s, cos(w) * r).addScaledVector(u, sin(w) * r), e = m.clone().sub(x).divideScalar(t); K.fx.p({ x: x.x, y: x.y, z: x.z, vx: e.x, vy: e.y, vz: e.z, life: t, s0: .03, s1: .012, c: WET, k: 3, kind: 1, long: 5, pow: .2 }); }
        // who is on the way in leaves a wet track
        for (const f of q.by) { const P = [m, m.clone().lerp(f.mid, .5).addScaledVector(u, .25 * sin(G.time * 20)), f.mid.clone()]; K.fx.ink.strip(P, .09, [.8, .97, 1], .45, C); if (random() < dt * 26) foam(f.mid, 1, .5); }
        if (q.L.length && random() < dt * 16) foam(m, 1, .7); K.fx.lamp(m, '#9ff0ff', 3, .7 * on, .05);
      }
      // what flies: bundles of washing, and robots with a track of water
      const L = G.flying; if (L?.length && !wash && K.models.spinwash) wash = new K.Many(K.R, 'spinwash', 8); if (wash) wash.begin(); for (const o of L || []) { const T = o.T ??= []; T.push(o.p.clone()); if (T.length > 12) T.shift(); if (T.length > 2) { K.fx.ink.strip(T, x => .26 * x, [.78, .95, 1], x => .45 * x * x, C); K.fx.rib.strip(T, x => .08 * x, [.8, 1.3, 1.5], x => .5 * x * x, C); } if (random() < dt * 30) foam(o.p, 1, .5); if (!o.f && wash) { const w = o.t * 13; M.makeRotationY(w).multiply(W.makeRotationX(w * .7)).scale(S1.setScalar(min(2.1, .7 + o.t * 14))).setPosition(o.p); wash.add(M); } } if (wash) wash.end();
      let n = 0; for (const b of bubbles) { if ((b.t += dt) > b.life) continue; bubbles[n++] = b; const e = Math.exp(-2.2 * dt); b.vx *= e; b.vz *= e; b.vy = max(-.5, b.vy * e - 2.4 * dt); b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const x = b.t / b.life; K.fx.p({ x: b.x, y: b.y, z: b.z, now: 1, life: 1, pow: .01, s0: b.s * min(1, x * 8) * (x > .92 ? 1.5 : 1), s1: 1, c: [.86, .97, 1], k: .9, kind: 4 }); K.fx.p({ x: b.x - b.s * .3, y: b.y + b.s * .35, z: b.z, now: 1, life: 1, pow: .01, s0: b.s * .22, s1: 1, c: [1, 1, 1], k: 3, kind: 0 }); } bubbles.length = n;
    },
  };
}
