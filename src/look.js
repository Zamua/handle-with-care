// A short look at where he has to go next: when a goal is done and the next one is somewhere else, the camera shows the place, for a long way first a spot halfway, and comes back to Hob. Nothing moves meanwhile, any button ends it, and each is shown once in a game (G.said, 'l:...'). The shots: places/looks.js, found and tested by dev/looks.mjs.
// Never in a fight or with a robot after him, never while somebody talks, in the air, or when the place is near or in the picture anyway. Whatever has to wait too long is dropped: then he is on his way already
import * as THREE from 'three'; import { goalOf, sleeps, GOALS } from './places/goals.js'; import { LOOKS } from './places/looks.js'; import { danger } from './chat.js';
const { min, max, abs, hypot } = Math, V3 = THREE.Vector3, a = new V3(), b = new V3(), d = new V3(), sm = k => k * k * (3 - 2 * k);
export const HALF = 1.35, LAST = 2.1, FAR = 28, SOON = .9, LATE = 9, FOV = 46, FADE = .2;
// looks that a checkpoint begins, not a step
const AT = { ship: { fans: 'fans' } };
// which look belongs to what he has to do now: its name, or null
export function lookOf(G) {
  const L = LOOKS[G.place]; if (!L) return null; const c = AT[G.place]?.[G.check?.id]; if (c && L[c] && !G.said.has('l:' + c)) return c;
  const g = goalOf(G); if (!g || g.over || g.tip) return null; const s = g.steps.find(s => !s.ok); if (!s) return null; const q = GOALS[G.place].flatMap(([, ...S]) => S).flatMap(s => Array.isArray(s[0]) ? s : [s]).find(q => q[0] === s.t), o = q && sleeps(G, q[2](G)), k = o && L[s.t + ' (first)'] ? s.t + ' (first)' : s.t; return L[k]?.length ? k : null;
}
// where the light is that runs along a rail: at the share k of the line R
export function along(R, k, o) { let l = 0; for (let i = 1; i < R.length; i++) l += a.set(...R[i]).distanceTo(b.set(...R[i - 1])); let s = max(0, min(1, k)) * l; for (let i = 1; i < R.length; i++) { a.set(...R[i - 1]); b.set(...R[i]); const n = a.distanceTo(b); if (s <= n || i === R.length - 1) return o.copy(a).lerp(b, min(1, s / n)); s -= n; } return o; }
export class Look {
  constructor() { this.reset(); }
  // a new game or a loaded one: what he has to do at first is no news
  reset() { this.key = undefined; this.wait = null; this.on = null; this.ask = 0; }
  // while he plays. free: nothing else goes on (talk, gifts, a page). seen(p): is it in the picture. Gives the look that begins now
  step(dt, G, free, seen) {
    if ((this.ask -= dt) <= 0) { this.ask = .3; const k = lookOf(G), was = this.key; if (k !== was) { this.key = k; this.wait = was !== undefined && k && !G.said.has('l:' + k) ? { k, t: 0 } : null; } }
    const w = this.wait; if (!w) return null; w.t += dt; if (w.t > LATE) { this.wait = null; return null; } const H = G.hero; if (w.t < SOON || !free || G.fight || danger(G) || H.dead || H.lost || H.lock || H.turn || H.rail || H.hook || H.pull || H.tilt || !(H.st === 'ground' || H.seat && H.seat.v < 4) || hypot(H.vel.x, H.vel.z) > 14) return null;
    this.wait = null; const S = LOOKS[G.place][w.k], p = S.at(-1).end || S.at(-1).p; a.set(...p); const l = a.distanceTo(H.pos); G.said.add('l:' + w.k); if (l < FAR && abs(p[1] - H.pos.y) < 12 || l < 60 && seen(a)) return null; return this.begin(w.k, S);
  }
  begin(k, S) { return this.on = { k, S, i: 0, t: 0, lead: 0, dark: 0, cut: true, words: k.replace(/ \(first\)$/, '') }; }
  // what is said under it: the words of the step, also when a checkpoint has begun it
  text(G) { const k = this.on?.words, g = goalOf(G); return Object.values(AT[G.place] || {}).includes(k) ? g?.steps.find(s => !s.ok)?.t || '' : k; }
  // the camera's own step; false when it is over
  film(dt, cam) {
    const o = this.on; if (!o) return false; if (o.lead < FADE) { o.lead += dt; o.dark = min(1, o.lead / FADE); o.cut = o.lead >= FADE; return true; } /* the picture goes dark where he stands, and light again over there */ const T = () => o.i < o.S.length - 1 ? HALF : LAST; o.t += dt; if (o.t >= T()) { o.t = 0; o.i++; o.cut = true; if (o.i >= o.S.length) { this.on = null; return false; } } const s = o.S[o.i], k = min(1, o.t / T()), e = sm(k) * .5 + k * .5;
    cam.position.set(...s.a).lerp(b.set(...s.b), e); cam.up.set(0, 1, 0); cam.lookAt(d.set(...s.p)); if (cam.fov !== FOV) { cam.fov = FOV; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); o.dark = max(0, 1 - o.t / FADE, 1 - (T() - o.t) / FADE); return true;
  }
}
