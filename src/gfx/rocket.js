// The rocket board: the hoverboard with Dennis bolted to its tail. It hangs on Hob's back as one thing with him, and jumps under his feet when he wants to ride. Dennis stays the bone of Hob's body he always was, so his face, his voice and his motor need nothing new: only where he is comes from here
import { deck } from './dye.js';
import * as THREE from 'three'; import { sm, damp } from './pose.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, { sin, max, min, PI } = Math, v = (x, y, z) => new V3(x, y, z);
// size: how big the board is on his back, off: how much further out Dennis hangs there, roll: how far the nose leans to his left shoulder, lean: how far it leans away from his head
// at: Dennis's middle seen from the deck (y: over it, z: to the nose), in metres; tip: his nose a little down, so that his fins clear the tail
export const HANG = { size: .56, off: .17, roll: .9, up: .5, flat: 1.35, lean: -.4, leanup: -.5, at: v(0, .185, -.27), tip: 0 }, RIDE = { size: 1, at: v(0, .215, -.565), tip: .10 }, TIME = { feet: .24, back: .32 }, RING = [.44, -.045];
// the deck as a row of balls, for his gills to keep off
export const FLAT = []; for (let z = -.15; z < .80; z += .10) for (const x of [-.13, 0, .13]) FLAT.push({ c: v(x, -.03 + (z > .46 ? .13 * ((z - .46) / .32) ** 1.8 : 0), z), r: .085 });
// Dennis and his flame as he lies on the board under Hob's feet, for Hob's tail to keep off
export const HOT = []; for (let z = -.32; z > -1.35; z -= .10) HOT.push({ c: v(0, .215, z), r: z > -.38 ? .10 : z > -.82 ? .155 : .12 });
// Dennis on the board: his nose to the board's nose, his face up
const LAY = (tip, o) => o.setFromAxisAngle(v(1, 0, 0), PI / 2 + tip), MID = v(0, 0, -.122);
const a = v(0, 0, 0), b = v(0, 0, 0), s = v(1, 1, 1), q = new Q4(), qa = new Q4(), M = new M4(), N = new M4(), one = v(1, 1, 1), N1 = new Q4();
export class Rocket {
  constructor(hob, Gear) { this.hob = hob; this.W = { deck: new Gear(hob.R, 'rk_deck', 1), ring: new Gear(hob.R, 'rk_ring', 2), dock: new Gear(hob.R, 'rk_dock', 1) }; this.P = v(0, 0, 0); this.Q = new Q4(); this.at = HANG.at.clone(); this.size = HANG.size; this.tip = 0; this.k = 1; this.mode = null; this.fold = 1; this.boost = 0; this.p0 = v(0, 0, 0); this.q0 = new Q4(); this.on = true; this.stand = new M4(); this.way = 1; this.home = v(0, 0, -.12); }
  get back() { return this.mode === 'back'; }
  // mode: back, feet or null, for the next picture. now: without the way there
  set(mode, now) { if (mode === this.mode) return; const far = !this.mode || !mode || now; if (!far) { this.p0.copy(this.hob.B.root.elements ? a.copy(this.P).applyMatrix4(N.copy(this.hob.B.root).invert()) : this.P); this.q0.copy(this.Q).premultiply(q.setFromRotationMatrix(this.hob.B.root).invert()); this.s0 = this.size; this.y0 = this.at.clone(); this.t0 = this.tip; } this.mode = mode; this.k = far ? 1 : 0; if (!mode) this.hob.b.dennis.loose = null; }
  // a scene cuts to a close shot of the two (on) or away from it, and it has to be right in that very picture
  close(on) { if (on === !!this.over) return; this.over = on; if (this.mode === (on ? 'feet' : 'back')) this.set(on ? 'back' : 'feet', true); }
  // while his body is posed, before the bones are worked out. chest: where his chest is and how it is turned; root: he himself
  pose(dt, chest, root, size) {
    const B = this.hob.b.dennis, back = this.back; if (!this.mode) return; const T = back ? HANG : RIDE; this.fold = damp(this.fold, back ? 1 : 0, 12, dt); if (this.k < 1) this.k = min(1, this.k + dt / (back && this.p0.z > .6 ? .5 : TIME[this.mode]));
    if (back) { this.o1 = (this.o1 || v(0, 0, 0)).copy(B.o); this.q1 = (this.q1 || new Q4()).copy(B.q); } if (back && this.k >= 1) { B.loose = null; this.at.copy(T.at); this.size = T.size * size; this.tip = 0; return; }
    // a scene: the board lies somewhere (this.stand), and Dennis comes over to it from Hob's back. way: 0 there, 1 here
    if (this.mode === 'stand') { this.k = 1; this.fold = 0; this.P.setFromMatrixPosition(this.stand); this.Q.setFromRotationMatrix(this.stand); this.size = size; this.tip = T.tip; this.at.copy(T.at); const w = this.way, e = sm(0, 1, w); qa.copy(this.Q).multiply(LAY(T.tip, q)); a.copy(T.at).applyQuaternion(this.Q).multiplyScalar(size).add(this.P).sub(b.copy(MID).applyQuaternion(qa).multiplyScalar(size)); if (w < 1) { b.copy(B.l).add(this.home).multiplyScalar(size).applyQuaternion(chest[1]).add(chest[0]); a.lerp(b, 1 - e); a.y += sin(e * PI) * 1.1; qa.slerp(N1.copy(chest[1]), 1 - sm(.45, 1, w)); } (B.loose ??= new M4()).compose(a, qa, s.setScalar(size)); s.set(1, 1, 1); return; }
    // where it is to go
    if (back) { qa.copy(chest[1]).multiply(B.q); a.copy(B.l).add(B.o).multiplyScalar(size).applyQuaternion(chest[1]).add(chest[0]); this.from(a, qa, T, size); } else { this.P.setFromMatrixPosition(root); this.Q.setFromRotationMatrix(root); }
    const k = sm(0, 1, this.k), h = sin(k * PI), at = this.at; if (this.k < 1) { b.copy(this.p0).applyMatrix4(root); this.P.lerp(b, 1 - k); this.P.y += h * (back ? .30 : .12); a.setFromMatrixPosition(root); b.set(0, 0, -1).applyQuaternion(q.setFromRotationMatrix(root)); this.P.addScaledVector(b, h * .30); if (back && this.p0.z > .6) { b.set(this.side ?? 1, .25, 0).applyQuaternion(q.setFromRotationMatrix(root)); this.P.addScaledVector(b, h * 1.05); } /* from in front of him it goes round his side, not through him */ qa.setFromRotationMatrix(root).multiply(this.q0); this.Q.slerp(qa, 1 - k); this.size = this.s0 + (T.size * size - this.s0) * k; at.copy(this.y0).lerp(T.at, k); this.tip = this.t0 + (T.tip - this.t0) * k; } else { this.size = T.size * size; at.copy(T.at); this.tip = T.tip; }
    qa.copy(this.Q).multiply(LAY(this.tip, q)); a.copy(at).applyQuaternion(this.Q).multiplyScalar(size).add(this.P); b.copy(MID).applyQuaternion(qa).multiplyScalar(size); a.sub(b); (B.loose ??= new M4()).compose(a, qa, s.setScalar(size)); s.set(1, 1, 1);
  }
  // the board from where Dennis hangs: p his bone, w how he is turned
  from(p, w, T, size) { this.Q.copy(w).multiply(LAY(T.tip, q).invert()); this.P.copy(MID).applyQuaternion(w).multiplyScalar(size).add(p).sub(b.copy(T.at).applyQuaternion(this.Q).multiplyScalar(size)); }
  dispose() { this.set(null); for (const n in this.W) this.W[n].dispose(); }
  // his body was worked out in the frame of the wall he stands on and has just been laid into the world: the board goes with it
  moved(M, Q) { if (!this.mode || !this.drew) return; this.P.applyMatrix4(M); this.Q.premultiply(Q); this.draw(...this.drew); }
  // once the bones are where they are. show: is he drawn at all
  draw(show, size = 1) {
    const { W } = this; this.drew = [show, size]; for (const n in W) W[n].begin(); deck(W.deck); if (this.mode && show && this.on) {
      if (this.back && this.k >= 1) { const C = this.hob.b.chest.w; q.setFromRotationMatrix(M.extractRotation(C)); a.copy(this.hob.b.dennis.l).add(this.o1).applyMatrix4(C); qa.copy(q).multiply(this.q1); this.from(a, qa, HANG, size); } this.seen = true;
      M.compose(this.P, this.Q, s.setScalar(this.size)); W.deck.add(M, 1, 1, 1, 2); const f = 1 - .80 * this.fold; for (const z of [RING[0], -RING[0]]) W.ring.add(N.compose(a.set(0, RING[1], z), q.identity(), b.set(1, f, 1)).premultiply(M), 1, 1, 1, 2);
      qa.copy(this.Q).multiply(LAY(this.tip, q)); a.copy(this.at).multiplyScalar(size).applyQuaternion(this.Q).add(this.P); W.dock.add(M.compose(a, qa, s.setScalar(size))); s.set(1, 1, 1);
    } for (const n in W) W[n].end();
  }
}
