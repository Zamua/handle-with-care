// A line with a recorded voice. ui.sp carries, beside the text: at (seconds at which each character is said), len (seconds in all), loud (0 to 1, 50 values a second)
export const loudAt = (sp, t) => { const x = Math.max(0, (t || 0) * 50), i = x | 0, a = sp.loud[i] ?? 0, b = sp.loud[i + 1] ?? 0; return a + (b - a) * (x - i); };
// from the times of its words ([word, start, end], as the speech service gives them) to one time per character
export function times(text, words) {
  const at = new Array(text.length).fill(-1); let p = 0;
  for (const [w, a, b] of words) { const k = w.replace(/[^\p{L}\p{N}']/gu, ''); if (!k) continue; const i = text.toLowerCase().indexOf(k.toLowerCase(), p); if (i < 0) continue; for (let j = 0; j < k.length; j++) at[i + j] = a + (b - a) * j / k.length; p = i + k.length; if (p < text.length) at[p] = b; }
  for (let i = 0, last = 0; i < at.length; i++) { if (at[i] < last) at[i] = last; last = at[i]; } return at;
}
// The recorded lines. src/voices.json has for each its length, the times of its words and its loudness; the sound is snd/voice/<name>.mp3. The name comes from who says what, so a changed text falls silent until it is recorded again
export const nameOf = (who, text) => { let h = 5381; for (const c of who + '|' + text) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return who + '_' + h.toString(36); };
export class Say {
  constructor(audio, V) { this.a = audio; this.V = V; this.b = {}; this.s = null; this.sp = null; }
  // two: on Sheen the second Dennis speaks, with a voice of his own. What only the first one has been recorded with he says in that
  id(who, text) { if (who === 'red') who = 'dennis'; if (this.two && who === 'dennis') { const n = nameOf('dennis2', text); if (this.V[n]) return n; } return nameOf(who, text); }
  // fetch and unpack lines that will be said soon
  prep(L) { if (this.a.ready) for (const [who, text] of L) this.get(this.id(who, text)); }
  get(id) { if (!this.V[id]) return null; const e = this.b[id] ??= { b: null }; if (!e.p) e.p = this.a.take(`snd/voice/${id}.mp3`).then(b => { e.b = b; e.bad = !b; }); const K = Object.keys(this.b); if (K.length > 40) delete this.b[K.find(k => k !== id)]; return e; }
  data(id, text) { const v = this.V[id]; if (!v) return; const W = text.split(' '); return { at: v.at ??= times(text, W.map((w, i) => [w, v.w[i * 2], v.w[i * 2 + 1]])), len: v.len, loud: v.l ??= [...v.loud].map(c => parseInt(c, 36) / 35) }; }
  // for the films, which keep their own time: what is known about a line, and its sound from second t on
  voice(who, text) { return this.data(this.id(who, text), text); }
  speak(who, text, t = 0) { this.stop(); const id = this.id(who, text), a = this.a, e = a.ready && this.get(id); if (!e) return; const f = this.film = { who, text, from: a.c.currentTime - t }; const go = () => { const at = a.c.currentTime - f.from; if (this.film === f && e.b && at < e.b.duration) this.s = a.speak(e.b, at < .05 ? 0 : at); }; e.b ? go() : e.p.then(go); }
  // the second the sound has got to, if one is playing
  said() { return this.s && this.film && this.a.c.state === 'running' ? this.a.c.currentTime - this.film.from : null; }
  // a shout with nothing on the screen. false: not recorded, not here yet, or somebody is speaking
  shout(who, text) { if (this.s || !this.a.ready) return false; const e = this.get(this.id(who, text)); if (!e?.b) return false; const s = this.s = this.a.speak(e.b, 0); setTimeout(() => { if (this.s === s) this.s = null; }, e.b.duration * 1000); return true; }
  pause() { const f = this.film; this.stop(); if (f) this.held = { ...f, t: this.a.c.currentTime - f.from }; }
  resume() { const f = this.held; this.held = null; if (f) this.speak(f.who, f.text, f.t); }
  // a line appears on the screen: does it have a voice?
  tune(who, sp) { this.stop(); const id = this.id(who, sp.text), d = this.data(id, sp.text); if (!d) return; Object.assign(sp, d, { id, t: 0, held: 0 }); if (this.a.ready) this.get(id); }
  // the sound leads and the line follows it. false: the sound is not here yet
  step(sp, dt) {
    const a = this.a; if (!a.ready || a.c.state !== 'running' || sp.t >= sp.len) { sp.t += dt; return true; } const e = this.get(sp.id); if (!e.b && !e.bad && (sp.held += dt) < .8) return false;
    if (!e.b) { sp.t += dt; return true; } if (this.sp !== sp) { this.stop(); if (sp.t < e.b.duration) { this.s = a.speak(e.b, sp.t); this.t0 = a.c.currentTime - sp.t; } this.sp = sp; } sp.t = Math.max(sp.t, a.c.currentTime - this.t0); return true;
  }
  stop() { const s = this.s; this.s = this.sp = this.film = this.held = null; if (s) this.a.unspeak(s); }
}
