// Where the Lost Property of each level lies, instead of where the bake says: always off the way, up where it takes a few jumps in a row, a ride or good timing (the user, 2026-12-27). The ids and how many there are stay as they are, old saves know them. How to get to each one, and the test for it: dev/lost.mjs
// at: id: [x, y, z], y is the floor under it. on: it rides on that lift. add: small rafts (lifts) and rings that lead there; ph = where in its round a raft begins (0 to 1)
const raft = (id, x, y, z, to = [0, 0, 0], T = 6, ph = 0, o = {}) => ({ k: 'lift', id, p: [x, y, z], size: [3, .5, 2.6], to, sway: [0, 0, 0], bob: .12, T, ph, ...o }), ring = (id, x, y, z, len = 6.2) => ({ k: 'hook', id, p: [x, y, z], len });
export const LOST = {
  quay: {
    at: {
      teapot: [-74.8, 14.42, 47.8],         // Hob's own roof, up on the chimney
      kite: [-71.4, 28.12, -7.6],           // the tip of the big crane over the lane
      cat: [-48.3, 21.22, -37.3],           // a chimney by the cable car
      t_glasses: [-152.3, 42.93, -80.3],    // over the roofs of the top street, the last chimney
      t_anchor: [-129.3, 22.92, -2.8],      // a ledge under the second street
      t_sandwich: [-154.3, 56.27, -7.3],    // a corner of the bell tower
      t_flag: [-111.8, 35.75, 94.8],
      bottle: [-14.3, 10.7, 43.1],          // the barrel on the ferry's mast
      t_mill: [-1.8, 42.61, -117.3],        // the cap of the windmill
      globe: [63.3, 21.12, -47.3], tuba: [78.3, 23.12, -34.8],   // the two harbor cranes
      glasses: [76.3, 34.42, 64.8],         // the gallery of the lighthouse
      brolly: [-67.3, 22.6, 20.4],         // over the long rope from the bell tower: only a hop on it gets there
    },
    on: { trumpet: 'lp_market', welly: 'lp_sea3' },
    add: [
      raft('lp_market', -88, 23.5, -52, [26, 0, 0], 13),
      raft('lp_sea1', 24, 5.4, 64, [0, 2.4, 0], 6), raft('lp_sea2', 36, 10.2, 58, [0, 0, 12], 8, .3), raft('lp_sea3', 48, 14, 68, [8, 0, 0], 9, .6),
      raft('lp_mill1', 8.6, 35.6, -124, [0, 0, 6], 6), raft('lp_mill2', 5.4, 39.4, -126.6, [-10, 0, 0], 7, .5),
      raft('lp_crane1', 56, 9.6, -65, [0, 0, 7], 7), raft('lp_crane2', 53.4, 14.2, -53, [0, 0, 7], 7, .5),
      raft('lp_light1', 66, 11, 66, [0, .9, 0], 5), raft('lp_light2', 69, 16.2, 74, [6, 0, 0], 7, .3), raft('lp_light3', 81, 21, 75, [7, 0, -4], 7, .6), raft('lp_light4', 89, 25.8, 66, [0, 0, -9], 8, .1), raft('lp_light5', 83, 30.4, 53, [-9, 0, 0], 8, .4),
    ],
  },
  wood: {
    at: {
      boot: [-80.8, 12.13, 97.8], v_jam: [-56.3, 14.01, 95.3], umbrella: [-62.4, 16.8, 20.6], wig: [49, 13, 41], ladder: [126.2, 23.12, 27.8], antler: [145.7, 21.12, -40.2], kettle: [116.7, 18.54, -39.2],
      teeth: [175.2, 20.95, -56.2], v_nest: [-80.8, 12.22, 23.3], v_scope: [-42.3, 32.47, -59.2], v_gnome: [43.7, 9.95, 74.3], oar: [169.7, 19.02, -90.7],
    },
    on: { spoon: 'lp_west2', pillow: 'lp_tree2', v_glove: 'lp_east', v_flute: 'lp_north2', plate: 'lp_root', v_hat: 'lp_log', v_saw: 'lp_saw3', cake: 'lp_cake2' },
    add: [
      raft('lp_tree1', 123, 37, -84, [0, 3, -26], 12), raft('lp_tree2', 113, 41.6, -112, [0, 3, 22], 11, .4), raft('lp_east', 97, 25.4, -80, [0, 0, 20], 11), raft('lp_north1', 26, 25, -96, [-14, 0, 0], 8), raft('lp_north2', 6, 30, -102, [10, 0, 0], 7, .4),
      raft('lp_west1', -31, 20.6, 10, [0, 0, 8], 8), raft('lp_west2', -21, 24.2, 27, [0, 0, -9], 8, .5), raft('lp_root', 191, 23.6, -46, [0, 0, -20], 9), raft('lp_log0', 216, 11.6, 48, [0, 0, -8], 7, .5), raft('lp_log', 205, 13.8, 44, [0, 1, -10], 9), raft('lp_saw1', 222, 9.4, -4, [0, 0, 8], 7), raft('lp_saw2', 230, 13.8, -2, [8, 0, 0], 7, .5), raft('lp_saw3', 241, 18.2, 0, [0, 0, 11], 8, .3), raft('lp_cake1', 236, 9.2, 46, [0, 0, 8], 7), raft('lp_cake2', 240, 13.8, 60, [-12, 0, 0], 8, .5),
    ],
  },
  works: {
    at: { w7_ruler: [40.7, 99.02, 371.6], w7_egg: [8.2, 103.82, 423.6], w7_oil: [-23.8, 69.22, 189.1] },
    on: { w7_watch: 'lp_watch', w7_ball: 'lp_ball', w7_duck: 'lp_duck2', w7_train: 'lp_train', w7_cuckoo: 'lp_cuckoo2', w7_music: 'lp_music2', w7_metro: 'lp_metro2', w7_top: 'lp_top2', w7_alarm: 'lp_alarm2' },
    add: [
      raft('lp_watch', 33, 107.6, 430, [0, 0, -12], 8), raft('lp_ball', -34, 70.4, 160, [0, 0, -10], 8), raft('lp_duck1', -20, 74, 8, [0, 0, -8], 6), raft('lp_duck2', -34, 78.4, -8, [10, 0, 0], 8, .4), raft('lp_cuckoo1', 39, 85.6, 206, [0, 0, 9], 7), raft('lp_cuckoo2', 52, 89.8, 200, [0, 0, 11], 8, .5),
      raft('lp_music1', 14, 95.4, 258, [0, 0, 8], 7), raft('lp_music2', 12, 100.6, 272, [18, 0, 0], 9, .4), raft('lp_train1', 33, 96.8, 369, [0, 0, 7], 7), raft('lp_train', 34, 101, 390, [0, 0, -9], 8, .5), raft('lp_metro1', 30, 171, 522.5, [0, 0, 7], 7), raft('lp_metro2', 26, 175.2, 513, [-10, 0, 0], 8, .5),
      raft('lp_top1', -14, 132.4, 664, [0, 0, 8], 7), raft('lp_top2', -19, 136.6, 658, [0, 0, -9], 8, .4), raft('lp_alarm1', -10, 140.6, 804, [0, 0, 9], 7), raft('lp_alarm2', -2, 144.8, 816, [12, 0, 0], 8, .5),
    ],
  },
};
// in the order: the place's own list first, so that crates keep their numbers
export const hide = (id, P) => { const q = LOST[id]; if (!q || P.lostAt) return; P.lostAt = q; P.more = [...(P.more || []), ...(q.add || [])]; };
