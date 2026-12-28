// he runs, seen from the side, straight through the town: for the evenness of his own body. FROM=down: down the way at the harbor, otherwise on the flat street
yard(); { const G = game.G; G.quiet = true; for (const f of G.foes) { f.gone = true; G.emit('gone', { f }); } G.foes = []; for (const [f, g] of [...game.foes]) { g.dispose?.(); game.foes.delete(f); } }
const down = window.ENV.FROM === 'down', R = Math.PI / 2; if (down) put(-73.8, 7.7, 78, R); else put(-62, 11.1, -52, -R); step(1);
return { t: down ? 1.4 : 2, keys: () => ({ y: 1 }), cam: (t, h) => [[h.pos.x + (down ? -.4 : .3), h.pos.y + .8, h.pos.z + 3.1], [h.pos.x, h.pos.y + .55, h.pos.z], 34] };
