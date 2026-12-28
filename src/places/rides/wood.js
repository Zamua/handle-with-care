// Tall Acre: the post line. Out of the station on the deck, between the trunks, round over the edge of the wood and down into the camp
export default {
  id: 'post', instead: ['cable', 'cable2', 'cable3'],
  way: [[67.4, 20.1, -26], [88, 22, -19], [110, 22.8, -13], [128, 22.6, -14], [146, 21.8, -6], [162, 21, -10], [180, 20.5, -15], [197, 20, -6], [203, 19, 12], [192, 18, 28], [174, 16.9, 34], [158, 15.9, 39], [145, 14.7, 42], [135.5, 13.2, 36], [134.6, 11.3, 24], [139, 9.3, 13], [146, 7.2, 3]],
  pace: [[0, 11], [60, 13], [150, 15.5], [240, 16], [300, 15]],
  masts: [[23, 6.5, -3], [49, 6.5, -3], [75, -6.5, 4], [92, -9, 4.9], [140, 6.5, 4.8], [166, 6.5, 4.7], [192, -6.5, 4.6], [231, 6.5, 4.6], [257, 6.5, 4.7]],
  // the first long ride there is: two rails at a time, and much time for every change
  rails: [
    { k: [[0, 0], [92, 0]] },
    { k: [[62, 3.8], [164, 3.8]] },
    { k: [[128, 0], [232, 0]] },
    { k: [[186, -3.8], [256, -3.8]] },
    { k: [[234, 0], [999, 0]], last: true },
  ],
  things: [
    { k: 'washers', on: 0, u: 14, to: 32 }, { k: 'low', on: 0, u: 48 }, { k: 'washers', on: 0, u: 43, to: 53, step: 2.5, high: true }, { k: 'washers', on: 1, u: 76, to: 100 },
    { k: 'bar', on: 1, u: 120 }, { k: 'block', on: 1, u: 158 }, { k: 'washers', on: 2, u: 146, to: 170 }, { k: 'gift', on: 2, u: 184 },
    { k: 'cart', on: 2, u: 214 }, { k: 'washers', on: 3, u: 202, to: 226 }, { k: 'washers', on: 4, u: 252, to: 264 },
  ],
};
