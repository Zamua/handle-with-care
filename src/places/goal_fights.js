// What to do against each boss, for the pause page and the marker (goals.js). A line of a few words for what he can do right now, and the spot it is about: [words, { x, y, z }, how far he is with it]
// The fights themselves are not touched here, only read. Test: node dev/goals.mjs
const { sin, cos, atan2, hypot, PI } = Math, V = (p, y = 0) => ({ x: p.x, y: p.y + y, z: p.z });
// a point in his own space: x to his left, z ahead
const own = (f, x, y, z) => ({ x: f.pos.x + cos(f.yaw) * x + sin(f.yaw) * z, y: f.pos.y + y, z: f.pos.z - sin(f.yaw) * x + cos(f.yaw) * z });
const aim = f => { const [y, hot] = [f.k.aim ?? [4.6, 3.9]].flat(); return V(f.pos, f.st === 'hot' ? hot ?? y : y); }, two = (no, yes) => f => [f.st === 'hot' ? yes : no, aim(f)], near = (G, L, at) => { const p = G.hero.pos, d = q => { const o = at(q); return hypot(o.x - p.x, o.z - p.z); }; return L.reduce((a, b) => !a || d(b) < d(a) ? b : a, null); };
const foreman = two('Dodge him till he overheats', 'Hit him low, where it\'s orange');
export const FIGHTS = {
  control(f, G) { const K = G.qc, H = G.hero, hang = !!H.hook; if (f.st === 'hot') return ['Shoot it while it\'s dizzy', V(f.pos, 2)]; const L = K?.hooks?.map(q => q.h).filter(h => h && !h.low) || [], h = near(G, L, h => h.p); return hang ? [K.k > .98 ? 'Let go' : 'Hang on until the weight is up', V(H.hook.h.p)] : h ? ['Hang on a rope, out of its look', V(h.p)] : ['Stay out of its look', V(f.pos, 2)]; },
  squeeze(f, G) { const h = f.st === 'hot' && G.hooks.find(h => h.id === 'hook0'); return h ? ['Swing on the hook into its eye', V(h.p)] : ['Dodge its fists', aim(f)]; },
  foreman(f, G) { const D = f.duo; if (!D) return foreman(f); const o = [D.a, D.b].find(q => q.st === 'hot'); return o ? ['Hit the one who\'s open', aim(o)] : ['Make them bump into each other', aim(near(G, [D.a, D.b], q => q.pos))]; },
  stacker: two('Dodge the big box', 'Hit him while his box is stuck'),
  plough: two('Make it run into the snow', 'Hit it while it\'s stuck'),
  auction: f => f.shield ? ['Run round behind the house', own(f, 0, 3, -3)] : two('Dodge his hammer', 'Hit him now')(f),
  tow(f, G) { const W = G.tower?.war; if (W?.mode === 'chase') { const L = W.clamps.filter(c => !c.off), c = near(G, L, c => own(f, ...c.p)); if (c) return [`Pull the clamps off: ${3 - L.length} of 3`, own(f, ...c.p), 3 - L.length]; } return two('Dodge till his hook gets stuck', 'Hit him while he\'s stuck')(f); },
  // he stands on the inside of a drum that turns
  sergeant(f) { const hot = f.st === 'hot', u = f.tilt?.up, p = u ? { x: f.pos.x + u.x * 3.4, y: f.pos.y + u.y * 3.4, z: f.pos.z + u.z * 3.4 } : V(f.pos, 3.4); return [hot ? 'Hit the key in his back' : 'Dodge till he runs down', p]; },
  greatstowe(f, G) { const T = G.ship?.stowe?.trio; if (f.st === 'bare') return null; if (f.st === 'trio' && T) return [T.look ? 'Hit the hat he\'s under' : 'Watch the hat he\'s under', T.look ? V(f.pos, 8) : aim(f)]; if (f.st === 'hot') return [f.lay === 3 ? 'Hit his head from above' : 'Hit him while his head\'s in', aim(f)]; return ['Dodge till his head goes in', aim(f)]; },
  // the last one of all has three parts (dawn/engine_rules.js)
  engine(f, G) {
    const E = G.dawn?.engine; if (!E) return null; const A = E.air, left = E.crew.filter(n => !n.done);
    if (A) { const n = A.best + 1; if (n >= A.L.length) return ['Turn the big bolt back', V(A.top, 1), 20 + n]; if (n === 4) { const p = G.hero.pos, w = ((atan2(p.x - A.C[0], p.z - A.C[2]) - A.w) * 180 / PI % 360 + 360) % 360, h = A.H.find(h => h.deg > w + 6); if (h) return ['Swing past the big wheel', V(h.p), 20 + n]; } return ['Fly up through the light', V(A.L[n].p, 1), 20 + n]; }
    const n = 8 - left.length; if (f.st === 'hot') return ['Hit it while it\'s open', aim(f), n]; if (f.weak) return [f.weak === 'knee' ? 'Hit its left knee' : 'Hit the lid on its back', f.weak === 'knee' ? own(f, 1.6, 3.1, .6) : own(f, 0, 5.2, -1.8), n];
    if (E.ph === 0) return E.peekT <= 0 ? ['Get right underneath it', V(f.pos, .5), n] : ['Dodge till it opens its hatch', aim(f), n];
    const c = near(G, left, n => n.lamp); return c ? [`Ring the bells: ${n} of 8`, V(c.lamp, .3), n] : ['Dodge it, they\'re all helping', aim(f), n];
  },
  // up on Big Tilly it always shows the next step, or what he has to pull out now (dawn/tilly_climb.js)
  // and while she is out of breath the nearest rope, which may float behind her arm
  tilly(f, G) { const T = G.dawn?.tilly, C = T?.climb; if (T?.move?.m === 'pant' && !T.round) { const q = near(G, C.left(0).filter(p => p.kind === 'tow' && p.buoy), p => p.buoy); return q && !q.held ? ['Tow the harpoon out', V(q.buoy, 2), 50, 1] : null; } if (T?.move?.m !== 'on' || T.move.end || T.fly || !C.on || G.hero.pull) return null; const { l, p, i } = C.next(C.on); return l ? [l.h ? 'Swing on the ring' : 'Climb up her neck', l.h ? V(l.h.p) : { x: l.M.elements[12], y: l.M.elements[13] + 2.4, z: l.M.elements[14] }, i + 2, 1] : p ? ['Dislodge the ' + ({ anchor: 'anchor', chain: 'chain' }[p.kind] || 'harpoon'), p.kind === 'anchor' ? V(p.p, 1.5) : V(p.take, 1), 40 + i, 1] : null; },
  // he can only be hurt from the mast he has tied himself to
  salvager(f, G) { const h = G.hooks.find(h => h.tied), on = h && G.hero.hook?.h === h, n = f.phase || 0; if (f.st === 'down') return [on ? 'Let go when the ring lights up' : 'Swing round that mast', on ? V(f.pos) : V(h?.p || f.pos), n]; return h ? ['Swing round the mast he hooked', V(h.p), n, 1] : ['Dodge till he hooks a mast', V(f.pos), n]; },
};
