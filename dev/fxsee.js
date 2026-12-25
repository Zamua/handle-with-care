// for pictures of effects: the market, nobody else about. see(x, y, z, look at...) sets the camera, after(s) lets time pass
g.newGame({}); g.begin(); g.G.quiet = true; g.G.says && (g.G.says.length = 0); for (const k of ['gate', 'lane', 'idle', 'idle2', 'idle3', 'market', 't:boom']) g.G.said.add(k); put(-66, 11.1, -46, 3.9); g.G.hero.hpMax = g.G.hero.hp = 1e6;
window.V3 = g.R.cam.position.constructor; window.vec = (x, y, z) => new V3(x, y, z);
