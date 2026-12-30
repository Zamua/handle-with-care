// Who collects things for Glint: white, clean and very polite robots. The small ones fetch, the tall ones aim, the round ones fly. Their bodies are bake/heap_models.py on the bones of the packer, the mover and the drone, so everything those can do they can do as well
import { cast as squeeze } from './squeeze.js'; const { min } = Math;
// the small one takes washers out of his pocket when it gets him, and has them on it until it breaks (heap_rules.js gives them back)
function fetcher(dt, d, to, H) { const was = this.did, w = this.packer(dt, d, to, H); if (this.st === 'leap' && this.did && !was && this.G.money > 0) { const n = min(15, this.G.money); this.G.money -= n; this.loot = (this.loot || 0) + n; this.G.emit('pinched', { f: this, n }); } return w; }
export default {
  ...squeeze,
  fetcher: { kind: { as: 'packer', hp: 22, r: .46, h: 1.05, mid: .54, speed: 6.9, wash: 22, xp: 9, dmg: 5 }, step: fetcher, draw(...a) { this.packer(...a); } },
  valet: { kind: { as: 'mover', hp: 74, r: .46, h: 2.05, mid: 1.14, speed: 4.6, wash: 56, xp: 22, dmg: 6 }, step(...a) { return this.mover(...a); }, draw(...a) { this.mover(...a); } },
  buzzer: { kind: { as: 'drone', hp: 38, r: .56, h: .6, mid: 0, speed: 5.6, wash: 42, xp: 16, dmg: 5, fly: 1 }, step(...a) { return this.drone(...a); }, draw(...a) { this.drone(...a); } },
};
