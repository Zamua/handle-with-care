// The van's trips in the save: node dev/trip.mjs
import assert from 'node:assert/strict'; import { trip, flies, mayFly, choices, story, vanFrom, parked, gone, STOPS } from '../src/travel/trip.js';
const P = { quay: { first: 'home' }, wood: { first: 'land' }, hall: { first: 'in' }, snow: { first: 's' }, dawn: { first: 'd', stays: true } }, base = { money: 5, open: ['quay'], lost: ['a'] };
const old = { ...base, place: 'wood', check: 'camp', done: ['z:deck'], said: ['t:boom', 'x'], gone: ['c1'], at: { quay: { check: 'light', done: ['end'], said: ['q'], gone: ['c9'] } } }, keep = structuredClone(old);
let r = trip(old, 'quay', P, true); assert(r.back && !r.first); assert.deepEqual([r.q.check, r.q.done, r.q.gone, r.q.place], ['home', ['end'], ['c9'], 'quay']); assert.deepEqual(old, keep, 'the old save is left alone');
r = trip(r.q, 'wood', P, true); assert.deepEqual([r.q.check, r.q.done, r.q.said, r.q.gone], [old.check, old.done, old.said, old.gone], 'there and back changes nothing'); assert.deepEqual(r.q.at, { quay: { ...old.at.quay, check: 'home' } }); assert.equal(r.q.money, 5);
r = trip(old, 'quay', P); assert.deepEqual([r.back, r.q.done, r.q.said, r.q.gone, r.q.check], [true, ['end'], ['q'], ['c9'], 'home'], 'on foot too a finished place stays finished');
r = trip({ ...old, place: 'quay', at: {} }, 'wood', P, true); assert(r.first && !r.back); assert.deepEqual([r.q.said, r.q.done], [['t:boom'], []]);
r = trip({ ...old, at: { dawn: { check: 'x', done: ['end'], said: [], gone: [] } } }, 'dawn', P); assert(r.back);
assert(flies('quay', 'wood') && !flies('quay', 'quay') && flies('wood', 'hall') && !flies('snow', 'hall') && !flies('hall', 'quay') && !flies('quay', 'dawn'));
// the whole story, place by place: s(place, done, those before it are over)
const IDS = ['quay', 'wood', 'hall', 'snow', 'cloud', 'city', 'works', 'home', 'ship', 'dawn'], s = (n, done, o = {}) => { const i = IDS.indexOf(n), at = Object.fromEntries(IDS.slice(0, i).map(k => [k, { done: k === 'city' ? ['met:dot', 'end'] : ['end'] }])), q = { place: n, done, at, open: IDS.slice(0, i + 1) }; if (o.in) { q.at = { ...at, [n]: { done } }; delete q.at[o.in]; q.place = o.in; q.done = at[o.in]?.done || ['end']; } return q; };
const see = q => Object.entries(choices(q)).map(([k, c]) => `${k}:${c.to || '-'}${c.more ? '+' + c.more : ''}${c.on ? '!' + c.on : ''}`).join(' ');
const is = (q, may, want, from) => { assert.equal(mayFly(q), may, q.place + ' may fly'); if (may) assert.equal(see(q), want); if (from !== undefined) assert.equal(vanFrom(q), from); };
is(s('quay', []), false); is(s('quay', ['end']), true, 'wood:wood!to'); is(s('wood', []), false); is(s('wood', ['z:deck']), true, 'quay:quay'); is(s('wood', ['end']), true, 'quay:quay snow:hall!to');
is(s('hall', []), false, '', null); is(s('snow', ['end']), false, '', null); is(s('cloud', ['end']), false, '', null); is(s('city', []), false, '', null);
is(s('city', ['met:dot']), true, 'quay:quay wood:wood snow:snow+hall cloud:cloud', 'city'); is(s('city', ['met:dot'], { in: 'snow' }), true, 'quay:quay wood:wood snow:-+hall cloud:cloud city:city!to', 'snow'); is(s('city', ['met:dot', 'end']), true, 'quay:quay wood:wood snow:snow+hall cloud:cloud city:-+works!more', 'city');
is(s('works', []), false, '', 'city'); is(s('works', ['end'], { in: 'city' }), true, 'quay:home!to wood:wood snow:snow+hall cloud:cloud city:-+works'); is(s('home', []), false, '', null); is(s('home', ['x'], { in: 'cloud' }), true, 'quay:home!to wood:wood snow:snow+hall city:city+works'); is(s('ship', ['x'], { in: 'cloud' }), true, 'quay:ship!to wood:wood snow:snow+hall city:city+works');
is(s('dawn', ['x']), false, '', null); is(s('dawn', ['end']), true, 'wood:wood snow:snow+hall cloud:cloud city:city+works', 'dawn'); is(s('dawn', ['end'], { in: 'hall' }), false, '', 'snow'); assert.equal(story(s('dawn', ['end'])), null);
// on the great ship the van stands at the hatch: he may go and come back to where he was
is(s('ship', ['x']), true, 'wood:wood snow:snow+hall cloud:cloud city:city+works', 'ship'); is(s('ship', ['x', 'end']), false, '', null); assert(flies('ship', 'cloud') && flies('cloud', 'ship') && !flies('home', 'ship') && !flies('ship', 'dawn'));
assert.deepEqual([s('snow', ['x']), s('city', []), s('city', ['met:dot']), s('home', []), s('ship', ['x']), s('dawn', ['x']), s('dawn', ['end']), s('hall', [])].map(gone), ['in the snow', 'in the snow', null, 'in the post', null, 'after the end', null, null]);
// wherever he is with the hoverboard, the story can be reached from the map, or he is in it
for (const n of ['city', 'works', 'home', 'ship', 'dawn']) for (const k of STOPS) { const i = IDS.indexOf(k); if (i >= IDS.indexOf(n)) continue; const q = s(n, n === 'city' ? ['met:dot'] : ['x'], { in: k }), c = Object.values(choices(q)); assert(c.some(c => c.on), `${n} from ${k}`); }
console.log('trips ok');
