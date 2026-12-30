// node dev/moments.mjs: every line that is said while he plays comes at its moment only (src/places/when.js, src/chat.js): each has a rule, none is over before he gets there, all are over at the end, what they point at can be seen from there; then the cases that went wrong: ran ahead, came back, died, killed it first, a fight, a scene, another line. Without a page, about ten seconds
import fs from 'fs'; import esbuild from 'esbuild'; import * as THREE from 'three'; const OUT = `node_modules/.moments${process.pid}.mjs`;
await esbuild.build({ stdin: { contents: `export { Game } from './src/sim/game.js'; export { PLACES } from './src/places/index.js'; export { WHEN, CALLS, SHARED, linesOf } from './src/places/when.js'; export { Chat, STUCK, PATIENCE, ahead, fits } from './src/chat.js'; export { TALK, HELP } from './src/story.js'; export * as THREE from 'three';`, resolveDir: '.' }, bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'warning', external: ['three'], define: { window: 'globalThis' } });
const { Game, PLACES, WHEN, CALLS, SHARED, linesOf, Chat, STUCK, PATIENCE, ahead, fits, TALK, HELP } = await import('../' + OUT); fs.rmSync(OUT); let bad = 0, good = 0; const V = THREE.Vector3, is = (w, ok, x = '') => { if (ok) good++; else { bad++; console.log('BAD', w, x); } };
const worlds = {}, world = id => { if (worlds[id]) return worlds[id]; const P = PLACES[id], B = fs.readFileSync(`public/${id}.bin`), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), J = JSON.parse(Buffer.from(buf, 4, n)); return worlds[id] = { J, arr: (T, [a, l]) => new T(buf, 4 + n + a, l), more: P.more, less: P.less, sway: P.sway }; };
const SMALL = new Set(['wet', 'box', 'roofmen', 'ladder', 'idle', 'idle2', 'idle3']);
// a game with its talk, joined as in main.js. heard: the first line of every talk that was begun, all: every line
function start(id, save = {}) {
  const P = PLACES[id], K = { T: 0, heard: [], all: [] }, chat = K.chat = new Chat({ line(w, t) { K.all.push(t); return 1.3 + t.length * .06; }, typing: () => false, hush() { }, prep() { }, of: k => linesOf(P, TALK, k), help: HELP, small: SMALL }), run = chat.start; chat.start = function (k, L) { K.heard.push(k); run.call(this, k, L); };
  K.say = (k, force, s) => chat.say(K.G, K.T, k, force, s); K.G = new Game(world(id), (n, d) => { if (n === 'say' && K.G) K.say(d.id, 0, d.s); }, { ...P.guest, ...save }, P); const H = K.G.hero; H.hpMax = H.hp = 9999;
  // time for the talk only: he and everybody else stand still
  K.wait = s => { for (let t = 0; t < s; t += 1 / 20) { K.T += 1 / 20; chat.step(K.G, K.T, 1 / 20); } }; K.put = p => H.put(p.x, p.y + .05, p.z, 0);
  K.spot = k => K.G.says.find(s => s.id === k); K.calm = () => { for (const f of K.G.foes) f.st = 'sleep'; };
  // he walks into the spot of this talk
  K.at = k => { const s = K.spot(k); K.put(s.p); if (!K.G.said.has(k) && K.G.fits(s)) { K.G.said.add(k); K.say(k, 0, s); } return K; }; return K;
}
const checksOf = id => start(id).G.checks.map(k => k.id);

// ---- the table: every talk has a rule, every rule a talk, every call its words
for (const [id, P] of Object.entries(PLACES)) {
  if (!WHEN[id]) { console.log(`${id}: no rules of its own yet`); continue; }
  const ids = new Set([...Object.keys(P.talk || TALK), ...SHARED.filter(k => TALK[k])]); for (const k of ids) if (!['fell'].includes(k)) is(`${id}: no rule for ${k} in when.js`, WHEN[id][k]); for (const k in WHEN[id]) if (!SHARED.includes(k)) is(`${id}: a rule for ${k}, which nobody says`, ids.has(k));
  const H = [...(P.people?.hail || []).map(h => h.filter(Array.isArray)[0][1]), ...(P.people?.heard || []).map(t => t.L[0][1]), ...(P.people?.hooray || []).map(l => l[1])]; for (const k in CALLS[id] || {}) is(`${id}: nobody calls "${k}"`, H.some(t => t.startsWith(k)));
}
// ---- at the start nothing is over yet, at the end all of it is
const SOFT = { quay: [], hall: ['h_two', 'h_one'], snow: ['s_blower'], city: ['c6_n1', 'c6_n2', 'c6_n3'] };
for (const [id, P] of Object.entries(PLACES)) {
  const own = Object.entries(WHEN[id] || {}).filter(([, W]) => W.over), G = start(id, { check: P.first, done: [], said: [], gone: [] }).G; for (const [k, W] of own) if (!SOFT[id]?.includes(k)) is(`${id}: ${k} is over before he has begun`, !W.over(G));
  G.check = G.checks.at(-1); for (const z of Object.values(G.zones)) z.fin = true; for (const o of G.valves) o.k = 1; for (const k of ['beat', 'end', 'met:dot', 'park:met', 'struck', 'part:hand', 'part:wheel', 'part:pendulum', 'net', 'teapot', 'lit:front', 'lit:hill', 'lit:harbour', 'lit:market', 'r:works', 'r:houses', 'r:lock3', 'boots', 'tilly']) G.done.add(k);
  for (const [k, W] of own) if (k !== 'c6_n3') is(`${id}: ${k} could still be said at the end`, W.over(G)); const K = CALLS[id]; for (const k in K || {}) is(`${id}: "${k}" is still called at the end`, !G.calling(k));
}
// ---- on the usual way none is over when he comes to its spot: the last checkpoint he has there (from dev/walk*.mjs)
const WAY = { quay: 'gate:yard block:yard cable:cable pier1:cable gap:cable cause:pier2 light:pier2', wood: 'w_isle:land w_post:ring w_bridge:ring w_deck:ring w_line:post w_camp:post w_base:base w_up:base w_top:up', hall: 'h_road:shelf h_bake:bakery h_lamps:yard h_van:lamp', snow: 's_drift:drift s_village:village s_blower:village s_slide:village s_gap:bridge s_cable:bridge s_train:wagon s_tunnel:wagon s_wind:wagon s_dining:wagon s_couple:wagon', cloud: 'c_market:market c_wind:market c_shafts:market c_deck:market c_fans:market c_float:vane c_vane:vane c_net:net c_paint:back c_curtain:back', works: 'k_boots:lift k_wind:hall k_village:village k_great:village k_line:line k_count:school k_run:wheel k_high:wheel k_tick:wheel k_dial:rings', home: 'h_oakley:rock h_shaker:harbour h_cable:harbour h_baker:market h_net:street h_finch:street', ship: 'k9_belts:belts k9_frost:frost k9_rings:rings k9_stairs:stairs k9_ride:ride' };
for (const [id, L] of Object.entries(WAY)) for (const q of L.split(' ')) { const [k, c] = q.split(':'), G = start(id, { check: c, done: [], said: [], gone: [] }).G; is(`${id}: no checkpoint ${c}`, G.check.id === c); is(`${id}: ${k} is over when he gets there`, !WHEN[id][k].over?.(G)); }
// ---- what a talk points at can be seen from where it begins, over his shoulder
for (const [id, W] of Object.entries(WHEN)) for (const [k, w] of Object.entries(W)) if (w.see) {
  const G = start(id).G, s = G.says.find(s => s.id === k), q = typeof w.see === 'function' ? w.see(G) : new V(...w.see); if (!s && id !== 'city') { is(`${id}: ${k} has no spot`, 0); continue; } if (!s) continue; let n = 0; const e = new V(), t = new V();
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = s.r * (i % 3 + .5) / 3; e.set(s.p.x + Math.sin(a) * r, s.p.y + 2.2, s.p.z + Math.cos(a) * r); const d = t.copy(q.isVector3 ? q : new V(...q)).sub(e).length(); if (d < 5 || G.ph.clear(e.clone(), t.multiplyScalar((d - 4) / d).add(e).clone())) n++; } is(`${id}: from the spot of ${k} its thing is not to be seen`, n > 5, n + ' of 24');
  // the camera of the game behind him, turned that way as it stands after walking: a little down. And turned away
  const Q = q.isVector3 ? q : new V(...q), y = Math.atan2(Q.x - s.p.x, Q.z - s.p.z), cam = new THREE.PerspectiveCamera(60, 16 / 9, .1, 2000), look = a => { cam.position.set(s.p.x - Math.sin(a) * 5, s.p.y + 2.2, s.p.z - Math.cos(a) * 5); cam.lookAt(cam.position.x + Math.sin(a), cam.position.y - .14, cam.position.z + Math.cos(a)); return ahead(cam, Q.clone()); };
  let got = null; G.sees = p => { got = p; return true; }; G.fight = null; G.foes.length = 0; G.hero.put(s.p.x, s.p.y + .05, s.p.z, 0); fits(G, k, s.p, s.r); is(`${id}: ${k} asks for a point the camera can not read`, WHEN[id][k].over?.(G) || got?.isVector3 && got.distanceTo(Q) < .01);
  is(`${id}: ${k} is not said to one who looks at its thing`, look(y)); if (Math.hypot(Q.x - s.p.x, Q.z - s.p.z) > 7) is(`${id}: ${k} is said to one who looks away`, !look(y + Math.PI) && !look(y + 1.6));
}

// ---- the blower on the mountain (the user, 2026-12-27): said to one who is stuck before it, never once it is beaten
{
  const fresh = () => { const K = start('snow', { check: 'village', said: [], gone: [] }); K.G.zones.green.fin = true; K.G.foes = K.G.foes.filter(f => f.zone?.id !== 'green'); K.f = K.G.foes.find(f => f.t === 'blower' && f.zone?.id === 'alone'); return K; }; let K = fresh(); is('the blower stands there', K.f);
  K.at('s_blower').wait(STUCK - 2); is('blower: no help before he is stuck', !K.heard.length); K.wait(4); is('blower: help for one who is stuck', K.heard.join() === 's_blower', K.heard);
  K = fresh(); K.at('s_blower').wait(12); K.f.dead = true; K.wait(40); is('blower: beaten in time, no word about it', !K.heard.length, K.heard);
  K = fresh(); K.f.dead = true; K.at('s_blower').wait(40); is('blower: beaten before he came near', !K.heard.length, K.heard);
  K = fresh(); K.at('s_blower').wait(12); K.G.check = K.G.checks.find(c => c.id === 'yard'); K.wait(40); is('blower: he has gone by', !K.heard.length, K.heard);
  K = fresh(); K.at('s_blower').wait(12); K.put(K.G.checks[0].p); K.wait(40); is('blower: he has gone back', !K.heard.length, K.heard);
}
// ---- the climb in the forest (the user, 2026-12-27): only once the camp is won
{
  const K = start('wood', { check: 'camp', done: [], said: [] }), G = K.G; K.calm(); const s = { id: 'a2', p: G.hero.pos.clone(), r: 8 }; is('a2: not before the fight is won', !G.fits(s)); G.fight = G.zones.camp; is('a2: not in the fight', !G.fits(s)); G.fight = null; G.zones.camp.fin = true; is('a2: when it is won', G.fits(s)); G.check = G.checks.find(c => c.id === 'base'); is('a2: not once he is up there', fits(G, 'a2') === 'never');
}
// ---- the ring in the town, with the steps of the game: while it lies on the ground nothing is said about it, wound up it is, and to one who looks that way
for (const up of [false, true]) {
  const K = start('quay', { check: 'cable', done: up ? ['z:market', 'd:shutter', 'z:pier1', 'b:gap'] : ['z:market', 'd:shutter'], said: [], gone: [] }), G = K.G, H = G.hero, s = K.spot('gap'), q = new V(...WHEN.quay.gap.see), cam = new THREE.PerspectiveCamera(60, 16 / 9, .1, 3000); G.foes.length = 0; for (const o of [...G.says]) if (o !== s) G.said.add(o.id); G.sees = p => ahead(cam, new V().copy(p));
  const stand = off => { const a = Math.atan2(q.x - s.p.x, q.z - s.p.z) + off; cam.position.set(s.p.x - Math.sin(a) * 5, s.p.y + 2.2, s.p.z - Math.cos(a) * 5); cam.lookAt(cam.position.x + Math.sin(a), cam.position.y - .14, cam.position.z + Math.cos(a)); K.put(s.p); for (let i = 0; i < 90; i++) { G.step(1 / 60, { x: 0, z: 0, face: a }, { f: null, p: new V() }, H.pos.clone()); K.T += 1 / 60; K.chat.step(G, K.T, 1 / 60); } return K.heard.includes('gap'); };
  if (up) is('gap: not to one who looks away', !stand(Math.PI)); is('gap: ' + (up ? 'to one who looks there' : 'not while the ring lies on the ground'), stand(0) === up, G.hooks.map(h => h.id + h.low));
}
// ---- every place: whoever comes back after the end, or loads a late save, hears nothing about the way there; and while a fight goes on only what is about it
for (const id in WAY) {
  const G0 = start(id).G, last = G0.checks.at(-1).id, K = start(id, { check: last, done: ['beat', 'end', 'lit:front', 'lit:hill', 'lit:harbour', 'lit:market', ...Object.keys(G0.zones).map(z => 'z:' + z), ...G0.valves.map(o => 'r:' + o.id)], said: [], gone: [] }); for (const s of [...K.G.says]) if (linesOf(PLACES[id], TALK, s.id) && WHEN[id][s.id].over) { K.at(s.id).wait(30); is(`${id}: ${s.id} is said after the end`, !K.heard.includes(s.id)); }
  const F = start(id, { said: [], done: [] }); F.G.fight = Object.values(F.G.zones)[0]; for (const s of F.G.says) if (linesOf(PLACES[id], TALK, s.id) && !WHEN[id][s.id].war) { F.at(s.id).wait(3); is(`${id}: ${s.id} is said in a fight`, !F.heard.includes(s.id)); is(`${id}: ${s.id} is lost by a fight`, !F.G.said.has(s.id)); }
}
// ---- the lines of level 1 stay there
for (const id in PLACES) if (id !== 'quay') for (const k of ['shutter', 'ladder', 'tacker', 'gate', 'cable', 'roofmen']) if (!PLACES[id].talk?.[k]) { const K = start(id); K.calm(); K.say(k); K.wait(5); is(`${id}: ${k} of level 1 is said there`, !K.heard.length); }
// ---- waiting its turn: behind another line, a fight, a scene, a death
{
  const fresh = () => { const K = start('quay', { said: [], done: [], check: 'pier2' }); K.G.foes.length = 0; K.G.sees = () => true; K.at('light'); K.G.says.push({ id: 'soon', p: K.G.hero.pos.clone(), r: 6 }); return K; }, last = TALK.light.at(-1)[1];
  let K = fresh(); K.G.solder = 1; K.wait(1); K.say('solder'); K.wait(25); is('a talk waits its turn', K.heard.join() === 'light,solder' || K.heard.join() === 'light' && TALK.light.length > 2, K.heard); is('and nobody is cut off', K.all.includes(last));
  K = fresh(); K.wait(1); K.say('low'); K.wait(25); is('a queued line whose moment is over is dropped', !K.heard.includes('low'), K.heard);
  K = fresh(); K.wait(1); const n = K.all.length; K.G.fight = K.G.zones.pier1; K.wait(20); is('a fight begins: the sentence ends, the rest is not said', K.all.length === n, K.all); K.G.fight = null; K.wait(20); is('nor after the fight', K.all.length === n, K.all);
  K = fresh(); K.G.solder = 1; K.wait(1); K.G.said.add('t:solder'); K.say('solder'); K.chat.cut(K.G); K.wait(20); is('a scene: what waited is let go', K.heard.join() === 'light', K.heard); is('and may still come', !K.G.said.has('t:solder'));
  K = fresh(); K.wait(1); const h = K.chat.cut(K.G); K.wait(3); K.chat.resume(K.G, h); K.wait(25); is('a new gun: he goes on where he was', K.all.includes(last), K.all);
  K = fresh(); K.wait(1); { const g = K.chat.cut(K.G); K.G.done.add('beat'); K.chat.resume(K.G, g); K.wait(20); is('but not when it is over by then', K.all.length === 1, K.all); }
  K = start('quay', { said: [], done: [], check: 'cable' }); K.G.foes.length = 0; K.G.sees = () => true; K.put(K.spot('gap').p); K.G.hero.dead = true; is('nothing is said to one who is dead', !K.G.fits(K.spot('gap'))); K.G.hero.dead = false; K.at('gap').wait(3); is('but when he is back', K.heard.join() === 'gap', K.heard);
  K = start('quay', { said: [], done: [], check: 'cable' }); K.G.foes.length = 0; let seen = false; K.G.sees = () => seen; K.at('gap').wait(5); is('not while he looks the other way', !K.heard.length); seen = true; K.at('gap').wait(3); is('but when he turns round', K.heard.join() === 'gap');
}
{ const rec = JSON.parse(fs.readFileSync('src/voices.json')), name = (w, t) => { let h = 5381; for (const c of w + '|' + t) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return w + '_' + h.toString(36); };
  // on Sheen: nothing of the first story, and every word of Dennis is recorded with the second one
  for (const id of ['heap', 'rust', 'twice']) { const P = PLACES[id]; for (const k in TALK) is(`${id}: ${k} is from the first story`, !linesOf(P, TALK, k) || P.talk[k]); for (const k in P.talk) for (const [w, t] of linesOf(P, TALK, k)) if (w === 'dennis') is(`${id}: ${k} in the second voice`, !!rec[name('dennis2', t)], t); } }
console.log(bad ? bad + ' bad, ' + good + ' good' : 'all good, ' + good + ' checks'); process.exit(bad ? 1 : 0);
