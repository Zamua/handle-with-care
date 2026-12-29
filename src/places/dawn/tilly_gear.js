// What is drawn on Big Tilly besides her own skin: the scales, barnacles and old masts he climbs on, and what hurts her: harpoons with ropes and barrels, the chain round her neck, the anchor in her head. Where all of it is and when it comes out: tilly_climb.js
import * as THREE from 'three'; import { skin } from './tilly_climb.js'; import { swell } from '../../sim/swell.js'; import { SP } from './tilly_rig.js'; import { WRECKS, REACH, burn } from './tilly_wrecks.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { sin, cos, min, max, abs, hypot, PI, random, floor } = Math, v = (x = 0, y = 0, z = 0) => new V3(x, y, z), clamp = (x, l = 0, h = 1) => min(h, max(l, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const a = v(), b = v(), c = v(), d = v(), x_ = v(), y_ = v(), q = new Q4(), q2 = new Q4(), M = new M4(), N = new M4(), ONE = v(1, 1, 1), Z1 = v(0, 0, 1), X1 = v(1, 0, 0), UP = v(0, 1, 0);
// how many of each at once
export const THINGS = { tisle0: 1, tisle1: 1, tisle2: 1, tscale1: 32, tpole: 1, tharpoon: 4, tbuoy: 2, tlink: 82, tshackle: 2, tanchor: 1, tpearl: 1, twreck0: 1, twreck1: 1, twreck2: 1, twreck3: 1, tnet: 2, tweed: WRECKS.filter(w => w.k === 'tweed').length };
// the ring round her neck: that many links, each a little askew, at this place along her
const LINKS = 74, RING = 43, ZS = Object.fromEntries(SP), NECK = ZS.neck0, ROPE = [.34, .27, .19];
// where the bones begin that wrecks hang on and that do not lie on her middle line (tilly_rig.js has them in its own way)
const ROOTS = { jaw: [0, -2, 90], armAL: [68, -2, 16], armAR: [-68, -2, 16], armBL: [122, -2, 16], armBR: [-122, -2, 16] };
// a frame with its z along `to`
const along = (m, p, to, up = UP) => { y_.copy(up); if (abs(y_.dot(to)) > .97) y_.copy(X1); x_.crossVectors(y_, to).normalize(); y_.crossVectors(to, x_); return m.makeBasis(x_, y_, to).setPosition(p); };
// the patch of noise all of it is cut from (Gear.seed): here the grass is fresh, at 0 it is dry and brown
const GREEN = 49;
export class Stuck {
  constructor(X) { this.X = X; this.t = 0; this.K = {}; for (const k in THINGS) try { this.K[k] = new X.Gear(X.R, k, THINGS[k], /* what may stand before him up there makes way */ { tanchor: 'VAST', tisle0: 'EARTH', tisle1: 'EARTH', tisle2: 'EARTH' }[k], true); } catch (e) { if (!/^t(wreck|net|weed)/.test(k)) throw e; } for (const k in this.K) this.K[k].seed = GREEN; this.C = Array.from({ length: LINKS }, (_, i) => { const t = (i + .5) / LINKS * 360 - 180; return { t, p: v(), v: v(), q: new Q4(), s: random() * 6, at: skin(RING, t).sub(a.set(0, 0, NECK)), off: 0, wet: 0 }; }); this.pts = Array.from({ length: 14 }, () => v()); }
  begin() { for (const k in this.K) this.K[k].begin(); } end() { for (const k in this.K) this.K[k].end(); } clear() { this.begin(); this.end(); } dispose() { for (const k in this.K) this.K[k].dispose(); }
  // what lies wholly deeper than anybody can see (low, tilly_make.js) is not drawn
  sunk(K, m) { if (!(this.low > -1e8)) return false; const l = K.L[0], s = l.at[0], c = l.ball.center, e = m.elements; return e[1] * (l.at[1] + s * c.x) + e[5] * (l.at[2] + s * c.y) + e[9] * (l.at[3] + s * c.z) + e[13] + l.r * s * 1.05 * max(hypot(e[0], e[1], e[2]), hypot(e[4], e[5], e[6]), hypot(e[8], e[9], e[10])) < this.low; }
  add(n, m, l = 1, own) { const K = this.K[n]; if (K && !this.sunk(K, m)) K.add(m, l, l, l, own); }
  // iron with lightning on its way: dull red first, then orange
  hot(n, m, g = 0) { if (!this.sunk(this.K[n], m)) this.K[n].add(m, 1 + 2.6 * g, 1 + .5 * g * g, 1 + .15 * g * g, g > .05 ? 1 + g : 1); }
  // the steps: one kind of wide plate, all of them. They come out of her skin in the round he climbs them and are a cool pale stone, and the one he has to go to now glows, so that he sees it through the rain
  steps(dt, T, C) {
    const to = C.on && !T.fly?.off && !T.move?.end ? C.next(C.on).l : null, up = T.st !== 'fight' ? 0 : C.on || (T.move?.m === 'soothe' ? 0 : T.round); /* those of the next round only once it begins */ for (const l of C.L) {
      l.pale = (l.pale || 0) + ((up === l.R ? 1 : 0) - (l.pale || 0)) * min(1, dt * 1.5); if (T.st !== 'fight') l.pale = 0; l.lit = (l.lit || 0) + ((to && (to === l || to.h && to.R === l.R && to.i + 1 === l.i) ? 1 : 0) - (l.lit || 0)) * min(1, dt * 12); if (l.pale < .01) continue; const p = l.pale, s = min(1, p * 1.3), g = l.lit * (.75 + .25 * sin(this.t * 5)), c4 = [1 + .45 * p + 2.4 * g, 1 + .5 * p + 1.1 * g, 1 + .6 * p - .9 * g, 1 + g];
      if (l.k === 'hook') { /* from her skin up and out to the ring */ a.set(0, -6.2, -3.4).applyMatrix4(l.M); b.copy(l.h.p).sub(a); const len = b.length(); along(M, a, b.divideScalar(len || 1)); if (!this.sunk(this.K.tpole, M)) this.K.tpole.add(M.multiply(N.makeScale(s, s, s * len / 6.9)), ...c4); }
      else { M.copy(l.M).multiply(N.makeTranslation(0, 0, -(l.d / 2 + .6))).multiply(N.makeScale(l.w / 8 * s, s, (l.d + .6) / 5 * s)); const K = this.K.tscale1; K.seed = GREEN + l.i % 5 * .5; /* each with its own stone, and fresh grass */ if (!this.sunk(K, M)) K.add(M, ...c4); }
      if (g > .05) { a.setFromMatrixPosition(l.M); const o = { x: a.x, y: a.y + (l.h ? 0 : .5), z: a.z, now: 1, life: 1, pow: .01, c: [1, .72, .28] }; this.X.fx.p({ ...o, s0: 7, s1: 7, k: .9 * g, kind: 9 }); }
    }
  }
  rope(P, e, from, to, taut, n = 14) { const sea = to.y < 30; const l = from.distanceTo(to), sag = (1 - taut) * min(9, l * .10); for (let i = 0; i < n; i++) { const u = i / (n - 1), p = P[i].lerpVectors(from, to, u); p.y -= sag * 4 * u * (1 - u); if (sea) p.y = max(p.y, swell(p.x, p.z) + .25); } const w = max(.13, from.distanceTo(e) * .0022); const seen = 1 - .98 * (this.X.tilly?.S?.film?.murk || 0); /* strips know nothing of the murk or of the dark */ const dull = 1 - .6 * (this.X.tilly?.storm?.k || 0) * (1 - .6 * min(1, this.X.tilly?.storm?.flash || 0)); this.X.fx.ink.strip(P, w * 1.5, [.10, .075, .05].map(x => x * dull), .95 * seen, e); this.X.fx.ink.strip(P, w * .8, ROPE.map(x => x * dull), .9 * seen, e); }
  // the harpoons, with their ropes; the shackles, the chain; the anchor
  pieces(dt, T, C) {
    this.wrecks(dt, T);
    const e = this.X.R.cam.position, G = T.G, r = T.rig; for (const p of C.P) {
      const loose = p.gone > 0, out = p.gone >= 9; if (p.kind === 'tow' && p.buoy && p.buoy.y > -40) { const y = p.buoy.y + .05 + .22 * sin(this.t * 1.7 + p.sea[0]), k = p.held ? 1 : .35; a.set(p.p.x - p.buoy.x, 0, p.p.z - p.buoy.z).normalize(); M.compose(b.copy(p.buoy).setY(y), q.setFromEuler(E.set(k * .3 * a.z + .1 * sin(this.t * 1.3), sin(this.t * .4) * .5, -k * .3 * a.x + .08 * sin(this.t * 1.9))), /* from afar it is bigger, or the waves swallow it */ x_.setScalar(1 + .9 * clamp((p.buoy.distanceTo(this.X.R.cam.position) - 25) / 60))); if (p.held || p.buoy.distanceTo(this.X.R.cam.position) > 9) /* never right before the lens */ this.add('tbuoy', M); if (!out) this.rope(this.pts, e, p.end, b.setY(y + .7), loose ? 0 : p.taut); }
      if (out) continue; if (p.kind === 'pull' && T.st !== 'fight' && T.st !== 'intro' && T.st !== 'end') continue; /* asleep she lies so high that one would stick out of the sea beside her crown */ if (p.kind === 'anchor') { M.copy(loose ? N.makeRotationFromQuaternion(q.setFromAxisAngle(a.crossVectors(UP, p.v).normalize(), p.w * .5)).setPosition(p.p) : r.isle[p.isle]); if (loose) M.multiply(N.makeRotationFromQuaternion(q.setFromRotationMatrix(r.isle[p.isle]))); else { const w = p.held ? .02 * sin(this.t * 23) : 0; const F = r.isle[p.isle].elements, o = p.off2 || UP; /* over it goes, away from him */ a.set(o.z, 0, -o.x); b.set(a.x * F[0] + a.z * F[2], a.x * F[4] + a.z * F[6], a.x * F[8] + a.z * F[10]).normalize(); M.multiply(N.makeRotationFromQuaternion(q.setFromAxisAngle(b.lengthSq() > .5 ? b : X1, .35 * p.k + w)).setPosition(p.at[0], p.at[1] + p.k * 3.4, p.at[2])); } this.hot('tanchor', M, p.glow); continue; }
      a.copy(p.dir); if (loose) a.applyAxisAngle(b.set(p.dir.z, .2, -p.dir.x).normalize(), p.w); else if (p.held) a.applyAxisAngle(UP, .012 * sin(this.t * 37)); c.copy(p.p); if (!loose) c.addScaledVector(p.dir, p.k * 3 * (p.kind === 'chain' ? .3 : 1)); along(M, c, a);
      if (p.kind === 'chain') { M.multiply(N.makeScale(1.1, 1.1, 1.1)); this.hot('tshackle', M, p.glow); } else this.hot('tharpoon', M, p.glow);
    }
    this.chain(dt, T, C);
  }
  // It lies tight round her neck. With one end free it hangs, with both it runs off her, one link after the other, and the sea gets it
  chain(dt, T, C) {
    const P = C.P.filter(p => p.kind === 'chain'), gone = P.filter(p => p.gone), all = gone.length === 2, B = T.rig.M.neck0; if (all) this.run = (this.run || 0) + dt; else this.run = 0; if (all && this.run <= dt * 1.01 && P.every(p => p.gone >= 9)) this.was = false; /* it came off long ago */ if (!T.climb || this.run > 9 || all && P.every(p => p.gone >= 9) && !this.was) return; this.was = !all || this.was && this.run <= 9; if (!all) for (const l of this.C) { l.off = 0; l.wet = 0; }
    for (let i = 0; i < LINKS; i++) {
      const l = this.C[i]; let hang = 0; for (const p of gone) { const t = Math.atan2(p.at[0], p.at[1]) * 180 / PI, u = abs((l.t - t + 540) % 360 - 180); hang = max(hang, sm(46, 0, u)); }
      if (all && !l.off && this.run > (1 - hang) * 2.2 + .1) { l.off = .001; a.set(l.at.x, l.at.y, 0).normalize().transformDirection(B); l.v.copy(a).multiplyScalar(5 + 3 * sin(l.s)); l.v.y += 3; }
      if (l.off) { l.off += dt; l.v.y -= 16 * dt; l.p.addScaledVector(l.v, dt); if (l.p.y < 0) { if (!l.wet) { l.wet = 1; if (i % 4 === 0) this.X.tilly?.throwUp(b.copy(l.p).setY(.2).clone(), .3, 2, 10); } continue; } q2.setFromAxisAngle(X1, dt * (2 + l.s * .4)); l.q.multiply(q2); M.compose(l.p, l.q, ONE); }
      else { const k = 1.045 + .012 * sin(l.s); c.set(l.at.x * k, l.at.y * k, l.at.z + .35 * sin(l.s * 3)).applyMatrix4(B); c.y -= hang * hang * 7; const n = this.C[(i + 1) % LINKS].at, o = this.C[(i + LINKS - 1) % LINKS].at; a.set(n.x - o.x, n.y - o.y, 0).normalize().transformDirection(B); if (hang) a.lerp(b.set(0, -1, 0), hang * .35).normalize(); b.set(l.at.x, l.at.y, 0).normalize().transformDirection(B); along(M, c, a, b).multiply(N.makeRotationZ(i % 2 ? .75 : -.82)); l.p.copy(c); l.q.setFromRotationMatrix(M); }
      this.add('tlink', M);
    }
  }
  // what got caught on her. It hangs from where it is caught and swings after her, slowly, because it is as big as a house; in the storm the wind has it too
  wrecks(dt, T) {
    const r = T.rig, k = T.storm || 0, X = this.X; this.W ??= WRECKS.map((w, i) => ({ ...w, i, off: v(...w.at).sub(w.isle !== undefined ? a.set(0, 0, 0) : a.set(...(ROOTS[w.bone] || [0, 0, ZS[w.bone]]))), o: v(...w.out).normalize(), p: v(NaN), b: v(), u: v(), M: new M4() }));
    for (const w of this.W) {
      /* where she sinks, only a black slice of the ship would stick out of the sea between arm and belly */ if (X.tilly?.S.film?.bare && (w.k === 'twreck0' || w.k === 'tnet' && w.bone === 's2')) continue;
      const B = w.isle !== undefined ? r.isle[w.isle] : r.M[w.bone]; if (!B) continue; a.copy(w.off).applyMatrix4(B); c.copy(w.o).transformDirection(B); if (a.y < -60) { w.p.setX(NaN); continue; }
      if (w.stuck) { along(w.M, a, c); w.M.setPosition(a); } else {
        if (!(w.p.distanceToSquared(a) < 900)) { w.b.copy(a); w.b.y -= w.l; w.u.set(0, 0, 0); } else if (dt > 0) {
          const n = max(1, Math.ceil(dt / .017)), h = min(dt, .1) / n; for (let j = 1; j <= n; j++) { b.lerpVectors(w.p, a, j / n); const wet = w.b.y < 0 ? 2.5 : .28; w.u.multiplyScalar(Math.exp(-wet * h)); w.u.y -= 9.8 * h; const g = k * (1.6 + 1.4 * sin(this.t * .9 + w.i)) * h; w.u.x += g; w.u.z += g * .5; d.copy(w.b); w.b.addScaledVector(w.u, h).sub(b).setLength(w.l); /* never up over where it hangs */ if (w.b.y > -w.l * .3) { w.b.y = -w.l * .3; w.b.setLength(w.l); } w.b.add(b); w.u.subVectors(w.b, d).divideScalar(h).clampLength(0, 40); }
        }
        w.p.copy(a); y_.subVectors(a, w.b).normalize(); x_.crossVectors(y_, c); if (x_.lengthSq() < .02) x_.crossVectors(y_, Z1.clone().transformDirection(B)); x_.normalize(); b.crossVectors(x_, y_); w.M.makeBasis(x_, y_, b).setPosition(a);
      }
      /* the lens would be inside a hull or a net: then it isn't drawn */ const h = REACH[w.k]; d.copy(X.R.cam.position).applyMatrix4(N.copy(w.M).invert()); if (abs(d.x) < h[0] + 2 && d.y > -h[1] - 2 && d.y < (w.stuck ? h[1] : 0) + 2 && abs(d.z) < h[2] + 2) continue;
      this.add(w.k, w.M); burn(X.fx, w.k, w.M, X.R.cam.position, this.t, k, d);
    }
  }
  // a glint on what he can work at now: nothing on her glows, but old iron catches the light
  glint(T, C) { const e = this.X.R.cam.position, H = T.G.hero.pos; for (const p of C.left(T.round)) { const o = p.kind === 'tow' ? b.copy(p.buoy).setY(p.buoy.y + 2.5) : b.copy(p.take); if (p.held || o.y < (p.kind === 'tow' ? -40 : 0)) continue; const l = o.distanceTo(e), k = (sin(this.t * 2.6 + p.at[0]) * .5 + .5) ** 5, s = clamp(l * .035, 1.1, 7) * (.35 + .65 * k); if (p.kind !== 'tow' && o.distanceTo(H) > 170) continue; a.copy(e).sub(o).normalize().multiplyScalar(2.2); this.X.fx.p({ x: o.x + a.x, y: o.y + a.y, z: o.z + a.z, s0: s, s1: s, c: [1, .92, .72], k: .15 + 1.0 * k, kind: 10, rot: this.t * .25, now: 1, life: 1, pow: .01 }); } }
  step(dt, T, on) { this.t += dt; const C = T.climb; this.steps(dt, T, C); this.pieces(dt, T, C); if (on) this.glint(T, C); }
  pearl(P, beat) { const k = 1.15 * (1 + .06 * beat) * (P.k ?? 1); this.K.tpearl.add(M.compose(P.p, q.identity(), a.set(k, k, k)), 1.5 + 2.2 * beat, 1.35 + 1.4 * beat, 1.45 + 1.3 * beat, 2); }
}
const E = new THREE.Euler();
