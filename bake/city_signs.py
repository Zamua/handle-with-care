"""The lit signs and screens of the city, one picture of 1024 x 1024. python3 bake/city_signs.py -> adds the surface 'citysigns' to public/surf.bin (a place shows it with swap: { leaves: 'citysigns' })
CITY names the cells: x, y, w, h in 0..1 from the bottom left."""
import io, json, math, struct
CITY = {}; WIDE = ['noodle', 'soup', 'hats', 'socks', 'cake', 'robot', 'mop', 'toast']; TALL = ['hotel', 'karaoke', 'bowling', 'dance', 'arcade', 'plants', 'dentist', 'tea']; BIG = ['umbrella', 'cloud', 'sock2', 'fast']
for i, k in enumerate(WIDE): CITY[k] = ((i % 2) * .5, 1 - (i // 2 + 1) * 96 / 1024, .5, 96 / 1024)
for i, k in enumerate(TALL): CITY[k] = (i * 96 / 1024, .25, 96 / 1024, 384 / 1024)
CITY['fish'] = (.75, .25, .25, .375)
for i, k in enumerate(BIG): CITY[k] = (i * .25, 0, .25, .25)
def draw():
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    K = 2; N = 1024 * K; im = Image.new('RGB', (N, N), '#05060c'); d = ImageDraw.Draw(im); from signs import ttf; F = lambda s, f='bowlby': ImageFont.truetype(ttf(f), int(s * K))
    box = lambda k: (CITY[k][0] * 1024, (1 - CITY[k][1] - CITY[k][3]) * 1024, CITY[k][2] * 1024, CITY[k][3] * 1024)
    def rect(x, y, w, h, c, r=0, o=None, ow=0): d.rounded_rectangle([x * K, y * K, (x + w) * K, (y + h) * K], r * K, c, o, ow * K)
    def ell(x, y, r, c, ry=None, o=None, ow=0): ry = ry or r; d.ellipse([(x - r) * K, (y - ry) * K, (x + r) * K, (y + ry) * K], c, o, ow * K)
    def poly(p, c): d.polygon([(a * K, b * K) for a, b in p], c)
    def line(p, c, w): d.line([(a * K, b * K) for a, b in p], c, int(w * K), 'curve')
    def text(x, y, t, s, c, f='bowlby', a='mm'): d.text((x * K, y * K), t, c, F(s, f), a, align='center')
    def fit(x, y, t, s, w, c, f='bowlby'):
        while F(s, f).getlength(t) > w * K: s -= 1
        text(x, y, t, s, c, f)
    for k, bg, fg, t in (('noodle', '#c3203a', '#fff2c8', 'NOODLE DOODLE'), ('soup', '#0c6b6f', '#ffe9a8', 'SOUP & MORE SOUP'), ('hats', '#ffb22e', '#3a1450', 'HATS FOR CATS'), ('socks', '#3a2a9c', '#ffb8e6', 'JUST SOCKS'), ('cake', '#ff6fa3', '#fffbe6', 'BIG CAKE'), ('robot', '#122a4c', '#7df3ff', 'ROBOT REPAIRS'), ('mop', '#7a2bb0', '#ffe04a', 'MOP TOP HAIR'), ('toast', '#e8582a', '#fff3cf', 'ONLY TOAST')):
        x, y, w, h = box(k); rect(x + 3, y + 3, w - 6, h - 6, bg, 12); rect(x + 10, y + 10, w - 20, h - 20, None, 8, fg, 3); fit(x + w / 2, y + h / 2 - (5 if k == 'cake' else 1), t.title() if k in ('soup', 'cake') else t, (66 if k == 'soup' else 50) if k in ('soup', 'cake') else 62, w - 60, fg, dict(noodle='rammetto', soup='oleo', hats='sancreek', socks='chonburi', cake='pacifico', robot='bungee', mop='elsie', toast='alfaslab')[k])
    for k, c, c2, t in (('hotel', '#ff3f6e', '#ffd0dc', 'HOTEL'), ('karaoke', '#22e0ff', '#e2fbff', 'KARAOKE'), ('bowling', '#ffc22a', '#fff5d0', 'BOWLING'), ('dance', '#ff4fd8', '#ffe0fa', 'DANCE'), ('arcade', '#5dff9a', '#e6ffef', 'ARCADE'), ('plants', '#46e05a', '#eaffdf', 'PLANTS'), ('dentist', '#8fb8ff', '#ffffff', 'DENTIST'), ('tea', '#ff8a2a', '#fff0dc', 'BUBBLE TEA')):
        x, y, w, h = box(k); rect(x + 3, y + 3, w - 6, h - 6, '#0b0d1c', 16, c, 5); f_ = dict(hotel='limelight', karaoke='bungee', bowling='alfaslab', dance='limelight', arcade='bungee', plants='bevan', dentist='bowlby', tea='rammetto')[k]; L = t.replace(' ', ''); s = min(66, (h - 40) / len(L) / .92)
        g = Image.new('RGB', (int(w * K), int(h * K)), 0); e = ImageDraw.Draw(g); [e.text((w / 2 * K, (h / 2 + (i - (len(L) - 1) / 2) * (h - 36) / len(L)) * K), q, c, F(s, f_), 'mm') for i, q in enumerate(L)]; g = g.filter(ImageFilter.GaussianBlur(7 * K)); im.paste(Image.eval(g, lambda v: min(255, int(v * 1.1))), (int(x * K), int(y * K)), Image.new('L', g.size, 0).point(lambda v: 0) if False else Image.eval(g.convert('L'), lambda v: min(255, v * 4))); [text(x + w / 2, y + h / 2 + (i - (len(L) - 1) / 2) * (h - 36) / len(L), q, s, c2, f_) for i, q in enumerate(L)]; rect(x + 3, y + 3, w - 6, h - 6, None, 16, c, 5)
    # a fish that swims by, two metres wide or twenty
    x, y, w, h = box('fish'); [rect(x, y + i * h / 24, w, h / 24 + 1, tuple(int(a + (b - a) * i / 23) for a, b in zip((8, 60, 150), (10, 190, 200)))) for i in range(24)]; [ell(x + (i * 53) % 230 + 14, y + (i * 97) % 340 + 22, 3 + i % 6, None, o='#9ff2ff', ow=2) for i in range(22)]
    ell(x + 112, y + 180, 74, '#ff8a1e', 52); poly([(x + 176, y + 180), (x + 236, y + 128), (x + 222, y + 180), (x + 236, y + 232)], '#ff8a1e'); poly([(x + 86, y + 134), (x + 130, y + 96), (x + 142, y + 138)], '#ffb23e'); [rect(x + 96 + i * 38, y + 138, 13, 84, '#fff6e2', 6) for i in range(2)]; ell(x + 68, y + 166, 13, '#ffffff'); ell(x + 65, y + 167, 7, '#10131c'); line([(x + 44, y + 196), (x + 58, y + 204), (x + 72, y + 198)], '#7a2a08', 4); text(x + w / 2, y + 316, 'Look, a Fish', 46, '#ffffff', 'oleo')
    x, y, w, h = box('umbrella'); rect(x + 2, y + 2, w - 4, h - 4, '#ff4f7a', 6); d.pieslice([(x + 48) * K, (y + 38) * K, (x + 208) * K, (y + 198) * K], 180, 360, '#fff1c4'); [d.pieslice([(x + 48 + i * 53.3) * K, (y + 104) * K, (x + 101.3 + i * 53.3) * K, (y + 132) * K], 180, 360, '#ff4f7a') for i in range(3)]; line([(x + 128, y + 112), (x + 128, y + 176), (x + 142, y + 186), (x + 152, y + 174)], '#4a1236', 7); text(x + 128, y + 222, 'Tiny Umbrellas', 38, '#ffffff', 'oleo')
    x, y, w, h = box('cloud'); rect(x + 2, y + 2, w - 4, h - 4, '#2a9df0', 6); [ell(x + a, y + b, r, '#ffffff') for a, b, r in ((92, 104, 36), (132, 84, 46), (172, 108, 34), (126, 118, 38))]; ell(x + 116, y + 96, 5, '#1b2440'); ell(x + 146, y + 96, 5, '#1b2440'); d.arc([(x + 118) * K, (y + 98) * K, (x + 144) * K, (y + 120) * K], 20, 160, '#1b2440', 4 * K); text(x + 128, y + 190, 'FLY SLOWLY', 33, '#ffffff', 'rammetto'); text(x + 128, y + 226, 'THE BIRDS WERE HERE FIRST', 14, '#e4f4ff', 'rubik')
    x, y, w, h = box('sock2'); rect(x + 2, y + 2, w - 4, h - 4, '#ffd02e', 6)
    for q, c in ((0, '#e0325a'), (84, '#2a8f8a')): poly([(x + 48 + q, y + 34), (x + 90 + q, y + 34), (x + 90 + q, y + 116), (x + 48 + q, y + 116)], c); ell(x + 70 + q, y + 122, 23, c); ell(x + 98 + q, y + 126, 24, c, 19); rect(x + 44 + q, y + 28, 50, 18, '#ffffff', 5); rect(x + 48 + q, y + 66, 42, 11, '#ffffff')
    text(x + 128, y + 186, 'BUY ONE SOCK', 26, '#3a1450', 'alfaslab'); text(x + 128, y + 222, 'GET ONE SOCK', 26, '#3a1450', 'alfaslab')
    x, y, w, h = box('fast'); rect(x + 2, y + 2, w - 4, h - 4, '#1b1147', 6); ell(x + 128, y + 150, 92, '#ff7a3a'); [rect(x + 20, y + 158 + i * 17, 216, 5 + i * 1.6, '#1b1147') for i in range(5)]; poly([(x + 56, y + 118), (x + 96, y + 84), (x + 168, y + 78), (x + 214, y + 104), (x + 196, y + 122), (x + 80, y + 130)], '#29e6ff'); poly([(x + 104, y + 88), (x + 122, y + 68), (x + 146, y + 78)], '#eafcff'); [line([(x + 10, y + a), (x + 48, y + a)], '#ff5fd0', 4) for a in (96, 108, 120)]; text(x + 128, y + 40, 'HOVER HOLIDAYS', 24, '#ffe8ff', 'bungee')
    return im.resize((1024, 1024), Image.LANCZOS)
if __name__ == '__main__':
    from PIL import Image
    im = draw(); im.save('/tmp/citysigns.png'); P = [im, Image.new('RGB', (16, 16), (128, 128, 60)), Image.new('RGB', (16, 16), (255, 255, 0))]; B = []
    for i, p in enumerate(P): o = io.BytesIO(); p.save(o, 'WEBP', quality=88 if not i else 100, lossless=i > 0); B.append(o.getvalue())
    b = open('public/surf.bin', 'rb').read(); n = struct.unpack('<I', b[:4])[0]; J = json.loads(b[4:4 + n]); D = b[4 + n:]; J['names'] = [k for k in J['names'] if k != 'citysigns']
    if 'citysigns' in J['at']: D = D[:min(a for a, _ in J['at'].pop('citysigns'))]        # it is always the last one
    J['at']['citysigns'] = []
    for q in B: J['at']['citysigns'].append([len(D), len(q)]); D += q
    h = json.dumps(J).encode(); h += b' ' * (-len(h) % 4); open('public/surf.bin', 'wb').write(struct.pack('<I', len(h)) + h + D); print('citysigns', sum(map(len, B)), 'bytes')
