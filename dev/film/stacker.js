// the Stacker alone with Hob on his floor, the camera goes with him. window.PLAN0: the moves one after the other
const X = window.game; X.newGame({}); X.begin(); X.G.quiet = true; for (const k of ['locks', 'h_hot', 'h_in']) X.G.said.add(k); if (X.G.says) X.G.says.length = 0; X.own.go.boss(); step(.1); const f = X.act.boss; f.to('move'); f.phase = 0; f.hp = f.max * .95; f.plan = ['box', 'parcel', 'broom']; X.G.hero.lock = false; X.G.hero.hpMax = X.G.hero.hp = 9e5; window.F = f; const C = [f.pos.x, f.pos.z];
X.mode = 'play';
return { t: 20, each: t => { const h = X.G.hero; h.inv = 9; h.hp = 9e5; const k = .05; C[0] += (f.pos.x - C[0]) * k; C[1] += (f.pos.z - C[1]) * k; }, cam: t => [[C[0] - 11, 7, C[1] + 11], [C[0], 8.4, C[1]], 52] };
