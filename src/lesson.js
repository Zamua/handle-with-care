// The first steps at Pell Quay: jump twice, then glide. Each hint stands until he has done it, though not for ever; whoever hasn't by then sees it once more where he needs it. Knows no page (dev/lesson.mjs)
export const LESSON = { walk: 2.5, rest: .5, sec: 9, glide: .6 };   // metres he has gone before the first hint, seconds between two, how long one stands, how long he must glide in one go
// the cart where the way goes up, and the first gap between the roofs
const again = { jump: p => p.z < 11 && p.y < 12, glide: p => p.y > 14 && p.z < 3 }, { hypot } = Math;
export class Lesson {
  constructor(G) { this.G = G; this.gone = 0; this.wait = 0; this.air = 0; this.t = { jump: 0, glide: 0 }; this.more = {}; this.p = G.hero.pos.clone(); }
  // the hint he needs now: 'jump', 'glide' or null. free: nothing else is on the screen in its place
  step(dt, free = true) {
    const { G } = this, H = G.hero, S = G.said, p = H.pos; if (G.place !== 'quay' || S.has('t:glide') || !H.has.dennis || H.has.two || G.done.has('beat') || G.done.has('end') || G.checks.indexOf(G.check) >= G.checks.findIndex(k => k.id === 'market')) return null;
    if (H.kind === 'double' && !S.has('t:jump')) { S.add('t:jump'); this.wait = LESSON.rest; }
    this.air = H.gliding ? this.air + dt : 0; if (S.has('t:jump') && this.air > LESSON.glide) { S.add('t:glide'); return null; }
    const d = hypot(p.x - this.p.x, p.z - this.p.z); this.p.copy(p); if (d < 1) this.gone += d;
    if (!free || G.fight || H.lock || H.dead || H.lost || H.st !== 'ground' && H.st !== 'air' || this.gone < LESSON.walk || (this.wait -= dt) > 0) return null;
    const id = S.has('t:jump') ? 'glide' : 'jump'; if (this.t[id] > LESSON.sec) { if (this.more[id] || !again[id](p)) return null; this.more[id] = true; this.t[id] = 0; }
    this.t[id] += dt; return id;
  }
}
