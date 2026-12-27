// How a boss is introduced: he strikes a pose, a banner with his name rolls out behind him, time nearly stands still for as long as it takes to read it, and then he does away with the banner in his own way.
// introduce(K, film, o) puts that before the last shot of his scene, the one that ends as the camera of the game.
//   name, sub, col: what is printed on it. foe(): the boss (src/sim/foes.js)
//   cam: { a, r, y, look, mm }: from where, a: turned from the way he looks, r: how far, y: how high; look: how high the camera aims. back: how far behind him the banner hangs. at: where he stands in the picture, -1 to 1
//   go(): what has to be so before it begins. act: one of the ways below, or your own: { len, start?(c), step(c, t, dt) }
// The clock t runs from the start of the shot: at .42 the banner rolls out, from HOLD[0] to HOLD[1] time is slow, and what comes after that is his. c: { K, f, g, flag, bone(name, x, y, z), once(second, fn) }
import * as THREE from 'three'; import { angle } from './film.js'; import { Flag } from './gfx/flag.js';
const V3 = THREE.Vector3, { sin, cos, tan, PI, min, max, hypot } = Math, UP = new V3(0, 1, 0), sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const HOLD = [.62, 1.10], SLOW = .20;
const PAPER = ['#fff3d6', '#0c1d33', '#ffc451'];
export const WAYS = {
  // tears it down, makes a ball of it and throws it at us
  rip: { len: 3.3, start: c => { c.f.show = { n: 'rip', t: 0 }; }, step(c, t, dt) {
    const F = c.flag, l = c.bone('hook'), r = c.bone('fist', 0, -.6, .3), fly = 2.72, s = sm(2.30, 2.50, t), p = l.clone().lerp(r, .5 + .5 * s);
    if (t > 1.44) { c.from ??= l.clone(); if (t < fly) { F.gather(sm(1.42, 1.98, t), p, c.from, 2.1 - 1.0 * sm(1.75, 2.45, t), t * 3); c.ball = p; c.r = 1.1; } else { const u = (t - fly) / .62, e = c.eye, to = e.clone().addScaledVector(c.x, .7).addScaledVector(UP, .5); if (u < 1) { const q = c.ball.clone().lerp(to, u); q.y += 4 * u * (1 - u) * 1.6; F.gather(1, q, c.from, c.r, t * 3 + u * 9); } else F.gone(); } }
    c.once(1.46, () => { c.K.snd('rip', l, 1.2); c.K.shake(.4); }); for (const x of [1.72, 1.87, 2.02, 2.17, 2.32]) c.once(x, () => { c.K.snd('crumple', p); c.K.fx.scrap(p, 4, PAPER, true, 3); }); c.once(fly, () => c.K.snd('whoosh', p)); c.once(fly + .60, () => { c.K.snd('crumple', c.eye); c.K.snd('boxed', c.eye); c.K.shake(.7); });
  } },
  // stuffs it into his mouth, chews, swallows, and it comes up again as a burp
  gobble: { len: 4.75, start: c => { c.f.show = { n: 'gobble', t: 0 }; }, step(c, t) {
    const F = c.flag, l = c.bone('hook'), m = c.bone('jaw', 0, .25, 1.3); if (t > 1.44 && t < 3.02) { c.from ??= l.clone(); const k = sm(1.42, 2.95, t) * .97 + .03, h = sm(1.55, 1.80, t); F.gather(k, l.clone().lerp(m, h), c.from, 1.2 * (1 - .75 * sm(1.7, 2.9, t)), t * 5); } if (t >= 3.02) F.gone();
    c.once(1.46, () => { c.K.snd('rip', l, 1.2); c.K.shake(.3); }); for (let i = 0; i < 10; i++) c.once(1.78 + i * .12, () => { c.K.snd('crumple', m, 1.2); c.K.fx.scrap(m, 5, PAPER, true, 3); }); c.once(3.12, () => c.K.snd('gulp', m)); for (const x of [3.46, 3.74]) c.once(x, () => c.K.snd('land', m)); c.once(4.02, () => { c.K.snd('burp', m); c.K.shake(.5); const d = new V3(sin(c.f.yaw), .1, cos(c.f.yaw)); for (let i = 0; i < 5; i++) c.K.fx.puff(m.clone().addScaledVector(d, 1 + i * .8), 3, '#cfd8b0', .5 + i * .2, 1.6, .9); c.K.fx.scrap(m.clone().addScaledVector(d, 1.2), 26, PAPER, true, 8); });
  } },
  // edge on edge, clapped flat and filed
  file: { len: 3.7, start: c => { c.f.show = { t: 0 }; }, step(c, t) {
    const F = c.flag, l = c.bone('handL', 0, -.5, .1), r = c.bone('handR', 0, -.5, .1); if (t > 1.50 && t < 3.08) { const h = sm(2.72, 2.80, t); F.fold(sm(0, 1, (t - 1.50) / 1.0) * .35 + .65 * min(1, max(0, (t - 1.50) / 1.0)), l.clone().lerp(r, .5 + .5 * h), 1 - .55 * sm(2.55, 2.62, t)); } if (t >= 3.08) F.gone();
    for (const x of [1.70, 1.90, 2.10, 2.30, 2.48]) c.once(x, () => c.K.snd('boxed', l)); c.once(2.60, () => { c.K.snd('slam', l); c.K.snd('crumple', l); c.K.fx.puff(l.clone().lerp(r, .5), 9, '#fff3d6', .4, 2.4, .5); c.K.shake(.25); }); c.once(3.08, () => c.K.snd('land', r)); for (const x of [3.22, 3.32, 3.42, 3.52]) c.once(x, () => { c.K.snd('land', l); c.K.fx.puff(l.clone().lerp(r, .5), 2, '#d8d2c4', .2, .8, .4); });
  } },
  // turns once on the spot, and nothing that hangs behind him survives that
  spin: { len: 2.7, start: c => { c.f.show = { t: 0 }; c.yaw = c.f.yaw; c.K.snd('trainhorn', c.f.pos); }, step(c, t, dt) {
    const w = sm(1.20, 2.35, t), f = c.f, y = f.yaw; f.yaw = c.yaw + (t > 1.12 ? -.16 * sm(1.10, 1.24, t) * (1 - w) + w * PI * 2 : 0); f.w = (f.yaw - y) / max(dt, .004); f.du = (f.w || 0) * dt * 1.4; if (t > 1.52) c.flag.shred(t - 1.52, .42, 1);
    if (w > 0 && w < 1) for (const z of [3.6, -3.4]) c.K.fx.puff(c.bone('cab', 0, -1.4, z), 2, '#e9f1fb', .8, 3, .7, 1.2); c.once(1.12, () => c.K.snd('bell', f.pos)); for (const x of [1.52, 1.66, 1.80, 1.94]) c.once(x, () => { c.K.snd('rip', f.pos, 1.2); c.K.shake(.4); }); c.once(2.34, () => { c.K.snd('slam', f.pos); c.K.shake(.4); f.yaw = c.yaw; });
  } },
  // going, going: the hammer falls and the banner with it
  sold: { len: 3.0, start: c => { c.f.show = { n: 'sold', t: 0 }; }, step(c, t) {
    const p = c.bone('gavel'); if (t > 1.48) { c.hit ??= p.clone(); c.flag.smash(t - 1.48, c.hit); } c.once(1.48, () => { c.K.snd('slam', p); c.K.snd('boom', p, .7); c.K.snd('rip', p, 1.2); c.K.shake(.9); c.K.fx.skirt?.(p, 2.4, '#ffe2a0', .7, 20); });
  } },
};
// not in the game yet: until then a boss has his name on a card, in the last shot of his scene
export const BANNERS = false;
export function introduce(K, film, { name, sub, col, foe, cam, back = 4.5, at = -.44, go, act, light = [] }) {
  if (!BANNERS) return film;
  const A = typeof act === 'string' ? WAYS[act] : act, end0 = film.end, start0 = film.start, last = film.shots.at(-1); let flag = null, c = null, wide = 0;
  const { a, r, y, look, mm } = cam, w0 = 1.22, h0 = .40, asp = () => K.R.cam.aspect, hv = () => tan(angle(mm, asp()) * PI / 360), spot = (R, dy = 0, da = 0) => () => { const f = foe(), b = c?.yaw ?? f.yaw; return [f.pos.x + sin(b + a + da) * R, f.pos.y + y + dy, f.pos.z + cos(b + a + da) * R]; };
  // he stands to the side of his name, so the camera looks past him
  const past = (R, da = 0) => () => { const f = foe(), b = (c?.yaw ?? f.yaw) + a + da, k = -at * hv() * asp() * R; return [f.pos.x + cos(b) * k, f.pos.y + look, f.pos.z - sin(b) * k]; };
  const print = () => { if (!flag || Math.abs(wide - asp()) < .01) return; wide = asp(); flag.write(name, sub, col, w0 * wide / h0, (.42 / w0 + 1) / 2, .46 / w0); };
  const hang = () => { const f = foe(), C = K.R.cam, e = C.position, n = new V3(e.x - f.pos.x, 0, e.z - f.pos.z), D = n.length() + back; n.divideScalar(D - back); const d = C.getWorldDirection(new V3()), x = new V3().crossVectors(d, UP).normalize(), nn = new V3(-d.x, 0, -d.z).normalize(), q = D / max(.3, -d.dot(n)), H = tan(C.fov * PI / 360) * q; flag.hang({ o: e.clone().addScaledVector(d, q).addScaledVector(UP, H * .06), x, n: nn, w: w0 * H * C.aspect, h: h0 * H, boss: [at / w0, -.1, .26, 1.5], near: (D - back) * .62 }); c.eye = e.clone(); c.x = x; };
  const shot = {
    t: A.len, light, go() { K.slow = 1; const f = foe(); go?.(); K.hob.on = false; const g = K.foes.get(f), ran = new Set(); c = { K, f, g, flag, bone: (n, x, y, z) => g.B.at(n, new V3(), x === undefined ? undefined : new V3(x, y, z)), t: 0, once: (s, fn) => { if (c.t >= s && c.was < s && !ran.has(s)) { ran.add(s); fn(); } }, was: -1, yaw: f.yaw }; print(); A.start?.(c); },
    each(t, dt) {
      if (!c || !flag) return; c.was = c.t; c.t = t; if (dt <= 0) return; const s = t >= HOLD[0] && t < HOLD[1]; if (t >= .42 && !c.hung) { c.hung = 1; hang(); K.snd('unroll', foe().pos); } if (s !== !!c.slow) { c.slow = s; K.slow = s ? SLOW : 1; if (s) K.audio?.sting?.('found'); }
      if (c.hung) { if (t >= HOLD[1]) flag.free(); A.step(c, t, dt); } flag.step(s ? min(.05, dt / SLOW) : dt);
    },
    cam: { at: spot(r), look: past(r), to: { at: spot(r * .90, .1, -.05), look: past(r * .90, -.05) }, ease: 'lin', mm, hand: .3, f: 22, focus: 'boss' },
  };
  const tidy = () => { K.slow = 1; const f = foe(); if (f) { f.show = null; if (c?.yaw !== undefined) f.yaw = c.yaw; f.w = f.du = 0; } K.hob.on = true; flag?.end(); flag = null; wide = 0; c = null; };
  const { card, ...rest } = last;
  // tidy: for whoever leaves the scene without ending it
  return { ...film, tidy, shots: [...film.shots.slice(0, -1), shot, { ...rest, go() { tidy(); last.go?.(); } }], start() { flag?.end(); flag = new Flag(K.R); wide = 0; print(); K.R.r.compile(flag.mesh, K.R.cam, K.R.scene); start0?.(); }, end() { tidy(); end0?.(); } };
}
