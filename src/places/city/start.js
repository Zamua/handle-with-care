// The opening: the garden on the roof, Dot who lends her board, the three parts of the clock on the screen, and the cake shop whose table is a wheel
import * as THREE from 'three'; import { Mover } from '../../sim/phys.js';  import { Snail, Person } from '../cloud_look.js'; import { WHO, NAMES, TALK } from './start_story.js'; import films from './start_film.js'; import { wishes } from './wishes.js'; import { Pin, free } from '../../pin.js';
const V3 = THREE.Vector3, { sin, cos, min, max, hypot, PI, abs } = Math, sm = t => t * t * (3 - 2 * t), RAD = PI / 180;
export const PIECES = ['wheel', 'pendulum', 'hand'], met = G => G.done.has('met:dot'), got = (G, id) => G.done.has('part:' + id), count = G => PIECES.filter(p => got(G, p)).length;
// one piece after the other: this one may be begun. What an older game began out of turn goes on (park.js, sign.js)
export const due = (G, id) => met(G) && PIECES.slice(0, PIECES.indexOf(id)).every(p => got(G, p));
// where to go now: before Dot to her, then to each part he hasn't got, then to the clock
export const goals = G => { const L = G.city?.goals || {}; return G.tower?.war ? G.tower.war.mode === 'chase' ? ['tower'] : [] : !met(G) ? ['dot'] : count(G) < 3 ? PIECES.filter(p => !got(G, p) && L[p]).slice(0, 1) : G.done.has('beat') || G.done.has('tower:in') ? [] : ['tower'].filter(p => L[p]); };
// the table on its way down from the roof: up over the edge, then under its sunshade to the pavement. t: 0 to FLY seconds
const FLY = 11; export function sail(e, t, o = new V3()) { const [x0, y0, z0] = e.roof, [x1, y1, z1] = e.land, u = min(1, t / 2.2), w = min(1, max(0, (t - 1.7) / (FLY - 1.7))), k = sm(w), g = max(0, (w - .24) / .76), d = g * .55 + sm(g) * .45; o.set(x0 + (x1 - x0) * k + sin(w * 9) * 1.1 * (1 - w) * w * 3, y0 + 2.0 * sm(u) + (y1 - y0 - 2.0) * d, z0 + (z1 - z0) * sm(min(1, w * 3.2)) - 3.6 * sm(min(1, w * 3.2)) * (1 - sm(max(0, w * 2 - 1)))); return o; }
const part = {
  id: 'start', who: WHO, names: NAMES, talk: TALK, near: {}, films,
  ent(G, e) {
    if (e.k !== 'cakes') return false; const S = G.city, m = new Mover('c:table', 2.7, 1.0, 2.7, 11), w = new Mover('c:wheel', 2.9, 1.05, 2.9, 11), D = G.done.has('c6:table'), p = D ? e.land : e.roof; S.cakes = { e, m, w, st: D ? 'down' : 'roof', t: 0, wheel: !got(G, 'wheel'), again: 0 };
    m.pos.set(p[0], p[1] + 1.0, p[2]); w.pos.set(e.p[0], e.p[1] + 1.05, e.p[2]); w.on = S.cakes.wheel; G.ph.movers.push(m, w); (S.keep ??= []).push({ x: e.p[0], z: e.p[2], r: 1.9 }, { x: e.land[0], z: e.land[2], r: 1.9 }); return true;
  },
  before(G, dt, I) {
    const S = G.city, H = G.hero, p = H.pos, D = S.goals?.dot, free = !H.dead && !H.lock && !H.lost && !G.fight; if (!D) return;
    if (!met(G)) { if (!S.asked && free && H.st === 'ground' && abs(p.y - D.y) < 2 && hypot(p.x - D.x, p.z - D.z) < 9) { S.asked = true; G.emit('meet', {}); } return; }
    const C = S.cakes; if (!C) return; const { e, m } = C, c = e.crumb, by = abs(p.y - c[1]) < 2.5 && hypot(p.x - c[0], p.z - c[2]) < 6.5;
    if (C.st === 'roof') {
      if (by && free) { if (!G.done.has('c6:asked')) { G.done.add('c6:asked'); C.again = G.time + 45; G.emit('talk6', { id: 'c6_cafe' }); } else if (G.time > C.again) { C.again = G.time + 60; G.emit('talk6', { id: 'c6_again' }); } }
      const d = hypot(p.x - m.pos.x, p.z - m.pos.z), up = abs(p.y - e.roof[1]) < 2; if (G.done.has('c6:asked') && up && free && !H.seat) { if (d < 9 && !G.said.has('c6_table')) { G.said.add('c6_table'); G.emit('talk6', { id: 'c6_table' }); } if (d < 3.1) { const face = sin(H.yaw) * (m.pos.x - p.x) + cos(H.yaw) * (m.pos.z - p.z) > 0; if (!G.near) G.near = { k: 'part', say: 'Push', i: 'push', p: m.pos }; if (I.act || H.m && !H.m.slam && face && H.m.t > .1) { I.act = false; C.st = 'fly'; C.t = 0; C.hop = G.near = null; G.emit('push6', { p: m.pos.clone() }); } } }
    } else if (C.st === 'fly') { const o = m.pos.clone(); C.t += dt; sail(e, C.t, m.pos); m.pos.y += 1.0; m.vel.copy(m.pos).sub(o).divideScalar(max(dt, 1e-3)); if (C.t >= FLY) { m.vel.set(0, 0, 0); C.st = 'down'; G.done.add('c6:table'); G.emit('land6', { p: m.pos.clone() }); } }
    if (C.st === 'down' && C.wheel && by && free) { C.wheel = C.w.on = false; G.emit('talk6', { id: 'c6_thanks' }); G.done.add('part:wheel'); G.emit('part', { id: 'wheel', p: new V3(...e.p).setY(e.p[1] + 1) }); }
  },
};
// ---------------------------------------------------------------- how it looks. Only for a page
const SVG = {
  wheel: '<circle cx="16" cy="16" r="8.5" fill="none" stroke-width="4"/><circle cx="16" cy="16" r="2.6"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M16 1.5v5" stroke-width="4.4" transform="rotate(${a} 16 16)"/>`).join(''),
  pendulum: '<path d="M16 2v18" stroke-width="3"/><circle cx="16" cy="23" r="6.6"/><path d="M10 2.6h12" stroke-width="3.4"/>', hand: '<path d="M16 1l5 9-3 1v13h-4V11l-3-1z"/><circle cx="16" cy="26" r="4.6"/>',
  tower: '<path d="M8 31V14h16v17zM6 14L16 2l10 12z"/><circle cx="16" cy="19" r="4.4" fill="#22303f"/>', dot: '<path d="M3 8h26v17H3z"/><path d="M4 9l12 9 12-9" fill="none" stroke="#22303f" stroke-width="2.6"/>',
  favor: '<path d="M3 15h26c0 8-5 13-13 13S3 23 3 15z"/><path d="M11 11c-2-3 2-4 0-8M17 11c-2-3 2-4 0-8M23 11c-2-3 2-4 0-8" fill="none" stroke-width="2.4"/>', ask: '<path d="M16 28C6 20 3 15 3 10.5a6.5 6.5 0 0 1 13-1 6.5 6.5 0 0 1 13 1C29 15 26 20 16 28z"/>',
}, icon = (id, c) => `<svg viewBox="0 0 32 32" fill="${c}" stroke="${c}" stroke-linecap="round">${SVG[id]}</svg>`;
function screen() {
  const box = document.createElement('div'), row = document.createElement('div'), tags = {}; box.id = 'c6'; const css = document.createElement('style'); css.textContent = `#c6{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .3s;z-index:4}body.play #c6{opacity:1}#c6r{display:flex;gap:5px}#c6r i{width:34px;height:34px;padding:5px;border-radius:9px;background:rgba(9,24,42,.62);box-shadow:inset 0 0 0 2px rgba(255,255,255,.18);transition:transform .5s cubic-bezier(.3,1.8,.5,1),background .3s}#c6r i.on{background:#7a3f12;box-shadow:inset 0 0 0 2px #ffc93c}#c6r i.pop{transform:scale(1.9)}#c6 svg,#c6r svg{display:block;width:100%;height:100%}#c6 .g{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px;padding:6px;border-radius:50%;background:rgba(9,24,42,.66);box-shadow:0 0 0 2px #ffc93c;transition:opacity .25s}#c6 .g.f{box-shadow:0 0 0 2px #62d08a}#c6 .g b{position:absolute;left:-20px;right:-20px;top:36px;text-align:center;font-family:L;font-weight:400;font-size:17px;line-height:1;color:#fff6e0;text-shadow:var(--ol)}`;
  row.id = 'c6r'; row.innerHTML = PIECES.map(p => `<i data-p="${p}"></i>`).join(''); box.append(css); document.body.append(box); document.getElementById('tl').append(row); let was = '';
  return { box, set(G) { const on = met(G) && !G.done.has('beat'), k = on + PIECES.map(p => +got(G, p)).join(''); if (k === was) return; was = k; row.style.display = on ? 'flex' : 'none'; for (const i of row.children) { const y = got(G, i.dataset.p); i.className = y ? 'on' : ''; i.innerHTML = icon(i.dataset.p, y ? '#ffd23c' : 'rgba(255,255,255,.42)'); } },
    pop(id) { const i = [...row.children].find(i => i.dataset.p === id); if (!i) return; i.classList.add('pop'); setTimeout(() => i.classList.remove('pop'), 650); }, tag(id) { let e = tags[id]; if (!e) { e = tags[id] = document.createElement('div'); e.className = 'g'; e.style.opacity = 0; const o = id.startsWith('favor'); if (o) e.classList.add('f'); e.innerHTML = icon(o ? id.slice(6) === 'soup' ? 'favor' : 'ask' : id, o ? '#7be3a0' : '#ffd23c') + '<b></b>'; box.append(e); } return e; }, tags, gone() { box.remove(); row.remove(); } };
}
part.make = X => {
  const { R, snd, v, rnd } = X, a = v(), b = v(), q = new THREE.Quaternion(), M = new THREE.Matrix4(), E = new THREE.Euler(0, 0, 0, 'YXZ'), UP = v(0, 1, 0), sz = v(), UI = screen(), pins = {}, W = Object.fromEntries(['part_wheel', 'c_foot', 'c_table', 'c_shade', 'c_balloon'].map(n => [n, new X.Gear(R, n, 2)])), S = { fly: null, bal: null, dot: null, T: 0 };
  const dot = new Snail(X, 'dot', .62), crumb = new Person(X, 'singer', 'crumb', v(0, 0, 0), 0, [1, .55, .72, .30]); dot.P.u.uTint.value.set(.20, .75, 1, .34);
  const put = (g, x, y, z, yaw = 0, s = 1, tip = 0, roll = 0, sy = s) => W[g].add(M.compose(a.set(x, y, z), q.setFromEuler(E.set(tip, yaw, roll)), sz.set(s, sy, s))), clear = () => { S.fly = S.bal = S.dot = null; S.gone = false; };
  return {
    who: { dot: o => dot.head(o), crumb: o => crumb.head(o).add(b.set(0, .05, 0)) }, S, reset: clear, leave() { UI.gone(); dot.dispose(); crumb.dispose(); for (const k in W) W[k].dispose(); },
    go: { balloon(p) { S.bal = p; }, drift() { S.off = { t: 0, p: S.bal.clone() }; }, dot(p, yaw) { S.dot = p && { p, yaw }; } },
    over: { arrive() { clear(); S.off = null; X.hob.on = true; X.G.quiet = false; const c = X.G.checks.find(c => c.id === 'roof'); X.G.hero.put(c.p.x, c.p.y + .05, c.p.z, c.yaw); X.begin?.(); }, c6dot() { const G = X.G; clear(); G.done.add('met:dot'); X.store(); X.hob.on = true; G.hero.lock = false; { const g = G.city.goals.dot; G.hero.put(g.x - 4.7, g.y + .05, g.z + 2.3, 1.45); X.cam.snap?.(G.hero, 1.45); } X.play_('calm'); document.body.classList.add('play'); } },
    on: {
      meet() { X.play('c6dot'); }, talk6({ id }) { X.say(id); }, push6({ p }) { snd('whoosh', p); snd('show_flap', p); X.cam.hit(.15); }, land6({ p }) { snd('land', p, .8); X.fx.puff(a.copy(p).setY(p.y - .95), 14, '#cfc4b0', .5, 4, .7); X.store(); },
      part({ id, p }) { X.audio.sting('won'); snd('reveal'); if (p) S.fly = { id, p: p.clone(), t: 0 }; UI.pop(id); X.hob.play('cheer', 1.6); X.hob.clock.set('happy', 3); X.store(); X.say('c6_n' + count(X.G)); },
    },
    tick(dt, G) {
      const C = G.city, H = G.hero.pos, T = S.T += dt, sc = X.mode === 'scene', cam = R.cam.position; for (const k in W) W[k].begin(); UI.set(G);
      // Dot beside her board, till he has gone off with it. Later one meets her now and then on her other one
      const D = C.goals?.dot, n = D && G.other?.find(e => e.k === 'npc' && e.id === 'dot'); if (n) { const m = met(G); let on = false; if (S.dot) { dot.p.copy(S.dot.p); dot.yaw = S.dot.yaw; on = true; } else if (!S.gone) { on = hypot(H.x - D.x, H.z - D.z) < 70 && abs(H.y - D.y) < 40; dot.p.set(...n.p); dot.yaw = n.a * RAD; if (m && hypot(H.x - D.x, H.z - D.z) > 45) S.gone = true; } dot.step(dt, on); }
      const c = C.cakes; if (c) {
        const { e, m } = c, far = hypot(cam.x - e.p[0], cam.z - e.p[2]) > 120; if (c.wheel && !far) { put('c_foot', ...e.p); put('part_wheel', e.p[0], e.p[1] + .98, e.p[2], .3); }
        if (!far) { const f = c.st === 'fly', w = f ? min(1, c.t / .5) : c.st === 'down' ? 1 : .0, o = w < 1 ? w * w * (3 - 2 * w) : 1, sw = f ? sin(c.t * 1.9) * .10 : 0, y = m.pos.y - 1.0; put('c_table', m.pos.x, y, m.pos.z, 0, 1, sw, sw * .7); const k = .13 + .87 * o; put('c_shade', m.pos.x + sw * 2.0, y + 3.48 + .55 * (1 - o), m.pos.z + sw * 2.4, T * (f ? .5 : 0), k, sw, sw * .7, 1 + (1 - o) * .9); if (f && Math.random() < dt * 9) X.fx.puff(a.set(m.pos.x + rnd(-1, 1), y, m.pos.z + rnd(-1, 1)), 1, '#ffffff', .25, 1, .5, .2); }
        const on = !far && hypot(H.x - e.crumb[0], H.z - e.crumb[2]) < 60; if (!crumb.set) { crumb.put(e.crumb[0], e.crumb[1], e.crumb[2], e.crumb[3] * RAD); crumb.set = true; } crumb.step(dt, on);
      }
      // a part on its way into his bag
      if (S.fly) { const f = S.fly, k = min(1, (f.t += dt) / 1.5), g = W['part_' + f.id]; X.who('hob', b); if (g) { const y = sm(min(1, k * 1.6)), s = sm(max(0, k * 2.2 - 1.2)); a.set(f.p.x + (b.x - f.p.x) * s, f.p.y + 1.7 * y + (b.y - f.p.y - 1.7) * s, f.p.z + (b.z - f.p.z) * s); X.fx.lamp?.(a, '#ffc84a', 5, 1.2, .05); if (Math.random() < dt * 40) X.fx.p({ x: a.x + rnd(-1, 1), y: a.y + rnd(-.5, .5), z: a.z + rnd(-1, 1), vy: .5, life: .6, s0: .12, s1: 0, c: [1, .8, .35], k: 4, kind: 3 }); put('part_' + f.id, a.x, a.y, a.z, f.t * 5, 1 - s * .93, k * 1.2); } if (k >= 1) S.fly = null; }
      if (S.off) { const o = S.off, t = o.t += dt; put('c_balloon', o.p.x - t * .8 - t * t * .10, o.p.y + t * .5 + t * t * .16, o.p.z + t * .5, .5, 1, sin(T * .9) * .03, sin(T * .7) * .03); if (t > 26) S.off = null; } else if (S.bal) put('c_balloon', S.bal.x, S.bal.y, S.bal.z, .5, 1, sin(T * .9) * .02, sin(T * .7) * .025);
      for (const k in W) W[k].end();
      // a small tag for each place he may want to go to. At the edge of the picture if it lies to the side or behind
      const L = sc || !C.goals || G.grabs && G.near?.i === 'pull' /* its words stand there */ ? [] : goals(G), F = {}; { /* what somebody asked him for last, at its nearest spot. The one thing at a time, or the picture is full of tags */ const w = !sc && !G.fight && !(G.grabs && G.near?.i === 'pull') && wishes(G)[0]; if (w && w.at.length) { const id = 'favor-' + w.id; const k = p => hypot(p.x - H.x, p.z - H.z) * (p === UI.held ? .7 : 1); F[id] = UI.held = w.at.reduce((a, p) => k(p) < k(a) ? p : a); L.push(id); } } for (const id in UI.tags) if (!L.includes(id)) UI.tags[id].style.opacity = 0;
      for (const id in pins) if (!L.includes(id)) pins[id].hide(); const w = innerWidth, h = innerHeight, R0 = L.length && (UI.look = (UI.look || 0) - dt) <= 0; if (R0) { UI.look = .25; UI.ty = document.getElementById('tl').getBoundingClientRect().bottom; } const E = L.length && free(w, h, UI.ty);
      for (const id of L) { const g = F[id] || C.goals[id], el = UI.tag(id), d = hypot(g.x - cam.x, g.z - cam.z), o = el.pin = pins[id] ??= new Pin, y = o.step(dt, R.cam, b.set(g.x, g.y + 2.9, g.z), w, h, E); const m = Math.round(hypot(g.x - H.x, g.y - H.y, g.z - H.z) / 5) * 5; if (el.m !== m) { el.m = m; el.lastChild.textContent = m + ' m'; }
        o.close = d < (o.close ? 9 : 7); el.style.opacity = o.close ? 0 : .92; el.style.transform = `translate(${y.x.toFixed(1)}px,${y.y.toFixed(1)}px) scale(${F[id] ? 1 : (1 - .2 * min(1, max(0, d / 60 - 2))).toFixed(3)})`; }
    },
  };
};
export default part;
