// node dev/voices/cut.mjs takes-dir: cuts the recorded groups of lines.json into single lines, public/snd/voice/<name>.mp3, and writes src/voices.json (length, word times, loudness). Needs ffmpeg
import fs from 'fs'; import { execFileSync as run, spawnSync } from 'child_process'; import { nameOf } from '../../src/speech.js';
const D = process.argv[2], G = JSON.parse(fs.readFileSync(new URL('lines.json', import.meta.url))), O = 'public/snd/voice', T = fs.existsSync('src/voices.json') ? JSON.parse(fs.readFileSync('src/voices.json')) : {}, SR = 44100; fs.mkdirSync(O, { recursive: true });
// where each one speaks from: [filter before the levelling, echo after it, seconds the echo needs]
const box = 'highpass=f=230,lowpass=f=7000,aecho=1:0.35:9|14:0.30|0.18', slow = r => `aresample=44100,asetrate=44100*${r},aresample=44100,atempo=${(1 / r).toFixed(5)}`;
const FX = { hob: ['highpass=f=70'], dennis: [box], nan: ['highpass=f=190,lowpass=f=7800,aecho=1:0.25:6:0.2'], ambrose: ['highpass=f=90'], oakley: ['highpass=f=90'], stowe: ['highpass=f=80'], tannoy: ['highpass=f=420,lowpass=f=3600,acompressor=threshold=0.08:ratio=6:makeup=3', 'aecho=1:0.7:110|230|370:0.32|0.2|0.12', .55], foreman: [slow('0.90') + ',bass=g=4:f=130,aecho=1:0.35:23|37:0.22|0.14', null, .12], night: [slow('0.94') + ',bass=g=3:f=130,aecho=1:0.35:19|31:0.22|0.14', null, .12] };
const pcm = a => { const b = run('ffmpeg', ['-v', 'error', ...a, '-ac', '1', '-ar', SR, '-f', 'f32le', '-'], { maxBuffer: 1e9 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }, rms = (x, a, b) => { let e = 0; a = Math.max(0, a | 0); b = Math.min(x.length, b | 0); for (let i = a; i < b; i++) e += x[i] ** 2; return Math.sqrt(e / Math.max(1, b - a)); }, plain = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
let bad = 0;
for (const g of G) {
  const f = `${D}/${g.id}`; if (!fs.existsSync(f + '.json')) { console.log('MISSING', g.id); bad++; continue; } let tag = false; const W = JSON.parse(fs.readFileSync(f + '.json')).words.filter(w => { const on = tag || w.text.includes('['); tag = on && !w.text.includes(']'); return !on && plain(w.text); }), want = g.lines.map(l => l.split(' ')), all = want.flat();
  if (W.length !== all.length || W.some((w, i) => plain(w.text) !== plain(all[i]))) { console.log('WORDS DIFFER', g.id, W.length, all.length, W.map(w => w.text).join(' ').slice(0, 200)); bad++; continue; }
  const [pre, post, tail = .08] = FX[g.who], m = spawnSync('ffmpeg', ['-hide_banner', '-i', f + '.mp3', '-af', pre + ',loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, q = JSON.parse(m.slice(m.lastIndexOf('{'), m.lastIndexOf('}') + 1)), gain = Math.min(-18 - q.input_i, -1.5 - q.input_tp + 6);
  const x = pcm(['-i', f + '.mp3', '-af', `${pre},volume=${gain.toFixed(2)}dB,alimiter=limit=0.84:level=false`]); let p = 0;
  // the quietest moment between two words
  const quiet = (a, b) => { let best = 9, at = (a + b) / 2; for (let t = a; t <= b; t += .005) { const r = rms(x, (t - .012) * SR, (t + .012) * SR); if (r < best - 1e-5) { best = r; at = t; } } return at; };
  want.forEach((w, k) => {
    const A = W[p], Z = W[p + w.length - 1], lo = p ? quiet(Math.max(W[p - 1].end - .04, W[p - 1].start), A.start + .03) : 0, hi = p + w.length < W.length ? quiet(Math.max(Z.end - .04, Z.start), W[p + w.length].start + .03) : x.length / SR, floor = .012;
    let a = lo, b = hi; while (a < hi - .1 && rms(x, a * SR, (a + .01) * SR) < floor) a += .005; while (b > a + .1 && rms(x, (b - .01) * SR, b * SR) < floor) b -= .005; a = Math.max(lo, a - .03); b = Math.min(hi, b + .05);
    const y = x.slice(a * SR | 0, b * SR | 0), fd = Math.min(.012 * SR | 0, y.length >> 2); for (let i = 0; i < fd; i++) { y[i] *= i / fd; y[y.length - 1 - i] *= i / fd; }
    // a whisper must still be heard over the music, a shout must not hurt
    { const m = spawnSync('ffmpeg', ['-hide_banner', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', '-', '-af', 'apad=pad_dur=1,ebur128', '-f', 'null', '-'], { input: Buffer.from(y.buffer), encoding: 'utf8' }).stderr, l = +[...m.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)[1], db = l < -21.5 ? Math.min(10, -21.5 - l) : l > -16 ? -16 - l : 0, c = 10 ** (db / 20); if (db) for (let i = 0; i < y.length; i++) y[i] = .9 * Math.tanh(y[i] * c / .9); }
    const text = g.lines[k], n = nameOf(g.who, text), len = y.length / SR, L = []; for (let t = 0; t < len; t += .02) L.push(rms(y, t * SR, (t + .02) * SR)); const top = [...L].sort((u, v) => u - v)[L.length * .95 | 0] || 1;
    run('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', SR, '-ac', '1', '-i', '-', '-af', `${post ? post + ',' : ''}apad=pad_dur=${tail}`, '-c:a', 'libmp3lame', '-b:a', '64k', `${O}/${n}.mp3`], { input: Buffer.from(y.buffer) });
    T[n] = { len: +len.toFixed(2), w: W.slice(p, p + w.length).flatMap(u => [u.start, u.end]).map(t => +Math.min(len, Math.max(0, t - a)).toFixed(2)), loud: L.map(v => Math.min(35, Math.round((v / top) ** .8 * 35)).toString(36)).join('') }; const cps = text.length / len; if (cps < 6 || cps > 26 || len < .25) console.log('ODD SPEED', g.id, text, len.toFixed(2)); p += w.length;
  });
}
fs.writeFileSync('src/voices.json', '{\n' + Object.entries(T).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n'); console.log(Object.keys(T).length, 'lines', bad ? bad + ' GROUPS BAD' : '');
