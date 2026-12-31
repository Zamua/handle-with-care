// Who works for Glint out here: the white robots from the Heap (heap_cast.js, their bodies are heap_models.bin), and a heavy one with a fork that comes along when something big is to be taken away
import { cast as salvager } from './salvager.js';
export default { ...salvager, hauler: { kind: { as: 'lifter', hp: 133, r: 1.05, h: 2.5, mid: 1.2, speed: 3.1, wash: 150, xp: 60, dmg: 11, heavy: 1 }, step(...a) { return this.lifter(...a); }, draw(...a) { this.lifter(...a); } } };
