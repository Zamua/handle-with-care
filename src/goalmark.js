// Where the goal is (places/goals.js): a marker that floats over it with the distance, and the map on the pause page.
// The marker comes for a few seconds with every new goal and after every pause. Against a boss it also comes when nothing he does has helped for a while, and stays until something does
import { goalOf, dozing } from './places/goals.js';
const { sin, cos, min, max, abs, hypot, round, ceil, floor } = Math, clamp = (x, l, h) => min(h, max(l, x)), LONG = 7, STUCK = 14, NAN = '#e8559a', GOAL = '#ffc21e';
export class GoalMark {
  constructor(v) { this.v = v; this.t = this.ask = this.idle = 0; this.key = this.done = null; this.e = document.getElementById('gm'); this.arrow = this.e.firstChild; this.text = this.e.lastChild; }
  reset() { this.t = this.ask = this.idle = 0; this.g = this.key = this.done = null; }
  see(k) { if (k !== this.on) { this.on = k; this.e.classList.toggle('on', !!k); } }
  show(t = LONG) { this.t = max(this.t, t); this.ask = 0; }
  // on: whether he is playing. busy: the place shows its own signs (the city), or nothing should be over the picture now
  // note: the message on the screen (its width and lower edge). While it covers the marker's spot the marker is away, and its time stands still
  step(dt, note, G, cam, w, h, on, busy) {
    if (on) { if (!this.off) this.t -= dt; this.idle += dt; }
    if ((this.ask -= dt) <= 0) {
      this.ask = .25; this.doze = on && dozing(G); /* the words beside that bolt say where to go */ const R = on && document.getElementById('tl').getBoundingClientRect(); if (R) { this.tx = R.right; this.ty = R.bottom; } const g = this.g = goalOf(G); if (g) { const key = g.over ? 'over' : g.i + '|' + g.steps.filter(s => s.ok && !s.tip).length + '|' + (g.way ?? ''); if (key !== this.key) { this.key = key; if (!g.over) this.show(); }
        // a boss: has anything changed since
        const T = g.tip || g.way !== undefined && { n: g.way, hp: 0 }; if (!T) { this.idle = 0; this.done = null; } else { const d = this.done; if (!d || T.n !== d.n || T.hp < d.hp - 1) { this.done = { n: T.n, hp: T.hp }; this.idle = 0; } } }
    }
    const g = this.g, p = g?.at, k = on && !busy && p && !G.hero.lock && !G.hero.dead && !(G.near && hypot(p.x - G.hero.pos.x, p.y - G.hero.pos.y, p.z - G.hero.pos.z) < 6) && !this.doze && (this.t > 0 || this.idle > STUCK || g.stay) ? 1 : 0; if (!k) { this.off = false; this.see(0); return; }
    this.bar = (this.boss ??= document.getElementById('boss')).classList.contains('on'); const H = G.hero.pos, d = hypot(p.x - H.x, p.y - H.y, p.z - H.z), up = g.tip ? .3 : 2.4, q = this.v.set(p.x, p.y + up, p.z).project(cam); let { x, y } = q; const behind = q.z > 1, X = .88, side = behind || abs(x) > X, clear = document.body.classList.contains('touch') ? px => 2 * px / h - 1 : () => -1; /* px: how high a phone's round buttons reach there */
    const lefty = document.body.classList.contains('lefty'), low = max(.16, clear(272)), edge = lefty ? (x * .5 + .5) * w : w - (x * .5 + .5) * w;
    // beside the picture: on the right above the buttons of a phone, on the left below the numbers
    if (side) { x = (behind ? x < 0 : x > 0) ? X : -X; y = x > 0 && !lefty ? clamp(y, low, max(.45, low)) : lefty && x < 0 ? clamp(y, low, max(.45, low)) : clamp(y, -.34, min(-.12, 1 - 460 / h)); } else y = clamp(y, max(-.45, edge < 135 ? clear(272) : edge < 285 ? clear(250) : -1), 1 - 2 * max(g.tip || this.bar ? 195 : 124, (this.ty || 0) + 64 - 2 * max(0, (x * .5 + .5) * w - (this.tx || 0) - 46)) / h);   // below the pause button, the boss's bar and, on the left, the numbers
    const a = side ? (x > 0 ? -90 : 90) : 0, sx = (x * .5 + .5) * w; this.off = !!note && abs(sx - w / 2) < note.w / 2 + 44 && (.5 - y * .5) * h - 60 < note.b; this.see(this.off ? 0 : 1); if (this.off) return; this.e.style.transform = `translate(${((x * .5 + .5) * w).toFixed(1)}px,${((.5 - y * .5) * h).toFixed(1)}px)`; if (a !== this.a) { this.a = a; this.arrow.style.setProperty('--a', a + 'deg'); }
    // over a round button it would hide the very thing he has to see
    { const c = !side && d < 19 && G.knocks?.some(o => (!o.done || G.time - o.at < .6 /* just hit */) && hypot(o.p.x - p.x, o.p.y - p.y, o.p.z - p.z) < 1.5 /* some move */); if (c !== this.cover) { this.cover = c; this.e.style.visibility = c ? 'hidden' : ''; } }
    const t = d < 3 ? '' : round(d) + ' m'; if (t !== this.said) this.text.textContent = this.said = t;
  }
}
// ---- the map. Seen from above, drawn from what is solid: high is light, low is dark, and every edge has a line. Under a roof only what is below it is drawn. The part that holds him, the goal and the shops near by
const roof = G => { const p = G.hero.pos, V = p.constructor, r = G.ph.ray(new V(p.x, p.y + 1.6, p.z), new V(0, 1, 0), 60, true); return r ? p.y + max(2.4, min(r.d * .8, 14)) : 1e9; };
export function chart(c, G, w, h, big) {
  const g = goalOf(G), H = G.hero.pos, at = g ? g.steps.filter(s => s.at && !s.ok && (!g.tip || s.tip)).map(s => s.at) : [], D = min(2, devicePixelRatio || 1), W = c.width = ceil(w * D), T = c.height = ceil(h * D), ctx = c.getContext('2d'), P = [H, ...at];
  let x0 = min(...P.map(p => p.x)), x1 = max(...P.map(p => p.x)), z0 = min(...P.map(p => p.z)), z1 = max(...P.map(p => p.z)); // room for the pins, which stand above their spot
  const z = (big ? 1.25 : 1) * D, up = (big ? 34 : 30) * z, off = big ? 128 * D : 0 /* the button on the right */, low = 26 * z, s = min((W - off - 44 * z) / max(big ? 90 : 60, x1 - x0), (T - up - low) / max(big ? 60 : 30, z1 - z0)), cx = (x0 + x1) / 2 + off / 2 / s, cz = (z0 + z1) / 2 - (up - low) / 2 / s, X = x => (x - cx) * s + W / 2, Z = z => (z - cz) * s + T / 2;
  // the height of the uppermost thing over every other point of the picture
  const q = big ? 2 : 1, n = ceil(W / q), m = ceil(T / q), A = new Float32Array(n * m).fill(-1e9), L = G.ph.st.X, lid = roof(G), sky = G.place === 'wood' ? 100 : 1e9 /* there everything hangs under a great unseen box */, f = s / q, ox = n / 2 - cx * f, oz = m / 2 - cz * f;
  for (let i = 0; i < L.length; i += 9) {
    const ax = L[i] * f + ox, bx = L[i + 3] * f + ox, dx = L[i + 6] * f + ox, az = L[i + 2] * f + oz, bz = L[i + 5] * f + oz, dz = L[i + 8] * f + oz, ay = L[i + 1], by = L[i + 4], dy = L[i + 7]; if (ay > lid || by > lid || dy > lid) continue;
    if (max(ay, by, dy) > sky && (ay === by && ay === dy || abs((bx - ax) * (dz - az) - (dx - ax) * (bz - az)) < 1e-3)) continue;   // the box: its lid and its walls
    const u0 = max(0, ceil(min(ax, bx, dx) - .5)), u1 = min(n - 1, floor(max(ax, bx, dx) - .5)), v0 = max(0, ceil(min(az, bz, dz) - .5)), v1 = min(m - 1, floor(max(az, bz, dz) - .5)); if (u0 > u1 || v0 > v1) continue; const k = (bx - ax) * (dz - az) - (dx - ax) * (bz - az); if (abs(k) < 1e-6) continue;
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) { const px = u + .5, pz = v + .5, e = ((px - ax) * (dz - az) - (dx - ax) * (pz - az)) / k, r = ((bx - ax) * (pz - az) - (px - ax) * (bz - az)) / k; if (e < -1e-4 || r < -1e-4 || e + r > 1.0001) continue; const y = ay + e * (by - ay) + r * (dy - ay), j = v * n + u; if (y > A[j]) A[j] = y; }
  }
  const I = new ImageData(n, m), B = I.data; for (let v = 0, j = 0; v < m; v++) for (let u = 0; u < n; u++, j++) {
    const y = A[j], o = j * 4, l = u ? A[j - 1] : y, t = v ? A[j - n] : y, void_ = y < -1e8 || y < H.y - 60; let r = 122, e = 168, b = 178; if (!void_) { const d = clamp((y - H.y) / 26, -1, 1), k = d > 0 ? d : d * .8, sl = clamp((y - l + y - t) * .06 * f, -.12, .12); r = 226 + 24 * k; e = 203 + 32 * k; b = 158 + 50 * k; const w = 1 + sl; r *= w; e *= w; b *= w; }
    if (abs(y - l) > 1.6 && u || abs(y - t) > 1.6 && v) { r *= .62; e *= .56; b *= .5; } B[o] = r; B[o + 1] = e; B[o + 2] = b; B[o + 3] = 255;
  }
  const im = document.createElement('canvas'); im.width = n; im.height = m; im.getContext('2d').putImageData(I, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(im, 0, 0, W, T);
  const ink = '#2b1a10', dot = (x, y, r, col) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2.5 * z; ctx.strokeStyle = ink; ctx.stroke(); }, inn = (x, y, r) => x > -r && y > -r && x < W + r && y < T + r;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const o of G.vendors || []) { const x = X(o.p.x), y = Z(o.p.z); if (!inn(x, y, 0)) continue; dot(x, y, 8 * z, NAN); if (big) { ctx.font = `${15 * z}px L`; ctx.lineWidth = 4 * z; ctx.strokeStyle = ink; ctx.strokeText('Nan\'s', x, y + 19 * z); ctx.fillStyle = '#fff6e0'; ctx.fillText('Nan\'s', x, y + 19 * z); } }
  for (const p of at) { const x = X(p.x), y = Z(p.z), r = 9 * z; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - r * .5, y - r, x - r * 1.1, y - r * 1.3, x - r * 1.1, y - r * 2); ctx.arc(x, y - r * 2, r * 1.1, Math.PI, 0); ctx.bezierCurveTo(x + r * 1.1, y - r * 1.3, x + r * .5, y - r, x, y); ctx.fillStyle = GOAL; ctx.fill(); ctx.lineWidth = 2.5 * z; ctx.strokeStyle = ink; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y - r * 2, r * .4, 0, 7); ctx.fillStyle = ink; ctx.fill(); }
  // Hob, and which way he looks
  { const r = 9 * z, a = G.hero.yaw, x = X(H.x), y = Z(H.z), S = sin(a), C = cos(a), at = (f, l) => [x + S * f * r + C * l * r, y + C * f * r - S * l * r]; ctx.beginPath(); ctx.moveTo(...at(1.5, 0)); ctx.lineTo(...at(-1.1, .95)); ctx.lineTo(...at(-.55, 0)); ctx.lineTo(...at(-1.1, -.95)); ctx.closePath(); ctx.fillStyle = '#ef4a24'; ctx.fill(); ctx.lineWidth = 2.5 * z; ctx.strokeStyle = ink; ctx.stroke(); }
}
// on the pause page a small one, which opens the big one, a page of its own
export class Chart {
  constructor(ui) {
    this.ui = ui; this.b = document.createElement('button'); this.b.id = 'pM'; this.b.setAttribute('aria-label', 'Map'); this.b.append(document.createElement('canvas')); this.b.addEventListener('click', () => { ui.snd('ui'); this.open(); });
    const back = () => { ui.snd('ui'); ui.page('pause'); }; document.querySelector('#map .bt').addEventListener('click', back); document.querySelector('#map canvas').addEventListener('click', back);
  }
  // into the page that was just written
  put(G) { this.G = G; document.getElementById('pT').append(this.b); const r = this.b.getBoundingClientRect(); if (r.width) chart(this.b.firstChild, G, r.width, r.height); }
  open() { this.ui.page('map'); const c = document.querySelector('#map canvas'), r = c.getBoundingClientRect(); chart(c, this.G, r.width, r.height, true); }
}
