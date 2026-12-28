// For dev/ship-whole.mjs and dev/dawn-whole.mjs dry: input, camera and rules of the game in node, with a page made of nothing
import fs from 'fs'; import esbuild from 'esbuild';
class El extends EventTarget { constructor(id) { super(); this.id = id; this.style = {}; this.classList = { add() { }, remove() { }, toggle() { } }; } get firstElementChild() { return this.kid ??= new El(this.id + '-'); } getBoundingClientRect() { return { left: 0, top: 0, width: 80, height: 80 }; } }
const all = {}, W = new EventTarget(); globalThis.$el = id => all[id] ??= new El(id); globalThis.addEventListener = W.addEventListener.bind(W); globalThis.dispatchEvent = W.dispatchEvent.bind(W); globalThis.innerWidth = 951; globalThis.innerHeight = 585;
globalThis.document = Object.assign(new EventTarget(), { getElementById: $el, body: new El('body'), querySelectorAll: () => [], pointerLockElement: null, createElement: () => new El('new') }); Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
export async function load() {
  const n = 'src/.dry-' + process.pid, o = `/tmp/dry-${process.pid}.mjs`; fs.writeFileSync(n + '.js', `export { Game } from './sim/game.js'; export { PLACES } from './places/index.js'; export * as THREE from 'three'; export { Input } from './input.js'; export { Cam } from './cam.js'; export { camStep } from './gfx/boots.js'; export { follow } from './sim/tilt.js'; export { ACTS } from './controls.js';`);
  try { await esbuild.build({ entryPoints: [n + '.js'], bundle: true, format: 'esm', platform: 'node', outfile: o, logLevel: 'error', loader: { '.png': 'dataurl' } }); } finally { fs.unlinkSync(n + '.js'); } const M = await import(o); fs.unlinkSync(o);
  const B = fs.readFileSync(process.env.BIN || `public/${process.env.PLACE || 'ship'}.bin`), buf = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), k = new DataView(buf).getUint32(0, true), J = JSON.parse(Buffer.from(buf, 4, k)), P = M.PLACES[process.env.PLACE || 'ship'], usual = {}; for (const [id, , keys] of M.ACTS) for (const c of keys) usual[c] = id;
  return { ...M, usual, W: { J, arr: (T, [a, l]) => new T(buf, 4 + k + a, l), more: P.more, less: P.less } };
}
