// The van as the way from place to place: at the van the map opens (film.js), he picks a stop on it, and they fly there. What lies between the places is a clip: a video goes on while the page stands still for the seconds the next place needs
import { FILES, OFF, IN, unfold, veil, beside, facing, nanAt } from './film.js'; import { SPOT, choices, sheen, mayFly, vanFrom, gone } from './trip.js'; import { blob } from '../load.js';
const { sin, cos, hypot, abs, min, max } = Math, $ = i => document.getElementById(i);
// where the stops stand on the drawing (1240 x 697.5): the place, half of the ring round it, its name, and where that is written: middle, width, height. Over it hangs a sign as soon as he can go there; sign: what it says, if not the name
export const SPOTS = { quay: { x: 232, y: 455, w: 62, h: 46, n: 'Pell Quay', at: [235, 515, 170, 44] }, wood: { x: 697, y: 391, w: 100, h: 66, n: 'Tall Acre', at: [700, 468, 154, 42] }, snow: { x: 806, y: 283, w: 53, h: 84, n: 'Whistle Mountain', at: [671, 203, 176, 82], sign: 'Whistle\nMountain' }, cloud: { x: 920, y: 258, w: 70, h: 64, n: 'Fairweather', at: [984, 147, 214, 42] }, city: { x: 1006, y: 345, w: 62, h: 66, n: 'Overmuch', at: [1004, 418, 182, 42] }, /* another planet, with a sheet of its own */ sheen: { x: 1160, y: 105, w: 58, h: 56, n: 'Planet Sheen', at: [1160, 226, 0, 0], sign: 'Sheen', turn: 'sheen' } };
// the same for Sheen's sheet
export const SPOTS2 = { heap: { x: 512, y: 312, w: 78, h: 62, n: 'The Heap', at: [500, 403, 162, 44] }, rust: { x: 580, y: 480, w: 92, h: 50, n: 'The Rust Sea', at: [560, 557, 154, 44], sign: 'Rust Sea' }, twice: { x: 772, y: 410, w: 70, h: 52, n: 'The Twice Works', at: [800, 475, 210, 42], sign: 'Twice Works' }, mint: { x: 762, y: 250, w: 66, h: 48, n: 'Mintwell', at: [775, 309, 150, 42] }, nest: { x: 640, y: 150, w: 58, h: 48, n: 'The Nest', at: [640, 213, 142, 42] }, home: { x: 195, y: 146, w: 118, h: 78, n: 'Back home', at: [195, 244, 0, 0], turn: 'home' } };
// a second place at the same spot has a sign of its own at the edge of the sheet, where it hides no name: its middle, and the pencil line that leads to the spot
export const MORE = { hall: { x: 880, y: 34, n: 'Storage Hall', to: 'M868 76L818 205' }, works: { x: 1090, y: 646, n: 'Clockworks', to: 'M1070 604L1022 448' } };
// the stop a finger on the drawing means: the one whose picture or name is nearest, open or not. reach: how far off it may be
export const nearest = (x, y, reach = 110, L = SPOTS) => { let k = null; for (const i in L) { const s = L[i], d = min(hypot(x - s.x, y - s.y), hypot(x - s.at[0], y - s.at[1])); if (d < reach) { reach = d; k = i; } } return k; };
// the clips: file, and the seconds between which one looks at the van from the side: that shot lasts as long as the next place needs
const CLIPS = { there: ['van_there.mp4', 8.4, 22.4], back: ['van_back.mp4', 4.4, 18.4], east: ['van_east.mp4', 3, 17], west: ['van_west.mp4', 3, 17] };
// Pell Quay lies on another planet; on Muchelm they stay in the air. from, to: places
export const clipOf = (from, to) => { const a = SPOT[from], b = SPOT[to]; return a === b ? null : CLIPS[a === 'quay' || b === 'sheen' || a === 'sheen' && b !== 'quay' ? 'there' : b === 'quay' ? 'back' : SPOTS[b].x > SPOTS[a].x ? 'east' : 'west']; };
// ---- a pencil: a ring that does not quite close, a line of dashes, a cross where they are
const P1 = n => n.toFixed(1), ring = s => { let d = ''; for (let i = 0; i <= 44; i++) { const a = -2 + i / 44 * 6.75, k = 1 + .035 * sin(a * 2.3 + s.x) + i * .0022; d += (i ? 'L' : 'M') + P1(s.x + cos(a) * s.w * k) + ' ' + P1(s.y + sin(a) * s.h * k); } return d; };
const way = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = hypot(dx, dy), mx = a.x + dx * .5, my = a.y + dy * .5 - min(150, l * .3), out = (x, y, s) => hypot((x - s.x) / (s.w + 12), (y - s.y) / (s.h + 12)) > 1, p = []; for (let i = 0; i <= 80; i++) { const t = i / 80, x = (1 - t) ** 2 * a.x + 2 * t * (1 - t) * mx + t * t * b.x, y = (1 - t) ** 2 * a.y + 2 * t * (1 - t) * my + t * t * b.y; if (out(x, y, a) && out(x, y, b)) p.push([x + 1.6 * sin(i * .9), y + 1.6 * cos(i * 1.3)]); } return p; };
export const pencil = (a, b) => { const L = way(a, b), D = []; for (let i = 0; i < L.length; i += 9) { const q = L.slice(i, i + 6); if (q.length > 1) D.push('M' + q.map(p => p.map(P1).join(' ')).join('L')); } return [...D, ring(b)]; };
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---- the clip. It lies over the loading picture; if it can't be played, that one is seen
class Clip {
  constructor(url, a, b) {
    this.a = a; this.b = b; this.ready = this.quick = false; const e = this.el = document.createElement('div'); e.id = 'clip'; e.innerHTML = '<video muted playsinline></video><button class="bt">Skip</button>'; const v = this.v = e.firstChild; v.muted = true; v.src = url; document.body.append(e);
    this.over = new Promise(r => { this.end = () => { if (this.ended) return; this.ended = true; clearInterval(this.tick); r(); }; }); e.lastChild.onclick = () => this.skip(); this.key = q => { if (q.code === 'Enter' || q.code === 'Escape' || q.code === 'Space') { q.preventDefault(); q.stopPropagation(); this.skip(); } }; addEventListener('keydown', this.key, true); this.wake = () => { if (!document.hidden && !this.ended) v.play().catch(() => this.off()); }; document.addEventListener('visibilitychange', this.wake);
    v.onended = () => this.end(); v.onerror = () => this.off(); this.tick = setInterval(() => this.step(), 40); v.play().catch(() => this.off());
  }
  step() { const v = this.v, t = v.currentTime; if (this.quick && this.ready) return this.end(); if (this.quick && t < this.a) v.currentTime = this.a + .05; else if (t > this.a + 1.2 && t < this.b - .3 && this.ready) v.currentTime = this.b + .02; else if (t > this.b - .15 && t < this.b && !this.ready) v.currentTime = this.a + .05; }
  // on to the landing as soon as the place is there
  skip() { this.quick = true; this.el.lastChild.style.display = 'none'; this.step(); }
  off() { this.end(); this.gone(); }
  gone() { if (!this.v) return; clearInterval(this.tick); removeEventListener('keydown', this.key, true); document.removeEventListener('visibilitychange', this.wake); this.v.pause(); URL.revokeObjectURL(this.v.src); this.v.removeAttribute('src'); this.v.load(); this.v = null; this.el.remove(); }
}

// X: what the game lends its scenes (KIT). fly(id): goes to another place
export function vanTrips(X, { fly }) {
  const made = {}, S = { to: null, pen: null, busy: false, clip: null }; let got = {}, near = null;
  const now = G => ({ place: G.place, done: [...G.done], said: [...G.said], at: G.at, open: G.open_ }), some = L => Object.keys(L).length > 0;
  const fetch_ = (from, to) => { const c = clipOf(from, to); if (c) got[c[0]] ??= blob(c[0]).then(b => new Blob([b], { type: 'video/mp4' })).catch(() => null); };
  // ---- picking
  /* the sheet rolls up, then the scene is over */ const roll = () => { X.ui.page(); X.scene.F.roll(() => X.shut()); };
  const page = () => { let e = $('trip'); if (!e) { e = document.createElement('div'); e.id = 'trip'; e.className = 'ov pg'; e.innerHTML = '<svg></svg><div></div><button class="bt go">Back</button>'; e.lastChild.onclick = () => { if (!S.busy) { S.busy = true; X.snd('ui'); roll(); } }; /* on a small screen the stops lie closer than a thumb is wide. Keys and pad press the button itself (detail 0) */ e.addEventListener('click', q => { if (!q.detail || q.target.closest('.stop, .go') || !S.m) return; q.stopPropagation(); const m = S.m, k = nearest((q.clientX - m.x) / m.kx, (q.clientY - m.y) / m.ky, max(110, 40 / m.kx), S.T); if (k) [...e.children[1].children].find(b => b.k === k)?.click(); }, true); document.body.append(e); } return e; };
  const o = X.v(), seat = F => { const C = X.R.cam, W = innerWidth, H = X.R.r.domElement.clientHeight || innerHeight, at = (x, y) => { F.spot(x, y, o).project(C); return [(o.x * .5 + .5) * W, (-o.y * .5 + .5) * H]; }, [x0, y0] = at(0, 0), [x1, y1] = at(1240, 697.5); return { x: x0, y: y0, kx: (x1 - x0) / 1240, ky: (y1 - y0) / 697.5 }; };
  // the stops where the wrinkled paper really has them, still in units of the drawing: the middle, and the box its printed name fills
  const laid = (F, T, m) => { const C = X.R.cam, H = X.R.r.domElement.clientHeight || innerHeight, at = (x, y) => { F.lies(x, y, o).project(C); return [((o.x * .5 + .5) * innerWidth - m.x) / m.kx, ((-o.y * .5 + .5) * H - m.y) / m.ky]; }, L = {};
    for (const k in T) { const s = T[k], [x, y] = at(s.x, s.y), [cx, cy, w, h] = s.at, a = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) { const [u, v] = at(cx + (i / 8 - .5) * w, cy + (j / 4 - .5) * h); a[0] = min(a[0], u); a[1] = min(a[1], v); a[2] = max(a[2], u); a[3] = max(a[3], v); } L[k] = { ...s, x, y, at: [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2, a[2] - a[0], a[3] - a[1]] }; } return L; };
  const show = F => {
    const e = page(), [svg, box] = e.children, m = S.m = seat(F); if (X.ui.pg !== 'trip' || S.sheet !== X.sheet) { S.sheet = X.sheet; e.classList.remove('busy'); const two = S.sheet === 'sheen', here = two ? X.G.place : SPOT[X.G.place], T = S.T = laid(F, two ? SPOTS2 : SPOTS, m); S.busy = false; S.to = null; X.ui.skip(false); X.ui.film(false); X.ui.page('trip'); const a = T[here], C = two ? sheen(now(X.G)) || {} : choices(now(X.G)), D = []; S.on = null;
      /* what he can pick is a sign of the same metal as every other button. A name that is only printed on the paper is none */ const put = (k, id, q, tag, on) => { const b = document.createElement('button'); b.className = 'bt stop' + (tag ? ' tag' : '') + (on ? ' here' : ''); /* keys and pad begin where the story goes on */ b.dataset.k = id; b.q = q; b.k = tag ? null : k; b.textContent = q.sign || q.n; b.onclick = () => pick(k, id); D.push(b); };
      for (const k in C) { const c = C[k], on = c.on === 'to' || c.on === true; if (c.to || c.sheet) put(k, c.to || 'turn', T[k], false, on); if (c.more) put(k, c.more, MORE[c.more], true, c.on === 'more'); if (c.soon) { const b = document.createElement('i'); b.className = 'soon'; b.textContent = 'Coming soon'; b.q = { soon: T[k].at }; D.push(b); } if (on && (c.to || c.sheet)) S.on = T[k]; }
      if (two) put('home', 'turn', T.home, false, false);
      /* where the story goes on he has made a ring before */ svg.innerHTML = `<g>${a ? `<path d="M${a.x - 17} ${a.y - 15}l34 31M${a.x + 16} ${a.y - 17}l-31 34"/>` : ''}${S.on ? `<path d="${ring(S.on)}"/>` : ''}${Object.values(C).map(c => c.more ? `<path style="stroke-width:4;stroke-dasharray:1 9" d="${MORE[c.more].to}"/>` : '').join('')}</g>`; box.replaceChildren(...D); }
    svg.firstChild.setAttribute('transform', `matrix(${m.kx} 0 0 ${m.ky} ${m.x} ${m.y})`); for (const b of box.children) { const s = b.q; if (s.soon) { b.style.cssText = `left:${m.x + s.soon[0] * m.kx}px;top:${m.y + (s.soon[1] + 19) * m.ky + max(11, 15 * m.kx)}px;font-size:${max(9, 17 * m.kx)}px`; continue; } const [x, y, w, h] = s.at || [s.x, s.y, 0, 0], hw = b.offsetWidth / 2 + 6; b.style.cssText = `left:${max(hw, min(innerWidth - hw, m.x + x * m.kx))}px;top:${m.y + (s.at ? y * m.ky : y < 300 ? min(y * m.ky, 56 * m.ky - 18) : max(y * m.ky, 618 * m.ky + 18)) /* off the globe on a small screen */}px;min-width:${(w + 18) * m.kx}px;min-height:${max(32, (h + 10) * m.ky)}px;font-size:${max(13.5, 29 * m.kx)}px`; }
  };
  // the other planet's sheet
  const turn = k => { S.busy = true; X.snd('ui'); X.ui.page(); X.sheet = k; X.scene.F.turn(FILES[k]); };
  const pick = (k, id) => {
    if (S.busy) return; const T = S.T; if (T[k].turn) return turn(T[k].turn); S.busy = true; X.snd('ui'); const g = $('trip').querySelector('svg g'), a = S.sheet === 'sheen' ? T[X.G.place] || T.home : T[SPOT[X.G.place]], b = T[k], D = b === a ? [ring(b)] : pencil(a, b); if (b === S.on && D.length > 1) D.pop(); const n = D.length, old = g.children.length; $('trip').classList.add('busy'); for (const d of D) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); g.append(p); }
    const L = [...g.children].slice(old); let at = 0; L.forEach((p, i) => { const l = p.getTotalLength() + 1, last = i === n - 1 && !(D.length > 1 && b === S.on), t = last ? 430 : 520 / n; p.style.strokeDasharray = l; if (!still()) p.animate([{ strokeDashoffset: l }, { strokeDashoffset: 0 }], { duration: t, delay: at, fill: 'backwards' }); at += last ? t : 650 / n; }); X.snd('scribble'); setTimeout(() => { if (X.scene?.id !== 'van_map' || X.mode !== 'scene') { S.busy = false; return; } S.to = id; roll(); }, at + 350);
  };
  // he leaves the scene for the title page: everything of it goes too
  const whole = F => { if (F) F.tidy = () => { S.to = null; F.end(); veil(0); }; return F; };
  // in a place he has finished he looks at Nan when he gets out, so that he need not search for her
  const out = (G, stage) => { const s = beside(G.ph, stage.vanP, stage.vanYaw, nanAt(G)); if (s) G.hero.put(...s.slice(0, 4)); };
  const greet = G => { const p = G.hero.pos; G.hero.yaw = facing(G.ph, p.x, p.y, p.z, [G.hero.yaw], nanAt(G))[0]; };
  return {
    S, veil, show,
    // is he beside the van, and may he take it? Told to the rules in every picture. p: where the van stands
    watch(G, stage) { const p = stage.vanP, d = hypot(G.hero.pos.x - p.x, G.hero.pos.z - p.z); if (!G.stand && G.park()) { const [x, y, z, a] = G.stand; p.set(x, y, z); stage.vanYaw = a * Math.PI / 180; stage.vanFly = false; } if (d > 25 && !G.fight && (S.look = (S.look || 0) + 1) % 60 === 0 && G.nan()) stage.vends(G); let q; G.trip = d < 9 && !G.fight && mayFly(q = now(G)) && some(q = choices(q)) ? { p } : null; const n = G.trip ? G.place : null; if (n && n !== near) for (const k in q) for (const id of [q[k].to, q[k].more]) if (id) fetch_(n, id); /* he may come out of the van beside it and want to go straight back */ near = n; },
    // may he go back to the van from wherever he is: the place it stands in, or null. Only where nothing is left to do, and in the open city
    from(G) { return !G.fight && (G.done.has('end') || ['city', 'works'].includes(G.place) || G.place === 'ship' && G.hero.st === 'ground' && !G.hero.lock && !G.hero.dead) ? vanFrom(now(G)) : null; },
    // where it is when he can't take it
    gone: G => gone(now(G)),
    // puts him beside it
    beside: out,
    film(id, place) { const F = made[place] ??= {}; return id === 'van_map' ? F.map ??= whole(unfold(X, show)) : id === 'van_off' ? OFF[place] && (F.off ??= whole(OFF[place](X))) : id === 'van_in' ? IN[place] && (F.in ??= whole(IN[place](X))) : null; },
    // what comes after each of the scenes
    over: { van_map() { $('trip')?.classList.remove('busy'); S.busy = false; X.ui.page(); if (!S.to) X.music('calm'); else if (SPOT[S.to] === SPOT[X.G.place]) { const k = S.to; S.to = null; fly(k); } else if (OFF[X.G.place]) X.play('van_off', true); else { const k = S.to; S.to = null; fly(k); } }, van_off() { const k = S.to; S.to = null; fly(k); }, van_in() { const G = X.G; if (['snow', 'cloud', 'city'].includes(G.place) && nanAt(G)) out(G, X.stage); else greet(G); X.begin(); X.store(); } },
    // the clip from one place to the other, if it is here in time
    async clip(from, to) { const c = clipOf(from, to); if (!c) return null; fetch_(from, to); const b = await Promise.race([got[c[0]], new Promise(r => setTimeout(r, 1500))]); got = {}; if (!b) return null; const q = new Clip(URL.createObjectURL(b), c[1], c[2]); return { async done(ready) { ready.then(() => { q.ready = true; }); await ready; await q.over; }, off() { q.gone(); } }; },
    // Esc on the map: out of the van again
    esc() { if (X.scene?.id !== 'van_map' || X.ui.pg !== 'trip') return false; $('trip').lastChild.click(); return true; },
  };
}
