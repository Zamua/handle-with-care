// node dev/bolt-rise.mjs [places]: a bolt comes up out of the ground while Hob runs or jumps at it, from six sides, sooner or later, with 60 and 20 steps a second. He may stand on it or beside it, but never be stuck in it or hover over it, and it has to come up in the end
import fs from 'fs'; import esbuild from 'esbuild'; import { Vector3 as V } from 'three';
fs.mkdirSync('/tmp/view', { recursive: true }); const OUT = `/tmp/view/bolt${process.pid}.mjs`; await esbuild.build({ entryPoints: ['dev/sim.js'], bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'warning' }); const { Game, PLACES } = await import(OUT); fs.unlinkSync(OUT);
const ids = process.argv.slice(2), { sin, cos, hypot, PI, ceil } = Math; let bad = 0;
for (const id of ids.length ? ids : Object.keys(PLACES)) {
  if (!fs.existsSync(`public/${id}.bin`)) { console.log('--  ', id, 'no file'); continue; } const P = PLACES[id], B = fs.readFileSync(`public/${id}.bin`), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), J = JSON.parse(Buffer.from(buf, 4, n));
  const G = new Game({ J, more: P.more, less: P.less, arr: (T, i) => new T(buf, 4 + n + i[0], i[1]) }, () => { }, { arms: { tacker: { lvl: 4, ammo: 99 } }, cur: 'tacker', ...P.guest }, P), h = G.hero, none = { f: null, p: new V() }, m = new V(); G.enter?.(P.first); G.foes.length = 0; for (const k in G.zones) { G.zones[k].on = false; G.zones[k].fin = true; }
  const step = (I, dt = 1 / 60) => { h.hp = 9999; h.inv = 1; G.held_ = null; h.lock = false; G.down = false; G.step(dt, { x: 0, z: 0, jump: false, held: true, face: 0, ...I }, none, m.copy(h.pos)); };
  const place = (x, y, z) => { h.put(x, y, z, 0); h.vel.set(0, 0, 0); };
  for (const v of G.valves) {
    let runs = 0, stuck = 0, late = 0, hover = 0; v.after = undefined; v.k = 0; v.st = 'wait'; step(); if (v.st === 'under') { console.log('--  ', id, v.id, 'lies under something'); continue; }
    for (const dt of [1 / 60, 1 / 20]) for (const from of [1.21, 1.3, 1.5, 2, 2.6]) for (const wait of [0, .1, .2, .3]) for (const jump of [false, true]) for (let w = 0; w < 6; w++) {
      runs++; Object.assign(v, { k: 0, st: 'wait', up: 0, t: 0 }); v.m.on = false; const a = w * PI / 3; place(v.p.x + sin(a) * from, v.p.y + .1, v.p.z + cos(a) * from); h.vel.set(-sin(a) * 8, 0, -cos(a) * 8);
      for (let t = 0, i = 0; t < 1.2; t += dt, i++) { const x = v.p.x - h.pos.x, z = v.p.z - h.pos.z, d = hypot(x, z); step(t < wait || d < .12 ? {} : { x: x / d, z: z / d, jump: jump && i === ceil(wait / dt) }, dt); }
      // hands off: he comes to rest on the ground, on the bolt or beside it. Hanging from an edge counts as well, and so does a long fall
      { const q = h.pos.clone(), o = q.clone(); for (let i = 0; i < 90 && h.st === 'air' && !h.cling; i++) { if (i === 60) o.copy(h.pos); step(); } if (h.st === 'air' && !h.cling && !h.lost && !h.chute && h.pos.distanceTo(o) < .1) hover++; h.put(q.x, q.y, q.z, 0); }
      // whichever way he runs off, he gets away and the bolt is up a second later
      const p = h.pos.clone(); let far = 0; for (let k = 0; k < 8 && far < 1.5; k++) { place(p.x, p.y, p.z); for (let i = 0; i < 90 && far < 1.5; i++) { step({ x: sin(k * PI / 4), z: cos(k * PI / 4), jump: i % 30 === 10 }); far = Math.max(far, hypot(h.pos.x - p.x, h.pos.z - p.z)); } } for (let i = 0; i < 60 && v.st !== 'ready'; i++) step({ x: h.pos.x - v.p.x, z: h.pos.z - v.p.z });
      if (far < 1.5 && hypot(p.x - v.p.x, p.z - v.p.z) < 1.2) { stuck++; if (process.env.SAY) console.log('   ', dt.toFixed(3), from, wait, jump, w, 'at', p.toArray().map(q => q.toFixed(2)).join(' '), 'bolt', v.p.toArray().map(q => q.toFixed(2)).join(' '), v.st, 'got', far.toFixed(2)); } else if (v.st !== 'ready') late++;
    }
    if (stuck || late || hover) bad++; console.log(stuck || late || hover ? 'BAD' : 'ok ', id, v.id, runs, 'runs,', stuck, 'times stuck in it,', late, 'times it stayed down,', hover, 'times he hung in the air');
  }
}
console.log(bad ? `${bad} BAD` : 'ALL GOOD'); process.exit(bad ? 1 : 0);
