// Over stairs and cobbles his height jumps a few centimeters from picture to picture, because the rules put him on every stone. For the time of drawing his body goes evenly, and the feet reach for the ground by themselves. The rules never see it
import { chase } from './pose.js'; const { abs, exp, min, max } = Math;
export class Tread {
  constructor() { this.s = { x: 0, v: 0 }; this.y = null; this.o = 0; }
  // before he is drawn, and back() after it
  lend(dt, H, play = true) {
    const p = H.pos, y = p.y, on = play && H.st === 'ground' && !H.tilt && !H.board && !H.seat && !H.rail && !H.turn && !H.lock && !H.gnd?.mover, S = this.s; this.H = H; this.y0 = y;
    if (on && this.was && abs(y - this.y) < .5) { S.x = this.y + this.o; chase(S, this.y, y, dt, 11, 1); this.o = max(-.14, min(.14, S.x - y)); } else { this.o = abs(y - (this.y ?? y)) > 1.5 ? 0 : this.o * exp(-14 * dt); S.v = on ? 0 : H.vel.y; } this.was = on; this.y = y; if (abs(this.o) < 1e-4) this.o = 0; p.y += this.o;
  }
  back() { if (this.H) this.H.pos.y = this.y0; this.H = null; }
}
