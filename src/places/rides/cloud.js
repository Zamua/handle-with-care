// Fairweather: the parcel line. From the vane out over the clouds, round in a wide bend, and down to the nets under the town
export default {
  id: 'parcels', instead: ['cable', 'cable2', 'cable3'], sky: true,
  way: [[109.44, 78, -50.22], [96, 74.5, -60], [89, 70, -82], [103, 66, -108], [128, 62, -124], [152, 58, -146], [160, 54, -174], [141, 49.5, -199], [109, 45, -205], [84, 40, -187], [86, 35, -161], [108, 30.5, -147], [129, 26.5, -132], [126, 23, -113], [104, 20, -102], [84, 17.5, -110], [75, 14.4, -121]],
  pace: [[0, 12], [50, 14.5], [130, 16], [210, 17], [300, 18.5], [345, 20], [400, 19], [440, 16]],
  // lanes lie 3.8 m apart
  rails: [
    { k: [[0, 0], [120, 0]] },
    { k: [[78, 3.8], [204, 3.8]] },
    { k: [[146, 0], [262, 0]] },
    { k: [[208, 3.8], [306, 3.8]] },
    { k: [[218, -3.8], [344, -3.8]] },
    { k: [[270, 0], [346, 0]] },
    { k: [[312, 3.8], [378, 3.8]] },
    { k: [[344, 0], [999, 0]], last: true },
  ],
  things: [
    { k: 'washers', on: 0, u: 20, to: 38 }, { k: 'low', on: 0, u: 58 }, { k: 'washers', on: 0, u: 53, to: 63, step: 2.5, high: true }, { k: 'washers', on: 1, u: 92, to: 116 },
    { k: 'bar', on: 1, u: 142 }, { k: 'gift', on: 1, u: 164 }, { k: 'block', on: 1, u: 192 }, { k: 'washers', on: 2, u: 172, to: 199 },
    { k: 'cart', on: 2, u: 240 }, { k: 'washers', on: 3, u: 226, to: 247 }, { k: 'washers', on: 4, u: 234, to: 252, step: 6 }, { k: 'low', on: 4, u: 268 }, { k: 'cart', on: 3, u: 285 }, { k: 'gift', on: 4, u: 290 },
    { k: 'cart', on: 4, u: 322 }, { k: 'washers', on: 5, u: 292, to: 325 }, { k: 'washers', on: 6, u: 336, to: 360 },
    { k: 'bar', on: 7, u: 396 }, { k: 'washers', on: 7, u: 402, to: 416 },
  ],
};
