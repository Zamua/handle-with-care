// The van's trips in the save: node dev/trip.mjs
import assert from 'node:assert/strict'; import { trip, flies, mayFly } from '../src/travel/trip.js';
const P = { quay: { first: 'home' }, wood: { first: 'land' }, hall: { first: 'in' }, dawn: { first: 'd', stays: true } }, words = () => ['w'], base = { money: 5, open: ['quay'], lost: ['a'] };
const old = { ...base, place: 'wood', check: 'camp', done: ['z:deck'], said: ['t:boom', 'x'], gone: ['c1'], at: { quay: { check: 'light', done: ['end'], said: ['q'], gone: ['c9'] } } }, keep = structuredClone(old);
let r = trip(old, 'quay', P, words, true); assert(r.back && !r.first); assert.deepEqual([r.q.check, r.q.done, r.q.gone, r.q.place], ['home', ['end'], ['c9'], 'quay']); assert.deepEqual(old, keep, 'the old save is left alone');
r = trip(r.q, 'wood', P, words, true); assert.deepEqual([r.q.check, r.q.done, r.q.said, r.q.gone], [old.check, old.done, old.said, old.gone], 'there and back changes nothing'); assert.deepEqual(r.q.at, { quay: { ...old.at.quay, check: 'home' } }); assert.equal(r.q.money, 5);
r = trip(old, 'quay', P, words); assert.deepEqual([r.back, r.q.done, r.q.said, r.q.check], [false, ['again'], ['w'], 'home'], 'without the van as before');
r = trip({ ...old, place: 'quay', at: {} }, 'wood', P, words, true); assert(r.first && !r.back); assert.deepEqual([r.q.said, r.q.done], [['t:boom'], []]);
r = trip({ ...old, at: { dawn: { check: 'x', done: ['end'], said: [], gone: [] } } }, 'dawn', P, words); assert(r.back);
assert(flies('quay', 'wood') && !flies('quay', 'quay') && !flies('wood', 'hall')); assert(!mayFly('quay', new Set()) && mayFly('quay', new Set(['end'])) && mayFly('quay', new Set(['again']), { wood: {} }) && mayFly('wood', new Set(['z:deck'])) && !mayFly('wood', new Set()) && !mayFly('hall', new Set(['end'])));
console.log('trips ok');
