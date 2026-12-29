// Big Tilly asleep in the calm bay, by day: nothing about her moves but her breath, and mostly she is far away or not in the picture at all. Then nearly nothing of her is worked out. Three ways, look() says which:
// null: all of her, as in the fight. Also a moment before she wakes (T.soon) and while a level is loading, so that everything has been drawn once
// { gone }: neither she nor her shadow is in the picture, and nothing is done for her
// { off, far }: no water runs off her. off: metres from the camera to her. far: her islands and all that sticks in her are one single shape, fine or plain. (Among them they are single things again: some make way for the camera)
import { U } from '../../gfx/shaders.js'; import * as THREE from 'three';
const { hypot, abs, asin, acos, min, tan, atan, PI } = Math, V3 = THREE.Vector3, a = new V3(), b = new V3(), s = new V3(), x = new V3(), y = new V3(), UP = new V3(0, 1, 0), LOW = -4, AT = 'chest', NEAR = 100, AMONG = 40;
export class Rest {
  constructor(X, K) { this.X = X; this.K = K; this.J = null; this.fine = null; this.key = ''; }
  // her pieces are placed as always, only that somebody writes down where
  make(T, isles) {
    const key = T.st + T.climb.P.filter(p => p.gone).length + T.mid.x; if (this.key === key && this.J) return; this.dispose(); this.key = key; const K = this.K, was = K.K, low = K.low, P = []; K.K = Object.fromEntries(Object.entries(was).map(([n, g]) => [n, { L: g.L, seed: g.seed, add(M) { P.push([g, M.clone(), this.seed]); } }])); K.low = LOW; try { isles(T); K.step(0, T, false); } finally { K.K = was; K.low = low; } /* her islands keep their fine shape however far off: in the plain one a rock loses its bumps, and it would show when they swap */ const isle = new Set([0, 1, 2].map(k => was['tisle' + k])); [this.J, this.fine] = [undefined, 0].map(l => new this.X.Gear.Joined(this.X.R, P.map(([g, M, seed]) => [g, M, isle.has(g) ? 0 : l, seed]), T.rig.M[AT], 'trest'));
  }
  show(on, fine = on) { if (this.J) { this.J.m.visible = on; this.fine.m.visible = fine; } }
  look(T, S, isles) {
    const R = this.X.R, e = R.cam, calm = (T.st === 'sleep' || T.st === 'back') && !S.film && !T.waves.length && !S.pearl && T.rig.S.stand > .5; if (!calm) { this.show(false); return null; }
    this.make(T, isles); const J = this.J; if (!J) return null; if (R.whole) { this.show(true); return null; } if (T.soon) { this.show(false); return null; }
    /* the camera may still turn a little before the picture is drawn */ const c = J.ball.center, r = J.ball.radius + 25, off = a.subVectors(c, e.position).length(); b.set(0, 0, -1).transformDirection(e.matrixWorld); const h = tan(e.fov * PI / 360), seen = off < r || acos(Math.max(-1, min(1, a.dot(b) / off))) < atan(h * hypot(1, e.aspect)) + asin(r / off) + .3;
    if (!seen && !this.dark(c, r)) { this.show(false); return { gone: 1, off }; } const d = hypot(e.position.x - T.mid.x, e.position.z - T.mid.z), far = d > AMONG; J.place(T.rig.M[AT]); this.fine.place(T.rig.M[AT]); this.show(d > NEAR, far && d <= NEAR); return { off: d, far };
  }
  // does her shadow fall where shadows are drawn: in the wide box round him that looks along the sun
  dark(c, r) { const B = this.X.R.sun?.[1]; if (!B || this.X.R.inside) return false; const f = this.X.G.hero.pos; s.copy(U.uSun.value).normalize(); x.crossVectors(UP, s).normalize(); y.crossVectors(s, x); a.subVectors(c, f); const w = B.range + r; return abs(a.dot(x)) < w && abs(a.dot(y)) < w && abs(a.dot(s)) < 120 + r; }
  dispose() { this.J?.dispose(); this.fine?.dispose(); this.J = this.fine = null; this.key = ''; }
}
