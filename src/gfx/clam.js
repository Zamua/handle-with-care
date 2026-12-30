// What is seen of the Thunderclam: the shell that opens in his hand, the pearl that beats in it, the ring that runs out over ground and water, and the robots it has pressed flat. Rules: sim/clam.js. K: the page's tools
import * as THREE from 'three'; import { seaY } from './sea.js'; import { rest } from '../sim/clam.js';
const { sin, cos, atan2, PI, min, max, abs, hypot, random, exp } = Math, V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, X = new V3(1, 0, 0);
// where the hinge, the pearl and the lips are in the model (bake/guns.py, w_clam)
const HC = new V3(0, .134, -.052), PEARL = new V3(0, .143, .098), MID = 9.5 * PI / 180, RIBS = 18;
const part = (x, y, z) => { if (hypot(x, y - PEARL.y, z - PEARL.z) < .0465) return 2; const dy = y - HC.y, dz = z - HC.z; if (dz < 0 || hypot(dy, dz) < .0185 && abs(x) < .1) return 0; const Y = dy * cos(MID) - dz * sin(MID), Z = dy * sin(MID) + dz * cos(MID), r = hypot(x, Z + .022) / .30; return Y > .015 * (1 - 2 * Math.sqrt(sin(RIBS * atan2(x, Z + .022) / 2) ** 2 + .006)) * min(r, 1.1) ** 2 ? 1 : 0; };
// the model in three pieces, lower half with the handle, upper half, pearl: the same corners, other triangles
export function halves(M) {
  if (M.halves) return M.halves; const G = M.L[0], p = G.attributes.position, I = G.index.array, n = p.count, w = new Uint8Array(n), L = [[], [], []]; for (let i = 0; i < n; i++) w[i] = part(p.getX(i), p.getY(i), p.getZ(i));
  for (let i = 0; i < I.length; i += 3) { const a = w[I[i]], b = w[I[i + 1]], c = w[I[i + 2]]; L[a === b || a === c ? a : b].push(I[i], I[i + 1], I[i + 2]); }
  return M.halves = L.map(q => { const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(q), 1)); g.boundingSphere = G.boundingSphere; g.boundingBox = G.boundingBox; return g; });
}
const RED = [1, .17, .10], N = 32;
export function clamShow(K) {
  const { v, rnd, sm, snd } = K, rings = [], flats = [], q0 = new Q4(), q1 = new Q4(), T = new V3(), A = new M4(), E = new THREE.Euler();
  let lid = null, gold = null, pearl = null, open = 0, vel = 0, hold = 0, beat = 9, kick = 0, gape = 0;
  const wet = () => K.G.sea || !!K.place.sea, thing = () => K.hob.gun?.M.name === 'w_clam' ? K.hob.gun : null, ground = p => K.place.id === 'snow' ? '#f4f8ff' : '#cfc4b0';
  // the ground on its way: from where it was a step before, up a step or down a bank; where there is none, the sea, or nothing
  const under = (x, y, z) => { const f = K.G.ph.floor(x, y + 1.3, z, 9), s = wet() ? seaY(x, z) : -1e3; return f && f.p.y > s - .05 ? [f.p.y, 0] : s > -99 && s > y - 12 ? [s, 1] : [y, 2]; };
  const pulse = (p, k = 1) => { K.fx.lamp(p, '#ff4a30', 4 * k, .8 * k, .3); beat = 0; };
  K.pulse = p => { gape = 1.9; /* the reveal: the mouth stays open, so that the pearl is seen */ const q = p.clone().setY(p.y + .9); pulse(q, 1); K.fx.ringUp(q, 2.6, '#ff6a52', .5); };
  return {
    on: {
      clamopen({ n }) { snd('clamsnap', K.G.hero.pos); hold = .15 + .46 * (n - 1) + .30; vel = 26; K.hob.alert = 4; const p = thing() ? K.hob.muzzle(v()) : K.G.hero.pos.clone().setY(K.G.hero.pos.y + 1); K.fx.star(p, .7, '#ffb8a0', .16); K.buzz(14); },
      clamready() { snd('clamready', K.G.hero.pos); if (!thing()) return; beat = 0; kick = .5; const p = K.hob.muzzle(v()); K.fx.star(p, .6, '#ffd0bc', .2); K.fx.lamp(p, '#ff4a30', 5, 2, .3); },
      bigbeat({ b }) {
        const p = b.p, c = p.clone().setY(p.y + .9), q = thing() ? K.hob.muzzle(v()) : c, big = b.i ? .7 : 1, w0 = under(p.x, p.y, p.z)[1] === 1; beat = 0; kick = 1; snd('bigbeat', p, big); snd('bigbeat2', p, big); K.hob.kick(2.6 * big); K.hob.sq?.kick(-2.6 * big); K.shake(1.1 * big); K.cam.jolt(0, -1, 0, 1.6 * big); K.cam.rush = 1; K.buzz(b.n > 1 ? 45 : 80); K.freeze?.(.055 * big);
        const h = Array(N).fill(0).map(() => [p.y, w0 ? 1 : 0]); rings.push({ b, big, r: 0, at: 0, h0: h, h1: h.map(o => [...o]), t: 0, over: 0, seed: rnd(0, 9) });
        K.R.shock(c, 9 * big, .9); K.fx.p({ x: q.x, y: q.y, z: q.z, life: .16, s0: .5, s1: 1.5, c: RED, k: 3, kind: 9 }); K.fx.p({ x: q.x, y: q.y, z: q.z, life: .11, s0: .5, s1: 1.1, c: [1, .45, .3], k: 6, kind: 10 }); K.fx.lamp(q.clone(), '#ff4a30', 14, 5 * big, .35); K.fx.skirt(p, 2.6, w0 ? '#eaf6ff' : ground(), .55, 20); if (!w0) K.fx.scrap(p, 8, ['#b8ab98', '#8d8378', '#d6cbb6'], false, 7, .7);
      },
      // the little moon: it turns round out there and comes home (sim/parts.js)
      tide({ b }) { const p = b.p, L = Array(N).fill(0).map((_, i) => { const a = i / N * 2 * PI; return under(p.x + sin(a) * b.r, p.y, p.z + cos(a) * b.r); }); rings.push({ b, big: .8, back: true, r: b.r, at: b.r, h0: L, h1: L.map(o => [...o]), t: 0, over: 0, seed: rnd(0, 9) }); snd('pulse', p, 1); snd('whoosh', p, .8); K.fx.lamp(p.clone().setY(p.y + 1.4), '#cfe0ff', 8, 1.6, .7); },
      // it has reached somebody
      ringhit({ f, p, big }) { if (f.k.heavy) { K.fx.impact(p, T.copy(p).sub(K.G.hero.pos).setY(1).normalize().negate(), '#ff8a5a', { s: 2 + (big ? 2 : 0) }); K.fx.star(p, big ? 4 : 2, '#ffd0bc', .2); snd('slam', p); if (big) { K.R.shock(p, 7, .8); K.fx.sparks(p, 30, '#ffb090', 11); } } },
    },
    // a small robot, thin as a plate: down it goes, up it flies like a tin lid, rings on the floor until it lies still, and is gone. g: its body, that nobody else draws from now on
    press(g, f) { if (flats.length > 30) flats.shift().g.dispose(); g.B.flush(); const p = f.pos.clone(); flats.push({ g, m: g.B.root.clone(), t: 0, a: rnd(0, 6.28), y: 0, vy: rnd(3.4, 5.4), s: f.k.fly ? 1.25 : 1.5, down: false, thin: .05 + (f.k.h > 1.3 ? 0 : .03), p, fly: f.k.fly ? max(0, f.pos.y - (K.G.ph.floor(p.x, p.y, p.z, 12)?.p.y ?? p.y)) : 0 }); snd('pressed', p); K.fx.puff(p, 3, ground(), .4, 2.4, .4); },
    step(dt) {
      const G = K.G, H = G.hero, C = K.R.cam.position, fx = K.fx, pr = thing(), w = G.arms.clam;
      // ---- in his hand. The shell breathes with the pearl; a shot tears it open
      if (lid) for (const q of [lid, gold, pearl]) q.on = false;
      hold = max(0, hold - dt); gape = pr ? max(0, gape - dt) : 0; kick = max(0, kick - dt * 3.2); beat += dt; const empty = w?.wait > 0, every = empty ? 2.3 : 1.15; if (beat > every && !hold) { beat = 0; } const lub = exp(-(((beat - .06) / .055) ** 2)) + .6 * exp(-(((beat - .27) / .07) ** 2)), pump = (empty ? .35 : 1) * lub;
      const to = hold > 0 ? 1.08 : gape > 0 ? .62 + .05 * pump : .05 * pump; vel += ((to - open) * (hold > 0 ? 900 : 170) - vel * (hold > 0 ? 34 : 24)) * min(dt, .02); open += vel * min(dt, .02); if (open < -.10) { open = -.10; vel = -vel * .3; if (kick > 0) kick = 0; } if (hold <= 0 && gape <= 0 && this.was > 0) this.shut = true; if (this.shut && open < .10) { this.shut = false; if (pr) snd('clack', H.pos); } this.was = hold || gape;
      if (pr) {
        if (!lid) { const P = halves(pr.M), m5 = K.models.w5_clam, make = (name, g) => { const q = new K.Prop(K.R, name); q.mesh.geometry = g; return q; }; lid = make('w_clam', P[1]); pearl = make('w_clam', P[2]); gold = make('w5_clam', halves(m5)[1]); }
        const top = K.hob.top(K.hob.lvl > 4); pr.mesh.geometry = halves(pr.M)[0]; if (top) top.mesh.geometry = halves(top.M)[0]; q0.setFromAxisAngle(X, -max(-.12, open));
        const s = pr.mesh.scale, o = pr.mesh, hang = (q, at, turn, k = 1) => { q.on = true; q.mesh.scale.copy(s).multiplyScalar(k); q.mesh.quaternion.copy(o.quaternion); if (turn) q.mesh.quaternion.multiply(turn); q.mesh.position.copy(T.copy(at).multiply(s).applyQuaternion(o.quaternion)).add(o.position).sub(T.copy(at).multiply(q.mesh.scale).applyQuaternion(q.mesh.quaternion)); };
        hang(lid, HC, q0); if (top) hang(gold, HC, q0); const z = 1 + .10 * pump + .35 * kick; hang(pearl, PEARL, null, z); for (const q of [lid, gold]) { q.u.uGilt.value = pr.u.uGilt.value; q.u.uFade.value = pr.u.uFade.value; } const glow = (empty ? .12 + .3 * (1 - w.wait / rest(w)) : .55) + 1.5 * pump + 5 * kick; pearl.u.uGlowCol.value.setScalar(glow); lid.u.uGlowCol.value.setScalar(1 + pump); pr.u.uGlowCol.value.setScalar(1 + pump);
        const p = K.hob.muzzle(v()), e = p.clone().add(T.copy(C).sub(p).setLength(.10)); fx.p({ x: e.x, y: e.y, z: e.z, now: 1, life: 1, pow: .01, s0: .34 + .22 * pump + .9 * kick, s1: 1, c: RED, k: .30 + .75 * pump + 1.6 * kick, kind: 9 }); fx.lamp(p, '#ff4a30', 2.6 + 3 * kick, (empty ? .15 : .35) + .9 * pump + 3 * kick, .05);
      }
      // ---- the ring
      let n = 0; for (const o of rings) {
        const b = o.b; o.t += dt; if (o.over || !o.back && b.r >= b.R || !G.beats.includes(b)) o.over += dt; o.r = o.over && o.back ? o.r : o.over ? o.r + 14 * exp(-o.over * 5) * dt : b.r; if (o.over > .45) continue; rings[n++] = o;
        const c = b.p, r = o.r, k = min(1, r / b.R), out = o.over ? 1 - o.over / .45 : 1, amp = o.big * out * (1 - .35 * k) * min(1, r / 1.2); if (abs(r - o.at) > 1.1) { o.at = r; o.h0 = o.h1; const R1 = max(.3, r + (o.back ? -1.1 : 1.1)); o.h1 = o.h0.map((h, i) => { const a = i / N * 2 * PI, q = under(c.x + sin(a) * R1, h[0], c.z + cos(a) * R1); if (q[1] === 0 && q[0] < h[0] - 2.5) q[0] = h[0] - 2.5; return q; }); }
        const f = min(1, abs(r - o.at) / 1.1), J = N * 2, hAt = j => { const i = j >> 1, e = i % N, d = (i + 1) % N, y = h => j & 1 ? (h[e][0] + h[d][0]) / 2 : h[e][0]; return y(o.h0) * (1 - f) + y(o.h1) * f; }, step = Array.from({ length: J }, (_, j) => { const at = i => o.h1[(i + N) % N][0] * f + o.h0[(i + N) % N][0] * (1 - f), i = j >> 1; return abs(at(i) - at(i + 1)) > .9 || !(j & 1) && abs(at(i) - at(i - 1)) > .9 || abs(o.h1[i % N][0] - o.h0[i % N][0]) > 1.6; }), no = j => o.h1[(j >> 1) % N][1] === 2 || step[j % J] ? 0 : 1, sea = j => o.h1[(j >> 1) % N][1] === 1, Y = Array.from({ length: J + 1 }, (_, j) => hAt(j % J)); /* its upper edge runs smoothly over what lies about on the ground */ let top = Y; for (let i = 0; i < 5; i++) top = top.map((y, j) => { const l = (j + J - 1) % J, n = (j + 1) % J; return no(j) ? ((no(l) ? top[l] : y) + 2 * y + (no(n) ? top[n] : y)) / 4 : y; });
        const row = (dr, up, on = Y) => on.map((y, j) => { const a = j / J * 2 * PI, q = max(.05, r + dr); return v(c.x + sin(a) * q, y + up, c.z + cos(a) * q); }), a = (x, from = 0) => q => { const j = Math.round(q * J) % J; return x * amp * no(j) * (from ? .75 + .25 * sin(q * 2 * PI * 9 + o.seed + o.t * 30) : 1); }, high = .55 + .95 * (1 - k);
        // a low wall of pressed air with a bright foot; what comes behind it are its echoes
        fx.ink.strip(row(-.25, high * .5, top), high * .62, [1.0, .46, .34], a(.42, 1), C); fx.ink.strip(row(0, .10), .34, [1.5, .55, .38], a(.85), C); fx.rib.strip(row(.03, .12), .12, [5, 1.5, .85], a(.95), C); fx.rib.strip(row(-.1, high * .55, top), high * .7, [1.0, .20, .11], a(.34, 1), C); fx.ink.strip(row(.02, high, top), .055, [1.7, 1.25, 1.1], a(.7), C);
        if (r > 2.4) { fx.ink.strip(row(-1.7, .08), .16, [1.2, .50, .36], a(.42), C); fx.rib.strip(row(-1.7, .09), .06, [2.2, .6, .35], a(.5), C); } if (r > 4.4) fx.ink.strip(row(-3.4, .07), .09, [1.0, .52, .40], a(.26), C);
        // dust off the ground, foam and drops off the sea
        if (!o.over && dt) { const m = min(9, dt * (190 + 9 * r)) * fx.more; for (let i = 0; i < m; i++) { if (i > m - 1 && random() > m % 1) break; const j = random() * J | 0, w = (j + random()) / J * 2 * PI, s = sin(w), z = cos(w), S = sea(j), y = Y[j], x1 = c.x + s * (r - .3), z1 = c.z + z * (r - .3), u = rnd(7, 13); if (!no(j)) continue;
          if (T.set(x1, y, z1).distanceToSquared(C) > 5) fx.cloud.add({ x: x1, y: y + .22, z: z1, vx: s * u, vy: S ? 2.2 : 1.1, vz: z * u, drag: 3.2, life: rnd(.45, .85), size: rnd(.5, .85) * (S ? 1.15 : 1), grow: .9, rot: rnd(0, 6.28), c: S ? [.88, .95, 1] : K.rgb(fx.dusty(ground())).map(q => min(.72, q * .85)), a: S ? .62 : .5, from: .06, ease: 1.3 });
          if (S) for (let i = 0; i < 2; i++) fx.p({ x: x1 + rnd(-.3, .3), y: y + .1, z: z1 + rnd(-.3, .3), vx: s * u * .5, vy: rnd(3.5, 8), vz: z * u * .5, g: 17, life: rnd(.4, .8), s0: rnd(.03, .06), s1: .02, c: [.86, .96, 1], kind: 5, long: rnd(1.8, 4), pow: .2 }, false); else if (random() < .35) fx.p({ x: x1, y: y + .1, z: z1, vx: s * u * .7, vy: rnd(2, 5), vz: z * u * .7, g: 12, life: rnd(.25, .5), s0: .035, s1: .01, c: [1, .5, .3], k: 8, kind: 1, long: 6 }); } }
        // on the water a white crest runs with it, and a second one behind
        if (o.h1.some(h => h[1] === 1)) { const s = x => q => { const j = Math.round(q * J) % J; return sea(j) && no(j) ? x * amp * (.7 + .3 * sin(q * 2 * PI * 13 + o.seed)) : 0; }; fx.ink.strip(row(-.35, .30), .42, [1.05, 1.15, 1.2], s(.85), C); fx.ink.strip(row(-2.2, .14), .22, [.9, 1.05, 1.12], s(.5), C); }
        if (!o.over) for (const w of [0, 1]) { const g = atan2(C.x - c.x, C.z - c.z) + PI + (w ? .7 : -.7), i = Math.round((g / (2 * PI) + 2) * J) % J; fx.lamp(v(c.x + sin(g) * r, Y[i] + .7, c.z + cos(g) * r), '#ff6a4a', 6, 1.5 * amp, .05); }
      } rings.length = n;
      // ---- what it has pressed flat
      let m = 0; for (const o of flats) {
        o.t += dt; if (o.t > 1.5) { o.g.dispose(); continue; } flats[m++] = o; const t = o.t, k = sm(0, .07, t), S = o.g.B, low = -o.fly; let tip = 0; if (t > .07 && !o.down) { o.vy -= 17 * dt; o.y += o.vy * dt; tip = sin(t * 17) * .55 * min(1, (t - .07) * 9); if (o.y < low && o.vy < 0) { o.y = low; o.down = t; snd('plate', o.p); } }
        if (o.down) { const x = min(1, (t - o.down) / .55), a = .34 * (1 - x) ** 1.4, w = 22 + 40 * x * x; E.set(sin((t - o.down) * w) * a, 0, cos((t - o.down) * w) * a); o.y = low + a * .35; } else E.set(tip * cos(o.a), t * 3 * (t > .07 ? 1 : 0), tip * sin(o.a)); const gone = 1 - sm(1.28, 1.48, t), z = (1 + (o.s - 1) * k) * max(.01, gone);
        S.root.copy(o.m).multiply(A.makeTranslation(0, o.y + .05, 0)).multiply(A.makeRotationFromEuler(E)).multiply(A.makeScale(z, (1 - (1 - o.thin) * k) * max(.01, gone), z)); S.flush(); S.u.uFlash.value = max(0, .6 - t * 4); if (t > 1.28 && !o.puff) { o.puff = 1; fx.puff(o.p.clone().setY(o.p.y + low + .1), 2, '#dfe3e8', .3, 1, .4); fx.star(o.p.clone().setY(o.p.y + low + .2), .5, '#ffd0bc', .16); }
      } flats.length = m;
    },
    clear() { for (const o of flats) o.g.dispose(); flats.length = rings.length = 0; },
  };
}
