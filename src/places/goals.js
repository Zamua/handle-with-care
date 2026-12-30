// What he is after, for the pause page: one goal, and under it the steps he knows of. It is worked out afresh from the state of the game each time, so it fits an old save as well (test: dev/goals.mjs).
// A place is a list of chapters: [goal, ...stages]. A stage is one step, or a list of steps he may take in any order. The next stage is only shown once the one before is done, so nothing is given away.
// A step: [words, done(G), at(G)]. at: where in the world it is, { x, y, z }; things that move are asked anew each time. Few words, plain ones, and nothing he hasn't seen or been told
import { FIGHTS } from './goal_fights.js'; import { WAYS, NOW, along } from './ways.js'; import { wishes } from './city/wishes.js';
const did = (...k) => G => k.some(k => G.done.has(k)), said = k => G => G.said.has(k), beat = did('beat', 'end');
const won = id => G => !!G.zones[id]?.fin || G.done.has('z:' + id), valve = (G, id) => G.valves.find(o => o.id === id), wound = id => G => G.done.has('r:' + id) || valve(G, id)?.k >= 1;
// he has reached this checkpoint, or a later one. Only for places with one way through
const past = id => G => G.checks.indexOf(G.check) >= G.checks.findIndex(k => k.id === id);
const check = id => G => G.checks.find(k => k.id === id)?.p, zone = id => G => G.zones[id]?.p, bolt = id => G => valve(G, id)?.p, spot = (x, y, z) => () => ({ x, y, z }), or = (...L) => G => { for (const f of L) { const p = f(G); if (p) return p; } };
const to = (t, id) => [t, past(id), check(id)], win = (t, id) => [t, won(id), zone(id)], turn = (t, id) => [t, wound(id), bolt(id)], hit = (t, id, ...more) => [t, did('n:' + id, ...more), G => G.knocks.find(o => o.id === id)?.p];
// the robot that is nearest to him, so that the last one behind a crate is found
function foe(G) { let o = null, b = 1e9; for (const f of G.foes) { const d = f.dead || f.gone || f.zone !== G.fight ? 1e9 : f.pos.distanceToSquared(G.hero.pos); if (d < b) { b = d; o = f; } } return o; }
// the boss himself once he is there
const last = (t, id, done = beat) => [t, done, or(G => G.foes.find(f => f.k.boss && !f.dead)?.pos, zone(id))], lamps = (t, id, done = did('lit:' + id)) => [t, done, bolt('lamps_' + id)];
const part = (t, id) => [t, did('part:' + id), G => G.city?.goals?.[id]], back = (t, id) => [t, did('d:clock-' + id), or(G => G.tower?.way?.at, bolt('clock-' + id))];
// level 1: the street is blocked, and the way over the roofs begins right there with a cart. The next thing to climb on, and from the bottom again if he has fallen off
const ROOFS = [[-81.2, 10.4, 8.6], [-82.4, 12.1, 3.4], [-87.4, 14.4, 5.8], [-87.2, 15.6, -7.4], [-87.4, 16.4, -20.6]].map(([x, y, z]) => ({ x, y, z })), roofs = G => { const p = G.hero.pos; if (p.z < -22) return; let i = 0; ROOFS.forEach((q, k) => { if (Math.abs(p.y - q.y) < .8 && Math.hypot(p.x - q.x, p.z - q.z) < 6) i = k + 1; }); return ROOFS[i]; };
// level 8: from the quay a balloon goes up to the hill's street
const balloon = G => { const o = G.hero.pos.y < 8 && G.home?.balloons.find(o => o.id === 'onward'), h = valve(G, 'lamps_hill')?.p; return o && h && G.hero.pos.distanceTo(o.a) < G.hero.pos.distanceTo(h) ? o.m.pos : null; };
export const GOALS = {
  quay: [['Get Mrs Oakley\'s house back', ['Get the tacker down', G => !!G.arms.tacker || past('roofs')(G), or(G => G.knocks.find(o => o.id === 'tacker' && !o.done)?.p, spot(-77.8, 8, 29))],
    ['Go over the roofs to the market', past('market'), or(roofs, check('market'))], win('Clear the market', 'market'), turn('Open the shutter', 'shutter'), to('Ride the rail to the harbour', 'pier1'), win('Clear the pier', 'pier1'), turn('Raise the ring on the crane', 'gap'), to('Swing to the next pier', 'pier2'),
    win('Clear the second pier', 'pier2'), to('Cross to the lighthouse', 'light'), last('Beat the Foreman', 'light')]],
  wood: [['Save the big tree',
    to('Climb up into the trees', 'ring'), to('Cross the rope bridge', 'deck'), win('Clear the deck', 'deck'), turn('Open the gate', 'shutter'), to('Slide down the parcel line', 'camp'), win('Clear the camp', 'camp'), hit('Get the gate open', 'camp', 'd:bar2'), to('Swing across to the big tree', 'base'), to('Climb the big tree', 'top'), last('Stop them at the top', 'top')]],
  hall: [['Find our street', turn('Get out of the dark room', 'hatch'), ['Look along the shelves', said('h_bake'), check('bakery')]],
    ['Catch the train', ['Get down to the big door', said('locks'), check('square')],
      [['Bolt in the parcel works', did('r:works'), bolt('works')], ['Bolt past the houses', did('r:houses'), bolt('houses')], ['Bolt past the lighthouse', did('r:lock3'), bolt('lock3')]], last('Get through the big door', 'door')]],
  snow: [['Catch the train',
    to('Get to the village', 'village'), to('Get to the ski lift', 'slide'), to('Ride down to the station', 'yard'), win('Clear the station', 'yard'), turn('Turn the points', 'points'), turn('Swing the signal across', 'signal'), to('Get onto the train', 'wagon')],
    ['Stop the train', turn('Leave the robots\' wagon behind', 'couple'), to('Get to the front', 'front'), win('Clear the front wagon', 'flat'), last('Stop the engine', 'top')]],
  cloud: [['Stop the sale',
    to('Go to the market', 'market'), hit('Start the fan', 'air', 'z:deck'), ['Ride the wind up', G => won('deck')(G) || !!G.zones.deck?.on, zone('deck')], win('Clear the big deck', 'deck'), turn('Start the big fan', 'fan1'), to('Ride the wind to the tower', 'vane'), to('Get down to the nets', 'net'), to('Take a house up to the theatre', 'back'),
    win('Clear the back of the stage', 'back'), turn('Raise the curtain', 'curtain'), last('Beat the Auctioneer', 'stage')]],
  city: [['Find out who made Dennis', ['Ask down in the street', did('met:dot'), G => G.city?.goals?.dot]],
    ['Get to Mrs Tock in the big clock', [part('Wheel, at a café', 'wheel'), part('Pendulum, in the park', 'pendulum'), part('Clock hand, on a tower', 'hand')],
      [back('Put the wheel back', 'wheel'), back('Put the pendulum back', 'pendulum'), back('Put the hand back', 'hand')], last('Save the clock tower', 'tower')]],
  works: [['Get Dennis to the workbench',
    to('Climb the copper', 'hall'), to('Cross the first hall', 'village'), turn('Wake the big wheel', 'great'), to('Ride the wheel up', 'line'), to('Get past the painting line', 'school'), to('Go on through the factory', 'pots'), to('Get past the teapots', 'wheel'), turn('Start the next wheel', 'big'), to('Run through the wheel', 'rings'),
    to('Swing across the rings', 'plates'), win('Clear the last hall', 'plates'), turn('Open the round window', 'dial'), last('Get to the workbench', 'boss')]],
  // the harbour is not asked for by the house on the crane, the other three are (home_rules.js)
  home: [['Get the teapot off Hob\'s roof', lamps('Lamps at the harbour', 'harbour', did('lit:harbour', 'lit:market', 'lit:front', 'lit:hill')), [lamps('Lamps in the market', 'market'), ['Lamps on the hill', did('lit:hill'), or(balloon, bolt('lamps_hill'))], lamps('Lamps at the harbour front', 'front')],
    ['Knock at the house on the crane', did('net'), or(G => G.home?.house?.p, zone('yard'))], last('Beat the two Foremen', 'yard')]],
  ship: [['Find Hob\'s house',
    ['Find a way in', did('d:coats'), spot(56, 10, 67)], turn('Move the living room', 'room1'), turn('Move the next room', 'room2'), turn('Take the last room up', 'room3'), win('Get through the ballroom', 'ball'), win('Save Hob\'s shop', 'shop'), ['Take the teapot', did('teapot'), or(G => G.house9?.pot, zone('shop'))]],
    ['Take Mr Stowe his teapot', turn('Get out of the shop', 'out'), ['Go down to his door', said('derek'), check('door')], last('Get through to Mr Stowe', 'boss', did('bare', 'beat', 'end'))]],
  dawn: [['Help everybody home', [['Help at the market', did('lit:market'), or(G => ['stack1', 'stack2', 'stack3'].map(id => valve(G, id)).find(o => o && o.k < 1)?.p, check('market'))], ['Help on the hill', did('lit:hill'), or(G => G.dawn?.carry?.m?.pos, check('hill'))], ['Help at the lighthouse', did('lit:rock'), or(bolt('lamp'), check('rock'))]]],
    ['Get the key for Dennis\'s clock', ['Get back to the harbour', did('chased'), check('bay')], last('Stop the engine', 'bay')]],
  heap: [['Find Dennis',
    ['Pick up the washing machine', G => !!G.arms.spin || past('gorge')(G), spot(0, 0, 43.5)], win('Clear the yard', 'yard'), to('Swing across the gap', 'top'), win('Clear the platform', 'top'), to('Bounce over the beds', 'walls'), to('Jump up between the walls', 'baskets'), to('Cross on the baskets', 'wheel'), to('Ride the big wheel up', 'last'), to('Get to the very top', 'squeeze'), last('Beat the Squeeze', 'squeeze')]],
  rust: [['Follow the smoke', ['Take the Captain\'s ship', G => !!G.arms.bottle || past('pier')(G), spot(-2.2, 2.4, 43.4)], win('Clear the cove', 'cove'), to('Go out onto the pier', 'pier'), to('Swing round the mast', 'barge'), to('Swing over to the big ship', 'galleon'), to('Ride the chain down', 'liner'), win('Clear the sun deck', 'sundeck'), to('Bounce up on the sails', 'nest'), to('Ride up the tall mast', 'boom'),
    to('Cross on the long arms', 'high'), to('Swing round all three masts', 'last'), to('Ride the chain to the fort', 'salvager'), last('Beat the Salvager', 'salvager', did('beat', 'end', 'z:salvager'))]],
  twice: [['Find Dennis',
    win('Clear the loading deck', 'dock'), to('Hang on the ropes', 'shutter'), to('Get through the shutter', 'pairs'), to('Pull one rope, take the other', 'cork'), to('Ride the tight rope up', 'shop'), win('Clear the stamping hall', 'shop'), to('Get past the stamps', 'ring'), to('Ride the chairlift', 'last'), to('Get up to the roof', 'control'), last('Beat Quality Control', 'control')]],
};
// the morning after the first story: a parcel stands beside the van, and then the van takes him on to the second one
const after = G => G.place === 'dawn' && G.done.has('end') && !G.at?.heap && !G.dawn?.rise && G.stand ? G.said.has('parcel') ? ['Find Dennis', 'Take the van to Sheen', { x: G.stand[0], y: G.stand[1], z: G.stand[2] }] : ['A quiet morning', 'Look at the parcel by the van', { x: -75.2, y: 8, z: 36.4 }] : /* a place without a van of its own: the pause menu brings him back to it */ G.place === 'rust' && G.done.has('end') && !G.at?.twice ? ['Find Dennis', 'Go back to the van', null] : null;
// ---- where exactly he goes for a step: { at, way, now }. way: which spot of the way it is, so that the marker comes again with each. now: a few words under the step, when something else comes first
// A bolt sleeps until the fight round it is won: then the fight is what comes next, and in a fight the robot that is nearest. Nothing here ever points to a bolt that can't be turned yet (test: dev/goals.mjs)
const FIRST = 'Beat the robots there first', SAY = { home: { hill: 'Beat the robots on the square' } };
export const sleeps = (G, p) => { const o = p && G.valves.find(o => o.k < 1 && o.st !== 'ready' && o.st !== 'rise' && Math.hypot(o.p.x - p.x, o.p.y - p.y, o.p.z - p.z) < .1); return o && (o.st === 'under' || o.after && !G.zones[o.after]?.fin) ? o : null; };
// the bolt right beside him that can't be turned yet
export const dozing = G => !G.fight && !G.hero.lock && !G.hero.dead && G.valves?.find(b => b.k < 1 && Math.abs(b.p.y - G.hero.pos.y) < 3 && Math.hypot(b.p.x - G.hero.pos.x, b.p.z - G.hero.pos.z) < 3.4 && sleeps(G, b.p)) || null;
// the words for a fight that comes first. Where things are hauled (level 10) nobody is there to be beaten
export const first = (G, id) => G.place === 'dawn' ? undefined : SAY[G.place]?.[id] || FIRST;
function whither(G, q) {
  const F = G.fight; if (F && !F.boss) { const f = foe(G), n = G.foes.filter(f => !f.dead && !f.gone && f.zone === F).length; return { at: f?.pos /* nobody for a moment, between two waves */, way: `${F.id} ${F.wave} ${n && n < 3 ? n : ''}`, now: G.valves.some(o => o.after === F.id && o.k < 1) ? first(G, F.id) : undefined }; }
  const own = NOW[G.place]?.[q[0]]?.(G); if (own?.at) return { at: own.at, way: own.n, now: own.at.now };
  let to = q[2](G), now, stop; if (!to) return {}; const o = sleeps(G, to); if (o && o.st !== 'under') { const z = G.zones[o.after]; now = first(G, z.id); to = z.p; stop = p => Math.abs(p.y - z.p.y) < 6 && !!z.inside?.(p.x, p.z); }
  const L = WAYS[G.place]?.[q[0]]; if (!L) return { at: to, now, way: o ? 'first' : undefined }; const w = along(G, L, to, stop); return { at: w.at, way: w.n + (o ? 'f' : ''), now: w.at.now || now };
}
// { goal, over, steps: [{ t, ok, at, now }], at, tip }: the steps to show, at most three: those of this stage, or this one and the two behind him. at: where to go next, the nearest one if there are several
// Steps of one stage are done one after the other, as they stand in the list, and only the first open one has a place
export function goalOf(G) {
  const A = after(G); if (A) return { goal: A[0], over: false, steps: [{ t: A[1], ok: false, at: A[2], way: undefined, now: undefined }], at: A[2], tip: null, i: 99, way: undefined, stay: false };
  const C = GOALS[G.place]; if (!C) return null; const L = C.flatMap(([goal, ...S]) => S.map(s => ({ goal, steps: Array.isArray(s[0]) ? s : [s] }))), over = beat(G), fin = s => s.steps.every(q => q[1](G)); let i = 0; if (over) i = L.length; else for (let k = L.length - 1; k >= 0; k--) if (fin(L[k])) { i = k + 1; break; }
  // the last step may be done a moment before the level counts as won
  const now = L[i], goal = (now || L.at(-1)).goal, show = [], put = (q, ok) => { const w = ok || show.some(s => !s.ok) ? {} : whither(G, q), p = w.at; show.push({ t: q[0], ok, at: p ? { x: p.x, y: p.y, z: p.z } : null, way: w.way, now: w.now }); };
  if (now?.steps.length > 1) for (const q of now.steps) put(q, q[1](G)); else { for (const s of L.slice(0, i).filter(s => s.goal === goal && s.steps.length === 1).slice(-2)) put(s.steps[0], true); if (now) put(now.steps[0], false); }
  // against a boss: what can be done right now
  const boss = G.fight?.boss && (now || G.dawn?.tilly?.st === 'fight') && G.foes.find(f => f.k.boss && !f.dead && f.st !== 'enter' && f.st !== 'sleep'), tip = boss && FIGHTS[boss.t]?.(boss, G) || null; if (tip) { if (show.length > 2) show.shift(); show.push({ t: tip[0], ok: false, at: tip[1], tip: true }); }
  const open = show.filter(s => s.at); return { goal, over: !now && !tip, steps: show, at: tip ? tip[1] : open[0]?.at || null, i, way: G.tower?.way?.n ?? show.find(s => !s.ok && !s.tip)?.way, stay: !!G.tower?.far || !!tip?.[3], tip: tip && { t: tip[0], n: tip[2] || 0, hp: boss.hp } };
}
// what somebody has asked him for on the side, the latest first: [{ id, t, who, at: [{ x, y, z }, ...] }]. It goes on when the place itself is done
export const favorsOf = G => G.place === 'city' ? wishes(G) : [];
