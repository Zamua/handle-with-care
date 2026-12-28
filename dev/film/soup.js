// the soup and the note on the train: he jumps over the gap and walks up to them. NEAR=1: only a look at the box
const H = game.G.hero, near = +((window.ENV || {}).NEAR || 0), WAY = [[2.7, -14], [2.5, -20.1], [2.5, -20.1], [.9, -20.1]]; let i = 0, J = 0, hold = 0;
return { t: near ? 2 : 11, pre() { game.begin?.(); game.G.quiet = near > 0; game.G.said.add('s_dining'); H.hp = H.hpMax = 9999; put(2.7, 300.1, near ? -16.4 : -11, Math.PI); game.cam().snap(H, Math.PI); step(.4); },
  keys: t => {
    const w = WAY[i]; if (near || t < .4 || !w) return {}; if (i === 2 && (hold += 1 / 60) < 2) return {}; const x = w[0] - H.pos.x, z = w[1] - H.pos.z, d = Math.hypot(x, z); if (d < .35) { i++; return {}; }
    const e = game.R.cam.matrixWorld.elements, k = Math.hypot(e[8], e[10]), X = -e[8] / k, Z = -e[10] / k, s = (i === 1 ? 1 : .5) / d, jump = !J && H.pos.z < -17.1; if (jump) J = 1; return { jump, x: (x * -Z + z * X) * s, y: -(x * X + z * Z) * s };
  },
  cam: near ? t => [[1.5 - t * .3, 301.9, -17.9], [.6, 301.2, -21], 42] : null };
