// The people of a big town: hundreds who walk its streets, stand in twos and threes, sell, carry, fish and look up at the ship. crowd.js draws them; here is who they are and what they do.
// The few who are closest to Hob get a whole body of their own (hobgfx.js), so that they can look at him, wave and move their lips. What they say to each other and to him is heard here too.
import { dodge, nobody } from '../sim/dodge.js';
import * as THREE from 'three'; import { Crowd } from './crowd_town.js'; import { HobGfx } from './hobgfx.js'; import { Many, models } from './model.js'; import { mat, MIX } from './render.js'; import { COMMON } from './shaders.js'; import { C, P, put } from './moves.js'; import { damp, clamp, sm, wrap } from './pose.js'; import { nameOf, loudAt } from '../speech.js'; import { LEAN, CARRY, FISH, sweep } from './folk.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, { sin, cos, abs, min, max, hypot, atan2, floor, PI } = Math, TAU = PI * 2, DOWN = new V3(0, -1, 0), T = new V3(), B0 = new V3(), M = new M4(), N = new M4(), UP = new V3(0, 1, 0), ONE = new V3(1, 1, 1), Q0 = new THREE.Quaternion(), WHITE = [1, 1, 1];
// the same numbers every time, so the town is the same town tomorrow
const dice = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const KINDS = ['keeper', 'baker', 'fisher', 'elder', 'local', 'child', 'sailor', 'singer', 'clerk'];

// ---------------------------------------------------------------- what they do besides walking, standing, talking and sitting
// p: seconds into it. Whatever goes round and round ends where it began (round)
const palm = (g, s) => g.H[s].palm.clone().applyMatrix4(g.b['hand' + s].w), facing = new M4();
const between = g => M.makeTranslation(palm(g, 'R').lerp(palm(g, 'L'), .5)), R_ = (o, A) => put(A, P({ R: o })), B_ = (o, A) => put(A, P({ B: o }));
const rodAt = g => { const u = .50, d = new V3(0, sin(u), cos(u)); return M.makeBasis(new V3(1, 0, 0), d, new V3(0, -cos(u), sin(u))).setPosition(palm(g, 'R')); };
const broomAt = g => { const a = palm(g, 'R'), k = clamp(max(.3, a.y) / .93, .45, .94), y = sin(g.sw_ || 0) * .75 - .1, q = Math.sqrt(1 - k * k), d = B0.set(sin(y) * q, -k, cos(y) * q); a.addScaledVector(d, min(.27, max(0, a.y - .93 * .94))); return M.compose(a, Q0.setFromUnitVectors(DOWN, d), ONE); };
export const MORE = {
  run: { len: .7, v: 3.3, who: ['child'], mood: 'happy' },
  flee: { len: .6, v: 4.6, mood: 'wide', pose(A) { A[C.cx] += .18; A[C.nx] -= .1; B_({ ay: .62, ax: .42, az: .34, ex: 1, ey: -.2, ez: -.1, cu: .1, sp: 1, ab: 0 }, A); } },
  carry: { len: 1, v: 1.15, who: ['sailor', 'fisher', 'local', 'keeper'], prop: { box_carried: between }, pose(A) { put(A, CARRY); } },
  // one long push after the other, hands behind the back
  skate: { len: 1.9, round: 1, mood: 'happy', pose(A, p) { const q = p / 1.9 * TAU, k = sin(q); A[C.hy] -= .05; A[C.hx] += k * .05; A[C.cx] += .24; A[C.nx] -= .20; A[C.sz] += k * .07; for (const [s, i] of [['L', 1], ['R', -1]]) { const w = max(0, -k * i); A[C[s].fx] += w * .16; A[C[s].fz] += .04 - w * .26; A[C[s].fy] += w * .06; A[C[s].fp] += w * .5; } B_({ ax: .16, ay: -.52, az: -.34, ex: .7, ey: .1, ez: -.7, cu: .5, ab: .1 }, A); } },
  sweep: { len: TAU / 2.6, round: 1, who: ['baker', 'keeper'], prop: { broom: broomAt }, pose(A, p, g) { g.sw_ = p * 2.6; sweep(A, g.sw_); } },
  fish: { len: 5, who: ['fisher', 'sailor', 'elder'], prop: { rod: rodAt }, pose(A) { put(A, FISH); } },
  // elbows on a wall, looking out over the roofs
  lookout: { len: 6, who: ['elder', 'local', 'singer', 'clerk', 'sailor'], pose(A, p) { A[C.hz] -= .10; A[C.rx] += .30; A[C.sx] += .06; A[C.nx] -= .30; A[C.ny] = sin(p / 6 * TAU) * .38; B_({ ax: .10, ay: -.18, az: .66, ex: .95, ey: -.35, ez: -.1, cu: .4, wf: .4, ab: .3 }, A); } },
  lean: { len: 5, who: ['keeper', 'sailor', 'fisher', 'local'], pose(A, p) { put(A, LEAN); A[C.ny] += sin(p / 5 * TAU) * .3; } },
  // up there, look!
  point: { len: 3.6, who: ['child', 'clerk', 'local', 'elder', 'baker'], mood: 'wide', pose(A, p) { const k = sm(.1, .6, p) * sm(3.4, 2.8, p); A[C.nx] = -.42; A[C.cx] -= .10; A[C.sx] -= .05; put(A, P({ R: { ax: .16, ay: .62 + sin(p * 9) * .03, az: .74, ex: .6, ey: -.6, ez: 0, cu: .95, ci: -1, wf: .3, ab: 0 } }), k); } },
  gaze: { len: 5, mood: 'wide', pose(A, p) { A[C.nx] = -.44 + sin(p / 5 * TAU) * .04; A[C.ny] = sin(p / 5 * TAU + 1) * .12; A[C.cx] -= .12; A[C.sx] -= .06; } },
  clap: { len: 2.4, round: 1, mood: 'happy', pose(A, p) { const k = abs(sin(p / 2.4 * TAU * 2)); A[C.hx] += sin(p / 2.4 * TAU) * .02; A[C.nz] += sin(p / 2.4 * TAU) * .08; B_({ ax: -.05 + k * .22, ay: -.05, az: .52, ex: .9, ey: -.5, ez: 0, cu: .05, wf: .3, ab: .1 }, A); } },
  cheer: { len: 1.2, round: 1, mood: 'happy', pose(A, p) { const q = p / 1.2 * TAU, j = max(0, sin(q)); A[C.hy] += j * .05 - .02; A[C.nx] -= .15; A[C.cx] -= .08; B_({ ax: .32, ay: .78 + j * .2, az: .16, ex: .8, ey: .1, ez: .2, cu: .9, ab: 0, wf: .3 }, A); for (const s of ['L', 'R']) A[C[s].fp] += j * .5; } },
  wave: { len: 1.4, round: 1, mood: 'happy', pose(A, p) { const q = p / 1.4 * TAU * 2; R_({ ax: .42 + sin(q) * .14, ay: .82, az: .20, ex: .9, ey: .1, ez: .1, cu: .05, sp: .5, wf: .3, ab: 0 }, A); A[C.nz] += .06; } },
  sing: { len: 4.8, who: ['singer'], mood: 'happy', say: 'la la laa. laa la la laa, la la laaa. laaa.', pose(A, p) { const q = p / 4.8 * TAU; A[C.hx] += sin(q) * .03; A[C.sz] += sin(q) * .08; A[C.cx] -= .10; A[C.nx] = -.16; R_({ ax: .70, ay: .05 + sin(q) * .28, az: .50, ex: .8, ey: -.4, ez: 0, cu: .1, sp: .5, wf: .5, ab: 0 }, A); put(A, P({ L: { ax: .10, ay: -.25, az: .38, ex: 1, ey: -.4, ez: 0, cu: .2, wf: .4 } })); } },
  // at a bench with a hammer, three blows and a look at it
  hammer: { len: 3.2, round: 1, who: ['keeper', 'fisher', 'sailor'], pose(A, p) { const k = p < 2.1 ? max(0, cos(p / .7 * TAU)) : 0; A[C.rx] += .10; A[C.sx] += .08; A[C.nx] += .22; A[C.cy] += k * .12; R_({ ax: .18, ay: -.34 + k * .62, az: .52 - k * .12, ex: .8, ey: -.6, ez: -.3, cu: 1, wf: .5, ab: .1 }, A); put(A, P({ L: { ax: .04, ay: -.36, az: .56, ex: .8, ey: -.6, ez: -.2, cu: .7, wf: .4 } })); } },
  hop: { len: .8, round: 1, who: ['child'], mood: 'happy', pose(A, p) { const j = max(0, sin(p / .8 * TAU)); A[C.hy] += j * .10 - .02; for (const s of ['L', 'R']) { A[C[s].fy] += j * .10; A[C[s].fp] += j * .5; } B_({ ax: .5, ay: .1 + j * .3, az: .2, cu: .3, ab: 0 }, A); } },
};
const PROPS = { box_carried: 26, broom: 6, rod: 8, bobber: 8, fishline: 8, bucket: 8 }, MOVES = { walk: 1.35, run: 3.3, carry: 1.15, flee: 4.6, skate: 3 }, CALM = new Set(['walk', 'stand', 'talk', 'sit', 'gaze', 'lean', 'lookout', 'point', 'clap']);
const cache = new WeakMap();        // what the crowd has learnt stays when a game is begun again

// a place that must stay free, { x, y, z, r }: who would walk through it goes around, in a bow that begins well before it
const off = (p, o) => abs(p[1] - o.y) < 3 ? hypot(p[0] - o.x, p[2] - o.z) : 1e9;
function aside(p, o) { const d = off(p, o); if (d < o.r * 2 && d > .01) { const k = (o.r + d / 2) / d; p[0] = o.x + (p[0] - o.x) * k; p[2] = o.z + (p[2] - o.z) * k; } }

// ---------------------------------------------------------------- a way through town: up one side and back on the other, on the ground as it really is
class Loop {
  constructor(w, out, round = [], past) {
    this.w = w; const P0 = w.P.map(p => new V3(...p)), A = []; let L = P0; for (let k = 0; k < 2 && !w.sharp; k++) { const q = [L[0]]; for (let i = 0; i + 1 < L.length; i++) { q.push(L[i].clone().lerp(L[i + 1], .25), L[i].clone().lerp(L[i + 1], .75)); } q.push(L.at(-1)); L = q; }
    for (let i = 0; i + 1 < L.length; i++) { const n = max(1, Math.round(hypot(L[i + 1].x - L[i].x, L[i + 1].z - L[i].z))); for (let j = 0; j < n; j++) A.push(L[i].clone().lerp(L[i + 1], j / n)); } A.push(L.at(-1).clone());
    const at = (i, o) => { const a = A[max(0, i - 1)], b = A[min(A.length - 1, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz) || 1; return [A[i].x - dz / l * o, A[i].y, A[i].z + dx / l * o]; }, S = [];
    for (let i = 0; i < A.length; i++) S.push(at(i, out)); const turn = (i, s) => { const c = A[i], a = at(i, out * s), dx = a[0] - c.x, dz = a[2] - c.z, n = max(2, Math.round(out * PI)); for (let j = 1; j < n; j++) { const t = j / n * PI; S.push([c.x + dx * cos(t) + dz * sin(t), c.y, c.z + dz * cos(t) - dx * sin(t)]); } };   // round the end, back on the other side
    turn(A.length - 1, 1); for (let i = A.length - 1; i >= 0; i--) S.push(at(i, -out)); turn(0, -1);
    for (const p of S) { for (const o of round) aside(p, o); dodge(past, p); } this.past = past;
    this.S = S; this.n = S.length; this.i = 0; this.x = new Float32Array(this.n); this.y = new Float32Array(this.n); this.z = new Float32Array(this.n); this.ok = new Float32Array(this.n); this.s = new Float32Array(this.n + 1); this.h = new Float32Array(this.n * 4); this.gap = new Uint8Array(this.n); let x = 0, z = 0; for (const p of S) { x += p[0]; z += p[2]; } this.cx = x / this.n; this.cz = z / this.n; this.r = max(...S.map(p => hypot(p[0] - this.cx, p[2] - this.cz)));
  }
  // looks at the ground under so many steps of it. True when all is known
  learn(ph, k) {
    for (; k > 0 && this.i < this.n; k--, this.i++) { const i = this.i, p = ground(ph, ...this.S[i], 1.4); this.ok[i] = p && !nobody(this.past, p) ? 1 : 0; [this.x[i], this.y[i], this.z[i]] = p || this.S[i]; } if (this.i < this.n) return false; if (this.done) return true;
    // and between two steps, four times: a root is narrower than a step. Too steep to walk over counts as a hole
    const { n, x, y, z, ok, h } = this; for (; k > 0 && this.i < n * 2; k--, this.i++) { const i = this.i - n, j = (i + 1) % n; let was = h[i * 4] = y[i], bad = 0; for (let q = 1; q < 4; q++) { const t = q / 4, Y = y[i] + (y[j] - y[i]) * t, f = ok[i] && ok[j] ? under(ph, x[i] + (x[j] - x[i]) * t, Y + 1.3, z[i] + (z[j] - z[i]) * t, 2.4) : null, v = f ? f.p.y : Y; if (ok[i] && ok[j] && !f || abs(v - was) > .42) bad = 1; h[i * 4 + q] = was = v; } if (ok[i] && ok[j] && (bad || abs(y[j] - was) > .42)) this.gap[i] = 1; } if (this.i < n * 2) return false; this.done = true; for (let i = 0; i < n; i++) if (this.gap[i]) ok[i] = ok[(i + 1) % n] = 0;
    // who comes to a hole in the way goes in at a door, so to speak, and somebody comes out on the other side
    const D = Float32Array.from(ok, v => v ? 9 : 0); for (let k = 0; k < 2; k++) { for (let i = 0; i < n * 2; i++) D[i % n] = min(D[i % n], D[(i + n - 1) % n] + 1); for (let i = n * 2; i > 0; i--) D[i % n] = min(D[i % n], D[(i + 1) % n] + 1); } for (let i = 0; i < n; i++) ok[i] = clamp((D[i] - .6) / 1.4);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.s[i + 1] = this.s[i] + max(.05, hypot(x[j] - x[i], z[j] - z[i])); } this.len = this.s[n]; return true;
  }
  at(s, o) { s = (s % this.len + this.len) % this.len; let a = 0, b = this.n; while (b - a > 1) { const m = a + b >> 1; if (this.s[m] <= s) a = m; else b = m; } const j = (a + 1) % this.n, k = (s - this.s[a]) / (this.s[a + 1] - this.s[a]); o.x = this.x[a] + (this.x[j] - this.x[a]) * k; o.z = this.z[a] + (this.z[j] - this.z[a]) * k; { const m = min(3, k * 4 | 0), f = k * 4 - m, u = this.h[a * 4 + m], w = m < 3 ? this.h[a * 4 + m + 1] : this.y[j]; o.y = u + (w - u) * f; } o.way = atan2(this.x[j] - this.x[a], this.z[j] - this.z[a]); o.k = this.ok[a] + (this.ok[j] - this.ok[a]) * k; return o; }
}
// where somebody can stand near a point: on the floor there, clear of walls. null: nowhere
const G1 = new V3(), G2 = new V3();
// the floor under him. A straight ray slips through between two boards, so it looks beside that spot too
function under(ph, x, y, z, l) { let h = ph.ray(G1.set(x, y, z), DOWN, l, true); for (let i = 0; !h && i < 4; i++) h = ph.ray(G1.set(x + (i < 2 ? .13 : -.13), y, z + (i % 2 ? .09 : -.09)), DOWN, l, true); return h; }
export function ground(ph, x, y, z, far = 1.2) {
  let h = under(ph, x, y + 1.6, z, 3.4); if (!h || h.n.y < .5) return null; G2.set(x, h.p.y + .95, z); for (let i = 0; i < 4 && ph.push(G2, .36); i++) { G2.y = h.p.y + .95; if (i === 3) return null; } const d = hypot(G2.x - x, G2.z - z); if (d > far) return null; if (d > .02) { h = under(ph, G2.x, h.p.y + 1.2, G2.z, 2.4); if (!h || h.n.y < .5) return null; } return [G2.x, h.p.y, G2.z];
}

// ---------------------------------------------------------------- a soft dark spot under everybody who throws no real shadow
let SPOT;      // kept for every new game: made again, its shader would stop the picture
class Spots {
  constructor(R, most) { this.R = R; this.most = most; const G = this.G = new THREE.InstancedBufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3)); G.setIndex([0, 1, 2, 0, 2, 3]); this.a = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); this.a.setUsage(THREE.DynamicDrawUsage); G.setAttribute('iP', this.a); G.instanceCount = 0;
    this.m = SPOT ??= mat(COMMON + `in vec4 iP; out vec2 u; out float k; void main(){u=position.xz;k=iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(iP.xyz+position*.42,1.);}`, COMMON + `in vec2 u; in float k; out vec4 o; void main(){float a=smoothstep(1.,.1,length(u))*.55*k;if(a<.01)discard;o=vec4(uGnd*.12,a);}`, { transparent: true, own: true, depthWrite: false, extra: MIX, soft: 0 }); this.o = new THREE.Mesh(G, this.m); this.o.frustumCulled = false; R.scene.add(this.o); this.n = 0; }
  add(x, y, z, k) { if (this.n >= this.most) return; const i = this.n++ * 4, a = this.a.array; a[i] = x; a[i + 1] = y + .04; a[i + 2] = z; a[i + 3] = k; }
  end() { this.G.instanceCount = this.n; this.o.visible = this.n > 0; this.a.clearUpdateRanges(); this.a.addUpdateRange(0, this.n * 4); this.a.needsUpdate = true; this.n = 0; }
  dispose() { this.R.scene.remove(this.o); this.G.dispose(); }
}

// ---------------------------------------------------------------- a whole body, lent to whoever is close
// a little further on, if something stands where they wanted to
const MOVABLE = new Set(['stand', 'sing', 'clap', 'gaze', 'point', 'hop']), ROUND = [[0, 0], ...[1.1, 2.2, 3.2].flatMap(r => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [sin(i * PI / 4) * r, cos(i * PI / 4) * r]))];
class Near {
  constructor(R, who) { this.who = who; this.g = new HobGfx(R, who); this.g.me = 'me'; this.g.on = false; this.g.B.on = false; { const B = this.g.B, far = B.far; B.far = () => min(1, far.call(B)); }   // never the coarse shapes, whose colors run together
    this.h = { pos: new V3(), vel: new V3(), yaw: 0, st: 'ground', kind: 'fall', jumps: 0, tAir: 0, landV: 0, inv: 0, turnV: 0 }; this.p = null; this.k = 0; this.g.stance = (A, dt, t) => { const p = this.p, o = p && MORE[p.clip]; for (const q of ['L', 'R']) A[C[q].fx] -= .022; if (o?.pose) o.pose(A, p.ph * o.len, this.g); else if (p?.clip === 'sit') { const S = this.g.S, talk = this.g.speaking; A[C.hy] = (.49 - this.g.b.hips.r.y) / S; A[C.hz] = -.02; A[C.rx] = -.06; A[C.sx] = .10; for (const [s, k] of [['L', 1], ['R', -1]]) { A[C[s].fz] = .30 + k * .03; A[C[s].fx] = .03; A[C[s].fk] = .15; A[C[s].fw] = .15; A[C[s].fy] = A[C[s].fp] = 0; if (!talk) { A[C[s].ay] = -.55; A[C[s].az] = .62; A[C[s].cu] = .35; } } } }; }
  take(p) { this.p = p; p.body = this; const h = this.h; h.pos.set(p.x, p.y, p.z); h.yaw = p.yaw; this.k = 0; this.g.quiet = p.clip === 'sit'; this.g.mood = 'ok'; for (let i = 0; i < 12; i++) { h.vel.set(sin(p.yaw), 0, cos(p.yaw)).multiplyScalar(p.v || 0); this.g.step(1 / 30, h, 0); } }
  // k: 0 not there, 1 all of him. He comes before the one from the crowd goes, and goes after that one has come back
  step(dt, G, want) {
    const p = this.p, h = this.h, g = this.g; if (!p) return; this.k = clamp(this.k + (want ? dt : -dt) / .4, 0, 1); if (!want && this.k <= 0) { p.body = null; this.p = null; g.on = g.B.on = false; g.line(null, null); return; }
    const H = G.hero.pos, dx = H.x - p.x, dz = H.z - p.z, d = hypot(dx, dz), a = wrap(atan2(dx, dz) - p.yaw), y0 = h.yaw; h.pos.set(p.x, p.y, p.z); h.yaw = p.yaw; h.turnV = clamp(wrap(h.yaw - y0) / max(dt, .004), -4, 4); h.vel.set(sin(p.yaw), 0, cos(p.yaw)).multiplyScalar(p.v || 0);
    let eye = null; if (abs(a) < 1.9 && d < 6.5 && abs(H.y - p.y) < 3 && !(p.heard && p.on !== 1)) eye = [clamp(a, -1.2, 1.2), clamp((p.y + 1.1 - H.y - .8) / max(d, 1), -.4, .4)]; if (p.mate && (p.heard || !eye)) eye = [clamp(wrap(atan2(p.mate.x - p.x, p.mate.z - p.z) - p.yaw), -1.2, 1.2), 0]; g.eyeAt = eye;
    if (!p.heard && !p.v && d < 4.2 && abs(a) < 1.3 && !p.met) { p.met = 1; g.mood = 'happy'; if (p.dice < .55 && p.clip !== 'sit' && p.clip !== 'lookout') g.play('cheer', 1.1); } if (G.hero.m && d < 2.4 && !(this.shy > 0)) { this.shy = 1.4; g.lean[0].kick?.(-3); g.mood = 'wide'; } this.shy = max(0, (this.shy || 0) - dt);
    g.on = true; g.B.on = true; g.step(dt, h, 0); g.B.u.uFade.value = clamp(this.k * 2); const z = p.size; if (abs(z - 1) > .004) { const U = g.B.u.uBones.value, o = [p.x, p.y, p.z]; for (let i = 0; i < U.length; i++) { const w = U[i].w; U[i].multiplyScalar(z); U[i].w = w * z + o[i % 3] * (1 - z); } }
  }
  dispose() { const g = this.g; g.B.dispose(); for (const k in g.props) g.props[k].dispose(); }
}

// ---------------------------------------------------------------- all of them
export class People {
  // D: src/places/quay_people.js; D.awake(p), if there is one: how much of him is there, 0 is at home in bed. D.free(G): places where nobody stands or walks, [{ x, y, z, r }]. ear: { voices, audio, busy() } from main.js
  constructor(R, G, D, ear) {
    this.R = R; this.D = D; this.ear = ear; const q = this.q = dice(D.seed || 5), pick = L => L[floor(q() * L.length)]; this.t = 0; this.loops = []; this.walk = []; this.stay = []; this.fear = 0; this.joy = 0;
    this.crowd = cache.get(R) || new Crowd(R, KINDS, 64, MORE); cache.set(R, this.crowd); this.kit = Object.fromEntries(Object.entries(PROPS).filter(([k]) => models[k]).map(([k, n]) => [k, new Many(R, k, n, k === 'box_carried')])); this.spots = new Spots(R, 200);
    const one = (who, o) => { const a = .86 + q() * .2; return { who, off: q(), ph: q(), size: who === 'child' ? .90 + q() * .12 : .95 + q() * .11, tint: [a + q() * .1, a + q() * .08, a + q() * .1], dice: q(), vis: 1, yaw: 0, x: 0, y: 0, z: 0, v: 0, side: 0, ...o }; }; this.one = one;
    const free = this.free = D.free?.(G) || [], past = G.nudge?.people; for (const w of D.ways) w.out.forEach((out, i) => { const L = new Loop(w, out, free, past), n = Math.round(w.n[i] ?? w.n); this.loops.push(L); L.W = []; for (let j = 0; j < n; j++) { const clip = w.clip || (q() < (w.carry || 0) ? 'carry' : 'walk'), who = clip === 'carry' ? pick(MORE.carry.who) : pick(w.who || KINDS), v = clip === 'carry' ? .95 + q() * .25 : clip === 'skate' ? 2.4 + q() * 1.4 : who === 'elder' ? .75 + q() * .15 : 1.1 + q() * .45, p = one(who, { L, clip, go: v, s: 0, at0: (j + .7 * q()) / n, clip0: clip }); L.W.push(p); this.walk.push(p); } });
    // children after each other, round and round
    for (const c0 of D.chase || []) for (let i = 0; i < (c0.n || 3); i++) this.walk.push(one('child', { chase: { ...c0, p: dodge(past, [...c0.p]) }, clip: 'run', clip0: 'run', go: 3.1, s: -i * 1.7 }));
    // who stays where he is. Whatever stands in a wall or in the air because the town was changed is left out
    const ph = G.ph, set = (p, x, y, z, a, o = {}) => { if (nobody(past, [x, y, z])) return false; [x, y, z] = dodge(past, [x, y, z]); const g = o.fix ? [x, y, z] : ground(ph, x, y, z); if (!g || abs(g[1] - y) > .9) return false; [p.x, p.y, p.z] = g; p.ask = [x, y, z]; p.yaw = p.yaw0 = a; p.home = [...g]; this.stay.push(p); return true; };
    const group = (n, x, y, z, a, o = {}) => { const who = o.who ? [...o.who] : KINDS.slice().sort(() => q() - .5); for (const [dx, dz] of ROUND) { const L = [], X0 = x + dx, Z0 = z + dz; for (let i = 0; i < n; i++) { const w = a + i * TAU / n, r = o.wide || (n > 2 ? .82 : .62); L.push([one(who[i % who.length], { clip: i ? 'stand' : 'talk', area: o.at, n: i }), X0 + sin(w) * r, Z0 + cos(w) * r, w + PI]); } const ok = L.filter(([p, X, Z, w]) => set(p, X, y, Z, w)).map(l => l[0]); if (ok.length < n) { for (const p of ok) this.stay.splice(this.stay.indexOf(p), 1); continue; } ok.forEach((p, i) => { p.group = ok; p.mate = ok[i ? 0 : 1]; }); return; } };
    for (const e of [...D.stay, ...(G.other || []).filter(e => e.k === 'spot').flatMap(e => D.spot?.(e, q) || [])]) { if (!e.at && free.some(o => off(e.p, o) < o.r)) continue; const [x, y, z] = e.p, a = (e.a || 0) * PI / 180; if (e.group) { group(e.group, x, y, z, a || q() * TAU, e); continue; }
      const who = e.who || pick(MORE[e.do]?.who || KINDS), p = one(who, { clip: e.do || 'stand', area: e.at, hail: e.hail }); if (e.do === 'sit') { const h = ph.ray(G1.set(x, y + 1.3, z), DOWN, 1.9, true); if (!h || h.n.y < .7) continue; if (e.seat && h.p.y < y + .2) { set(p, x, h.p.y, z, a, { fix: 1 }); continue; } const f = ph.ray(G1.set(x + sin(a) * .7, h.p.y + .8, z + cos(a) * .7), DOWN, 2.2, true); if (!e.edge && (!f || h.p.y - f.p.y < .2 || h.p.y - f.p.y > .85)) continue; set(p, x, h.p.y - .47 * p.size, z, a, { fix: 1 }); } else if ((MOVABLE.has(p.clip) ? ROUND.some(([dx, dz]) => set(p, x + dx, y, z + dz, a, e)) : set(p, x, y, z, a, e)) && e.do === 'fish') { p.size = 1; p.sea = D.sea ?? .04; } }
    for (const p of [...this.stay, ...this.walk]) p.clip0 ??= p.clip; const far = l => hypot(l.cx - G.hero.pos.x, l.cz - G.hero.pos.z) - l.r; let k = 900; for (const l of [...this.loops].sort((a, b) => far(a) - far(b))) { l.learn(ph, k); k -= l.i; if (k <= 0) break; }
    this.near = []; for (const k of KINDS) if (models[k]) this.near.push(new Near(R, k)); this.all = [...this.walk, ...this.stay];
    this.heard = new Set(); this.hush = 2; this.hailT = 6; this.now = null; const c = this.cloud = document.createElement('div'); c.className = 'heard'; c.style.cssText = 'position:fixed;left:0;top:0;max-width:min(290px,44vw);padding:7px 13px 8px;border-radius:13px;background:#fbf1da;color:#2a2622;font:600 clamp(13px,3.6vh,16px)/1.22 G,R,system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .15s;pointer-events:none;transform-origin:50% 100%;z-index:4;box-shadow:0 3px 5px rgba(5,14,20,.35)'; document.body.append(c);
  }
  // Hob is on his way: who sees a fight close by runs for the nearest door, who sees one from a street above it watches, and cheers when it is won
  step(dt, G, town) {
    // the place is gone for a while (the tree of Tall Acre goes up into the ship): nobody is there
    if (this.D.away?.()) { if (!this.off) { this.off = 1; this.quit(); this.crowd.begin(); this.crowd.end(); for (const k in this.kit) { this.kit[k].begin(); this.kit[k].end(); } this.spots.end(); for (const b of this.near) { if (b.p) { b.p.body = null; b.p = null; } b.k = 0; b.g.on = b.g.B.on = false; } } return; } this.off = 0;
    const R = this.R, cam = R.cam.position, H = G.hero, small = R.qn === 'low' || R.qn === 'least', reach = small ? 75 : 150, C0 = this.crowd; this.t += dt; const war = !!G.fight && !G.quiet; if (this.war && !war && !H.dead) { this.joy = 5; this.say(HOORAY(this.D)?.filter(h => G.calling(h[1][0][1])), G, 26); } this.war = war; this.joy = max(0, this.joy - dt); this.calm = war ? 3.5 : max(0, (this.calm || 0) - dt);
    for (const l of this.loops) if (!l.done && hypot(l.cx - H.pos.x, l.cz - H.pos.z) < l.r + 110) { l.learn(G.ph, 60); break; }
    const X = H.pos, o = this.o ??= {};
    for (const l of this.loops) { if (!l.done) continue; const W = l.W, n = W.length; if (!l.set) { l.set = 1; for (const p of W) p.s = p.at0 * l.len; W.sort((a, b) => a.s - b.s); } if (hypot(l.cx - cam.x, l.cz - cam.z) > l.r + reach) continue;
      for (let i = 0; i < n; i++) { const p = W[i]; if (p.flee) continue; const b = W[(i + 1) % n], gap = n > 1 ? ((b.s - p.s) % l.len + l.len) % l.len : 99; let to = min(p.go, max(0, (gap - 1.1) * 1.5)); const dx = p.x - X.x, dz = p.z - X.z, d = hypot(dx, dz); let side = 0; if (d < 1.7 && abs(X.y - p.y) < 1.5) { const rx = -cos(p.yaw), rz = sin(p.yaw), k = dx * rx + dz * rz; side = (k >= 0 ? 1 : -1) * (1.7 - abs(k)) * .55; if (d < 1 && -dx * sin(p.yaw) - dz * cos(p.yaw) > .2) to *= .15; } if (p.stop > 0) { p.stop -= dt; to = 0; }
        p.v = damp(p.v, to, 5, dt); p.s = (p.s + p.v * dt) % l.len; p.side = damp(p.side, side, 4, dt); l.at(p.s, o); const x0 = p.x, first = !p.on0; p.on0 = 1; p.x = o.x; p.z = o.z; if (abs(p.side) > .01) { p.x += -cos(o.way) * p.side; p.z += sin(o.way) * p.side; } p.y = first || abs(p.y - o.y) > 1.5 ? o.y : damp(p.y, o.y, 14, dt); p.yaw = first ? o.way : p.yaw + clamp(wrap(o.way - p.yaw), -dt * 4, dt * 4); p.way = o.k; } }
    for (const p of this.walk) if (p.chase && !p.flee) { const c = p.chase; p.s += p.go * dt; const w = p.s / c.r, k = c.r * (1 + .16 * sin(w * 3)); p.x = c.p[0] + sin(w) * k; p.z = c.p[2] + cos(w) * k * (c.oval || 1); if (!p.on0 || (p.gt = (p.gt || 0) - dt) < 0) { p.gt = .4; const g = G.ph.ray(G1.set(p.x, c.p[1] + 1.4, p.z), DOWN, 2.4, true); p.gy = g ? g.p.y : c.p[1]; if (!p.on0) { p.y = p.gy; p.on0 = 1; } } p.y = damp(p.y, p.gy, 10, dt); p.yaw = w + PI / 2; p.v = p.go; p.way = 1; }
    this.speak(dt, G);
    C0.begin(); for (const k in this.kit) this.kit[k].begin(); let seen = 0;
    for (const p of this.all) {
      if (p.L && !p.L.done) continue; const d = hypot(p.x - cam.x, p.z - cam.z); if (d > reach + 12) { if (p.flee && !this.calm) this.back(p); continue; } if (this.D.awake) { p.up = this.D.awake(p); if (p.up < .02 && !p.body) continue; } this.mind(p, dt, G, town, war); if (G.clear && !p.boat && hypot(p.x - G.clear.p.x, p.z - G.clear.p.z) < G.clear.r) { p.vis = 0; if (p.body) p.body.k = 0; }   // a film is shot here: nobody walks through it
      const mv = MOVES[p.clip], len = C0.by[p.who]?.lens[p.clip] || C0.by[p.who]?.lens.stand || 4; p.ph = (p.ph + dt / len * (mv ? p.v / (mv * p.size) : .85 + p.off * .3)) % 1; const there = p.vis * (p.up ?? 1) * (p.way ?? 1) * (p.body ? 1 - clamp(p.body.k * 2 - 1) : 1); if (there < .02) continue; const s = C0.by[p.who]; if (!s) continue; if (!C0.add(s, p.x, p.y, p.z, p.yaw, p.clip, p.ph, 0, p.size, p.tint, there)) continue; seen++;
      if (d > (small ? 12 : 22) && d < reach * .7 && p.clip !== 'sit' && !p.boat) this.spots.add(p.x, p.y, p.z, there * (1 - sm(reach * .4, reach * .7, d))); const t = s.track[p.clip]; if (t && d < (small ? 48 : 80)) this.hold(p, t);
    }
    C0.end(); for (const k in this.kit) this.kit[k].end(); this.spots.end(); this.seen = seen; this.lend(dt, G, small);
  }
  // the thing in his hands, as it was in that picture of the clip
  hold(p, t) {
    N.makeRotationY(p.yaw).scale(T.setScalar(p.size)).setPosition(p.x, p.y, p.z); for (const k in t) { const L = t[k], f = p.ph * L.length, i = floor(f) % L.length, j = (i + 1) % L.length, u = f - floor(f), e = M.elements; for (let q = 0; q < 16; q++) e[q] = L[i][q] + (L[j][q] - L[i][q]) * u; M.premultiply(N); this.kit[k]?.add(M);
      if (k === 'rod' && this.kit.bobber) { const tip = T.set(0, 2.55, .30).applyMatrix4(M), s = sin(p.yaw), c = cos(p.yaw), y = p.sea + sin(this.t * 1.7 + p.off * 9) * .035, h = tip.y - y - .08; this.kit.bucket?.add(M.makeRotationY(p.yaw).setPosition(p.x - c * .62 - s * .1, p.y, p.z + s * .62 - c * .1)); if (h > .2) { this.kit.fishline.add(M.makeScale(1, h, 1).setPosition(tip.x, tip.y, tip.z)); this.kit.bobber.add(M.makeTranslation(tip.x, y, tip.z)); } } }
  }
  back(p) { p.flee = null; p.clip = p.clip0; p.v = 0; if (p.home) { [p.x, p.y, p.z] = p.home; p.yaw = p.yaw0; } else p.on0 = 0; }
  mind(p, dt, G, town, war) {
    if (p.boat) return;       // who is on a boat has nowhere to run
    const X = G.hero.pos, d = hypot(p.x - X.x, p.z - X.z), up = p.y - X.y; if (war && !p.flee && d < 42 && abs(up) < 5.5) { const door = town.door?.(T.set(p.x, p.y, p.z)); p.flee = { t: p.off * .5, a: door ? atan2(door.x - p.x, door.z - p.z) : atan2(p.x - X.x, p.z - X.z) + (p.off - .5), door }; }
    const f = p.flee; if (f) { f.t -= dt; if (f.t > 0) return; if (f.gone) { p.vis = 0; if (!this.calm && d > 9) { this.back(p); p.vis = 0; } return; }
      p.clip = 'flee'; p.v = damp(p.v, 4.4, 6, dt); if (f.door) { const x = f.door.x - p.x, z = f.door.z - p.z; f.a = atan2(x, z); if (hypot(x, z) < 1) f.gone = true; } p.yaw += clamp(wrap(f.a - p.yaw), -dt * 9, dt * 9); p.x += sin(p.yaw) * p.v * dt; p.z += cos(p.yaw) * p.v * dt; if (d < 45) { G1.set(p.x, p.y + .95, p.z); if (G.ph.push(G1, .32)) { p.x = G1.x; p.z = G1.z; } const g = G.ph.ray(G2.set(p.x, p.y + 1, p.z), DOWN, 2.6, true); if (g) p.y = damp(p.y, g.p.y, 14, dt); else f.gone = true; } if (f.t < -4.2) f.gone = true; p.vis = min(p.vis, clamp((4.2 + f.t) / .5)); if (f.gone) p.vis = 0; return; }
    p.vis = min(1, p.vis + dt * 2.5); if (p.L || p.chase) return; if (p.heard) return;
    // from a street above
    const sees = d < 55; if (sees && (war || this.joy > p.off) && p.clip0 !== 'sit' && p.clip0 !== 'fish') { p.clip = war ? 'gaze' : p.off < .5 ? 'cheer' : 'clap'; if (war) p.clip = 'stand'; p.yaw += clamp(wrap(atan2(X.x - p.x, X.z - p.z) - p.yaw), -dt * 3, dt * 3); return; }
    if (p.clip !== p.clip0 && !p.group) p.clip = p.clip0; if (p.yaw !== p.yaw0) { p.yaw += clamp(wrap(p.yaw0 - p.yaw), -dt * 2, dt * 2); }
    // who talks when nobody listens: by turns
    if (p.group && p.n === 0 && (p.turn = (p.turn ?? p.off * 3) - dt) < 0) { p.turn = 2.6 + p.dice * 2; const k = floor(this.q() * p.group.length); p.group.forEach((o, i) => { if (!o.heard && !o.flee) o.clip = i === k ? 'talk' : 'stand'; }); }
    if (!p.group && p.clip0 === 'stand' && d < 5 && !p.waved) { p.waved = 2.2; } if (p.waved > 0 && !p.body) { p.waved -= dt; p.clip = 'wave'; if (p.waved <= 0) p.waved = -1; }
  }
  // whole bodies for the closest. A body stays with him until he is some way off
  lend(dt, G, small) {
    const R = this.R, H = G.hero.pos, far = small ? 6.5 : 10, most = small ? 4 : 9; if ((this.lt = (this.lt || 0) - dt) < 0) { this.lt = .12; const L = []; for (const p of this.all) { p.want = false; if (p.vis < .9 || p.up < .9 || p.flee || (p.way ?? 1) < .9 || !CALM.has(p.clip) && !p.heard || !p.x && !p.z) continue; const d = hypot(p.x - H.x, p.z - H.z) + abs(p.y - H.y); if (d < far + (p.body ? 2 : 0) || p.heard) L.push([p.heard ? -1 : d - (p.body ? 2 : 0), p]); } L.sort((a, b) => a[0] - b[0]); let n = 0, fresh = 0; for (const [, p] of L) { if (n >= most) break; if (p.body) { p.want = true; n++; continue; } if (fresh) continue; const b = this.near.find(b => !b.p && b.who === p.who); if (!b && !small && this.near.length < 15 && models[p.who]) { this.near.push(new Near(R, p.who)); } const c = b || this.near.find(b => !b.p && b.who === p.who); if (c) { c.take(p); p.want = true; n++; fresh = 1; } } }
    for (const b of this.near) if (b.p) b.step(dt, G, b.p.want && !b.p.flee && b.p.vis > .5);
  }

  // ---------------------------------------------------------------- what is heard
  // L: [[person, text], ...]. Somebody whose voice is recorded is heard as loud as he is near
  begin(L, far) { this.now = { L, i: -1, t: 0, len: 0, far }; for (const [p] of L) if (p !== 'dennis') p.heard = true; this.ear.voices?.prep?.(L.map(([p, s]) => [p.who || p, s])); this.next(); }
  next() { const w = this.now; w.i++; w.t = 0; if (w.i >= w.L.length) return this.quit(4); const [p, text] = w.L[w.i], who = p.who || p, E = this.ear, d = E.voices?.data?.(nameOf(who, text), text); w.sp = { text, ...(d || {}) }; w.len = d ? d.len + .35 : 1 + text.length * .062; w.on = p; this.hushed(); w.src = null; w.e = d && E.audio?.ready ? E.voices.get(nameOf(who, text)) : null;
    for (const [q] of w.L) if (q !== 'dennis') { q.on = q === p ? 1 : 2; q.clip = q.clip0 === 'sit' ? 'sit' : q.group ? q === p ? 'talk' : 'stand' : q.clip; } this.cloud.textContent = text; }
  hushed() { const s = this.now?.src; if (s) this.ear.audio.unspeak(s); if (this.now) this.now.src = null; }
  quit(rest = 1) { const w = this.now; if (!w) return; this.hushed(); for (const [p] of w.L) if (p !== 'dennis') { p.heard = false; p.on = 0; p.body?.g.line(null, null); } this.now = null; this.hush = rest; this.cloud.style.opacity = 0; }
  // one of these is called out by somebody of that kind who is near and can see him
  say(L, G, far, mark) { if (this.now || !L) return false; const X = G.hero.pos; let best = null, bd = far; for (const [key, lines, , o] of L) { if (this.heard.has(key)) continue; const [who, text] = lines[0], far_ = o ? o.far - far : 0;   /* o: { by, far }: only the one who is marked with hail: by calls this, and from so far away */ for (const p of this.all) if (p.who === who && (!o || p.hail === o.by) && !p.flee && p.vis > .9 && !(p.up < .9) && !p.group && p.clip !== 'sing' && abs(p.y - X.y) < 9) { const d = hypot(p.x - X.x, p.z - X.z) - far_; if (d < bd) { bd = d; best = [key, p, lines]; } } } if (!best) return false; const [key, p, lines] = best; this.heard.add(key); p.stop = 2.5; this.begin(lines.map(([w, s], i) => [i ? w === 'dennis' ? 'dennis' : p : p, s]), far + 14); return true; }
  speak(dt, G) {
    const w = this.now, X = G.hero.pos, E = this.ear, busy = E.busy?.() || !!this.war; this.hush -= dt; this.hailT -= dt;
    if (w) {
      const p = w.on === 'dennis' ? { ...w.L[0][0], x: X.x, y: X.y - .25, z: X.z } : w.on, d = hypot(p.x - X.x, p.z - X.z); if (busy || w.L.some(([q]) => q.flee)) return this.quit(2.5); if (d > w.far) return this.quit(1);
      const near = clamp(1.25 - d / 15, 0, 1); if (w.e?.b && !w.src && w.t < .2) { w.src = E.audio.speak(w.e.b, 0); w.t = 0; } else if (w.e && !w.e.b && !w.e.bad && (w.wait = (w.wait || 0) + dt) < .7) return; if (w.src) w.src.g.gain.setTargetAtTime(near * near, E.audio.c.currentTime, .08); w.t += dt; if (w.t > w.len) { w.wait = 0; return this.next(); }
      for (const [q] of w.L) q.body?.g.line(q === w.on ? 'me' : 'you', w.sp);
      // the words stand over his head, smaller the further away he is
      const R = this.R, c = this.cloud, tall = (this.crowd.by[p.who]?.tall || 1.5) * (p.size || 1); T.set(p.x, p.y + tall + .22 - (p.clip === 'sit' ? .3 : 0), p.z).project(R.cam); const on = T.z < 1 && abs(T.x) < 1.2 && abs(T.y) < 1.15 && d < 17; c.style.opacity = on ? 1 : 0; if (on) { const k = clamp(6.5 / max(1, hypot(p.x - R.cam.position.x, p.z - R.cam.position.z)), .66, 1); c.style.transform = `translate(${((clamp(T.x, -.68, .68) * .5 + .5) * innerWidth).toFixed(1)}px,${((-clamp(T.y, -.7, .72) * .5 + .5) * innerHeight).toFixed(1)}px) translate(-50%,-100%) scale(${k.toFixed(3)})`; } return;
    }
    if (busy) this.hush = max(this.hush, 2.5); // nobody calls out in the moment a scene or a talk ends
    if (this.hush > 0) return; this.hush = .3; const D = this.D;
    // two who stand together: the first talk of this part of town that these two can have
    let b = null, bd = 8; for (const p of this.stay) if (p.group && p.n === 0 && !p.told && !p.flee && !(p.up < .9) && abs(p.y - X.y) < 2.5) { const d = hypot(p.x - X.x, p.z - X.z); if (d < bd) { bd = d; b = p; } } if (b) { const end = G.done.has('end'), key = i => (end && D.heard[i].then ? 'e' : 't') + i, of = t => end && t.then || t.L, i = D.heard.findIndex((t, i) => !this.heard.has(key(i)) && t.at === b.area && G.calling(of(t)[0][1]) && this.cast(b.group, of(t))); b.told = true; if (i >= 0) { this.heard.add(key(i)); const L = of(D.heard[i]), c = this.cast(b.group, L); this.begin(L.map(([k, s]) => [c[k], s]), 17); return; } }
    if (this.hailT < 0) { this.hailT = 1; const at = D.area?.(X.x, X.y, X.z); if (this.say(D.hail.map((h, i) => ['h' + i, h.filter(Array.isArray), h.find(x => typeof x === 'string'), h.find(x => x.by), h.some(x => x.then)]).filter(h => (!h[4] || G.done.has('end')) && (!h[2] || h[2] === at) && G.calling(h[1][0][1])), G, 5)) this.hailT = 28; }
  }
  // who of a group says whose lines, or null if somebody is missing
  cast(L, lines) { const c = {}; for (const [k] of lines) { c[k] ??= L.find(p => p.who === k); if (!c[k]) return null; } return c; }
  dispose() { this.quit(); this.cloud.remove(); for (const s of this.crowd.sets) for (const l of s.L) l.o.visible = false; for (const k in this.kit) this.kit[k].dispose(); this.spots.dispose(); for (const b of this.near) b.dispose(); }
}
const HOORAY = D => D.hooray?.map((l, i) => ['y' + i, [l]]);
