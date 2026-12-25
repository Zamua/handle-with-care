// The save, kept by hearthsync: on this device at once, and in a small room online for the other ones.
import { Local, Sync, SyncError, browserEnv, browserStorage, httpRooms, listen, webLock, putRecord, isObj, formatCode } from 'hearthsync';
const KEY = 'tale', { max } = Math, num = (v, hi = 1e9) => typeof v === 'number' && isFinite(v) && v >= 0 ? Math.min(hi, v) : 0, words = L => Array.isArray(L) ? [...new Set(L.filter(x => typeof x === 'string' && x.length < 40))] : [];
// one record. Two devices: whoever got further in the story keeps the place, what either of them found or earned counts for both
const far = r => r.done.length * 100 + r.said.length;
export const tale = {
  from(raw) { if (!isObj(raw)) return null; const r = { run: max(1, num(raw.run, 1e6)), t: num(raw.t, 1e15), check: typeof raw.check === 'string' ? raw.check.slice(0, 30) : '', money: num(raw.money), solder: num(raw.solder), xp: num(raw.xp), lvl: max(1, num(raw.lvl, 50)), play: num(raw.play), cur: typeof raw.cur === 'string' ? raw.cur.slice(0, 20) : '', arms: {}, stats: isObj(raw.stats) ? raw.stats : {} }; for (const k of ['lost', 'done', 'said', 'gone']) r[k] = words(raw[k]); if (isObj(raw.arms)) for (const [k, w] of Object.entries(raw.arms)) if (k.length < 20 && isObj(w)) r.arms[k] = { lvl: max(1, num(w.lvl, 5)), xp: num(w.xp), ammo: num(w.ammo), up: Array.isArray(w.up) ? [0, 1, 2].map(i => w.up[i] ? 1 : 0) : [0, 0, 0] }; return r; },
  merge(a, b) { if (a.run !== b.run) return a.run > b.run ? a : b; const f = far(a) - far(b), top = f > 0 ? a : f < 0 ? b : a.t >= b.t ? a : b, o = top === a ? b : a, r = { ...top, t: max(a.t, b.t), arms: { ...top.arms }, lvl: max(a.lvl, b.lvl), play: max(a.play, b.play) }; for (const k of ['lost', 'done', 'said', 'gone']) r[k] = [...new Set([...top[k], ...o[k]])]; for (const [k, w] of Object.entries(o.arms)) { const m = r.arms[k]; if (!m || w.lvl > m.lvl || w.lvl === m.lvl && w.xp > m.xp) r.arms[k] = { ...w, up: w.up.map((u, i) => u || m?.up[i] || 0) }; } return r; },
  stamp: r => r.t, play: r => ({ run: r.run, game: 'hob' }), otherPlay: 'merge' };
export const model = { prefix: 'hob1.', salt: 'hob/public/', qrPrefix: 'HOBDENNIS', kind: k => k === KEY ? tale : null, folds: [] };
export class Saves {
  constructor() { this.local = new Local(browserStorage(), model); this.status = { state: 'offline', code: null }; this.run = this.read()?.run || 1; }
  online() { try { const rooms = httpRooms(location.origin, { serverTime: (a, b, c) => this.local.serverTime(a, b, c) }), sync = this.sync = new Sync(this.local, rooms, browserEnv(), webLock('hob.sync')); listen(sync, this.local); sync.on('status', s => { this.status = s; this.onStatus?.(s); }); sync.on('news', () => this.onNews?.()); sync.start(); } catch (e) { console.warn(e); } }
  first(ms) { if (!this.sync || !this.local.store.account || navigator.onLine === false) return Promise.resolve(); return new Promise(r => { const t0 = performance.now(), f = () => { const s = this.status; if (s.state === 'saved' || s.state === 'error' || s.problem || performance.now() - t0 > ms) r(); else setTimeout(f, 60); }; setTimeout(f, 60); }); }
  read() { const r = this.local.store.records[KEY]; return r ? structuredClone(r) : null; }
  write(s) { this.local.edit((L, now) => putRecord(model, L, KEY, now, (h, t) => ({ ...tale.from({ ...s, run: this.run }), t })).store); this.sync?.soon(); }
  fresh() { this.run = (this.read()?.run || 0) + 1; }
  get code() { return this.status.code && formatCode(this.status.code); }
  async link(text) { if (!this.sync) throw new SyncError('offline'); const p = await this.sync.peekCode(text); if (p.same) throw new SyncError('same'); await this.sync.linkCode(text); this.run = this.read()?.run || 1; }
}
