#!/usr/bin/env python3
"""python3 dev/voices/record.py outdir [who.voice ...] or lines: speaks the lines of cast.json, one take per voice (or, with `lines`, the groups of lines.json), and keeps what the service answers.
A group may carry `say`, its text with directions like [quiet, shocked] in it, and `stability` (lower is livelier).
The key comes from the environment variable OPENROUTER_API_KEY and is never written anywhere. Takes that are there already are skipped. The credit that is left is printed first."""
import base64, concurrent.futures as cf, json, os, sys, time, urllib.error, urllib.request
if os.path.exists('/etc/ssl/cert.pem'): os.environ.setdefault('SSL_CERT_FILE', '/etc/ssl/cert.pem')  # the Mac's own Python knows no certificates
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1]; ONLY = set(sys.argv[2:]); KEY = os.environ['OPENROUTER_API_KEY'].strip(); API = 'https://openrouter.ai/api/v1'; os.makedirs(OUT, exist_ok=True)
def call(path, body=None):
    q = urllib.request.Request(API + path, json.dumps(body).encode() if body else None, {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(q, timeout=180) as r: return r.headers.get('Content-Type', ''), r.read()
def take(j):
    who, v, vid, text, say, st = j; f = f'{OUT}/{who}.{v}'
    if os.path.exists(f + '.json'): return f'{who}.{v}: there already'
    for n in range(3):
        try:
            ct, b = call('/audio/speech', {'model': 'elevenlabs/eleven-v4', 'input': say, 'voice': vid, 'response_format': 'mp3', 'timestamp_granularities': ['word'], 'provider': {'only': ['elevenlabs'], 'options': {'elevenlabs': {'language_code': 'en', 'voice_settings': {'stability': st}}}}})
            if 'json' in ct: J = json.loads(b); a = J.pop('audio', None) or J.pop('audio_base64', None); a = a['data'] if isinstance(a, dict) else a; open(f + '.mp3', 'wb').write(base64.b64decode(a))
            else: open(f + '.mp3', 'wb').write(b); J = {'no_times': ct}
            json.dump({'text': text, 'voice': vid, **J}, open(f + '.json', 'w')); return f'{who}.{v}: ok, keys {list(J)}'
        except urllib.error.HTTPError as e: m = f'{e.code} {e.read()[:300]!r}'; time.sleep(2 + 4 * n) if e.code in (429, 500, 502, 503, 529) else None
        except Exception as e: m = repr(e)[:300]; time.sleep(2)
        if m[:3] in ('400', '401', '402', '403', '404'): break
    return f'{who}.{v}: FAILED {m}'
d = json.loads(call('/key')[1])['data']; print('credit:', {k: d.get(k) for k in ('limit', 'limit_remaining', 'usage')})
C = json.load(open(HERE + '/cast.json')); L = [(*g['id'].rsplit('.', 1), g['vid'], g['text'], g.get('say', g['text']), g.get('stability', .4)) for g in json.load(open(HERE + '/lines.json'))] if ONLY == {'lines'} else [(w, v, i, t := ' '.join(l[0] for l in c['lines']), t, .4) for w, c in C.items() for v, i in c.get('voices', {}).items() if not ONLY or f'{w}.{v}' in ONLY]
print(take(L[0]), flush=True)
with cf.ThreadPoolExecutor(3) as p:
    for m in p.map(take, L[1:]): print(m, flush=True)
