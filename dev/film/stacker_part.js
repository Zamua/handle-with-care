// see stacker_part.sh
const X = window.game; X.newGame({}); X.begin(); X.G.quiet = true; for (const k of ['locks', 'h_hot', 'h_in']) X.G.said.add(k); if (X.G.says) X.G.says.length = 0; X.own.go.boss(); step(.1); const f = X.act.boss, h = X.G.hero, ph = @PH; f.phase = ph; f.hp = f.max * [.95, .6, .3][ph]; f.to('move'); f.plan = '@PLAN'.split(','); h.lock = false; h.hpMax = h.hp = 9e5; X.mode = 'play'; window.F = f;
const each = t => { h.hp = 9e5; if ('@HOB' === 'under') { if (f.st === 'aim' || f.st === 'slam' && f.s < .5) h.inv = 0; if (f.st === 'slam' && f.mark && f.s < .49) { h.pos.x = f.mark.x; h.pos.z = f.mark.z; } } else h.inv = 9; };
if ('@ST' === 'enter' || '@ST' === 'dead' || '@ST' === 'roar') { step(1); f.to('@ST' === 'enter' ? 'enter' : 'move'); if ('@ST' === 'roar') { f.to('roar'); f.phase = ph; } if ('@ST' === 'dead') f.hit(9e9, h.pos, {}); } else for (let i = 0; i < 2400 && f.st !== '@ST'; i++) { each(0); step(1 / 60); }
let yw = f.yaw; const C = [@CAM], T = [@TO], W = p => [f.pos.x + p[0] * Math.cos(yw) + p[2] * Math.sin(yw), f.pos.y + p[1], f.pos.z - p[0] * Math.sin(yw) + p[2] * Math.cos(yw)];
return { t: @SEC, each, cam: t => [W(C), W(T), @FOV] };
