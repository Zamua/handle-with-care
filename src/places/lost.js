// Where the Lost Property of each level lies, instead of where the bake says: always off the way, up where it takes a few jumps in a row, a ride or good timing (the user, 2026-12-27). The ids and how many there are stay as they are, old saves know them. How to get to each one, and the test for it: dev/lost.mjs
// at: id: [x, y, z], y is the floor under it. on: it rides on that lift. add: small rafts (lifts) and rings that lead there; ph = where in its round a raft begins (0 to 1)
const raft = (id, x, y, z, to = [0, 0, 0], T = 6, ph = 0, o = {}) => ({ k: 'lift', id, p: [x, y, z], size: [3, .5, 2.6], to, sway: [0, 0, 0], bob: .12, T, ph, ...o }), ring = (id, x, y, z, len = 6.2) => ({ k: 'hook', id, p: [x, y, z], len });
const SHELF = { look: 'shelf' };   // the hall draws its lifts as small shelves by itself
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
      raft('lp_crane1', 55.3, 9.6, -65, [0, 0, 7], 7), raft('lp_crane2', 53.4, 14.2, -53, [0, 0, 7], 7, .5),
      raft('lp_light1', 65.7, 12.8, 61.5, [-0.3, 0, 4.0], 7, 0.0), raft('lp_light2', 72.4, 16.4, 53.8, [-3.4, 0, 2.2], 8, 0.3), raft('lp_light3', 82.6, 20.0, 54.3, [-3.8, 0, -1.3], 7, 0.6), raft('lp_light4', 88.5, 23.6, 62.6, [-1.3, 0, -3.8], 8, 0.9), raft('lp_light5', 85.6, 27.2, 72.4, [2.2, 0, -3.4], 7, 0.2), raft('lp_light6', 76.0, 30.8, 76.1, [4.0, 0, -0.3], 8, 0.5),
    ],
  },
  wood: {
    at: {
      boot: [-80.8, 12.13, 97.8], v_jam: [-56.3, 14.01, 95.3], umbrella: [-62.4, 16.8, 20.6], wig: [49, 13, 41], ladder: [126.2, 23.12, 27.8], kettle: [116.7, 18.54, -39.2],
      teeth: [175.2, 20.95, -56.2], v_nest: [-80.8, 12.22, 23.3], v_scope: [-42.3, 32.47, -59.2], v_gnome: [43.7, 9.95, 74.3], oar: [169.7, 19.02, -90.7],
    },
    on: { v_flute: 'lp_flute3', antler: 'lp_antler2', spoon: 'lp_west2', pillow: 'lp_tree2', v_glove: 'lp_east', plate: 'lp_root', v_hat: 'lp_log', v_saw: 'lp_saw3', cake: 'lp_cake2' },
    trail: { teeth: [[180.8, 7.4, -55], 'lp_teeth1', 'lp_teeth2', 'lp_teeth3', 'lp_teeth4'] }, // a shine that runs up these steps, for a piece whose way begins far below it
    add: [
      // the teeth: let go of the second ring towards the stump in the water, and up from there (dev/lost.mjs knows how to swing)
      raft('lp_teeth1', 177.6, 9, -61.8, [0, 0, 0], 7), raft('lp_teeth2', 185, 12.1, -57.9, [-2.8, 0, 3.1], 8, .3), raft('lp_teeth3', 184.5, 15.3, -48.4, [4.6, 0, -2.1], 7, .6), raft('lp_teeth4', 176.8, 18.6, -49.5, [.7, 0, -3.5], 8, .9),
      raft('lp_jam1', -65.7, 9.8, 84.4, [4.5, 0, 8.3], 8, .3),
      raft('lp_flute1', 12, 22.5, -101.9, [6.6, 0, 3.4], 9, 0), raft('lp_flute2', 24.9, 25.8, -105.3, [0.7, 0, 8.6], 7, 0.6), raft('lp_flute3', 33.2, 28.5, -108.3, [-9, 0, -3.4], 8, 0.7),
      raft('lp_antler3', 126.2, 20.1, -37.6, [-3.2, 0, 4.4], 8, .3), raft('lp_antler1', 127.8, 22.6, -31.2, [5.9, 0, 3.4], 9, 0), raft('lp_antler2', 129.5, 25, -22.5, [-7.3, 0, 1.3], 7, 0.6),
      raft('lp_tree1', 123, 37, -84, [0, 3, -26], 12), raft('lp_tree2', 113, 41.6, -112, [0, 3, 22], 11, .4), raft('lp_east', 97, 25.4, -80, [0, 0, 20], 11), 
      raft('lp_west1', -31, 20.6, 10, [0, 0, 8], 8), raft('lp_west2', -21, 24.2, 27, [0, 0, -9], 8, .5), raft('lp_root', 191, 23.6, -46, [0, 0, -20], 9), raft('lp_log0', 216, 11.6, 48, [0, 0, -8], 7, .5), raft('lp_log', 205, 13.8, 44, [0, 1, -10], 9), raft('lp_saw1', 222, 9.4, -4, [0, 0, 8], 7), raft('lp_saw2', 230, 13.8, -2, [8, 0, 0], 7, .5), raft('lp_saw3', 241, 18.2, 0, [0, 0, 11], 8, .3), raft('lp_cake1', 236, 9.2, 46, [0, 0, 8], 7), raft('lp_cake2', 240, 13.8, 60, [-12, 0, 0], 8, .5),
    ],
  },
  hall: {
    at: { h_cake: [469.7, 30.9, -60.4], h_bag: [430.9, 40.6, -60.4], h_skate: [394.6, 43.4, -41.6], h_globe: [379.6, 38.68, -25.6], h_cat: [531.6, 19.71, 70.4], h_glove: [304.1, 16.1, 111.4], h_alarm: [528.1, 16.1, 111.4] },
    on: { hv_umbrella: 'lp_umbrella3', h_socks: 'lp_socks3', hv_apple: 'lp_apple4', h_key: 'lp_key6', hv_captain: 'lp_captain4', h_cup: 'lp_cup1', h_boat: 'lp_boat2', h_bowl: 'lp_bowl2', hv_star: 'lp_star2', hv_bear: 'lp_bear2', hv_plug: 'lp_plug2', hv_essay: 'lp_essay2', hv_hedge: 'lp_hedge3', hv_scope: 'lp_scope2' },
    add: [
      raft('lp_umbrella1', 440.6, 21.5, 95.3, [-9.2, 0, -3.4], 7, 0.2, SHELF), raft('lp_umbrella2', 443.5, 24.5, 100.6, [-8.9, 0, 3.1], 8, 0.4, SHELF), raft('lp_umbrella3', 443.3, 27.1, 110.6, [-8, 0, -0.6], 9, 0.8, SHELF),
      raft('lp_socks1', 351.3, 18.6, 91.2, [9.5, 0, -0.5], 7, 0.1, SHELF), raft('lp_socks2', 344.5, 21.2, 93, [2.7, 0, 5.7], 8, 0.6, SHELF), raft('lp_socks3', 335.7, 24.6, 98.7, [4.5, 0, 6.1], 9, 0.9, SHELF),
      raft('lp_apple1', 530, 7.3, -37.4, [-4.5, 0, -6.8], 7, 0.1, SHELF), raft('lp_apple2', 538.5, 10.3, -40, [-3.1, 0, -8.3], 8, 0.3, SHELF), raft('lp_apple3', 544.1, 12.9, -53.8, [-8.1, 0, -2.3], 9, 0.8, SHELF), raft('lp_apple4', 539.4, 15.6, -65.5, [-7.2, 0, 3.4], 7, 1, SHELF),
      raft('lp_key1', 394.3, 22.2, 19, [3.7, 0, -6.8], 9, 0, SHELF), raft('lp_key2', 388.3, 25.2, 8.2, [-2.9, 0, 6.8], 7, 0.5, SHELF), raft('lp_key3', 376.3, 28.6, 12.8, [4, 0, 7.2], 8, 0.9, SHELF), raft('lp_key4', 368.5, 31.5, 20, [-0.3, 0, -6.2], 9, 1.1, SHELF), raft('lp_key5', 356.5, 34.8, 13.6, [0.1, 0, 6.8], 7, 1.2, SHELF), raft('lp_key6', 349, 37.7, 26.3, [-4.4, 0, -7.8], 8, 1.8, SHELF),
      raft('lp_captain1', 522.3, 24.5, 67.4, [8.2, 0, -5.3], 8, 0.1, SHELF), raft('lp_captain2', 526.8, 27.6, 52.7, [-9.2, 0, 3.8], 9, 0.5, SHELF), raft('lp_captain3', 529.8, 30.7, 44.3, [-7.1, 0, -2.5], 7, 0.7, SHELF), raft('lp_captain4', 536.7, 34.1, 42.7, [-2.1, 0, -5.9], 8, 1, SHELF),
      raft('lp_cup1', 514.5, 21.3, -72.1, [5.3, 0, -6.2], 8, 0.1, SHELF),
      raft('lp_boat1', 402.2, 46.3, -46.4, [0, 0, 8.6], 8, 0, SHELF), raft('lp_boat2', 414.7, 49.5, -45.3, [-1.1, 0, 9.8], 9, 0.3, SHELF),
      raft('lp_bowl1', 385.5, 41.7, -32.7, [3.2, 0, 7], 7, 0.2, SHELF), raft('lp_bowl2', 398.7, 45.7, -29.7, [-2.5, 0, -6.8], 8, 0.6, SHELF),
      raft('lp_star1', 323, 21.4, -45.5, [-9.3, 0, -1.3], 8, 0.1, SHELF), raft('lp_star2', 321.6, 24.6, -57.4, [6.6, 0, 4.8], 9, 0.3, SHELF),
      raft('lp_bear1', 316, 15.8, 12.4, [5.3, 0, -6.2], 8, 0.1, SHELF), raft('lp_bear2', 311.4, 19, 19.5, [8.4, 0, 2.3], 9, 0.5, SHELF),
      raft('lp_plug1', 307.9, 16, 97.4, [5.9, 0, 6.3], 9, 0, SHELF), raft('lp_plug2', 319.2, 19.9, 93.4, [2.6, 0, 7.9], 7, 0.5, SHELF),
      raft('lp_essay1', 460.3, 18.4, 63.1, [-8.9, 0, 0.7], 9, 0.1, SHELF), raft('lp_essay2', 462.4, 21.4, 74.4, [4.7, 0, -4.9], 7, 0.3, SHELF),
      raft('lp_hedge1', 537.7, 12.4, -31.3, [1, 0, 8], 7, 0.2, SHELF), raft('lp_hedge2', 530.3, 15.6, -34.2, [5.6, 0, -3.3], 8, 0.4, SHELF), raft('lp_hedge3', 522.9, 19.2, -40.6, [0.1, 0, 9.6], 9, 0.6, SHELF),
      raft('lp_scope1', 428.3, 39.3, -48.7, [1.7, 0, 9.8], 7, 0.2, SHELF), raft('lp_scope2', 441.6, 42.3, -48.8, [1, 0, 6.6], 8, 0.5, SHELF),
    ],
  },
  snow: {
    at: { v_icicle: [-32.8, 77.54, 208.3], s_scarf: [-87.3, 100.57, 128.8], v_pie: [93.3, 112.98, 98.3], v_tophat: [62.3, 117.29, 95.3], s_mitten: [-83.3, 101.64, 114.8], s_globe: [-72.3, 104.01, 59.8], s_skate: [13.8, 33.69, -99.3], s_lamp: [27.8, 35.55, -113.3], v_key: [-72.3, 94.14, 165.8], v_slipper: [-64.8, 82.17, 178.3] },
    on: { s_sledge: 'lp_sledge3', s_bell: 'lp_bell2', s_cushion: 'lp_cushion4', v_fish: 'lp_fish5', v_whistle: 'lp_whistle3', s_flask: 'lp_flask2', s_carrot: 'lp_carrot1', s_ticket: 'lp_ticket2', s_goggles: 'lp_goggles3', v_boot: 'lp_boot3' },
    add: [
      // over the train that stands at the top, never through it (dev/parked.mjs)
      raft('lp_sledge1', 15.1, 152.9, 52.1, [-4.2, 0, -8.3], 8, 0.2), raft('lp_sledge2', 16.3, 155.9, 58.6, [-9.4, 0, -1.3], 9, 0.5), raft('lp_sledge3', 21.8, 158.8, 61.6, [-6.8, 0, 6.6], 7, 0.9),
      raft('lp_bell1', -40.2, 38.6, -109.2, [-6.5, 0, 3.3], 8, 0.2), raft('lp_bell2', -34.5, 41.8, -114.9, [-7.6, 0, -4.1], 9, 0.5),
      raft('lp_cushion1', -38.3, 80.4, 200.3, [-4.1, 0, 9], 8, 0.1), raft('lp_cushion2', -40.5, 83.4, 191.9, [-7.8, 0, 2.7], 9, 0.4), raft('lp_cushion3', -51.2, 86.8, 183.3, [-5.1, 0, 8.3], 7, 0.8), raft('lp_cushion4', -49.3, 90.3, 177.6, [-6.1, 0, -0.8], 8, 1.1),
      raft('lp_fish1', -101, 76.8, 229.1, [-6.2, 0, -4], 8, 0.3), raft('lp_fish2', -116.9, 80, 227.1, [1.6, 0, 6.3], 9, 0.5), raft('lp_fish3', -121.2, 83.8, 219.8, [-5.1, 0, 5], 7, 0.8), raft('lp_fish4', -126.9, 87.6, 211.7, [8.4, 0, 0.9], 8, 1), raft('lp_fish5', -123.7, 91.1, 200.6, [5.9, 0, 1], 9, 1.2),
      raft('lp_whistle1', -33.4, 37.8, -108.5, [-8.6, 0, -1], 9, 0.1), raft('lp_whistle2', -32.9, 41.3, -120.6, [5.5, 0, 4.4], 7, 0.5), raft('lp_whistle3', -21.6, 44.4, -126, [-7.9, 0, -3.8], 8, 0.6),
      raft('lp_flask1', -56.8, 97, 153.4, [-6.2, 0, -4], 8, 0.3), raft('lp_flask2', -72.7, 100.2, 151.4, [1.6, 0, 6.3], 9, 0.5),
      raft('lp_carrot1', 71.3, 125.8, 103.2, [1.3, 0, 9.1], 7, 0.2),
      raft('lp_ticket0', -79.4, 99.4, 79.8, [-6.3, 0, 1.8], 9, .1), raft('lp_ticket1', -73.3, 102.9, 70, [-8.4, 0, 4.5], 9, 0.2), raft('lp_ticket2', -65.4, 106.6, 67.7, [0.5, 0, 7.4], 7, 0.5),
      raft('lp_goggles1', 28.2, 152.6, 36.6, [2.8, 0, 9.5], 9, 0), raft('lp_goggles2', 29.7, 155.7, 29.6, [8.8, 0, 3.9], 7, 0.5), raft('lp_goggles3', 33, 158.5, 22.3, [8.3, 0, 2.5], 8, 0.8),
      raft('lp_boot1', -171.7, 87.3, 179.9, [0.7, 0, -4.1], 9, 0.2), raft('lp_boot2', -179.6, 89.5, 168.7, [8.6, 0, -4.1], 7, 0.4), raft('lp_boot3', -168.2, 93.1, 157.5, [-8.8, 0, -2.3], 8, 0.8),
    ],
  },
  cloud: {
    at: { c_photo: [-22.1, 27.5, -22.1], c_ballet: [17.9, 42.09, -83.6], k_pigeon: [-72.1, 35.2, 39.9], k_can: [-20.1, 30.23, -56.1], k_sock: [-0.1, 35.8, -62.1], c_keys: [-22.6, 43.42, -89.6] },
    on: { c_bell: 'lp_bell6', k_door: 'lp_door3', c_opera: 'lp_opera3', c_kite: 'lp_kite3', c_whistle: 'lp_whistle4', k_note: 'lp_note2', c_slipper: 'lp_slipper5', c_hat: 'lp_hat2', c_gnome: 'lp_gnome3', c_brush: 'lp_brush3', c_wool: 'lp_wool2', k_anchor: 'lp_anchor3', k_ticket: 'lp_ticket3', k_star: 'lp_star2' },
    add: [
      raft('lp_bell1', 7.2, 25.6, 40.5, [-3.7, 0, -5.5], 9, 0.1), raft('lp_bell2', -1.6, 28.6, 29.4, [-3.6, 0, 5.7], 7, 0.6), raft('lp_bell3', -13.7, 31.1, 30.5, [0.8, 0, 6.1], 8, 0.8), raft('lp_bell4', -22.6, 34.4, 27.2, [5.1, 0, -4.1], 9, 0.9), raft('lp_bell5', -20.2, 37.4, 14.2, [6.8, 0, 2.2], 7, 1.3), raft('lp_bell6', -8.1, 40.6, 9.1, [1.9, 0, 7.3], 8, 1.7),
      raft('lp_door1', -94.7, 33.4, -42.1, [0.6, 0, 7.4], 7, 0.1), raft('lp_door2', -86.8, 36.3, -30.4, [3.2, 0, -5.8], 8, 0.4), raft('lp_door3', -77, 38.9, -27.4, [-6.6, 0, 4.1], 9, 0.7),
      raft('lp_opera1', 19.5, 43, -172.6, [-7.3, 0, -3.3], 7, 0.1), raft('lp_opera2', 7.3, 46.4, -181, [7.3, 0, -4.1], 8, 0.4), raft('lp_opera3', 5.7, 49.6, -194.1, [9.8, 0, -0.2], 9, 0.6),
      raft('lp_kite1', 37.3, 35.7, -13.4, [8.1, 0, -2.4], 7, 0), raft('lp_kite2', 47.7, 39.1, -23.6, [-9.4, 0, -1.5], 8, 0.6), raft('lp_kite3', 32.6, 41.7, -27.2, [4.1, 0, -5.9], 9, 0.8),
      raft('lp_whistle1', 113.9, 49.2, -21.8, [-7.7, 0, 0.1], 8, 0.1), raft('lp_whistle2', 106.7, 52.6, -10.7, [-7.2, 0, -6.5], 9, 0.5), raft('lp_whistle3', 105.4, 56.4, -1.1, [-9.4, 0, -1.9], 7, 0.8), raft('lp_whistle4', 95.4, 59.2, 7.6, [-4.6, 0, -4.8], 8, 1),
      raft('lp_note1', -152.9, 45.3, 1.1, [8.1, 0, -5], 9, 0), raft('lp_note2', -157.1, 48.4, -8.3, [8.9, 0, -3.9], 7, 0.4),
      raft('lp_slipper1', 10.5, 15.5, -137.1, [1.3, 0, 9.1], 7, 0.2), raft('lp_slipper2', 5.8, 19.5, -141.9, [-4.9, 0, 6], 8, 0.6), raft('lp_slipper3', -5.8, 22.7, -146.2, [8.9, 0, -4.4], 9, 0.7), raft('lp_slipper4', -13.8, 26.3, -147.2, [1.4, 0, -7], 7, 1.1), raft('lp_slipper5', -15.4, 29.8, -139.9, [-6.9, 0, -4.7], 8, 1.5),
      raft('lp_hat1', 116.4, 81.2, -22, [6, 0, -4.3], 7, 0.3), raft('lp_hat2', 129.6, 85, -19.6, [-7.1, 0, 6.3], 8, 0.4),
      raft('lp_gnome1', -17.2, 15.4, -179.9, [1.7, 0, 7.9], 9, 0.3), raft('lp_gnome2', -22.9, 18.3, -167.5, [8.3, 0, 2.1], 7, 0.3), raft('lp_gnome3', -17.7, 21.4, -155, [-6.4, 0, -1.3], 8, 0.8),
      raft('lp_brush1', 95.4, 73, -44.2, [4.3, 0, 5.7], 8, 0.1), raft('lp_brush2', 100.8, 76.5, -30.1, [-9.6, 0, -1.3], 9, 0.4), raft('lp_brush3', 100.3, 79.4, -18.4, [-9.1, 0, -0.2], 7, 0.7),
      raft('lp_wool1', 69.7, 42.2, 8.4, [-8.4, 0, 2], 9, 0.1), raft('lp_wool2', 65.7, 46.1, 20.3, [-7.9, 0, -3.2], 7, 0.4),
      raft('lp_anchor1', -53.2, 24.4, 86.8, [3.5, 0, 8.4], 9, 0.2), raft('lp_anchor2', -62.4, 27.6, 92.3, [4.5, 0, 7.7], 7, 0.3), raft('lp_anchor3', -59.8, 30.1, 109.4, [-6.9, 0, 1.4], 8, 0.7),
      raft('lp_ticket1', 69, 34.2, 54.7, [-6.5, 0, -2.4], 9, 0.2), raft('lp_ticket2', 69.1, 37.2, 42.4, [-9.1, 0, 1.1], 7, 0.4), raft('lp_ticket3', 66.6, 40.9, 33, [-6.4, 0, 0.7], 8, 0.8),
      raft('lp_star1', 92.6, 25.3, 71.4, [4.2, 0, -5.7], 7, 0.2), raft('lp_star2', 102.7, 29.5, 59.4, [1.6, 0, 9.4], 8, 0.5),
    ],
  },
  city: {
    at: {  },
    on: { c6_kite: 'lp_kite5', c6_lunch: 'lp_lunch3', c6_phone: 'lp_phone7', c6_medal: 'lp_medal6', c6_duck: 'lp_duck5', g_jam: 'lp_jam6', g_crumb: 'lp_crumb5', c6_glove: 'lp_glove3', c6_spoon: 'lp_spoon3', c6_ticket: 'lp_ticket3', c6_wig: 'lp_wig3', c6_ball: 'lp_ball3', c6_plant: 'lp_plant3', c6_key: 'lp_key3' },
    add: [
      raft('lp_kite1', 3.8, 30.6, -286.2, [-9.3, 0, -1.3], 8, 0.1), raft('lp_kite2', 1.9, 33.4, -299, [6.6, 0, 4.8], 9, 0.3), raft('lp_kite3', 1.4, 36.7, -305.7, [7.3, 0, -0.1], 7, 0.8), raft('lp_kite4', 13.9, 39.7, -312.6, [-5.1, 0, -3.6], 8, 1.2), raft('lp_kite5', 21.8, 42.9, -320, [-7.9, 0, -6], 9, 1.3),
      raft('lp_lunch1', 68.4, 105.2, -167.2, [-6.9, 0, 2.6], 9, 0.1), raft('lp_lunch2', 67.5, 107.8, -175.8, [5.3, 0, 3.3], 7, 0.6), raft('lp_lunch3', 70.4, 110.8, -185.8, [-6.2, 0, 1.6], 8, 0.6),
      raft('lp_phone1', 273.1, 23.5, -162.3, [5.9, 0, -2.9], 7, 0.1), raft('lp_phone2', 287.7, 26.8, -160.5, [-0.4, 0, -7.6], 8, 0.4), raft('lp_phone3', 298.4, 29.9, -159.9, [0.5, 0, -7.3], 9, 0.7), raft('lp_phone4', 310.9, 33.7, -166.4, [-3.3, 0, -6], 7, 1.1), raft('lp_phone5', 305.4, 37.7, -179.8, [9.3, 0, 0.7], 8, 1.5), raft('lp_phone6', 298.4, 40.8, -181.9, [3.6, 0, -6.3], 9, 1.6), raft('lp_phone7', 292.8, 44.2, -176.1, [-3.7, 0, -5.4], 7, 2.1),
      raft('lp_medal1', 93.9, 26.4, 185, [8.3, 0, -3.8], 9, 0.2), raft('lp_medal2', 104.9, 29.9, 193.2, [-5.6, 0, 2.1], 7, 0.4), raft('lp_medal3', 108, 33.3, 203.4, [4.9, 0, -7.7], 8, 0.7), raft('lp_medal4', 110.4, 37.1, 211.3, [6.2, 0, -1.8], 9, 1), raft('lp_medal5', 108.3, 40.1, 219.5, [-4.7, 0, -5.7], 7, 1.3), raft('lp_medal6', 94.7, 43.6, 218.7, [3.3, 0, 6.2], 8, 1.7),
      raft('lp_duck1', -223.7, 30, -57.7, [-7.3, 0, 0.9], 8, 0.2), raft('lp_duck2', -237.7, 33.7, -54.9, [3.9, 0, 6.1], 9, 0.4), raft('lp_duck3', -247.4, 37.2, -48.4, [6.3, 0, 7.5], 7, 0.6), raft('lp_duck4', -253.6, 40.2, -38.6, [-1.2, 0, -9.5], 8, 1.1), raft('lp_duck5', -260.6, 43.7, -53.3, [-5.2, 0, 7.2], 9, 1.4),
      raft('lp_jam1', 88.4, 48.3, -246.3, [6.6, 0, -6.6], 9, 0), raft('lp_jam2', 97.2, 51.3, -238.2, [-7.9, 0, 1], 7, 0.5), raft('lp_jam3', 99.3, 54.8, -226.3, [-6.4, 0, 1.5], 8, 0.9), raft('lp_jam4', 97.4, 57.7, -213.3, [6.2, 0, -2.4], 9, 1.1), raft('lp_jam5', 94, 60.8, -203.4, [6.9, 0, 1.8], 7, 1.2), raft('lp_jam6', 88.4, 64.3, -197.7, [5.6, 0, 4.8], 8, 1.7),
      raft('lp_crumb1', 98.4, 25.3, -266, [3.2, 0, 7], 7, 0.2), raft('lp_crumb2', 100.8, 28.9, -274.1, [-8.8, 0, 3], 8, 0.3), raft('lp_crumb3', 96.4, 32.4, -283.6, [7, 0, 2.5], 9, 0.7), raft('lp_crumb4', 91.9, 35.4, -289.5, [8.8, 0, -3.6], 7, 1.2), raft('lp_crumb5', 101.8, 38.3, -302.2, [4.8, 0, 4.3], 8, 1.4),
      raft('lp_glove1', -283.8, 34, -274.3, [-6.2, 0, -4], 8, 0.3), raft('lp_glove2', -299.7, 37.2, -276.3, [1.6, 0, 6.3], 9, 0.5), raft('lp_glove3', -304, 41, -283.6, [-5.1, 0, 5], 7, 0.8),
      raft('lp_spoon1', 312.4, 23.5, -271.7, [-8.8, 0, 3.9], 9, 0.2), raft('lp_spoon2', 313.1, 27, -260.3, [5.3, 0, -6.4], 7, 0.6), raft('lp_spoon3', 309.5, 31, -254.3, [6.4, 0, 1.9], 8, 0.7),
      raft('lp_ticket1', -182.2, 27, 44.6, [4.3, 0, 5.7], 8, 0.1), raft('lp_ticket2', -189.7, 30.9, 53.9, [-2, 0, -6], 9, 0.5), raft('lp_ticket3', -199.8, 34, 56.9, [-1.5, 0, -8.3], 7, 0.9),
      raft('lp_wig1', 261.7, 36.8, 66.3, [4.5, 0, 7], 9, 0.1), raft('lp_wig2', 253.6, 40.4, 72.2, [1.9, 0, -8.9], 7, 0.5), raft('lp_wig3', 251.8, 43.3, 56.5, [-7, 0, 4.9], 8, 0.9),
      raft('lp_ball1', -229.9, 27.4, 141.5, [7.1, 0, 1.7], 8, 0.2), raft('lp_ball2', -213.6, 30.9, 141.1, [-4.6, 0, -8.7], 9, 0.5), raft('lp_ball3', -206.6, 34.6, 131, [-6.5, 0, -4.8], 7, 0.7),
      raft('lp_plant1', -91, 85.5, -65.6, [2, 0, -7], 7, 0.3), raft('lp_plant2', -84.7, 89.5, -58.6, [-6, 0, 1.2], 8, 0.4), raft('lp_plant3', -87.3, 92.6, -46.7, [8.7, 0, -4.5], 9, 0.7),
      raft('lp_key1', -8.6, 69.9, -34, [5.3, 0, -6.2], 8, 0.1), raft('lp_key2', -13.2, 73.1, -26.9, [8.4, 0, 2.3], 9, 0.5), raft('lp_key3', -2.5, 76.5, -17.4, [-6.8, 0, 2.3], 7, 0.8),
    ],
  },
  home: {
    at: { n_hill4: [-152.3, 42.93, -80.3], n_hill3: [-1.8, 42.61, -117.3] },
    on: { n_hill2: 'lp_hill24', n_front4: 'lp_front44', n_hill1: 'lp_hill14', n_front3: 'lp_front33', n_front1: 'lp_front13', n_base4: 'lp_base43', n_base3: 'lp_base32', n_base2: 'lp_base23', n_base1: 'lp_base13' },
    add: [
      raft('lp_hill21', -86.1, 22.8, 78, [-1.4, 0, -5.9], 8, 0.2), raft('lp_hill22', -76.3, 25.4, 74, [-3.7, 0, -7], 9, 0.3), raft('lp_hill23', -69.3, 28.1, 78.3, [2.9, 0, -8.6], 7, 0.8), raft('lp_hill24', -60.8, 30.9, 83.2, [-7.6, 0, 2.3], 8, 1.2),
      raft('lp_front41', 15, 8.1, 28.3, [-8, 0, -4.4], 8, 0), raft('lp_front42', 21.6, 11.3, 29.1, [-0.6, 0, -7.5], 9, 0.4), raft('lp_front43', 31.6, 13.9, 30.8, [-7.2, 0, 5.8], 7, 0.7), raft('lp_front44', 31.5, 16.5, 45.1, [-7.5, 0, -0.2], 8, 1),
      raft('lp_hill11', -107.3, 39.4, 18.9, [-7.3, 0, -3.3], 7, 0.1), raft('lp_hill12', -98.5, 43.3, 16.5, [-2.9, 0, -7.3], 8, 0.5), raft('lp_hill13', -102.9, 47.2, 0.6, [7.5, 0, 0.5], 9, 0.6), raft('lp_hill14', -110.9, 51.1, -1.2, [3.7, 0, -6.8], 7, 1.1),
      raft('lp_front31', -52.7, 14.7, 44, [-5.2, 0, 6.9], 9, 0.2), raft('lp_front32', -66.9, 17.5, 53.1, [-0.8, 0, -8.9], 7, 0.4), raft('lp_front33', -72.4, 21.1, 38.7, [-5.8, 0, 7.4], 8, 0.7),
      raft('lp_mill1', 8.6, 35.6, -124, [0, 0, 6], 6), raft('lp_mill2', 5.4, 39.4, -126.6, [-10, 0, 0], 7, .5),
      raft('lp_front11', -51.3, 9, 18.9, [8.5, 0, 4.8], 9, 0.2), raft('lp_front12', -44, 11.8, 33.1, [7.3, 0, -5.5], 7, 0.6), raft('lp_front13', -31.4, 15.8, 37.8, [2.7, 0, -6.5], 8, 0.9),
      raft('lp_base41', -78.3, 17.6, -68.3, [-6.4, 0, 6.8], 8, 0), raft('lp_base42', -69.7, 21.2, -64.4, [-2.3, 0, -7.5], 9, 0.4), raft('lp_base43', -60, 24.8, -66.7, [-1.9, 0, -7.8], 7, 0.8),
      raft('lp_base31', 66.6, 11.9, -64.4, [4.8, 0, -7.4], 7, 0.3), raft('lp_base32', 73.4, 15.9, -72.6, [0, 0, 5.6], 8, 0.4),
      raft('lp_base21', 85.2, 11.8, -10.8, [-8.9, 0, 0.7], 9, 0.1), raft('lp_base22', 87.3, 14.8, 0.5, [4.7, 0, -4.9], 7, 0.3), raft('lp_base23', 87.2, 18.6, 8.3, [6.5, 0, -0.6], 8, 0.8),
      raft('lp_base11', 79.5, 9.8, 66.7, [-5.9, 0, -6.8], 8, 0.2), raft('lp_base12', 79.5, 13, 52, [-7, 0, 0.3], 9, 0.5), raft('lp_base13', 81.2, 15.9, 40.8, [-7.2, 0, -1], 7, 0.7),
    ],
  },
  works: {
    at: { w7_ruler: [40.7, 99.02, 371.6], w7_egg: [8.2, 103.82, 423.6], w7_oil: [-23.8, 69.22, 189.1] },
    on: { w7_metro: 'lp_metro3', w7_music: 'lp_music3', w7_cuckoo: 'lp_cuckoo3', w7_duck: 'lp_duck3', w7_watch: 'lp_watch', w7_ball: 'lp_ball', w7_train: 'lp_train', w7_top: 'lp_top2', w7_alarm: 'lp_alarm2' },
    add: [
      raft('lp_train1', 33, 96.8, 369, [0, 0, 7], 7), raft('lp_train', 34, 101, 390, [0, 0, -9], 8, .5),
      raft('lp_metro1', 37.1, 170.9, 519.5, [3.9, 0, 7], 8, 0.1), raft('lp_metro2', 50.8, 174.2, 522.6, [-4.1, 0, -8.5], 9, 0.4), raft('lp_metro3', 55.3, 177.6, 528.4, [5.2, 0, -7.6], 7, 0.9),
      raft('lp_music1', 5.9, 95.8, 255.7, [-1.9, 0, 8.8], 7, 0.1), raft('lp_music2', 1.4, 98.7, 269.7, [-5.4, 0, -4.7], 8, 0.4), raft('lp_music3', -8.6, 101.6, 275.4, [7.4, 0, 2.8], 9, 0.6),
      raft('lp_cuckoo1', 20.8, 97.7, 214.8, [-5.2, 0, 6.9], 9, 0.2), raft('lp_cuckoo2', 7.5, 100.3, 223.8, [-0.8, 0, -8.9], 7, 0.4), raft('lp_cuckoo3', -3.6, 102.8, 222.7, [5.9, 0, 6.8], 8, 0.8),
      raft('lp_duck1', -23.8, 71.9, 17.2, [4.3, 0, 5.7], 8, 0.1), raft('lp_duck2', -23.9, 75.1, 32.4, [9.7, 0, -2.2], 9, 0.5), raft('lp_duck3', -24.1, 78.4, 41.6, [9.1, 0, 0.4], 7, 0.8),
      raft('lp_watch', 33, 107.6, 430, [0, 0, -12], 8), raft('lp_ball', -34, 70.4, 160, [0, 0, -10], 8),
      raft('lp_top1', -14, 132.4, 664, [0, 0, 8], 7), raft('lp_top2', -19, 136.6, 658, [0, 0, -9], 8, .4), raft('lp_alarm1', -10, 140.6, 804, [0, 0, 9], 7), raft('lp_alarm2', -5, 144.8, 811, [0, 0, 10], 8, .5),
    ],
  },
};
// in the order: the place's own list first, so that crates keep their numbers
export const hide = (id, P) => { const q = LOST[id]; if (!q || P.lostAt) return; P.lostAt = q; P.more = [...(P.more || []), ...(q.add || [])]; };
