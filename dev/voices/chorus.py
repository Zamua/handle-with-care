"""python3 dev/voices/chorus.py out.mp3 take.mp3 [...]: lays several takes of one line over each other, each a little different in pitch and time, so that one voice sounds like a row of them.
Each take needs its .json beside it (record.py writes it). Writes out.mp3 and out.json, to be cut by cut.mjs like any other take."""
import json, subprocess, sys
import numpy as np
SR = 44100; PITCH = [1, 1.07, .94, 1.13, .9, 1.04, .97, 1.18]; LATE = [0, .03, .045, .015, .07, .055, .02, .09]; LOUD = [1, .85, .85, .7, .8, .75, .9, .6]
out, takes = sys.argv[1], sys.argv[2:]; W = [[w for w in json.load(open(t[:-3] + 'json'))['words'] if '[' not in w['text'] and ']' not in w['text'] and any(c.isalnum() for c in w['text'])] for t in takes]
J0 = json.load(open(takes[0][:-3] + 'json')); T = J0['text'].split(); n = len(T); W = [w[-n:] for w in W]
# between two calls everybody waits a different while, so each part up to a comma or full stop is lined up by itself
cut = [0] + [i + 1 for i in range(n) if T[i][-1] in '!?.,' or i == n - 1]; PARTS = list(zip(cut, cut[1:])); med = lambda f: float(np.median([f(w) for w in W]))
SPAN = [med(lambda w: w[b - 1]['end'] - w[a]['start']) for a, b in PARTS]; AT = [.3]
for (a, b), (c, _), d in zip(PARTS, PARTS[1:], SPAN): AT.append(AT[-1] + d + max(.05, med(lambda w: w[c]['start'] - w[b - 1]['end'])))
mix = np.zeros(int((AT[-1] + SPAN[-1] + 1.3) * SR))
for i, (t, w) in enumerate(zip(takes, W)):
    for (a, b), span, at in zip(PARTS, SPAN, AT):
        s = max(0, w[a]['start'] - .05); d = w[b - 1]['end'] - w[a]['start']; p = PITCH[i % 8]; k = min(2, max(.5, d / span / p)); more = .25 if b == n else min(.25, max(.02, w[b]['start'] - w[b - 1]['end'] - .06))
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{s}', '-i', t, '-t', f'{d + more}', '-af', f'aresample={SR},asetrate={int(SR * p)},aresample={SR},atempo={k:.4f},afade=t=in:d=0.01', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
        x = x * .1 / max(1e-4, np.sqrt((x ** 2).mean())); q = int((at + LATE[i % 8]) * SR); m = min(len(x), len(mix) - q); mix[q:q + m] += x[:m] * LOUD[i % 8]
mix *= .8 / np.abs(mix).max(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', out], input=mix.astype(np.float32).tobytes(), check=True)
J0['words'] = []
for (a, b), span, at in zip(PARTS, SPAN, AT):
    f = span / (W[0][b - 1]['end'] - W[0][a]['start']); J0['words'] += [{**w, 'start': at + .05 + (w['start'] - W[0][a]['start']) * f, 'end': at + .05 + (w['end'] - W[0][a]['start']) * f} for w in W[0][a:b]]
J0['words'][-1]['end'] += .08; json.dump(J0, open(out[:-3] + 'json', 'w'))
