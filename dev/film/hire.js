// the start of level 4: he walks up to the empty snowboard hire, takes the ironing board, rides down on it and puts it back. SIDE: the camera stands beside him instead of behind
const E = window.ENV || {}, H = window.game.G.hero, L = () => window.game.G.snow.slides[0], to = (x, z) => { const cy = game.cam().yaw, d = Math.hypot(x, z) || 1, c = Math.cos(cy), s = Math.sin(cy); return { x: (-x * c + z * s) / d, y: (-x * s - z * c) / d }; };
return { t: +(E.LEN || 13), pre() { game.begin?.(); H.hp = H.hpMax = 9999; put(22, 106.1, 101, -1.57); step(.3); },
  keys(t) { if (t < .4 || H.lock) return {}; if (H.board) return { x: Math.sin(t * 2) * .3, y: -.3 }; return L().near(H.pos).s > L().len - 8 ? to(-46 - H.pos.x, 83 - H.pos.z) : to(4 - H.pos.x, 101 - H.pos.z); },
  cam: E.SIDE ? (t, h) => [[h.pos.x - 1.6, h.pos.y + 1.5, h.pos.z + 3.4], [h.pos.x, h.pos.y + .8, h.pos.z], 50] : null };
