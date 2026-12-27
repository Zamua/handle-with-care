"""python3 dev/voices/chorus.py out.mp3 take.mp3 [...]: lays several takes of one line over each other, each a little different in pitch, place and time, so that one voice sounds like a row of them.
Each take needs its .json beside it (record.py writes it). Writes out.mp3 and out.json, to be cut by cut.mjs like any other take."""
import json, subprocess, sys
import numpy as np
SR = 44100; PITCH = [1, 1.07, .94, 1.13, .9, 1.04, .97, 1.18]; LATE = [0, .03, .045, .015, .07, .055, .02, .09]; LOUD = [1, .85, .85, .7, .8, .75, .9, .6]
out, takes = sys.argv[1], sys.argv[2:]; W = [[w for w in json.load(open(t[:-3] + 'json'))['words'] if '[' not in w['text'] and ']' not in w['text'] and any(c.isalnum() for c in w['text'])] for t in takes]
J0 = json.load(open(takes[0][:-3] + 'json')); n = len(J0['text'].split()); W = [w[-n:] for w in W]; span = float(np.median([w[-1]['end'] - w[0]['start'] for w in W])); mix = np.zeros(int((span + 1.6) * SR))
for i, (t, w) in enumerate(zip(takes, W)):
    a = max(0, w[0]['start'] - .05); d = w[-1]['end'] - w[0]['start']; p = PITCH[i % 8]; k = d / span / p
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a}', '-i', t, '-t', f'{d + .25}', '-af', f'aresample={SR},asetrate={int(SR * p)},aresample={SR},atempo={k:.4f},afade=t=in:d=0.01,loudnorm=I=-20:TP=-2', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    at = int((.3 + LATE[i % 8]) * SR); m = min(len(x), len(mix) - at); mix[at:at + m] += x[:m] * LOUD[i % 8]
mix *= .8 / np.abs(mix).max(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', out], input=mix.astype(np.float32).tobytes(), check=True)
f = span / (W[0][-1]['end'] - W[0][0]['start']); s = W[0][0]['start']; J0['words'] = [{**w, 'start': .35 + (w['start'] - s) * f, 'end': .35 + (w['end'] - s) * f + (.08 if w is W[0][-1] else 0)} for w in W[0]]; json.dump(J0, open(out[:-3] + 'json', 'w'))
