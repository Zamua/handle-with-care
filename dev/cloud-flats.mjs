// node dev/cloud-flats.mjs [seconds a flat]: the painted flats on the stage of level 5 come down while Hob runs or jumps under them at the last moment. None may close around him: he is never in the middle of one, and never hangs there in the air
// PART=0/4: only every fourth flat, to use several cores
import fs from 'fs'; import esbuild from 'esbuild'; import { Vector3 as V } from 'three';
fs.mkdirSync('/tmp/view', { recursive: true }); const OUT = `/tmp/view/flats${process.pid}.mjs`; await esbuild.build({ entryPoints: ['dev/sim.js'], bundle: true, format: 'esm', platform: 'node', outfile: OUT, logLevel: 'warning' }); const { Game, PLACES } = await import(OUT); fs.unlinkSync(OUT);
const P = PLACES.cloud, B = fs.readFileSync('public/cloud.bin'), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), n = new DataView(buf).getUint32(0, true), J = JSON.parse(Buffer.from(buf, 4, n)), G = new Game({ J, more: P.more, less: P.less, arr: (T, i) => new T(buf, 4 + n + i[0], i[1]) }, () => { }, { arms: { tacker: { lvl: 4, ammo: 99 } }, cur: 'tacker', ...P.guest }, P);
G.enter?.(P.first); const h = G.hero, S = G.sky, z = G.zones.back, none = { f: null, p: new V() }, mz = new V(), y = new V(), { abs, sign } = Math, SEC = +process.argv[2] || 20, [part, parts] = (process.env.PART || '0/1').split('/').map(Number); let bad = 0, seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const step = (I, dt) => { G.fight = z; z.fin = false; G.foes.length = 0; h.hp = 9999; h.inv = 1; G.held_ = null; h.lock = false; G.down = false; G.step(dt, { x: 0, z: 0, jump: false, held: true, face: 0, ...I }, none, mz.copy(h.pos)); };
for (const q of S.flats.filter((_, i) => i % parts === part)) {
  let runs = 0, held = 0, up = 0; const end = performance.now() + SEC * 1e3; while (performance.now() < end) {
    runs++; for (const f of S.flats) { f.h = 1; f.v = 0; f.m.on = false; } q.h = .45; q.v = -1.1; S.set = q.set; S.setT = 9; const dt = [1 / 60, 1 / 30, 1 / 20][runs % 3], side = rnd() < .5 ? 1 : -1, from = .6 + rnd() * 2.4, wait = rnd() * .35, j = rnd() < .5 ? rnd() * .4 : 9; h.put(q.p.x + (rnd() - .5) * q.w, q.p.y + .05, q.p.z + side * from, 0); let now = 0, top = 0;
    for (let t = 0; t < 2.6; t += dt) { const d = q.p.z - h.pos.z; y.copy(h.pos); step({ z: t > wait && t < 1.2 && abs(d) > .05 ? sign(d) : t > 1.8 ? -side : 0, jump: t <= j && t + dt > j || t <= j + .35 && t + dt > j + .35 }, dt);
      const inside = q.h < .02 && abs(h.pos.z - q.p.z) < .18 && abs(h.pos.x - q.p.x) < q.w / 2 && h.pos.y < q.p.y + q.tall - .1; now = inside || h.st === 'air' && !h.cling && h.pos.distanceTo(y) < .01 ? now + dt : 0; top = Math.max(top, now); }
    if (top > .4) held++; if (q.h > .02) up++; }
  // it may wait for him, but most of the time it has to come down
  const no = held || up > runs * .9; if (no) bad++; console.log(no ? 'BAD' : 'ok ', 'flat', q.id, runs, 'runs, held him', held, 'times, still waiting', up);
}
console.log(bad ? `${bad} BAD` : 'ALL GOOD'); process.exit(bad ? 1 : 0);
