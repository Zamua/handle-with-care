// level 9's ice slide with hands off the stick: he keeps to it and comes out at its end
const H = window.game.G.hero;
return { t: 10, pre() { game.begin?.(); H.hp = H.hpMax = 9999; game.G.snow.iron = true; const l = game.G.snow.slides[0], p = l.at(4), d = l.dir(4); put(p.x, p.y + .5, p.z, Math.atan2(d.x, d.z)); step(.3); }, keys() { return {}; } };
