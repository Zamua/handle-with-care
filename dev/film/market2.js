yard(); { const G = game.G; G.quiet = true; G.says && (G.says.length = 0); for (const f of G.foes) { f.gone = true; G.emit('gone', { f }); } G.foes = []; for (const c of G.crates) c.m && (c.m.on = false); G.crates.length = 0; for (const [f, g] of [...game.foes]) { g.dispose?.(); game.foes.delete(f); } }
put(-66,11.05,-40,-1.5);step(3); const G=game.G;
return{t:6,cam:t=>[[-64+t*.2,12.6,-60],[-72.5,11.8,-68],46]};
