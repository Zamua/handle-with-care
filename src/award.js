// He gets a weapon, or a piece of his suit, which flies onto him instead of into his hand: it comes flying, he jumps, catches it, time nearly stands still and its name goes across the picture behind him (gfx/banner.js). A film like any other (film.js), made for wherever he stands.
import * as THREE from 'three'; import { angle } from './film.js'; import { ARMS } from './sim/arms.js'; import { PIECE, SUIT, put as put_ } from './sim/kit.js'; import { Loose } from './gfx/suit.js'; import { arrive } from './gfx/grip.js';
const { sin, cos, min, max, PI, tan, abs, hypot } = Math, UP = new THREE.Vector3(0, 1, 0);
// he stands to the side of the name, so the camera looks past him. off: how much of that, mm: the lens
export const past = (K, y, off = 1, mm = 26) => () => { const C = K.R.cam, e = C.position, p = K.G.hero.pos, d = max(.1, hypot(e.x - p.x, e.z - p.z)), k = -K.banner.side * off * tan(angle(mm, C.aspect) * PI / 360) * C.aspect * d; return [p.x - (p.z - e.z) / d * k, p.y + y, p.z + (p.x - e.x) / d * k]; };
// from: where the weapon comes from, or nothing: out of the sky
// arm: a weapon, or suit: a list of pieces; p: where it comes from
export function award(K, { arm, suit, p: from }) {
  const { v, sm, rnd, wrap, fx, snd } = K, G = K.G, H = G.hero, hob = K.hob, A = suit ? { name: suit.length > 1 ? suit.length === SUIT.length ? 'Full Armor' : 'Armor' : PIECE[suit[0]].name, band: '#3fb4ff' } : ARMS[arm], P = H.pos.clone(), eye = P.clone().setY(P.y + 1.3), room = G.ph.ray(eye, UP, 6)?.d ?? 6, J = min(1.45, max(0, room - 1.5)), yaw0 = H.yaw, side = K.banner.side;
  // from where the camera sees him best: nothing in between, no robot in the way, and rather the side he looks to
  let dir = yaw0, top = -1e9; for (let i = 0; i < 24; i++) {
    const a = yaw0 + (i + 1 >> 1) * (i % 2 ? 1 : -1) * PI / 12, d = v(sin(a), 0, cos(a)); let q = 9; for (const [o, h] of [[0, .15], [0, -.75], [.5, .1], [-.5, .1]]) { const e = d.clone().multiplyScalar(4.6).add(v(cos(a) * o, h, -sin(a) * o)), l = e.length(); q = min(q, G.ph.ray(eye, e.divideScalar(l), 5)?.d ?? 5); }
    for (const f of G.foes) if (!f.dead) { const x = f.pos.x - P.x, z = f.pos.z - P.z, l = x * d.x + z * d.z; if (l > .3 && l < 5 && abs(x * d.z - z * d.x) < 1.3) q -= 1.2; } if (q - abs(wrap(a - yaw0)) * .22 > top) { top = q - abs(wrap(a - yaw0)) * .22; dir = a; K.act.reach = q; }
  }
  const D = min(1, max(.42, (K.act.reach - .35) / 4.6)), F = v(sin(dir), 0, cos(dir)), S = v(cos(dir), 0, -sin(dir)), at = (f, s, y) => P.clone().addScaledVector(F, f).addScaledVector(S, s).setY(P.y + y), prop = suit ? new Loose(K.R, hob.B, suit) : new K.Prop(K.R, A.model), face = dir + .30; prop.on = false;
  const src = from ? from.clone() : at(2.4, 1.6, 6), high = at(.5, suit ? .3 : -.45, min(suit ? 3.1 : 3.9, room + 1)), gun = src.clone(); let got = 0, spin = 0, fit = 0; K.banner.ready(A.name);
  const put = (y, vy, st) => { H.pos.set(P.x, P.y + y, P.z); H.vel.set(0, vy, 0); H.st = st; };
  const fly = (p, dt, s, home = 0) => { prop.on = !got; if (got) return; spin += dt * (suit ? 9 : 13); const E = new THREE.Euler(spin * .6, spin, spin * .35); if (suit) prop.at(p, new THREE.Quaternion().setFromEuler(suit.length > 1 ? E.set(.2, spin, 0) : E), min(s * .62, .62 / prop.r) * (suit.length > 1 ? 1.2 : 1), fit); else { prop.mesh.position.copy(p); prop.mesh.scale.setScalar(s); arrive(prop.mesh.quaternion.setFromEuler(E), H.yaw, home); } for (let i = 0; i < 2; i++) fx.p({ x: p.x + rnd(-.12, .12), y: p.y + rnd(-.12, .12), z: p.z + rnd(-.12, .12), vx: rnd(-.4, .4), vy: rnd(-.6, .2), vz: rnd(-.4, .4), g: 3, life: rnd(.4, .9), s0: rnd(.04, .11), s1: 0, c: K.rgb(A.band), k: 3, kind: 3 }); };
  // where he stretches his right hand to: out to his own right, so that neither the arm nor the weapon passes in front of his face
  const hand = () => v(-cos(H.yaw) * .40 + sin(H.yaw) * .12, 1.24, sin(H.yaw) * .40 + cos(H.yaw) * .12).add(H.pos);
  const ON = { boots: ['footL', 'footR'], gloves: ['handL', 'handR'], vest: ['chest'], pads: ['armL', 'armR'], helmet: ['head'] }, spots = () => suit.flatMap(k => ON[k]).map(n => hob.B.at(n));
  const take = () => { if (got) return; got = 1; prop.on = false; if (suit) { suit.forEach(k => put_(G, k)); hob.wear(G.suit); prop.S.mesh.visible = false; } else { G.give(arm); hob.hold(A.model); hob.use('gun'); } hob.reach(null, null, null, true); hob.watch(null); if (J) hob.play('prize', 1.4); else hob.play('hero', 1.2); if (!suit) hob.jump = .004; hob.look1('glee', 1); snd(suit ? 'fit' : 'caught', H.pos); snd('reveal'); K.audio.sting('found'); for (const q of suit ? spots() : [hand()]) { fx.star(q, suit ? 1 / suit.length ** .8 * .9 : 1.1, '#ffffff', .12); fx.sparks(q, suit ? 12 / suit.length + 3 : 16, A.band, 5); } K.shake(.25); K.banner.show(A.name, A.band, hob, side); };
  const light = [{ at: () => [P.x + F.x * 1.7 + S.x * 1.3, H.pos.y + 1.9, P.z + F.z * 1.7 + S.z * 1.3], col: '#fff2dc', r: 5, k: 1.25 }, { at: () => [P.x - F.x * 1.2 - S.x * 1.1, H.pos.y + 1.7, P.z - F.z * 1.2 - S.z * 1.1], col: A.band, r: 3.5, k: () => got ? 1.8 : .4 }];
  return {
    lines: [], light,
    start() { put(0, 0, 'ground'); hob.mood = 'ok'; K.act.turn = { from: yaw0, to: yaw0 + wrap(face - yaw0), t: 0, d: .4 }; snd('whoosh'); if (from) { fx.star(src, .9, '#fff2c8', .3); fx.lamp(src.clone(), A.band, 7, 1.4, .4); } },
    shots: [
      // up it goes, and he after it
      { t: .74, go() { hob.gesture('startle'); }, each(t, dt) { const k = min(1, t / .74), e = 1 - (1 - k) ** 2; gun.lerpVectors(src, high, e); gun.y += sin(k * PI) * (from ? .8 : 0); fly(gun, dt, 1.6 + .4 * k); hob.watch(gun); H.crouch = t > .54; },
        cam: { at: at(4.4 * D, -1.5 * D, .75), look: () => [P.x + (gun.x - P.x) * .3, P.y + 1.0 + max(0, gun.y - P.y - 1) * .42, P.z + (gun.z - P.z) * .3], to: { at: at(4.0 * D, -1.2 * D, .5) }, ease: 'lin', mm: 23, hand: .4, f: 8, focus: 'hob', lag: 14 } },
      // the leap. Where he has it in his hand time goes at a sixth
      { t: 1.02, go() { H.crouch = false; H.yaw = face; H.jumps = 1; K.act.turn = null; snd('jump', P); fx.puff(P, 5, '#cfc4b0', .3, 1.6, .5); gun.copy(high); }, each(t, dt) {
        const C = .34, Z = .80, E = 1.02; if (t < C) { const q = 1 - (1 - t / C) ** 2; put(J * q, 6.5 * (1 - t / C), J ? 'air' : 'ground'); const h = suit ? H.pos.clone().setY(H.pos.y + .75) : hob.B.at('handR').lerp(hand(), 1 - t / C); fit = sm(C - .13, C, t); gun.lerpVectors(high, h, sm(0, C, t)); fly(gun, dt, 1.7, sm(.02, C - .14, t)); hob.watch(gun); if (!suit) hob.reach(gun, 'R'); }
        else if (t < Z) { take(); K.slow = .165; const k = (t - C) / (Z - C); put(J - J * .10 * k * k, J ? .4 - 1.2 * k : 0, J ? 'air' : 'ground'); H.yaw = face - .22 * k; }
        else { K.slow = 1; K.banner.hide(); const k = min(1, (t - Z) / (E - Z - .02)); put(J * .90 * (1 - k * k), -6 * k, J ? 'air' : 'ground'); } },
        cam: { at: at(2.75 * D, -.62 * D, .46), look: past(K, arm === 'horn' ? 1.04 : .90, 1.13), to: { at: at(2.55 * D, .10 * D, .42) }, ease: 'lin', mm: 26, hand: .25, f: 4, focus: 'hob' } },
      { t: 1.25, light: [light[0]], go() { K.slow = 1; put(0, 0, 'ground'); hob.reach(null); H.landT = 0; snd('land', P, .8); fx.puff(P, 6, '#cfc4b0', .3, 2, .5); K.shake(.25); hob.sq.kick(-3); hob.play('hero', 1.5); hob.look1('smug', 1.2); hob.clock.set('happy', 3); }, cam: { at: at(2.9 * D, .10 * D, .50), look: past(K, .95, .5), wait: .45, to: {}, mm: 26, hand: .25, f: 5, focus: 'hob', play: 1 } },
    ],
    end() { K.slow = 1; K.banner.end(); prop.dispose(); hob.reach(null); hob.watch(null); H.crouch = false; put(0, 0, 'ground'); H.inv = max(H.inv, 1.2); if (!got) if (suit) suit.forEach(k => put_(G, k)); else G.give(arm); },
  };
}
