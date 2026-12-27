// he jumps at an edge a little too high for him, hangs, looks down, pulls himself up. V: which way he goes and where he starts
yard(); { const G = game.G; G.quiet = true; for (const f of G.foes) { f.gone = true; G.emit('gone', { f }); } G.foes = []; }
const [x, y, z, dx, dz] = window.EDGE || [76.2, 3.1, -40.6, -.707, -.707], w = Math.atan2(dx, dz); put(x, y, z, w); step(.5); game.cam().yaw = w;
let yaw = null; const SD = window.SD || 1, cam = (t, h) => { if (h.cling && yaw === null) yaw = h.yaw; const q = yaw ?? w, f = [Math.sin(q), Math.cos(q)], b = t < 1.9 && h.cling ? 1.0 : 1.0; return [[h.pos.x - f[0] * 1.9 + f[1] * 2.3 * SD, h.pos.y + 1.6, h.pos.z - f[1] * 1.9 - f[0] * 2.3 * SD], [h.pos.x + f[0] * .1, h.pos.y + b, h.pos.z + f[1] * .1], 46]; };
return { t: 3, keys: t => ({ y: t < .45 || t > 1.9 && t < 2.6 ? -1 : 0, held: t < 1 }), at: [[.25, { jump: 1 }]], cam };
