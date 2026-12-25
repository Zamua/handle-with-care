# python3 dev/voices/classic.py takes-dir [name...] : old American robot voices for Dennis, from free speech synthesizers. No key, no network. Needs flite, espeak-ng, ffmpeg, numpy scipy pyworld pocketsphinx
# writes dennis.NAME.mp3 and dennis.NAME.json (text and word times), like a recorded take
import sys, json, subprocess, tempfile, os, re, numpy as np, pyworld as pw
from scipy.signal import butter, sosfilt, lfilter, resample_poly
from concurrent.futures import ProcessPoolExecutor
SR = 32000; HERE = os.path.dirname(os.path.abspath(__file__))
def run(cmd, sr=SR):
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        subprocess.run([*cmd, '-w' if cmd[0] == 'espeak-ng' else '-o', f.name], check=True, capture_output=True); return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f.name, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def flite(t, v, stretch=1.): return run(['flite', '-voice', v, '--setf', f'duration_stretch={stretch}', '-t', t])
def klatt(t, v='klatt', p=30, r=8, s=150, g=0): x = ['espeak-ng', '-v', f'en-us+{v}', '-p', str(p), '-m', '-s', str(s), '-g', str(g), f'<prosody range="{r}%">{t}</prosody>']; return run(x)
def trim(x, th=.012): i = np.flatnonzero(np.abs(x) > th * np.abs(x).max()); return x[max(0, i[0] - 200):i[-1] + 500]
def world(x): f, t = pw.harvest(x, SR, f0_floor=60, f0_ceil=400); return f, pw.cheaptrick(x, f, t, SR), pw.d4c(x, f, t, SR), t
def note(x, hz, keep=0.): f, sp, ap, t = world(x); v = f > 0; m = np.median(f[v]) if v.any() else 1; return pw.synthesize(np.where(v, hz * (np.maximum(f, 1) / m) ** keep, 0), sp, np.where(v[:, None], np.minimum(ap, .02), ap), SR)
def env(x, hz): return np.maximum(0, sosfilt(butter(2, hz, fs=SR, output='sos'), np.abs(x)))
def words(t, say, gap): # one word at a time, each on its own, with the same small rest
    P, W, n = [], [], 0
    for w in t.split():
        x = trim(say(re.sub(r"[^\w' ]", '', w))); x /= np.abs(x).max() + 1e-9; P += [x, np.zeros(int(SR * (gap + (.13 if w[-1] in '.,' else 0))))]; W.append((w, n / SR, (n + len(x)) / SR)); n += len(P[-2]) + len(P[-1])
    return np.concatenate(P), W
def spread(x, t): # words of a whole line: by the sound, or by their length if that fails
    ws = t.split()
    try:
        from pocketsphinx import Decoder
        d = Decoder(samprate=16000, loglevel='FATAL', bestpath=False); d.set_align_text(re.sub(r"[^a-z' ]", '', t.lower())); d.start_utt(); d.process_raw((resample_poly(x, 1, 2) / np.abs(x).max() * 2e4).astype(np.int16).tobytes(), full_utt=True); d.end_utt(); S = [(s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if re.match(r"[a-z']", s.word)]
        if len(S) == len(ws): return [(w, *s) for w, s in zip(ws, S)]
    except Exception as e: pass
    c = np.cumsum([0] + [len(w) + 1 for w in ws]) / sum(len(w) + 1 for w in ws) * len(x) / SR; print('  by length:', t); return [(w, a, b) for w, a, b in zip(ws, c, c[1:])]
def whole(say): return lambda t: (lambda x: (x, spread(x, t)))(trim(say(t)))
def ring(x, hz, m, comb, fb): T = np.arange(len(x)) / SR; y = x * (1 - m) + x * np.sin(2 * np.pi * hz * T) * m * 1.4; d = int(comb * SR); a = np.zeros(d + 1); a[0] = 1; a[d] = -fb; return lfilter([1], a, y)
def vocoder(x, hz):
    T = np.arange(len(x)) / SR; C = sum(((T * h) % 1) * 2 - 1 for h in (hz, hz * 1.004, hz * 2.003)) + np.random.default_rng(3).standard_normal(len(x)) * .3; ed = np.geomspace(100, 9000, 31); y = 0
    for a, b in zip(ed[:-1], ed[1:]): s = butter(3, [a, b], 'band', fs=SR, output='sos'); c = sosfilt(s, C); y = y + c * env(sosfilt(s, x), 45) / (np.sqrt((c ** 2).mean()) + 1e-9)
    return y / np.abs(y).max() + sosfilt(butter(4, 4300, 'high', fs=SR, output='sos'), x) / np.abs(x).max() * .8
def crush(x, bits, lp): x = sosfilt(butter(6, lp, fs=SR, output='sos'), x); x = np.clip(x / np.abs(x).max() * 1.5, -1, 1); return np.round(x * bits) / bits
V = {
 'atom': (lambda t: words(t, lambda w: flite(w, 'rms', .92), .03), lambda x: ring(note(x, 88), 44, .45, .0061, .5)),       # 1950s film robot
 'moog': (whole(lambda t: flite(t, 'rms', 1.12)), lambda x: vocoder(x, 104)),                                                 # 1970s vocoder
 'desk': (whole(lambda t: klatt(t, 'robosoft', 35, 15, 128)), lambda x: x),                                                     # 1980s computer that reads aloud
 'cab': (whole(lambda t: flite(t, 'kal16', 1.12)), lambda x: crush(note(x, 124), 28, 4600)),                                   # arcade cabinet
 'phone': (whole(lambda t: flite(t, 'kal16', 1.08)), lambda x: x),                                                           # 1990s telephone computer
 'pint': (whole(lambda t: klatt(t, 'klatt4', 78, 20, 145)), lambda x: ring(x, 90, .12, .0031, .4)),                         # small helper robot
}
def make(n):
    D = sys.argv[1]; L = [l[0] for l in json.load(open(f'{HERE}/cast.json'))['dennis']['lines']]; say, fx = V[n]; P, W, k = [], [], 0
    for t in L:
        x, w = say(t); x = x / np.abs(x).max(); W += [dict(text=a, start=round(b + k / SR, 3), end=round(c + k / SR, 3)) for a, b, c in w]; P += [x, np.zeros(int(SR * .5))]; k += len(x) + len(P[-1])
    y = np.asarray(fx(np.concatenate(P)), float); y = y / np.abs(y).max() * .8; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '44100', '-b:a', '128k', f'{D}/dennis.{n}.mp3'], input=y.astype(np.float32).tobytes(), check=True); json.dump(dict(text=' '.join(L), words=W), open(f'{D}/dennis.{n}.json', 'w')); return n, round(k / SR, 1), len(W)
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as p:
        for r in p.map(make, sys.argv[2:] or V): print(*r)
