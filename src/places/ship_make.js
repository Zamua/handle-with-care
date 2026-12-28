// How the great ship is drawn, and what is heard when something happens in it
import * as THREE from 'three'; import { join } from './ship/parts.js'; import { state } from './ship_rules.js'; import { liftPad } from '../gfx/liftpad.js';
export const env = { az: 180, el: 48, inside: true, sun: [.42, .52, .74], sunI: 1.5, zen: [.012, .020, .050], hor: [.030, .050, .095], haze: [.070, .076, .098], hazeSun: [.085, .072, .066], gnd: [.030, .022, .016], gi: [4.6, 4.2, 3.8], fog: [.0030, .012, 0, 0], air: 1, cloud: .2, stars: 1, exposure: 1.5, sat: 1.06, bloom: 1.4, rays: 0 };
export default function make(X) {
  const P = join(X), own = new Map(), A = new THREE.Matrix4(), d = new THREE.Vector3(); X.water().visible = false;
  for (const m of X.world().chunks) { const n = m.userData.own; if (!n) continue; m.updateMatrix(); (own.get(n) || own.set(n, []).get(n)).push({ m, base: m.matrix.clone(), box: m.userData.box.clone() }); }
  // a piece of the world that the game moves: M from where it was baked to where it is
  const move = (n, M, on = true) => { for (const o of own.get(n) || []) { o.m.visible = on; if (!on) continue; o.m.matrix.multiplyMatrices(M, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(M); } };
  return { ...P, move, leave() { X.water().visible = true; P.leave(); },
    on: { ...P.on, starts(e) { X.snd('beam', X.G.hero.pos); X.cam.hit(.4); P.on.starts?.(e); }, roomhome(e) { X.snd('slam', e.r.to); X.cam.hit(.5); X.fx.puff(e.r.to, 20, '#cbbfa8', .7, 5, .7); P.on.roomhome?.(e); }, mount(e) { X.snd('whoosh', X.G.hero.pos); P.on.mount?.(e); }, dashend(e) { X.snd('clack', X.G.hero.pos); P.on.dashend?.(e); } },
    tick(dt, G) { if (!G?.ship) return; for (const r of state(G).rooms) { d.subVectors(r.pos, r.to); move(r.id, A.makeTranslation(d.x, d.y, d.z)); } const l = G.lifts.find(l => l.id === 'room3'); if (l) move('room3', A.makeTranslation(0, l.m.pos.y - l.p0.y, 0)); for (const l of G.ship.lifts) { move(l.m.id.replace('e:', 'lift_'), A.makeTranslation(0, l.m.pos.y - l.p.y, 0)); if (!l.off && X.mode !== 'scene') liftPad(X, l, dt); } P.tick(dt, G); } };
}
