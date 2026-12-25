window.g = window.game;
window.put = (x, y, z, yaw = 0) => { const H = g.G.hero; H.put(x, y, z, yaw); g.cam().snap(H, yaw); step(.05); };
window.arm = id => { if (!g.G.arms[id]) g.G.give(id); g.G.switchTo(id); step(.4); };
window.foe = (t, x, y, z, yaw = 0) => g.G.spawnAt(t, x, y, z, null, yaw);
// walk or fight on its own
window.look = (p, dt = 1) => { const H = g.G.hero, c = g.cam(); const d = Math.atan2(p.x - H.pos.x, p.z - H.pos.z); c.yaw = d; };
window.yard = () => { g.newGame({}); g.begin(); for (const k of ['gate', 'lane', 'idle', 'idle2', 'idle3']) g.G.said.add(k); g.G.says && (g.G.says.length = 0); g.G.crates.length = 0; put(-79, 8.05, 37.5, Math.PI); g.G.hero.hp = 50; };
window.E = [];
