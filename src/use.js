// What Hob can use right now: the picture on the button, the words over the thing, and where the thing stands. A place that sets G.near = { k: 'part', say } gives with it `i`, a name from ICON, and `p`, where the thing is (`h`: how far above it the words float)
import * as THREE from 'three'; import { KNOCK } from './sim/knock.js'; import { dozing } from './places/goals.js';
// all in a field of 24 by 24, drawn like the other buttons: one shape, cream with a dark line round it
export const ICON = {
  map: 'M0 3.500L7.300 0v20.500L0 24zM8.800 0l6.400 3.500V24l-6.400-3.500zM16.700 3.500L24 0v20.500L16.700 24z',
  cart: 'M-1 1h4.600l1.200 4H24l-2.800 10.500H7L3 4.300H-1zM8.800 17.800a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM18.800 17.800a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  talk: 'M3.500 1h17A3.500 3.500 0 0 1 24 4.500v9a3.500 3.500 0 0 1-3.500 3.500H12l-6.500 6.500V17h-2A3.500 3.500 0 0 1 0 13.500v-9A3.500 3.500 0 0 1 3.500 1zM6.200 7.200a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800zM12 7.200a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800zM17.800 7.200a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800z',
  bolt: 'M9 6.500h6l3.200 5.500-3.200 5.500H9L5.800 12zM12-1.500A13.500 13.500 0 0 1 24.500 7l2.200-.8-2.300 6.800-6-3.800 2.500-.9A9.700 9.700 0 0 0 12 2.300zM12 25.500A13.500 13.500 0 0 1-.5 17l-2.200.8L-.4 11l6 3.800-2.500.9A9.700 9.700 0 0 0 12 21.700z',
  hook: 'M12-1.500a4.300 4.300 0 0 1 2 8.100v3.200c4 .8 6.800 3.700 6.800 7.600 0 4.700-3.700 7.900-8.500 7.900-5 0-8.700-3.300-8.900-8.300L1 17l4.700-6.300L10.500 17H7.400c.2 2.600 2.100 4.300 4.900 4.300 2.700 0 4.500-1.600 4.500-3.900 0-2.200-1.700-3.800-4.300-3.800H10V6.600a4.300 4.300 0 0 1 2-8.100zM12 1.200a1.600 1.600 0 1 0 0 3.200 1.600 1.600 0 0 0 0-3.200z',
  reel: 'M17 -2L26 7 17 16 14.200 13.200 18.600 8.800H9.800V5.200H18.600L14.200.8zM7.500 8L10.300 10.800 5.900 15.200H14.700V18.800H5.900L10.300 23.200 7.500 26-1.500 17z',
  door: 'M4 0h16v24H4zM15.600 10.400a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 0 0 0-3.800z',
  bell: 'M12-1a2 2 0 0 1 2 2v.8c3.700.9 6 3.900 6 7.900v5l3 4.300H1l3-4.300v-5c0-4 2.300-7 6-7.900V1a2 2 0 0 1 2-2zM8.500 21h7a3.500 3.500 0 0 1-7 0z',
  hand: 'M23.500 7v10.500c0 4-2.600 6.500-6.500 6.500h-3.700c-2 0-3.600-.8-4.800-2.400L1.100 13.800c-.7-1-.5-2.200.4-2.900s2.100-.5 2.900.4L7.500 14.500V4.200c0-1 .7-1.700 1.600-1.700s1.600.7 1.600 1.700V11h1.100V1.700C11.800.7 12.500 0 13.400 0S15 .7 15 1.700V11h1.100V3c0-1 .7-1.700 1.600-1.700s1.600.7 1.600 1.700v8.500h1.100V7c0-1 .6-1.600 1.500-1.600s1.600.6 1.600 1.600z',
  push: 'M0 8.500h9.500V2.500L19 12l-9.500 9.500v-6H0zM20.500 1H25v22h-4.500z',
  pull: 'M24 8.500h-9.500V2.500L5 12l9.500 9.500v-6H24zM-1 1h4.500v22H-1z',
  up: 'M12-1l11 11.500h-6.500V24h-9V10.500H1z',
  down: 'M12 18L2 8h6V-1h8v9h6zM1 20h22v4.500H1z',
  box: 'M-.5 5l4-5.500h17l4 5.500v3h-25zM1 10h7.500v4.500h7V10H23v14H1z',
  board: 'M-.5 6.500c1-1.600 3-1.200 4 .3L4.800 8.500h14.400l1.300-1.700c1-1.500 3-1.900 4-.3C23 10.500 21.500 13 18.500 13h-13C2.500 13 1 10.500-.5 6.500zM3 16.500h6.500V20H3zM14.500 16.500H21V20h-6.500z'
};
// beside a bolt that can't be turned yet: what has to happen first
const why = (G, b) => { const z = G.zones[b.after]; return b.st === 'under' ? 'Clear the pile first' : G.place === 'dawn' || !z ? 'Not yet' : z.p.y < b.p.y - 6 ? 'Beat the robots down there first' : 'Beat the robots first'; };
const P = new THREE.Vector3(), O = { i: '', t: '', p: P, hold: false, key: '' };
const to = (i, t, p, h, key = 'use') => { O.i = i; O.t = t; O.key = key; O.hold = t.startsWith('Hold'); P.set(p.x, p.y + h, p.z); return O; };
// null: nothing to use. `i` alone, without words: he is at it already, so the button keeps its picture until he lets go. `news`: Nan has a gun he can buy
export function use(G, { touch = false, pad = false, news = false } = {}) {
  const H = G.hero, n = G.near, T = H.turn;
  if (T) return T.o.k >= 1 ? to('hand', 'Let go', T.o.p, 1.6) : to('bolt', '', T.o.p, 1.6);
  if (H.hook) return to(H.hook.reel ? 'reel' : 'hook', !H.hook.reel && H.hook.t > .4 && (G.stats.swings || 0) < 5 ? H.hook.h.haul?.() || 'Let go' : '', H.pos, 2);
  // a round button that a throw would hit now: how one throws, until he has done it a few times
  if (!n) { const o = G.aimKnock, b = dozing(G); if (b) return to('', why(G, b), b.p, 1.5, ''); return o && o.seen > .3 && (G.stats.knocks || 0) < KNOCK.words ? to('wrench', touch || pad ? 'Hold to throw' : 'Throw', o.p, 1.0, 'thr') : null; } const p = n.p || n.v?.p || H.pos;
  if (n.k === 'shop') return to('cart', /* beside the van she is there for the rematches */ n.v?.id === 'van' ? 'Rematch' : news ? 'New gun' : touch ? '' /* her own sign and the cart say it */ : 'Nan\'s', p, 3.1);
  if (n.k === 'van') return to('map', 'Map', p, 2.9);
  if (n.k === 'valve') return to('bolt', 'Hold to turn', p, 1.6);
  if (n.k === 'hook') return n.v.reel ? to('reel', 'Grapple', p, 1.2) : to('hook', 'Swing', p, 1.1);
  if (n.k === 'ride') return to('board', 'Ride', p, 1.3);
  if (n.k === 'off') return H.vel.length() < 9 && !touch && !G.said.has('t:off') ? to('', 'Hop off', H.pos, 2.3) : null;
  // a crate, or something he knocks on with the wrench: then the wrench is the right picture
  if (n.k === 'crate') return to(n.v.say ? 'wrench' : 'box', n.say, p, 1.5);
  return to(n.i || 'hand', n.say || '', p, n.h ?? (n.p ? 1.5 : 2.3));
}
