#!/usr/bin/env python3
"""python3 dev/voices/heard.py [name.mp3 ...]: does each recording say its text, and say it once? (all of public/snd/voice without a name: 1560 lines take about 7 minutes on four cores)
Speech recognition writes down what is heard and compares it with the text in src/. It prints what holds words twice in a row, is much longer than its text, says something else or has an odd speed; exit 1 for the first two. Run it on every new round of recordings.
Needs ffmpeg, pip install sherpa-onnx numpy, and fetches its model once (480 MB, from GitHub) into ~/.cache/hwc-asr. That a line is not STARTED twice is tested by dev/twice.mjs."""
import warnings; warnings.simplefilter('ignore', SyntaxWarning)
import ast, difflib, glob, os, re, subprocess, sys, tarfile, urllib.request
from concurrent.futures import ProcessPoolExecutor
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); NAME = 'sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8'; HOME = os.path.expanduser('~/.cache/hwc-asr'); R = None
def model():
    if not os.path.exists(f'{HOME}/{NAME}/tokens.txt'):
        os.makedirs(HOME, exist_ok=True); f = f'{HOME}/m.tar.bz2'; urllib.request.urlretrieve(f'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/{NAME}.tar.bz2', f)
        with tarfile.open(f) as t: t.extractall(HOME, filter='data')
        os.remove(f)
def start():
    global R; import sherpa_onnx as s; d = f'{HOME}/{NAME}/'; R = s.OfflineRecognizer.from_transducer(d + 'encoder.int8.onnx', d + 'decoder.int8.onnx', d + 'joiner.int8.onnx', d + 'tokens.txt', model_type='nemo_transducer', num_threads=1)
def hear(f):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); t = R.create_stream(); t.accept_waveform(16000, np.concatenate([np.zeros(4000, np.float32), x, np.zeros(8000, np.float32)])); R.decode_stream(t); return os.path.basename(f)[:-4], len(x) / 16000, t.result.text
def name(who, text):   # as nameOf in src/speech.js
    h = 5381
    for c in f'{who}|{text}': h = ((h * 33) ^ ord(c)) & 0xffffffff
    s = ''
    while h: s = '0123456789abcdefghijklmnopqrstuvwxyz'[h % 36] + s; h //= 36
    return f'{who}_{s}'
def texts():
    Q = r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\""; S = set(); W = {f.split('_')[0] for f in os.listdir(f'{ROOT}/public/snd/voice')}
    for f in glob.glob(f'{ROOT}/src/**/*.js', recursive=True):
        for m in re.finditer(Q, open(f, encoding='utf8').read()):
            try: S.add(ast.literal_eval(m[0]))
            except (SyntaxError, ValueError): pass
    return {name(w, t): t for t in S if ' ' in t or t.endswith(('!', '?', '.')) for w in W}
words = lambda s: re.sub(r'[^a-z0-9 ]', '', s.lower().replace('-', ' ').replace("'", '')).split()
def twice(h, t):
    t = ' '.join(t)
    for n in range(len(h) // 2, 1, -1):
        for i in range(len(h) - 2 * n + 1):
            if h[i:i + n] == h[i + n:i + 2 * n] and ' '.join(h[i:i + 2 * n]) not in t: return ' '.join(h[i:i + n])
if __name__ == '__main__':
    F = sys.argv[1:] or sorted(glob.glob(f'{ROOT}/public/snd/voice/*.mp3')); model(); T = texts(); bad = odd = lost = 0
    with ProcessPoolExecutor(min(4, os.cpu_count() or 1), initializer=start) as p:
        for n, s, h in p.map(hear, F, chunksize=4):
            t = T.get(n); a, b = words(h), words(t or ''); E = []; r = twice(a, b)
            if r: E.append('TWICE: ' + r)
            if t is None: lost += 1
            else:
                x, y = ''.join(a), ''.join(b); c = len(t) / s
                if len(x) > len(y) * 1.25 + 4: E.append('LONG')
                bad += bool(E)
                if difflib.SequenceMatcher(None, x, y, False).ratio() < .72 and len(y) > 7: E.append('other words')
                if c < 5.5 and len(t) > 15 or c > 27: E.append(f'{c:.0f} letters a second')
            if t is None and r: bad += 1
            if E: odd += 1; print(n, f'{s:.1f} s', ', '.join(E), '|', t, '|', h, flush=True)
    print(len(F), 'heard,', odd, 'to look at,', bad, 'BAD,', lost, 'without a text in src/'); sys.exit(bad > 0)
