// The weapons: what they do at each of their five levels. All numbers of the fight on Hob's side live here.
export const ARMS = {
  tacker: { name: 'Tacker', top: 'Brass Section', model: 'w_tacker', worth: 0, ammo: [90, 105, 120, 140, 180], dmg: [7, 8.5, 10, 12, 11], rate: [.135, .13, .125, .12, .115], xp: [130, 245, 790, 1385], speed: 62, special: 'Fires faster', col: '#ffd05a', band: '#f58a12' },
  paint: { name: 'Emulsion', top: 'Full Redecoration', model: 'w_paint', worth: 350, ammo: [10, 12, 14, 16, 20], dmg: [38, 46, 55, 66, 74], rate: [.62, .6, .58, .55, .5], xp: [150, 300, 950, 1630], r: [3.2, 3.5, 3.8, 4.1, 4.6], special: 'Wet paint slows them', col: '#ff6fa8', band: '#ff4a93' },
  horn: { name: 'Good Morning', top: 'Very Good Morning', model: 'w_horn', worth: 300, ammo: [14, 16, 18, 21, 26], dmg: [44, 54, 66, 80, 92], rate: [.72, .7, .68, .64, .6], xp: [160, 310, 985, 1700], reach: 7.5, special: 'Wider blast', col: '#ffe9a8', band: '#efae12' },
  toast: { name: 'Toast Rack', top: 'Full Breakfast', model: 'w_toast', worth: 500, ammo: [4, 5, 5, 6, 8], dmg: [8, 10, 12, 14, 16], rate: [.7, .7, .7, .7, .6], xp: [150, 290, 920, 1570], life: [14, 16, 18, 20, 24], special: 'Stays longer', col: '#ffb35a', band: '#ff7a2e' },
  phone: { name: 'Please Hold', top: 'Please Hold Forever', model: 'w_hold', worth: 450, ammo: [3, 4, 4, 5, 6], dmg: [0, 0, 0, 0, 90], rate: [.7, .7, .7, .7, .7], xp: [120, 245, 790, 1385], life: [6, 6.8, 7.6, 8.5, 10], r: [7, 7.5, 8, 8.5, 10], special: 'Longer queue', col: '#ff7a66', band: '#ea4a3c' },
  cables: { name: 'Jumper Cables', top: 'The Mains', model: 'w_cables', worth: 800, ammo: [70, 80, 95, 110, 140], dmg: [9, 11, 13, 16, 19], rate: [.16, .16, .15, .15, .14], xp: [210, 410, 1240, 2135], reach: 13, jumps: [2, 2, 3, 3, 5], special: 'Two more jumps', col: '#8fe6ff', band: '#1fa0e4' },
  flat: { name: 'Flatpacker', top: 'Some Assembly', model: 'w_flat', worth: 1000, ammo: [40, 48, 56, 64, 80], dmg: [16, 20, 24, 30, 38], rate: [.11, .11, .11, .11, .1], xp: [210, 410, 1240, 2135], reach: 11, special: 'Folds quicker', col: '#9ff06a', band: '#4fb23a' },
  piano: { name: 'The Upright', top: 'Concert Grand', model: 'w_piano', worth: 1800, ammo: [2, 2, 3, 3, 4], dmg: [260, 310, 370, 440, 560], rate: [1.3, 1.3, 1.25, 1.2, 1.1], xp: [350, 695, 2135, 3645], r: [4.6, 4.9, 5.2, 5.6, 6.6], special: 'Lands harder', col: '#fff3c4', band: '#7b4cd6' },
};
export const ORDER = Object.keys(ARMS), PERK = [1, 2, 3]; // solder for more ammo, more damage, and the special
// what Nan takes in washers: for one of the three upgrades, and for filling a weapon up. worth: the bigger the weapon, the dearer. band: the colour of the ribbon with its name
export const fit = (id, i) => Math.round((90 + ARMS[id].worth * .09) * 2 ** i / 10) * 10, refill = (id, w) => Math.ceil((1 - w.ammo / cap(id, w)) * (12 + ARMS[id].worth * .06));
export const at = (id, k, l) => { const q = ARMS[id][k]; return Array.isArray(q) ? q[l - 1] : q; };
export const fresh = id => ({ lvl: 1, xp: 0, ammo: ARMS[id].ammo[0], up: [0, 0, 0] });
export const cap = (id, w) => Math.round(at(id, 'ammo', w.lvl) * (w.up[0] ? 1.35 : 1)), power = (id, w) => at(id, 'dmg', w.lvl) * (w.up[1] ? 1.25 : 1), title = (id, w) => w.lvl > 4 ? ARMS[id].top : ARMS[id].name;
