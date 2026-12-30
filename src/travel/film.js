// The van's trips as they are filmed in the places themselves: OFF: it takes off there, IN: it comes down there, unfold(): the map, on the screen wherever he stands. What lies between the places is a clip (van.js; how it was filmed: dev/clip)
import * as THREE from 'three'; import { Ride } from '../gfx/ride.js'; import { makePeaks } from '../gfx/alps.js'; import { makePaper, lies } from './paper.js'; import { SPOT } from './trip.js';
// the drawing for each planet's sheet
export const FILES = { home: 'vanmap.webp', sheen: 'vanmap2.webp' };
const { sin, cos, PI, min, max, exp, abs, atan2, hypot, random } = Math;
export const veil = k => { let e = document.getElementById('veil'); if (!e) { e = document.createElement('div'); e.id = 'veil'; e.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;background:#eef3f4'; document.body.append(e); } e.style.opacity = k; };
const mix = (a, b, k) => { const o = { ...a }; for (const i in b) { const x = a[i], y = b[i]; o[i] = Array.isArray(y) ? y.map((q, j) => (x?.[j] ?? q) + (q - (x?.[j] ?? q)) * k) : typeof y === 'number' ? (x ?? y) + (y - (x ?? y)) * k : y; } return o; };
const kit = K => {
  const { act, stage, hob, fx, R, v, rnd } = K, ride = new Ride({ R, stage, hob, act, fx }), q = new THREE.Quaternion(), one = v(1, 1, 1), rel = (x, y, z) => ride.rel(x, y, z);
  const drive = (p, yaw, pitch = 0, roll = 0, sh = 0) => { stage.vanFly = true; stage.van.on = true; stage.van.root.compose(v(p.x + rnd(-sh, sh), p.y + rnd(-sh, sh), p.z + rnd(-sh, sh)), q.setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')), one); stage.van.flush(); };
  // from the front of the van backwards: the glow of the air
  const glow = k => { for (let i = 0; i < 7 * k; i++) { const s = rnd(-1, 1), p = rel(s * 1.0, rnd(-.1, 1.7), 2.5 + rnd(-.1, .3)), a = rel(0, 0, 0), b = rel(s * .35, .22, -1).sub(a).multiplyScalar(rnd(12, 22)); fx.p({ x: p.x, y: p.y, z: p.z, vx: b.x, vy: b.y, vz: b.z, life: rnd(.12, .34), s0: .35, s1: .9, c: [1, rnd(.35, .6), .22], k: 1.1 * k, kind: 0 }); } };
  // no smoke where there is no air
  const bare = b => { const p = fx.p; fx.p = (o, ...a) => o.kind === 2 ? undefined : p.call(fx, o, ...a); ride.strap(b); fx.p = p; };
  return { ride, rel, drive, glow, bare };
};
const DARK = { zen: [.004, .006, .016], hor: [.010, .014, .032], haze: [.01, .014, .03], hazeSun: [.02, .015, .01], fog: [0, .05, 0, 0], air: 0, cloud: 0, stars: 1, rays: 0 };

const M = new THREE.Vector3(-.35, .42, -.84).normalize(), YM = atan2(M.x, M.z), PM = -Math.asin(M.y);   // where Muchelm stands in Pell Quay's sky
const QUIET = K => { const h = K.G.hero; h.lock = true; K.G.quiet = true; return h; }, LOUD = K => { K.G.quiet = false; K.stage.vanFly = false; K.stage.barge.on = !K.G.done.has('end'); };
export const OFF = { quay(K) {
  const { act, stage, hob, fx, R, v, rnd, snd, sm } = K, { ride, rel, drive } = kit(K), day = K.place.env, HOME = () => stage.vanP, YAW = PI;
  return {
    lines: [], light: [], start() { veil(0); R.env(day); QUIET(K).put(-76, 8, 36, 0); hob.on = false; stage.barge.on = false; K.music('calm'); },
    shots: [
      // Dennis is on the back. A cough, then all of it
      { t: 1.9, go() { drive(HOME(), YAW); }, each(t) { drive(HOME(), YAW, 0, 0, t > .8 ? .03 : 0); ride.strap(t > .3 && t < .42 ? .25 : t > .8 ? min(1, (t - .8) * 2.2) : 0); }, light: [{ at: () => rel(0, 1.3, -3.2).toArray(), col: '#ff9a3c', r: 5, k: t => t < .8 ? (t > .3 && t < .42 ? 1.2 : 0) : 1.3 }], do: [[.3, () => { snd('tacker', HOME()); fx.puff(ride.tail(), 3, '#5a5660', .2, 1, .7); }], [.8, () => { snd('boom', HOME(), .7); snd('high', HOME()); K.shake(.6); fx.puff(ride.tail(), 10, '#cfc4b0', .5, 6, 1); }]], cam: { at: () => rel(-2.0, 1.9, -4.5), look: () => rel(-.05, 1.10, -2.5), to: { at: () => rel(-2.3, 1.8, -4.9) }, ease: 'lin', mm: 28, hand: .5, f: 5, focus: () => ride.seat().toArray() } },
      // down the lane, up and over the lens
      { t: 1.36, go() { K.shake(.4); }, each(t) { const d = 17 * (t / 1.7) ** 2, up = max(0, t - .8); drive(v(HOME().x - .030 * max(0, d - 6.5) ** 2 + .5 * min(1, max(0, d - 4.6) / 5), 8 + 9 * up * up + .06 * abs(sin(t * 23)), HOME().z - d), YAW + .06 * max(0, d - 6.5) + .05 * sin(t * 11) * max(0, 1 - t / 1.7), -.12 - 1.1 * min(.42, up), .10 * sin(t * 13), .02); if (t < 1) fx.puff(rel(0, .1, -2), 1, '#cfc4b0', .5, 3, .9); ride.strap(1.1); }, cam: { at: [-76.0, 8.4, 28.0], look: () => rel(0, 1.0, .3), mm: 26, hand: .7, f: 9, lag: 9 } },
      // the town, the bay and the lighthouse fall away under them
      { t: 4.2, each(t) { const p = v(-66, 40, 6).addScaledVector(v(-.22, .62, -.75), t * 15 + t * t * 2.2); drive(p, YM + .10 * sin(t * 1.7), -.62, .10 * sin(t * 1.3), .012); ride.strap(1.2); }, cam: { at: () => { const p = rel(0, 0, 0); return [p.x - 5.5, p.y + 5.2, p.z - 8.5]; }, look: () => { const p = rel(0, 0, 0); return [p.x + 2.2, p.y - .7, p.z + 1.5]; }, mm: 20, hand: .5, f: 16, lag: 30 } },
      // the blue runs out, and there is the pale dot they are going to
      { t: 3.6, each(t) { const k = sm(.5, 3.3, t); R.env(mix(day, { ...DARK, exposure: .85, sunI: 8.6 }, k)); const p = v(-120, 300, -160).addScaledVector(M, t * 60); drive(p, YM + .03 * sin(t * 1.4), PM - .04, .09 * sin(t * 1.1), .012); ride.strap(1.2); }, cam: { at: () => rel(-1.6, 2.7, -9.5), look: () => rel(1.6, 1.5, 6), to: { at: () => rel(-2.0, 2.9, -11.5) }, mm: 22, hand: .4, f: 16 } },
    ],
    end() { R.env(day); ride.off(); LOUD(K); },
  };
}, wood(K) {
  const { stage, hob, fx, R, v, rnd, snd, sm } = K, { ride, rel, drive } = kit(K), E = () => stage.vanP, YE = stage.vanYaw; let ev = null; const clear = f => R.env({ ...ev, fog: [f, .085, 0, .0002], hazeSun: ev.hazeSun.map(x => x * .5) });
  return {
    lines: [], light: [], start() { veil(0); K.own.go.sky(); ev = { ...K.place.env }; clear(.0036); QUIET(K).put(1.5, 2.7, 70, 0); hob.on = false; stage.barge.on = false; K.music('calm'); },
    shots: [
      // a cough, then all of it: the clearing lights up behind the van
      { t: 1.9, each(t) { drive(E(), YE, t > .8 ? -.05 * sm(.8, 1.3, t) : 0, 0, t > .8 ? .03 : 0); ride.strap(t > .3 && t < .42 ? .25 : t > .8 ? min(1, (t - .8) * 2.2) : 0); }, light: [{ at: () => rel(0, 1.3, -3.2).toArray(), col: '#ff9a3c', r: 6, k: t => t < .8 ? (t > .3 && t < .42 ? 1.2 : 0) : 1.4 }], do: [[.3, () => { snd('tacker', E()); fx.puff(ride.tail(), 3, '#5a5660', .2, 1, .7); }], [.8, () => { snd('boom', E(), .7); snd('high', E()); K.shake(.6); fx.puff(ride.tail(), 10, '#b8a888', .6, 6, 1); }]], cam: { at: [-1.4, 3.5, 67.8], look: () => rel(0, 1.0, 0), to: { at: [-1.1, 3.4, 68.1] }, ease: 'lin', mm: 31, hand: .5, f: 8 } },
      // up through the gap in the treetops, turning
      { t: 2.5, go() { K.shake(.4); }, each(t) { const k = (t / 2.5) ** 1.7, p = E().clone().lerp(v(2.5, 40, 69), k); drive(p, YE - 1.6 * k + .04 * sin(t * 5), -.30 * sm(0, .5, t) - .25 * k, .12 * sin(t * 2.7) * min(1, t), .02); ride.strap(1.1 + .3 * sin(t * 23)); if (t < .9 && random() < .7) fx.puff(v(p.x + rnd(-1.5, 1.5), E().y + .1, p.z + rnd(-1.5, 1.5)), 1, '#b8a888', .5, 3, 1); }, cam: { at: [-1.8, 3.3, 66.2], look: () => rel(0, .6, 0), mm: 25, hand: .6, f: 11, lag: 12 } },
      // the treetops fall away, into the cloud
      { t: 3.8, go() { clear(.0007); }, each(t) { const k = t / 3.8, p = v(-8, 104, 92).lerp(v(-96, 190, 168), k ** 1.25); drive(p, atan2(-88, 76) + .03 * sin(t * 1.4), -.42, .10 * sin(t * 1.5), .015); ride.strap(1.2); veil(sm(2.7, 3.7, t)); }, cam: { at: () => { const p = rel(0, 0, 0); return [p.x - 7.5, p.y + 6.2, p.z + 7.0]; }, look: () => { const p = rel(0, 0, 0); return [p.x + 2.4, p.y - .4, p.z - 1.6]; }, mm: 21, hand: .5, f: 16, lag: 30 } },
    ],
    end() { ride.off(); LOUD(K); },
  };
} };
export const IN = { wood(K) {
  const { act, stage, hob, fx, R, v, rnd, snd, sm } = K, { ride, rel, drive } = kit(K), H = () => K.G.hero, E = v(6.8, 2.5, 75.5), YE = -145 * PI / 180;
  let ev = null, peaks = null; const clear = (f = .0011) => R.env({ ...ev, fog: [f, .085, 0, .0002], hazeSun: ev.hazeSun.map(x => x * .5) });
  // Whistle Mountain stands to the east, behind the great tree
  const range = () => { peaks = makePeaks(R, -40); const g = peaks.geometry, P = g.attributes.position, I = g.index.array, keep = [], a0 = 2.14, a1 = .95; for (let i = 0; i < I.length; i += 3) { const j = I[i], a = atan2(P.getX(j), P.getZ(j)); if (abs(((a - a0 + PI * 3) % (PI * 2)) - PI) < a1) keep.push(I[i], I[i + 1], I[i + 2]); } g.setIndex(keep); for (let i = 0; i < P.count; i++) { const a = abs(((atan2(P.getX(i), P.getZ(i)) - a0 + PI * 3) % (PI * 2)) - PI); P.setY(i, -160 + (P.getY(i) + 160) * sm(a1, a1 * .45, a)); } g.computeVertexNormals(); };
  const GAP = k => v(2.5 + 3.7 * k, 38 - 30.5 * k ** .85, 69 + 5.4 * k);
  return {
    lines: [], light: [],
    start() { QUIET(K); K.own.go.sky(); ev = { ...K.place.env }; range(); peaks.visible = true; veil(1); hob.on = false; stage.van.on = true; stage.barge.on = false; },
    shots: [
      { t: 3.8, go() { clear(.0007); }, each(t) { stage.barge.on = false; veil(1 - sm(.1, 1.1, t)); const k = t / 3.8, p = v(-75, 158, 150).lerp(v(5, 116, 84), k); p.y += 14 * (1 - k) ** 2; drive(p, atan2(80, -66), .24 - .08 * k, .10 * sin(t * 1.6), .02); ride.strap(.7); }, cam: { at: () => rel(-2.2, 3.4, -11), look: () => rel(.8, 1.7, 8), mm: 23, hand: .5, f: 16, lag: 30 } },
      // down through the gap over the clearing, turning, on Dennis's flame
      { t: 2.6, go() { clear(.0026); snd('fall'); }, each(t) { drive(GAP(t / 2.6), YE + 2.4 * (1 - t / 2.6) ** 1.3 + .05 * sin(t * 5), -.34 + .06 * sin(t * 4), .14 * sin(t * 2.7), .02); ride.strap(1.1 + .3 * sin(t * 23)); }, cam: { at: [-1.8, 3.3, 66.2], look: () => rel(0, .8, 0), to: { at: [-1.5, 3.3, 67.2] }, mm: 24, hand: .5, f: 11, lag: 14 } },
      { t: 3.0, go() { clear(.0036); act.dn = 0; }, each(t) { const T = 1.25, k = min(1, t / T), w = max(0, t - T), p = v(6.2, 7.5, 74.4).lerp(E, k); p.y = E.y + 5 * (1 - k) ** 1.5 + (w ? abs(sin(w * 7)) * exp(-w * 3.4) * .45 : 0); const yaw = YE + .04 * sin(t * 5) * (1 - k); drive(p, yaw, (1 - k) * -.30 + (w ? sin(w * 9) * .06 * exp(-w * 3) : 0), (1 - k) * .10 * sin(t * 9), k < 1 ? .02 : 0); ride.strap(k < 1 ? 1.1 - .5 * k : max(0, .5 - w * 1.4)); if (k < 1 && k > .35 && random() < .6) fx.puff(v(p.x + rnd(-1.5, 1.5), E.y + .1, p.z + rnd(-1.5, 1.5)), 1, '#b8a888', .5, 3, 1); if (!act.dn && k >= 1) { act.dn = 1; snd('slam', p, .6); snd('crate', p, .7); K.shake(.4); fx.puff(p.clone(), 16, '#b8a888', 1.1, 5, 1.3); fx.scrap(p.clone(), 12, ['#7f9a4a', '#5a7a34', '#8b5a30'], true, 5, 1); } }, cam: { at: [-1.4, 3.5, 67.8], look: () => rel(0, .8, 0), to: { at: [-1.0, 3.3, 68.2] }, ease: 'lin', mm: 27, hand: .5, f: 8, lag: 11 } },
      { t: 3.3, card: ['Tall Acre', 'Muchelm'], go() { ride.off(); K.own.go.out(); drive(E, YE); const h = H(); h.put(3.0, 2.7, 72.0, PI + .75); h.st = 'ground'; h.lock = true; h.landT = 9; hob.watch(null); hob.gesture('hips'); peaks.visible = true; }, each() { drive(E, YE); }, cam: { at: [-1.2, 3.5, 66.8], look: [3.8, 4.3, 72.6], to: { at: [-2.0, 4.3, 64.4], look: [4.2, 5.4, 72.6] }, ease: 'io', mm: 27, hand: .15, f: 9, focus: 'hob' } },
    ],
    end() { act.dn = undefined; R.scene.remove(peaks); peaks.geometry.dispose(); peaks.material.dispose(); peaks = null; veil(0); ride.off(); hob.watch(null); hob.on = true; K.own.go.out(); const h = H(); h.put(3.0, 2.7, 72.0, PI + .75); LOUD(K); },
  };}, quay(K) {
  const { act, stage, hob, fx, R, v, rnd, snd, sm } = K, { ride, rel, drive } = kit(K), H = () => K.G.hero, day = K.place.env, HOME = () => stage.vanP, STAND = [-75.6, 8.02, 38.4, -2.75], A = v(-112, 150, -170), B = v(-76, 56, -30), YA = atan2(B.x - A.x, B.z - A.z);
  // over the yard it turns round in the air and backs into its place by the shop
  const back = q => v(HOME().x + 2 * q, HOME().y + 24 * q ** 1.8, HOME().z - 34 * q ** 1.5);
  return {
    lines: [], light: [], start() { QUIET(K); veil(1); R.env(day); hob.on = false; stage.van.on = true; stage.barge.on = false; act.dn = 0; },
    shots: [
      { t: 4.2, each(t) { veil(1 - sm(.1, 1.1, t)); const k = t / 4.2, p = A.clone().lerp(B, k); p.y += 16 * (1 - k) ** 2; drive(p, YA + .03 * sin(t * 1.4), .42 - .12 * k, .10 * sin(t * 1.6), .02); ride.strap(.7); }, cam: { at: () => rel(-2.2, 3.4, -11), look: () => rel(.8, 1.7, 8), mm: 22, hand: .5, f: 16, lag: 30 } },
      { t: 4.3, go() { snd('fall'); act.dn = 0; }, each(t) { const T = 2.9, k = min(1, t / T), w = max(0, t - T), q = (1 - k) ** 1.15, p = back(q); if (w) p.y = HOME().y + abs(sin(w * 7)) * exp(-w * 3.4) * .45; drive(p, PI + (YA + PI) * (1 - sm(.18, .66, k)) + .04 * sin(t * 5) * (1 - k), (1 - k) * -.16 + (w ? sin(w * 9) * .06 * exp(-w * 3) : 0), .16 * sin(PI * sm(.18, .66, k)) + (1 - k) * .06 * sin(t * 7), k < 1 ? .02 : 0); ride.strap(k < 1 ? 1.1 - .5 * k : max(0, .5 - w * 1.4)); if (k < 1 && k > .5 && random() < .6) fx.puff(v(p.x + rnd(-1.5, 1.5), HOME().y + .1, p.z + rnd(-1.5, 1.5)), 1, '#cfc4b0', .5, 3, 1); if (!act.dn && k >= 1) { act.dn = 1; snd('slam', p, .6); snd('crate', p, .7); K.shake(.4); fx.puff(p.clone(), 16, '#cfc4b0', 1.1, 5, 1.3); } }, cam: { at: [-81.6, 9.7, 33.6], look: () => rel(0, .9, 0), to: { at: [-80.6, 9.5, 34.6] }, ease: 'lin', mm: 25, hand: .5, f: 9, lag: 10 } },
      { t: 3.0, card: ['Pell Quay', 'Low Tilly'], go() { ride.off(); drive(HOME(), PI); const h = H(); h.put(...STAND); h.st = 'ground'; h.lock = true; h.landT = 9; hob.on = true; hob.watch(null); hob.gesture('hips'); }, each() { drive(HOME(), PI); }, cam: { at: [-79.0, 9.3, 32.4], look: [-74.4, 9.35, 39.6], to: { at: [-80.2, 9.9, 30.8], look: [-74.2, 10.0, 39.6] }, ease: 'io', mm: 28, hand: .15, f: 7, focus: 'hob' } },
    ],
    end() { act.dn = undefined; veil(0); ride.off(); hob.watch(null); hob.on = true; H().put(...STAND); LOUD(K); },
  };
} };
// ---- the stops on Muchelm: the same take-off and landing, each on its own ground
// how far the camera can go back behind somebody who stands at x, y, z and looks along yaw, up to 6 m. Nothing over his head and a wall right before him count too
const E_ = new THREE.Vector3(), D_ = new THREE.Vector3(), roomy = (ph, x, y, z, yaw) => {
  const c = cos(yaw), s = sin(yaw); let l = 6; for (const o of [-.45, 0, .45]) for (const q of [.05, .3]) { E_.set(x + c * o, y + 1.6, z - s * o); D_.set(-s, q, -c).normalize(); const r = ph.ray(E_, D_, 6, 3); if (r) l = min(l, r.d); }
  /* and beside it: a wall close by would fill half the picture */ if (l > 4.4) for (const f of [2.5, 4.4]) for (const o of [-1, 1]) { E_.set(x - s * f, y + 2, z - c * f); const r = ph.ray(E_, D_.set(c * o, 0, -s * o), 2, 3); if (r && !r.mover) l = min(l, 2.8 + r.d); }
  E_.set(x, y + 1.2, z); const r = ph.ray(E_, D_.set(s, 0, c), 2, 3), u = ph.ray(E_, D_.set(0, 1, 0), 4, 3); return l - (r ? 2 - r.d : 0) - (u ? 1.5 : 0); }, ROOM = 4.8;
// which way he looks there, so that the camera has room: the first of the wished ones that has it, else the best all round. see: somebody he should look at, if nothing stands between them. Gives back [yaw, room, 2: he looks at them, 1: another wished one]
export const facing = (ph, x, y, z, wish, see) => {
  let sees = 0; if (see) { const a = see.x - x, b = see.z - z, l = hypot(a, b), r = ph.ray(E_.set(x, y + 1, z), D_.set(a / l, 0, b / l), l, 3); if (!r || r.d > l - 1.6) { sees = 1; wish = [atan2(a, b), ...wish]; } }
  let top = null; for (const [i, w] of [...wish, ...Array.from({ length: 12 }, (_, i) => wish[0] + i * PI / 6)].entries()) { const l = roomy(ph, x, y, z, w); if (l >= ROOM) return [w, l, i < wish.length ? sees && !i ? 2 : 1 : 0]; if (!top || l > top[1] + .3) top = [w, l]; } return top; };
// puts Hob beside the van, on the side where there is room for him and the camera, or before its nose if he can look at them (see) only from there: [x, y, z, yaw, side]
export const beside = (ph, p, w, see) => { const c = cos(w), s = sin(w); let top = null, much = -9; for (const [k, f] of [[2.5, .8], [2, .8], [-2.5, .8], [-2, .8], [3.2, .8], [-3.2, .8], ...(see ? [[1, 3.2], [-1, 3.2]] : [])]) { const x = p.x + k * c + f * s, z = p.z - k * s + f * c, h = ph.floor(x, p.y + 1, z, 2); if (!h || abs(h.p.y - p.y) > .4) continue; const o = h.p.clone(); o.y += 1; const m = o.clone(); ph.push(m, .4); if (m.distanceTo(o) >= .05) continue; const [yaw, l, fine] = facing(ph, o.x, h.p.y, o.z, [atan2(p.x - o.x, p.z - o.z) + PI, w, w + PI], see), n = min(l, ROOM) + (fine || 0) * 10; if (n > much) { much = n; top = [o.x, h.p.y + .05, o.z, yaw, k]; } } return top; };
// Nan at her machine beside the van, in a place he has finished
export const nanAt = G => G.done.has('end') && G.vendors.find(v => v.id === 'van')?.p;
// name: for the card. side: where the camera stands before the van, to its left (+) or right. dust: what flies up. far: where it comes from and goes to, seen from the van [x, z], high: how high. over: the point above the van it rises to, if something hangs on the straight way there
const STOP = { snow: { name: 'Whistle Mountain', side: -1.5, dust: '#eef4fb', far: [-90, 60], high: 95 }, cloud: { name: 'Fairweather', side: 4.2, dust: '#d9c4a0', far: [70, 110], high: 80, over: [-3, 2] }, city: { name: 'Overmuch', side: 1.3, dust: '#c9c4bc', far: [30, 150], high: 150 }, heap: { name: 'The Heap', on: 'Sheen', side: 1.3, dust: '#b8967c', far: [-50, -140], high: 120 } };
const spot = (K, o) => { const { v, stage } = K, E = stage.vanP.clone(), Y = stage.vanYaw, W = (x, y, z) => v(E.x + x * cos(Y) + z * sin(Y), E.y + y, E.z - x * sin(Y) + z * cos(Y)), FAR = v(E.x + o.far[0], E.y + o.high, E.z + o.far[1]), OVER = v(E.x + (o.over ? o.over[0] : o.far[0] * .06), E.y + o.high * .42, E.z + (o.over ? o.over[1] : o.far[1] * .06)); return { E, Y, W, FAR, OVER, OUT: atan2(o.far[0], o.far[1]), lens: { p: W(o.side, 1, 9), r: 6 } /* nobody strolls through the picture right before it */ }; };
const round = a => atan2(sin(a), cos(a));
const away = o => K => {
  const { stage, hob, fx, snd, sm, rnd, v } = K, { ride, rel, drive } = kit(K), { E, Y, W, FAR, OVER, OUT, lens } = spot(K, o), T = round(OUT - Y);
  return {
    lines: [], light: [], start() { veil(0); K.G.clear = lens; const b = beside(K.G.ph, stage.vanP, Y); QUIET(K).put(...(b || [E.x, E.y, E.z, 0]).slice(0, 4)); hob.on = false; stage.barge.on = false; K.music('calm'); },
    shots: [
      { t: 1.9, each(t) { drive(E, Y, t > .8 ? -.05 * sm(.8, 1.3, t) : 0, 0, t > .8 ? .03 : 0); ride.strap(t > .3 && t < .42 ? .25 : t > .8 ? min(1, (t - .8) * 2.2) : 0); }, light: [{ at: () => rel(0, 1.3, -3.2).toArray(), col: '#ff9a3c', r: 6, k: t => t < .8 ? (t > .3 && t < .42 ? 1.2 : 0) : 1.4 }], do: [[.3, () => { snd('tacker', E); fx.puff(ride.tail(), 3, '#5a5660', .2, 1, .7); }], [.8, () => { snd('boom', E, .7); snd('high', E); K.shake(.6); fx.puff(ride.tail(), 10, o.dust, .6, 6, 1); }]], cam: { at: W(o.side, 1.15, 10.6).toArray(), look: () => rel(0, 1.0, 0), to: { at: W(o.side * .8, 1.05, 10.2).toArray() }, ease: 'lin', mm: 31, hand: .5, f: 8 } },
      { t: 2.5, go() { K.shake(.4); }, each(t) { const k = (t / 2.5) ** 1.7; drive(E.clone().lerp(OVER, k), Y + T * k + .04 * sin(t * 5), -.30 * sm(0, .5, t) - .25 * k, .12 * sin(t * 2.7) * min(1, t), .02); ride.strap(1.1 + .3 * sin(t * 23)); if (t < .9 && random() < .7) fx.puff(v(E.x + rnd(-1.5, 1.5), E.y + .1, E.z + rnd(-1.5, 1.5)), 1, o.dust, .5, 3, 1); }, cam: { at: W(o.side, 1, 11.4).toArray(), look: () => rel(0, .6, 0), mm: 25, hand: .6, f: 11, lag: 12 } },
      { t: 3.8, each(t) { const k = t / 3.8; drive(OVER.clone().lerp(FAR, .25 + .75 * k ** 1.25), OUT + .03 * sin(t * 1.4), -.36, .10 * sin(t * 1.5), .015); ride.strap(1.2); veil(sm(2.7, 3.7, t)); }, cam: { at: () => rel(-4.5, 6.4, -10), look: () => rel(1.2, -.2, 3), mm: 21, hand: .5, f: 16, lag: 30 } },
    ],
    end() { K.G.clear = null; ride.off(); LOUD(K); },
  };
};
const down = o => K => {
  const { act, stage, hob, fx, snd, sm, rnd, v } = K, { ride, rel, drive } = kit(K), { E, Y, W, FAR, OVER, OUT, lens } = spot(K, o), H = () => K.G.hero, IN_ = OUT + PI, T = round(IN_ - Y); let S = null; const put = () => { const h = H(); h.put(...S.slice(0, 4)); return h; };
  return {
    lines: [], light: [], start() { K.G.clear = lens; S = beside(K.G.ph, stage.vanP, Y) || [E.x, E.y + 2.2, E.z, Y, 1]; QUIET(K); put(); veil(1); hob.on = false; stage.van.on = true; stage.barge.on = false; act.dn = 0; },
    shots: [
      { t: 3.8, each(t) { veil(1 - sm(.1, 1.1, t)); const k = t / 3.8, p = FAR.clone().lerp(OVER, k * .8); p.y += 14 * (1 - k) ** 2; drive(p, IN_ + .02 * sin(t * 1.3), .24 - .08 * k, .10 * sin(t * 1.6), .02); ride.strap(.7); }, cam: { at: () => rel(-2.2, 3.4, -11), look: () => rel(.8, 1.7, 8), mm: 23, hand: .5, f: 16, lag: 30 } },
      { t: 2.6, go() { snd('fall'); }, each(t) { const k = t / 2.6, p = OVER.clone().lerp(E, k ** .85 * .87); drive(p, Y + T * (1 - k) ** 1.3 + .05 * sin(t * 5), -.34 + .06 * sin(t * 4), .14 * sin(t * 2.7), .02); ride.strap(1.1 + .3 * sin(t * 23)); }, cam: { at: W(o.side, 1, 11.4).toArray(), look: () => rel(0, .8, 0), to: { at: W(o.side, 1, 10.8).toArray() }, mm: 24, hand: .5, f: 11, lag: 14 } },
      { t: 3.0, go() { act.dn = 0; }, each(t) { const N = 1.25, k = min(1, t / N), w = max(0, t - N), p = OVER.clone().lerp(E, .87 + .13 * k); p.y = E.y + (OVER.y - E.y) * .13 * (1 - k) ** 1.5 + (w ? abs(sin(w * 7)) * exp(-w * 3.4) * .45 : 0); drive(p, Y + .04 * sin(t * 5) * (1 - k), (1 - k) * -.30 + (w ? sin(w * 9) * .06 * exp(-w * 3) : 0), (1 - k) * .10 * sin(t * 9), k < 1 ? .02 : 0); ride.strap(k < 1 ? 1.1 - .5 * k : max(0, .5 - w * 1.4)); if (k < 1 && k > .35 && random() < .6) fx.puff(v(p.x + rnd(-1.5, 1.5), E.y + .1, p.z + rnd(-1.5, 1.5)), 1, o.dust, .5, 3, 1); if (!act.dn && k >= 1) { act.dn = 1; snd('slam', p, .6); snd('crate', p, .7); K.shake(.4); fx.puff(p.clone(), 16, o.dust, 1.1, 5, 1.3); } }, cam: { at: W(o.side, 1.1, 10.6).toArray(), look: () => rel(0, .8, 0), to: { at: W(o.side * .8, 1, 10.2).toArray() }, ease: 'lin', mm: 27, hand: .5, f: 8, lag: 11 } },
      { t: 3.3, card: [o.name, o.on || 'Muchelm'], go() { ride.off(); drive(E, Y); const h = put(); h.yaw = Y; h.st = 'ground'; h.lock = true; h.landT = 9; hob.on = true; hob.watch(null); hob.gesture('hips'); }, each() { drive(E, Y); }, cam: { at: () => W(S[4] * .7, 1.3, 8.6).toArray(), look: () => W(S[4] * .6, 1.5, .6).toArray(), to: { at: () => W(S[4] * .6, 2.1, 10.6).toArray(), look: () => W(S[4] * .4, 2.4, .6).toArray() }, ease: 'io', mm: 27, hand: .15, f: 9, focus: 'hob' } },
    ],
    end() { act.dn = undefined; K.G.clear = null; veil(0); ride.off(); hob.watch(null); hob.on = true; put().yaw = Y; LOUD(K); },
  };
};
for (const k in STOP) { OFF[k] = away(STOP[k]); IN[k] = down(STOP[k]); } OFF.dawn = OFF.quay; IN.dawn = IN.quay;   // in the morning the yard at Pell Quay is the same one
// the map, on the screen wherever he stands: the picture stays as it is, a rolled sheet comes up before it and unfurls to both sides. It stays wrinkled. Afterwards it rolls up again
// ready(): it is open, from now on one can pick
const OPENED = 1.15, AWAY = .5, FAR = .5;
export const unfold = (K, ready) => {
  const { snd, sm, R } = K, fine = !['low', 'least'].includes(R.qn), still = matchMedia('(prefers-reduced-motion:reduce)').matches, X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), mid = new THREE.Vector3(); let S = .5, T = 0, done = {}, paper, u, shut = null;
  const once = (k, t, f) => { if (T >= t && !done[k]) { done[k] = 1; f(); } };
  const step = (t, dt) => {
    T = t; const C = R.cam; C.updateMatrixWorld(); C.matrixWorld.extractBasis(X, Y, Z); const h = 2 * FAR * Math.tan(C.fov * PI / 360), w = h * C.aspect; S = min((C.aspect < 1 ? .86 : .80) * w / 1.10, .82 * h / .619) /* its wrinkles stand up towards the eye, which makes it a tenth larger */;
    // up: it has come up from below the picture, k: how far open
    let up = still ? 1 : 1 - (1 - min(1, t / .32)) ** 3, k = still ? 1 : 1 - (1 - max(0, min(1, (t - .22) / .75))) ** 2.6; const snap = still ? 0 : sm(.84, .92, t) * (1 - sm(.92, 1.12, t));
    if (shut) { shut.t += dt; const q = shut.t / AWAY; k = still ? 1 : 1 - sm(0, .66, q); up = still || shut.next ? 1 : 1 - sm(.55, 1, q) ** 1.5; }
    mid.copy(C.position).addScaledVector(Z, -FAR).addScaledVector(Y, -(1 - up) * (h * .5 + .42 * S)); u.uP.value.copy(mid); u.uK.value = k; u.uC.value = .75 * sm(.8, 1, k); u.uS.value = S; u.uW.value = OPEN - .10 * snap; u.uJ.value = snap * .6; u.uT.value = t; u.uF.value.set(X.x, Y.x, Z.x, X.y, Y.y, Z.y, X.z, Y.z, Z.z); u.uE.value = .74 / (R.exposure || .74);
    /* what lies behind it goes soft */ const b = shut ? min(1, k) : sm(.1, .9, t); R.lens = { z: FAR, n: 26 / max(.04, b), mm: 35 };
    if (!shut) { once('a', .02, () => snd('crumple', null, .6)); once('b', .22, () => snd('unroll')); once('c', .86, () => snd('fold2')); }
    else if (shut.next && (shut.t >= AWAY * .75 || still)) { /* the other sheet, already up */ paper.sheet(shut.next); shut = null; done = { a: 1 }; K.scene.film.t = .24; }
    else if (shut.t >= AWAY || still) { const f = shut.f; shut = null; paper.m.visible = false; f(); }
  };
  const OPEN = .75, this_ = {
    lines: [], light: [],
    start() { T = 0; done = {}; shut = null; veil(0); paper = makePaper(R, fine); paper.sheet(FILES[K.sheet = SPOT[K.G?.place] === 'sheen' ? 'sheen' : 'home']); u = paper.u; paper.m.visible = true; QUIET(K); K.ui.bars(false); K.music('calm'); step(0, 0); },
    // a press, or Skip: it is open at once
    press() { const f = K.scene.film; if (f.t < OPENED) f.t = OPENED; }, skip() { if (K.scene.film.t >= OPENED) return false; this.press(); return true; },
    // rolls it up again, then f
    roll(f) { if (!shut) { shut = { t: 0, f }; snd('unroll'); } },
    // rolls it up and unrolls another one: next is its file
    turn(next) { if (!shut) { shut = { t: 0, next }; snd('unroll'); } },
    // where a spot of the map stands in the world: x, y on the drawing, 1240 wide and 697.5 high
    spot(x, y, o) { return o.copy(mid).addScaledVector(X, (x / 1240 - .5) * 1.28 * .8595 * S).addScaledVector(Y, (.5 - y / 697.5) * .72 * .8595 * S).addScaledVector(Z, .047 * S); },
    // the same with the wrinkles: there the paper pulls the drawing up to 35 aside
    lies(x, y, o) { const p = lies(x / 1240, y / 697.5, OPEN); return o.copy(mid).addScaledVector(X, p[0] * S).addScaledVector(Y, p[1] * S).addScaledVector(Z, p[2] * S); },
    shots: [{ t: 1e6, each(t, dt = 0) { if (!paper) return; step(t, dt); if (paper && t >= OPENED && !shut && paper.m.visible) ready(this_); } }],
    end() { paper.drop(); paper = u = null; shut = null; R.lens = null; LOUD(K); },
  };
  return this_;
};
