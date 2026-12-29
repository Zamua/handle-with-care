// The van as the way from place to place: at the van he gets in, the map opens (film.js), he picks a stop on it, and they fly there. What lies between the places is a clip: a video goes on while the page stands still for the seconds the next place needs
import { OFF, IN, unfold, veil } from './film.js'; import { STOPS, flies, mayFly } from './trip.js'; import { blob } from '../load.js';
const { sin, cos, hypot, abs, min, max } = Math, $ = i => document.getElementById(i);
// where the stops stand on the drawing (1240 x 697.5): the place, half of the ring round it, and its name
export const SPOTS = { quay: { x: 232, y: 455, w: 62, h: 46, n: 'Pell Quay' }, wood: { x: 697, y: 391, w: 100, h: 66, n: 'Tall Acre' } };
// the clips: file, and the seconds between which one looks at the van from the side: that shot lasts as long as the next place needs
export const CLIPS = { 'quay wood': ['van_there.mp4', 8.4, 22.4], 'wood quay': ['van_back.mp4', 4.4, 18.4] };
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

// X: what the game lends its scenes (KIT). fly(id): goes to another place. been(id): has he been there
export function vanTrips(X, { fly, been }) {
  const made = {}, S = { to: null, pen: null, busy: false, clip: null }; let got = {}, near = null;
  const fetch_ = from => { const to = STOPS.find(k => flies(from, k)), c = CLIPS[`${from} ${to}`]; if (c) got[c[0]] ??= blob(c[0]).then(b => new Blob([b], { type: 'video/mp4' })).catch(() => null); };
  // ---- picking
  const page = () => { let e = $('trip'); if (!e) { e = document.createElement('div'); e.id = 'trip'; e.className = 'ov pg'; e.innerHTML = '<svg></svg><div></div><button class="bt go">Back</button>'; e.lastChild.onclick = () => { if (!S.busy) { X.snd('ui'); X.shut(); } }; document.body.append(e); } return e; };
  const o = X.v(), seat = F => { const C = X.R.cam, W = innerWidth, H = X.R.r.domElement.clientHeight || innerHeight, at = (x, y) => { F.spot(x, y, o).project(C); return [(o.x * .5 + .5) * W, (-o.y * .5 + .5) * H]; }, [x0, y0] = at(0, 0), [x1, y1] = at(1240, 697.5); return { x: x0, y: y0, kx: (x1 - x0) / 1240, ky: (y1 - y0) / 697.5 }; };
  const show = F => {
    const e = page(), here = X.G.place, [svg, box] = e.children, L = STOPS.filter(k => k !== here && been(k)); if (X.ui.pg !== 'trip') { S.busy = false; S.to = null; X.ui.skip(false); X.ui.film(false); X.ui.page('trip'); const a = SPOTS[here]; svg.innerHTML = `<g><path d="M${a.x - 17} ${a.y - 15}l34 31M${a.x + 16} ${a.y - 17}l-31 34"/></g>`; box.replaceChildren(...L.map(k => { const b = document.createElement('button'); b.className = 'stop'; b.dataset.k = k; b.setAttribute('aria-label', SPOTS[k].n); b.onclick = () => pick(k); return b; })); }
    const m = seat(F); svg.firstChild.setAttribute('transform', `matrix(${m.kx} 0 0 ${m.ky} ${m.x} ${m.y})`); for (const b of box.children) { const s = SPOTS[b.dataset.k]; const w = s.w * 2 * m.kx, h = (s.h * 2 + 46) * m.ky, W = max(64, w), T = max(64, h); /* never too small for a thumb */ b.style.cssText = `left:${m.x + s.x * m.kx - W / 2}px;top:${m.y + (s.y - s.h) * m.ky - (T - h) / 2}px;width:${W}px;height:${T}px`; }
  };
  const pick = k => {
    if (S.busy) return; S.busy = true; X.snd('ui'); const g = $('trip').querySelector('svg g'), D = pencil(SPOTS[X.G.place], SPOTS[k]), n = D.length; $('trip').classList.add('busy'); for (const d of D) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); g.append(p); }
    const L = [...g.children].slice(1); let at = 0; L.forEach((p, i) => { const l = p.getTotalLength() + 1, last = i === n - 1, t = last ? 430 : 520 / n; p.style.strokeDasharray = l; if (!still()) p.animate([{ strokeDashoffset: l }, { strokeDashoffset: 0 }], { duration: t, delay: at, fill: 'backwards' }); at += last ? t : 650 / n; }); X.snd('scribble'); setTimeout(() => { if (X.scene?.id !== 'van_map' || X.mode !== 'scene') { S.busy = false; return; } S.to = k; X.shut(); }, at + 350);
  };
  // he leaves the scene for the title page: everything of it goes too
  const whole = F => { if (F) F.tidy = () => { S.to = null; F.end(); veil(0); }; return F; };
  return {
    S, veil,
    // is he beside the van, and may he take it? Told to the rules in every picture. p: where the van stands
    watch(G, stage) { const p = stage.vanP, d = hypot(G.hero.pos.x - p.x, G.hero.pos.z - p.z); G.trip = d < 9 && mayFly(G.place, G.done, G.at) && STOPS.some(k => k !== G.place && been(k)) ? { p } : null; const n = G.trip ? G.place : null; if (n && n !== near) fetch_(n); /* he may come out of the van beside it and want to go straight back */ near = n; },
    ahead: fetch_,
    film(id, place) { const F = made[place] ??= {}; return id === 'van_map' ? F.map ??= whole(unfold(X, show)) : id === 'van_off' ? OFF[place] && (F.off ??= whole(OFF[place](X))) : id === 'van_in' ? IN[place] && (F.in ??= whole(IN[place](X))) : null; },
    // what comes after each of the scenes
    over: { van_map() { $('trip')?.classList.remove('busy'); S.busy = false; X.ui.page(); if (S.to) X.play('van_off', true); else X.music('calm'); }, van_off() { const k = S.to; S.to = null; fly(k); }, van_in() { X.begin(); X.store(); } },
    // the clip from one place to the other, if it is here in time
    async clip(from, to) { const c = CLIPS[`${from} ${to}`]; if (!c) return null; fetch_(from); const b = await Promise.race([got[c[0]], new Promise(r => setTimeout(r, 1500))]); got = {}; if (!b) return null; const q = new Clip(URL.createObjectURL(b), c[1], c[2]); return { async done(ready) { ready.then(() => { q.ready = true; }); await ready; await q.over; }, off() { q.gone(); } }; },
    // Esc on the map: out of the van again
    esc() { if (X.scene?.id !== 'van_map' || X.ui.pg !== 'trip') return false; $('trip').lastChild.click(); return true; },
  };
}
