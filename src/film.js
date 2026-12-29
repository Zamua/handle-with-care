// Scenes as a film: shots with a lens, focus, light and moves; lines that run on over a cut; people who do things at a given second.
// A film: { lines: [[who, text], ...], shots: [...], start(), step(dt), end() }.
// Its length comes from its text, or from its recording: K.voice(who, text) gives { len, at, loud } (speech.js) or nothing, K.speak(who, text) starts it, K.quiet() ends it, K.said() is the second it has got to: the picture follows the sound
// A shot: cam, and how long: t seconds, or say (number of a line), with pre (silence before it) and post (after it). cut: .6 goes to the next shot when the line is at about 60%, between two words; the next one has on: 1, without say, and hears the rest.
//   after(dt), of a whole film: in every picture, once everybody stands where they will be drawn (cloth that hands push against). go(): when it begins. do: [[second, () => {}], ...]. each(t, dt): in every picture. mood: Hob's face. card: [title, below]. light: [{ at, col, r, k }, ...]. off: 1 names the speaker, for one who is not in the picture
// cam: { at, look, mm, to: { at, look, mm }, d (seconds of the move, else the whole shot), ease: io | in | out | lin, wait, hand (held by hand, 0 to 1), f (f-stop, small is a soft background), focus, rack: [from second, to second, new focus], lag, roll, blur (how much what is behind smears when the camera turns), play (ends as the camera of the game) }. mm, roll and blur may be functions of the second of the shot
// A place is [x, y, z], a name ('hob': his eyes, 'dennis', ...), or [name, x, y, z]: so far from it.
import * as THREE from 'three'; import { follow } from './gfx/pose.js'; const V3 = THREE.Vector3, { sin, cos, min, max, tan, atan, exp, PI, floor } = Math, v = () => new V3();
const EASE = { lin: k => k, io: k => k * k * k * (k * (k * 6 - 15) + 10), in: k => k * k * (1.6 - .6 * k), out: k => 1 - (1 - k) ** 2.6 };
const hash = n => { const x = sin(n * 127.1) * 43758.5453; return (x - floor(x)) * 2 - 1; }, noise = t => { const i = floor(t), q = t - i, e = q * q * (3 - 2 * q); return hash(i) * (1 - e) + hash(i + 1) * e; };
// when each letter is spoken. The same times as in hobgfx.js, times k: 1 is a gabble, 1.35 a person
export const times = (s, k = 1) => { let t = .06; const L = []; for (const c of s.toLowerCase()) { L.push(t * k); t += c === ',' ? .16 : /[.!?]/.test(c) ? .24 : c === ' ' ? .035 : .046; } L.end = t * k; return L; };
// what stands at the foot of the picture at one time: whole sentences, as many as fit in about two lines. [text, letters up to its end]
export const pages = s => { const P = []; let n = 0; for (const q of s.match(/[^.!?]+[.!?]+\s*|.+$/g)) { n += q.length; const l = P.at(-1); if (l && l[0].length + q.length < 58) { l[0] += q; l[1] = n; } else P.push([q, n]); } P.at(-1)[1] = 1e9; return P.map(([t, e]) => [t.trim(), e]); };
// a cut inside a line falls between two sentences if one is near, or else between two words
const gap = (l, t) => { let at = t, d = 9; for (const m of l.text.matchAll(/([.,!?]?)\s+(?=\S)/g)) { const x = l.L[m.index + m[0].length] - .06, q = Math.abs(x - t) - (m[1] ? .55 : 0); if (q < d) { d = q; at = x; } } return at; };
export const lens = mm => atan(12 / mm) * 360 / PI;
// lenses are chosen for a wide picture. On a narrower one the sides must stay in
export const angle = (mm, as) => { const f = lens(mm); return as < 1.7 ? min(100, atan(tan(f * PI / 360) * min(2.3, (1.7 / as) ** .85)) * 360 / PI) : f; };
// Dennis speaks: both of them from the front, Hob faces where he faces and Dennis looks over the shoulder on the side of the camera. a: how far to the side (its sign picks the shoulder), r: how far away
export const duo = (hero, a = .5, r = 1.9, { y = .06, mm = 42, f = 4, near = .2, hand = .22, light, col = '#fff0d8', k = 1 } = {}) => {
  const at = (a, r, h) => () => { const p = hero(); return [p.pos.x + sin(p.yaw + a) * r, p.pos.y + h, p.pos.z + cos(p.yaw + a) * r]; }, d = Math.sign(a), look = () => { const p = hero(); return [p.pos.x + cos(p.yaw) * d * .13, p.pos.y + 1.10, p.pos.z - sin(p.yaw) * d * .13]; };
  return { over: true /* Dennis over his shoulder, also while they ride (riding.js) */, cam: { at: at(a, r, 1.16 + y), look, to: { at: at(a * .92, r - near, 1.15 + y) }, ease: 'lin', mm, hand, f, focus: 'dennis' }, light: light || [{ at: at(a + d * .55, 1.7, 1.75), col, r: 4, k }] };
};
const trail = (p, a, b, dt, k) => { if (!k) return p.copy(b); for (const i of ['x', 'y', 'z']) p[i] = follow(p[i], a[i], b[i], dt, k); return p; };
export class Film {
  // K: what the game lends. who: name -> where he is
  constructor(K, id, F) { this.K = K; this.id = id; this.F = F; this.i = -1; this.t = 0; this.T = 0; this.line = null; this.pos = v(); this.eye = v(); this.sub = v(); this.A0 = v(); this.L0 = v(); this.now = null; this.done = false; F.start?.(); this.next(); }
  at(p, out = v()) { if (typeof p === 'function') p = p(this.t); if (typeof p === 'string') return this.K.who(p, out) || out; if (typeof p[0] === 'string') { this.K.who(p[0], out); return out.set(out.x + (p[1] || 0), out.y + (p[2] || 0), out.z + (p[3] || 0)); } return p.isVector3 ? out.copy(p) : out.set(...p); }
  // a shot is left only after everything that was to happen in it has happened
  flush() { const s = this.now; if (s) for (const d of this.wait) d[1](); this.wait = []; }
  next() {
    this.flush(); const s = this.now = this.F.shots[++this.i]; if (!s) { this.done = true; return; } this.t = 0; this.fresh = true; this.wait = (s.do || []).slice().sort((a, b) => a[0] - b[0]); const { hob, ui } = this.K; s.go?.(); if (s.mood) hob.mood = s.mood; if (s.card) ui.card(s.card[0], s.card[1]); else ui.card(); s.each?.(0, 0);   // so that its first picture is already right
    this.K.cut?.(); if (!s.on && this.line) this.hush(); this.len = s.t || 2; if (s.say !== undefined && !(s.on && this.line?.i === s.say)) { const [w, text, k = 1.35] = this.F.lines[s.say], own = this.K.voice?.(w, text), L = own ? own.at : times(text, k); this.line = { i: s.say, w, text, L, own, end: own ? own.len : L.end, t: -(s.pre ?? .2), k, off: s.off }; }
    const l = this.line; if (l) this.len = max(s.t || 0, (s.cut ? gap(l, l.end * s.cut) : l.end + (s.post ?? .5)) - l.t);
  }
  hush() { if (this.line?.own) this.K.quiet?.(); this.line = null; this.K.ui.sub(); this.K.ui.sp = null; this.K.ui.who = null; }
  // he has pressed: on to the next line, or out of a shot without words
  press() { const F = this.F.shots; if (this.t < .25) return; do this.next(); while (!this.done && F[this.i].on); }
  step(dt) {
    const s = this.now, { ui, hob } = this.K; if (!s) return; this.t += dt; this.T += dt; this.F.step?.(dt); while (this.wait.length && this.wait[0][0] <= this.t) this.wait.shift()[1](); s.each?.(this.t, dt);
    const l = this.line; if (l) { const o = l.t; l.t += dt; if (l.w === 'dennis' && l.t > -.5 && l.t < l.end) hob.peek?.(.9); { const h = l.own && o > 0 ? this.K.said?.() : null, d = h - l.t; if (h != null && d > 0) { const u = d > .3 ? d : d * min(1, dt * 6); l.t += u; this.t += u; } } if (o < 0 ? l.t > 0 : o === 0 && dt > 0) { l.P = pages(l.text); l.p = -1; ui.who = l.w; ui.sp = { text: l.text, n: 0, f: this.K.pitch(l.w), k: l.k, t: 0, ...l.own }; if (l.own) this.K.speak?.(l.w, l.text); }
      if (l.t >= 0 && ui.sp) { const q = ui.sp, was = q.n; q.t = l.t; while (q.n < l.L.length && l.L[q.n] <= l.t) q.n++; if (l.t >= l.end) q.n = l.text.length; const pg = l.P.findIndex(p => q.n < p[1]); if (pg >= 0 && pg !== l.p) { l.p = pg; ui.sub(l.P[pg][0], l.off ? l.w : ''); } if (!l.own) for (let i = was; i < q.n; i++) if (i % 3 === 0 && /\w/.test(l.text[i])) { this.K.snd('talk', q.f); break; } this.talks = l.t < l.end ? l.w : ''; } if (l.t > l.end + .9 && ui.sp) { ui.sub(); } } else this.talks = '';
    if (this.t >= this.len) { this.next(); if (this.done) return; } this.dt = dt;
    // the first picture of a shot needs the camera before the people move, all others get it in aim()
    if (this.fresh) { this.shoot(dt); this.fresh = true; }
  }
  // called when everybody has moved, just before the picture is drawn: a camera that looks at where they were a picture ago shakes as soon as the pictures come unevenly
  aim() { if (!this.done && this.dt !== undefined) this.shoot(this.dt); }
  shoot(dt) {
    const s = this.now, C = this.K.R.cam, q = s.cam; if (!q) return; const Q = this.cur = q, e = EASE[q.ease || 'io'](min(1, max(0, (this.t - (q.wait || 0)) / (q.d || this.len - (q.wait || 0))))), to = q.to, A = this.at(q.at), L = this.at(q.look); const num = x => typeof x === 'function' ? x(this.t) : x; let mm = num(q.mm) || 35; if (to) { if (to.at) A.lerp(this.at(to.at), e); if (to.look) L.lerp(this.at(to.look), e); if (to.mm) mm = mm * (to.mm / mm) ** e; }
    // the man behind the camera is a little late
    if (this.fresh) { this.pos.copy(A); this.eye.copy(L); this.zf = null; } else { trail(this.pos, this.A0, A, dt, q.lag); trail(this.eye, this.L0, L, dt, q.lag); } this.A0.copy(A); this.L0.copy(L);
    C.position.copy(this.pos); C.up.set(0, 1, 0); C.lookAt(this.eye); const h = (q.hand ?? .25) * 35 / max(24, mm) * 1.1, t = this.T; C.rotateX((noise(t * .9) * .008 + noise(t * 2.3 + 9) * .003) * h); C.rotateY((noise(t * .8 + 40) * .009 + noise(t * 2.1 + 70) * .003) * h); C.rotateZ(noise(t * .6 + 90) * .005 * h + (num(q.roll) || 0)); this.K.R.smear = num(q.blur) || 0; C.position.y += noise(t * .7 + 20) * .012 * h; const k = this.K.cam.shake; if (k > 0) { const z = k * k; C.rotateX(noise(t * 17) * .028 * z); C.rotateY(noise(t * 15 + 30) * .024 * z); C.rotateZ(noise(t * 13 + 60) * .02 * z); }
    const fov = angle(mm, C.aspect); if (q.play) this.blend(e, fov); else this.fov(fov);
    // focus
    let P = this.at(q.focus || q.look, this.sub), zf = P.distanceTo(C.position); if (q.rack) { const r = q.rack, z2 = this.at(r[2]).distanceTo(C.position), u = min(1, max(0, (this.t - r[0]) / (r[1] - r[0]))); zf = zf * (z2 / zf) ** EASE.io(u); } this.zf = this.fresh || !this.zf ? zf : this.zf + (zf - this.zf) * (1 - exp(-dt * 9)); const f = q.f ?? (mm > 60 ? 2.4 : 2.8); this.K.R.lens = { z: this.zf, n: f * (q.play ? 1 + e * 30 : 1), mm: min(mm, 100) };
    for (const [i, l] of (s.light || this.F.light || []).slice(0, 3).entries()) if (l) this.K.fx.fill(i, this.at(l.at), l.col || '#ffe2b8', l.r || 5, typeof l.k === 'function' ? l.k(this.t) : l.k ?? 1); this.fresh = false;
  }
  fov(f) { const C = this.K.R.cam; if (Math.abs(C.fov - f) > .005) { C.fov = f; C.updateProjectionMatrix(); } }
  // the last shot turns into the camera of the game, without a cut
  blend(e, fov) { const { R, cam } = this.K, C = R.cam, p = C.position.clone(), q = C.quaternion.clone(); this.K.gameCam(); const p2 = C.position.clone(), q2 = C.quaternion.clone(), h = this.K.who('hero', v()), a = Math.atan2(p.x - h.x, p.z - h.z), b = Math.atan2(p2.x - h.x, p2.z - h.z), w = (b - a + PI * 5) % (PI * 2) - PI, k = a + (w < 0 && w > -PI * .9 || w > PI * .9 ? w > 0 ? w - PI * 2 : w : w) * e, r = Math.hypot(p.x - h.x, p.z - h.z), r2 = Math.hypot(p2.x - h.x, p2.z - h.z), R0 = r + (r2 - r) * e, S = (a0, b0, x) => { x = min(1, max(0, (x - a0) / (b0 - a0))); return x * x * (3 - 2 * x); };
    // round him, not through him, and with an eye on him all the way
    if (e < 1) C.position.set(h.x + sin(k) * R0, p.y + (p2.y - p.y) * e, h.z + cos(k) * R0); C.lookAt(h.x, h.y + .95 + .5 * e, h.z); C.quaternion.slerp(q, 1 - S(0, .35, e)).slerp(q2, S(.55, 1, e)); this.fov(fov + (cam.fov - fov) * e); }
}
