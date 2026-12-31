// the rules and all places in one piece, for the tests that run in node (so that who works only in one place is known too)
export { Game, moved } from '../src/sim/game.js'; export { PLACES } from '../src/places/index.js'; export { KIND } from '../src/sim/foes.js';
export { Mover } from '../src/sim/phys.js';
export { Cam } from '../src/cam.js'; export { camStep } from '../src/gfx/boots.js'; export { steer, follow } from '../src/sim/tilt.js';
export { mount } from '../src/sim/plate.js';
export { layout } from '../src/sim/edge.js';
export { goalOf, GOALS, sleeps } from '../src/places/goals.js';
export { WAYS, NOW } from '../src/places/ways.js';
export { LOOKS } from '../src/places/looks.js';
export { goals as cityGoals } from '../src/places/city/start.js';
export { covers } from '../src/places/stacker_moves.js';
export { SIZE, Round, FLY } from '../src/places/city_life.js';
export * as bouts from '../src/sim/bouts.js';
export { rails } from '../src/places/snow_rails.js';
export { Race, coursesOf, spotOf, racesFrom, racesMerge } from '../src/sim/races.js';
export * as sky from '../src/places/city/sky.js'; export * as skyTracks from '../src/places/city/sky_tracks.js';
