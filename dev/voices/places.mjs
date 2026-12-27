// the story files of the later places, as far as they exist: [[id, lines], ...]
import fs from 'fs';
export const more = [];
for (const id of ['hall', 'snow', 'cloud', 'city', 'works', 'home', 'ship']) { const u = new URL(`../../src/places/${id}_story.js`, import.meta.url); if (fs.existsSync(u)) more.push([id, await import(u)]); }
// what the people of the harbor and of the forest say to each other
for (const id of ['quay', 'wood', 'hall', 'snow', 'cloud']) { const u = new URL(`../../src/places/${id}_talk.js`, import.meta.url); if (fs.existsSync(u)) { const T = await import(u); more.push([id, { TALK: { heard: T.HEARD.flatMap(h => h.L), hail: T.HAIL.flatMap(h => h.filter(Array.isArray)), hooray: T.HOORAY }, LINES: {} }]); } }
// and what they say there at night
{ const u = new URL('../../src/places/home_talk.js', import.meta.url); if (fs.existsSync(u)) { const T = await import(u); more.push(['home', { TALK: { heard: T.HEARD.flatMap(h => h.L), hail: T.HAIL.flatMap(h => h.filter(Array.isArray)), hooray: T.HOORAY }, LINES: {} }]); } }
// the people of the city say theirs in the street (city/people_talk.js): one group per talk
const C = new URL('../../src/places/city/people_talk.js', import.meta.url); if (fs.existsSync(C)) { const { lines } = await import(C), LINES = {}; for (const [who, text, where] of lines()) (LINES[where] ??= []).push([who, text]); more.push(['city', { TALK: {}, LINES }]); }
