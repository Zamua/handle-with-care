// Beaten bosses once more, harder: Nan asks to hear about one, Dennis tells it, and it gets bigger every time. A bout is a game of its own (G.bout). The save of the story lies aside meanwhile and gets only what is kept in `book`, and what his weapons have learned.
// No picture in here: the pages are in ../bouts.js, the looks in ../gfx/looks.js, the test is dev/bouts.mjs
import { ARMS } from './arms.js'; const { min, max, round } = Math;
// at: how the place's save looks when the fight begins. hp: how tough he is (`tough` in the places), was: how much health Hob has there in the story, so that a blow means as much to him now. sec: the time to beat. gun: the weapon he has to be beaten with alone
export const BOUTS = {
  foreman: { place: 'quay', name: 'The Foreman', zone: 'light', at: { check: 'light' }, hp: 2.0, was: 70, sec: 85, gun: 'horn' },
  night: { place: 'wood', name: 'The Night Foreman', zone: 'top', at: { check: 'top' }, hp: 2.6, was: 90, sec: 105, gun: 'paint' },
  stacker: { place: 'hall', name: 'The Stacker', zone: 'door', at: { check: 'door' }, hp: 3, was: 110, sec: 75, gun: 'cables' },
  plough: { place: 'snow', name: 'The Big Plough', zone: 'top', at: { check: 'top' }, hp: 3.1, was: 120, sec: 65, gun: 'flat' },
  auction: { place: 'cloud', name: 'The Auctioneer', zone: 'stage', at: { check: 'stage', done: ['z:deck', 'z:back'] }, hp: 3.4, was: 130, sec: 70, gun: 'piano' },
  tow: { place: 'city', name: 'The Tow Truck', zone: 'tower', at: { check: 'tower-boss', done: ['met:dot', 'part:wheel', 'part:pendulum', 'part:hand', 'd:clock-wheel', 'd:clock-pendulum', 'd:clock-hand', 'struck', 'towed'] }, hp: 3.5, was: 140, sec: 90, gun: 'lamp' },
  sergeant: { place: 'works', name: 'The Sergeant', zone: 'boss', at: { check: '', done: ['r:dial'] }, put: [0, 136.1, 774, 0], hp: 3.4, was: 150, sec: 90, gun: 'cuckoo' },
  duo: { place: 'home', name: 'The Two Foremen', zone: 'yard', at: { check: 'lane', done: ['lit:harbour', 'lit:market', 'lit:front', 'lit:hill', 'net'] }, hp: 3.4, was: 160, sec: 90, gun: 'toast' },
  stowe: { place: 'ship', name: 'Mr Stowe', zone: 'boss', at: { check: 'door', done: ['d:out', 'house', 'ball'] }, hp: 3.6, was: 160, sec: 105, gun: 'tacker' },
  engine: { place: 'dawn', name: 'The Engine', zone: 'bay', at: { check: 'bay', done: ['lit:market', 'lit:hill', 'lit:rock', 'z:market', 'z:hill', 'z:rock', 'one', 'chased'] }, hp: 3.8, was: 160, sec: 150, gun: 'horn' },
};
export const IDS = Object.keys(BOUTS);
// a bit harder, no more: a blow takes this much more than in the story, and the boss does everything this much faster
export const HARDER = { blow: 1.3, brisk: 1.1 };
// what there is to do with every boss, and the piece of his look that Hob gets for it
export const FEATS = [
  { k: 'win', piece: 'coat', text: () => 'Win a rematch' },
  { k: 'bare', piece: 'crank', text: () => 'No guns' },
  { k: 'gun', piece: 'guns', text: b => 'Only gun: ' + ARMS[b.gun].name },
  { k: 'fast', piece: 'board', text: b => 'Under ' + clock(b.sec) },
  { k: 'clean', piece: 'dennis', text: () => 'No damage' },
];
export const PIECES = FEATS.map(f => f.piece);
export const clock = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const fine = s => clock(s) + '.' + (Math.floor(s * 10 + 1e-6) % 10);
// ---- which ones he has beaten in the story. q: a save
const over = (q, id) => ((q?.place === id ? q.done : q?.at?.[id]?.done) || []).some(k => k === 'beat' || k === 'end' || k === 'again');
export const beaten = q => IDS.filter(id => over(q, BOUTS[id].place));
// ---- the save a bout begins with: his weapons, full, and nothing that has to do with the story
export function boutSave(q, id) {
  const b = BOUTS[id], arms = {}; for (const [k, w] of Object.entries(q.arms || {})) if (ARMS[k]) arms[k] = { lvl: w.lvl, xp: w.xp, up: [...(w.up || [0, 0, 0])], ammo: 1e4 }; // only these: whatever a gun still waits for in the story stays there, he begins with all of them ready
  return { bout: id, place: b.place, check: b.at.check, done: [...(b.at.done || []), 'paid:' + b.zone], said: [...new Set([...(q.said || []).filter(k => k.startsWith('t:')), ...ONCE])], gone: [], lost: [...(q.lost || [])], open: [], at: {}, arms, cur: arms[q.cur] ? q.cur : Object.keys(arms)[0] || null, wrench: q.wrench ? { ...q.wrench } : undefined, suit: q.suit || [], parts: q.parts || [], lvl: q.lvl, xp: q.xp, money: 0, solder: 0 };
}
const ONCE = ['t:engine', 't:hot', 't:boom', 't:solder', 't:ten', 'locks'];
export class Bout {
  constructor(id, tries = 1) { Object.assign(this, { id, b: BOUTS[id], tries, t: 0, hurt: 0, hits: 0, guns: new Set(), on: false, won: false, out: 0 }); }
  // the game it is fought in: called at the end of Game's constructor
  static dress(G) { const b = BOUTS[G.bout]; if (!b) return; G.tough = b.hp; G.hard = 1; G.harm = HARDER.blow / 1.25 * max(1, G.hero.hpMax / b.was); G.brisk = HARDER.brisk; G.vendors.length = 0; G.sells = null; for (const k in G.arms) G.arms[k].ammo = min(G.arms[k].ammo, G.capOf(k)); }
  begin(G) { this.on = true; this.hp = G.hero.hp; this.shots = G.stats.shots; }
  // once a picture, after the game's own step
  step(G, dt) {
    if (!this.on || this.won) return; this.t += dt; const H = G.hero, d = this.hp - H.hp; if (d > 0) { this.hurt += d / H.hpMax * 100; this.hits++; } this.hp = H.hp; if (G.stats.shots !== this.shots) { this.shots = G.stats.shots; this.guns.add(G.cur); }
    if (Bout.done(G)) { this.won = true; this.sum = { t: round(this.t * 10) / 10, d: round(this.hurt), h: this.hits, guns: [...this.guns] }; }
  }
  // the last boss but one is not beaten, he has nothing left to take off
  static done(G) { return G.done.has('beat') || G.bout === 'stowe' && !!G.ship?.stowe?.bare; }
}
// ---- what he did, by the numbers of a bout
export function feats(id, s) { const b = BOUTS[id]; return FEATS.map(f => f.k).filter(k => k === 'win' || k === 'bare' && !s.guns.length || k === 'gun' && s.guns.length === 1 && s.guns[0] === b.gun || k === 'fast' && s.t < b.sec || k === 'clean' && !s.h); }
// ---- the book: { boss: { n: how often beaten, t: best time, d: least damage, f: what he has done } }
export function enter(book, id, s) { const o = book[id] || { n: 0, f: [] }, all = feats(id, s), fresh = all.filter(k => !o.f.includes(k)); book[id] = { n: o.n + 1, t: min(o.t ?? 1e9, s.t), d: min(o.d ?? 1e9, s.d), f: [...o.f, ...fresh] }; return { fresh, time: o.t === undefined || s.t < o.t, least: o.d === undefined || s.d < o.d, was: o.n ? o : null }; }
export const has = (book, id, piece) => !!book?.[id]?.f.includes(FEATS.find(f => f.piece === piece)?.k);
export const count = book => IDS.reduce((n, id) => n + (book?.[id]?.f.length || 0), 0);
// what his weapons, his wrench and he himself have learned in a bout goes into the save of the story, whatever became of the bout
export function learned(q, G) { const more = (o, w) => w.lvl > o.lvl || w.lvl === o.lvl && w.xp > o.xp; for (const [k, w] of Object.entries(G.arms)) { const o = q.arms[k]; if (o && more(o, w)) { if (w.lvl > o.lvl && !ARMS[k].rare) o.ammo = w.ammo; o.lvl = w.lvl; o.xp = w.xp; } } if (!q.wrench || more(q.wrench, G.wrench)) q.wrench = { ...G.wrench }; if (more(q, G)) { q.lvl = G.lvl; q.xp = G.xp; } return q; }
// ---- in the save
const num = (v, hi) => typeof v === 'number' && isFinite(v) && v >= 0 ? min(hi, v) : undefined;
export function bookFrom(raw) { const r = {}; if (raw && typeof raw === 'object') for (const id of IDS) { const o = raw[id]; if (!o || typeof o !== 'object') continue; const f = FEATS.map(f => f.k).filter(k => Array.isArray(o.f) && o.f.includes(k)); if (f.length) r[id] = { n: num(o.n, 1e6) || 1, t: num(o.t, 1e5) ?? 1e5, d: num(o.d, 1e5) ?? 1e5, f }; } return r; }
export function wearFrom(raw, book) { const r = {}; if (raw && typeof raw === 'object') for (const p of PIECES) if (IDS.includes(raw[p]) && (!book || has(book, raw[p], p))) r[p] = raw[p]; return r; }
export function bookMerge(a = {}, b = {}) { const r = {}; for (const id of IDS) { const x = a[id], y = b[id]; if (x || y) r[id] = x && y ? { n: max(x.n, y.n), t: min(x.t, y.t), d: min(x.d, y.d), f: [...new Set([...x.f, ...y.f])] } : { ...(x || y) }; } return r; }
