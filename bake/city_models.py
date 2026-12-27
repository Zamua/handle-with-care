"""Who and what only the megacity has. Every file in city_models_parts/ brings some: MODELS = {name: function that gives a Cast}, and if it needs them BIG (names sculpted at a fifth of their size), HEADS and SHAPE as in folk.py.
python3 bake/city_models.py [quick] [name ...] -> public/city_models.bin (names: only these are sculpted again, the others come from out/)"""
import sys, os, glob, importlib; H_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H_, H_ + '/city_models_parts']
from surfkit import *; from bosses import enlarged
ALL, BIG, HEADS, SHAPE, OWN = {}, set(), {}, {}, {}
for f in sorted(glob.glob(H_ + '/city_models_parts/*.py')):
    m = importlib.import_module(os.path.basename(f)[:-3]); ALL.update(m.MODELS); BIG |= set(getattr(m, 'BIG', ())); HEADS.update(getattr(m, 'HEADS', {})); SHAPE.update(getattr(m, 'SHAPE', {})); OWN.update(getattr(m, 'OWN', {}))
if __name__ == '__main__':
    a = sys.argv[1:]; os.makedirs('out', exist_ok=True)
    for n in [x for x in a if x in ALL] or list(ALL):
        C = ALL[n](); build(C, 'out', C.size // 2 if 'quick' in a else C.size, procs=4)
        if n in BIG: enlarged(n, 5, {})
        if n in HEADS: from folk import larger, shaped; larger(n, HEADS[n]); shaped(n, *SHAPE.get(n, (1., 0., 1.)))
    if all(os.path.exists(f'out/{n}.npz') for n in ALL): write(list(ALL), 'out', 'public/city_models.bin', q8=(66, 62, 58), own=OWN)
    else: print('missing:', [n for n in ALL if not os.path.exists(f'out/{n}.npz')])
