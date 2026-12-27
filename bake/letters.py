"""text2(words, middle, height, surface, turn): the same as text() in quay.py. How a word is made: signs.py. Run after town.py (gear.py, wood_look.py)"""
import signs
def text2(t, c, h, m, a=0, out=.02, **k): signs.put(W, t, c, h, m, a, out, **k)
