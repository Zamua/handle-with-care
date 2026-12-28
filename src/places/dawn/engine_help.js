// Everybody he has helped or beaten stands round the last fight, each beside a lamp with a bell, and can be called once (as the neighbors in home/calls.js; how it looks: engine_folk.js). They hold it, pull it, lift it, and it stands open. What he does with that is his business
import * as THREE from 'three'; import { state } from '../dawn_rules.js'; import { hold, open, free, get } from './engine_rules.js';
const V3 = THREE.Vector3, { sin, cos, PI } = Math, M = [-35.5, 3.2, 33];
export const ready = 'bay:call';
// id, where the lamp stands (degrees round the floor, 0 = south, 90 = the sea), where they wait themselves [x, z, yaw], when they have hold of it, what comes of it and for how long, their line
export const CREW = [
  { id: 'oakley', deg: 62, r: 14.4, at: [-21.6, 41.3, -2.2], when: 1.7, how: 'strip', T: 6.5, say: 'c_oakley' },
  { id: 'ambrose', deg: 24, r: 14.4, at: [-28.4, 49.6, -2.7], when: 2.2, how: 'blind', T: 6.8, say: 'c_ambrose' },
  { id: 'brothers', deg: 343, r: 14.4, at: [-39.6, 54.4, PI], when: 2.7, how: 'split', T: 6.8, say: 'c_brothers' },
  { id: 'sergeant', deg: 303, r: 14.4, at: [-48.2, 43.4, 2.1], when: 2.6, how: 'sit', T: 6.5, say: 'c_sergeant' },
  { id: 'auction', deg: 238, r: 14.4, at: [-49.6, 22.4, 1.0], when: 2.3, how: 'bow', T: 6.8, say: 'c_auction' },
  { id: 'plough', deg: 205, r: 14.4, at: [-43.4, 12.4, .3], when: 2.9, how: 'kneel', T: 6.8, say: 'c_plough' },
  { id: 'stacker', deg: 168, r: 14.4, at: [-30.6, 13.0, -.2], when: 2.5, how: 'hold', T: 6.8, say: 'c_stacker' },
  { id: 'plum', deg: 126, r: 14.4, at: [-22.4, 24.0, -1.0], when: 2.5, how: 'float', T: 6.8, say: 'c_plum' },
];
export function crew(G) {
  const N = state(G).neighbors || G.home.neighbors, L = CREW.map(c => { const w = c.deg * PI / 180, p = new V3(M[0] + sin(w) * c.r, M[1], M[2] + cos(w) * c.r), yaw = w + PI; return { ...c, who: c.id, engine: 1, need: ready, p, yaw, face: yaw, at: c.at, r: 30, st: 'wait', t: 0, L: [], lamp: p.clone().setY(p.y + 2.3), mouth: p.clone().setY(p.y + 1), hit: 0, call: 'Call', say: 'Call', line: c.say, own: { T: c.when + 1, pick: G => { const E = get(G); return free(E) && E.f.by?.id !== c.id ? [E.f] : []; }, step } }; });
  N.push(...L); return L;
}
function step(G, n) { const E = get(G); if (!E || E.ph === 2) return; if (n.hit < 1) { n.hit = 1; n.from = E.f.pos.clone(); hold(E, n); G.emit('enginehelp', { n }); if (!G.said.has(n.line)) { G.said.add(n.line); G.emit('say', { id: n.line, now: 1 }); /* whoever speaks makes way: it tells what is happening */ } } if (n.hit < 2 && n.t >= n.when) { n.hit = 2; open(E.f, n.how, n.T, n); G.emit('enginecaught', { n }); } }
