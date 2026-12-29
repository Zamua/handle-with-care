// The found parts on his guns, and what they do as it is seen and heard (rules: sim/parts.js). Each part is made in the frame of its gun (bake/parts.py), so it takes the matrix of the gun as it is
import * as THREE from 'three'; import { PARTS } from '../sim/parts.js';
const { sin, cos, min, max, random, PI } = Math, V3 = THREE.Vector3, WOOL = [.62, .06, .09], ON = { w_tacker: 'tacker', w_horn: 'horn', w_cables: 'cables', w_clam: 'clam', w_paint: 'paint', w_hold: 'phone' };
export class Parts {
  constructor(K) { this.K = K; this.props = {}; this.T = 0; this.a = new V3(); this.b = new V3(); this.c = new V3(); this.flash = []; this.drawn = null; }
  clear() { this.flash.length = 0; if (this.drawn) this.drawn.on = false; }
  step(dt, G) {
    const { K, a, b, c } = this, { fx, hob } = K, C = K.R.cam, E = C.position, T = this.T += dt, id = ON[hob.held], gun = hob.props[hob.held]; let p = null;
    if (id && G.parts.has(id) && gun?.on && hob.show !== false) { p = this.props[id] ??= new K.Prop(K.R, PARTS[id].model); const m = p.mesh, g = gun.mesh; m.position.copy(g.position); m.quaternion.copy(g.quaternion); m.scale.copy(g.scale); for (const u of ['uFade']) if (p.u[u] && gun.u[u]) p.u[u].value = gun.u[u].value; p.on = true; } if (this.drawn && this.drawn !== p) this.drawn.on = false; this.drawn = p;
    // the wool: from robot to robot, slack, and tight as soon as it pulls
    const W = G.wool.L; if (W.length > 1) { const slack = max(0, 1 - (G.time - G.wool.t) / .4); for (let i = 1; i < W.length; i++) this.thread(W[i - 1].f.mid, W[i].f.mid, .35 * slack, E); } for (const q of W) { a.copy(q.f.mid); const r = q.f.k.r * 1.05, L = []; for (let i = 0; i <= 14; i++) { const w = i / 14 * 2 * PI; L.push(new V3(a.x + cos(w) * r, a.y + sin(w * 2 + q.t) * .10, a.z + sin(w) * r)); } fx.ink.strip(L, .055, WOOL, 1, E); }
    // he sleeps: three letters rise from him, one after the other
    a.setFromMatrixColumn(C.matrixWorld, 0); b.setFromMatrixColumn(C.matrixWorld, 1); for (const f of G.foes) if (f.doze > 0 && !f.dead && f.pos.distanceTo(E) < 40) for (let i = 0; i < 3; i++) { const u = (T * .55 + i / 3) % 1, s = .10 + .16 * u, k = min(1, u * 6) * min(1, (1 - u) * 3); c.copy(f.mid).addScaledVector(b, f.k.h * .45 + .15 + u * 1.1).addScaledVector(a, .2 + u * .5 + sin(u * 7) * .08); const at = (x, y) => c.clone().addScaledVector(a, x * s).addScaledVector(b, y * s); for (const [A, B] of [[at(-1, 1), at(1, 1)], [at(1, 1), at(-1, -1)], [at(-1, -1), at(1, -1)]]) { fx.ink.strip([A, B], s * .62, [.10, .16, .34], .8 * k, E); fx.rib.strip([A, B], s * .34, [.9, 1.5, 2.6], k, E); } }
    // his own robots: a green lamp over them, which sinks as they run flat
    for (const f of G.pals) { a.copy(f.mid); a.y += f.k.h * .5 + .45; const u = f.left / 13, w = .42; b.setFromMatrixColumn(C.matrixWorld, 0); const l = a.clone().addScaledVector(b, -w), r = a.clone().addScaledVector(b, w); fx.ink.strip([l, r], .17, [.03, .06, .05], .85, E); if (u > .02) fx.rib.strip([l.clone().addScaledVector(b, .04), l.clone().addScaledVector(b, .04 + (w * 2 - .08) * min(1, u))], .10, u > .3 ? [.3, 2.4, .8] : [2.6, 1.0, .2], u > .3 || sin(T * 14) > 0 ? 1 : .3, E); fx.lamp(f.mid.clone(), '#5fffa0', 3, .45, .05); }
    // the stripe of paint
    for (const q of G.slicks) { const k = min(1, (7 - q.t) / 1.2), g = min(1, q.t / .25), L = q.L.slice(0, max(2, Math.ceil(q.L.length * g))); this.flat(L, q, 1.35, k, E); }
    // from one on hold to the next
    this.flash = this.flash.filter(q => (q.t += dt) < .30); for (const q of this.flash) { const k = 1 - q.t / .30; this.thread(q.a, q.b, .25 + .2 * sin(q.t * 60), E, [2.2 * k, 3.4 * k, 1.2 * k], .05 + .05 * k, fx.rib); }
  }
  thread(A, B, sag, E, col = WOOL, w = .06, on = this.K.fx.ink) { const L = []; for (let i = 0; i <= 10; i++) { const u = i / 10; L.push(new V3().lerpVectors(A, B, u)); L[i].y -= sin(u * PI) * sag * (1 + A.distanceTo(B) * .12); } on.strip(L, w, col, 1, E); }
  // wet paint on the ground: marks that are drawn for this picture only
  flat(L, q, w, k) { const M = this.K.fx.marks, c = q.rgb ??= this.K.rgb(q.col || '#ff5f9e'); for (let i = 0; i < L.length; i++) M.now.push({ p: L[i], n: UP, r: w * (1 + .10 * sin(i * 2.3)), c, kind: 0, rot: i * 1.7, seed: i, a: k, grow: 1 }); }
  dispose() { for (const n in this.props) this.props[n].dispose(); this.props = {}; }
}
const UP = new V3(0, 1, 0);
export function partShow(K, parts) {
  const { snd } = K, far = p => p.distanceTo(K.R.cam.position) > 60;
  return {
    stitch({ f, n }) { snd('tink', f.mid); if (n > 1) snd('reel', f.mid, .8); K.fx.star(f.mid.clone(), .5, '#ff8a92', .12); },
    yank({ L, p }) { snd('reeled', p); snd('whoosh', p); for (const f of L) K.fx.star(f.mid.clone(), .5, '#ff8a92', .12); },
    bonk({ p }) { const q = p.clone().setY(p.y + .8); snd('clonk', p); snd('clang', p); K.fx.star(q, 1.5, '#fff2c8', .16); K.fx.sparks(q, 18, '#ffd88a', 7); K.shake(.25); },
    doze({ f }) { snd('ding', f.mid); K.fx.ringUp(f.mid.clone(), 1.6, '#8fb4ff', .5); },
    palup({ f }) { snd('boltup', f.pos); snd('ding', f.pos); K.fx.ringUp(f.mid.clone(), 2.2, '#5fffa0', .5); K.fx.sparks(f.mid.clone(), 18, '#9fffc4', 6); K.fx.lamp(f.mid.clone(), '#5fffa0', 7, 2, .5); },
    palshot({ p }) { snd('foeshot', p); K.fx.flash(p, .35, '#7dffb0', .08); K.fx.lamp(p.clone(), '#5fffa0', 4, .8, .1); },
    palflat({ p }) { snd('dry', p); K.fx.puff(p, 4, '#dfe3e8', .4, 1, .7, 1); },
    partyline({ a, b }) { if (far(a) || parts().flash.length > 5) return; parts().flash.push({ a, b, t: 0 }); if (!(parts().rang > K.T)) { parts().rang = K.T + .25; snd('tink', b); } },
    stripe({ q }) { const p = q.L[q.L.length >> 1]; snd('splat', p); K.fx.splash(p.clone(), q.col || '#ff5f9e', .9, 10); },
    skid({ f }) { snd('squeak', f.pos); snd('whoosh', f.pos); K.fx.splash(f.pos.clone().setY(f.pos.y + .1), '#ffd0e2', .5, 6); },
  };
}
