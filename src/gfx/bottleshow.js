// Ship in a Bottle seen and heard: the bottle turns over in the air and breaks, a wave runs out of it with a little ship on top, balls and smoke from its side, and in the end the water sinks away and the ship with it. The rules are src/sim/bottle.js. K: the page's tools (newguns.js)
import * as THREE from 'three';
const { sin, cos, PI, min, max, random } = Math, M = new THREE.Matrix4(), W = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V3 = THREE.Vector3, S1 = new V3(), P1 = new V3(), SEA = [.36, .86, .88], FOAM = [.92, 1, .98];
export function bottleShow(K) {
  const { snd, v, rnd } = K; let ships = null, glass = null, hiss = 0; const balls = [], gone = [];
  const mouth = o => K.hob.gun ? K.hob.muzzle(o) : o.copy(K.G.hero.pos).setY(K.G.hero.pos.y + .9);
  return {
    on: {
      bottleburst({ p, r }) { snd('glass', p, .8); snd('splash', p); K.fx.splash(p, '#a8ecec', r * .6, 26); K.fx.scrap(p, 9, ['#8fd0bd', '#c9f2e6', '#ffffff'], false, 5, .4); K.fx.ringUp(P1.copy(p).setY(p.y + .1), r * 1.2, '#c8f6ff', .32); K.fx.star(p, 1, '#e6fdff', .14); K.shake(.2); },
      shipout({ p }) { snd('shipbell', p); K.fx.ringUp(P1.copy(p).setY(p.y + .15), 2.2, '#d8fff8', .4); },
      shipram({ p, s }) { snd('clonk', p, .8); snd('splat', p); K.fx.star(p, 1.2, '#fff2c8', .16); K.fx.sparks(p, 12, '#ffe0a0', 6); K.fx.splash(p, '#a8ecec', .8, 14); s.hop = .3; K.shake(.14); },
      broadside({ p, to }) { snd('popgun', p); const d = v().subVectors(to, p); balls.push({ a: p.clone(), b: to.clone(), t: 0, T: max(.05, d.length() / 48) }); d.normalize(); K.fx.puff(P1.copy(p).addScaledVector(d, .15), 2, '#f2ece0', .14, 1.6, .45); K.fx.star(p, .4, '#ffd890', .09); K.fx.lamp(p.clone(), '#ffc870', 3, .7, .08); },
      shipgone({ p, s }) { snd('gulp', p); gone.push({ p: p.clone(), yaw: s.yaw, t: 0 }); K.fx.splash(p, '#a8ecec', .7, 14); },
    },
    shot(p, d) { snd('fling', p); snd('cork', p); K.hob.toss?.(); K.cam.jolt?.(-d.x, .1, -d.z, .4); },
    step(dt) {
      const G = K.G, C = K.R.cam.position, F = G.fleet || [], B = G.bottles || []; if (ships && ships.M !== K.models.shipling) { ships.dispose(); ships = null; } if (glass && glass.M !== K.models.bottle) { glass.dispose(); glass = null; } if ((F.length || gone.length) && !ships && K.models.shipling) ships = new K.Many(K.R, 'shipling', 8); if (B.length && !glass && K.models.bottle) glass = new K.Many(K.R, 'bottle', 8);
      if (glass) { glass.begin(); for (const q of B) { M.makeRotationY(Math.atan2(q.v.x, q.v.z)).multiply(W.makeRotationX(q.t * 13)).scale(S1.setScalar(min(1.7, .9 + q.t * 6))).setPosition(q.p); glass.add(M); if (random() < dt * 40) K.fx.p({ x: q.p.x, y: q.p.y, z: q.p.z, vx: rnd(-.5, .5), vy: rnd(-.4, .4), vz: rnd(-.5, .5), life: .4, s0: .06, s1: .01, c: FOAM, k: 1.5, kind: 0 }); } glass.end(); }
      if (ships) {
        ships.begin(); const put = (p, yaw, up, lean, pitch, k) => { E.set(pitch, yaw, lean, 'YXZ'); ships.add(M.compose(P1.set(p.x, p.y + up, p.z), Q.setFromEuler(E), S1.setScalar(k))); };
        for (const s of F) {
          const k = min(1, s.t * 3.5), t = G.time * 5 + s.id; s.hop = max(0, (s.hop || 0) - dt); put(s.p, s.yaw, .14 * k + .06 * sin(t) + sin(min(1, s.hop / .3) * PI) * .35, s.lean, .10 * cos(t) - s.hop * 1.1, .25 + .95 * k);
          // its own bit of sea: a bow wave on both sides, a wake, foam
          const dx = sin(s.yaw), dz = cos(s.yaw), rx = dz, rz = -dx; for (const sd of [-1, 1]) { const P = []; for (let i = 0; i <= 8; i++) { const x = i / 8, b = .72 - x * 2.1, w = (.06 + .62 * Math.sqrt(x)) * sd; P.push(v(s.p.x + dx * b + rx * w, s.p.y + .10 + .20 * sin(x * PI) * k, s.p.z + dz * b + rz * w)); } K.fx.ink.strip(P, x => .26 * (1 - x * .5), SEA, x => .60 * k * (1 - x * x), C); K.fx.ink.strip(P, x => .09 * (1 - x * .4), FOAM, x => .95 * k * (1 - x), C); }
          const T = s.T ??= []; T.push(v(s.p.x - dx * .5, s.p.y + .06, s.p.z - dz * .5)); if (T.length > 26) T.shift(); if (T.length > 3) K.fx.ink.strip(T, x => .5 * x + .1, SEA, x => .42 * x, C); if (random() < dt * 26) K.fx.p({ x: s.p.x + dx * .6 + rnd(-.2, .2), y: s.p.y + .2, z: s.p.z + dz * .6 + rnd(-.2, .2), vx: rnd(-1.2, 1.2), vy: rnd(1, 2.2), vz: rnd(-1.2, 1.2), g: 9, life: rnd(.25, .5), s0: .07, s1: .03, c: FOAM, k: 1.2, kind: 0 });
        }
        for (let i = gone.length - 1; i >= 0; i--) { const q = gone[i]; q.t += dt; if (q.t > .9) { gone.splice(i, 1); continue; } put(q.p, q.yaw, .1 - q.t * 1.3, .3 * q.t, -.9 * q.t, 1.2); if (random() < dt * 30) K.fx.p({ x: q.p.x + rnd(-.3, .3), y: q.p.y + .1, z: q.p.z + rnd(-.3, .3), vx: 0, vy: rnd(.4, 1), vz: 0, life: .5, s0: .08, s1: .02, c: FOAM, k: 1, kind: 4 }); } ships.end();
      }
      if (F.length && (hiss -= dt) < 0) { hiss = .5; snd('wash', F[0].p, .35); }
      for (let i = balls.length - 1; i >= 0; i--) { const q = balls[i]; q.t += dt; const x = min(1, q.t / q.T), p = v().lerpVectors(q.a, q.b, x); K.fx.p({ x: p.x, y: p.y, z: p.z, now: 1, life: 1, pow: .01, s0: .09, s1: 1, c: [1, .72, .34], k: 3, kind: 0 }); K.fx.rib.strip([v().lerpVectors(q.a, q.b, max(0, x - .35)), p], y => .05 * y, [1.6, 1, .5], y => .8 * y, C); if (x >= 1) { balls.splice(i, 1); K.fx.sparks(q.b, 4, '#ffd890', 4); K.fx.star(q.b, .35, '#fff0c0', .08); } }
    },
  };
}
