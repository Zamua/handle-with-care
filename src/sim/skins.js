// A net under all places: many walls are two thin skins with a hollow between them, and whoever gets pushed through one skin can't leave. When he pushes the stick for some seconds and all that time stands in a slot too narrow for a street,
// the parachute sets him down where he last stood in the open. With a way of more than 3 m still open it waits longer, that is mostly just a corner. Only what is built counts, not crates, lifts or people
import * as THREE from 'three';
const NET = { every: 10, sec: 4, far: 3, slow: 8, wide: 1.5, near: .9, walls: 5, open: 2, on: 8 }, D = [...Array(8)].map((_, i) => new THREE.Vector3(Math.sin(i * Math.PI / 4), 0, Math.cos(i * Math.PI / 4))), o = new THREE.Vector3();
export class Net {
  constructor(G) { this.G = G; this.n = 0; this.t = 0; this.at = new THREE.Vector3(); this.good = null; this.yaw = 0; this.hits = 0; }
  // how many of eight ways are blocked, and whether two of them face each other closely
  look() { const H = this.G.hero; o.copy(H.pos); o.y += .9; const L = D.map(d => this.G.ph.ray(o, d, NET.far, true)?.d ?? 9); return { n: L.filter(d => d < NET.near).length, slot: [0, 1, 2, 3].some(i => L[i] + L[i + 4] < NET.wide), out: L.some(d => d > NET.far) }; }
  step(dt, I) {
    const G = this.G, H = G.hero; if (H.lost || H.chute || H.lock || H.dead || H.board || H.seat || H.tilt || H.cling || H.hook || H.rail || H.turn || G.held_ || (H.wind ?? null) !== null) { this.t = 0; return; }
    const push = Math.hypot(I.x || 0, I.z || 0) > .3 || I.jump; if (push) this.t += dt; if (++this.n % NET.every) return;
    const { n, slot, out } = this.look(); if (n <= NET.open && H.st === 'ground' && !H.gnd?.mover) { (this.good ??= H.pos.clone()).copy(H.pos); this.yaw = H.yaw; }
    if (n <= NET.open || this.at.distanceTo(H.pos) > NET.on) { this.t = 0; this.at.copy(H.pos); return; } if (n < NET.walls || !slot) { this.t = Math.max(0, this.t - .25); return; }
    if (this.t < (out ? NET.slow : NET.sec)) return; this.t = 0; this.hits++; G.pit = null; if (this.good) { H.safe.copy(this.good); H.safeYaw = this.yaw; } G.lose(null, { free: true, stay: true });
  }
}
