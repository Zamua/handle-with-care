// Where a file comes from. In a build the small ones lie together in one packet; __FILES says where.
import BODIES from './places/bodies.js'; import ROOFS from './places/roofs.js'; import { plainOf } from './gfx/plain.js';
const F = typeof __FILES === 'undefined' ? null : __FILES, P = typeof __PACKS === 'undefined' ? [] : __PACKS, O = typeof __OWN === 'undefined' ? {} : __OWN, got = {}; export const VERSION = typeof __V === 'undefined' ? 'dev' : __V;
// the page has asked for the first files itself (index.html): each answer is good for one try
const PRE = globalThis.PRE || {}, begun = u => { const q = PRE[u]; delete PRE[u]; return q?.r; };
// what it asked for in vain, because he starts somewhere else
export const unasked = () => { for (const u in PRE) { PRE[u].c.abort(); delete PRE[u]; } };
async function fetchAll(u, on) { for (let i = 0; ; i++) try { const r = await (begun(u) || fetch(u)); if (!r.ok) throw new Error(u + ' ' + r.status); if (!on || !r.body) return await r.arrayBuffer(); const L = [], rd = r.body.getReader(); let n = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; L.push(value); on(value.length); n += value.length; } const b = new Uint8Array(n); let o = 0; for (const c of L) { b.set(c, o); o += c.length; gone(c.buffer); } return b.buffer; } catch (e) { if (i > 2) throw e; await new Promise(r => setTimeout(r, 400 * 2 ** i)); } }
const unzip = async b => { const u = new Uint8Array(b, 0, 2); if (u[0] !== 31 || u[1] !== 139) return b; const z = new Blob([b]); gone(b); return new Response(z.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
// Gives the memory of a buffer back at once. Left to itself Safari may keep hundreds of MB of them for minutes, because it cleans up rarely and only then sees them. Whoever still looks into it finds nothing
export const gone = b => { try { b?.transfer?.(0); } catch { } };
// Makes Safari clean up now, all of it. It does so only once about as much new memory was asked for as was in use at its last time, and if that was in the middle of loading, it lets 2 GB of waste pile up. So big buffers are taken and given back at once (nothing is written into them) until it has really happened: first young things die, then those that have lived through one round (they go only when everything is looked through). Each round may stop the page for a moment, so only behind the loading picture
export async function tidy() {
  if (typeof FinalizationRegistry === 'undefined') return; const t = performance.now(), dead = new Set(), F = new FinalizationRegistry(k => dead.add(k)), some = k => { const L = []; for (let i = 0; i < 64; i++) { const o = { i }; F.register(o, k); L.push(o); } return L; };
  let old = some('old'), n = 0, size = 128; some('young');
  while (!dead.has('old') && n < 60 && performance.now() - t < 3000) { try { gone(new ArrayBuffer(size << 20)); n++; } catch { if ((size >>= 1) < 16) break; } await new Promise(r => setTimeout(r, 8)); if (dead.has('young')) old = null; }
  performance.measure?.('tidy', { start: t, detail: n + (dead.has('old') ? '' : ' not done') });
}
// a packet is kept as a Blob: that lies outside of the page's own memory. A big one comes in parts (build.mjs)
const pack = (i, on) => got[i] ??= Promise.all(P[i][0].map(f => fetchAll('a/' + f, on).then(b => { const z = new Blob([b]); gone(b); return z; }))).then(L => L.length > 1 ? new Blob(L) : L[0]);
export async function file(name, on) { if (!F) return fetchAll(name, on); const q = F[name]; if (!q) throw new Error('no ' + name); if (typeof q === 'string') return unzip(await fetchAll('a/' + q, on)); const [i, at, n] = q; const b = await pack(i, on); return unzip(await b.slice(at, at + n).arrayBuffer()); }
// asks for files that are needed a little later, so that they come together with the first ones
export const early = (names, on) => F ? Promise.all([...new Set(names.map(n => F[n]).filter(Array.isArray).map(q => q[0]))].map(i => pack(i, on))) : Promise.resolve();
// what belongs to a place: let go of it when he has left (unpacked it lives on elsewhere), and put the next one by while he plays, so that the way there is short and works without a network
export const drop = id => { for (const i of O[id] || []) delete got[i]; };
export async function fetchAhead(id) { if (!O[id] || navigator.connection?.saveData || !navigator.serviceWorker?.controller) return; for (const f of O[id].flatMap(i => P[i][0])) try { if (!await caches.match('a/' + f)) await (await fetch('a/' + f, { priority: 'low' })).arrayBuffer(); } catch { return; } }
// the bodies of a place that its bake doesn't have (src/sim/bodies.js). Outside of a build they are in the source
// the plainer shapes of a place, worked out by the build (dev/plainer.mjs); without them world.js does it itself
export const plainly = id => F?.[id + '.plain'] ? id + '.plain' : ''; export const plain = async (id, on) => { try { return plainly(id) && plainOf(await file(id + '.plain', on)); } catch { return null; } };
export const solids = async id => { if (!F?.[id + '.solid'] || BODIES[id] || ROOFS[id]) return; const [b, r] = JSON.parse(new TextDecoder().decode(await file(id + '.solid'))); if (b) BODIES[id] = b; if (r) ROOFS[id] = r; };
export const blob = (n, on) => file(n, on).then(b => { const z = new Blob([b]); gone(b); return z; });
export const total = names => { if (!F) return 24e6; let t = 0; const s = new Set(); for (const n of names) { const q = F[n]; if (typeof q === 'string') t += __SIZES[n]; else if (!s.has(q[0])) { s.add(q[0]); t += P[q[0]][1]; } } return t; };
