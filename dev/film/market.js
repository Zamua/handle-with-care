yard(); { const G = game.G; G.quiet = true; G.says && (G.says.length = 0); for (const f of G.foes) { f.gone = true; G.emit('gone', { f }); } G.foes = []; for (const c of G.crates) c.m && (c.m.on = false); G.crates.length = 0; for (const [f, g] of [...game.foes]) { g.dispose?.(); game.foes.delete(f); } }
put(-66,11.05,-50,-1.5);step(4); const G=game.G;
return{t:6,cam:t=>[[-76.5+t*.25,12.7,-47.5-t*.2],[-87.5,11.7,-47+t*-.3],46]};
