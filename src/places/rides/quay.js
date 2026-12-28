// Muchelm: the old cable line. From the station on the hill in one bend over the bay and down to the pier. The first ride of the game, short and slow
export default {
  id: 'bay', instead: ['cable', 'cable2'], short: true,
  way: [[-37, 16.1, -60], [-28, 16.8, -57], [-14, 17.4, -47], [-2, 16.6, -32], [4, 15.4, -14], [16, 14, 0], [32, 12.6, 1], [44, 11, -9], [46, 9.2, -25], [40, 7.4, -38], [44, 5.8, -49], [54, 4.2, -56]],
  pace: [[0, 9], [50, 11], [110, 12.5], [170, 12]],
  masts: [[44, -6.5, -3], [66, -6.5, -3], [90, -6.5, -3], [114, -6.5, -3], [138, -6.5, -3]],
  rails: [
    { k: [[0, 0], [78, 0]] },
    { k: [[48, 3.8], [132, 3.8]] },
    { k: [[98, 0], [999, 0]], last: true },
  ],
  things: [
    { k: 'washers', on: 0, u: 14, to: 38 }, { k: 'washers', on: 1, u: 64, to: 88 }, { k: 'low', on: 1, u: 100 }, { k: 'washers', on: 2, u: 118, to: 136 }, { k: 'gift', on: 2, u: 146 },
  ],
};
