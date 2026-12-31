// How Quality Control looks and sounds: a drum on a column that comes up through the roof, a lens as big as a door under a green eyeshade, a stamp in one hand and tweezers in the other, and the light of its look, which lies on the roof like the light of a lighthouse. Its entrance and its end are one moving picture each. Rules: control.js
import { FLOORMARKS } from '../floormarks.js'; import OWN from './twice_own.json'; import { RY, RR, Q, TIME, BLOW, boss, state } from './control.js'; import { scratch } from '../gfx/dye.js';
const { sin, cos, min, max, abs, hypot, sign, exp, atan2, PI, random } = Math, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, wrap = x => atan2(sin(x), cos(x));
const CYAN = '#7af0ff', PINK = '#ff7aa8', RED = '#ff5a4a', BASE = 2.7, TANK = OWN.tank * PI / 180;
export function looks(X, D, tower) {
  const { THREE, v, snd, rnd, fx } = X, U = X.U || X.R.U, M4 = THREE.Matrix4, H4 = new M4(), B4 = new M4(), A = new M4(), Eu = new THREE.Euler(), q = new THREE.Quaternion(), one = v(1, 1, 1), up = v(0, 1, 0), a = v(), b = v(), c = v(), d = v();
  const pol = (w, r, y = 0, o = v()) => o.set(sin(w) * r, RY + y, cos(w) * r), put = (n, p, e = 0, s = one) => D.put(n, A.compose(p, typeof e === 'number' ? q.setFromAxisAngle(up, e) : q.setFromEuler(e), s));
  const rod = (n, p, r, wide = 1) => { d.subVectors(r, p); const l = d.length() || 1; D.put(n, A.compose(p, q.setFromUnitVectors(up, d.divideScalar(l)), c.set(wide, l, wide))); }, on = (P, n, x, y, z, e = [0, 0, 0], s = one) => D.put(n, A.compose(a.set(x, y, z), q.setFromEuler(Eu.set(...e)), s).premultiply(P)), at = (P, x, y, z, o = v()) => o.set(x, y, z).applyMatrix4(P);
  const S = { open: 0, yaw: 0, body: 0, pit: 0, kick: 0, kv: 0, squash: 0, shake: 0, marks: [], shot: 0, fin: 0, step: '', named: 0, pin: v(), hand: v(), beam: 0, crack: 0, blink: 0, fly: [], up: 0 };
  const bump = k => { S.kv += k; }, dust = p => { fx.skirt(p, 3.4, '#e8e2dc', .4, 14); fx.puff(p, 6, '#f2efe9', .6, 3, .6); };
  const mark = (p, yaw) => { S.marks.push({ p: p.clone(), yaw, t: 0 }); if (S.marks.length > 3) S.marks.shift(); };
  const once = (k, t, s, f) => { if (s >= t && !S.did[k]) { S.did[k] = 1; f(); } }; S.did = {};
  // the light of its look: on whatever stands in it, on the floor, and in the air
  const light = (f, k, hot) => {
    const P = U.uBeamP.value, L = U.uBeamD.value; if (k < .02) { L.w = 0; return; } const e = at(H4, 0, 0, 1.2), w = f.look, far = pol(w, RR - 3, 0, b), n = d.subVectors(far, e).normalize(); P.set(e.x, e.y, e.z, .20); L.set(n.x, n.y, n.z, k * (hot ? 1.5 : 1.1)); const C = X.R.cam.position, col = hot ? [2.4, .55, .45] : [.55, 1.7, 1.9], dim = X.mode === 'play' || X.cam.shot ? 1 : 0;
    fx.rib.strip([e, e.clone().lerp(far, .5), far.clone()], x => .5 + 4.6 * x, col, x => .11 * k * dim * (1 - .55 * x), C);
    if (FLOORMARKS.on) for (const s of [-1, 1]) { const L2 = []; for (let i = 0; i <= 8; i++) L2.push(pol(w + s * (Q.wide + .5 / (3.6 + i * 2.4)), 3.6 + i * 2.4, .08)); fx.rib.strip(L2, .22, col, x => k * (.35 + .5 * x), C); } if (FLOORMARKS.on) { const L2 = []; for (let i = 0; i <= 10; i++) L2.push(pol(w + (i / 10 * 2 - 1) * Q.wide, RR - 1.2, .08)); fx.rib.strip(L2, .22, col, k * .85, C); }
    if (FLOORMARKS.on) for (let i = 1; i < 4; i++) fx.marks.now.push({ p: pol(w, 4 + i * 4.6, .03), n: up, r: 1.4 + i * 1.3, c: hot ? [1, .32, .26] : [.6, 1, 1], kind: 0, prog: 0, a: .22 * k, rot: 0, seed: 0 });
  };
  // its look drawn together to one line, low over the floor, going round. What it leaves behind it on the floor shows which way it goes
  const line = (f, dt) => { const C = X.R.cam.position, e = at(H4, 0, 0, 1.2); for (const q of f.lines) { const k = q.k, go = k >= 1, hot = go ? [3.2, .5, .38] : [2.2, .9, .8], p = (r, y, w = q.a) => pol(w, r, y); fx.rib.strip([p(3.2, .45), p(9, .45), p(16, .45), p(RR - .3, .45)], go ? .34 : .06 + .16 * k, hot, (go ? 1 : .25 + .5 * k * k), C); fx.rib.strip([p(3.2, .45), p(9, .45), p(16, .45), p(RR - .3, .45)], go ? 1.3 : .5 * k, hot, go ? .28 : .12 * k, C);
      if (q === f.lines[0]) for (const r of [5, 12, RR - 1]) fx.rib.strip([e.clone(), e.clone().lerp(p(r, .45), .5), p(r, .45)], .05, hot, .30 * k, C); if (!go) continue;
      for (let i = 1; i < 6; i++) { const w = q.a - f.dir * i * .045; fx.rib.strip([p(3.2, .06, w), p(12, .06, w), p(RR - .4, .06, w)], .5, hot, .26 * (1 - i / 6), C); } const r = rnd(4, RR - 1); if (random() < dt * 70) fx.sparks(p(r, .3), 1, '#ffb09a', 4); fx.lamp(p(12, .8), RED, 11, 1.1, .04); } };
  // how it stands: head, eye, eyeshade, body, column. y: how far it has come up, tip: nod, hurt: how dizzy
  const stand = (f, y, o) => {
    const t = X.G.time, w = f.look, sq = S.squash, hx = o.hot ? sin(t * 2.1) * .5 : 0; S.body = wrap(S.body + wrap(w - S.body) * min(1, X.dt * 4)); B4.compose(v(0, RY + BASE + y, 0), q.setFromAxisAngle(up, S.body), v(1 + sq * .12, 1 - sq * .22, 1 + sq * .12));
    put('qcol', v(0, RY + min(0, y) - 6, 0), 0, v(1, BASE + 6.2 + max(0, y), 1)); D.put('qbody', B4); const hy = RY + Q.eye + y - sq * 1.5 - (o.hot ? 1.1 : 0) + (o.hot ? 0 : sin(t * 1.3) * .12), out = 1.5 + S.kick * .4;
    H4.compose(v(sin(w) * out + cos(w) * hx, hy, cos(w) * out - sin(w) * hx), q.setFromEuler(Eu.set(o.tip + S.kick * .12, w, o.hot ? sin(t * 1.7) * .22 : S.kick * .05, 'YXZ')), v(1 + sq * .10, 1 - sq * .25, 1)); rod('qneck', at(B4, 0, 4.5, 0), at(H4, 0, -1, -2));
    D.put('qhead', H4); on(H4, 'qshade', 0, 1.7, -1.5, [o.hot ? .12 : -.02 + .10 * S.pit, 0, o.hot ? .16 : 0], v(.86, .95, .86)); const px = o.px || 0, py = o.py || 0; on(H4, 'qiris', px, py, .22, [0, 0, o.hot ? t * 5 : 0], v(o.iris, o.iris, 1));
    const lid = (n, s, k) => { const e = min(.985, k); on(H4, n, 0, s * 2.72 * e, .42, [0, 0, 0], v(Math.sqrt(1 - e * e), 1 - e * .97, 1)); }; lid('qlidA', 1, S.open * o.a); lid('qlidB', -1, S.open);
    // labels it has stuck on itself, they flutter
    for (let i = 0; i < 3; i++) on(B4, 'qlabel', [-2.2, 2.9, .6][i], [3.7, 2.7, 4.3][i], [3.05, 2.4, 2.6][i], [1.45 + .1 * sin(t * 3 + i), [-.6, .9, .2][i], 0], v(.8, 1, .8));
  };
  const arm = (P, s, to, w = 1) => { const sh = at(P, s * 4.3, 3.1, 0), el = v().addVectors(sh, to).multiplyScalar(.5), l = sh.distanceTo(to); el.y += max(1.6, 7 - l * .22); el.addScaledVector(d.set(cos(S.body) * s, 0, -sin(S.body) * s), max(0, 3 - l * .1)); rod('qarm', sh, el, w); rod('qarm', el.clone(), to, w * .85); put('qjoint', sh); put('qjoint', el, 0, v(.8, .8, .8)); put('qjoint', to, 0, v(.7, .7, .7)); };
  const tweezers = (p, yaw, shut) => { for (const [n, s] of [['qpinA', 1], ['qpinB', -1]]) D.put(n, A.compose(p, q.setFromEuler(Eu.set(0, yaw, s * (.34 - .34 * shut), 'YXZ')), one)); }, stamp = (p, yaw, e) => D.put('qstamp', A.compose(p, e ? q.setFromEuler(e) : q.setFromAxisAngle(up, yaw), one));
  // the iron weight over it, and the three ropes that pull it up. on: how far the ropes hang down
  const weight = (G, y, tilt = 0) => { D.put('qweight', A.compose(a.set(0, RY + y, 0), q.setFromEuler(Eu.set(tilt, 0, tilt * .6)), one)); rod('rope', v(0, RY + y + 5.2, 0), v(0, RY + 25, 0), 1.5); };
  const say = (id, force = 1) => { if (X.G.said.has(id)) return; X.G.said.add(id); X.say(id, force); };
  return {
    S,
    reset() { Object.assign(S, { saw: 0, crushed: 0, shot: 0, fin: 0, step: '', marks: [], fly: [], squash: 0, shake: 0, kick: 0, kv: 0, crack: 0, did: {} }); U.uBeamD.value.w = 0; if (X.cam) X.cam.shot = null; scratch(0); },
    on: {
      controlin({ f, first }) { X.act.boss = f; S.did = {}; X.music('boss'); S.named = 0; S.open = 0; S.body = f.look; S.squash = 0; if (first) { S.shot = 1e-3; X.G.hero.lock = true; } },
      controlturn({ f }) { snd('servo', f.pos, .8); snd('tick', f.pos); }, controlsees({ f }) { snd('tink', f.pos, 1); S.pit = 1; },
      controlgot({ f }) { snd('horn', f.pos, .35); snd('alert', f.pos); bump(2); say('p_seen', 0); }, controlswat({ f }) { snd('wind', f.pos); snd('alert', f.pos); }, controlhit({ p }) { snd('slam', p, .7); fx.star(p, 1.6, '#ffffff', .2); fx.puff(p, 6, '#f2efe9', .5, 3, .5); X.cam.hit(.5); },
      controlline({ f, wind }) { if (wind) { snd('servo', f.pos, 1); snd('lampfull', f.pos, 1); S.pit = 1; } else { snd('alert', f.pos); snd('whoosh', f.pos, 1.4); bump(1.4); X.buzz?.(14); } }, controlbreath({ f }) { snd('steam', f.pos, .8); S.breath = .55; }, controlproud({ f }) { snd('tink', f.pos, 1); snd('servo', f.pos, .7); S.blink = .16; },
      controlreach({ p }) { snd('servo', p, 1); }, controlpinch({ p, hit }) { snd(hit ? 'clang' : 'clack', p, .9); fx.sparks(a.copy(p).setY(RY + .4), 9, '#ffffff', 6); fx.ringUp(a, 2, PINK, .16); X.cam.hit(.25); },
      controlstamp({ p, yaw }) { snd('slam', p, 1); snd('pressed', p, .9); mark(p, yaw); dust(p); fx.ringUp(a.copy(p).setY(RY + .2), 3.6, RED, .2); fx.R?.shock?.(p, 3.4, .6); const l = p.distanceTo(X.G.hero.pos); X.cam.hit(max(.12, .7 - l / 26)); X.buzz?.(16); },
      weightup() { snd('clack', X.G.hero.pos, 1); snd('bell', X.G.hero.pos, .6); }, weightgo() { snd('whoosh', X.G.hero.pos, 1.2); },
      controlhurt({ p, f }) { snd('clang', p, 1.4); snd('bigbeat', p, 1); snd('boom', p, .8); fx.boom(p, 2.4, '#fff0d0'); fx.star(p, 4, '#ffffff', .3); fx.sparks(p, 34, '#ffe0a0', 13); fx.scrap(p, 22, ['#f4f2ef', '#e2487f', '#ffffff'], false, 9); fx.ringUp(p, 7, '#ffffff', .3); X.cam.hit(1); X.freeze(.14); X.buzz?.(45); S.squash = 1; S.shake = 1; bump(-7); S.crack++; X.hob.clock?.set?.('happy', 2); S.crushed = f.dead || f.hp <= 0; },
      controlup({ f }) { snd('servo', f.pos, 1); S.blink = .2; }, controlround({ f }) { snd('troar', f.pos, .55); snd('steam', f.pos, .9); S.shake = .8; X.music('boss'); },
    },
    fell() { X.audio.sting('won'); },
    // dt: 0 while paused
    tick(dt, G) {
      X.dt = dt; if (X.mode !== 'scene') X.banner?.step(dt); const f = boss(G), alive = f && !f.dead, H = G.hero, t = G.time, K = state(G), z = G.zones.control; K.show = true;
      S.shake = max(0, S.shake - dt * 1.4); S.squash = max(0, S.squash - dt * (alive && f.st === 'hot' ? .35 : 2)); S.kv += (-S.kick * 60 - S.kv * 6) * dt; S.kick += S.kv * dt; S.blink = max(0, S.blink - dt); if (!alive && S.shot) { S.shot = 0; X.cam.shot = null; }
      for (const m of S.marks) m.t += dt; S.marks = S.marks.filter(m => m.t < 5); for (const m of S.marks) { const k = .8 * sm(5, 3.6, m.t) /* they have the colors of the red rounds, so there are never many of them */; put('qmark', v(m.p.x, RY + .015, m.p.z), m.yaw, v(k, 1, k)); }
      for (const h of K.hooks || []) if (h.h) { const W = OWN.wheels['a' + Math.round(h.w * 180 / PI)]; put('hookB', h.h.p, h.w); if (W) rod('rope', v(h.h.p.x, h.h.p.y + 2.2, h.h.p.z), v(h.h.p.x, W[1], h.h.p.z)); }
      if (alive) { S.saw = 1; S.hot = f.look; } else if (!S.fin && z?.fin && !H.dead) { if (S.saw) { S.saw = 0; S.fin = 1e-3; S.did = {}; S.wy = S.crushed ? Q.head : K.y; S.crushed = 0; } else if (H.pos.y > RY - 1 && H.st === 'ground') tower.late(S); }
      if (!S.fin && !z?.fin) weight(G, K.y ?? Q.low);
      if (!alive) { if (!S.fin) light(null, 0); }
      else {
        const st = f.st, first = st === 'enter' && f.first, s = f.s, hot = st === 'hot', T = first ? TIME.enter : TIME.again, y = st === 'enter' ? first ? mix(-16, 0, sm(.3, 2.4, s)) : mix(-16, 0, sm(0, .9, s)) : 0; if (first) { /* it finds him: once round, and back to him */ const to = atan2(H.pos.x, H.pos.z); f.look = wrap(to + PI + (s < 2.6 ? 0 : s < 4.2 ? -4.6 * sm(2.6, 4.2, s) : -4.6 + (4.6 - PI) * sm(4.2, 4.7, s) + 2 * PI * 0)); if (s > 4.7) f.look = to; }
        const seen = f.seen || 0, want = S.blink > 0 ? 0 : hot ? .62 : st === 'enter' ? sm(first ? 2.2 : .8, first ? 2.7 : 1.1, s) * .92 : st === 'proud' ? .34 : st === 'stamp' && f.lines ? .30 : st === 'stamp' || st === 'swat' ? .60 : .92 - .3 * seen; S.open += (want - S.open) * min(1, dt * 12); S.pit += ((seen > 0 || st === 'stamp' || st === 'swat' ? 1 : 0) - S.pit) * min(1, dt * 8);
        const flat = hypot(H.pos.x, H.pos.z), e = wrap(atan2(H.pos.x, H.pos.z) - f.look), sees = abs(e) < .5; stand(f, y, { hot, tip: hot ? .30 : st === 'swat' ? -.12 : st === 'proud' ? .30 + .05 * sin(t * 5) : .16 + .10 * S.pit, px: hot ? 0 : sees ? max(-.8, min(.8, e * 3)) : .4 * sin(t * .9), py: hot ? -.5 : sees ? mix(-.7, .3, min(1, flat / RR)) : -.3, iris: hot ? .8 : 1.05 - .28 * S.pit, a: hot ? .55 : 1 });
        // the hands. While it is still coming up they are folded to it
        const P = f.stamp.p.clone(), yaw = f.look; if (st === 'enter') { P.copy(at(B4, 6.2, 4.2, 2.4)); if (first && s > 4.3) { const n = atan2(H.pos.x, H.pos.z), g = pol(n, flat - 6.5, 0), k = sm(4.3, 4.75, s); P.lerp(g.clone().setY(RY + 8), k); if (s > 4.8) P.y = mix(RY + 8, RY + .3, min(1, (s - 4.8) / .12) ** 2); once('in', 4.92, s, () => { snd('slam', g, 1.2); mark(g, n); dust(g); fx.R?.shock?.(g, 4, .8); X.cam.hit(.8); S.shake = 1; X.banner?.show('Quality Control', '#ff7aa8', X.hob); snd('reveal'); X.buzz?.(30); }); } }
        if (S.breath > 0) { S.breath -= dt; for (let i = 0; i < 2; i++) fx.puff(at(H4, rnd(-.6, .6), rnd(-.6, .4), 2.6), 1, '#eafcff', .45, 2.2, .5); } if (f.held) { P.x += rnd(-.07, .07); P.y += rnd(-.07, .07); } if (y > -9) { stamp(P, yaw); arm(B4, 1, P.clone().setY(P.y + 3.9)); const J = st === 'pinch' ? f.stamp.at.clone().setY(RY + mix(9, 5, sm(.45, .75, s)) + 4 * sm(.95, 1.4, s)) : st === 'swat' && s > .3 ? H.pos.clone().multiplyScalar(.86).setY(H.pos.y + 5) : at(B4, -6.6, 1.6 + sin(t * 1.1) * .4, 3.2 + sin(t * .8) * .6).setY(RY + 7.6 + sin(t * 1.3) * .3); S.pin.lerp(J, S.pin.lengthSq() ? 1 - exp(-dt * 10) : 1); if (st === 'enter') S.pin.copy(J); tweezers(S.pin, yaw, st === 'pinch' && s > .7 ? 1 : .35 + .25 * sin(t * 2.2)); arm(B4, -1, S.pin.clone()); }
        const looks_ = st === 'scan' || st === 'stamp' && !f.lines || st === 'swat' || st === 'reel' || st === 'pinch' || st === 'enter' && s > (first ? 2.6 : 1.1); S.beam += ((looks_ ? 1 : 0) - S.beam) * min(1, dt * 7); light(f, S.beam * min(1, S.open * 1.5), seen > .02 || st === 'stamp' || st === 'swat');
        if (f.lines) line(f, dt); at(H4, 0, 0, 2.4, a); fx.lamp(a, hot ? '#ffb0c8' : seen > 0 ? RED : CYAN, 9, .9 + (hot ? .4 * sin(t * 9) : 0), .06); if (hot) { for (let i = 0; i < 3; i++) { const w = t * 3 + i * 2.09; at(H4, sin(w) * 3.6, 3.4 + .3 * sin(t * 5 + i), cos(w) * 1.6 - .5, a); fx.p({ x: a.x, y: a.y, z: a.z, now: 1, life: 1, pow: .01, s0: .42, s1: 1, c: [1, .85, .35], k: 3, kind: 3, rot: t * 3 }); } if (random() < dt * 7) fx.sparks(at(H4, rnd(-2, 2), 2.6, 0), 4, '#ffe0a0', 5); }
        if (f.phase > 0 && random() < dt * 3 * f.phase) fx.scrap(at(B4, rnd(-3.5, 3.5), 3.6, rnd(-3, 3)), 1, ['#f4f2ef', '#ffffff'], false, 2); if (st === 'enter' && s < 2.4 && random() < dt * 30) { const w = rnd(0, 6.28); fx.puff(pol(w, 3.6, .2), 1, '#efe8e0', .8, 2, 1, 1.4); }
        if (st === 'enter' && first) { once('rise', .3, s, () => { snd('hoist', f.pos, 1); snd('strain', f.pos, .7); S.shake = .5; }); once('eye', 2.5, s, () => { snd('lampfull', f.pos); snd('tink', f.pos, 1); }); once('sweep', 2.8, s, () => snd('servo', f.pos, 1)); }
        // one picture: from low behind his shoulder, up along it as it rises, round with its look, and back to him when it has found him
        if (S.shot) { S.shot += dt; const s2 = S.shot, T2 = TIME.enter - .15, w = atan2(H.pos.x, H.pos.z), k = sm(0, 4.2, s2), k2 = sm(4.1, 4.8, s2), p = pol(w + mix(.16, .52, k) - .30 * k2, mix(flat + 3.2, flat + 5.2, k), mix(1.3, 4.4, k) - 1.9 * k2), l = pol(w, mix(2, flat * .35, k2), mix(1.2, 7.2, sm(.4, 2.6, s2)) - 2.4 * k2); H.lock = s2 < T2; H.yaw = w + PI; X.cam.shot = { p, l, fov: mix(56, 62, k), sh: S.shake, keep: 1 }; if (s2 > T2 - .4 && !S.did.hide) { S.did.hide = 1; X.banner?.hide(); } if (s2 >= T2) { S.shot = 0; H.lock = false; X.cam.shot = null; X.cam.snap(H, w + PI); } }
      }
      if (S.fin) tower.end(S, dt, G, { pol, put, rod, on, at, arm, stamp, tweezers, stand, weight, dust, mark, once, light, H4, B4 });
      // its white skin, flying off in pieces
      for (const o of S.fly) { o.t += dt; o.v.y -= 15 * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < RY + .3 && hypot(o.p.x, o.p.z) < RR && o.v.y < 0) { o.p.y = RY + .3; o.v.set(o.v.x * .4, abs(o.v.y) * .25, o.v.z * .4); o.w *= .4; } if (o.t < 9) D.put('qshard' + o.i, A.compose(o.p, q.setFromEuler(Eu.set(o.t * o.w, o.yaw, o.t * o.w * .6)), one)); }
    },
  };
}
