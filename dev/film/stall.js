yard(); { const G = game.G; G.quiet = true; G.says && (G.says.length = 0); for (const f of G.foes) { f.gone = true; G.emit('gone', { f }); } G.foes = []; for (const c of G.crates) c.m && (c.m.on = false); G.crates.length = 0; for (const [f, g] of [...game.foes]) { g.dispose?.(); game.foes.delete(f); } }
put(-66,11.05,-50,-1.5);step(2.2); const G=game.G;
return{t:7,each:t=>{if(t>5&&!window.wr){window.wr=1;G.quiet=false;G.fight=G.zones.market||{id:'x'}}},cam:t=>[[-82.6+t*.06,12.35,-42.2-t*.1],[-87.4,11.75,-45.4],40]};
