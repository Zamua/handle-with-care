// The Tow Truck folded up into a robot: which piece of the truck (bones of the model tow) sits where on the robot (bones of the model towbot), and how it gets there.
// Places as the robot stands at rest: x to his left, y up, z ahead, metres.
import * as THREE from 'three'; const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1), { PI } = Math, v = (x, y, z) => new V3(x, y, z), rx = w => new Q4().setFromAxisAngle(X, w), ry = w => new Q4().setFromAxisAngle(Y, w), rz = w => new Q4().setFromAxisAngle(Z, w);
export const LAY = [0, .2153, -.9766], down = new Q4().setFromUnitVectors(v(...LAY).normalize(), v(0, -1, 0)), at = t => v(0, 2.45, -.55).addScaledVector(v(...LAY), t);
const three = s => Array.isArray(s) ? v(...s) : v(s, s, s), UP = rx(-PI / 2), P = {};
// how much bigger the front wheels are up there
export const BIG = 1.3;
// piece: [robot's bone, where its own joint goes, turn, size]
const one = (n, b, p, q, s) => { P[n] = { b, p: v(...p), q, s: three(s) }; }, both = (n, b, p, q, s) => { const c = b === 'chest'; one(n + 'L', c ? b : b + 'L', p, q, s); const m = q.clone(); m.y *= -1; m.z *= -1; one(n + 'R', c ? b : b + 'R', [-p[0], p[1], p[2]], m, s); };
one('cab', 'neck', [0, 7.50, .30], rx(0), .74); one('dkF', 'chest', [0, 6.25, -1.02], UP, .92); one('fr', 'chest', [0, 6.34, 0], UP, .37);
both('stack', 'chest', [1.24, 6.6, -1.28], rz(-.16).multiply(rx(-.10)), .8); both('whA', 'arm', [3.32, 7.08, 0], rx(0), BIG); both('arc', 'arm', [3.32, 7.08, 0], rx(0), BIG);
one('boxL', 'foreL', [4.02, 4.16, 0], rx(PI / 2), .95); one('boxR', 'hips', [0, 4.25, -.82], ry(-PI / 2), .85);
both('whB', 'chest', [.68, 6.05, -1.36], ry(PI / 2), .95); both('guB', 'chest', [.68, 6.05, -1.36], ry(PI / 2), .95); both('whC', 'foot', [2.78, .69, -.55], rx(0), 1); both('guC', 'foot', [2.78, .69, -.55], rx(0), 1);
both('dk', 'shin', [1.62, 1.46, -.66], UP, .78); both('re', 'toe', [1.72, .38, 1.76], ry(PI), .92);
one('turn', 'crank', [-2.72, 7.08, -.56], rx(PI / 2), .8); one('boom', 'armR', [-2.72, 7.0, 0], down, [1.65, .9, 1.65]);
{ const s = v(1.75, .9, 1.75), p = v(0, 2.95, -2.8).sub(at(1.25)).applyQuaternion(down).multiply(s); one('arm', 'foreR', [-2.72 + p.x, 4.525 + p.y, p.z], down, [1.75, .9, 1.75]); }
export const PARTS = P, WHEELS = ['whAL', 'whAR', 'whBL', 'whBR', 'whCL', 'whCR'];
const m = new M4(), n = new M4(), o = v(0, 0, 0), ONE = v(1, 1, 1);
// the place of every piece on the robot, as a matrix on top of its bone's. rest: that bone's place at rest
export const mount = (k, rest, spin, out) => { const c = P[k]; out.compose(o.copy(c.p).sub(rest), I, c.s); n.makeRotationFromQuaternion(c.q); out.multiply(n); if (spin) out.multiply(m.makeRotationX(spin)); return out; };
const I = new Q4();
