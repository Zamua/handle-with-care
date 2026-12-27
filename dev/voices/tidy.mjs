// node dev/voices/tidy.mjs: throws away recordings of lines that nobody says any more
import fs from 'fs'; import * as A from '../../src/story.js'; import * as B from '../../src/places/wood_story.js'; import { more } from './places.mjs'; import { nameOf } from '../../src/speech.js';
const V = JSON.parse(fs.readFileSync('src/voices.json')), O = 'public/snd/voice', on = new Set([A, B, ...more.map(m => m[1])].flatMap(S => [...Object.values(S.TALK), ...Object.values(S.LINES)].flat()).map(([w, t]) => nameOf(w, t))); let n = 0;
for (const f of fs.readdirSync(O)) if (!on.has(f.slice(0, -4))) { fs.unlinkSync(`${O}/${f}`); n++; } const K = Object.entries(V).filter(([k]) => on.has(k));
fs.writeFileSync('src/voices.json', '{\n' + K.map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}\n'); console.log(n, 'thrown away,', K.length, 'of', on.size, 'lines have a voice');
