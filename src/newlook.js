// What he has won in a rematch goes onto him before any number is shown: one shot that goes round him, and in it he leaps, time nearly stands still, the colours burst out of him and he has them on; its name goes across the picture behind him (gfx/banner.js). One leap for every new piece, without a cut, and at the end the lens is where the page after it wants it (Bouts.view).
import * as THREE from 'three'; import { LOOKS, put as dress, deck } from './gfx/dye.js'; import { past } from './award.js'; import { ARMS } from './sim/arms.js';
const { sin, cos, min, max, PI } = Math, UP = new THREE.Vector3(0, 1, 0), M4 = THREE.Matrix4;
export const WORD = { coat: 'Clothes', crank: 'Wrench', guns: 'Guns', board: 'Hoverboard', dennis: 'Dennis' };
// the ribbon needs a colour on which cream letters are seen
const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) / 255; };
export const band = id => { const L = LOOKS[id]; return [L.coat, L.scarf, L.b, L.boots].find(h => lum(h) > .13 && lum(h) < .74) || '#ff8a1f'; };
const RISE = .34, FALL = .24, SLOW = .165, REST = .75;
// ---- where he can be seen from all the way: at his own spot if that will do, else on level floor close by. From how the walls stand, from what is only drawn (sim/things.js) and from the beaten boss. dir: where the lens ends, sg and arc: from which side it comes and how far round, far: how far off
const HIGH = [[.5, 0], [1.35, 0], [2.5, 0], [1, .55], [1, -.55]], N = 36, R0 = 3.9;
export function clearSpot(G, yaw, bodies = []) {
  const H = G.hero, P0 = H.pos, T = (G.W.things_ || []).filter(q => Math.abs(q.x - P0.x) < 18 && Math.abs(q.z - P0.z) < 18), B = [...bodies, ...G.foes.filter(f => f.k.boss && f !== bodies[0])].map(f => ({ x: f.pos.x, z: f.pos.z, r: f.k.r + .5, y0: f.pos.y - 1, y1: f.pos.y + (f.k.h || 3) })), all = [...T, ...B], e = P0.clone(), d = P0.clone(), wrap = a => Math.atan2(sin(a), cos(a));
  const look = p => { const free = []; for (let i = 0; i < N; i++) { const a = i * 2 * PI / N, s = sin(a), c = cos(a); let m = R0; for (const [y, o] of HIGH) { e.set(p.x + c * o, p.y + y, p.z - s * o); d.set(p.x + s * R0, p.y + (y > 2 ? .9 : .7), p.z + c * R0).sub(e); const l = d.length(); d.divideScalar(l); const h = G.ph.ray(e, d, l); if (h) m = min(m, h.d); for (const q of all) { const t = max(0, min(R0, (q.x - e.x) * s + (q.z - e.z) * c)), w = Math.hypot(e.x + s * t - q.x, e.z + c * t - q.z), yy = e.y + d.y * t; if (w < q.r + .1 && yy > q.y0 - .1 && yy < q.y1 + .1) m = min(m, max(0, t - q.r)); } } free.push(m); }
    let best = null; for (let i = 0; i < N; i++) for (const sg of [1, -1]) for (const n of [5, 3, 1]) { let m = R0; for (let k = 0; k <= n; k++) m = min(m, free[(i - sg * k + N) % N]); const a = i * 2 * PI / N, w = min(m, 3.7) * 2 + n * .14 - Math.abs(wrap(a - yaw)) * .06; if (!best || w > best.w) best = { w, dir: a, sg, arc: n * 2 * PI / N, open: m, far: max(1.5, min(3.6, m - .3)) }; } return best; };
  const at = P0.clone(); let top = { ...look(at), p: at }; if (top.open > 3.5 && top.arc > .8) return top;
  for (const r of [2, 4, 6, 9, 12]) { for (let i = 0; i < 12; i++) { const a = i * PI / 6, x = P0.x + sin(a) * r, z = P0.z + cos(a) * r, f = G.ph.floor(x, P0.y + 1.2, z, 2.4); if (!f || f.n.y < .97 || Math.abs(f.p.y - P0.y) > 1) continue; const p = P0.clone().set(x, f.p.y + .02, z), q = p.clone().setY(p.y + 1), o = q.clone(); G.ph.push(q, .5); if (q.distanceTo(o) > .05 || all.some(q => Math.hypot(q.x - x, q.z - z) < q.r + .6 && q.y1 > p.y + .2 && q.y0 < p.y + 2)) continue; const b = look(p); if (b.w - r * .02 > top.w) top = { ...b, w: b.w - r * .02, p }; } if (top.open > 3.5 && top.arc > .8) break; }
  return top;
}
// id: whose look. pieces: the new ones. wear: what he had on before. dir, far: where the page after it will see him from
export function newLook(K, { id, pieces, wear, gun, dir, far, arc = .87, sg = 1 }) {
  const { v, sm, fx, snd } = K, G = K.G, H = G.hero, hob = K.hob, L = LOOKS[id], col = band(id), cols = [L.coat, L.scarf, L.a === '#1d1f22' ? L.b : L.a, L.cap], P = H.pos.clone(), eye = P.clone().setY(P.y + 1.3), room = G.ph.ray(eye, UP, 6)?.d ?? 6, seat = H.seat, side = K.banner.side, face = dir - .25, on = { ...wear };
  // when each begins, in the film's own time, and how long he hangs in the air
  let t0 = 0; const beats = pieces.map((p, i) => { const b = { p, i, t: t0, pre: i ? .10 : .50, hold: i ? .19 : .33, J: min(i ? .75 : 1.4, max(0, room - 1.5)) }; t0 += b.pre + RISE + b.hold + FALL; return b; }), LEN = t0 + REST;
  let off = 0, clock = 0, was = 0, k = 0, board = null, sat = false; const rk = hob.rocket;
  const put = (y, vy, st) => { H.pos.set(P.x, P.y + y, P.z); H.vel.set(0, vy, 0); H.st = st; };
  const wearIt = b => { if (b.got) return; b.got = 1; on[b.p] = id; dress(on); };
  const mid = () => v(P.x, H.pos.y + .85, P.z);
  const ready = b => { if (b.p === 'guns') { hob.hold(ARMS[gun].model); hob.use('gun'); } else { hob.hold(null); hob.use('wrench'); } hob.armed = b.p === 'crank'; hob.broad = hob.armed && (side < 0 ? -1 : 1); /* on his outer side, away from the name */ hob.also = null; if (board) { board.dispose(); board = null; if (rk) rk.on = true; } if (b.p === 'board') { try { board = new K.Gear(K.R, 'rk_deck', 1); hob.also = board.L.map(l => l.m); if (rk) rk.on = false; } catch { board = null; } } K.banner.ready(`${L.name} ${WORD[b.p]}`); };
  // the board stands on its tail beside him, higher than he is, and turns once as it comes
  const plank = (b, u) => { if (!board) return; const q = sm(0, b.pre + RISE, u), s = side < 0 ? -1 : 1, w = ang(clock), y = P.y + .30 + (1 - q) * 3.2 + max(0, H.pos.y - P.y) * .5, M = new M4().makeRotationFromEuler(new THREE.Euler(-PI / 2 + .10, 0, 0)), R_ = new M4().makeRotationY(w + (1 - q) * 9); M.premultiply(R_); M.setPosition(P.x + cos(w) * .68 * s - sin(w) * .1, y, P.z - sin(w) * .68 * s - cos(w) * .1); board.begin(); deck(board); board.add(M, 1, 1, 1, 2); board.end(); };
  const pop = b => {
    wearIt(b); const p = mid(), big = b.i ? .75 : 1; if (b.p === 'dennis') { hob.look1('glee', 1.4); hob.peek?.(rk ? 0 : 1.5); /* strapped to the board he shows his face as he hangs; peeking would swing the board in front of it */ hob.clock.set('happy', 3); } else hob.look1('glee', 1); if (b.J) hob.play('prize', 1.4); else hob.play('hero', 1.2);
    { const a = ang(clock), q = p.clone(); q.x -= sin(a) * .9; q.z -= cos(a) * .9; /* behind him, so that his new things stay readable */ fx.star(q, 2.0 * big, '#ffffff', .06); if (b.p !== 'crank') fx.star(q, 1.4 * big, col, .12); /* a veil of the wrench's own colour in front of it */ } fx.ringUp(v(P.x, P.y + .1, P.z), 3.4 * big, col, .4); fx.lamp(p, col, 9, 1.6, .07); for (const c of cols) { fx.sparks(p, 12, c, 7); } fx.scrap(p, b.i ? 18 : 34, cols, false, 6, .7); if (b.p !== 'crank') { const a = ang(clock); fx.puff(v(p.x - sin(a) * 1.3, p.y, p.z - cos(a) * 1.3), 6, col, .35, 2.4, .36); } /* well behind him, and none round the wrench: it has the wrench's own colour */
    snd('reveal'); snd('caught', H.pos); snd(b.p === 'board' ? 'switch' : 'fit', H.pos); if (!b.i) K.audio.sting('found'); K.shake(.32); K.buzz?.(35); K.banner.show(`${L.name} ${WORD[b.p]}`, col, hob, side);
  };
  // the colours fly in to him from all round while he crouches
  const gather = (dt, q) => { const n = dt > 0 ? 3 : 0; for (let i = 0; i < n; i++) { const a = K.rnd(0, 2 * PI), r = K.rnd(1.1, 2.2), y = K.rnd(-.5, 1.1), c = K.rgb(cols[i % cols.length]), T = .30; fx.p({ x: P.x + cos(a) * r, y: H.pos.y + .85 + y, z: P.z + sin(a) * r, vx: -cos(a) * r / T, vy: -y / T, vz: -sin(a) * r / T, g: 0, life: T, s0: .05 + .06 * q, s1: .02, c, k: 0, kind: 3 }); } };
  // for Dennis he turns his back, and looks over his shoulder
  const turned = b => ang(clock) + (b.p === 'dennis' ? rk ? -3.2 : -2.35 /* on the board he hangs turned */ : b.p === 'crank' ? .55 : .3);
  const step = (t, dt) => {
    H.bare = false; /* in a quiet town he has put his tools away */
    const u0 = clock = min(LEN, t + off); while (k < beats.length - 1 && u0 >= beats[k + 1].t) { land(beats[k]); k++; } const b = beats[k], u = u0 - b.t, C = b.pre + RISE, Z = C + b.hold, E = Z + FALL; if (!b.on) { b.on = 1; ready(b); }
    plank(b, u);
    if (u < b.pre) { K.slow = 1; H.crouch = u > b.pre - .14; put(0, 0, 'ground'); H.yaw = b.i ? face : ang(clock) + .3; gather(dt, u / b.pre); }
    else if (u < C) { K.slow = 1; H.crouch = false; if (!b.up) { b.up = 1; H.jumps = 1; snd('jump', P); snd('whoosh'); fx.puff(P, 5, '#cfc4b0', .3, 1.6, .5); } const q = (u - b.pre) / RISE, e = 1 - (1 - q) ** 2; put(b.J * e, 6 * (1 - q), b.J ? 'air' : 'ground'); H.yaw = turned(b) - 2 * PI * (1 - sm(0, 1, q)); gather(dt, 1); }
    else if (u < Z) { if (!b.pop) { b.pop = 1; pop(b); } K.slow = SLOW; const q = (u - C) / b.hold; put(b.J * (1 - .10 * q * q), b.J ? .4 - 1.2 * q : 0, b.J ? 'air' : 'ground'); H.yaw = turned(b) - .12 * q; }
    else if (u < E) { K.slow = 1; K.banner.hide(); const q = min(1, (u - Z) / (FALL - .03)); put(b.J * .90 * (1 - q * q), -5 * q, b.J ? 'air' : 'ground'); H.yaw = turned(b) - .12 + (face - turned(b) + .12) * sm(0, 1, q); }
    else { land(b); if (!sat) { sat = true; K.slow = 1; hob.play('hero', 1.5); hob.look1('lift', 1.4); hob.clock.set('happy', 3); } }
  };
  const land = b => { if (b.down) return; b.down = 1; if (!b.pop) pop(b); K.banner.hide(); put(0, 0, 'ground'); H.landT = 0; snd('land', P, .8); fx.puff(P, 6, '#cfc4b0', .3, 2, .5); hob.sq.kick(-3); };
  // round him all the way: from the side, low, a little closer with each piece, close to his shoulder for Dennis
  const D = min(1, far / 3.4), ang = u => dir - sg * arc * (1 - sm(0, LEN * .85, u)), at = () => { const u = clock, b = beats[k], q = sm(0, b.pre + RISE, u - b.t), r = x => ({ dennis: 2.3, crank: 2.35 + .6 * sm(1.42, 1.78, K.R.cam.aspect) + (H.wlvl > 4 ? .4 : 0) /* room for all of it */, guns: 2.4, board: 3.6 }[x] || 2.75), a = ang(u), o = k ? r(beats[k - 1].p) : 4.3, e = sm(LEN - REST, LEN, u), d = (o + (r(b.p) - o) * q) * D * (1 - e) + far * e; return [P.x + sin(a) * d, P.y + .44 + .71 * e, P.z + cos(a) * d]; };
  const look = () => { const d = Math.hypot(K.R.cam.position.x - P.x, K.R.cam.position.z - P.z), l = past(K, .92, 1.24 + max(0, 2.75 - d) * .22)(); l[1] += (H.pos.y - P.y) * .55; /* a little higher for the wrench he holds up, where the picture is low */ { const wide = sm(1.42, 1.78, K.R.cam.aspect); const b = beats[k], q = sm(0, b.pre + RISE, clock - b.t), up = i => beats[i]?.p === 'crank' ? 1 : 0; l[1] += .15 * wide * (up(k - 1) * (1 - q) + up(k) * q) * (1 - sm(LEN - REST, LEN, clock)); } return l; };
  return {
    lines: [], light: [{ at: () => [P.x + sin(dir + .7) * 2.2, H.pos.y + 1.9, P.z + cos(dir + .7) * 2.2], col: '#fff2dc', r: 5, k: 1.25 }, { at: () => [P.x - sin(dir + .6) * 1.7, H.pos.y + 1.7, P.z - cos(dir + .6) * 1.7], col, r: 3.6, k: .6 }, /* on the wrench, from the lens's side, while its name is up */ { at: () => { const m = hob.crank?.mesh, h = m?.position || eye, c = K.R.cam.position, q = v(0, .62 * (m?.scale.y || 1), 0); if (m) q.applyQuaternion(m.quaternion); q.add(h); const d = max(.01, c.distanceTo(q)); return [q.x + (c.x - q.x) / d * .55, q.y + (c.y - q.y) / d * .55 + .35, q.z + (c.z - q.z) / d * .55]; }, col: '#fff6ea', r: 1.25, k: () => beats[k].p === 'crank' && clock > beats[k].t + beats[k].pre + RISE * .8 ? .5 : 0 }],
    start() { if (seat) H.seat = null; for (const c of ['hook', 'dodge', 'm']) if (H[c]) H[c] = null; put(0, 0, 'ground'); H.yaw = face; hob.mood = 'ok'; hob.reach(null, null, null, true); hob.watch(null); dress(on); },
    // a press goes on to the next piece, after the last one to the page
    tap: true, press(tap) { const b = beats[k], n = beats[k + 1]; if (tap ? !b.pop : clock - b.t < .2) return; /* a tap meant for the fight doesn't hurry it on */ const to = n ? n.t : LEN - REST; if (clock >= to) return K.shut(); wearIt(b); off += to - clock; if (K.scene?.film) K.scene.film.len -= to - clock; },
    shots: [{ t: LEN, each: step, cam: { at, look, mm: 25, hand: .3, f: 5, focus: 'hob', lag: 12 } }],
    end() { K.slow = 1; H.bare = !!G.calm; K.banner.end(); board?.dispose(); hob.also = null; hob.armed = hob.broad = false; if (rk) rk.on = true; for (const b of beats) wearIt(b); H.crouch = false; put(0, 0, 'ground'); H.yaw = face; if (seat) H.seat = seat; },
  };
}
