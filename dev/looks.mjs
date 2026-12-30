// node dev/looks.mjs [place ...] [write]: finds the camera's short looks at the next goal (src/look.js) and writes them to src/places/looks.js. For every step of every level one shot of the place where it ends, seen the way he will come, and for a long way one of a spot halfway.
// A shot is a slow push from `a` to `b`, looking at `p`. Nothing may stand in front of the lens: rays go through everything solid and everything drawn, from three places of the way, to the goal and all over the picture. Without write: tests the shots that are there
import fs from 'fs'; import { load, lib_ } from './check/load.mjs'; import * as THREE from 'three'; const V = THREE.Vector3, { PLACES, GOALS, WAYS, LOOKS, sleeps } = lib_, arg = process.argv.slice(2), write = arg.includes('write'), only = arg.filter(a => a !== 'write'), { sin, cos, PI, max, min, hypot, abs } = Math, RAD = PI / 180, FOV = 46, ASPECT = 1.6;
// steps without a look: the last fight of the last level stays a surprise. Looks beside the steps: [name, spot, where he comes from], begun by a checkpoint (look.js)
const NONE = { dawn: ['Stop the engine'], snow: ['Stop the engine'] }, MORE = { ship: [['fans', [41, 22.5, -10], [60, 10, 9.5]]] };
// where the thing itself moves about or hangs in a net: the spot to look at instead
const AT = { dawn: { 'Help on the hill': [-99.5, 17, -5] }, home: { 'Knock at the house on the crane': [-99, 17, 50] } };
// looked at on the Mac and thrown out, because nothing in them says where to go (an empty floor, the dark, leaves, smoke), or because it is the place he was shown just before. 'all', or the number of the shot. A "(first)" that is thrown out stays as an empty list: then nothing is shown until the fight is won
const DROP = {
  quay: { 'Clear the second pier': 'all', 'Open the shutter (first)': 'all', 'Raise the ring on the crane (first)': 'all', 'Clear the pier': 'all', 'Go over the roofs to the market': 'all', 'Swing to the next pier': 'all', 'Cross to the lighthouse': 'all', 'Beat the Foreman': 'all', 'Raise the ring on the crane': 'all' },
  wood: { 'Stop them at the top': 'all', 'Climb the big tree': 'all', 'Clear the camp': 'all' },
  hall: { 'Get down to the big door': 'all', 'Get through the big door': 'all', 'Bolt in the parcel works (first)': 'all', 'Bolt past the houses (first)': 'all', 'Bolt past the lighthouse (first)': 'all', 'Look along the shelves': 'all' },
  snow: { 'Stop the engine': 'all', 'Get onto the train': 'all', 'Ride down to the station': 'all', 'Turn the points (first)': 'all', 'Get to the village': 'all' },
  cloud: { 'Beat the Auctioneer': 'all', 'Ride the wind up': 'all', 'Start the big fan (first)': 'all', 'Clear the big deck': 'all', 'Clear the back of the stage': 'all', 'Take a house up to the theatre': 0 },
  city: { 'Clock hand, on a tower': 'all', 'Wheel, at a café': 'all', 'Put the pendulum back': 'all', 'Save the clock tower': 'all', 'Pendulum, in the park': 'all', 'Ask down in the street': 'all' },
  works: { 'Cross the first hall': 'all', 'Get past the painting line': 'all', 'Go on through the factory': 'all', 'Get to the workbench': 'all', 'Ride the wheel up': 'all', 'Open the round window (first)': 'all', 'Run through the wheel': 'all', 'Swing across the rings': 'all', 'Get past the teapots': 1, 'Climb the copper': 1 },
  home: { 'Knock at the house on the crane': 'all', 'Beat the two Foremen': 'all', 'Lamps at the harbour front': 0, 'Lamps on the hill': 'all' },
  ship: { 'Get through the ballroom': 'all', 'Move the next room': 'all', 'Get out of the shop (first)': 'all', 'Get through to Mr Stowe': 'all', 'Take the last room up (first)': 'all' },
  dawn: { 'Get back to the harbour': 0, 'Help on the hill': 1, 'Help at the lighthouse': 0, 'Help at the market': 0 },
};
// set by hand: words that name a rail, a bridge or a ride need that in the picture, with its beginning and the way it runs, not the floor where it ends. `end`: where the way leads, how far off that is decides whether the look is shown (its beginning is often close by)
const HAND = {
  quay: { 'Ride the rail to the harbour': [{ a: [-32.4, 24, -74], b: [-31.8, 23.2, -71.8], p: [-25.5, 15.2, -55], end: [55.5, 4.3, -56], ride: 'bay' }] },
  wood: { 'Cross the rope bridge': [{ a: [1, 24, 1], b: [4, 22.8, -1], p: [15, 18.2, -8], end: [25, 18.8, -15] }], 'Slide down the parcel line': [{ a: [78, 27, -40], b: [76, 26, -38], p: [75.5, 20.8, -23], end: [151, 6.3, 1], ride: 'post' }],
    'Swing across to the big tree': [{ a: [177, 13.5, -22], b: [176.5, 13, -25], p: [166.8, 13.6, -50], end: [164.5, 7.3, -81.1] }, { a: [176, 15, -48], b: [174, 14.6, -51], p: [164.5, 9.5, -81.1] }] },
  cloud: { 'Get down to the nets': [{ a: [111, 84, -37], b: [109, 83, -41], p: [97, 74.6, -59.2], end: [69, 12.3, -127], ride: 'parcels' }],
    'Take a house up to the theatre': [{ a: [-7, 26.5, -149], b: [-6.4, 25.5, -151.5], p: [0, 17.7, -171.2] }] },
};
const all = only.length ? only : Object.keys(PLACES), out = { ...LOOKS }; let bad = 0, n = 0;
for (const id of all) {
  if (!GOALS[id]) continue; const C = load(id), G = C.fresh({}), S = C.seen(), D = new V(), steps = GOALS[id].flatMap(([, ...S]) => S).flatMap(s => Array.isArray(s[0]) ? s : [s]); G.place = id; const L = out[id] = write ? {} : LOOKS[id] || {};
  // how far one sees from o towards d: whatever is drawn or solid
  const see = (o, d, far) => { const h = S.hit(o, d, far), q = G.ph.ray(o, d, far); return min(h?.d ?? far, q?.d ?? far); }, clear = (o, q, short = 0) => { const l = D.copy(q).sub(o).length(); return see(o, D.clone().divideScalar(l), l) >= l - short - .01; };
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [.7, 0, .7], [-.7, 0, .7], [.7, 0, -.7], [-.7, 0, -.7]].map(d => new V(...d).normalize());
  // 0 bad to 1 good: what the lens at o sees while it looks at q
  const view = (o, q) => {
    if (S.within(o) > 2 || DIRS.some(d => see(o, d, 1.1) < 1.09)) return 0; const l = o.distanceTo(q); if (!clear(o, q, 1.0)) return 0; const f = q.clone().sub(o).normalize(), r = new V().crossVectors(f, new V(0, 1, 0)).normalize(), u = new V().crossVectors(r, f), t = Math.tan(FOV * RAD / 2); let s = 0, k = 0;
    for (const [x, y] of [[1.6, .3], [-1.6, .3], [0, 1.8]]) if (!clear(o, q.clone().addScaledVector(r, x).add(new V(0, y, 0)), 2)) k++; if (k > 1) return 0;
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const d = f.clone().addScaledVector(r, i / 3 * t * ASPECT).addScaledVector(u, j / 2 * t).normalize(), e = see(o, d, l); if (e < 3.2 && j > -2) return 0; s += e < l * .45 ? 0 : e < l * .8 ? .6 : 1; } return s / 35 - k * .1;
  };
  const worst = s => { const a = new V(...s.a), b = new V(...s.b), p = new V(...s.p); return clear(a, b) ? min(...[0, .5, 1].map(k => view(a.clone().lerp(b, k), p))) : 0; };
  const find = (p, from) => { // p: his feet at the goal
    const q = new V(p.x, p.y + 1.3, p.z), way = from && hypot(p.x - from.x, p.z - from.z) > 3 ? Math.atan2(p.x - from.x, p.z - from.z) : null; let best = null, m = .35;
    for (const r of [11, 15, 8, 20, 27]) for (const e of [14, 24, 36, 50]) for (let i = 0; i < 24; i++) { const w = i * PI / 12, on = R => new V(q.x - sin(w) * R * cos(e * RAD), q.y + R * sin(e * RAD), q.z - cos(w) * R * cos(e * RAD)), b = on(r), a = on(r * 1.22); a.x += cos(w) * r * .10; a.z -= sin(w) * r * .10; if (b.y < 1 || a.y < 1) continue;
      const base = (way === null ? .1 : .22 * cos(w - way)) - abs(r - 13) * .008 - abs(e - 22) * .004; if (1 + base < m) continue; const s = { a: a.toArray().map(x => +x.toFixed(1)), b: b.toArray().map(x => +x.toFixed(1)), p: q.toArray().map(x => +x.toFixed(1)) }, v = worst(s); if (v && v + base > m && free(s)) { m = v + base; best = s; } } return best; };
  // what moves: where it is every second for forty seconds, while he stands still. A shot must be free all that time
  const M = [], N0 = G.ph.movers.map(m => m.pos.clone()); { const E = { f: null, p: new V() }; G.quiet = true; for (let t = 0; t < 40; t++) { for (let i = 0; i < 20; i++) G.step(1 / 20, { x: 0, z: 0, face: 0 }, E, new V(0, -99, 0)); M.push(G.ph.movers.map(m => ({ on: m.on, p: m.pos.clone(), q: m.q?.clone(), yaw: m.yaw }))); } }
  const goes = G.ph.movers.map((m, i) => M.some(f => f[i] && f[i].p.distanceToSquared(N0[i] || f[i].p) > 1)), at = f => G.ph.movers.forEach((m, i) => { const s = f[i]; if (!s || !goes[i]) return; m.pos.copy(s.p); m.yaw = s.yaw; if (s.q) m.q.copy(s.q); });
  const free = s => { const a = new V(...s.a), b = new V(...s.b), p = new V(...s.p), c = a.clone().lerp(b, .5); let ok = true; for (const f of M) { at(f); for (const o of [a, c, b]) { const d = p.clone().sub(o), l = d.length(), g = G.ph.ray(o, d.divideScalar(l), l); if (g && g.d < l - 2.5 || DIRS.some(d => (G.ph.ray(o, d, 2.5)?.d ?? 9) < 2.5 && see(o, d, 2.5) < 2.4)) { ok = false; break; } } if (!ok) break; } at(M[0]); return ok; };
  let last = G.hero.pos.clone(); const put = (key, p, from, name) => { n++; if (write) { const s = find(p, from); if (s) return s; console.log(`${id}: no free view of ${name}`, [p.x, p.y, p.z].map(x => +x.toFixed(0)).join(' ')); bad++; return null; } };
  const judge = (key, L1) => { for (const s of L1) { n++; const v = free(s) ? worst(s) : 0; if (v < .3) { bad++; console.log(`BAD ${id}: "${key}" something stands before the lens`, JSON.stringify(s), v.toFixed(2)); } } };
  if (!write) { for (const k in L) { is(k); judge(k, L[k]); } continue; } function is(k) { const w = k.replace(/ \(first\)$/, ''); if (!steps.some(q => q[0] === w) && !(MORE[id] || []).some(q => q[0] === w)) { bad++; console.log(`BAD ${id}: a look for "${k}", which is no step`); } }
  for (const [name, p, from] of MORE[id] || []) { const s = put(name, new V(...p), new V(...from), name); if (s) L[name] = [s]; }
  for (const q of steps) {
    if (NONE[id]?.includes(q[0])) continue; G.hero.pos.copy(last); const own = AT[id]?.[q[0]], to = own ? new V(...own) : q[2](G); if (!to) continue; const T = new V(to.x, to.y, to.z), W = (WAYS[id]?.[q[0]] || []).map(s => typeof s === 'function' ? s(G) : { x: s[0], y: s[1], z: s[2] }), o = sleeps(G, to), z = o && o.st !== 'under' && G.zones[o.after];
    // a long way: the spot nearest to its middle comes first
    let len = 0, P = [last, ...W, T]; const at = P.map((p, i) => len += i ? hypot(p.x - P[i - 1].x, p.y - P[i - 1].y, p.z - P[i - 1].z) : 0); let mid = null; if (len > 110 && W.length > 2) { let m = 1e9; for (let i = 1; i < P.length - 1; i++) { const d = abs(at[i] - len * .45); if (d < m && at[i] > 25 && len - at[i] > 25) { m = d; mid = i; } } } const Mid = mid && find(P[mid], P[mid - 1]);
    const add = (key, p, from, first) => { if (key in L) return; const s = put(key, p, from, key); if (s) L[key] = first && Mid ? [Mid, s] : [s]; else if (key.endsWith('(first)')) L[key] = []; };
    if (z && hypot(z.p.x - T.x, z.p.y - T.y, z.p.z - T.z) > 12) { add(q[0] + ' (first)', z.p, W.at(-1) || last, true); add(q[0], T, z.p, false); } else add(q[0], T, W.at(-1) || last, true); last = T;
  }
  for (const [k, w] of Object.entries(DROP[id] || {})) { if (!L[k]) continue; if (w !== 'all') L[k].splice(w, 1); else if (k.endsWith('(first)')) L[k] = []; else delete L[k]; }
  Object.assign(L, structuredClone(HAND[id] || {}));
  // the first rail of a ride: a light runs along it in the picture, so its points go into the shot
  for (const s of Object.values(L).flat()) if (s.ride) { const r = G.runs.find(r => r.id === s.ride).sides[0], n = Math.round(r.len / 4); s.run = Array.from({ length: n + 1 }, (_, i) => r.at(r.len * i / n).toArray().map(x => +x.toFixed(1))); delete s.ride; }
  console.log(id, Object.entries(L).length, 'steps,', Object.values(L).flat().length, 'shots');
}
if (write) fs.writeFileSync(process.env.LOUT || 'src/places/looks.js', `// The camera's short looks at the next goal (src/look.js). Written by dev/looks.mjs write, which also tests that nothing stands before the lens: run it again for a level whose goals or shapes have changed.\n// { place: { step: [shot, ...] } }, a shot: a slow push from a to b, looking at p. "(first)": while the bolt of that step still sleeps, at the fight that comes first\nexport const LOOKS = {\n${Object.entries(out).map(([id, L]) => `  ${id}: {\n${Object.entries(L).map(([k, S]) => `    ${JSON.stringify(k)}: ${JSON.stringify(S).replace(/"(\w+)":/g, '$1:')}`).join(',\n')}\n  }`).join(',\n')}\n};\n`);
console.log(bad ? `${bad} bad of ${n}` : `all good, ${n} shots`); process.exit(bad && !write ? 1 : 0);
