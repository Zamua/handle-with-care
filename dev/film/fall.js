// over the edge and back. WHERE picks a spot: x, y, z, yaw. seconds in the air with the button held: HELD
yard(); const G = game.G; G.quiet = true; G.says.length = 0; for (const f of G.foes) { f.gone = true; G.emit('gone', { f }); } G.foes = [];
const [x, y, z, yaw, held = 0, sec = 3.6] = window.WHERE || [-60, 8.1, 34, 1.57]; put(x, y, z, yaw); G.hero.safe.set(x, y, z); step(.6); const s = Math.sin(yaw), c = Math.cos(yaw);
return { t: sec, keys: t => G.hero.lost || G.hero.chute || t > 2.2 ? {} : { x: 0, y: -1, held: held && t > .3 }, at: [[.3, held ? { jump: 1 } : {}]] };
