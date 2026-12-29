// What got caught on Big Tilly in a hundred years and says how big she is. Models: bake/dawn_gears/tilly_wrecks.py, in dawn_gear.bin. All hang from their origin straight down and look along +z; only the mast is stuck in her.
// k: which model, bone or isle, at: rest place as in PIECES (z from her tail to her nose), out: where its good side looks, l: how long it hangs, so how slowly it swings (about 2 * sqrt(l / 9.8) seconds), stuck: does not hang. Checked against every step and piece: node dev/tilly-wrecks.mjs
export const WRECKS = [
  { k: 'twreck0', bone: 'armAR', at: [-98, -16, 16], out: [-.35, -.94, 0], l: 24 },   // the sailing ship, under her right upper arm; its stern touches the sea when she lets the arm hang
  { k: 'twreck1', bone: 'head', at: [33, -10.4, 97.6], out: [.55, 0, .83], l: 13 },   // the fishing boat, on her left horn like an earring
  { k: 'twreck2', bone: 'armAR', at: [-86, 14.5, 23], out: [-.62, .55, .56], l: 0, stuck: 1 },   // the mast with its lantern, in the back of her right arm
  { k: 'twreck3', bone: 'armBL', at: [150, -14.5, 16], out: [0, -1, 0], l: 14 },   // the light buoy, on a chain from her left wrist
  { k: 'tnet', bone: 'armAL', at: [98, -17.5, 16], out: [.3, -.95, 0], l: 9 }, { k: 'tnet', bone: 's2', at: [-58, -25, -22], out: [-.7, -.7, 0], l: 9 },
  { k: 'tweed', bone: 'jaw', at: [-9, -16.5, 116], out: [0, 0, 1], l: 11 }, { k: 'tweed', bone: 'jaw', at: [9, -16.5, 116], out: [0, 0, 1], l: 11 }, { k: 'tweed', bone: 'armBL', at: [124, -15.5, 16], out: [0, -1, 0], l: 11 }, { k: 'tweed', bone: 'armBR', at: [-124, -15.5, 16], out: [0, -1, 0], l: 11 },
  { k: 'tweed', isle: 0, at: [5, -7, 17], out: [.2, 0, 1], l: 11 }, { k: 'tweed', isle: 2, at: [-5, -7, 17], out: [-.2, 0, 1], l: 11 }, { k: 'tweed', bone: 'head', at: [-33.6, 1.6, 84.2], out: [-.9, 0, .4], l: 11 },
];
// how far each reaches: [half width, down, out] and, for the mast, its length
export const REACH = { twreck0: [7, 46, 15], twreck1: [3, 27, 10], twreck2: [7.5, 9, 24], twreck3: [3, 19, 3], tnet: [9.5, 15, 1], tweed: [5.5, 18, 1] };
// the two that still burn: where in the model, its colour, how bright at time T. The lantern flickers a little, the buoy blinks: on for 1.2 of 4 seconds
const sm = (a, b, x) => (x = Math.min(1, Math.max(0, (x - a) / (b - a))), x * x * (3 - 2 * x));
export const BURN = { twreck2: { at: [.2, -1.5, 23.4], s: 1.8, c: [1, .62, .22], on: T => .86 + .08 * Math.sin(T * 7.3) + .06 * Math.sin(T * 17.1) }, twreck3: { at: [0, -17.4, 0], c: [1, .24, .12], on: T => { const t = (T % 4 + 4) % 4; return .12 + .88 * sm(0, .25, t) * sm(1.2, .8, t); } } };
// call once a picture for each drawn wreck. m: its matrix in the world, eye: the camera, dark: 0 by day to 1 in the storm, q: a Vector3 to work with. Farther off the glow grows with the distance, so that it reads through the rain
export function burn(fx, k, m, eye, T, dark, q) {
  const b = BURN[k]; if (!b) return; q.set(...b.at).applyMatrix4(m); if (q.y < 0) return; const d = q.distanceTo(eye), a = b.on(T), far = (b.s || 1) * Math.max(1, d / 90), one = { x: q.x, y: q.y, z: q.z, now: 1, life: 1, pow: .01, c: b.c };
  fx.p({ ...one, s0: 3.4 * far, s1: 3.4 * far, k: a * (.8 + 2.6 * dark), kind: 9 }); fx.p({ ...one, s0: .7 * far, s1: .7 * far, k: a * (3 + 9 * dark), kind: 0 });
  if (d < 130) fx.lamp(q, b.c, 12, a * (.4 + 1.1 * dark), .05);
}
