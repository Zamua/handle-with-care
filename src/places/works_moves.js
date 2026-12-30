// The Sergeant's moves in numbers: the rules (works_cast.js) and what one sees of them (works_foes.js) read the same ones
export const BELL = { n: [3, 4, 5], every: .34, lay: .30, gap: 1.6, roll: 1.6, ring: .85, r: 3.1 }, PEND = { long: 2.6, swing: 3.4, wide: 1.7, shove: .62 }, EMPTY = [8, 7.5, 7], MAXLOW = 13, SALUTE = .95;
// the alarm clocks: when the first one comes out, when the row goes off, when he takes his fists from his ears. The pendulum: when he has hold of it, how long he drags it back, when it goes. The march: his back to Hob, about turn, the first step, how long, how fast the copper goes (parts of a turn), how near his boots hurt
export const bellTime = ph => { const n = BELL.n[ph], first = .42, push = first + n * BELL.every + .52; return { n, first, every: BELL.every, lay: BELL.lay, push, bang: push + BELL.roll + BELL.ring, end: push + BELL.roll + BELL.ring + .35 }; };
// (a jump at a run round the drum is a short, low one: the copper comes up to meet him, so being off it is enough)
// one boot up, and down: a wave runs out over the copper. again: the second time he keeps it up longer. Waves also come from every other step of the march
export const STAMP = { hit: .75, again: 1.2, after: .5 }, WAVE = { v: 11.5, far: 16, thick: .35, high: .12 };
export const FOLLOW = { from: 13, v: 7.5 };
export const SWING = { grab: .95, back: 1.75, go: 2.12, end: 4.4 }, MARCH = { snap: .55, first: .95, turn: 1.74, end: 4.43, rest: 1.55, on: .55, beat: .58, v: [.27, .29, .31], r: 2.9 };
