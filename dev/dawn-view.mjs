// For dev/dawn-whole.mjs, dry and in the page: is Hob in the picture from his feet to his head, not behind something solid and not from right above, where his own head hides him?
// Not counted: fights, bolts, rides, falls (as in src/places/dawn/haul.js, cam.full). What stands upright in between makes way for him (src/gfx/shaders.js, uHero), but only up to 9 m, and floors, roofs and tops of walls never do
export const view = (THREE, LIST = 1) => {
  const S = { t: 0, all: 0, run: 0, at: '', how: '', L: [] }, p = new THREE.Vector3(), d = new THREE.Vector3(), o = new THREE.Vector3();
  const hidden = (G, C, y) => { const H = G.hero; o.copy(C.position); p.copy(H.pos).setY(H.pos.y + y); let l = d.copy(p).sub(o).length(); const far = l > 9; d.divideScalar(l); l -= .5; for (let i = 0; i < 8 && l > .05; i++) { const r = G.ph.ray(o, d, l, 3); if (!r) return false; if (far || Math.abs(r.n.y) > .75) return true; o.addScaledVector(d, r.d + .03); l -= r.d + .03; } return false; };
  const end = () => { if (S.run > LIST) S.L.push(`${S.run.toFixed(1)}s ${S.how} at ${S.at}`); S.run = 0; };
  S.step = (G, C, dt, t = 0) => {
    const H = G.hero; if (G.fight || H.turn || H.seat || H.rail || H.lost || H.dead || H.lock) { end(); return; } C.updateMatrixWorld(); C.matrixWorldInverse.copy(C.matrixWorld).invert(); S.all += dt;
    const lies = [.03, 1.5].every(y => { p.copy(H.pos).setY(H.pos.y + y).project(C); return p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1; }), hid = [.7, 1.4].every(y => hidden(G, C, y)), top = C.getWorldDirection(d).y < -.6; if (lies && !hid && !top) { end(); return ''; }
    if (!S.run) { S.how = hid ? 'hidden' : lies ? 'from above' : 'cut off'; S.at = H.pos.toArray().map(v => v.toFixed(1)).join(' ') + (t ? `, ${t.toFixed(0)} s` : ''); } S.run += dt; S.t += dt; return S.how;
  };
  S.tell = () => { end(); return `not well in the picture ${(S.t / (S.all || 1) * 100).toFixed(1)}% of the time${S.L.length ? ', longer than a second: ' + S.L.join(', ') : ''}`; }; S.bad = () => S.t > S.all * .04 || S.L.length > 3; return S;
};
