// Lamps that are not on yet. All lamplight of the town by night is baked into the corners and the air; this map of the town (one byte for two metres) says how much of it is there. The light runs out from a bolt like a wave, and stays
import * as THREE from 'three'; import { U } from './shaders.js';
const N = 192, SPEED = 26, EDGE = 9;
export class Dusk {
  // L: [id, [x0, x1, z0, z1], [x, z] where its light starts]
  constructor(L, box = [-215, -180, 130, 130]) {
    this.box = box; this.L = L; this.data = new Uint8Array(N * N); this.near = new Float32Array(N * N); this.own = new Int8Array(N * N); this.on = L.map(() => ({ r: -1, max: 0 })); const [x0, z0, x1, z1] = box;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = x0 + (i + .5) / N * (x1 - x0), z = z0 + (j + .5) / N * (z1 - z0), k = L.findIndex(([, b]) => x >= b[0] && x < b[1] && z >= b[2] && z < b[3]), q = j * N + i; this.own[q] = k; if (k < 0) continue; const d = this.near[q] = Math.hypot(x - L[k][2][0], z - L[k][2][1]); if (d > this.on[k].max) this.on[k].max = d; }
    const t = this.map = new THREE.DataTexture(this.data, N, N, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.day = U.uDusk.value; U.uDusk.value = t; U.uDuskBox.value.set(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)); U.uNight.value.set(.100, .126, .172);
  }
  index(id) { return this.L.findIndex(l => l[0] === id); }
  // now: as after loading, all at once
  light(id, now) { const o = this.on[this.index(id)]; if (!o || o.r >= 0 && !now) return; o.r = now ? o.max + EDGE : 0; this.dirty = true; }
  dark() { for (const o of this.on) o.r = -1; this.dirty = true; }
  // how much of the lamps is on here, for everything that is drawn without the map (halos, people)
  at(x, z) { const [x0, z0, x1, z1] = this.box, i = Math.floor((x - x0) / (x1 - x0) * N), j = Math.floor((z - z0) / (z1 - z0) * N); return i < 0 || j < 0 || i >= N || j >= N ? 0 : this.data[j * N + i] / 255; }
  step(dt) {
    let run = this.dirty; this.on.forEach(o => { if (o.r >= 0 && o.r < o.max + EDGE) { o.r += dt * SPEED * (1 + o.r * .02); run = true; } }); if (!run) return; this.dirty = false;
    for (let q = 0; q < N * N; q++) { const k = this.own[q]; if (k < 0) continue; const r = this.on[k].r; this.data[q] = r < 0 ? 0 : Math.min(1, Math.max(0, (r - this.near[q]) / EDGE)) * 255; } this.map.needsUpdate = true;
  }
  dispose() { this.map.dispose(); U.uDusk.value = this.day; U.uDuskBox.value.set(0, 0, 0, 0); U.uNight.value.set(0, 0, 0); }
}
