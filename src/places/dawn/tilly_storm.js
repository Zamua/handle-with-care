// The one number that drives the weather and the water round Big Tilly. No drawing in here, it runs in node too.
// T.storm: 0 (the bright calm bay) .. 1 (the worst of it). Sky, rain, lightning, wind, swell, spray and music all follow it, and only it. T.flare: 0..1, for a second or two after a piece has come out of her or she has roared: on top of it, for lightning and gusts. T.clock: seconds, never set back, the time of the waves.
// asleep 0; she swims off: a first dark edge; the entrance leads it by itself through T.stormTo; then it gets worse from round to round, and once nothing hurts her any more it is over in about ten seconds.
import { damp } from './tilly_rig.js';
export const STORM = { lure: [.10, .42], round: [.62, .8, 1], calm: 0 };
// the further out she has led him, the darker it gets
const lure = T => { const k = Math.min(1, Math.max(0, (T.ls || 0) / Math.max(1, (T.lead?.end || 1) - 130))); return STORM.lure[0] + (STORM.lure[1] - STORM.lure[0]) * k ** 1.7; };
export function storm(T, dt) {
  T.clock = (T.clock || 0) + dt; T.flare = Math.max(0, (T.flare || 0) - dt / 1.8); const s = T.st, to = T.stormTo ?? (s === 'lure' ? lure(T) : s === 'intro' || s === 'fight' ? STORM.round[T.round] : STORM.calm);
  T.storm = damp(T.storm || 0, to, s === 'end' || s === 'back' ? .35 : T.stormTo != null ? 3 : s === 'lure' ? .16 : .5, dt); if (T.storm < .002 && !to) T.storm = 0; /* never while it is on its way up: the first steps are that small */ return T.storm;
}
export const flare = (T, k = 1) => { T.flare = Math.max(T.flare || 0, k); };
// The waves it raises: sim/swell.js, what she does to them: tilly_swell.js
