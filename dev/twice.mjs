// node dev/twice.mjs [place ...]: no line is heard twice. Without a page, a few seconds: every scene of every place runs in the real film engine (src/film.js) with the real speech (src/speech.js) and a clock of its own, plain, paused in the middle of each line, and with sounds that come late. Then every line of play, and the talks in the street. dev/voices/heard.py checks the recordings themselves
import fs from 'fs'; import esbuild from 'esbuild'; import * as THREE from 'three'; const OUT = `node_modules/.twice${process.pid}.mjs`;
// everything a scene asks the game for: it may be called, made, read and gone through, and does nothing
globalThis.any = () => { const f = function () { }; return new Proxy(f, { get: (o, k) => k === Symbol.toPrimitive ? () => 1 : k === Symbol.iterator ? function* () { } : k === 'then' ? undefined : k in o && k !== 'length' && k !== 'name' && k !== 'prototype' ? o[k] : k === 'prototype' ? o.prototype : (o[k] = any()), apply: () => any(), construct: () => any(), set: (o, k, x) => { o[k] = x; return true; } }); };
// the scene files get nothing drawn: what they take from src/gfx is replaced by the above
const blind = { name: 'blind', setup(b) { b.onResolve({ filter: /\/gfx\// }, q => /_film\.js$|(ship|travel)\/film\.js$|intro\.js$|heap_(start|open)\.js$|award\.js$/.test(q.importer) ? { path: q.path, namespace: 'blind' } : null); b.onLoad({ filter: /.*/, namespace: 'blind' }, () => ({ contents: 'const x = {}; module.exports = Object.setPrototypeOf(x, any());', loader: 'js' })); } };
globalThis.document = any(); globalThis.window = globalThis;
await esbuild.build({ stdin: { contents: `export { Film } from './src/film.js'; export { Say, nameOf } from './src/speech.js'; export { People } from './src/gfx/people.js'; export { TALK } from './src/story.js'; export { PLACES } from './src/places/index.js';`, resolveDir: '.' }, plugins: [blind], bundle: true, format: 'esm', platform: 'node', external: ['three'], outfile: OUT, logLevel: 'error' });
const { Film, Say, nameOf, People, TALK, PLACES } = await import('../' + OUT); fs.rmSync(OUT);
const V = JSON.parse(fs.readFileSync(new URL('../src/voices.json', import.meta.url))), DT = 1 / 60, want = process.argv.slice(2); let bad = 0, films = 0, lines = 0, plays = 0, street = 0; const no = (...a) => { bad++; console.log('NO ', ...a); };
// a loudspeaker that notes what it is given. late: seconds until a sound is there
class Loud {
  constructor(late = 0) { this.c = { currentTime: 0, state: 'running' }; this.ready = true; this.late = late; this.on = []; this.log = []; this.wait = []; }
  take(f) { const n = f.split('/').pop().slice(0, -4), b = { n, duration: V[n].len + .1 }; if (!this.late) return Promise.resolve(b); return new Promise(r => this.wait.push([this.c.currentTime + this.late, () => r(b)])); }
  speak(b, at = 0) { const s = { n: b.n, at, from: this.c.currentTime, till: this.c.currentTime + b.duration - at, g: { gain: { setTargetAtTime() { } } } }; this.log.push(s); return s; }
  unspeak(s) { s.till = Math.min(s.till, this.c.currentTime); }
  async tick(dt) { this.c.currentTime += dt; if (this.wait.length) { const w = this.wait.filter(q => q[0] <= this.c.currentTime); this.wait = this.wait.filter(q => !w.includes(q)); for (const q of w) q[1](); } await null; await null; await null; }
  // the seconds of one recording that were heard more than once, and two voices at the same time
  faults() {
    const E = [], by = {}; for (const s of this.log) if (s.till - s.from > .1) (by[s.n] ??= []).push(s); for (const [n, L] of Object.entries(by)) { let end = 0; for (const s of L) { if (s.at < end - .25) E.push(`${n} again from ${s.at.toFixed(1)} s, had got to ${end.toFixed(1)} s`); end = Math.max(end, s.at + s.till - s.from); } }
    const S = this.log.slice().sort((a, b) => a.from - b.from); for (let i = 1; i < S.length; i++) if (S[i].from < S[i - 1].till - .1) E.push(`${S[i].n} over ${S[i - 1].n}`); return E;
  }
}
const v = (...a) => new THREE.Vector3(...a);
async function run(id, F, how) {
  const late = how === 'late' ? .3 : 0, a = new Loud(late), say = new Say(a, V), who = () => v(), K = { voice: (w, t) => say.voice(w, t), speak: (w, t, at) => say.speak(w, t, at), quiet: () => say.stop(), said: () => say.said(), pitch: () => 1, snd() { }, who: (n, o) => o || v(), ui: { card() { }, sub() { }, sp: null, who: null }, hob: { peek() { } }, cam: { shake: 0 }, R: {}, fx: {} };
  // only what has to do with time and words: who stands where is no matter here
  const shots = F.shots.map(({ say, on, cut, pre, post, t, off }) => ({ say, on, cut, pre, post, t, off })), film = new Film(K, id, { lines: F.lines, shots }), told = new Set(); say.prep(F.lines); await a.tick(0); let n = 0;
  while (!film.done && n++ < 60 * 400) { film.step(DT); await a.tick(DT); const l = film.line; if (how === 'pause' && l?.own && l.t > l.end * .45 && !told.has(l)) { told.add(l); say.pause(); for (let i = 0; i < 40; i++) await a.tick(DT); say.resume(); await a.tick(0); } } say.stop();
  if (!film.done) no(id, how, 'never ends'); const E = a.faults(), rec = F.lines.filter(([w, t]) => V[nameOf(w, t)]), heard = new Set(a.log.map(s => s.n)); for (const [w, t] of rec) if (!heard.has(nameOf(w, t))) E.push(nameOf(w, t) + ' never heard'); if (E.length) no(id, how + ':', E.join('; ')); else if (how === 'plain') { films++; lines += rec.length; }
}
const seen = new Set(), P = Object.values(PLACES).filter(p => !want.length || want.includes(p.id));
for (const p of P) {
  const K = new Proxy({ THREE, v, G: any() }, { get: (o, k) => o[k] ??= any() }), S = p.films?.(K) || {}; for (const [id, F] of Object.entries(S)) if (F?.shots && F.lines) for (const how of ['plain', 'pause', 'late']) await run(`${p.id}:${id}`, F, how);
  // the lines of play, as the text box says them
  for (const L of Object.values({ ...TALK, ...p.talk })) for (const [who, text] of L) { const n = nameOf(who, text); if (seen.has(n) || !V[n]) continue; seen.add(n); for (const late of [0, .3, 1.2]) { const a = new Loud(late), say = new Say(a, V), sp = { text, n: 0 }; say.tune(who, sp); for (let i = 0; i < (V[n].len + 1.6) * 60; i++) { say.step(sp, DT); await a.tick(DT); if (i === 50) { say.pause(); await a.tick(.5); say.resume(); await a.tick(0); } } const E = a.faults(); if (E.length) no(p.id, 'play', E.join('; ')); if (!a.log.length && late < .8) no(p.id, 'play', n, 'never heard'); } plays++; }
}
// the talks in the street: only what speak() needs of the people
for (const p of P) { const D = p.people; if (!D?.heard) continue; for (const t of [...D.heard.flatMap(h => h.then ? [h.L, h.then] : [h.L]), ...(D.hail || []).map(h => h.filter(Array.isArray))]) for (const late of [0, .3, 1.2]) {
  const a = new Loud(late), L = t.map(([who, text]) => [who === 'dennis' ? who : { who, x: 0, y: 0, z: 0, clip: 'stand' }, text]), W = Object.assign(Object.create(People.prototype), { ear: { voices: new Say(a, V), audio: a }, D, R: { cam: new THREE.PerspectiveCamera() }, crowd: { by: {} }, cloud: { style: {} }, stay: [], heard: new Set(), hush: 0, hailT: 99 }), G = { hero: { pos: v() } };
  W.begin(L, 99); for (let i = 0; W.now && i < 60 * 200; i++) { W.speak(DT, G); await a.tick(DT); } if (W.now) no(p.id, 'street, never ends', t[0][1]); const E = a.faults(); if (E.length) no(p.id, 'street', E.join('; ')); if (!late) street += a.log.length; } }
console.log(films, 'scenes with', lines, 'recorded lines,', plays, 'lines of play,', street, 'in the street'); console.log(bad ? bad + ' BAD' : 'ALL GOOD'); process.exit(bad ? 1 : 0);
