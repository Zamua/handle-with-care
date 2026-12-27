// the story files of the later places, as far as they exist: [[id, lines], ...]
import fs from 'fs';
export const more = [];
for (const id of ['hall', 'snow', 'cloud', 'city', 'works', 'home']) { const u = new URL(`../../src/places/${id}_story.js`, import.meta.url); if (fs.existsSync(u)) more.push([id, await import(u)]); }
