// Plays the last fight of the last level with keys alone: import { play } from './engine-kit.mjs'; play(K) with K from home-kit.mjs. Used by dawn-engine.mjs and walk-dawn.mjs
// alone: for so many seconds he calls nobody
// steps: the same for whoever moves the game on themselves (engine-look.mjs): every value it hands out is what he presses for one sixtieth of a second
export function play(K, T, o) { const g = steps(K, T, o); for (; ;) { const q = g.next(); if (q.done) return q.value; K.tick(q.value); } }
export function* steps(K, T, o = {}) {
  const { G, H } = K, V = K.THREE.Vector3, dt = 1 / 60, a = new V(), log = o.log || (() => { }), S = { t: 0, called: [], isles: [], hot: {} }; let jt = 0; const E = () => T.get(G), to = (x, z, I = {}) => { const d = K.dist(x, z), k = Math.min(1, d / .5); return { x: (x - H.pos.x) / (d || 1) * k, z: (z - H.pos.z) / (d || 1) * k, held: true, ...I }; };
  const step = function* (I) { yield I; S.t += dt; o.each?.(E()); }; if (!E()) { T.wake(G); T.begin(G); } const f = E().f; let was = '';
  while (!G.zones.bay.fin && S.t < (o.max || 260)) {
    const e = E(); if (!e) { K.bad('the fight is gone'); break; } if (f.st + f.how !== was) { was = f.st + f.how; if (f.st === 'hot') S.hot[f.how] = (S.hot[f.how] || 0) + 1; } if (o.until?.(e, S)) return S;
    if (e.ph < 2) {
      // he goes to whoever can help and calls; in between he shoots and walks round it
      const n = o.lonely || S.t < (o.alone || 0) ? null : e.crew.filter(n => n.ready && !n.done && G.done.has('bay:call')).sort((p, q) => p.p.distanceTo(H.pos) - q.p.distanceTo(H.pos))[0]; if (n && (f.st !== 'hot' || f.full)) { if (G.near?.say === 'Call') { yield* step({ act: true }); if (n.st !== 'do') continue; if (!S.called.includes(n.id)) S.called.push(n.id); log(S.t.toFixed(0) + 's called ' + n.id + ' hp ' + (f.hp / f.max).toFixed(2)); } else yield* step(to(n.p.x, n.p.z, { jump: G.rings.length > 0 && Math.random() < .1 })); continue; }
      const w = Math.atan2(H.pos.x - f.pos.x, H.pos.z - f.pos.z) + .5, r = 8; yield* step(to(f.pos.x + Math.sin(w) * r, f.pos.z + Math.cos(w) * r, { jump: G.rings.length > 0 && Math.random() < .1 }));
    } else {
      const A = e.air, n = A.best, q = A.L[n + 1]; jt -= dt; if (S.isles.length <= n) { S.isles.push(+A.t.toFixed(0)); log(S.t.toFixed(0) + 's on ' + n); } if (A.rel) { S.rel ??= S.t; yield* step({}); continue; }
      if (H.turn) { yield* step({ x: 1, grip: A.o.k < 1 }); continue; }
      const g = q ? q.p : A.top, floor = H.st === 'ground', d = K.dist(g.x, g.z);
      if (n === 3 && !floor && !(S.ring === 2 && !H.hook && d < 1.5)) {        // along the rings
        const L = A.H.filter(h => h !== H.hook?.h), R = A.H, i = H.hook ? R.indexOf(H.hook.h) : -1, next = H.hook ? (R[i + 1]?.p || g) : (S.ring >= 0 && R[S.ring + 1]?.p || (S.ring === 2 ? g : R[0].p)); if (H.hook) S.ring = i; const I = to(next.x, next.z); if (H.hook) { S.sw = (S.sw || 0) + dt; const vx = H.vel.x * I.x + H.vel.z * I.z; if (S.sw > .35 && vx > 5.5 && H.vel.y > -1) { yield* step({ ...I, jump: true, grip: false }); S.sw = 0; S.off = .12; } else yield* step({ ...I, grip: true }); continue; } S.off = (S.off || 0) - dt; yield* step({ ...I, grip: S.ring !== 2 && S.off <= 0 && G.near?.k === 'hook', jump: S.ring === 2 && H.jumps < 2 && H.vel.y < 0 }); if (H.pos.y < A.L[3].p.y - 4) S.ring = -1; continue; }
      if (floor) S.ring = -1; if (n >= A.L.length - 1 && floor && H.pos.y > A.top.y - .5) { const d = K.dist(A.o.p.x, A.o.p.z); if (G.near?.k === 'valve') yield* step({ act: true, grip: true, x: 0, z: 0 }); else yield* step(to(A.o.p.x, A.o.p.z)); continue; }
      const I = to(g.x, g.z); if (d < 1 && !floor && H.pos.y > g.y) I.held = false; if (floor && jt < 0) { I.jump = true; jt = .4; } yield* step(I);
    }
  }
  if (!G.zones.bay.fin) K.bad('the last fight is not won', E()?.ph, f.st, f.how, (f.hp / f.max).toFixed(2), E()?.air?.best); return S;
}
