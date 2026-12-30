// Every sound effect is made here from oscillators and noise. The music comes as loops from public/snd.
import { yell, tank } from './roar.js';
const { min, max, random, sin, PI } = Math, clamp = (x, a, b) => max(a, min(b, x)), rnd = (a, b) => a + random() * (b - a), midi = m => 440 * 2 ** ((m - 69) / 12);
export class Audio {
  constructor(get, loops) { this.get = get; this.loops = loops; this.music = .75; this.sound = .9; this.voice = 1; this.buf = {}; this.play_ = {}; this.last = {}; this.cam = null; this.tick = 0; this.tickT = 0; }
  start() {
    if (this.c) { this.c.resume?.(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C({ latencyHint: 'interactive' }); try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { }
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .18; { /* the last gate: however much comes together, nothing leaves the game over full scale, which would crackle on a phone */ const top = c.createDynamicsCompressor(), trim = c.createGain(), soft = c.createWaveShaper(), W = new Float32Array(8193); top.threshold.value = -5; top.knee.value = 0; top.ratio.value = 20; top.attack.value = .001; top.release.value = .1; trim.gain.value = .72 / 4; for (let i = 0; i < W.length; i++) { const x = (i / 4096 - 1) * 4, a = Math.abs(x); W[i] = Math.sign(x) * (a < .8 ? a : .8 + .19 * Math.tanh((a - .8) / .19)); } soft.curve = W; this.out = top; lim.connect(top).connect(trim).connect(soft).connect(c.destination); } this.mus = c.createGain(); this.duck = c.createGain(); this.sfx = c.createGain(); this.vox = c.createGain(); this.low = c.createBiquadFilter(); this.low.type = 'lowpass'; this.low.frequency.value = 20000; this.lull = c.createGain(); this.mus.connect(this.duck).connect(this.lull).connect(this.low).connect(lim); this.hush = c.createGain(); this.calm = c.createGain(); this.sfx.connect(this.hush).connect(this.calm).connect(lim); this.vox.connect(lim);
    const n = c.sampleRate * 1.3 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let lo = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate; lo += ((random() * 2 - 1) - lo) * (.15 + .6 * Math.exp(-t * 5)); d[i] = lo * Math.exp(-t * 5) * .4; } } this.rev = c.createConvolver(); this.rev.normalize = false; this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = .22; this.rev.connect(rg).connect(this.sfx);
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; this.vol(this.music, this.sound, this.voice); this.ready = true; c.resume?.(); this.sea = this.bed(420, .5); this.jet = this.bed(900, .7); this.grind = this.bed(2600, 3); this.gale = this.bed(600, .45); this.humOn(); this.bossVoice(); if (this.want) this.score(...this.want);
  }
  // a hidden part for one of his guns: two tones a hair apart and what rings above them, in beats. near: 0 to 1, louder, quicker and brighter; calm: how much of it a fight leaves
  humOn() {
    const c = this.c, G = v => { const g = c.createGain(); g.gain.value = v; return g; }, out = G(0), beat = G(.55), sway = c.createOscillator(), deep = G(.45), high = G(0), tone = (f, k, type, to) => { const o = c.createOscillator(), g = G(k); o.type = type; o.frequency.value = f; o.connect(g).connect(to); o.start(); }; sway.frequency.value = .8; sway.connect(deep).connect(beat.gain); sway.start(); out.connect(this.sfx); out.connect(this.rev); beat.connect(out); high.connect(beat);
    for (const [f, k] of [[110, .50], [220, .34]]) tone(f, k, 'triangle', beat); for (const [f, k] of [[221.4, .26], [330, .16], [440.8, .10]]) tone(f, k, 'sine', beat); for (const [f, k] of [[1320, .10], [1764, .06], [2205, .04]]) tone(f, k, 'sine', high); this.hums = { out, sway, high };
  }
  hum(near, calm = 1) { const h = this.hums; if (!h || near === this.hum0 && calm === this.hum1) return; this.hum0 = near; this.hum1 = calm; const t = this.c.currentTime; h.out.gain.setTargetAtTime(near > 0 ? (.02 + .30 * near ** 1.5) * calm : 0, t, .12); h.sway.frequency.setTargetAtTime(.8 + near * 2.9, t, .2); h.high.gain.setTargetAtTime(near ** 3, t, .15); }
  vol(m, s, v = 1) { this.music = m; this.sound = s; this.voice = v; if (this.c) { this.mus.gain.setTargetAtTime(m * m * 1.0, this.c.currentTime, .05); this.sfx.gain.setTargetAtTime(s * s * .8, this.c.currentTime, .05); this.vox.gain.setTargetAtTime(v * v * 1.25, this.c.currentTime, .05); } }
  hidden(h) { if (this.c) h ? this.c.suspend() : this.c.resume(); }
  bed(f, q) { const c = this.c, s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; const l = c.createBiquadFilter(); l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(l).connect(g).connect(this.sfx); s.start(0, random()); return { l, g, set: (v, f2) => { g.gain.setTargetAtTime(v, c.currentTime, .06); if (f2) l.frequency.setTargetAtTime(f2, c.currentTime, .06); } }; }
  async load(n) { if (this.buf[n]) return this.buf[n]; return this.buf[n] = this.get(`snd/${n}.mp3`).then(b => new Promise((r, j) => { const p = this.c.decodeAudioData(b, r, j); p?.catch?.(j); })).catch(e => { delete this.buf[n]; console.warn(n, e); return null; }); }
  // the music: names of loops and how loud each is. What is not named fades out. Loops named together begin together
  async score(L, fade = .8) { this.want = [L, fade]; if (!this.ready) return; const id = this.sid = (this.sid || 0) + 1, names = Object.keys(L), B = await Promise.all(names.map(n => this.load(n))); if (id !== this.sid) return; const t = this.c.currentTime + .05, fresh = !names.some(n => this.play_[n]); for (const [n, p] of Object.entries(this.play_)) if (!(n in L)) { p.g.gain.setTargetAtTime(0, t, fade / 3); p.s.stop(t + fade * 2); delete this.play_[n]; } this.tidy(names); names.forEach((n, i) => { if (!B[i]) return; let p = this.play_[n]; if (!p) { const q = this.loops[n], s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = B[i]; s.loop = true; s.loopStart = q.start; s.loopEnd = q.end; g.gain.value = 0; s.connect(g).connect(this.mus); s.start(t, q.start); p = this.play_[n] = { s, g, t0: t }; } p.g.gain.setTargetAtTime(L[n], t, fade / 3); }); }
  // a minute of unpacked music takes 23 MB: only what plays is kept, and the two pieces a place goes to and fro between
  tidy(L) { if (L.includes('dawn_tilly0')) this.near = null; const at = L.find(n => n.endsWith('_calm')); if (at) this.near = at.slice(0, -4); for (const n in this.buf) if (this.loops[n]?.length > 12 && !L.includes(n) && !this.play_[n] && !(this.near && (n === this.near + 'calm' || n === this.near + 'fight'))) delete this.buf[n]; }
  async sting(n) { if (!this.ready) return; const b = await this.load(n); if (!b) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = this.music * this.music * 1.05; s.connect(g).connect(this.out); s.start(); const t = c.currentTime; this.duck.gain.cancelScheduledValues(t); this.duck.gain.setTargetAtTime(.4, t, .05); this.duck.gain.setTargetAtTime(1, t + this.loops[n].length * .8, .4); }
  // Big Tilly's storm, fed every frame. k: how bad it is (T.storm, 0 to 1), f: a moment of rage on top (T.flare). Her music lies in three layers that begin together: a drone and one far voice, the drums and low brass, the choir. Rain and wind come with it. null: over
  anger(k, f = 0) {
    if (k == null) { if (!this.mad) return; if (this.want?.[0] === this.mad) this.score({}, 1.5); this.mad = null; for (const n of ['tpour', 'twind']) this.weather(n, 0); for (const n in this.buf) if (STORM.includes(n)) delete this.buf[n]; return; }
    const L = [.95, .95 * sm(.45, .72, k), .95 * sm(.70, .98, k + .12 * f)], N = ['dawn_tilly0', 'dawn_tilly1', 'dawn_tilly2'], M = this.mad;
    if (!M || this.want?.[0] !== M) { this.mad = Object.fromEntries(N.map((n, i) => [n, L[i]])); this.score(this.mad, 1.2); if (this.ready) for (const n of STORM) this.load(n); return; } if (!this.ready) return;
    const t = this.c.currentTime; N.forEach((n, i) => { if (abs(L[i] - M[n]) < .015 && !(L[i] === 0 && M[n] > 0)) return; M[n] = L[i]; this.play_[n]?.g.gain.setTargetAtTime(L[i], t, L[i] ? .5 : .9); });
    this.weather('tpour', .70 * sm(.22, .85, k)); this.weather('twind', .75 * sm(.05, .75, k) + .25 * f * k);
  }
  weather(n, v) { if (!this.c) return; const W = this.wx ??= {}, t = this.c.currentTime; let w = W[n]; if (!w) { if (!v || w === 0) return; W[n] = 0; this.load(n).then(B => { if (!B || !this.mad) { delete W[n]; return; } const q = this.loops[n], s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = B; s.loop = true; s.loopStart = q.start; s.loopEnd = q.end; g.gain.value = 0; s.connect(g).connect(this.sfx); s.start(0, q.start + random() * q.length); W[n] = { s, g, v: 0 }; }); return; } if (!this.mad) { w.g.gain.setTargetAtTime(0, t, .7); w.s.stop(t + 4); delete W[n]; return; } if (abs(v - w.v) < .01) return; w.v = v; w.g.gain.setTargetAtTime(v, t, .35); }
  // the music holds its breath for s seconds before a blow. Her layers come back on the first beat of their next part, so the drums and the choir fall together with it
  hold(s, to = .05) {
    if (!this.ready) return; const c = this.c, t = c.currentTime, at = t + s, g = this.lull.gain; if (this.held > t) return; this.held = at; g.cancelScheduledValues(t); g.setTargetAtTime(to, t, min(.14, s / 5)); g.setTargetAtTime(1, at - .012, .008);
    /* and in the last part of it rain, wind and sea all but stop too */ const e = this.calm.gain, z = max(t, at - .8); e.cancelScheduledValues(t); e.setTargetAtTime(.10, z, min(.1, (at - z) / 4)); e.setTargetAtTime(1, at - .015, .005);
    const N = ['dawn_tilly0', 'dawn_tilly1', 'dawn_tilly2'], A = this.play_[N[0]]; if (!A || s < .3 || !N.every(n => this.play_[n])) return; const q = this.loops[N[0]], part = q.length / 4, now = ((at - A.t0) % q.length + q.length) % q.length, to_ = Math.ceil(now / part - .15) % 4 * part;
    for (const n of N) { const p = this.play_[n], q = this.loops[n], o = c.createBufferSource(); o.buffer = p.s.buffer; o.loop = true; o.loopStart = q.start; o.loopEnd = q.end; o.connect(p.g); o.start(at, q.start + to_); p.s.stop(at); p.s = o; p.t0 = at - to_; }
  }
  // a sound from far away is late: m metres
  late(n, p, k, m = 343) { setTimeout(() => this.fx(n, p, k), m / .343); }
  // a sound that was worked out beforehand and lies in a file. What is not there in time is not played at all
  shot(n, to, rate = 1) { const c = this.c, t = c.currentTime; this.load(n).then(B => { if (!B || c.currentTime - t > .35) return; const s = c.createBufferSource(); s.buffer = B; s.playbackRate.value = rate; s.connect(to); s.start(); }); }
  // a spoken line, from second at on. The music steps back for it
  take(n) { return this.get(n).then(b => new Promise((r, j) => { const p = this.c.decodeAudioData(b, r, j); p?.catch?.(j); })).catch(e => { console.warn(n, e); return null; }); }
  speak(b, at = 0) { const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; if (this.under < 1) g.gain.value = 1.35; s.connect(g).connect(this.vox); s.start(0, at); s.g = g; s.onended = () => this.step(s); this.said = s; this.duck.gain.cancelScheduledValues(c.currentTime); this.duck.gain.setTargetAtTime(this.mad ? .38 : .65, c.currentTime, .08); if (this.under < 1) this.hush.gain.setTargetAtTime(this.under, c.currentTime, .08); return s; }
  // under: how much of all other sounds stays while somebody speaks (Big Tilly's sea is so loud that the words were lost in it)
  step(s) { if (this.said !== s) return; this.said = null; this.duck.gain.setTargetAtTime(1, this.c.currentTime + .15, .35); this.hush.gain.setTargetAtTime(1, this.c.currentTime + .1, .3); }
  unspeak(s) { const t = this.c.currentTime; s.g.gain.setTargetAtTime(0, t, .015); try { s.stop(t + .08); } catch { } this.step(s); }
  muffle(on) { if (this.ready) this.low.frequency.setTargetAtTime(on ? 700 : 20000, this.c.currentTime, .08); }
  // ---- building blocks
  bus(v, p, wet = .15) { const c = this.c, g = c.createGain(); let e = g, k = v; if (p && this.cam) { const m = this.cam.matrixWorldInverse.elements, x = m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12], y = m[1] * p.x + m[5] * p.y + m[9] * p.z + m[13], z = m[2] * p.x + m[6] * p.y + m[10] * p.z + m[14], d = Math.hypot(x, y, z); k *= 1 / (1 + max(0, d - 6) * .075); if (c.createStereoPanner) { const s = c.createStereoPanner(); s.pan.value = clamp(x / max(d, 5) * .8, -.8, .8); g.connect(s); e = s; } } g.gain.value = k; e.connect(this.sfx); if (wet) { const w = c.createGain(); w.gain.value = wet; e.connect(w).connect(this.rev); } return g; }
  tone(to, f, T, v, o = {}) { const c = this.c, t = c.currentTime + (o.at || 0), s = c.createOscillator(), g = c.createGain(); s.type = o.type || 'sine'; s.frequency.setValueAtTime(min(f, 2e4), t); if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + (o.ft || T)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a ?? .003)); g.gain.exponentialRampToValueAtTime(1e-4, t + T); s.connect(g).connect(to); s.start(t); s.stop(t + T + .02); }
  hiss(to, f, T, v, o = {}) { const c = this.c, t = c.currentTime + (o.at || 0), s = c.createBufferSource(); s.buffer = this.nb; s.loop = true; s.playbackRate.value = o.rate || 1; const l = c.createBiquadFilter(); l.type = o.type || 'bandpass'; l.frequency.setValueAtTime(f, t); if (o.f1) l.frequency.exponentialRampToValueAtTime(o.f1, t + T); l.Q.value = o.q ?? .8; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + (o.a ?? .002)); g.gain.exponentialRampToValueAtTime(1e-4, t + T); s.connect(l).connect(g).connect(to); s.start(t, random() * 1.8); s.stop(t + T + .02); }
  ping(to, f, v, T = .4, o = {}) { for (const [k, a, d] of [[1, 1, 1], [2.76, .5, .6], [5.4, .25, .35]]) this.tone(to, f * k, T * d, v * a, o); }
  // a sound worked out beforehand (roar.js), once
  bossVoice() { for (const f of [yell, tank]) this.track(f); }
  track(f) { let b = (this.tracks ??= new Map()).get(f); if (!b) { const sr = this.c.sampleRate, X = f(sr); b = this.c.createBuffer(1, X.length, sr); b.getChannelData(0).set(X); this.tracks.set(f, b); } return b; }
  made(to, f, rate = 1) { const s = this.c.createBufferSource(); s.buffer = this.track(f); s.playbackRate.value = rate; s.connect(to); s.start(); }
  // the lighthouse's beam in level 10's last fight: one warm chord that holds as long as it is fed, brighter and higher the warmer it is (k, 0 to 1). It lets go by itself
  glow(k, n) {
    const c = this.c, t = c.currentTime, hold = (g, v, a) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, a); g.gain.setTargetAtTime(0, t + .22, .07); };
    if (!this.beam) {
      const out = this.bus(1, null, .25), g = c.createGain(), l = c.createBiquadFilter(), h = c.createGain(), f = c.createBiquadFilter(), s = c.createBufferSource(), all = [s]; g.gain.value = h.gain.value = 0; l.type = 'lowpass'; l.frequency.value = 700; f.type = 'bandpass'; f.frequency.value = 4600; f.Q.value = .6;
      const os = [[50, .26], [57, .20], [62, .20], [66, .13], [69, .10], [74, .07]].flatMap(([m, v]) => [-4, 4].map(d => { const o = c.createOscillator(), a = c.createGain(); o.type = 'triangle'; o.frequency.value = midi(m); o.detune.value = d; a.gain.value = v / 2; o.connect(a).connect(l); o.start(); all.push(o); return [o, d]; }));
      l.connect(g).connect(out); s.buffer = this.nb; s.loop = true; s.connect(f).connect(h).connect(out); s.start(); this.beam = { g, l, h, os, end() { for (const x of all) x.stop(); g.disconnect(); h.disconnect(); out.disconnect(); } };
    }
    const S = this.beam; clearTimeout(S.off); S.off = setTimeout(() => { S.end(); this.beam = null; }, 1500);
    if (n) { hold(S.h, .035 + .012 * min(n, 4), .05); return; }
    hold(S.g, .30 + .14 * k, .04); S.l.frequency.setTargetAtTime(700 + 3300 * k, t, .08); for (const [o, d] of S.os) o.detune.setTargetAtTime(d + 200 * k, t, .08);
  }
  // the night light while it charges (k, 0 to 1): a hum that climbs an octave and a half, opens up and begins to flutter, faster and faster. It holds as long as it is fed
  // and lets go by itself, so nothing hums on in a pause
  charge(k) {
    const c = this.c, t = c.currentTime;
    if (!this.sun) {
      const out = this.bus(1, null, .25), g = c.createGain(), l = c.createBiquadFilter(), w = c.createGain(), lfo = c.createOscillator(), d = c.createGain(), all = [lfo]; g.gain.value = 0; l.type = 'lowpass'; l.Q.value = 5; l.frequency.value = 300; w.gain.value = 1; d.gain.value = 0; lfo.connect(d).connect(w.gain); lfo.start();
      const os = [[40, .30, 'sawtooth'], [40.09, .30, 'sawtooth'], [52, .16, 'triangle'], [59, .10, 'triangle'], [76, .035, 'sine']].map(([m, v, type]) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = midi(m); a.gain.value = v; o.connect(a).connect(l); o.start(); all.push(o); return o; });
      l.connect(w).connect(g).connect(out); this.sun = { g, l, lfo, d, os, end() { for (const x of all) x.stop(); g.disconnect(); out.disconnect(); } };
    }
    const S = this.sun; clearTimeout(S.off); S.off = setTimeout(() => { S.end(); this.sun = null; }, 1500); S.g.gain.cancelScheduledValues(t); S.g.gain.setTargetAtTime(.16 + .20 * k, t, .04); S.g.gain.setTargetAtTime(0, t + .12, .025);
    S.l.frequency.setTargetAtTime(280 + 3200 * k * k, t, .04); S.lfo.frequency.setTargetAtTime(5 + 17 * k, t, .04); S.d.gain.setTargetAtTime(.10 + .28 * k, t, .04); for (const o of S.os) o.detune.setTargetAtTime(1800 * k, t, .03);
  }
  // too many of the same at once is noise, not sound
  rare(n, gap) { const t = this.c.currentTime; if (t - (this.last[n] ?? -9) < gap) return true; this.last[n] = t; return false; }
  fx(n, p, k = 1) {
    if (!this.ready || this.c.state !== 'running' || this.rare(n, GAP[n] ?? .03)) return; const r = rnd(.94, 1.06), S = this;
    switch (n) {
      case 'step': { const b = S.bus(.30 * k, p, .05); S.hiss(b, 700 * r, .05, .5, { type: 'lowpass' }); S.tone(b, 130 * r, .05, .4, { f1: 70 }); break; }
      case 'stepwood': { const b = S.bus(.32 * k, p, .06); S.tone(b, 210 * r, .06, .5, { f1: 120, type: 'triangle' }); S.hiss(b, 1200 * r, .03, .3); break; }
      case 'jump': { const b = S.bus(.5, p, .08); S.tone(b, 260, .14, .22, { f1: 540, type: 'triangle' }); S.hiss(b, 900, .12, .2, { f1: 2200 }); break; }
      case 'double': case 'high': { const b = S.bus(.75, p, .15); S.hiss(b, 500, n === 'high' ? .55 : .32, .7, { f1: 2600, q: .6 }); S.tone(b, 120, .3, .5, { f1: 320, type: 'sawtooth' }); S.tone(b, 520, .16, .12, { f1: 1050, type: 'square' }); break; }
      case 'flip': case 'dodge': { const b = S.bus(.6, p, .08); S.hiss(b, 600, .22, .5, { f1: 1900, a: .03 }); break; }
      case 'land': { const b = S.bus(.35 + .5 * k, p, .1); S.tone(b, 110, .12, .7, { f1: 48 }); S.hiss(b, 800, .08, .4, { type: 'lowpass' }); break; }
      case 'whoosh': { const b = S.bus(.65, p, .06); S.hiss(b, 500 * r, .2, .7, { f1: 2400 * r, a: .05, q: 1.4 }); break; }
      case 'clonk': { const b = S.bus(.8, p, .2); S.ping(b, 620 * r, .35, .3); S.tone(b, 180, .12, .7, { f1: 70 }); S.hiss(b, 2400, .05, .5); break; }
      case 'slam': { const b = S.bus(1, p, .35); S.tone(b, 120, .5, 1, { f1: 34 }); S.hiss(b, 700, .3, .8, { f1: 150, type: 'lowpass' }); S.ping(b, 410, .25, .5); break; }
      case 'throw': { const b = S.bus(.6, p, .1); for (let i = 0; i < 6; i++) S.hiss(b, 900 + i * 60, .09, .5, { at: i * .085, a: .03, q: 2 }); break; }
      case 'caught': { const b = S.bus(.5, p, .1); S.ping(b, 900, .2, .12); S.hiss(b, 1500, .04, .4); break; }
      case 'crate': { const b = S.bus(.75, p, .15), f = 1 + min(k, 14) * .045; for (let i = 0; i < 4; i++) S.hiss(b, rnd(700, 2200) * f, rnd(.05, .14), .6, { at: i * .018, q: 2 }); S.tone(b, 230 * f * r, .1, .6, { f1: 90, type: 'triangle' }); S.tone(b, 340 * f, .06, .3, { type: 'square', f1: 200 }); break; }
      // boards breaking, glass and ice, a brass plate, its chains
      case 'wood': { const b = S.bus(.95 * k, p, .15); for (let i = 0; i < 7; i++) { const at = i ? rnd(.01, .22) : 0; S.hiss(b, rnd(900, 2600), .03, i ? .5 : 1, { at, q: 1.4 }); S.tone(b, rnd(240, 520), .05, i ? .35 : .8, { at, type: 'triangle', f1: 120 }); } S.tone(b, 110, .16, .9, { f1: 45 }); break; }
      case 'glass': { const b = S.bus(.75 * k, p, .3); S.hiss(b, 5200, .22, .8, { type: 'highpass' }); for (let i = 0; i < 12; i++) S.ping(b, rnd(1900, 6200), rnd(.08, .3), rnd(.08, .26), { at: rnd(0, .4) ** 1.4 }); S.tone(b, 130, .14, .6, { f1: 50 }); break; }
      case 'gong': { const b = S.bus(.24 * k, p, .5); for (const [f, l, d] of [[98, .55, 2.6], [147, .30, 2.2], [233, .26, 1.8], [311, .18, 1.4], [467, .14, 1.0], [718, .10, .6]]) S.ping(b, f * r, d, l); S.hiss(b, 2600, .10, .5); break; }
      case 'chain': { const b = S.bus(.6 * k, p, .15); for (let i = 0; i < 9; i++) S.ping(b, rnd(1100, 2900), .07, rnd(.12, .3), { at: i * .024 + rnd(0, .015) }); break; }
      case 'metal': { const b = S.bus(.7, p, .2); S.ping(b, 380 * r, .3, .35); S.hiss(b, 1800, .12, .5); S.tone(b, 160, .12, .5, { f1: 70 }); break; }
      case 'coin': { const b = S.bus(.30, null, .12), t = S.c.currentTime; S.tick = t - S.tickT < .45 ? min(S.tick + 1, 22) : 0; S.tickT = t; const f = midi(84 + [0, 2, 4, 7, 9][S.tick % 5] + 12 * (S.tick / 5 | 0) * .5); S.ping(b, f, .28, .13); break; }
      case 'tink': { const b = S.bus(.12, p, .1); S.ping(b, rnd(2600, 3600), .5, .09); break; }
      case 'soup': { const b = S.bus(.55, null, .2); [60, 64, 67, 72].forEach((m, i) => S.tone(b, midi(m + 12), .2, .3, { at: i * .055, type: 'triangle' })); break; }
      case 'ammo': { const b = S.bus(.55, null, .1); S.hiss(b, 2500, .04, .6); S.hiss(b, 1500, .05, .6, { at: .07 }); S.tone(b, 500, .08, .3, { at: .07, type: 'square', f1: 760 }); break; }
      case 'solder': { const b = S.bus(.5, null, .4); [76, 83, 88].forEach((m, i) => S.ping(b, midi(m), .25, .4, { at: i * .07 })); break; }
      case 'tacker': { const b = S.bus(.62, p, .10); S.hiss(b, 3200 * r, .035, .8, { q: .5 }); S.tone(b, 420 * r, .06, .7, { f1: 95, type: 'square' }); S.tone(b, 1700 * r, .03, .3, { f1: 700 }); break; }
      case 'paint': { const b = S.bus(.8, p, .15); S.tone(b, 170, .16, 1, { f1: 60 }); S.hiss(b, 500, .14, .7, { f1: 180, q: .7 }); S.tone(b, 700, .1, .25, { f1: 300, at: .01 }); break; }
      case 'splat': { const b = S.bus(1, p, .25); S.hiss(b, 900, .28, 1, { f1: 240, q: .6 }); S.tone(b, 200 * r, .2, .8, { f1: 55 }); for (let i = 0; i < 5; i++) S.tone(b, rnd(300, 900), .05, .3, { at: .03 + i * .03, f1: 200 }); break; }
      case 'horn': { const b = S.bus(1, p, .35); for (const f of [233, 294, 349, 235]) S.tone(b, f, .42, .30, { type: 'sawtooth', a: .008, f1: f * .97 }); S.tone(b, 90, .3, .8, { f1: 45 }); S.hiss(b, 1200, .22, .5, { f1: 400 }); break; }
      case 'toss': { const b = S.bus(.55, p, .08); S.hiss(b, 700, .15, .5, { f1: 1500, a: .03 }); S.tone(b, 300, .1, .3, { f1: 480 }); break; }
      case 'laid': { const b = S.bus(.7, p, .15); S.ping(b, 700, .3, .2); S.tone(b, 300, .07, .5, { at: .06, type: 'square', f1: 520 }); break; }
      case 'toast': { const b = S.bus(.6, p, .12); S.ping(b, 1250 * r, .3, .16); S.tone(b, 240, .07, .7, { f1: 520, type: 'triangle' }); break; }
      case 'cables': { const b = S.bus(.6, p, .15); S.hiss(b, 4200, .13, .7, { q: .4, type: 'highpass' }); S.tone(b, 100 * r, .14, .6, { type: 'sawtooth', f1: 85 }); S.tone(b, rnd(900, 2400), .05, .3, { type: 'square', f1: 400 }); break; }
      case 'flat': { const b = S.bus(.4, p, .1); S.tone(b, 330 * r, .13, .4, { type: 'triangle', f1: 440 }); S.hiss(b, 1900, .05, .5, { q: 3 }); break; }
      // a big sheet of paper: rolls out, tears, is crumpled; and what becomes of it in somebody's belly
      case 'unroll': { const b = S.bus(1, p, .2); S.hiss(b, 500, .34, 1, { f1: 3600, a: .10, q: .8 }); for (let i = 0; i < 9; i++) S.hiss(b, rnd(1500, 3200), .03, .5, { at: i * .035, q: 2 }); S.hiss(b, 900, .16, 1.2, { at: .36, f1: 220, q: .7 }); S.tone(b, 120, .14, .6, { at: .36, f1: 60 }); break; }
      case 'rip': { const b = S.bus(1 * k, p, .15); for (let i = 0; i < 12; i++) S.hiss(b, 1400 + i * 230 * r, .045, .9, { at: i * .022, q: 1.6 }); break; }
      // heavy canvas: comes tight with a bang that hums on; groans while somebody pulls at it
      case 'taut': { const b = S.bus(1.3 * k, p, .3); S.tone(b, 92, .34, 1, { f1: 44 }); S.hiss(b, 420, .16, 1.4, { f1: 130, q: .7 }); S.hiss(b, 2600, .05, .8, { q: 1.2 }); for (let i = 0; i < 5; i++) S.hiss(b, 300 - i * 30, .06, .5 - i * .08, { at: .07 + i * .055, q: 1.4 }); break; }
      case 'strain': { const b = S.bus(1 * k, p, .2); for (let i = 0; i < 16; i++) S.tone(b, 150 + i * 9 + 40 * sin2(i * 2.3), .05, .22 + i * .02, { at: i * .044, f1: 120 + i * 11, type: 'sawtooth' }); S.hiss(b, 700, .75, .4, { f1: 1900, a: .3, q: 1.6 }); break; }
      case 'crumple': { const b = S.bus(.9 * k, p, .12); for (let i = 0; i < 8; i++) S.hiss(b, rnd(1200, 5200), rnd(.02, .06), rnd(.4, 1), { at: rnd(0, .16), q: 2.4 }); break; }
      case 'gulp': { const b = S.bus(1.2, p, .1); S.tone(b, 150, .16, 1, { f1: 330 }); S.tone(b, 300, .22, .9, { at: .15, f1: 70 }); break; }
      case 'burp': { const b = S.bus(1.2, p, .3); for (let i = 0; i < 9; i++) S.tone(b, (88 + 26 * sin2(i)) * r, .075, .8, { at: i * .055, f1: 60, type: 'sawtooth' }); S.hiss(b, 420, .5, .5, { f1: 180, q: 1 }); break; }
      case 'boxed': { const b = S.bus(.9, p, .2); for (let i = 0; i < 5; i++) S.hiss(b, 700 + i * 260, .06, .8, { at: i * .05, q: 2 }); S.tone(b, 600, .3, .4, { at: .26, f1: 1200, type: 'triangle' }); S.hiss(b, 3000, .18, .5, { at: .28, q: 1.5, f1: 5000 }); break; }
      // the pearl: two soft knocks, felt more than heard. The shell tears open. Then the beat itself: the heart of something very big, right here, and the air that goes with it
      case 'clamready': { const b = S.bus(.5, null, .3); S.tone(b, 92, .28, .7, { f1: 52, a: .005 }); S.tone(b, 80, .34, .6, { f1: 44, at: .20, a: .005 }); S.ping(b, 1240, .5, .16); S.ping(b, 1860, .6, .11); break; }
      case 'clamsnap': { const b = S.bus(.6, p, .15); S.hiss(b, 1500, .07, .8, { f1: 3600 }); S.tone(b, 420, .06, .5, { type: 'square', f1: 160 }); S.ping(b, 1240 * r, .12, .18); S.hiss(b, 700, .16, .5, { f1: 2600, a: .10, at: .01 }); break; }
      case 'bigbeat': { const b = S.bus(.45 * k, null, .28); S.tone(b, 118, .75, 1.15, { f1: 27, ft: .45, a: .004 }); S.tone(b, 59, 1.1, .8, { f1: 24, a: .02 }); S.tone(b, 236, .16, .45, { type: 'triangle', f1: 60 }); S.hiss(b, 3200, .05, .6); S.tone(b, 88, .55, .62, { f1: 30, at: .19, a: .01 }); break; }
      case 'bigbeat2': { const b = S.bus(.34 * k, null, .55); S.hiss(b, 260, 1.2, .8, { f1: 1500, q: .7, a: .10 }); S.hiss(b, 4200, .85, .24, { f1: 700, a: .16, q: .6 }); S.tone(b, 147, 1.5, .17, { type: 'triangle', a: .06, f1: 146 }); S.tone(b, 220, 1.3, .10, { type: 'triangle', a: .08 }); break; }
      case 'pressed': { const b = S.bus(.42, p, .1); S.hiss(b, 2100, .06, .7, { f1: 600 }); S.tone(b, 300 * r, .08, .6, { type: 'square', f1: 70 }); break; }
      case 'plate': { const b = S.bus(.30, p, .15), f = rnd(620, 980); for (let i = 0, t = 0, d = .11; i < 6; i++, t += d, d *= .74) S.ping(b, f * (1 + i * .012), .30 * .8 ** i, .16, { at: t }); break; }
      case 'whistle': { const b = S.bus(.5, p, .3); S.tone(b, 1900, .9, .5, { f1: 520 }); break; }
      case 'cuckoo': { const b = S.bus(.6, p, .3); for (const [f, t] of [[740, 0], [587, .17]]) { S.tone(b, f, .20, .55, { at: t, a: .012, type: 'triangle' }); S.tone(b, f * 2, .14, .10, { at: t, a: .01 }); S.hiss(b, f * 1.6, .16, .22, { at: t, a: .012 }); } S.tone(b, 190, .05, .5, { f1: 90, type: 'square' }); break; }
      case 'flutter': { const b = S.bus(.3, p, .06); for (let i = 0; i < 4; i++) S.hiss(b, 900 + i * 160, .035, .5, { at: i * .05, a: .008 }); break; }
      case 'peck': { const b = S.bus(.6, p, .08); for (let i = 0; i < 3; i++) S.ping(b, rnd(1500, 1900) * r, .05, .35, { at: i * .035 }); S.tone(b, 260, .06, .7, { f1: 110 }); S.hiss(b, 2600, .10, .5); break; }
      // Ship in a Bottle: the cork, a ship's bell, its little guns, water running along
      case 'cork': { const b = S.bus(.8, p, .1); S.tone(b, 420, .07, .9, { f1: 1100 }); S.hiss(b, 1800, .05, .5); break; }
      case 'shipbell': { const b = S.bus(.5, p, .35); for (const t of [0, .16]) { S.ping(b, 1568, .7, .4, { at: t }); S.ping(b, 3520, .4, .15, { at: t }); } break; }
      case 'popgun': { const b = S.bus(.5, p, .12); S.tone(b, 330 * r, .07, .9, { f1: 80, type: 'triangle' }); S.hiss(b, 1500, .08, .7, { f1: 400 }); break; }
      case 'wash': { const b = S.bus(.5 * k, p, .1); S.hiss(b, 700, .55, .6, { f1: 1300, a: .2, q: .5 }); break; }
      // the Salvager: a big ship's horn, a foot of many tons in the water, its winch, the line drawn tight, a hull that gives way
      case 'tughorn': { const b = S.bus(1.1 * k, p, .6); for (const [f, g] of [[87, .55], [110, .45], [131, .4], [174, .25]]) { S.tone(b, f, 1.7, g, { type: 'sawtooth', a: .09, f1: f * .985 }); S.tone(b, f * 1.006, 1.6, g * .6, { type: 'triangle', a: .12 }); } S.hiss(b, 500, 1.6, .25, { a: .12, q: .8 }); break; }
      case 'tugstep': { const b = S.bus(1.1 * k, p, .35); S.tone(b, 62, .55, 1.2, { f1: 24, a: .004 }); S.hiss(b, 300, .7, .7, { f1: 1400, a: .06, q: .5, at: .04 }); S.tone(b, 190 * r, .3, .25, { type: 'sawtooth', f1: 90, at: .02 }); break; }
      case 'winch': { const b = S.bus(.6 * k, p, .12); for (let i = 0; i < 3; i++) S.hiss(b, 2100 + i * 200, .025, .7, { at: i * .045, q: 2 }); S.tone(b, 140 * r, .12, .4, { type: 'square', f1: 120 }); break; }
      case 'twang': { const b = S.bus(.9, p, .3); S.tone(b, 98, 1.1, .8, { type: 'sawtooth', f1: 94, a: .003 }); S.tone(b, 196, .7, .5, { type: 'triangle', f1: 190 }); S.ping(b, 880, .5, .2); break; }
      case 'groan': { const b = S.bus(k, p, .45); S.tone(b, 70, 1.8, .7, { type: 'sawtooth', f1: 38, a: .2 }); S.tone(b, 212, 1.2, .3, { type: 'sawtooth', f1: 120, a: .15, at: .2 }); S.hiss(b, 420, 1.6, .4, { f1: 160, a: .2, q: 2 }); break; }
      case 'mortar': { const b = S.bus(1, p, .25); S.tone(b, 120, .25, 1.1, { f1: 40 }); S.hiss(b, 700, .3, .7, { f1: 200 }); break; }
      // a sail that throws him: cloth drawn tight. The bronze ring on its mast
      case 'sailclap': { const b = S.bus(1, p, .2); S.tone(b, 110, .3, 1, { f1: 260 }); S.hiss(b, 900, .16, .8, { f1: 2600 }); break; }
      case 'ringrun': { const b = S.bus(.35 * k, p, .15); S.hiss(b, 1700, .2, .5, { a: .05, q: 3 }); S.ping(b, 640 * r, .22, .3); break; }
      case 'spinup': { const b = S.bus(.6, p, .15); S.tone(b, 70, .5, .5, { type: 'sawtooth', f1: 190 }); S.hiss(b, 500, .5, .5, { f1: 1800, a: .1, q: .8 }); S.ping(b, 1500 * r, .05, .3); break; }
      case 'spinhum': { const b = S.bus(.30 + .12 * k, p, .1); S.tone(b, 120 + 90 * k, .16, .45, { type: 'triangle', f1: 126 + 96 * k, a: .04 }); S.hiss(b, 700 + 900 * k, .17, .55, { f1: 900 + 1000 * k, a: .05, q: .7 }); if (random() < .5) S.tone(b, 74, .07, .7, { f1: 52 }); break; }
      case 'sucked': { const b = S.bus(.6, p, .15); S.hiss(b, 300, .34, .7, { f1: 2600, a: .16, q: 1.1 }); S.tone(b, 260 * r, .3, .35, { f1: 900 }); break; }
      case 'spingulp': { const b = S.bus(.6, p, .1); S.ping(b, midi(72 + Math.round(k * 7)), .14, .5); S.tone(b, 95, .16, .8, { f1: 50 }); break; }
      case 'servo': { const b = S.bus(.45, p, .12); S.tone(b, 210, .30, .4, { f1: 330, type: 'sawtooth' }); S.tone(b, 424, .30, .12, { f1: 655, type: 'square' }); S.hiss(b, 2600, .3, .2, { a: .05, q: .8 }); break; }
      case 'gush': { const b = S.bus(1, p, .3); S.hiss(b, 900, 2.4, .9, { f1: 420, a: .12, q: .5 }); S.hiss(b, 3000, 1.8, .4, { f1: 1500, a: .2, q: .6 }); S.tone(b, 70, 1.2, .5, { f1: 44 }); break; }
      case 'spinout': { const b = S.bus(.8, p, .2); S.hiss(b, 1600, .28, .7, { f1: 350, q: .6 }); S.tone(b, 170, .24, .8, { f1: 60 }); break; }
      case 'lampcharge': S.charge(k); break;
      case 'sunray': S.glow(k); break;
      case 'lampfull': { const b = S.bus(.5, p, .35); S.ping(b, midi(88), .22, .5); S.ping(b, midi(95), .16, .6, { at: .05 }); S.tone(b, 190, .07, .5, { f1: 90 }); break; }
      // let go. A tap: a short bright chirp. Full: a crack, a tone that falls from high up, weight below it and a long tail
      case 'laser': { const b = S.bus(.40 + .30 * k, p, .2 + .25 * k), T = .16 + .55 * k; S.hiss(b, 5200, .04 + .05 * k, .7); S.tone(b, 2300 - 500 * k, T, .30, { type: 'sawtooth', f1: 260 - 170 * k }); S.tone(b, 3400 - 900 * k, T * .7, .16, { type: 'square', f1: 420 - 200 * k }); S.hiss(b, 3800, T * 1.3, .30 + .3 * k, { f1: 380, q: .9 }); if (k > .3) { S.tone(b, 150, .22 + .5 * k, 1.1 * k, { f1: 34 }); S.tone(b, 74, .5 * k, .5 * k, { type: 'sawtooth', f1: 40 }); S.hiss(b, 900, .9 * k, .22 * k, { at: .08, f1: 200, a: .05 }); } break; }
      case 'sear': { const b = S.bus(.3 + .4 * k, p, .2); S.hiss(b, 6200 * r, .16 + .22 * k, .5, { f1: 2400, q: .7 }); S.tone(b, 520 * r, .09, .4, { type: 'square', f1: 160 }); break; }
      // the toaster goes: his swing, and the springs in it
      case 'fling': { const b = S.bus(.65, p, .1); S.hiss(b, 520 * r, .24, .75, { f1: 2100, a: .07, q: 1.2 }); S.ping(b, 940 * r, .07, .3, { at: .12 }); S.ping(b, 1240 * r, .05, .25, { at: .17 }); break; }
      case 'glint': { const b = S.bus(.22, p, .3); S.ping(b, 1760 * r, .3, .35, { a: .02 }); break; }
      case 'piano': { const b = S.bus(1.1, p, .6); for (const m of [28, 35, 41, 44, 50, 53, 57, 60, 63, 66]) S.ping(b, midi(m) * rnd(.99, 1.01), .16, 1.8, { at: rnd(0, .03) }); S.tone(b, 90, .5, 1, { f1: 30 }); S.hiss(b, 900, .35, .9, { f1: 200 }); break; }
      // Big Tilly: her heart far under the water, her voice, a hill of water that falls down, her tail, the sea running into her
      case 'tsong': { const b = S.bus(1.1 * k, p, .9), q = rnd(.9, 1.1); for (const [f, v, d] of [[58, .5, 0], [87, .34, .1], [116.5, .22, .25]]) { S.tone(b, f * q, 2.6, v, { f1: f * q * 1.5, ft: .9, a: .5, type: 'sawtooth', at: d }); S.tone(b, f * 1.5 * q, 2.0, v * .9, { f1: f * .72 * q, a: .5, type: 'triangle', at: d + 1.1 }); } S.hiss(b, 240, 2.8, .35, { a: .8, q: 1.2, f1: 120 }); break; }
      case 'tsurge': { const b = S.bus(1.25 * k, p, .6); S.hiss(b, 260, 2.6, 1, { a: .08, f1: 900, type: 'lowpass' }); S.hiss(b, 2600, 1.9, .28, { a: .25, f1: 700, q: .5 }); S.tone(b, 70, 1.1, .9, { f1: 28 }); break; }
      case 'tfall': { const b = S.bus(1.1 * k, p, .5); /* soft at both ends: many of them, one over the other, are one long fall */ S.hiss(b, 340 * r, 5.2, .62, { a: 2.3, f1: 280, type: 'lowpass' }); S.hiss(b, 1500 * r, 4.8, .15, { a: 2.1, f1: 1200, q: .4 }); break; }
      case 'tin': { const b = S.bus(1.2 * k, p, .5); S.hiss(b, 260, 1.9, .9, { a: 1.5, f1: 760, q: 1.4 }); S.hiss(b, 1200, 1.8, .22, { a: 1.5, f1: 2600, q: .7 }); S.tone(b, 41, 1.8, .4, { f1: 58, a: 1.2, type: 'sawtooth' }); break; }
      case 'tout': { const b = S.bus(1.5 * k, p, .6); S.hiss(b, 900, 1.9, 1, { a: .03, f1: 180, type: 'lowpass' }); S.hiss(b, 2400, 1.3, .5, { a: .02, f1: 500, q: .6 }); S.tone(b, 74, 1.6, .8, { f1: 30, a: .03 }); S.tone(b, 52, 1.5, .4, { f1: 34, a: .05, type: 'sawtooth' }); break; }
      case 'tslap': { const b = S.bus(1.5 * k, p, .8); S.hiss(b, 1800, .16, 1, { f1: 300, type: 'lowpass' }); S.tone(b, 120, .7, 1, { f1: 26 }); S.hiss(b, 500, 1.8, .7, { a: .05, f1: 140, type: 'lowpass' }); break; }
      case 'tgulp': { const b = S.bus(.9 * k, p, .4); S.hiss(b, 220, 1.0, .9, { a: .4, f1: 520, q: 1.6 }); S.tone(b, 48, 1.0, .5, { f1: 66, a: .4, type: 'sawtooth' }); break; }
      // the storm (storm.py makes these): thunder far off, over the next wave, a bolt right here; she roars, moves, breathes; a hill of water that breaks after 3.6 s, the sea running into a hole, the hole slamming shut
      case 'tthunder': case 'tnear': S.shot(n, S.bus(1.5 * k, p, 0), rnd(.84, 1.10)); break;
      case 'tcrack': case 'tshut': case 'twall': case 'thole': S.shot(n, S.bus(1.5 * k, p, 0), rnd(.96, 1.04)); break;
      case 'troar': case 'tgroan': case 'tbreath': S.shot(n, S.bus(1.6 * k, p, 0), rnd(.95, 1.04)); break;
      case 'boom': { const b = S.bus(1.05 * k, p, .4); S.tone(b, 150, .55, 1, { f1: 32 }); S.hiss(b, 1400, .5, 1, { f1: 110, type: 'lowpass' }); S.hiss(b, 3000, .07, .6); break; }
      case 'hit': { const b = S.bus(.55, p, .08); S.hiss(b, 1900 * r, .05, .7, { q: 1.5 }); S.tone(b, 380 * r, .07, .5, { f1: 160, type: 'square' }); break; }
      case 'clang': { const b = S.bus(.5, p, .2); S.ping(b, 1500 * r, .35, .22); break; }
      case 'dead': { const b = S.bus(.85, p, .2); S.ping(b, 300 * r, .3, .4); S.tone(b, 700, .35, .35, { type: 'square', f1: 70 }); for (let i = 0; i < 5; i++) S.hiss(b, rnd(1000, 3500), .07, .6, { at: .03 + i * .05, q: 3 }); break; }
      case 'alert': { const b = S.bus(.5, p, .15); S.tone(b, 520, .08, .4, { type: 'square' }); S.tone(b, 780, .13, .4, { type: 'square', at: .09 }); break; }
      case 'wind': { const b = S.bus(.42, p, .12); S.tone(b, 300, .38, .4, { type: 'sawtooth', f1: 950, a: .08 }); break; }
      case 'leap': { const b = S.bus(.6, p, .1); S.tone(b, 420, .22, .5, { type: 'sawtooth', f1: 180 }); S.hiss(b, 1600, .2, .5, { f1: 700 }); break; }
      case 'foeshot': { const b = S.bus(.5, p, .12); S.tone(b, 900, .16, .5, { type: 'triangle', f1: 260 }); S.hiss(b, 1800, .05, .4); break; }
      case 'siren': { const b = S.bus(.7, p, .25); for (let i = 0; i < 4; i++) S.tone(b, i % 2 ? 620 : 470, .2, .35, { type: 'square', at: i * .22, a: .01 }); break; }
      case 'charge': { const b = S.bus(.8, p, .15); S.tone(b, 60, 1.2, .8, { type: 'sawtooth', f1: 130 }); S.hiss(b, 500, 1.1, .5, { f1: 1200, a: .1 }); break; }
// the Foreman: he fills his bellows, beats his tank, yells
      case 'roar': { const b = S.bus(1, p, .4); S.hiss(b, 380, .55, .9, { f1: 1500, a: .4, q: 1.2 }); S.tone(b, 62, .5, .5, { type: 'sawtooth', a: .25, f1: 118 }); S.hiss(b, 3000, .4, .25, { a: .3, q: 2 }); break; }
      case 'chest': { S.made(S.bus(1.1, p, .5), tank, (k < 0 ? .90 : 1.12) * rnd(.97, 1.03)); break; }
      case 'yell': { S.made(S.bus(1.7 * k, p, .6), yell, (k < 1 ? 1.14 : 1) * rnd(.98, 1.02)); const t = S.c.currentTime; S.duck.gain.cancelScheduledValues(t); S.duck.gain.setTargetAtTime(.45, t, .05); S.duck.gain.setTargetAtTime(1, t + 1.3, .3); break; }
// high in the snow: a bell on the line, an engine's whistle, wind, ice
      // a lamp behind a window; and the loudest alarm clock in the world: two bells and a hammer between them that never quite keeps still
      case 'window': { const b = S.bus(.34, p, .35); S.tone(b, 1250 * r, .03, .5, { type: 'square', f1: 600 }); S.ping(b, midi(76 + [0, 3, 5, 7, 10, 12][random() * 6 | 0]), .9, .26, { at: .02, a: .012 }); break; }
      case 'pour': { const b = S.bus(.5, p, .12); for (let i = 0; i < 26; i++) S.tone(b, rnd(420, 620) + i * 22, .06, .16, { at: i * .075 + rnd(0, .03), f1: 900 + i * 26 }); S.hiss(b, 2400, 2.0, .10, { a: .1, q: 1.2 }); break; }
      case 'ringing': { const b = S.bus(1.25 * k, null, .55), n = 74, at = i => i * .052 + rnd(0, .004); for (let i = 0; i < n; i++) { const e = min(1, .35 + i / 7) * (i > n - 9 ? (n - i) / 9 : 1), f = i % 2 ? 1480 : 1245; S.tone(b, f, .20, .34 * e, { at: at(i) }); S.tone(b, f * 2.42, .10, .20 * e, { at: at(i) }); S.tone(b, f * 4.1, .05, .12 * e, { at: at(i) }); if (i % 2) S.hiss(b, 5200, .018, .30 * e, { at: at(i), q: 1.4 }); } for (const f of [622, 740, 1245, 1480]) S.tone(b, f, 6.2, .10, { a: .5, at: .3 }); break; }
      case 'key': { const b = S.bus(.8, p, .4), f = 262 * 2 ** (k / 12); S.tone(b, f, .7, .5, { type: 'triangle', a: .004 }); S.tone(b, f * 2, .4, .2, { a: .004 }); S.tone(b, f * 3, .2, .08); break; }
      // the bell of a clock tower
      case 'toll': { const b = S.bus(.9 * k, p, .6); for (const [f, v, d] of [[98, .55, 5.5], [196, .5, 4.2], [233, .34, 3.4], [294, .22, 2.6], [392, .26, 2.2], [523, .12, 1.4], [784, .08, .8]]) S.tone(b, f, d, v, { a: .006 }); S.hiss(b, 900, .12, .4); break; }
      case 'bell': { const b = S.bus(.75, p, .45); for (let i = 0; i < 7; i++) S.ping(b, 1046 * (i % 2 ? 1 : 1.19), .3, .28, { at: i * .20 }); break; }
      case 'trainhorn': { const b = S.bus(.8, p, .6); for (const f of [466, 554, 698]) { S.tone(b, f, .95, .22, { type: 'triangle', a: .05, f1: f * 1.012 }); S.tone(b, f * 2, .9, .05, { type: 'sawtooth', a: .06 }); } S.hiss(b, 2600, 1, .22, { a: .05, q: 1.5 }); break; }
      // the clockworks: one beat of something very heavy, a bell as big as a room, a magnet that takes hold
      case 'tick': { const b = S.bus(.5, p, .5), f = S.tock = S.tock === 196 ? 165 : 196; S.tone(b, f, .10, .8, { f1: f * .5 }); S.ping(b, f * 3.1 * r, .22, .22); S.hiss(b, 1500, .03, .5); break; }
      case 'ding': { const b = S.bus(.8, p, .6); for (const [f, v, T] of [[104, .8, 2.4], [208, .5, 1.9], [249, .4, 1.6], [312, .3, 1.2], [419, .3, .9]]) S.tone(b, f * r, T, v); S.hiss(b, 1400, .05, .6); break; }
      case 'magstep': { const b = S.bus(.5, p, .12); S.ping(b, 640 * r, .16, .10); S.tone(b, 150, .07, .7, { f1: 80 }); S.hiss(b, 2900, .02, .6); break; }
      case 'gust': { const b = S.bus(.9, p, .3); S.hiss(b, 260, 2.4, .9, { f1: 900, a: .8, q: 1.2 }); S.hiss(b, 1500, 1.9, .22, { f1: 700, a: 1, q: 5 }); break; }
      case 'crack': { const b = S.bus(.7, p, .3); for (let i = 0; i < 4; i++) S.hiss(b, rnd(2400, 5200), .03, .7, { at: i * rnd(.05, .11), q: 3 }); S.ping(b, 1900 * r, .15, .2); break; }
      case 'ice': { const b = S.bus(.9, p, .35); for (let i = 0; i < 8; i++) S.ping(b, rnd(1500, 4200), .16, rnd(.1, .3), { at: rnd(0, .14) }); S.hiss(b, 3400, .16, .6); S.tone(b, 160, .12, .6, { f1: 60 }); break; }
      case 'snowpuff': { const b = S.bus(.9, p, .1); S.hiss(b, 600 * r, .22, .9, { type: 'lowpass', f1: 200 }); S.tone(b, 120, .14, .5, { f1: 50 }); break; }
      case 'steam': { const b = S.bus(.8, p, .3); S.hiss(b, 4200, 1.4, .8, { type: 'highpass', a: .05 }); S.tone(b, 1300, .5, .15, { f1: 1900 }); break; }
      case 'foot': { const b = S.bus(.9, p, .3); S.tone(b, 80, .3, 1, { f1: 34 }); S.hiss(b, 500, .15, .5, { type: 'lowpass' }); break; }
      case 'hurt': { const b = S.bus(.9, null, .1); S.tone(b, 330, .2, .5, { type: 'square', f1: 130 }); S.hiss(b, 900, .1, .7); S.tone(b, 110, .2, .8, { f1: 50 }); break; }
      case 'fuse': { const b = S.bus(.6, p, .1); for (let i = 0; i < (k || 5); i++) S.tone(b, 1150 + i * 90, .06, .5, { type: 'square', at: i * .15 }); break; }
      case 'forge': { const b = S.bus(.8, null, .3); S.hiss(b, 260, .75, .6, { f1: 3200, a: .5, q: 1.1 }); S.tone(b, 70, .8, .5, { f1: 210 }); [55, 62, 67].forEach((m, i) => S.ping(b, midi(m), .5, .12, { at: .1 + i * .09 })); break; }
      case 'fit': { const b = S.bus(k ? .9 : .5, null, .12); S.ping(b, (k ? 330 : 620) * r, k ? .4 : .22, .3); S.hiss(b, k ? 900 : 2400, k ? .12 : .05, .6); if (k) S.tone(b, 150, .16, .7, { f1: 60 }); break; }
      // time nearly stops: a drop, a long breath, a low chord that opens
      case 'reveal': { const b = S.bus(.42, null, .5); S.tone(b, 190, 1.1, 1, { f1: 38 }); S.hiss(b, 2600, .10, .9); S.hiss(b, 5200, 1.7, .5, { f1: 260, q: 1.1, a: .02 }); for (const [m, v] of [[45, .30], [52, .24], [57, .20], [61, .16], [64, .14]]) S.tone(b, midi(m), 2.3, v, { type: 'sawtooth', a: .05, f1: midi(m) * 1.004 }); [81, 85, 88, 93].forEach((m, i) => S.ping(b, midi(m), .10, 1.2, { at: .10 + i * .07 })); break; }
      // the stage of a last level: a lamp goes on, horns, tacks, the last chord, wet things
      case 'show_clunk': { const b = S.bus(.8, null, .5); S.tone(b, 150, .12, .9, { f1: 60 }); S.hiss(b, 1900, .04, .6); S.tone(b, 118, .9, .05, { type: 'sawtooth', a: .2 }); break; }
      case 'show_brass': { const b = S.bus(.40, null, .45), L = [[53, 57], [57, 60], [65, 69, 72, 77]][k] || [60], T = k === 2 ? .62 : .20; for (const m of L) for (const d of [.997, 1.004]) { S.tone(b, midi(m) * d, T, .26, { type: 'sawtooth', a: .018, f1: midi(m) * d * 1.001 }); S.tone(b, midi(m) * d * 2, T * .6, .10, { type: 'square', a: .02 }); } S.hiss(b, 1500, .05, .5); S.tone(b, 140, .16, .9, { f1: 48 }); break; }
      case 'show_tack': { const b = S.bus(.5, null, .2); S.hiss(b, 2600 * r, .03, .8); S.tone(b, 300 * r, .05, .6, { f1: 120 }); S.ping(b, 1500 * r, .10, .12, { at: .02 }); break; }
      case 'show_crash': { const b = S.bus(.34, null, .6); S.hiss(b, 6800, 1.9, .9, { type: 'highpass', q: .5 }); S.tone(b, 120, .5, 1, { f1: 40 }); for (const m of [41, 53, 60, 65, 69, 77]) S.tone(b, midi(m), 1.5, .17, { type: 'sawtooth', a: .02, f1: midi(m) * 1.003 }); [84, 89, 93, 96].forEach((m, i) => S.ping(b, midi(m), .12, .9, { at: .12 + i * .08 })); break; }
      case 'show_beat': { const b = S.bus(.46 + .06 * k, null, .4); S.tone(b, 118, .7, 1.1, { f1: 29, ft: .42, a: .004 }); S.tone(b, 236, .14, .4, { type: 'triangle', f1: 62 }); S.hiss(b, 420, .7, .5, { f1: 1500, q: .7, a: .06 }); S.tone(b, 90, .5, .55, { f1: 31, at: .19, a: .01 }); [58, 62, 65].slice(0, 1 + k).forEach(m => S.tone(b, midi(m), 1.0, .12, { type: 'triangle', a: .03, at: .05 })); break; }
      case 'show_land': { const b = S.bus(.8, null, .2); S.tone(b, 170, .14, .9, { f1: 62 }); S.hiss(b, 900, .06, .6); S.ping(b, 720, .16, .35); break; }
      case 'show_drip': { const b = S.bus(.6, null, .7); S.tone(b, 520, .10, .6, { f1: 1500, ft: .06 }); S.tone(b, 900, .06, .3, { f1: 1900, at: .13 }); break; }
      case 'show_thump': { const b = S.bus(.7, null, .25); S.tone(b, 210, .22, 1, { f1: 48 }); S.hiss(b, 700, .10, .8, { type: 'lowpass' }); S.tone(b, 330, .08, .3, { f1: 700, type: 'triangle' }); break; }
      case 'show_plop': { const b = S.bus(.5, null, .2), f = 240 + (k * 67) % 260; S.tone(b, f, .08, .9, { f1: f * 2.1, ft: .06 }); S.hiss(b, 1200, .03, .4); break; }
      case 'show_splat': { const b = S.bus(k ? .85 : .45, null, .2); S.hiss(b, k ? 900 : 1500, k ? .22 : .10, .9, { f1: 300, q: .5 }); S.hiss(b, 3400 * r, k ? .30 : .12, .35, { f1: 1200, at: .03 }); S.tone(b, 130, .10, .6, { f1: 55 }); break; }
      case 'show_honk': { const b = S.bus(.34, null, .6); for (const [f, v] of [[233, .30], [294, .26], [349, .24], [466, .18], [117, .30]]) for (const d of [.995, 1.006]) { S.tone(b, f * d * .94, 1.18, v, { type: 'sawtooth', a: .03, f1: f * d, ft: .12 }); S.tone(b, f * d * 2, 1.1, v * .3, { type: 'square', a: .04 }); } S.tone(b, 90, .3, 1, { f1: 45 }); S.hiss(b, 1100, 1.1, .5, { q: .7, a: .03 }); break; }
      case 'show_baa': { const b = S.bus(.20, null, .5), f = 420 * r; for (let i = 0; i < 6; i++) S.tone(b, f * (i & 1 ? 1.07 : 1), .085, .6, { type: 'sawtooth', at: i * .07, a: .01 }); S.hiss(b, 1400, .4, .3, { q: 3 }); break; }
      case 'show_clack': { const b = S.bus(.42, null, .25), f = 210 + (k * 53) % 170; S.tone(b, f, .07, .9, { f1: f * .5 }); S.hiss(b, 1700 * r, .035, .8); S.ping(b, f * 3.1, .10, .08); break; }
      case 'show_sunup': { const b = S.bus(.34, null, .7); [58, 62, 65, 70, 74, 77, 82].forEach((m, i) => { S.tone(b, midi(m), 1.6 - i * .1, .20, { type: 'triangle', at: i * .075, a: .05 }); S.ping(b, midi(m + 12), .14, 1, { at: i * .075 }); }); break; }
      case 'show_tick': { const b = S.bus(.4, null, .3); S.ping(b, k & 1 ? 1250 : 1650, .05, .5); S.tone(b, k & 1 ? 320 : 430, .035, .5, { f1: 180, type: 'square' }); break; }
      case 'show_cuck': { const b = S.bus(.42, null, .35), f = k & 1 ? 587 : 740; S.tone(b, f, .17, .55, { a: .010, type: 'triangle' }); S.tone(b, f * 2, .11, .10, { a: .01 }); S.hiss(b, f * 1.6, .13, .22, { a: .01 }); for (let i = 0; i < 4; i++) S.hiss(b, 900 + i * 160, .035, .3, { at: .06 + i * .045, a: .008 }); break; }
      case 'show_noon': { const b = S.bus(.19, null, .6); for (let i = 0; i < 3; i++) for (const [f, t, v] of [[740, 0, .5], [587, .20, .5], [932, 0, .26], [740, .20, .26]]) { S.tone(b, f, .20, v, { at: .36 + i * .425 + t, a: .012, type: 'triangle' }); S.hiss(b, f * 1.6, .15, v * .3, { at: .36 + i * .425 + t, a: .012 }); } for (const m of [50, 62, 69, 74]) S.ping(b, midi(m), 1.6, .13, { at: .36 }); break; }
      case 'show_flap': { const b = S.bus(.30, null, .2); S.hiss(b, 2300 * r, .018, .9); S.tone(b, 620 * r, .02, .5, { f1: 300 }); break; }
      case 'show_ring': { const b = S.bus(.22, null, .4), f = 1180 * [1, 1.12, .94, 1.26][k & 3]; for (let i = 0; i < 9; i++) { S.ping(b, f, .5, .10, { at: i * .042 }); S.ping(b, f * 1.27, .35, .10, { at: i * .042 + .02 }); } break; }
      case 'show_zap': { const b = S.bus(.38, null, .5); S.hiss(b, 4200, .30, .9, { f1: 900, q: .4 }); for (let i = 0; i < 5; i++) S.tone(b, 90 + random() * 160, .05, .6, { type: 'sawtooth', at: i * .045, f1: 60 }); S.tone(b, 70, .6, .9, { f1: 36 }); S.hiss(b, 220, 1.2, .8, { type: 'lowpass', a: .05, at: .05 }); break; }
      case 'show_bulb': { const b = S.bus(.26, null, .4); S.ping(b, midi(72 + [0, 4, 7, 12, 16][k % 5]), .5, .25); S.hiss(b, 5200, .02, .6); break; }
      case 'show_launch': { const b = S.bus(.6, null, .3); S.tone(b, 260, .30, 1, { f1: 46 }); S.hiss(b, 900, .25, .8, { f1: 200, q: .5 }); S.tone(b, 300, .7, .22, { f1: 1300, type: 'triangle', at: .05, a: .1 }); break; }
      case 'show_piano': { const b = S.bus(.38, null, .6); S.tone(b, 120, .5, 1, { f1: 34 }); S.hiss(b, 700, .4, 1, { f1: 200, q: .4 }); S.hiss(b, 2600, .12, .7); for (const m of [29, 36, 41, 48, 50, 55, 58, 63, 67]) { S.tone(b, midi(m), 1.7, .15, { type: 'triangle', a: .002 }); S.ping(b, midi(m + 12), .16, 1.2, { at: random() * .03 }); } break; }
      case 'show_note': { const b = S.bus(.28, null, .55), L = [53, 57, 60, 65, 69, 72, 77, 81, 84, 89, 93, 96, 101], m = L[min(k, L.length - 1)]; S.tone(b, midi(m), .9, .5, { type: 'triangle', a: .002 }); S.ping(b, midi(m), .5, .8); S.tone(b, midi(m) * 2, .3, .14, { a: .002 }); S.hiss(b, 1800, .012, .3); break; }
      case 'show_pop': { const b = S.bus(.45, null, .25); S.ping(b, 1650 * r, .45, .22); S.tone(b, 340 * r, .09, .7, { f1: 760, ft: .07 }); S.hiss(b, 2600, .03, .5); break; }
      case 'show_egg': { const b = S.bus(.6, null, .2); S.tone(b, 240, .14, .9, { f1: 70 }); S.hiss(b, 900, .16, .8, { f1: 300, q: .6 }); S.hiss(b, 6000, .9, .20, { at: .1, a: .1 }); break; }
      case 'show_ratchet': { const b = S.bus(.52, null, .5); for (let i = 0; i < 5; i++) { S.hiss(b, 2400, .02, .8, { at: i * .05 }); S.tone(b, 420, .03, .6, { f1: 160, at: i * .05 }); } S.tone(b, 74, .5, 1, { f1: 40, at: .24 }); S.ping(b, 392 * [1, 1.125, 1.26][k % 3], .5, .9, { at: .24 }); S.hiss(b, 500, .3, .8, { type: 'lowpass', at: .24 }); break; }
      case 'levelup': { const b = S.bus(.6, null, .5); [67, 72, 76, 79, 84].forEach((m, i) => S.ping(b, midi(m), .24, .5, { at: i * .06 })); break; }
      case 'switch': { const b = S.bus(.45, null, .05); S.hiss(b, 2100, .03, .6); S.tone(b, 700, .05, .3, { type: 'square', at: .03 }); break; }
      case 'dry': { const b = S.bus(.6, null, .05); S.hiss(b, 2800, .03, .7); S.tone(b, 200, .05, .4, { type: 'square' }); break; }
      case 'ui': { const b = S.bus(.4, null, .05); S.tone(b, 620, .06, .4, { type: 'triangle', f1: 820 }); break; }
      case 'buy': { const b = S.bus(.6, null, .3); S.hiss(b, 3000, .04, .7); [72, 79, 84].forEach((m, i) => S.ping(b, midi(m), .3, .5, { at: .06 + i * .07 })); break; }
      case 'no': { const b = S.bus(.5, null, .05); S.tone(b, 190, .12, .5, { type: 'square' }); S.tone(b, 150, .16, .5, { type: 'square', at: .11 }); break; }
      case 'talk': { const b = S.bus(.11 * k, null, .04); S.tone(b, p * rnd(.92, 1.1), .045, .6, { type: 'triangle', f1: p * rnd(.85, 1.2) }); break; }
      case 'splash': { const b = S.bus(1, p, .4); S.hiss(b, 900, .7, 1, { f1: 300, a: .02, q: .5 }); S.tone(b, 200, .25, .6, { f1: 60 }); break; }
      case 'whipcast': { const b = S.bus(.8, p, .15); S.hiss(b, 900, .16, .7, { f1: 5200, a: .01, q: 1.6 }); S.tone(b, 240, .16, .35, { f1: 1500, type: 'sawtooth' }); break; }
      case 'whiplatch': { const b = S.bus(.9, p, .3); S.ping(b, 820 * r, .4, .4); S.ping(b, 1230 * r, .25, .2); S.tone(b, 130, .5, .5, { f1: 62, type: 'sawtooth' }); S.hiss(b, 3200, .08, .6); break; }
      case 'whipback': { const b = S.bus(.7, p, .15); S.hiss(b, 4200, .18, .6, { f1: 700, q: 1.4 }); S.tone(b, 1300, .14, .25, { f1: 210, type: 'sawtooth' }); break; }
      // the points that reel him in: lower and rounder than the swing's beam, a winch that runs up, and a bell when he flies past. k: how long the way is
      case 'reelcast': { const b = S.bus(.8, p, .15); S.hiss(b, 700, .16, .7, { f1: 3600, a: .01, q: 1.6 }); S.tone(b, 160, .16, .4, { f1: 900, type: 'square' }); break; }
      case 'reellatch': { const b = S.bus(.95, p, .3); S.ping(b, 520 * r, .4, .45); S.ping(b, 780 * r, .28, .25); S.tone(b, 95, .3, .8, { f1: 48 }); S.hiss(b, 2400, .06, .7); break; }
      case 'reel': { const b = S.bus(.75, p, .15), d = .18 + .75 * k; S.tone(b, 110, d, .5, { f1: 520, type: 'sawtooth', a: .03 }); S.hiss(b, 700, d, .5, { f1: 3800, q: 1.2, a: .05 }); for (let i = 0, t = 0; t < d; i++) { S.hiss(b, 2600 + i * 90, .02, .5, { at: t, q: 4 }); t += max(.022, .06 - i * .004); } break; }
      case 'reeled': { const b = S.bus(1, p, .35); S.ping(b, 660 * r, .5, .5); S.ping(b, 990 * r, .4, .35, { at: .03 }); S.ping(b, 1320 * r, .3, .3, { at: .06 }); S.hiss(b, 900, .32, .8, { f1: 3400, a: .02, q: .8 }); S.tone(b, 260, .22, .6, { f1: 620, type: 'triangle' }); break; }
      case 'reelback': break;
      case 'hook': { const b = S.bus(.7, p, .2); S.ping(b, 820, .4, .35); S.hiss(b, 1400, .1, .5); break; }
      case 'clack': { const b = S.bus(.6, p, .1); S.ping(b, 500 * r, .4, .16); S.hiss(b, 2500, .05, .6); break; }
      case 'door': { const b = S.bus(1, p, .4); for (let i = 0; i < 16; i++) S.hiss(b, 500 + i * 25, .08, .6, { at: i * .09, q: 3 }); S.tone(b, 55, 1.5, .7, { type: 'sawtooth', f1: 85 }); S.tone(b, 90, .3, 1, { at: 1.45, f1: 40 }); break; }
      case 'boltup': { const b = S.bus(.95, p, .35); S.hiss(b, 3600, .5, .5, { type: 'highpass', a: .02 }); S.tone(b, 70, .5, .7, { f1: 190, type: 'sawtooth', a: .03 }); S.ping(b, 300, .45, .5, { at: .40 }); S.tone(b, 120, .2, .9, { at: .40, f1: 50 }); [76, 83].forEach((m, i) => S.ping(b, midi(m), .16, .6, { at: .46 + i * .08 })); break; }
      case 'boltlock': { const b = S.bus(.95, p, .25); S.ping(b, 410 * r, .5, .35); S.ping(b, 1180 * r, .28, .25, { at: .02 }); S.tone(b, 150, .16, .9, { f1: 58 }); S.hiss(b, 2600, .06, .8); S.tone(b, 210, .32, .3, { f1: 640, type: 'sawtooth', a: .04 }); break; }
      case 'boltclick': { const b = S.bus(.4 + .3 * k, p, .15); S.ping(b, 760 * r, .22, .10); S.hiss(b, 2300 * r, .03, .6); S.tone(b, 170 * r, .06, .6, { f1: 80 }); S.hiss(b, 420 * r, .16, .35, { q: 2.5, a: .02 }); break; }
      // the round button takes the wrench: a deep plate, a bell, and two notes up when it has done its work
      case 'knock': { const b = S.bus(1.05, p, .45); S.tone(b, 180, .22, 1, { f1: 60 }); S.ping(b, 523, .8, .55); S.ping(b, 1318, .45, .3); S.hiss(b, 3000, .05, .9); (k > .9 ? [79, 86] : [79]).forEach((m, i) => S.ping(b, midi(m), .30, .8, { at: .12 + i * .10 })); break; }
      case 'knockout': { const b = S.bus(.8, p, .3); [74, 67].forEach((m, i) => S.ping(b, midi(m), .28, .5, { at: i * .10 })); S.tone(b, 110, .16, .5, { at: .1, f1: 60 }); break; }
      case 'knocktick': { const b = S.bus(.45, p, .1); S.ping(b, 1650, .3, .06); break; }
      case 'hoist': { const b = S.bus(.95, p, .3); S.tone(b, 320, 1.05, .35, { f1: 90, type: 'sawtooth' }); for (let i = 0; i < 14; i++) S.hiss(b, 2400 - i * 90, .03, .6, { at: i * .07 }); S.hiss(b, 4200, .3, .5, { at: 1.0, q: 3 }); break; }
      case 'boltin': { const b = S.bus(1.05, p, .4); S.tone(b, 120, .4, 1, { f1: 36 }); S.ping(b, 240, .45, .7); S.ping(b, 505, .3, .5); S.hiss(b, 900, .22, .8, { f1: 200, type: 'lowpass' }); S.hiss(b, 4200, .5, .35, { type: 'highpass', at: .06 }); break; }
      case 'latch': { const b = S.bus(.5 * k, p, .15); S.tone(b, 1500, .03, .35, { f1: 900, type: 'square' }); S.tone(b, 230, .09, .7, { at: .03, f1: 120, type: 'triangle' }); S.hiss(b, 900, .12, .35, { at: .04, f1: 400 }); break; }      // a front door
      case 'squeak': { const b = S.bus(.6, p, .3); for (let i = 0; i < 3; i++) S.tone(b, 900 + i * 90, .32, .22, { type: 'sawtooth', at: i * .42, a: .1, f1: 1250 }); break; }
      case 'beam': { const b = S.bus(.8, p, .6); for (const f of [130, 196, 262]) S.tone(b, f, 3.2, .25, { a: .8, f1: f * 1.5 }); S.hiss(b, 1800, 3, .15, { a: .8, q: 4 }); break; }
      case 'fall': { const b = S.bus(.9, null, .5); S.tone(b, 1500, 2.2, .3, { f1: 190, a: .05 }); S.hiss(b, 500, 2.1, .4, { a: 1.4, f1: 1400 }); break; }
      case 'boing': { const b = S.bus(.8, p, .2); S.tone(b, 130, .42, .7, { f1: 300, type: 'triangle' }); S.tone(b, 96, .3, .5, { f1: 190, at: .05 }); S.hiss(b, 900, .12, .3, { f1: 400 }); break; }
      case 'slip': { const b = S.bus(.85, null, .35); S.tone(b, 760, .85, .26, { f1: 170, a: .03, type: 'triangle' }); S.tone(b, 1180, .16, .20, { f1: 1560, type: 'square' }); S.tone(b, 1500, .55, .15, { f1: 420, type: 'square', at: .15 }); S.hiss(b, 700, .8, .35, { f1: 2100, a: .25 }); break; }
      case 'spin': { const b = S.bus(.6, p, .12); S.tone(b, 90, .34, .5, { f1: 340, type: 'sawtooth' }); S.tone(b, 420, .30, .10, { f1: 1250, type: 'square' }); S.hiss(b, 700, .34, .5, { f1: 2400, a: .1, q: .7 }); break; }
      case 'catch': { const b = S.bus(.95, p, .2); S.hiss(b, 520, .55, 1, { f1: 1500, a: .02, q: .6 }); S.tone(b, 150, .16, .9, { f1: 64 }); S.tone(b, 330, .50, .30, { f1: 170, type: 'sawtooth' }); S.hiss(b, 3000, .07, .35, { q: 1.2 }); break; }
      case 'chute': { const b = S.bus(.95, p, .2); S.hiss(b, 500, .20, 1, { f1: 1500, a: .02, q: .7 }); S.tone(b, 130, .18, .8, { f1: 62, at: .04 }); S.hiss(b, 2600, .55, .22, { a: .12, at: .1, f1: 1300, q: .6 }); break; }
      case 'scribble': { const b = S.bus(.5, p, .08); for (let i = 0; i < 11; i++) S.hiss(b, rnd(2600, 4200), .05, .45, { at: i * .062 + rnd(0, .01), q: 2.2 }); S.hiss(b, 3000, .42, .6, { at: .72, f1: 4200, a: .05, q: 1.8 }); break; }
      case 'fold2': { const b = S.bus(.6, p, .1); S.hiss(b, 1200, .30, .6, { f1: 3800, a: .06, q: 1.1 }); S.ping(b, 640, .10, .4, { at: .32 }); break; }
      case 'beep': { const b = S.bus(.5, p, .2); S.tone(b, 1180, .12, .5, { type: 'square' }); break; }
      case 'tannoy': { const b = S.bus(.6, null, .7); S.ping(b, midi(79), .3, .7); S.ping(b, midi(76), .3, .7, { at: .28 }); S.ping(b, midi(72), .3, .9, { at: .56 }); break; }
      case 'motor': { const b = S.bus(.8, p, .2); for (let i = 0; i < 5; i++) S.tone(b, 60 + i * 3, .14, .8, { type: 'sawtooth', at: i * .16, f1: 48 }); break; }
    }
  }
}
const sin2 = i => Math.sin(i * 1.1);
const STORM = ['tthunder', 'tnear', 'tcrack', 'troar', 'tgroan', 'tbreath', 'twall', 'thole', 'tshut', 'tpour', 'twind'], abs = Math.abs, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const GAP = { tthunder: 1.2, tnear: .8, tcrack: .15, troar: 1.5, tgroan: 1.2, tbreath: 2, twall: .6, thole: 1, tshut: .5, pressed: .035, plate: .05, crumple: .06, rip: .12, tick: .12, ding: .2, magstep: .09, chest: .08, yell: .5, coin: .032, tink: .06, hit: .035, step: .09, stepwood: .09, dead: .05, crate: .03, foeshot: .05, wind: .12, alert: .15, cables: .1, glint: .4, flutter: .06, flat: .09, talk: .045, clang: .05, boom: .06, tannoy: 1, land: .06, foot: .12, metal: .03, leap: .08 };
