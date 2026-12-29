// The clips of a short hop over Muchelm, to the east and to the west (public/van_east.mp4, van_west.mp4): the van over a sea of cloud, with mountains that look out of it. Not part of the game: dev/hop.sh puts these scenes into Whistle Mountain and films them there.
// The side shot goes round in 14 s, so that it can be shown as often as the next place needs (src/travel/van.js)
import * as THREE from 'three'; import { Ride } from '../src/gfx/ride.js'; import { makePeaks, makeClouds } from '../src/gfx/alps.js'; import { veil } from '../src/travel/film.js';
const { sin, cos, PI, abs } = Math, Y0 = 402, FLOOR = 362;
const hop = dir => K => {
  const { act, stage, hob, fx, R, v, rnd, snd, sm } = K, ride = new Ride({ R, stage, hob, act, fx }), rel = (x, y, z) => ride.rel(x, y, z), YAW = dir * PI / 2, O = v(0, Y0, 0), q = new THREE.Quaternion(), one = v(1, 1, 1); let sea, peaks, run = 0;
  const drive = (p, yaw, pitch, roll, sh = .008) => { stage.vanFly = true; stage.van.on = true; stage.van.root.compose(v(p.x + rnd(-sh, sh), p.y + rnd(-sh, sh), p.z + rnd(-sh, sh)), q.setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')), one); stage.van.flush(); };
  // the clouds pass below: the van itself stays where it is
  const pass = (dt, speed) => { run += dt * speed; sea.material.uniforms.uRun.value.set(-dir * run, 0); };
  const light = (az, o = {}) => R.env({ ...K.place.env, az, el: 27, fog: [.0006, .05, FLOOR, .0016], cloud: .22, exposure: .78, ...o });
  return {
    lines: [], light: [],
    start() { const h = K.G.hero; h.lock = true; K.G.quiet = true; hob.on = false; stage.barge.on = false; sea = makeClouds(R, FLOOR); peaks = makePeaks(R, 175); veil(1); document.head.insertAdjacentHTML('beforeend', '<style>#bars,#sk,#pauseB,#card{display:none!important}</style>'); },
    shots: [
      // up out of the cloud, away from us
      { t: 3.0, go() { light(dir > 0 ? 300 : 60); }, each(t, dt) { pass(dt, 70); veil(1 - sm(.05, .8, t)); const k = sm(0, 1, t / 3); drive(v(0, FLOOR - 6 + (Y0 - FLOOR + 6) * k, 0), YAW + .05 * sin(t * 1.4), -.42 * (1 - k * .8), .10 * sin(t * 1.6)); ride.strap(1.2); }, cam: { at: () => v(-dir * 12.5, Y0 + 3, 6).toArray(), look: () => rel(0, 1.2, 2), mm: 22, hand: .3, f: 16, lag: 16 } },
      // from the side
      { t: 14, go() { light(28); }, each(t, dt) { pass(dt, 46); const w = PI / 7; drive(O, YAW + .03 * sin(t * w * 2), .02 * sin(t * w * 3 + 1), .06 * sin(t * w * 2 + 2), .006); ride.strap(.8); }, cam: { at: () => { const a = K.scene.film.t * PI / 7; return [dir * (1.6 + 1.1 * sin(a)), Y0 + 2.6 + .3 * cos(a), 10.2]; }, look: [dir * .9, Y0 + 2.2, 0], mm: 24, hand: 0, f: 16 } },
      // over the edge and down into the white
      { t: 3.4, go() { light(dir > 0 ? 300 : 60); snd('fall'); }, each(t, dt) { pass(dt, 80); const k = t / 3.4; drive(v(0, Y0 - (Y0 - FLOOR - 2) * k ** 2.2, 0), YAW + .04 * sin(t * 1.5), .10 + .42 * k, .10 * sin(t * 1.9), .01 + .02 * k); ride.strap(1); veil(sm(2.4, 3.3, t)); }, cam: { at: () => rel(-2.4, 3.6, -10.5), look: () => rel(.6, 1.2, 8), mm: 23, hand: .3, f: 16 } },
    ],
    end() { for (const m of [sea, peaks]) { R.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } veil(0); ride.off(); stage.vanFly = false; },
  };
};
export const hops = K => ({ east: hop(1)(K), west: hop(-1)(K) });
