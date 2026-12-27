// The Shaker: two long arms and no head. It picks up what it finds and shakes it, to hear whether anything is inside: crates, Hob. It can't see. It goes after noise, so a thrown wrench sends it the other way
import * as THREE from 'three'; import { turn, wrap } from '../../sim/hero.js'; import { drawShaker } from '../../gfx/shaker.js'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, atan2, PI, random } = Math, a = new V3(), rnd = (x, y) => x + random() * (y - x), sm = (x, y, q) => { q = min(1, max(0, (q - x) / (y - x))); return q * q * (3 - 2 * q); };
export const T = { wind: .72, grab: .26, shake: 2.6, rest: 1.25, near: 2.9, wriggle: 5 };
// where it holds him, seen from between its feet: it shakes, stops, puts him to its ear, shakes again. s: seconds since it has him
export const held = (s, o) => { const q = s % 1.1, on = sm(0, .10, q) * (1 - sm(.62, .74, q)), ear = sm(.70, .84, q) * (1 - sm(1.0, 1.1, q)); return o.set(.30 * ear, 1.5 + .45 * on * sin(q * 17) + .18 * ear, 1.25 - .22 * ear); };
// how loud he is just now: how far away a Shaker hears him
const loud = (G, H) => G.time - (H.noiseAt ?? -9) < .5 ? 22 : H.st === 'air' ? 8 : hypot(H.vel.x, H.vel.z) > 3.4 ? 13 : H.crouch ? 1.5 : hypot(H.vel.x, H.vel.z) > .6 ? 6 : 2.4;
function shaker(dt, d, to, H) {
  const G = this.G, y = abs(H.pos.y - this.pos.y); this.ear ??= new V3().copy(this.pos); this.heard = max(0, (this.heard || 0) - dt);
  // a wrench that lands somewhere is louder than any steps
  const q = G.crank; if (q && q.hits.size === 0 && (q.back || q.t > q.end * .8) && !q.rang && hypot(q.p.x - H.pos.x, q.p.z - H.pos.z) > 4) { q.rang = 1; G.clang = { p: q.p.clone(), t: G.time }; G.emit('clang', { p: q.p.clone() }); }
  const c = G.clang; if (c && G.time - c.t < 2.4 && c.p.distanceTo(this.pos) < 24 && this.lastC !== c) { this.lastC = c; this.ear.copy(c.p); this.heard = 4.2; this.fooled = 3.4; } this.fooled = max(0, (this.fooled || 0) - dt);
  if (!this.fooled && d < loud(G, H) && y < 4) { this.ear.copy(H.pos); this.heard = 2.2; }
  const w = atan2(this.ear.x - this.pos.x, this.ear.z - this.pos.z), l = hypot(this.ear.x - this.pos.x, this.ear.z - this.pos.z);
  if (this.st === 'hold') { // Hob is up there and is being shaken. Jump, jump, jump gets him out
    const k = this.s / T.shake; H.lock = true; H.vel.set(0, 0, 0); H.st = 'air'; H.held = true; held(this.s, a); H.pos.set(this.pos.x + cos(this.yaw) * a.x + sin(this.yaw) * a.z, this.pos.y + a.y, this.pos.z - sin(this.yaw) * a.x + cos(this.yaw) * a.z); if (this.s < .2 && this.got) H.pos.lerpVectors(this.got, H.pos, sm(0, .2, this.s)); H.yaw = this.yaw + PI; H.inv = max(H.inv, .2);
    if (this.s > (this.did || 0) * .5 + .3) { this.did = (this.did || 0) + 1; const v = min(8, G.money); if (v > 0) { G.money -= v; G.pay?.(H.pos, v); for (let i = 0; i < 2; i++) G.coins.push({ k: 'money', v: v / 2, look: 'washer', p: H.pos.clone(), vel: new V3(rnd(-3, 3), 4, rnd(-3, 3)), t: -.6, spin: i, on: 0, fy: null }); } G.emit('shook', { f: this }); }
    if (this.pulls >= T.wriggle || k >= 1 || H.dead) { const free = k < 1; H.lock = H.held = false; H.vel.set(sin(this.yaw) * 5, 6.5, cos(this.yaw) * 5); H.inv = free ? .8 : 0; if (!free) G.hurt(this.k.dmg, this.pos, 1.5); this.G.held_ = null; this.to('rest'); this.wait = free ? 2.2 : T.rest; if (free) this.stag = 1.6; G.emit('letgo', { f: this, free }); } return [0, 0]; }
  if (this.st === 'grab') { if (this.s > T.grab * .5 && !this.did) { this.did = 1; const x = this.pos.x + sin(this.yaw) * 1.9, z = this.pos.z + cos(this.yaw) * 1.9; if (hypot(H.pos.x - x, H.pos.z - z) < 1.35 && H.pos.y - this.pos.y < 1.5 && !G.held_ && !(H.inv > 0) && !H.dead && !H.lock && !H.rail && !H.hook && !H.turn && !H.m?.slam) { G.held_ = this; this.pulls = 0; this.got = (this.got || new V3()).copy(H.pos); this.to('hold'); G.emit('caught', { f: this }); return [0, 0]; } G.smash(a.set(x, this.pos.y + .6, z), 1.3); } if (this.s > T.grab + .3) { this.to('rest'); this.wait = T.rest; } return [0, 0]; }
  if (this.st === 'wind') { if (this.s < T.wind * .6) this.yaw = turn(this.yaw, w, dt * 6); if (this.s > T.wind) { this.to('grab'); G.emit('swipe', { f: this }); return [sin(this.yaw) * 6, cos(this.yaw) * 6]; } return [0, 0]; }
  if (this.st === 'rest') { if (this.s > (this.wait || T.rest)) this.to('move'); return [0, 0]; }
  if (!this.heard) { this.yaw += sin(this.age * .9 + this.seed) * dt * .8; return [0, 0]; } if (l > .5) this.yaw = turn(this.yaw, w, dt * 3.6 * min(1, l));
  if (l < T.near && (this.fooled ? l < 1.4 : !H.dead && d < T.near && y < 1.6)) { this.to('wind'); if (this.fooled) this.fooled = this.heard = 0; G.emit('wind', { f: this }); return [0, 0]; } const v = this.k.speed * min(1, max(0, l - .3) * .8); return [sin(w) * v, cos(w) * v];
}
export default {
  id: 'shaker',
  cast: { shaker: { kind: { hp: 260, r: .85, h: 2.6, mid: 1.4, speed: 4.6, wash: 160, xp: 70, dmg: 9, heavy: 1, near: 18 }, step: shaker, draw: drawShaker } },
  before(G, dt, I) { const H = G.hero; if (I.fire && G.cur && G.arms[G.cur]?.ammo > 0 || H.m?.slam) H.noiseAt = G.time; const f = G.held_; if (f) { if (f.dead || f.gone) { G.held_ = null; H.lock = H.held = false; } else if (I.jump) { f.pulls++; G.emit('wriggle', { f }); } } },
};
