// The landing on Sheen: two tall white robots are there at once with a box for everything old. What comes before it: heap_open.js
import * as THREE from 'three'; import { IN } from '../travel/film.js'; import { LINES } from './heap_story.js';
const { sin, cos, PI, min } = Math, V3 = THREE.Vector3;
// an open box, of a floor and four sides. go(x, y, z, yaw): where its floor is
class Open {
  constructor(X, w = .8, h = .5) { this.L = [[0, 0, w, .04, w, 0], [0, -w / 2, w, h, .04, 1], [0, w / 2, w, h, .04, 1], [-w / 2, 0, .04, h, w, 1], [w / 2, 0, .04, h, w, 1]].map(([x, z, a, b, c]) => { const p = new X.Prop(X.R, 'parcel'); p.mesh.scale.set(a / .55, b / .55, c / .55); p.x = x; p.z = z; return p; }); this.p = new V3(); }
  go(x, y, z, yaw) { this.p.set(x, y, z); for (const q of this.L) { q.mesh.position.set(x + cos(yaw) * q.x + sin(yaw) * q.z, y, z - sin(yaw) * q.x + cos(yaw) * q.z); q.mesh.rotation.set(0, yaw, 0); } }
  set on(v) { for (const q of this.L) q.on = v; }
  dispose() { for (const q of this.L) q.dispose(); }
}
export const arrive = X => {
  const L = IN.heap(X), { snd, hob, fx, v, rnd, sm } = X, H = () => X.G.hero, ROB = []; let box = null, P0, F, S;
  // w(a, f): a to Hob's left, f before him. y over his feet
  const w = (a, y, f) => [P0.x + F.z * a + F.x * f, P0.y + y, P0.z - F.x * a + F.z * f], put = (r, a, f, yaw, run = 0) => { const [x, , z] = w(a, 0, f); r.vel.set(0, 0, 0); if (run) r.vel.set(sin(yaw) * run, 0, cos(yaw) * run); r.pos.set(x, X.G.ph.floor(x, P0.y + 1.5, z, 4)?.p.y ?? P0.y, z); r.yaw = yaw; r.st = run ? 'move' : 'alert'; r.mid?.copy(r.pos).setY(r.pos.y + 1.1); };
  const mouth = (i, o) => o.copy(ROB[i].pos).setY(ROB[i].pos.y + 1.86), who = i => () => { const p = ROB[i].pos; return [p.x, p.y + 1.80, p.z]; }, from = (a, y, f) => () => w(a, y, f);
  const come = t => { const k = min(1, t / 1.5); put(ROB[0], -.55, 6 - 3.9 * k, S + PI, k < 1 ? 2.6 : 0); put(ROB[1], .95, 6.8 - 4.4 * k, S + PI, k < 1 ? 2.9 : 0); box.go(...w(.95, k < 1 ? .85 : .85 - .82 * sm(1.5, 1.9, t), 6.4 - 4.5 * k), S); };
  const mine = [
    { say: 0, pre: 1.5, post: .3, flow: 1.2, go() { const b = P0.clone(); H().yaw = S; hob.watch(null); for (const r of ROB) r.gone = false; box.on = true; snd('boots', b, .5); }, each: t => { come(t); hob.watch(v(...who(0)())); }, cam: { at: from(2.6, 1.5, 1.0), look: from(-.2, 1.25, 1.7), to: { at: from(2.3, 1.45, .7) }, ease: 'lin', mm: 27, hand: .25, f: 7 } },
    { say: 1, pre: .5, post: .2, flow: 1.1, go() { hob.hold('crank'); }, each: t => { come(9); put(ROB[0], -.5, 2.1 - .75 * sm(0, .8, t), S + PI, t < .8 ? .9 : 0); }, cam: { at: from(1.9, 1.55, .3), look: from(.1, 1.3, 1.2), mm: 34, hand: .2, f: 5 } },
    { say: 2, pre: .2, post: .5, flow: .7, mood: 'grim', each: t => { put(ROB[0], -.55, 1.35 + .9 * sm(.2, .7, t), S + PI, t > .2 && t < .7 ? -1.6 : 0);  }, do: [[.1, () => { hob.gesture('nod'); snd('tink', P0); }]], cam: { at: from(.3, 1.15, 1.75), look: ['hob', 0, -.12, 0], mm: 38, hand: .2, f: 4 } },
    { say: 3, pre: 1.2, post: .3, flow: 1.0, go() { snd('boots', P0, .5); hob.watch(null); }, each: t => { const s = t * 3.2; put(ROB[0], -.7, 2.25 + s, S, 3.2); put(ROB[1], .95, 2.4 + s, S, 3.2); box.go(...w(.95, .85, 2.85 + s), S); if (t > 1.2) hob.clock.set('talk', .15); }, cam: { at: from(.9, 1.55, -2.2), look: from(-.1, 1.2, 3), to: { at: from(1.0, 1.45, -1.5) }, ease: 'lin', mm: 28, hand: .25, f: 9 } },
    { say: 4, pre: .2, post: .4, flow: 1.0, each: t => { const s = 9 + t * 3.2; put(ROB[0], -.7, 2.25 + s, S, 3.2); put(ROB[1], .95, 2.4 + s, S, 3.2); box.go(...w(.95, .85, 2.85 + s), S); }, cam: { at: from(1.0, 1.2, 1.7), look: ['hob', 0, -.08, 0], mm: 36, hand: .2, f: 4 } },
    { t: 1.6, flow: .3, cam: { at: from(.9, 1.4, 1.2), look: ['hob', 0, -.05, 0], to: {}, mm: 36, hand: .2, f: 5, play: 1 } },
  ];
  return {
    lines: LINES.arrive, light: [],
    start() { L.start(); X.act.at ??= {}; X.act.at.valet = o => mouth(0, o); P0 = H().pos.clone(); S = X.stage.vanYaw; F = v(sin(S), 0, cos(S)); for (let i = 0; i < 2; i++) { const f = X.G.spawnAt('valet', P0.x, P0.y - 40, P0.z, undefined, S); f.drop = false; f.guest = true; ROB[i] = f; f.pos.y = P0.y - 40; } box = new Open(X); box.on = false; },
    shots: [...L.shots, ...mine],
    end() { L.end(); H().yaw = S; for (const f of ROB) { f.gone = true; X.G.emit('gone', { f }); } X.G.foes = X.G.foes.filter(f => !f.gone); ROB.length = 0; box?.dispose(); box = null; delete X.act.at?.valet; hob.watch(null); X.G.quiet = false; X.begin(); X.store(); },
  };
};
