// The map on the pause page: a small one of what is round him, and behind it a large one of the whole place, which can be pulled about and brought nearer.
// Seen from above and drawn from what is solid: high is light, low is dark, and every edge has a line
import { goalOf, favorsOf } from './places/goals.js';
const { sin, cos, min, max, abs, hypot, ceil, floor, PI } = Math, clamp = (x, l, h) => min(h, max(l, x)), NAN = '#e8559a', GOAL = '#ffc21e', VAN = '#4f9fe0', RACE = '#4db35a', FAVOR = '#62d08a', INK = '#2b1a10', SEA = [122, 168, 178], NEAR = 7;
// box: what the large map shows of a place, x and z in metres. land: where its ground ends in a straight cut; beyond it the last of it goes on, or the picture would show the cut.
// sea: what lies below is water. lid: nothing above it counts (over the wood hang the rooms of a film). turn: a long narrow place lies on its side
const TOWN = { box: [-190, -165, 118, 146], land: [-203, -170, 108, 138], sea: -.3 }, MAPS = {
  quay: TOWN, home: TOWN, dawn: TOWN, wood: { box: [-130, -150, 262, 135], lid: 100, sea: -.3 }, hall: { box: [288, -122, 554, 122] }, snow: { box: [-215, -240, 215, 265], land: [-498, -238, 238, 318] },
  /* bare: what lies round it is no water */ heap: { box: [-70, -40, 70, 400], turn: true, bare: [253, 237, 211] },
  cloud: { box: [-140, -184, 126, 100] }, city: { box: [-372, -372, 372, 372] }, works: { box: [-50, -36, 50, 838], turn: true }, ship: { box: [-106, -106, 106, 106] }, rust: { box: [-62, -24, 62, 652], turn: true, sea: .2 }, twice: { box: [-82, -82, 82, 82], bare: [122, 92, 82] },
};
const roof = G => { const p = G.hero.pos, V = p.constructor, r = G.ph.ray(new V(p.x, p.y + 1.6, p.z), new V(0, 1, 0), 60, true); return r ? p.y + max(2.4, min(r.d * .8, 14)) : 1e9; };
// a view: how many points a metre has, and which spot is where in the picture. On its side x runs up the picture
const view = (W, T, s, cx, cz, turn) => ({ W, T, s, cx, cz, turn, X: (x, z) => ((turn ? z : x) - cx) * s + W / 2, Z: (x, z) => ((turn ? -x : z) - cz) * s + T / 2 });
// the ground in a canvas of its own
function relief(G, V, M, lid = M.lid ?? 1e9) {
  const { s: f, turn } = V, n = V.W, m = V.T, A = new Float32Array(n * m).fill(-1e9), ox = V.X(0, 0), oz = V.Z(0, 0);
  // the height of the uppermost thing over every point of the picture. Lifts and the like count where they are now
  const put = L => {
    for (let i = 0; i < L.length; i += 9) {
      const ay = L[i + 1], by = L[i + 4], dy = L[i + 7]; if (ay > lid || by > lid || dy > lid) continue;
      const a = turn ? 2 : 0, c = turn ? 0 : 2, g = turn ? -f : f, ax = L[i + a] * f + ox, bx = L[i + 3 + a] * f + ox, dx = L[i + 6 + a] * f + ox, az = L[i + c] * g + oz, bz = L[i + 3 + c] * g + oz, dz = L[i + 6 + c] * g + oz, k = (bx - ax) * (dz - az) - (dx - ax) * (bz - az);
      if (abs(k) < 1e-6) continue;
      const u0 = max(0, ceil(min(ax, bx, dx) - .5)), u1 = min(n - 1, floor(max(ax, bx, dx) - .5)), v0 = max(0, ceil(min(az, bz, dz) - .5)), v1 = min(m - 1, floor(max(az, bz, dz) - .5));
      for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) { const px = u + .5, pz = v + .5, e = ((px - ax) * (dz - az) - (dx - ax) * (pz - az)) / k, r = ((bx - ax) * (pz - az) - (px - ax) * (bz - az)) / k; if (e < -1e-4 || r < -1e-4 || e + r > 1.0001) continue; const y = ay + e * (by - ay) + r * (dy - ay), j = v * n + u; if (y > A[j]) A[j] = y; }
    }
  };
  put(G.ph.st.X); const L = []; for (const l of G.lifts) if (l.size && l.m.on) { const p = l.m.pos, S = sin(l.m.yaw), C = cos(l.m.yaw), c = (a, b) => { const x = l.size[0] / 2 * a, z = l.size[2] / 2 * b; return [p.x + x * C + z * S, p.y, p.z - x * S + z * C]; }, q = [c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)]; L.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); } put(L);
  if (M.sea !== undefined) for (let j = 0; j < A.length; j++) if (A[j] < M.sea) A[j] = -1e9;
  // small holes, like the inside of a hollow trunk, are no water
  { const most = 60 * f * f, seen = new Uint8Array(n * m), Q = new Int32Array(n * m); for (let j0 = 0; j0 < A.length; j0++) { if (seen[j0] || A[j0] > -1e8) continue; let a = 0, b = 1, edge = false, y = -1e9; Q[0] = j0; seen[j0] = 1; while (a < b) { const j = Q[a++], u = j % n; if (!u || u === n - 1 || j < n || j >= A.length - n) edge = true; for (const [i, ok] of [[j - 1, u], [j + 1, u < n - 1], [j - n, j >= n], [j + n, j < A.length - n]]) if (ok && !seen[i]) if (A[i] > -1e8) y = y < -1e8 ? A[i] : min(y, A[i]); else { seen[i] = 1; Q[b++] = i; } } if (!edge && b < most) for (let i = 0; i < b; i++) A[Q[i]] = y; } }
  if (M.land) { const [a, b, c, d] = M.land, u0 = clamp(ceil(V.X(a, b)) + 1, 0, n - 1), u1 = clamp(floor(V.X(c, d)) - 2, 0, n - 1), v0 = clamp(ceil(V.Z(a, b)) + 1, 0, m - 1), v1 = clamp(floor(V.Z(c, d)) - 2, 0, m - 1); const e = ceil(9 * f), at = (u, v) => A[clamp(v, v0, v1) * n + clamp(u, u0, u1)], O = [];
    // only where the ground is wide there, or a boat at the edge would become a jetty without an end
    for (let v = 0; v < m; v++) for (let u = 0; u < n; u++) { const a = u < u0 || u > u1, b = v < v0 || v > v1, j = v * n + u; if (!a && !b || A[j] > -1e8) continue; const y = at(u, v); if (y > -1e8 && (!a || at(u, v - e) > -1e8 && at(u, v + e) > -1e8) && (!b || at(u - e, v) > -1e8 && at(u + e, v) > -1e8)) O.push(j, y); } for (let i = 0; i < O.length; i += 2) A[O[i]] = O[i + 1]; }
  // from how low to how high the shades go: the same however near one looks
  if (!M.lo && M.lo !== 0) { const S = []; for (let j = 0; j < A.length; j += 97) if (A[j] > -1e8) S.push(A[j]); S.sort((a, b) => a - b); M = { ...M, lo: S[S.length * .03 | 0] ?? 0, hi: S[S.length * .97 | 0] ?? 1 }; }
  const I = new ImageData(n, m), B = I.data, span = max(12, M.hi - M.lo);
  for (let v = 0, j = 0; v < m; v++) for (let u = 0; u < n; u++, j++) {
    const y = A[j], o = j * 4, l = u > 1 ? A[j - 2] : y, t = v > 1 ? A[j - 2 * n] : y; let [r, e, b] = M.bare || SEA;
    if (y > -1e8) { const k = clamp((y - M.lo) / span, 0, 1), w = 1 + clamp((y - l + y - t) * .03 * f, -.12, .12); r = (202 + 50 * k) * w; e = (173 + 64 * k) * w; b = (122 + 90 * k) * w; }
    if (abs(y - l) > 1.6 && abs(y - 2 * l + (u > 3 ? A[j - 4] : l)) > 1.2 || abs(y - t) > 1.6 && abs(y - 2 * t + (v > 3 ? A[j - 4 * n] : t)) > 1.2) { /* a step, not a slope */ r *= .62; e *= .56; b *= .5; } B[o] = r; B[o + 1] = e; B[o + 2] = b; B[o + 3] = 255;
  }
  const c = document.createElement('canvas'); c.width = n; c.height = m; c.getContext('2d').putImageData(I, 0, 0); return { c, V, lo: M.lo, hi: M.hi };
}
const goals = G => { const g = goalOf(G); return g ? g.steps.filter(s => s.at && !s.ok && (!g.tip || s.tip)).map(s => s.at) : []; }, favors = G => favorsOf(G).flatMap(o => o.at.map((p, i) => ({ x: p.x, z: p.z, who: i ? '' : o.who })));
// SIGNS. Hob and the goals stand exactly where they are. A shop or the van that would lie under one of them, or under each other, makes room, and a short line leads back to its spot
function room(L) {
  for (let n = 0; n < 60; n++) {
    let calm = true; for (const a of L) if (a.r) for (const b of L) for (const [bx, by, br] of a === b ? [] : b.body()) {
      let dx = a.x - bx, dy = a.y - by, d = hypot(dx, dy); const gap = a.r + br - d; if (gap < .5) continue; calm = false; if (d < .5) { dx = a.name === 'Van' ? 1 : -1; dy = .2; d = hypot(dx, dy); } const k = gap * (b.r ? .55 : 1.02) / d; a.x += dx * k; a.y += dy * k; if (b.r) { b.x -= dx * k; b.y -= dy * k; }
    } if (calm) break;
  }
}
const over = (a, b) => max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]));
// each name goes below, above or beside its sign, where it covers no sign, no other name and not the button
function names(ctx, L, W, T, z, shut) {
  const N = L.filter(o => o.name), fixed = [...L.flatMap(o => o.body().map(([x, y, r]) => [x - r, y - r, x + r, y + r])), ...shut ? [shut] : []], h = 9 * z; ctx.font = `${15 * z}px L`;
  // whichever comes first has the most room, so each gets a try at it
  let least = null; for (let n = 0; n < N.length && least?.sum !== 0; n++) { const taken = [...fixed], at = new Map; let sum = 0; for (const o of [...N.slice(n), ...N.slice(0, n)]) {
    const w = ctx.measureText(o.name).width / 2 + 2 * z, r = o.r || 6 * z, low = o.r ? o.y : o.y0, B = [[0, low + r + h], [0, (o.r ? o.y - r : o.y0 - 30 * z) - h], [r + w, o.y], [-r - w, o.y], [w, low + r + h], [-w, low + r + h], [w, o.y - r - h], [-w, o.y - r - h], [r + w, o.y + h * .7], [-r - w, o.y + h * .7], [r + w, o.y - h * .7], [-r - w, o.y - h * .7]]; if (o.name === 'Van') B.unshift(...B.splice(1, 1)); let best = null;
    for (const [dx, dy] of B) { const x = clamp(o.x + dx, w, W - w), y = abs(dx) > w ? clamp(dy, h, T - h) : dy, q = [x - w, y - h, x + w, y + h], c = taken.reduce((a, t) => a + over(q, t), 0) + (q[1] < 0 || q[3] > T ? 1e6 : 0); if (!best || c < best.c - 1) best = { c, x, y, q }; if (!c) break; } at.set(o, best); sum += best.c; taken.push(best.q);
  } if (!least || sum < least.sum) least = { sum, at }; }
  for (const o of N) o.at = least.at.get(o);
}
// rails, shops, the van, what he is asked for, goals, Hob. z: how large a point is. shut: the button, which covers its corner of the large map
function signs(ctx, G, V, z, big, shut) {
  const { X, Z, W, T } = V, L = [], R = 9.2 * z, put = (p, o) => { const x = X(p.x, p.z), y = Z(p.x, p.z); if (x < 0 || y < 0 || x > W || y > T) return; const q = { x, y, x0: x, y0: y, ...o }; q.body ??= () => [[q.x, q.y, q.r]]; L.push(q); }, line = (w, c) => { ctx.lineWidth = w * z; ctx.strokeStyle = c; ctx.stroke(); }, disc = (x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = c; ctx.fill(); };
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (big) for (const r of G.rails) { ctx.beginPath(); for (const p of r.pt) ctx.lineTo(X(p.x, p.z), Z(p.x, p.z)); line(2, 'rgba(43,26,16,.6)'); }
  const H = G.hero.pos; put(H, { hob: true, body() { return [[this.x, this.y, 13 * z]]; } });
  for (const [p, col] of [...goals(G).map(p => [p, GOAL]), ...favors(G).map(p => [p, FAVOR])]) put(p, { pin: col, name: p.who, body() { return [[this.x, this.y - 18 * z, 11.5 * z], [this.x, this.y - 3 * z, 4 * z]]; } });
  const S = []; for (const o of G.vendors || []) if (!S.some(q => hypot(q.x - o.p.x, q.z - o.p.z) * V.s < 30 * z)) { S.push(o.p); put(o.p, { r: R, col: NAN, name: 'Nan\'s' }); } if (G.van && G.van.pos.y > -20) put(G.van.pos, { r: R, col: VAN, name: 'Van' }); const q = G.rules?.races?.at, o = typeof q === 'function' ? q(G) : q; if (o) put({ x: o.p[0], z: o.p[2] }, { r: R, col: RACE, name: 'Races' });
  room(L); if (big) names(ctx, L, W, T, z, shut);
  for (const o of L) if (o.r && hypot(o.x - o.x0, o.y - o.y0) > o.r) { ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x0, o.y0); line(2.5, INK); disc(o.x0, o.y0, 3 * z, INK); }
  for (const o of L) if (o.r) { disc(o.x, o.y, 8 * z, o.col); line(2.5, INK); }
  for (const { x, y, pin } of [...L].reverse()) { if (!pin) continue; const r = 9 * z; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - r * .5, y - r, x - r * 1.1, y - r * 1.3, x - r * 1.1, y - r * 2); ctx.arc(x, y - r * 2, r * 1.1, PI, 0); ctx.bezierCurveTo(x + r * 1.1, y - r * 1.3, x + r * .5, y - r, x, y); ctx.fillStyle = pin; ctx.fill(); line(2.5, INK); disc(x, y - r * 2, r * .4, INK); }
  // Hob, and which way he looks
  const h = L.find(o => o.hob); if (h) { const r = 9 * z, a = G.hero.yaw + (V.turn ? PI / 2 : 0), S = sin(a), C = cos(a), at = (f, l) => [h.x + S * f * r + C * l * r, h.y + C * f * r - S * l * r]; ctx.beginPath(); ctx.moveTo(...at(1.5, 0)); ctx.lineTo(...at(-1.1, .95)); ctx.lineTo(...at(-.55, 0)); ctx.lineTo(...at(-1.1, -.95)); ctx.closePath(); ctx.fillStyle = '#ef4a24'; ctx.fill(); line(2.5, INK); }
  for (const o of L) if (o.at) { ctx.beginPath(); ctx.lineWidth = 4 * z; ctx.strokeStyle = INK; ctx.fillStyle = '#fff6e0'; ctx.strokeText(o.name, o.at.x, o.at.y); ctx.fillText(o.name, o.at.x, o.at.y); } return L;
}
const size = (c, w, h) => { const D = min(2, devicePixelRatio || 1); c.width = ceil(w * D); c.height = ceil(h * D); return D; };
// the small one: the part that holds him and the goal. Under a roof only what is below it
export function near(c, G, w, h) {
  const D = size(c, w, h), z = D * clamp(h / 100, .6, 1) /* on a phone the picture is as high as two pins: smaller ones, or no room is left for the ground */, W = c.width, T = c.height, P = [G.hero.pos, ...goals(G)], x0 = min(...P.map(p => p.x)), x1 = max(...P.map(p => p.x)), z0 = min(...P.map(p => p.z)), z1 = max(...P.map(p => p.z)); // room for the pins, which stand above their spot
  const up = 30 * z, low = 26 * z, s = min((W - 44 * z) / max(60, x1 - x0), (T - up - low) / max(30, z1 - z0)), V = view(W, T, s, (x0 + x1) / 2, (z0 + z1) / 2 - (up - low) / 2 / s), ctx = c.getContext('2d'), M = MAPS[G.place] || {}; ctx.drawImage(relief(G, V, { sea: M.sea, bare: M.bare, lo: G.hero.pos.y - 26, hi: G.hero.pos.y + 26 }, min(M.lid ?? 1e9, roof(G))).c, 0, 0); signs(ctx, G, V, z);
}
// the large one
class Whole {
  constructor(c) {
    this.c = c; this.P = new Map(); const at = e => { const r = c.getBoundingClientRect(), k = c.width / r.width; return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
    c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch { } this.P.set(e.pointerId, at(e)); });
    c.addEventListener('pointermove', e => { if (!this.G || !this.P.has(e.pointerId)) return; const a = this.mid(); this.P.set(e.pointerId, at(e)); const b = this.mid(); this.move(a, b, a.r && b.r ? b.r / a.r : 1); });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, e => this.P.delete(e.pointerId));
    c.addEventListener('wheel', e => { e.preventDefault(); if (!this.G) return; const p = at(e); this.move(p, p, Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -120, 120) * .003)); }, { passive: false });
  }
  // between the fingers, and how far they are apart
  mid() { const L = [...this.P.values()], x = L.reduce((a, p) => a + p.x, 0) / L.length, y = L.reduce((a, p) => a + p.y, 0) / L.length; return { x, y, r: L.length > 1 ? hypot(L[0].x - L[1].x, L[0].y - L[1].y) : 0 }; }
  open(G, w, h) {
    this.G = G; this.P.clear(); const c = this.c, z = this.z = size(c, w, h) * 1.25, W = c.width, T = c.height, D = z / 1.25, b = c.nextElementSibling.getBoundingClientRect(), r = c.getBoundingClientRect(), M = this.M = { ...MAPS[G.place] }, all = [G.hero.pos, ...goals(G), ...favors(G), ...G.rails.flatMap(r => r.pt)]; let [x0, z0, x1, z1] = M.box || [-60, -60, 60, 60];
    for (const p of all) { x0 = min(x0, p.x - 12); x1 = max(x1, p.x + 12); z0 = min(z0, p.z - 12); z1 = max(z1, p.z + 12); } if (M.turn) [x0, z0, x1, z1] = [z0, -x1, z1, -x0];
    this.shut = [(b.left - r.left) * D, (b.top - r.top) * D, W, T];
    // the button in the corner covers nothing of the place, if there is room beside it
    const off = 104 * z, wide = x1 - x0, tall = z1 - z0, fit = o => min((W - o) / wide, T / tall), a = fit(0), s = (T - tall * a) / 2 > 50 * z || (W - wide * a) / 2 > off ? a : fit(off), o = s === a ? 0 : min(off, W - wide * s);
    this.min = s; this.box = [x0, z0, x1, z1]; this.V = this.V0 = view(W, T, s, (x0 + x1) / 2 + o / 2 / s, (z0 + z1) / 2, M.turn); const R = this.all = this.now = relief(G, this.V, M); M.lo = R.lo; M.hi = R.hi; this.draw();
  }
  // the spot under the fingers stays under them. The place can't be pushed out of the picture
  move(a, b, k) {
    const V = this.V, F = this.V0, s = clamp(V.s * k, this.min, this.min * NEAR), hw = V.W / 2 / s, ht = V.T / 2 / s, Hw = V.W / 2 / F.s, Ht = V.T / 2 / F.s, cx = V.cx + (a.x - V.W / 2) / V.s - (b.x - V.W / 2) / s, cz = V.cz + (a.y - V.T / 2) / V.s - (b.y - V.T / 2) / s;
    this.V = view(V.W, V.T, s, clamp(cx, F.cx - Hw + hw, F.cx + Hw - hw), clamp(cz, F.cz - Ht + ht, F.cz + Ht - ht), V.turn); if (!this.wait) this.wait = requestAnimationFrame(() => { this.wait = 0; this.draw(); });
    clearTimeout(this.sharp); this.sharp = setTimeout(() => { if (!this.G) return; this.now = this.V.s === F.s ? this.all : relief(this.G, this.V, this.M); this.draw(); }, 140);
  }
  // while it moves the pictures there are, larger or smaller; when it rests a new one
  draw() { if (!this.G) return; const { V } = this, ctx = this.c.getContext('2d'); for (const { c, V: O } of this.now === this.all ? [this.all] : [this.all, this.now]) { const k = V.s / O.s; ctx.drawImage(c, V.W / 2 + (O.cx - V.cx) * V.s - O.W / 2 * k, V.T / 2 + (O.cz - V.cz) * V.s - O.T / 2 * k, O.W * k, O.T * k); } this.L = signs(ctx, this.G, V, this.z, true, this.shut); }
  close() { clearTimeout(this.sharp); this.G = this.all = this.now = null; this.c.width = this.c.height = 1; }
}
// on the pause page the small one, which opens the large one, a page of its own
export class Chart {
  constructor(ui) {
    this.ui = ui; this.b = document.createElement('button'); this.b.id = 'pM'; this.b.setAttribute('aria-label', 'Map'); this.b.append(document.createElement('canvas')); this.b.addEventListener('click', () => { ui.snd('ui'); this.open(); });
    this.whole = new Whole(document.querySelector('#map canvas')); document.querySelector('#map .bt').addEventListener('click', () => { ui.snd('ui'); ui.page('pause'); });
  }
  // into the page that was just written
  put(G) { this.whole.close(); this.G = G; document.getElementById('pT').append(this.b); const r = this.b.getBoundingClientRect(); if (r.width) near(this.b.firstChild, G, r.width, r.height); }
  open() { this.ui.page('map'); const r = this.whole.c.getBoundingClientRect(); this.whole.open(this.G, r.width, r.height); }
}
