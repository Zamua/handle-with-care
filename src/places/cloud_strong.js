// The strongman at the fair of Fairweather. He walks up and presses "Play": the wrench goes up over his head, and light runs up and down the post. One press brings the wrench down on the red block, and the puck flies as high as the light stood just then. Right at the top it rings the bell.
// Free, as often as he likes; pushing the stick takes him away again. The rules (strong) run without a page, make(X) draws the lamps and holds the camera
import * as THREE from 'three'; import { mat } from '../gfx/render.js'; import { COMMON } from '../gfx/shaders.js';
const V3 = THREE.Vector3, { sin, cos, PI, hypot, min, max, abs, sqrt, atan2 } = Math, sm = x => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); }, wrap = a => atan2(sin(a), cos(a));
export const TOWER = [55.4, 22, 45], STAND = [57, 45], TOP = 5.9, GOLD = .88;
const GRAV = 12, NEAR = 2.6, FACE = -PI / 2, SEC = [1.6, 1.4, 1.2, 1.05], RAISED = [.052, .112], HIT = .17;
// how high the light stands, 0 to 1. It lingers at both ends, like a swing
export const power = (t, n) => .5 - .5 * cos(t * 2 * PI / SEC[min(n, SEC.length - 1)]);
const state = G => G.strong ??= { on: false, st: 'off', t: 0, w: 0, p: 0, puck: 0, v: 0, row: 0, tries: 0, rang: 0 };
const fly = (S, h) => { S.v = sqrt(2 * GRAV * max(.25, h)); };
export const strong = {
  state,
  // a plain blow with the wrench on the block, without the game: a third of the way up
  tap(G) { const S = state(G), p = G.hero.pos; if (S.on || S.puck > 0 || S.v || hypot(p.x - TOWER[0], p.z - TOWER[2]) > 2.4 || abs(p.y - TOWER[1]) > 1.5) return; fly(S, TOP * .33); G.emit('strongup', { k: .33 }); },
  leave(G, free = true) { const S = state(G), H = G.hero; if (!S.on) return; S.on = false; S.st = 'off'; S.row = 0; if (free) H.lock = false; if (H.m?.fair) H.m = null; G.near = null; },
  step(G, dt, I) {
    const S = state(G), H = G.hero, p = H.pos;
    if (S.v || S.puck > 0) { S.puck += S.v * dt; S.v -= GRAV * dt; if (S.puck >= TOP && S.v > 0) { S.puck = TOP; S.v = -.4; S.rang++; S.row++; G.emit('strongbell', { first: this.prize(G) }); } if (S.puck <= 0) { S.puck = S.v = 0; G.emit('strongdown', {}); } }
    if (!S.on) {
      if (G.near || G.fight || H.dead || H.lock || H.st !== 'ground' || H.thrown || H.m || H.dodge || S.puck > 0 || S.v || abs(p.y - TOWER[1]) > .6 || hypot(p.x - STAND[0], p.z - STAND[1]) > NEAR || G.hunted()) return;
      G.near = { k: 'part', say: 'Play', i: 'bell', p: (S.at ??= new V3(TOWER[0], TOWER[1] + .5, TOWER[2])), h: 1.5 }; if (!I.act) return;
      I.act = I.melee = I.jump = I.fire = false; S.on = true; S.st = 'walk'; S.t = 0; S.row = S.tries = 0; S.from = [p.x, p.z, H.yaw]; S.stick = true; S.fire = true; H.lock = true; H.vel.set(0, 0, 0); G.near = null; G.emit('strongin', {}); return;
    }
    // something else has taken him, or somebody is after him: the game is over at once
    if (H.dead || !H.lock || H.st !== 'ground' || abs(p.y - TOWER[1]) > 1 || hypot(p.x - STAND[0], p.z - STAND[1]) > NEAR + 1) return this.leave(G, !H.dead && H.lock); if (G.fight || G.hunted()) return this.leave(G);
    const press = I.act || I.melee || I.blow || I.jump || I.fire && !S.fire, push = hypot(I.x || 0, I.z || 0) > .5; S.fire = !!I.fire; if (!push) S.stick = false; const go = push && !S.stick || I.dodge;
    I.act = I.melee = I.blow = I.jump = I.fire = I.aim = I.throw = I.dodge = I.crouch = false; S.t += dt; H.vel.set(0, 0, 0);
    // the wrench stays up over his head and goes a little higher and lower with the light
    const hold = (t, tail = -1) => { if (!H.m?.fair) H.m = { n: 2, k: 0, fair: true, q: { k: 'slam', t: .62, hit: HIT, tail, dmg: 0, r: .01, at: 1.1, step: 0, next: 9, push: 0 } }; H.m.t = t; H.m.q.tail = tail; };
    if (S.st === 'walk') { const k = sm(S.t / .3); p.x = S.from[0] + (STAND[0] - S.from[0]) * k; p.z = S.from[1] + (STAND[1] - S.from[1]) * k; H.yaw = S.from[2] + wrap(FACE - S.from[2]) * k; if (k >= 1) { S.st = 'aim'; S.t = S.w = 0; } }
    if (S.st === 'aim') {
      if (go) return this.leave(G); S.w += dt; S.p = power(S.w, S.row); hold(RAISED[0] + (RAISED[1] - RAISED[0]) * S.p); H.yaw = FACE;
      G.near = { k: 'part', say: S.p >= GOLD && !G.done.has('k_bellrung') ? 'Hit' : '', i: 'wrench', p: (S.by ??= new V3(TOWER[0], TOWER[1] + 4.2, TOWER[2] - 1.7)), h: 0 };
      if (press && S.w > .12) { S.st = 'blow'; S.t = 0; S.tries++; hold(max(.09, H.m.t), .1); S.h = S.p >= GOLD ? TOP + .5 : S.p * TOP; G.near = null; G.emit('whoosh', { n: 2 }); }
    } else if (S.st === 'blow') { if (!H.m || H.m.t >= HIT) { S.st = 'fly'; S.t = 0; fly(S, S.h); G.emit('strongup', { k: S.p, good: S.p >= GOLD }); } }
    else if (S.st === 'fly') { if (go && S.t > .35) return this.leave(G); if (S.puck <= 0 && !S.v && S.t > .3) { if (S.p < GOLD) S.row = 0; S.st = 'aim'; S.t = S.w = 0; } }
  },
  prize(G) { if (G.done.has('k_bellrung')) return false; G.done.add('k_bellrung'); const at = new V3(56.6, 23.4, 46); G.pay(at, 200, 'nut'); G.drop(at, 'solder'); return true; },
};
// ---------------------------------------------------------------- the picture
const ROWS = 12, X0 = 54.735, Y0 = 23.02, R = .15, OUT = .41, EYE = new V3(62.6, 24.5, 49.5), LOOK = new V3(55.2, 25.6, 45), FOV = 57, LEFT = .16; // LEFT: how far beside the middle of the picture the post stands (1 = the edge), because the pause button is up in the middle
export const make = X => {
  // a dark board over the pale post, two rows of large lamps on it beside the puck's strip. k: how far up a lamp sits, below 0: the board, its rim, the golden field at the top
  const P = [], N = [], K = [], I = [], put = (g, k, x = 0, y = 0, z = 0) => { const b = P.length / 3, a = g.attributes, L = g.index.array; for (let i = 0; i < a.position.count; i++) { P.push(a.position.getX(i) + x, a.position.getY(i) + y, a.position.getZ(i) + z); N.push(a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)); K.push(k); } for (const i of L) I.push(b + i); g.dispose(); }, box = (k, w, h, d, x, y, z = TOWER[2]) => put(new THREE.BoxGeometry(w, h, d), k, x, y, z);
  const span = TOP - .42, zone = Y0 + GOLD * span - .24, low = Y0 - .28, high = Y0 + span + .20; box(-1, .03, high - low, 1.24, 54.712, (low + high) / 2); for (const e of [-1, 1]) { box(-2, .10, high - low + .16, .08, 54.72, (low + high) / 2, TOWER[2] + e * .65); box(-2, .10, .08, 1.38, 54.72, e < 0 ? low - .04 : high + .03); box(-3, .02, high - zone, .40, 54.722, (zone + high) / 2, TOWER[2] + e * .41); }
  for (let r = 0; r < ROWS; r++) for (const e of [-1, 1]) put(new THREE.SphereGeometry(R, 16, 6, 0, PI * 2, 0, PI / 2).rotateZ(-PI / 2).scale(.7, 1, 1), r / (ROWS - 1), X0, Y0 + r / (ROWS - 1) * span, TOWER[2] + e * OUT);
  put(new THREE.SphereGeometry(.53, 20, 8, 0, PI * 2, 0, PI / 2).rotateZ(-PI / 2), -3, 54.7, 29.3, TOWER[2]);      // the bell in bright brass: the baked one is lost before the balloons
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I);
  // blue lamps, golden ones at the top. While the light is up in the golden field all of them are golden: now! (names of its own: COMMON has a uWave already)
  const m = new THREE.Mesh(g, mat('in float k; out float vK; out vec3 vN; void main(){vK=k;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', COMMON + `uniform float uPow,uOn,uFlash; in float vK; in vec3 vN; out vec4 o;
void main(){vec3 n=normalize(vN);float now=uOn*step(${GOLD.toFixed(3)},uPow),sh=.55+.45*max(0.,n.x*.6+n.y*.6);const vec3 AU=vec3(1.,.46,.02);
if(vK<-.5){vec3 b=vK<-2.5?mix(vec3(.30,.13,.01),AU*1.5,max(now,uFlash)):vK<-1.5?vec3(.42,.035,.02):vec3(.006,.012,.035);o=vec4(b*sh,0.);return;}
bool top=vK>${(GOLD - .02).toFixed(3)};vec3 c=top?AU:mix(vec3(.02,.42,1.),AU,max(now,uFlash));float run=smoothstep(.14,.0,abs(fract(uTime*.35)*1.3-.15-vK)),on=max(uOn*smoothstep(-.01,.03,uPow-vK+.02),max(uFlash,(1.-uOn)*run));
o=vec4(mix(c*(top?.16:.05)*sh,c*1.9*(.8+.2*n.x),clamp(on,0.,1.)),0.);}`, { uniforms: { uPow: { value: 0 }, uOn: { value: 0 }, uFlash: { value: 0 } } })); m.name = 'strongman'; m.matrixAutoUpdate = false; m.frustumCulled = false; X.R.scene.add(m);
  const u = m.material.uniforms, a = new V3(), q = new THREE.Quaternion(), by = new THREE.Quaternion(), M = new THREE.Matrix4(), UP = new V3(0, 1, 0), at = new V3(55, 22.6, 45), bell = new V3(55, 29.4, 45), D = { k: 0, flash: 0, on: 0, tick: 0 } /* k: how much of the camera is the game's */;
  return {
    D, puck: () => X.G?.strong?.puck || 0,
    on: {
      strongin() { X.snd('tick', at); },
      strongup({ k, good }) { X.snd('slam', at, .5 + .4 * k); X.snd('clonk', at, .5); X.fx.ringUp(a.set(56.0, 22.6, 45).clone(), 1.1, '#fff0d0', .16); X.fx.sparks(a, 8 + 14 * k | 0, '#ffe39a', 5); X.cam.hit(.12 + .22 * k); if (good) X.snd('whoosh', at); },
      strongbell({ first }) { X.snd('ding', bell); X.snd('bell', bell); D.flash = 1.5; X.fx.sparks(bell, 34, '#ffe0a0', 7); X.fx.star(bell, 1.6, '#fff2c8', .35); X.fx.ringUp(bell, 3.2, '#ffe6a8', .35); X.fx.lamp(bell, '#ffd27a', 12, 2.2, .5); X.cam.hit(.22); if (first) { X.fx.scrap(bell, 40, ['#e8584a', '#f6e3bd', '#3f93a0', '#f2b03c'], false, 7); }  X.hob?.play?.('cheer', 1.3); const c = X.town?.crowd; if (c) c.joy = max(c.joy, first ? 4 : 2); },
      strongdown() { X.snd('tink', at); },
    },
    tick(dt, G, T, far) {
      const S = strong.state(G); m.visible = !far && a.set(...TOWER).distanceTo(X.R.cam.position) < 130; D.flash = max(0, D.flash - dt); D.on += ((S.on ? 1 : 0) - D.on) * min(1, dt * 8);
      u.uPow.value = S.st === 'aim' ? S.p : S.st === 'blow' || S.st === 'fly' ? S.p : 0; u.uOn.value = D.on; u.uFlash.value = D.flash > 0 ? .5 + .5 * sin(D.flash * 34) : 0; if (T) m.matrix.copy(T); else m.matrix.identity(); m.matrixWorld.copy(m.matrix);
      const folk = X.town?.crowd; if (S.on && folk) { folk.quit(3); folk.hush = max(folk.hush, 2); }      // nobody's words before the lamps
      if (S.st === 'aim') { const r = S.p * 6 | 0; if (r !== D.tick) { D.tick = r; X.snd('tick', at, .25 + .5 * S.p); }
      }
    },
    // the camera goes round to where the whole post, the bell and he are in the picture, and afterwards back behind him
    view(dt, C) {
      const S = X.G.strong; D.k += ((S?.on ? 1 : 0) - D.k) * (1 - Math.exp(-dt * (S?.on ? 4.5 : 6))); if (D.k < .003) { D.k = 0; return; }
      const k = D.k, tall = max(0, 1.2 - C.aspect); a.copy(EYE); a.x += tall * 5; C.position.lerp(a, k); C.updateMatrix(); q.setFromRotationMatrix(M.lookAt(C.position, LOOK, UP)).premultiply(by.setFromAxisAngle(UP, -Math.atan(LEFT * Math.tan(FOV * PI / 360) * C.aspect))); C.quaternion.slerp(q, k); C.fov += (FOV - C.fov) * k; C.updateProjectionMatrix(); C.updateMatrixWorld(); C.matrixWorldInverse.copy(C.matrixWorld).invert();
    },
    dispose() { X.R.scene.remove(m); g.dispose(); m.material.dispose(); },
  };
};
