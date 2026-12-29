// Somebody who plays the real game with real events: keys and mouse, or fingers on the glass. The bots of dev/*-kit.mjs say in every moment which way they want to go and what they want to do; hands() turns that into what a person would press. It runs in the page (dev/ship-whole.mjs) and, with the rules alone, without one
// g: { G, I, cam(), follow, set, tick(dt) }, glass: the canvas, o: { touch, w, h, page: is there a real page }
export function hands(g, glass, o) {
  const { sin, cos, hypot, atan2, asin, max, min, abs, PI } = Math, wrap = x => atan2(sin(x), cos(x)), dt = 1 / 60, $ = i => document.getElementById(i), P = { log: [], lost: 0, seen: new Set() };
  const fire = (el, type, q) => { const e = new Event(type, { bubbles: true, cancelable: true }); for (const k in q) Object.defineProperty(e, k, { value: q[k] }); el.dispatchEvent(e); }, note = s => { if (!P.seen.has(s)) { P.seen.add(s); P.log.push(s); } };
  // ---- keys and mouse
  const on = new Set(), key = (c, v) => { if (on.has(c) === !!v) return; v ? on.add(c) : on.delete(c); fire(o.page ? document.body : globalThis, v ? 'keydown' : 'keyup', { code: c, repeat: false }); }, mouse = (b, v) => { const n = 'M' + b; if (on.has(n) === !!v) return; v ? on.add(n) : on.delete(n); fire(v ? glass : globalThis, v ? 'mousedown' : 'mouseup', { button: b }); };
  // ---- fingers. A button is only worth something if a finger really gets it
  const F = {}, touch = (el, type, id, x, y) => fire(el, type, { changedTouches: [{ identifier: id, clientX: x, clientY: y }] }), mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const finger = (id, el, v, x, y) => { if (v && !F[id]) { if (o.page) { const top = document.elementFromPoint(x, y); if (top !== el && !el.contains(top)) note(`the finger for ${el.id} lands on ${top?.id || top?.className || top?.tagName}`); } F[id] = { el, x, y }; touch(el, 'touchstart', id, x, y); } else if (!v && F[id]) { touch(F[id].el, 'touchend', id, F[id].x, F[id].y); delete F[id]; } else if (v && (F[id].x !== x || F[id].y !== y)) { F[id].x = x; F[id].y = y; touch(F[id].el, 'touchmove', id, x, y); } };
  const button = (n, id, v) => { const b = $(id); finger(n, b, v, ...(v && !F[n] ? mid(b) : F[n] ? [F[n].x, F[n].y] : [0, 0])); };
  const B = o.touch ? { jump: v => button(3, 'bJ', v), use: v => button(4, 'bM', v), fire: v => button(5, 'bF', v), ride: v => button(6, 'bR', v) } : { jump: v => key('Space', v), use: v => key('KeyE', v), fire: v => mouse(0, v), ride: v => key('KeyV', v) };
  let look = null; const turn = (x, y) => {                                         // x to the right, y down, in radians
    if (!o.touch) return void ((x || y) && fire(globalThis, 'mousemove', { movementX: x / .0022, movementY: y / .0019 }));
    if (g.I.split) return;                                                          // on the board the view follows by itself
    if (!x && !y) return; let dx = x / .0058, dy = y / .0044; const X = dx, Y = dy; for (let i = 0; i < 6; i++) { const f = 1 + min(1, hypot(dx, dy) / 14) * .5; dx = X / f; dy = Y / f; }
    if (!look) { look = [o.w * .66, o.h * .4]; finger(2, glass, true, ...look); } look = [look[0] + dx, look[1] + dy]; finger(2, glass, true, ...look); if (look[0] < o.w * .48 || look[0] > o.w * .97 || look[1] < o.h * .05 || look[1] > o.h * .95) { finger(2, glass, false); look = null; }
  };
  // ---- the way he should run, in the world, as a stick or as keys. On walls and ceilings the camera decides what "up" is, as in main.js
  const way = (H, C, x, y, w = C.yaw) => H.tilt || C.tilt ? g.follow(H, C.tilt, w, x, y) : { x: -x * cos(w) - y * sin(w), z: x * sin(w) - y * cos(w) }; let owe = 0, steer = 0, two = false;
  const run = (H, x, z) => {
    let m = min(1, hypot(x, z)), best = null, bd = -9; const C = g.cam(), n = o.touch ? 64 : 8; if (m > .05) for (let i = 0; i < n; i++) { const w = i / n * 2 * PI, sx = sin(w), sy = cos(w), q = way(H, C, sx, sy), l = hypot(q.x, q.z) || 1, d = (q.x * x + q.z * z) / l / hypot(x, z); if (d > bd + 1e-6) { bd = d; best = [sx, sy]; } }
    // on the board the left thumb only steers, how far it has slid to the side, and the right one holds go, or the brake
    if (o.touch && !!g.I.split !== two) { two = !two; finger(1, glass, false); finger(2, glass, false); if (!two) { button(7, 'bF', false); button(8, 'bC', false); } look = null; }
    if (two) { const X = o.w * .16, Y = o.h * .7, e = best ? best[0] * m : 0, f = best ? best[1] * m : 0, d = abs(e) < .01 ? 0 : (e < 0 ? -1 : 1) * (4 + min(1, abs(e)) ** (1 / 1.6) * 68); button(8, 'bC', f > .3); button(7, 'bF', f < -.1); finger(1, glass, true, X, Y); finger(1, glass, true, X + d, Y); return; }
    if (o.touch) { const X = o.w * .16, Y = o.h * .7; if (!best) { finger(1, glass, false); return; } finger(1, glass, true, X, Y); const l = (m * .84 + .16) * 48; finger(1, glass, true, X + best[0] * l, Y + best[1] * l); return; }
    let v = !!best; if (v && m < .9) { owe += m; if (owe >= 1) owe -= 1; else v = false; } steer = 0;
    // eight ways are all the keys have: the mouse turns the picture until one of them is the right one
    if (best) { const q = way(H, C, ...best), e = way(H, C, ...best, C.yaw + .01), W = atan2(x, z), r = wrap(W - atan2(q.x, q.z)), k = wrap(atan2(e.x, e.z) - atan2(q.x, q.z)); if (abs(r) > .02) steer = r * (k < 0 ? -1 : 1); }
    const [sx, sy] = v ? best : [0, 0]; key('KeyD', sx > .3); key('KeyA', sx < -.3); key('KeyS', sy > .3); key('KeyW', sy < -.3);
  };
  let hauling = 0, tired = 0, jump = 0, use = 0, fell = 0, riding = 0;
  // one moment. I: what the bot wants, f: whom it shoots at
  P.step = (I, f) => {
    const G = g.G, H = G.hero, C = g.cam(); let lx = 0, ly = 0, close = 9; hauling = H.pull ? 1 : hauling - dt; const hauls = hauling > 0; /* whoever hauls lets the camera be */
    if (!H.tilt && !C.tilt && !H.turn && !H.board && !H.rail) {
      const most = (o.clumsy ? 2.2 : o.touch ? 3.6 : 5) * dt, k = min(1, dt * (o.clumsy ? 4 : 11)); if (f && I.fire) { const p = f.mid, dx = p.x - C.eye.x, dy = (f.k.boss ? f.pos.y + ([f.k.aim ?? [4.6, 3.9]].flat()[f.st === 'hot' ? 1 : 0] ?? 4.6) : p.y) - C.eye.y, dz = p.z - C.eye.z, a = wrap(atan2(dx, dz) - atan2(C.fwd.x, C.fwd.z)), b = asin(max(-1, min(1, C.fwd.y))) - atan2(dy, hypot(dx, dz)); close = hypot(a, b); lx = -max(-most, min(most, a * k)); ly = max(-most, min(most, b * k)); if (close < .02) lx = ly = 0; }
      else if (H.seat || !hauls && hypot(H.vel.x, H.vel.z) > 3) { const d = wrap((H.seat ? H.seat.yaw : atan2(H.vel.x, H.vel.z)) - C.yaw); if (abs(d) > .2) lx = -max(-most, min(most, d * dt * (H.seat ? 4 : 2.4))); }
    }
    // up on a wall he leaves the picture alone and shoots at what is in it
    else if (H.tilt && f && I.fire) { const y = f.k.boss ? f.pos.y + ([f.k.aim ?? [4.6, 3.9]].flat()[f.st === 'hot' ? 1 : 0] ?? 4.6) : f.mid.y, dx = f.mid.x - C.eye.x, dy = y - C.eye.y, dz = f.mid.z - C.eye.z, l = hypot(dx, dy, dz) || 1; close = Math.acos(max(-1, min(1, (dx * C.fwd.x + dy * C.fwd.y + dz * C.fwd.z) / l))); }
    if (!o.touch && !(f && I.fire) && !H.turn && !H.board && !H.rail && !H.seat && !hauls && steer) lx = -max(-.09, min(.09, steer * .2));
    turn(lx, ly); run(H, I.x || 0, I.z || 0); // clumsy: his thumb leaves the button a quarter of the time
    if (o.clumsy) { tired += dt; if (tired > 4) tired = 0; } B.fire(!!(f && I.fire && close < .4 && tired < 3));
    // jump: pressed anew each time, and kept as long as the bot holds it. In the air with nothing held it is pressed again, as one does to glide
    fell = H.st === 'air' && H.vel.y < -3 ? fell + 1 : 0; if (I.jump || I.held && !jump && fell > 4) { B.jump(false); B.jump(true); jump = 1; } else if (jump && !I.held && ++jump > 3) { B.jump(false); jump = 0; }
    if (riding) { B.ride(false); riding = 0; } if (I.ride) { B.ride(true); riding = 1; }                       // the board: out or away
    // use, only when the game offers something. Kept while it is to be held
    const may = G.near || H.hook || H.turn; if (use) use++; if ((I.act || I.grip) && may && !use) { if (o.touch && !g.I.ctx && !H.hook && !H.turn) { P.lost++; } else { B.use(true); use = 1; } } else if (use > 3 && !I.grip) { B.use(false); use = 0; } else if (I.act && use > 12 && !H.hook && !H.turn) { B.use(false); use = 0; }
  };
  P.free = () => { for (const c of [...on]) c[0] === 'M' && c.length === 2 ? mouse(+c[1], false) : key(c, false); for (const id in F) finger(+id, F[id].el, false); look = null; jump = use = owe = riding = 0; };
  return P;
}
// the last fight, as in dev/ship-stowe.mjs, but for somebody in the page
export function stowe(K, V3, o = {}) {
  const { sin, cos, hypot, atan2, PI, max, abs, random } = Math, { G, H, tick } = K, dt = 1 / 60, F = 28; let t = 0, side = 1; const boss = () => G.foes.find(f => f.t === 'greatstowe' && !f.gone); while (!boss() && t < 20) { tick({ fire: false }); t += dt; } const f = boss(); if (!f) return K.bad('no last fight'); t = 0; const L0 = [];
  while (f.st !== 'bare' && t < 480) {
    // once he is beaten, on purpose: the fight has to begin again from the door
    if (o.die && t > 20) { H.inv = 0; G.hurt(9999, null, 1); if (!H.dead) K.bad('he does not go down'); let q = 0; while ((H.dead || H.lock || H.chute) && q < 15) { tick({ fire: false }); q += dt; } if (H.dead) return K.bad('he does not get up again'); for (let i = 0; i < 90; i++) tick({ fire: false }); if (!boss() || boss() === f) { K.go(0, -26, { t: 8 }); K.go(0, -14, { t: 8 }); } console.log('  a second try, he stands at', K.at()); return stowe(K, V3); }
    const W = G.ship.stowe || { hats: [] }, L = f.lay || 0, d = f.pos.distanceTo(H.pos), to = atan2(f.pos.x - H.pos.x, f.pos.z - H.pos.z), rr = hypot(H.pos.x, H.pos.z), I = { x: 0, z: 0, fire: true, face: to }; L0[L] ??= +t.toFixed(0); if (random() < dt * .25) side *= -1;
    const want = L === 0 ? 14 : L === 1 ? 11 : 8, go = (w, k = 1) => { I.x += sin(w) * k; I.z += cos(w) * k; }; go(to + PI / 2 * side); go(d > want ? to : to + PI, abs(d - want) > 2 ? .7 : 0); if (rr > 19) go(atan2(-H.pos.x, -H.pos.z), 1.4);
    for (const w of G.warns) { if (w.p.late ??= random() < .22) continue; const e = hypot(H.pos.x - w.p.x, H.pos.z - w.p.z); if (e < w.r + 1.2) go(atan2(H.pos.x - w.p.x, H.pos.z - w.p.z), 2.4); }
    if ([...G.rings.map(r => abs(hypot(H.pos.x - r.p.x, H.pos.z - r.p.z) - r.r)), ...W.hats.map(q => q.p.distanceTo(H.pos))].some(l => l < 2) && H.st === 'ground') I.jump = true;
    if (W.whirl && W.whirl.t < 7) { const v = W.whirl.V.reduce((a, b) => a.p.distanceTo(H.pos) < b.p.distanceTo(H.pos) ? a : b), e = hypot(v.p.x - H.pos.x, v.p.z - H.pos.z) || 1; I.x = (v.p.x - H.pos.x) / max(e, 1.2); I.z = (v.p.z - H.pos.z) / max(e, 1.2); I.held = true; if (H.st === 'ground' && e < 3) I.jump = true; }
    if (W.dome && W.dome.k >= 1 && !W.dome.open && !o.low && W.dome.t > (o.clumsy ? 2.2 : 0)) { I.x = sin(to); I.z = cos(to); if (H.tilt) { const o = new V3(0, 1, 0).addScaledVector(H.tilt.up, -H.tilt.up.y).normalize(); H.tilt.near(o, o); I.x = o.x; I.z = o.z; if (H.pos.y > F + 3.3) I.x = I.z = 0; } }
    const l = hypot(I.x, I.z); if (l > 1) { I.x /= l; I.z /= l; } if (W.trio && !W.trio.look) I.fire = false; tick(I); t += dt;
  }
  if (f.st !== 'bare') K.bad('the last fight is not won', f.lay, f.st, f.hp | 0); console.log('  the last fight', t.toFixed(0) + 's, layers at', L0.join(' ')); t = 0; while (!G.done.has('bare') && t < 20) { const d = hypot(f.pos.x - H.pos.x, f.pos.z - H.pos.z); tick({ x: d > 2 ? (f.pos.x - H.pos.x) / d : 0, z: d > 2 ? (f.pos.z - H.pos.z) / d : 0, act: G.near?.k === 'part', fire: false }); t += dt; } if (!G.done.has('bare')) K.bad('the wrench stays up');
  t = 0; while (t < 60) { tick({ fire: false }); t += dt; } K.bad('no ending');                // the ending throws him out of here
}
// The bot of dev/ship-kit.mjs and the ways of dev/walk-ship.mjs, given to the hands above. K0, W0: their source. after(): what the page does besides playing (scenes, weapons that go up), after every moment
export function bot(g, P, K0, W0, after = () => { }) {
  const G = g.G, H = G.hero, V3 = H.pos.constructor, THREE = { Vector3: V3 }, dt = 1 / 60, S = P.S ??= { T: 0, ok: true, hurt: 0, heals: 0, bad: [] }, K = { G, H, get T() { return S.T; }, get ok() { return S.ok; }, set ok(v) { S.ok = v; } };
  const dist = K.dist = (x, z) => Math.hypot(x - H.pos.x, z - H.pos.z), at = K.at = () => H.pos.toArray().map(v => +v.toFixed(1)).join(' '); K.bad = (...m) => { S.ok = false; S.bad.push(m.join(' ')); console.log('  !!', ...m, 'at', at(), H.st, 'sec', S.T.toFixed(1)); g.shot?.('bad'); };
  let hp = H.hp, dead = false, nan = false; const tick = K.tick = (I = {}) => {
    const f = G.cur ? G.closest(H.pos, 26) : null; for (const k in G.arms) if (k === G.cur) G.arms[k].ammo = 99; if (G.held_) I = { ...I, jump: Math.random() < .2 };
    P.step({ x: 0, z: 0, ...I, fire: !!f && I.fire !== false }, f); g.tick(dt); S.T += dt; if (H.hp < hp) S.hurt += hp - H.hp; if (H.hp < H.hpMax * .4 && !H.dead) { H.hp = H.hpMax; S.heals++; } hp = H.hp;
    if (H.dead && !dead) { S.deaths = (S.deaths || 0) + 1; console.log('   dead at', at()); } dead = H.dead; if (!isFinite(H.pos.x + H.pos.y + H.pos.z) && !nan) { nan = true; K.bad('not a number'); } after(K);
  };
  (0, eval)(`(K, G, H, THREE, dt, dist, at, tick) => {${K0}}`)(K, G, H, THREE, dt, dist, at, tick); K.parts = {}; (0, eval)(`(K, part) => { const { G, H, go, wait, fight, screw, ride, slide, rings, dash, run, up, tick } = K; ${W0} }`)(K, (k, f) => { K.parts[k] = f; }); return K;
}
