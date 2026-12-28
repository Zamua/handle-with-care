// The ending: a scene (ending), then he takes both of them up himself (rise: G.dawn.rise, the button that is held lifts them, letting go only stops it), then two more scenes (ring, kettle).
// After it the town stays open in the morning, and for whoever has found all lost things of all places there is one more scene (things). What is drawn: end_look.js, the scenes: end_film.js
import * as THREE from 'three'; import { state } from '../dawn_rules.js'; import { book } from '../book.js'; import { Look, UP } from './end_look.js'; import { TIN } from './cast.js'; import films from './end_film.js';
const { sin, cos, min, max, hypot, PI } = Math, sm = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const FROM = [-80.6, 8.02, 38.2], LONG = 30, HINT = 3.2;      // where they stand, how many seconds of holding it takes, after how long the hint comes back
// what is said on the way: [how far up, talk, seconds until the next may come]. He does not get past a line before it has had its time
export const STEPS = [[.13, 'e_up1', 3.2], [.23, 'e_up2', 3.4], [.34, 'e_up3', 4.2], [.50, 'e_6', 2.0], [.59, 'e_5', 2.0], [.68, 'e_4', 2.0], [.77, 'e_3', 2.2], [.87, 'e_2', 2.4], [.97, 'e_1', 2.6]];
export const way = u => { const x = sm(.22, 1, u), y = u * u * (1.6 - .6 * u) * .45 + u * .55; return [FROM[0] + (UP[0] - FROM[0]) * x, FROM[1] + .4 * sm(0, .02, u) + (UP[1] - FROM[1]) * y, FROM[2] + (UP[2] - FROM[2]) * x]; };
// ---- the lost things of the whole game
export const foundAll = G => book.lost.length > 0 && book.lost.every(id => G.found.has(id));
// who stands where in the morning, and what they have to say when he comes by: [name, x, y, z, yaw, talk, how near]
export const MORNING = [['tock', -78.4, 8.02, 35.0, .5, 'e_tock', 4], ['oakley', -87.0, 8.02, 36.2, 1.2, 'e_oakley', 4], ['derek', -73.6, 8.02, 33.0, -.8, 'e_derek', 4.5], ['stowe', -27.2, 3.22, 20.6, .4, 'e_stowe', 4.5], ['dot', -31.0, 3.22, 30.4, 1.9, 'e_dot', 4.5], ['night', -146.0, 30.02, 2.0, 1.2, 'e_night', 9]];
export const PILE = [-80.0, 8.02, 37.0];
const EASY = ['melee', 'throw', 'dodge', 'crouch', 'jump', 'aim', 'fire', 'act', 'blow', 'more'];
export default {
  id: 'end',
  before(G, dt, I) {
    const E = state(G).rise, H = G.hero; if (E) {
      const hold = !!(I.held || I.grip || I.jump || I.fire); for (const k of EASY) I[k] = false; I.held = I.grip = false; I.x = I.z = 0; H.lock = true;
      E.t += dt; E.gap -= dt; E.idle = hold ? 0 : E.idle + dt; if (hold) E.sum += dt; const step = STEPS[E.i], to = step ? step[0] : 1, shut = E.gap > 0 && E.u >= to - 1e-4;
      // whoever has put the phone down for a while goes on by himself, very slowly
      E.v += ((shut ? 0 : hold ? 1 : E.idle > 16 ? .3 : 0) - E.v) * min(1, dt * (hold ? 1.6 : 2.4)); E.u = min(E.gap > 0 ? to : 1, E.u + E.v * dt / LONG);
      if (step && E.u >= to - 1e-4 && E.gap <= 0) { E.i++; E.gap = step[2]; G.emit('said_up', { id: step[1], i: E.i }); } if (!step && E.gap <= 0 && !E.over) { E.over = true; G.emit('ontop', {}); }
      if (!hold && (E.sum < 1.2 || E.idle > HINT) && !E.over && E.i < STEPS.length) G.near = { k: 'part', say: 'Hold to go up', i: 'up' }; return;
    }
    if (!G.done.has('end') || G.fight || H.lock || H.dead) return; const near = ([, x, y, z, , , r]) => hypot(H.pos.x - x, H.pos.z - z) < r && Math.abs(H.pos.y - y) < 3;
    for (const m of MORNING) if (!G.said.has(m[5]) && near(m)) { G.said.add(m[5]); G.emit('say', { id: m[5] }); break; }
    if (!G.done.has('e:things') && foundAll(G) && H.st === 'ground' && hypot(H.pos.x - PILE[0], H.pos.z - PILE[2]) < 4.2 && H.pos.y < 11) { G.done.add('e:things'); G.emit('allfound', {}); }
  },
  after(G, dt) {
    const E = state(G).rise; if (!E) return; const H = G.hero, y0 = H.pos.y, p = way(E.u), b = sm(0, .04, E.u) * .07; H.pos.set(p[0] + sin(E.t * .7) * b * 2, p[1] + sin(E.t * 1.3) * b, p[2] + cos(E.t * .6) * b * 2); H.vel.set(0, dt > 0 ? (H.pos.y - y0) / dt : 0, 0); const up = E.u > .002; H.st = up ? 'air' : 'ground'; H.kind = 'fall'; H.gliding = up; H.tAir = up ? 1 : 0; H.inv = 1; H.safe?.copy?.(H.pos);
  },
  low(G) { return state(G).rise ? -99 : undefined; },
  talk: {
    e_up1: [['dennis', 'Are you frightened, Hob?']], e_up2: [['hob', 'A little. Are you?']], e_up3: [['dennis', 'Not when you\'re here.']], e_6: [['dennis', 'Six.']], e_5: [['dennis', 'Five.']], e_4: [['dennis', 'Four.']], e_3: [['dennis', 'Three.']], e_2: [['dennis', 'Two.']], e_1: [['dennis', 'One.']],
    e_morn: [['dennis', 'It\'s morning, Hob. What do we do now?'], ['hob', 'Whatever we like.']],
    e_stowe: [['stowe', 'I\'m going round to say sorry to everybody. I\'ve done four streets.'], ['hob', 'How many are left?'], ['stowe', 'Thirty-one.']],
    e_tock: [['tock', 'I\'ve listened to your clock, Dennis. It keeps very good time.'], ['dennis', 'I wake people up now, Mrs Tock!']],
    e_derek: [['derek', 'I carry things back now. It\'s much nicer, because people say thank you.']],
    e_dot: [['dot', 'Everybody\'s home! I\'ve counted the front doors twice.']],
    e_oakley: [['oakley', 'My house is back, and somebody has done the washing-up.'], ['hob', 'I think that was Derek.']],
    e_night: [['foreman', 'We\'ve got a new job. We\'re putting all the chimneys back on.'], ['night', 'The right way up, this time.']],
  },
  films,
  make(X) {
    const L = X.finale = new Look(X), S = () => L.S, act = X.act; let hidden = false;
    const stop = () => { const G = X.G; if (G?.dawn) G.dawn.rise = null; X.R.white = max(X.R.white, 0); };
    // the players' part: from the street to high over the bay
    const rise = () => { const G = X.G, H = G.hero; L.clear(); H.put(...FROM, PI / 2); H.lock = true; G.quiet = true; state(G).rise = { u: 0, v: 0, i: 0, gap: 1.5, t: 0, idle: 0, sum: 0 }; L.S.on = L.S.houses = true; L.S.fog = 1; X.hob.hold(null); X.cam.snap(H, PI / 2); X.play_(null); X.hob.clock.time = '0:01'; };
    const morning = () => { const G = X.G, H = G.hero, c = G.checks?.find(c => c.id === 'lane'); if (c) G.check = c; H.put(-81.5, 8.02, 38.5, PI * .75); H.lock = false; G.quiet = false; X.cam.snap(H, H.yaw); };
    const done = G => G?.done.has('end'), pile = () => { const s = S(), [x, y, z] = PILE, t = y + .86; for (const q of [['bench', x, y, z, 0], ['slippers', x - .72, t, z + .16, .4], ['satchel', x - .30, t, z - .16, .3], ['brolly', x + .36, t + .42, z - .30, .3, .8, 1.25], ['toyboat', x + .1, t, z + .1, .5]]) s.things.push(q); };
    return {
      over: {
        ending: rise, ring() { X.play('kettle'); }, kettle() { L.clear(); morning(); X.ending(); X.G.said.delete('e_morn'); },
        things() { L.clear(); L.S.gone = true; morning(); X.hob.clock.set('happy', 2); X.store?.(); },
      },
      on: { said_up({ id }) { X.say(id); X.snd('tick', X.G.hero.pos); }, ontop() { L.S.go = .9; }, allfound() { X.play('things'); } },
      reset() { if (X.folk) L.clear(); hidden = false; document.body.classList.remove('rise'); X.hob.on = true; }, leave() { document.body.classList.remove('rise'); L.dispose(); X.finale = null; },
      tick(dt, G) {
        const s = L.S, E = G.dawn?.rise, H = G.hero, play = X.mode === 'play'; if (X.mode === 'title' && (E || s.on)) { stop(); L.clear(); H.lock = false; }
        if ((!!E && play) !== hidden) { hidden = !hidden; document.body.classList.toggle('rise', hidden); }
        if (E && (play || X.mode === 'pause')) {
          const y = H.pos.y; s.top = y < 30 ? null : 44; s.fog = y < 47 ? .75 + .55 * sm(20, 46, y) : 1.3 - 1.2 * sm(49, 62, y); s.sun = .66 - .50 * sm(24, 60, y); if (play) X.hob.clock.time = '0:01'; const c = X.R.cam.position.y, w = Math.exp(-(((c - 50) / 3.4) ** 2)); s.under = c < 50; if (w > .02 && play) X.R.white = max(X.R.white, w * .96); X.audio.sea?.set(.02 + .05 * sm(8, 60, y), 300 + 260 * sm(8, 80, y));
          if (s.go !== undefined && play) { s.go -= dt; X.R.white = max(X.R.white, 1 - max(0, s.go) / .9); if (s.go <= 0) { X.R.white = 1; stop(); L.clear(); X.play('ring', true); } }
        }
        if (!E && done(G) && X.mode !== 'scene') { const m = s.cast; for (const [n, x, y, z, a] of MORNING) m[n] ??= [x, y, z, a, 0, undefined, undefined, n === 'stowe' ? TIN : undefined]; if (!s.piled && !s.gone) { s.piled = 1; if (G.done.has('e:things')) s.gone = true; else if (foundAll(G)) pile(); } if (play && !G.said.has('e_morn') && G.time > 1 && !H.lock) { G.said.add('e_morn'); X.say('e_morn'); } }
        L.tick(dt, G); if (E) H.st = E.u > .002 ? 'air' : 'ground';
      },
      go: { rise, pile },
    };
  },
};
