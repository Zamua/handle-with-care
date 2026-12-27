yard(); { const G = game.G; G.quiet = true; G.says && (G.says.length = 0); for (const f of G.foes) { f.gone = true; G.emit('gone', { f }); } G.foes = []; for (const c of G.crates) c.m && (c.m.on = false); G.crates.length = 0; for (const [f, g] of [...game.foes]) { g.dispose?.(); game.foes.delete(f); } }


// VIEW: side, front, game. He drops onto the first rail and jumps what lies on it
const G = game.G, H = G.hero, r = G.rails[0], p = r.at(window.S0 || 4), d = r.dir(window.S0 || 4), y0 = Math.atan2(d.x, d.z), V = window.VIEWS || 'side'; let js = 0;
put(p.x - d.x * 4.2, p.y + 1.2, p.z - d.z * 4.2, y0); H.vel.set(d.x * 8, 5, d.z * 8); H.hpMax = H.hp = 9e5; const C = { side: [[2.9, 1.0, .9], [0, .75, .2], 40], front: [[1.1, .9, 3.3], [0, .7, 0], 42] }[V];
return { t: window.LEN || 6.4, keys: t => { let j = 0; const q = H.rail; if (q && q.y <= 0) for (const o of G.obst) if (o.r === q.r && o.s > q.s && o.s - q.s < 4.6 && js !== o) { js = o; j = 1; } return { y: q ? 0 : -1, jump: j }; }, cam: C ? (t, H) => { const s = Math.sin(H.yaw), c = Math.cos(H.yaw), by = H.rail ? H.pos.y - H.rail.y * .6 : H.pos.y, q = ([a, b, e]) => [H.pos.x + a * c + e * s, by + b, H.pos.z - a * s + e * c]; return [q(C[0]), q(C[1]), C[2]]; } : null };
