// How the second story begins, as two films. parcel: at Pell Quay, the morning after the first story, a parcel stands beside the van (src/main.js shows it there and plays this). arrive: they come down on Sheen, and the white robots take his old weapons (the rules of that: src/travel/trip.js)
// Both are one moving picture each: every shot flows on from the one before
import * as THREE from 'three'; import { Clock, lamps } from '../gfx/hobgfx.js'; import { second, white } from '../gfx/dye.js'; import { models } from '../gfx/model.js'; import { mat } from '../gfx/render.js'; import { COMMON } from '../gfx/shaders.js'; import { IN, veil } from '../travel/film.js'; import { ARMS } from '../sim/arms.js'; import { LINES } from './heap_story.js';
const { sin, cos, PI, min, max, abs, atan2, random, sqrt } = Math, V3 = THREE.Vector3, UP = new V3(0, 1, 0), FULL = new THREE.Vector3(1, 1, 1);
// where the parcel stands, and where he stands before it (Pell Quay's yard)
export const BOX = [-75.52, 8.02, 36.35]; const AT = [-76.5, 8.02, 38.05], TO = atan2(BOX[0] - AT[0], BOX[2] - AT[2]);
export class Parcel {
  constructor(X) { this.X = X; this.p = new X.Prop(X.R, 'parcel'); this.p.mesh.scale.setScalar(1.15); this.t = 0; this.jump = 0; }
  // lid: it has burst
  step(dt, on, shake = 0) { const m = this.p.mesh; this.p.on = on; if (!on) return; this.t += dt; const k = shake || max(0, sin(this.t * 1.1)) ** 24 * .6 /* it can't keep still */; m.position.set(BOX[0] + sin(this.t * 47) * .02 * k, BOX[1] + .02 + abs(sin(this.t * 19)) * .10 * k, BOX[2] + cos(this.t * 41) * .02 * k); m.rotation.set(sin(this.t * 31) * .06 * k, .5, cos(this.t * 27) * .07 * k); }
  dispose() { this.p.dispose(); }
}
// a white Dennis who flies by himself: only the bomb of the figure is drawn, in his own colours and with his own face
class Lone {
  constructor(X) { const B = this.B = new X.Body(X.R, 'hob'); Object.assign(B.mat.uniforms, white()); this.clock = new Clock(); this.clock.time = '7:00'; const f = models.hob.extra?.face || models.hob.face; this.q = new THREE.Mesh(new THREE.PlaneGeometry(2 * f[3], 2 * f[4]), lamps(this.clock.t, { value: 1 })); this.q.matrixAutoUpdate = false; this.q.frustumCulled = false; X.R.scene.add(this.q); this.r = models.hob.bones.find(b => b.n === 'dennis').r; this.fm = new THREE.Matrix4().makeTranslation(f[0] - this.r.x, f[1] - this.r.y, f[2] - .004 - this.r.z).multiply(new THREE.Matrix4().makeRotationY(PI)); this.p = new V3(); this.X = X; this.T = 0; this.w = new THREE.Matrix4(); this.on = false; }
  step(dt, yaw, tip = 0) { this.T += dt; const B = this.B, p = this.p; B.on = this.q.visible = this.on; if (!this.on) return; this.w.compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(tip, yaw + PI, 0, 'YXZ')), FULL); B.root.makeScale(1e-4, 1e-4, 1e-4).setPosition(p.x, p.y, p.z); B.b.dennis.loose = this.w; B.flush(); this.q.matrix.copy(this.w).multiply(this.fm); this.q.matrixWorldNeedsUpdate = true; this.clock.step(dt, this.T); }
  dispose() { this.B.dispose(); this.q.geometry.dispose(); this.q.material.dispose(); this.X.R.scene.remove(this.q); }
}
// an open box, of a floor and four sides. go(x, y, z, yaw): where its floor is
class Open {
  constructor(X, w = .8, h = .5) { this.L = [[0, 0, w, .04, w, 0], [0, -w / 2, w, h, .04, 1], [0, w / 2, w, h, .04, 1], [-w / 2, 0, .04, h, w, 1], [w / 2, 0, .04, h, w, 1]].map(([x, z, a, b, c]) => { const p = new X.Prop(X.R, 'parcel'); p.mesh.scale.set(a / .55, b / .55, c / .55); p.x = x; p.z = z; return p; }); this.p = new V3(); }
  go(x, y, z, yaw) { this.p.set(x, y, z); for (const q of this.L) { q.mesh.position.set(x + cos(yaw) * q.x + sin(yaw) * q.z, y, z - sin(yaw) * q.x + cos(yaw) * q.z); q.mesh.rotation.set(0, yaw, 0); } }
  set on(v) { for (const q of this.L) q.on = v; }
  dispose() { for (const q of this.L) q.dispose(); }
}
// the parcel once it has burst: its sides fly apart, turn over and stay lying flat. at(t): seconds since
class Sides {
  constructor(X) { this.L = [0, 1, 2, 3, 4, 5].map(i => { const p = new X.Prop(X.R, 'parcel'), a = .5 + i * 1.047; p.mesh.scale.set(1.05, .07, 1.05 - i % 2 * .35); p.on = false; const k = (1.7 + i * 37 % 5 * .32) * (sin(a) * sin(TO) + cos(a) * cos(TO) < -.4 ? .4 : 1) /* not into Hob */; return { p, a, vx: sin(a) * k, vz: cos(a) * k, vy: 4.2 + i * 29 % 7 * .28, w: 5 + i * 1.3 }; }); }
  at(t) { for (const o of this.L) { const end = o.end ??= (o.vy + sqrt(o.vy * o.vy + 17.1)) / 19 /* from .45 m up down to the floor */, u = min(t, end), m = o.p.mesh, y = .45 + o.vy * u - 9.5 * u * u, turn = Math.round(o.w * end / PI) * PI / end; o.p.on = t > 0; m.position.set(BOX[0] + o.vx * u, BOX[1] + max(.02, y), BOX[2] + o.vz * u); m.rotation.set(turn * u, o.a + u * 1.5, 0); if (t >= end && turn * end % (2 * PI) > 1) m.position.y += .04; } }
  set on(v) { for (const o of this.L) o.p.on = v; }
  dispose() { for (const o of this.L) o.p.dispose(); }
}
// a long slip of paper with a shopping list's worth of print on it. draw(points, across): along these points, across: the way its width goes
class Slip {
  constructor(X, w = .24, n = 40) { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f6f1e2'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#3a3a48'; for (let y = 8, i = 0; y < 250; y += 9, i++) { if (i % 9 === 0) { x.fillStyle = '#e0408c'; x.fillRect(12, y, 40, 5); x.fillStyle = '#3a3a48'; continue; } x.globalAlpha = .55; x.fillRect(8, y, 14 + (i * 13) % 20, 2); x.fillRect(48, y, 8, 2); x.globalAlpha = 1; }
    const t = this.t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; this.n = n; this.w = w; this.X = X; const G = this.G = new THREE.PlaneGeometry(1, 1, 1, n - 1); this.m = new THREE.Mesh(G, mat('out vec2 u; out float k; void main(){u=uv;k=normal.x;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', COMMON + 'uniform sampler2D uT; in vec2 u; in float k; out vec4 o; void main(){vec3 c=texture(uT,u).rgb;o=vec4(c*c*k,1.);}', { uniforms: { uT: { value: t } }, side: THREE.DoubleSide })); this.m.frustumCulled = false; this.m.matrixAutoUpdate = false; this.m.visible = false; X.R.scene.add(this.m); }
  draw(at, len, across) { this.m.visible = len > .05; if (!this.m.visible) return; const { position: P, uv: U, normal: N } = this.G.attributes, a = new V3(), b = new V3(); for (let i = 0; i < this.n; i++) { const s = len * i / (this.n - 1); at(s, a); at(s + .02, b); b.sub(a).normalize(); const lit = .62 + .30 * abs(b.x * across.z - b.z * across.x) /* lying: bright, hanging: in his shade */; for (const [j, k] of [[0, -.5], [1, .5]]) { P.setXYZ(i * 2 + j, a.x + across.x * this.w * k, a.y, a.z + across.z * this.w * k); U.setXY(i * 2 + j, j, (s - len) / .96); N.setXYZ(i * 2 + j, lit, 0, 0); } } P.needsUpdate = U.needsUpdate = N.needsUpdate = true; }
  dispose() { this.X.R.scene.remove(this.m); this.G.dispose(); this.m.material.dispose(); this.t.dispose(); }
}
const stand = (X, x, y, z, yaw) => { const h = X.G.hero; h.put(x, y, z, yaw); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; h.landT = 9; };
export const parcel = X => {
  const { snd, hob, fx, v, rnd, sm } = X; let lone = null, box = null, sides = null, burst = 0; const P = v(...BOX), M = v((BOX[0] + AT[0]) / 2, 8.02, (BOX[2] + AT[2]) / 2), dx = sin(TO), dz = cos(TO), W = (a, y, f) => [M.x + dz * -a + dx * f, 8.02 + y, M.z + dx * a + dz * f]; // a: to his left, f: on towards the parcel
  const two = () => lone ? lone.p : hob.B.at('dennis', v()), face = { at: () => { const p = two(); return [p.x - dx * 1.1, p.y + .5, p.z - dz * 1.1]; }, col: '#fff0d8', r: 4, k: .9 };
  const fly = (t, dt) => { const k = min(1, t / .9), e = 1 - (1 - k) ** 3; lone.on = true; lone.p.set(P.x - dx * .1 * e, 8.4 + 1.02 * e + .05 * sin(X.T * 2.6) * k, P.z - dz * .1 * e); lone.step(dt, TO + PI + (1 - e) * 7, 0); for (let i = 0; i < 2; i++) fx.p({ x: lone.p.x + rnd(-.03, .03), y: lone.p.y - .22, z: lone.p.z + rnd(-.03, .03), vx: rnd(-.3, .3), vy: -rnd(1.5, 3), vz: rnd(-.3, .3), life: rnd(.08, .2), s0: .13, s1: .02, c: [.2, .8, 1], k: 3, kind: 0 }); fx.lamp(lone.p, '#4fdcff', 3, .7, .06); };
  let since = 0; const on = f => (t, dt = 0) => { since += dt; box.step(dt, !burst); if (burst) { fly(since, dt); sides.at(since); } f?.(t, dt); };
  return {
    lines: LINES.parcel, light: [],
    start() { X.G.quiet = true; X.music('calm'); stand(X, ...AT, TO); hob.on = true; hob.watch(P); lone = new Lone(X); box = X.parcelBox ?? new Parcel(X); sides = new Sides(X); burst = since = 0; (X.act.at ??= {}).dennis2 = o => o.copy(two()); },
    shots: [
      { say: 0, pre: .5, post: .3, each: on(), cam: { at: W(-2.5, 1.7, -1.3), look: W(0, .75, .5), to: { at: W(-2.2, 1.45, .1) }, ease: 'lin', mm: 30, hand: .25, f: 6 }, do: [[.1, () => hob.clock.set('happy', 4)]] },
      { say: 1, pre: .2, post: .2, flow: 1.4, each: on(), cam: { at: W(-1.5, 1.15, 1.5), look: ['hob', 0, -.12, 0], mm: 38, hand: .2, f: 4 }, do: [[.3, () => hob.gesture('open')]] },
      { t: 2.3, flow: 1.0, each: on((t, dt) => { if (t < 1.1) box.step(0, true, sm(0, 1, t) * 1.6); }), cam: { at: W(-2.2, 1.35, -.9), look: W(0, 1.0, .9), mm: 30, hand: .35, f: 6 }, do: [[.1, () => snd('crate', P, .5)], [.6, () => snd('crate', P, .7)], [1.1, () => { burst = 1; since = 0; box.step(0, false); snd('boom', P, .5); snd('high', P); X.shake(.45); fx.puff(P.clone().setY(8.4), 9, '#e8dcc2', .5, 3, .8); hob.gesture('startle'); hob.clock.set('talk', .5); }]] },
      { say: 2, pre: .1, post: .3, flow: 1.0, light: [face], each: on(t => { if (t > .1) lone.clock.set(sin(t * 3) > -.4 ? 'talk' : 'happy', .2); }), cam: { at: () => { const p = lone.p; return [p.x - dx * 1.15 + dz * -.55, 9.45, p.z - dz * 1.15 + dx * .55]; }, look: () => [P.x, 9.36, P.z], to: { at: () => [P.x - dx * .95 + dz * -.35, 9.42, P.z - dz * .95 + dx * .35] }, ease: 'lin', mm: 40, hand: .2, f: 4 } },
      { say: 3, pre: .3, post: .8, flow: 1.1, each: on(), cam: { at: W(-1.2, 1.35, 1.35), look: ['hob', 0, -.04, 0], to: { at: W(-1.0, 1.3, 1.15) }, ease: 'lin', mm: 40, hand: .2, f: 4 }, do: [[.1, () => { hob.watch(two()); hob.clock.set('talk', .4); }]] },
      { t: 1.0, flow: .8, each: on(t => veil(sm(.1, .9, t))), cam: { at: W(-1.4, 2.2, 1.6), look: ['hob', 0, .2, 0], mm: 34, hand: .2, f: 5 } },
      // the next morning the white one is on his back
      { say: 4, pre: 1.6, post: .4, card: ['The next morning', 'Pell Quay'], go() { lone.on = false; lone.step(0, 0); burst = 0; sides.on = false; box.step(0, false); second(true); hob.clock.time = '7:00'; stand(X, -76.2, 8.02, 38.2, -2.2); hob.watch(null); X.cut?.(); }, each: t => { veil(1 - sm(.2, 1.3, t)); X.G.hero.yaw = -2.2 + .9 * sin(max(0, t - 1.2) * 1.5); }, cam: { at: [-79.0, 9.9, 34.0], look: ['hob', 0, 0, 0], to: { at: [-78.2, 9.5, 35.6] }, ease: 'io', mm: 32, hand: .2, f: 6 } },
      { say: 5, pre: .2, post: .4, flow: 1.2, go() { X.act.turn = { from: X.G.hero.yaw, to: -2.4, t: 0, d: .7 }; }, each: t => { if (t > .2) hob.clock.set('talk', .15); }, cam: { at: () => { const h = X.G.hero; return [h.pos.x + sin(h.yaw + .55) * 1.8, 9.24, h.pos.z + cos(h.yaw + .55) * 1.8]; }, look: () => { const h = X.G.hero; return [h.pos.x + cos(h.yaw) * .13, 9.12, h.pos.z - sin(h.yaw) * .13]; }, mm: 42, hand: .2, f: 4 } },
      { say: 6, pre: .2, post: .2, flow: .8, mood: 'wide', do: [[.2, () => hob.gesture('startle')]], cam: { at: () => { const h = X.G.hero; return [h.pos.x + sin(h.yaw - .3) * 1.8, 9.26, h.pos.z + cos(h.yaw - .3) * 1.8]; }, look: ['hob', 0, -.1, 0], mm: 42, hand: .25, f: 4 } },
      { say: 7, pre: .2, post: .3, flow: .9, each: t => { if (t > .2) hob.clock.set('talk', .15); }, cam: { at: () => { const h = X.G.hero; return [h.pos.x + sin(h.yaw + .5) * 1.75, 9.2, h.pos.z + cos(h.yaw + .5) * 1.75]; }, look: () => { const h = X.G.hero; return [h.pos.x + cos(h.yaw) * .13, 9.14, h.pos.z - sin(h.yaw) * .13]; }, mm: 42, hand: .2, f: 4 } },
      { say: 8, pre: .3, post: .7, flow: 1.0, mood: 'ok', do: [[.1, () => hob.gesture('nod')]], cam: { at: () => { const h = X.G.hero; return [h.pos.x + sin(h.yaw - .15) * 2.5, 9.1, h.pos.z + cos(h.yaw - .15) * 2.5]; }, look: ['hob', 0, -.05, 0], mm: 36, hand: .2, f: 5 } },
    ],
    end() { veil(0); lone?.dispose(); lone = null; box?.dispose(); sides?.dispose(); sides = null; X.parcelBox = null; box = null; second(true); hob.clock.time = '7:00'; hob.watch(null); X.G.quiet = false; delete X.act.at?.dennis2; X.G.hero.lock = false; },
  };
};
// ---- Sheen. They land, two tall white robots are there at once with a box and a very long receipt
export const arrive = X => {
  const L = IN.heap(X), { snd, hob, fx, v, rnd, sm } = X, H = () => X.G.hero, ROB = []; let box = null, slip = null, guns = [], P0, F, S, paper = 0; const side = new V3();
  // w(a, f): a to Hob's left, f before him. y over his feet
  const w = (a, y, f) => [P0.x + F.z * a + F.x * f, P0.y + y, P0.z - F.x * a + F.z * f], put = (r, a, f, yaw, run = 0) => { const [x, , z] = w(a, 0, f); r.vel.set(0, 0, 0); if (run) r.vel.set(sin(yaw) * run, 0, cos(yaw) * run); r.pos.set(x, X.G.ph.floor(x, P0.y + 1.5, z, 4)?.p.y ?? P0.y, z); r.yaw = yaw; r.st = run ? 'move' : 'alert'; r.mid?.copy(r.pos).setY(r.pos.y + 1.1); };
  const mouth = (i, o) => o.copy(ROB[i].pos).setY(ROB[i].pos.y + 1.86), who = i => () => { const p = ROB[i].pos; return [p.x, p.y + 1.80, p.z]; }, from = (a, y, f) => () => w(a, y, f);
  const come = t => { const k = min(1, t / 1.5); put(ROB[0], -.55, 6 - 3.9 * k, S + PI, k < 1 ? 2.6 : 0); put(ROB[1], .95, 6.8 - 4.4 * k, S + PI, k < 1 ? 2.9 : 0); box.go(...w(.95, k < 1 ? .85 : .85 - .82 * sm(1.5, 1.9, t), 6.4 - 4.5 * k), S); };
  // out of its hand, down to the floor and on towards Hob in little waves
  const hand = v(), strip = () => { const p = ROB[0].pos; (X.foes.get(ROB[0])?.B.at('handR', hand) ?? hand.set(p.x - F.x * .55, p.y + 1.1, p.z - F.z * .55)); const H0 = max(.2, hand.y - p.y - .05); slip.draw((s, o) => { const q = max(0, s - H0); return o.set(hand.x - F.x * q + F.z * .08 * sin(q * 4), p.y + (q ? .05 + .06 * abs(sin(q * 4.5)) : H0 + .05 - s), hand.z - F.z * q - F.x * .08 * sin(q * 4)); }, paper, side); };
  // one after the other they jump out of his bag into the box
  // slowly enough to see which: this is why he has none of them here
  const EACH = .62, FLY = 1.05, hop = t => guns.forEach((g, i) => { const u = (t - .35 - i * EACH) / FLY; g.on = u > 0 && u < 1; if (!g.on) { if (u >= 1 && !g.in) { g.in = 1; snd('crate', box.p, .5); } return; } if (!g.out) { g.out = 1; snd('whoosh', P0, .7); if (i % 2 === 0) hob.gesture(i ? 'startle' : 'both'); } const a = v(...w(.1, 1.05, .1)), b = box.p, e = u * u * (3 - 2 * u) * .4 + u * .6; g.mesh.position.set(a.x + (b.x - a.x) * e, a.y + (b.y + .25 - a.y) * e + 3.4 * u * (1 - u), a.z + (b.z - a.z) * e); g.mesh.rotation.set(.3 * sin(u * 5), S + PI / 2 + u * 4, .5 * sin(u * 6)); });
  const mine = [
    { say: 0, pre: 1.5, post: .3, flow: 1.2, go() { const b = P0.clone(); H().yaw = S; hob.watch(null); for (const r of ROB) r.gone = false; box.on = true; snd('boots', b, .5); }, each: t => { come(t); hob.watch(v(...who(0)())); }, cam: { at: from(2.6, 1.5, 1.0), look: from(-.2, 1.25, 1.7), to: { at: from(2.3, 1.45, .7) }, ease: 'lin', mm: 27, hand: .25, f: 7 } },
    { say: 1, pre: 1.5, post: 2.9, flow: 1.1, mood: 'wide', each: t => { come(9); hop(t); hob.watch(guns.find(g => g.on)?.mesh.position ?? box.p); }, do: [[.1, () => hob.gesture('startle')]], cam: { at: from(3.3, 1.75, .2), look: from(.25, 1.0, 1.0), to: { at: from(3.0, 1.6, .5) }, ease: 'lin', mm: 27, hand: .2, f: 7 } },
    { say: 2, pre: .2, post: .6, flow: .9, each: t => { hop(9); paper = 3.4 * sm(1.6, 4.2, t); strip(); }, do: [[1.6, () => { snd('till'); }], [2.3, () => snd('unroll')]], cam: { at: from(2.0, 1.35, -.5), look: from(.4, 1.15, 1.9), mm: 32, hand: .2, f: 6 } },
    { say: 3, pre: .2, post: .2, flow: .8, go() { hob.hold('crank'); }, each: t => { strip(); put(ROB[0], -.5, 2.1 - .75 * sm(0, .8, t), S + PI, t < .8 ? .9 : 0); }, cam: { at: from(1.9, 1.55, .3), look: from(.1, 1.3, 1.2), mm: 34, hand: .2, f: 5 } },
    { say: 4, pre: .2, post: .5, flow: .7, mood: 'grim', each: t => { put(ROB[0], -.55, 1.35 + .9 * sm(.2, .7, t), S + PI, t > .2 && t < .7 ? -1.6 : 0); paper = max(0, paper - .1); strip(); }, do: [[.1, () => { hob.gesture('nod'); snd('tink', P0); }]], cam: { at: from(.3, 1.15, 1.75), look: ['hob', 0, -.12, 0], mm: 38, hand: .2, f: 4 } },
    { say: 5, pre: 1.2, post: .3, flow: 1.0, go() { paper = 0; strip(); snd('boots', P0, .5); hob.watch(null); }, each: t => { const s = t * 3.2; put(ROB[0], -.7, 2.25 + s, S, 3.2); put(ROB[1], .95, 2.4 + s, S, 3.2); box.go(...w(.95, .85, 2.85 + s), S); if (t > 1.2) hob.clock.set('talk', .15); }, cam: { at: from(.9, 1.55, -2.2), look: from(-.1, 1.2, 3), to: { at: from(1.0, 1.45, -1.5) }, ease: 'lin', mm: 28, hand: .25, f: 9 } },
    { say: 6, pre: .2, post: .4, flow: 1.0, each: t => { const s = 9 + t * 3.2; put(ROB[0], -.7, 2.25 + s, S, 3.2); put(ROB[1], .95, 2.4 + s, S, 3.2); box.go(...w(.95, .85, 2.85 + s), S); }, cam: { at: from(1.0, 1.2, 1.7), look: ['hob', 0, -.08, 0], mm: 36, hand: .2, f: 4 } },
    { t: 1.6, flow: .3, cam: { at: from(.9, 1.4, 1.2), look: ['hob', 0, -.05, 0], to: {}, mm: 36, hand: .2, f: 5, play: 1 } },
  ];
  return {
    lines: LINES.arrive, light: [],
    start() { L.start(); X.act.at ??= {}; X.act.at.valet = o => mouth(0, o); P0 = H().pos.clone(); S = X.stage.vanYaw; F = v(sin(S), 0, cos(S)); side.set(F.z, 0, -F.x); slip = new Slip(X); for (let i = 0; i < 2; i++) { const f = X.G.spawnAt('valet', P0.x, P0.y - 40, P0.z, undefined, S); f.drop = false; f.guest = true; ROB[i] = f; f.pos.y = P0.y - 40; } box = new Open(X); box.on = false; guns = Object.keys(X.G.kept).filter(k => ARMS[k] && X.models[ARMS[k].model]).slice(0, 5).map(k => { const g = new X.Prop(X.R, ARMS[k].model); g.on = false; return g; }); paper = 0; },
    shots: [...L.shots, ...mine],
    end() { L.end(); H().yaw = S; for (const f of ROB) { f.gone = true; X.G.emit('gone', { f }); } X.G.foes = X.G.foes.filter(f => !f.gone); ROB.length = 0; box?.dispose(); box = null; slip?.dispose(); slip = null; for (const g of guns) g.dispose(); guns = []; delete X.act.at?.valet; hob.watch(null); X.G.quiet = false; X.begin(); X.store(); },
  };
};
