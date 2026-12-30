// The camera of the last fight. No page in here: dev/ship-whole.mjs plays with it too
// Left alone it comes round to him, and looks closer the smaller he is. Three hats: it keeps all of them in view. At the very end it stands beside the two of them. Up in the wind it is the player's own
import * as THREE from 'three'; import { FLOOR, LAYER, DOME } from './stowe_fight.js'; const { sin, cos, atan2, hypot, max, min } = Math, V3 = THREE.Vector3, wrap = d => atan2(sin(d), cos(d));
const prey = { p: new V3(), r: 1, up: 0 }, perch = { eye: new V3(), at: new V3() };
// f: him, or nothing when the camera is not to mind him. play: Hob can be moved, touch: played with fingers
export function view(C, G, f, dt, play, touch) {
  const H = G.hero, W = G.ship?.stowe, lay = f?.lay || 0; C.ring = f ? [0, 0, 25.6] : null; C.perch = null; if (f) f.small = lay > 1;
  if (!f) { if (C.prey === prey) C.prey = null; C.zoom = 0; G.thin = 0; return; }
  const trio = !!W.trio, hid = H.tilt || C.tilt || H.pos.y > FLOOR + 2.6 && !W.whirl /* the wind lifts him, and what he has to watch is below */, bare = f.st === 'bare', way = atan2(f.pos.x - H.pos.x, f.pos.z - H.pos.z), far = hypot(f.pos.x - H.pos.x, f.pos.z - H.pos.z); C.prey = !hid && !H.dead && play ? prey : C.prey === prey ? null : C.prey;
  if (bare) { const w = way + .62 * max(0, 1 - far / 9); prey.p.set(H.pos.x + sin(w) * 4, FLOOR + .3, H.pos.z + cos(w) * 4); prey.r = .3; } else if (trio) { prey.p.set(0, FLOOR + 2.4, 0); prey.r = 3; } else { prey.p.copy(f.pos).y += LAYER[lay].mid; prey.r = LAYER[lay].r; }
  prey.up = !bare && touch ? trio ? 2 : [4, 1, 4.5, .5][lay] : 0;         // on a phone the bar with his name hangs lower
  if (bare && play && W.bare?.down) C.yaw += wrap(way + .62 - C.yaw) * min(1, dt * 2.2);
  // up at the rim of the copper: from beside him and a little above, so that he does not hide the one who looks out
  const D = play && !H.dead ? W.dome : null; if (D && D.k >= 1 && !D.open && H.tilt && H.pos.y > FLOOR + 1.8) { const m = D.m.pos, w = atan2(H.pos.x - m.x, H.pos.z - m.z) + .75, y = FLOOR + DOME.h; perch.eye.set(m.x + sin(w) * 6.4, y + 2.3, m.z + cos(w) * 6.4); const l = hypot(perch.eye.x, perch.eye.z); if (l > 25) { perch.eye.x *= 25 / l; perch.eye.z *= 25 / l; } perch.at.set(m.x * .6 + H.pos.x * .4, y + .35, m.z * .6 + H.pos.z * .4); C.perch = perch; }
  C.zoom = !play ? 0 : bare ? 20 * max(0, 1 - max(0, far - 4) / 8) : !hid && !trio ? [0, 0, touch ? 3 : 9, f.st === 'pounce' ? 8 : 15][lay] * min(1, max(0, (far - 5) / 6)) : 0; G.thin = [.2, .4, .8, .9][lay];
}
