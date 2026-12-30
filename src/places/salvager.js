// The Salvager, last of the Rust Sea: a white tug on four legs that takes wrecks away. It wades round the old fort, grabs, throws and stamps. When its towing line has caught one of the masts, Hob flies round that mast, the line winds up, and the tug is pulled down on its knees; then he lets go and Dennis 2 pushes him right into its window. Three times.
// Only rules, runs in node. The drawing is rust_sv.js. K.az: from where it looks at the fort, K.d: how far from the middle, K.y: how high its deck is, K.knee: 0 stands, 1 kneels
import * as THREE from 'three'; import OWN from './rust_own.json'; const V3 = THREE.Vector3, { sin, cos, min, max, abs, hypot, exp, atan2, PI } = Math;
export const [AX, AY, AZ, RR] = OWN.arena, MASTS = OWN.masts.map(m => new V3(...m)), POSE = { far: 45, near: 39.4, up: AY + 11, down: AY + 1.2, eye: [2.7, 4.2], bow: 13 };
// round by round: how often it does something before it throws the line, how long a mark follows him, how long it lies still, how far he has to wind the line up, how long it lies on its knees, who comes to help
export const ROUND = [{ plan: ['claw', 'claw', 'stamp', 'claw'], aim: 1.4, still: .45, turns: 2, open: 11 }, { plan: ['claw', 'junk', 'stamp', 'claw'], aim: 1.0, still: .40, turns: 2.5, open: 10, help: ['fetcher', 'fetcher', 'fetcher'] }, { plan: ['junk', 'claw', 'claw', 'stamp', 'junk', 'claw'], aim: .85, still: .38, turns: 3, open: 9, twice: 1, help: ['buzzer', 'fetcher', 'buzzer'] }];
export const TIME = { enter: 9.5, again: 2.4, fall: .16, lie: .55, tow: 1.5, tied: 17, back: .14, reel: 2.6, fling: 1.15, sink: 9 };
const wrap = d => atan2(sin(d), cos(d)), a = new V3(), b = new V3(), E = new V3();
export const boss = G => G.foes.find(f => f.t === 'salvager');
// a spot of the tug: x to its left, y above its deck, z ahead
export const spot = (K, x, y, z, o = new V3()) => { const s = sin(K.az), c = cos(K.az), r = K.d - z; return o.set(AX + s * r - c * x, K.y + y, AZ + c * r + s * x); };
export const eye = (K, o) => spot(K, 0, ...POSE.eye, o);
const fresh = () => ({ az: 0, d: 130, y: POSE.up, knee: 0, wind: 0, mast: -1, last: 0, fling: null, fly: null, round: 0 });
export function begin(G) {
  const z = G.zones.salvager, K = G.sv; G.clearBoss(); const again = G.said.has('salvaged'); G.said.add('salvaged'); const f = G.spawnAt('salvager', ...eye(K).toArray(), z, 0); f.drop = false; f.phase = K.round; f.hp = f.max * (3 - f.phase) / 3; f.first = !again; f.to('enter'); f.i = again ? max(0, ROUND[min(2, K.round)].plan.length - 2) : 0; /* after a defeat the line comes soon */
  K.az = again ? K.az : .55; /* it comes in between two masts */ K.d = again ? 70 : 130; K.y = POSE.up; K.knee = K.wind = 0; K.mast = -1; K.fling = K.fly = null; K.claw = null; K.junk = []; z.left = 1; z.wave = 0; z.waves = [[]]; z.ring = [AX, AZ, RR - 1]; G.emit('tugin', { f, first: f.first }); return f;
}
const loose = (G, H, K) => { if (H.hook) { H.hook = null; H.emit('unhook', {}); } };
// thrown back on to the fort, whatever he presses
const fling = (G, to) => { const H = G.hero, K = G.sv; loose(G, H, K); K.fly = null; H.leave('double'); H.jumps = 3; H.shot = false; H.m = null; H.inv = max(H.inv, TIME.fling + .5); K.fling = { t: 0, to }; };
const steer = (H, q, T, k, dt, I) => { q.t += dt; const L = T - q.t; if (I) { I.x = I.z = 0; I.jump = I.melee = I.blow = I.grip = false; } if (L < .05) return true; H.vel.set((q.to.x - H.pos.x) / L, (q.to.y - H.pos.y) / L + k * L, (q.to.z - H.pos.z) / L); return false; };
export function before(G, dt, I) {
  const K = G.sv ??= fresh(), H = G.hero, z = G.zones.salvager; if (!z) return; let f = boss(G); if (G.fight === z && !f && !z.fin) f = begin(G); const on = !!f && !f.dead, m = K.mast >= 0 ? G.hooks.find(h => h.id === 'a' + (K.mast + 1)) : null;
  if (K.fling && (steer(H, K.fling, TIME.fling, 15, dt, I) || H.dead || H.lost || H.st === 'ground' && K.fling.t > .2)) K.fling = null;
  for (const h of G.hooks) if (h.mast && /^a\d/.test(h.id)) { h.aims = h === m && on && f.st === 'down' ? [eye(K, E).toArray()] : null; h.tied = h === m && on && /tied|down/.test(f.st); }
  // every turn round that mast winds the line up a bit; when nobody turns, it slowly runs out again
  if (on && f.st === 'tied') { const his = H.hook && H.hook.h === m, t = his ? m.mast.turns : 0, d = his && K.his ? max(0, t - K.last) : 0; K.his = his; K.last = t; K.wind = max(0, K.wind + d - (his ? 0 : TIME.back * dt)); } else K.his = false;
  // off the mast and into its window
  if (on && f.st === 'down' && !K.fling) { const his = H.hook?.h === m && H.hook; if (his) { K.hot = m.mast.hot; K.swing = G.time; K.shot = his.shot; } else if (G.time - (K.swing ?? -9) < .12 && H.flung && !K.fly) { eye(K, E); const w = atan2(E.x - H.pos.x, E.z - H.pos.z); if (abs(wrap(w - atan2(H.vel.x, H.vel.z))) < .5) { K.fly = { t: 0, to: E.clone(), T: max(.6, hypot(E.x - H.pos.x, E.z - H.pos.z) / 19) }; H.inv = max(H.inv, 1.6); } } }
  if (K.fly) { if (!on || H.dead || H.lost) K.fly = null; else { K.fly.to.copy(eye(K, E)).y -= .7; const done = steer(H, K.fly, K.fly.T, 13, dt, I); if (done || H.pos.distanceTo(K.fly.to) < 2) { K.fly = null; f.svStruck(H.pos.clone().setY(H.pos.y + .7)); } } }
}
const near = K => { let i = 0; MASTS.forEach((m, k) => { if (m.distanceTo(K) < MASTS[i].distanceTo(K)) i = k; }); return i; }, azOf = p => atan2(p.x - AX, p.z - AZ);
const inside = (p, r = RR - 2.6) => { const x = p.x - AX, z = p.z - AZ, l = hypot(x, z); if (l > r) { p.x = AX + x / l * r; p.z = AZ + z / l * r; } return p; };
function step(dt, d, to, H) {
  const G = this.G, K = G.sv, st = this.st, s = this.s, R = ROUND[min(2, this.phase)], up = H.st !== 'ground' && H.pos.y > AY + 5; this.moveV = 0; if (!K) return; this.weak = st === 'down'; this.yaw = K.az + PI; eye(K, this.pos);
  const haz = azOf(H.pos), wade = (az, v, dd, k = 1.2) => { const w = wrap(az - K.az), q = max(-v, min(v, w * 1.6)) * dt; K.az += q; K.pace = q / max(dt, 1e-4); K.d += (dd - K.d) * min(1, dt * k); }, pose = (y, k) => { K.y += (y - K.y) * min(1, dt * k); };
  const next = () => { const L = R.plan; if (this.i >= L.length) { this.i = 0; this.to('tow'); } else { this.to(L[this.i++]); this.n = 0; this.mark = null; } };
  // what flies through the air lands in every state
  for (const q of K.junk || []) { q.t += dt; if (!q.done) { if (q.t > 0) G.warn(q.to, 1.9, min(1, q.t / q.T)); if (q.t >= q.T) { q.done = 1; if (hypot(H.pos.x - q.to.x, H.pos.z - q.to.z) < 2.1 && abs(H.pos.y - AY) < 1.7) G.hurt(9, q.to, 1.2); G.smash(q.to, 1.6, { hot: true }); G.emit('junkdown', { q }); } } } if (K.junk?.length) K.junk = K.junk.filter(q => q.t < q.T + 1.2);
  const kneel = st === 'down' ? 1 : st === 'tied' ? .75 * min(1, K.wind / R.turns) : st === 'reel' ? max(0, 1 - s / 1.4) : st === 'sink' ? 1 : 0; K.knee += (kneel - K.knee) * min(1, dt * (st === 'down' ? 6 : 3)); if (st !== 'enter' && st !== 'sink') K.y = POSE.up + (POSE.down - POSE.up) * K.knee;
  if (st === 'enter') { const T = this.first ? TIME.enter : TIME.again, k = min(1, s / (T - .6)); K.d = POSE.far + (K.d0 ??= K.d, K.d0 - POSE.far) * (1 - k * k * (3 - 2 * k)); if (s > T) { K.d0 = undefined; K.d = POSE.far; next(); } return; }
  if (st === 'claw') {
    wade(haz, .32, POSE.far); const T = (this.n ? R.aim : R.aim + .5); if (K.claw?.down) { if (s > T + TIME.fall + TIME.lie) { K.claw = null; if (R.twice && !this.n) { this.n = 1; this.s = .3; this.mark = null; } else next(); } return; }
    if (s < T - R.still || !this.mark) { this.mark ??= new V3(); const lead = min(.35, .12 * this.phase); this.mark.set(H.pos.x + H.vel.x * lead, AY + .03, H.pos.z + H.vel.z * lead); inside(this.mark); } G.warn(this.mark, 3.5, min(1, s / T)); K.claw = { to: this.mark, k: max(0, (s - T) / TIME.fall), down: false };
    if (s > T + TIME.fall) { K.claw.down = true; if (hypot(H.pos.x - this.mark.x, H.pos.z - this.mark.z) < 3.3 && H.pos.y < AY + 3) G.hurt(this.k.dmg, this.mark, 2); G.smash(this.mark, 3.2, { hot: true }); G.emit('clawdown', { f: this, p: this.mark.clone() }); } return;
  }
  if (st === 'junk') { wade(haz, .32, POSE.far); if (s > .7 && !this.did) { this.did = 1; const n = 3 + 2 * (this.phase > 1); for (let i = 0; i < n; i++) { const w = i * 2.4 + G.time, r = i ? 3.4 + (i % 2) * 2.4 : 0, q = { i: i % 4, t: -.16 * i, T: 1.35, from: spot(K, -1.3, 3, 7.6), to: inside(new V3(H.pos.x + sin(w) * r + H.vel.x * .3, AY + .03, H.pos.z + cos(w) * r + H.vel.z * .3)) }; K.junk.push(q); } G.emit('junkout', { f: this, p: spot(K, -1.3, 3, 7.6) }); } if (s > 2.7 || this.phase > 1 && s > 2) next(); return; }
  // it stamps on the edge of the fort: a wave runs over all of it, to be jumped over
  if (st === 'stamp') { wade(K.az, 0, POSE.far - 6, 2.4); K.foot = s < .9 ? min(1, s / .8) : s < 1.05 ? 1 - (s - .9) / .15 : 0; if (s > 1.05 && !this.did) { this.did = 1; const p = new V3(AX + sin(K.az) * (RR - 1.4), AY + .03, AZ + cos(K.az) * (RR - 1.4)); G.ring(p, 46, 13); this.wave = p; G.emit('tugstamp', { f: this, p }); } if (R.twice && s > 2.1 && this.did === 1) { this.did = 2; G.ring(this.wave, 46, 13); G.emit('tugstamp', { f: this, p: this.wave }); } if (s > (R.twice ? 3.7 : 2.6)) { K.foot = 0; next(); } return; }
  if (st === 'tow') { if (!this.did) { this.did = 1; K.mast = near(H.pos); K.wind = 0; G.emit('towout', { f: this, i: K.mast }); } const m = MASTS[K.mast]; wade(azOf(m), .9, POSE.far, 1.5); K.tow = min(1, max(0, (s - .5) / .6)); if (s > TIME.tow) { K.tow = 1; this.to('tied'); G.emit('towtied', { f: this, i: K.mast, p: m.clone().setY(AY + 3) }); } return; }
  if (st === 'tied') {
    const k = min(1, K.wind / R.turns), his = H.hook?.h?.tied; wade(azOf(MASTS[K.mast]), .9, POSE.far + (POSE.near - POSE.far) * k + (1 - k) * .5 * sin(s * 5), 3); this.wound = k; if (k >= 1) { this.to('down'); G.emit('tugdown', { f: this, p: spot(K, 0, -2, 12) }); return; }
    if (s > TIME.tied && !his) { this.svFree(); this.to('loose'); G.emit('tugloose', { f: this }); } return;
  }
  if (st === 'down') { wade(azOf(MASTS[K.mast]), .9, POSE.near, 5); this.spot = eye(K, this.spot || new V3()); if (s > R.open - 1.4 && !this.did) { this.did = 1; G.emit('tugstir', { f: this }); } if (s > R.open && !K.fly && !(H.hook?.h?.tied && s < R.open + 5)) { this.svFree(); this.to('loose'); G.emit('tugloose', { f: this }); } return; }
  this.spot = null; if (st === 'loose') { wade(K.az, 0, POSE.far, 2.4); if (s > 1.5) { this.i = max(0, R.plan.length - 2); next(); } return; }
  if (st === 'reel') { wade(K.az, 0, POSE.far + 4, 2); if (s > .7 && !this.did) { this.did = 1; K.round = ++this.phase; this.i = 0; const N = ROUND[this.phase]; for (const [i, t] of (N.help || []).entries()) { const w = K.az + PI + (i - 1) * .5; G.spawnAt(t, AX + sin(w) * 19, AY + .1, AZ + cos(w) * 19, G.zones.salvager); } G.emit('tuground', { f: this, ph: this.phase }); } if (s > TIME.reel) next(); return; }
  if (st === 'sink') { if (s > TIME.sink - 1.2 && !this.did) { this.did = 1; this.hp = 0; this.die({ whole: true }); } }
}
export const cast = { salvager: { kind: { as: 'drone', hp: 1800, r: 3.4, h: 5, mid: 0, aim: 0, speed: 0, wash: 900, xp: 900, dmg: 10, heavy: 2, boss: 1, long: 0, fly: 1, tells: 1, title: 'The Salvager',
  // shots do something only while it is on its knees, and never more than up to the next round
  shut: f => f.st !== 'down', soft(f, k, from, o) { if (f.st !== 'down') { o.clang = 1; return 0; } const low = f.max * (2 - f.phase) / 3 + 1; o.weak = 1; return min(k, max(0, f.hp - low) / 2); } },
  step, draw() { this.B.on = false; }, more: {
  svStruck(p) { const G = this.G, K = G.sv, last = this.phase === 2, m = MASTS[K.mast]; this.hp = last ? 1 : this.max * (2 - this.phase) / 3; this.flash = 1; this.spot = null; const back = inside(new V3(AX + (m.x - AX) * .35, AY + .1, AZ + (m.z - AZ) * .35)); fling(G, back); G.emit('tughit', { f: this, p, ph: this.phase }); this.svFree(last); if (last) { this.to('sink'); for (const f of G.foes) if (f !== this && f.zone === this.zone && !f.dead) f.hit(9999, null); } else this.to('reel'); },
  svFree() { const K = this.G.sv; K.mast = -1; K.wind = 0; K.tow = 0; this.mark = null; },
} } };
