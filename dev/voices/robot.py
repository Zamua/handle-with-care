# python3 dev/voices/robot.py takes-dir : clearly robotic voices for Dennis, made from his human takes. The timing stays, so word times and films still fit.
# writes dennis.NAME.mp3 beside the takes, and a copy of the word times. Needs numpy scipy pyworld and ffmpeg
import sys, json, subprocess, numpy as np, pyworld as pw, shutil
from scipy.signal import lfilter, butter, sosfilt, resample_poly, get_window
D = sys.argv[1]; SR = 32000; rng = np.random.default_rng(7)
def load(n, sr=SR): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/dennis.{n}.mp3', '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def save(n, base, x, sr=SR): x = x / np.abs(x).max() * .8; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '44100', '-b:a', '128k', f'{D}/dennis.{n}.mp3'], input=x.astype(np.float32).tobytes(), check=True); shutil.copy(f'{D}/dennis.{base}.json', f'{D}/dennis.{n}.json')
def world(x): f, t = pw.harvest(x, SR, f0_floor=70, f0_ceil=420); return f, pw.cheaptrick(x, f, t, SR), pw.d4c(x, f, t, SR), t
def spans(n): R = json.load(open(f'{D}/dennis.{n}.json')); W = R.get('words') or next(v for v in R.values() if isinstance(v, list)); return [(w['start'], w['end']) for w in W]
def env(x, sr, hz=18): return np.maximum(0, sosfilt(butter(2, hz, fs=sr, output='sos'), np.abs(x)))
def follow(y, x, sr): e, g = env(x, sr), env(y, sr); return y * e / (g + 1e-3 * e.max())
buzz = lambda ap, v: np.where(v[:, None], np.minimum(ap, .02), ap)
# clock: every word on the same note, like the speaking clock
def clock(base):
    x = load(base); f, sp, ap, t = world(x); v = f > 0; return pw.synthesize(np.where(v, 118., 0), sp, buzz(ap, v), SR)
# chip: each word keeps one note of a small scale and jumps to the next
def chip(base):
    x = load(base); f, sp, ap, t = world(x); v = f > 0; med = np.median(f[v]); S = np.array([-7, -5, -3, 0, 2, 4, 7, 9]); q = np.where(v, med * 1.12, 0)
    for a, b in spans(base):
        k = (t >= a - .02) & (t <= b + .02) & v; n = max(1, round((b - a) / .26)); T = np.linspace(a, b, n + 1)
        for i in range(n):
            j = k & (t >= T[i] - .02) & (t < T[i + 1] + .02)
            if j.sum() > 2: s = 12 * np.log2(np.median(f[j]) / med) * 1.7; q[j] = med * 1.18 * 2 ** (S[np.argmin(np.abs(S - s))] / 12)
    return pw.synthesize(q, sp, buzz(ap, v), SR)
# spell: a talking toy of 1980: the throat only moves 65 times a second, coarse pitch, few bits
def spell(base):
    x = load(base); f, sp, ap, t = world(x); v = f > 0; H = 3; i = np.minimum(np.arange(len(f)) // H * H + H // 2, len(f) - 1); q = np.where(v, np.maximum(90, np.round(f[i] * 1.0 / 11) * 11), 0); y = pw.synthesize(q, sp[i].copy(), buzz(ap[i].copy(), v), SR)
    y = sosfilt(butter(6, 5200, fs=SR, output='sos'), y); y = np.clip(y / np.abs(y).max() * 1.7, -1, 1); return np.round(y * 40) / 40
# choir: a synthesizer's chord speaks the words
def choir(base):
    x = load(base); T = np.arange(len(x)) / SR; f, sp, ap, t = world(x); C = sum(((T * h * (1 + d)) % 1) * 2 - 1 for h in (98, 146.83, 196, 246.94) for d in (-.002, .0025)) + rng.standard_normal(len(x)) * .25; ed = np.geomspace(110, 11000, 29); y = np.zeros(len(x))
    for a, b in zip(ed[:-1], ed[1:]): s = butter(3, [a, b], 'band', fs=SR, output='sos'); m = sosfilt(s, x); c = sosfilt(s, C); y += c * env(m, SR, 32) / (np.sqrt((c ** 2).mean()) + 1e-9)
    hiss = sosfilt(butter(4, 4500, 'high', fs=SR, output='sos'), x); return y / np.abs(y).max() + hiss / np.abs(x).max() * .8
# tin: a rough metal throat
def tin(base):
    x = load(base); f, sp, ap, t = world(x); v = f > 0; x = pw.synthesize(np.where(v, np.median(f[v]) * .86 * (f / np.median(f[v]) + 1e-9) ** .35, 0), sp, buzz(ap, v), SR); T = np.arange(len(x)) / SR; y = x * .35 + x * np.sin(2 * np.pi * 63 * T) * 1.0; d = int(.0042 * SR); a = np.zeros(d + 1); a[0] = 1; a[d] = -.62; return follow(lfilter([1], a, y), x, SR)
# duo: friendly, two voices an octave apart that never quite glide
def duo(base):
    x = load(base); f, sp, ap, t = world(x); v = f > 0; m = np.median(f[v]); q = np.where(v, m * 1.1 * 2 ** (np.round(12 * np.log2(np.maximum(f, 1) / m) * .6 / 2) * 2 / 12), 0); A = buzz(ap, v); a = pw.synthesize(q, sp, A, SR); b = pw.synthesize(q * 2, sp, A, SR); y = a + .55 * b; d = int(.011 * SR); y[d:] += .5 * y[:-d].copy(); return y
for n, base, fn in (('clock', 'max', clock), ('chip', 'robot', chip), ('spell', 'robot', spell), ('choir', 'bert', choir), ('tin', 'sael', tin), ('duo', 'connor', duo)): save(n, base, fn(base)); print(n, 'from', base)
