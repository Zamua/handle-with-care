# Models with pictures
`readModels(buffer)` (src/gfx/model.js) reads any number of files; a later model with the same name replaces the earlier one. After it: `await pictures(R)`. Phones (low, least) take every picture over 256 at half size.
Per model in the json header, on top of what `modelkit.write` makes:
- `uv`: [at, count] Uint16 pairs, 0..65535 = 0..1, v counted DOWN from the top row of the picture
- `tex`: `{C: [at, bytes], N: [...], M: [...]}`, webp files inside the same file, laid out as in LOOK.md; or the name of another model whose pictures this one shares
- `c`, `m`, `bi`, `bw` may be left out. `m` then means metal 0, glow 0, occlusion 1. With pictures its g is glow (times the colour picture) and its b goes on top of the occlusion
Works for Body, Prop and Many. Models without `tex` look as before.

# Getting there from modelkit shapes: surfkit.py
`Cast(name, size)`, `.bone('root', (0,0,0))`, `.part(name, shapes, res, tris, k, mat=painter, hgt=relief, ...)`, `build(C, 'out')`, `write([names], 'out', 'public/x.bin')`. It sculpts, cuts down, unwraps and paints every texel from the sculpture (chips on edges by `c.cv`, dirt in corners by `c.ao`, `noise fbm ridge cells stitches text`). Example: `surftest.py`, 2 seconds. Needs `pip install scipy scikit-image fast-simplification numba pillow xatlas`.
