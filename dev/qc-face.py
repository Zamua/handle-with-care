"""python3 dev/qc-face.py: the face of Quality Control beside the talk box, drawn into the last slot of public/twice_face.webp (its own body is part of the world, not a model)"""
from PIL import Image, ImageDraw
F = 'public/twice_face.webp'; im = Image.open(F).convert('RGBA'); h = im.height; out = Image.new('RGBA', (h * 5, h)); out.paste(im.crop((0, 0, min(im.width, h * 4), h)), (0, 0)); S = 4; n = h * S; q = Image.new('RGBA', (n, n)); d = ImageDraw.Draw(q); u = n / 192
def disc(x, y, r, c): d.ellipse([(x - r) * u, (y - r) * u, (x + r) * u, (y + r) * u], fill=c)
d.rounded_rectangle([80 * u, 150 * u, 112 * u, 200 * u], 6 * u, fill='#9aa0a8'); disc(96, 108, 74, '#c93f72'); disc(96, 106, 71, '#e2487f'); disc(96, 106, 62, '#f7f5f1'); disc(96, 106, 56, '#cfeff4'); disc(100, 112, 33, '#2fa9c9'); disc(100, 112, 19, '#0b2230'); disc(90, 109, 6, '#ffffff')
d.pieslice([34 * u, 44 * u, 158 * u, 168 * u], 196, 344, fill='#f1eeea'); d.line([(38 * u, 88 * u), (154 * u, 88 * u)], fill='#e2487f', width=int(6 * u))
d.pieslice([18 * u, 6 * u, 174 * u, 130 * u], 188, 352, fill='#4fc98a'); d.arc([18 * u, 6 * u, 174 * u, 130 * u], 188, 352, fill='#2f6a4a', width=int(9 * u)); d.line([(20 * u, 62 * u), (172 * u, 62 * u)], fill='#2f6a4a', width=int(7 * u))
out.paste(q.resize((h, h), Image.LANCZOS), (h * 4, 0)); out.save(F, quality=90); print('ok', out.size)
