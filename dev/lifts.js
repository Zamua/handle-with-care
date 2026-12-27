// every lift by name: is its platform drawn where the lift is (the stored place is the platform's corner, so half its size is added), and a picture of it
{ const G = g.G; G.quiet = true; G.foes.length = 0; g.begin(); document.head.insertAdjacentHTML('beforeend', '<style>.ov,#card,#hud,.tb,#say{display:none!important}</style>'); const f = g.R.frame.bind(g.R); g.R.frame = (...a) => { const v = window.V; if (v) { const C = g.R.cam; C.position.set(...v[0]); C.up.set(0, 1, 0); C.lookAt(...v[1]); C.fov = 55; C.updateProjectionMatrix(); C.updateMatrixWorld(true); C.matrixWorldInverse.copy(C.matrixWorld).invert(); } return f(...a); };
  const rows = o => ['iA', 'iB', 'iC'].map(n => o.geometry?.attributes?.[n]), shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  window.lift = (k, side) => { const l = G.lifts[k]; if (!l) return 'no lift ' + k; const p = l.m.pos, s = l.size, H = G.hero, set = () => { const d = Math.max(s[0], s[2]) * 1.1 + 6; window.V = [[p.x + d * .8 * side, p.y + 4.5, p.z + d * .8], [p.x, p.y, p.z]]; }; for (let i = 0; i < 90; i++) { H.put(p.x, p.y + .15, p.z, 0); G.foes.length = 0; set(); g.tick(1 / 60); }
    let near = []; g.R.scene.traverse(o => { if (!o.isMesh || !shown(o)) return; const r = rows(o); if (!r[0]) return; for (let i = 0; i < (o.geometry.instanceCount || 0); i++) { const at = r.map(a => a.array[i * 4 + 3]), d = Math.hypot(at[0] + s[0] / 2 - p.x, at[2] + s[2] / 2 - p.z); if (d < 1.2 && Math.abs(at[1] - p.y) < 2) near.push(d.toFixed(2)); } }); return `${near.length ? 'ok drawn' : 'NOT DRAWN'} ${l.id} at ${[p.x, p.y, p.z].map(v => v.toFixed(1))} size ${s.map(v => (+v).toFixed(1))} parts ${near}`; }; }
return lift(0, 1)
//SHOT
return lift(1, 1)
//SHOT
return lift(2, 1)
//SHOT
return lift(3, 1)
//SHOT
return lift(0, -1)
//SHOT
return lift(1, -1)
//SHOT
return lift(2, -1)
//SHOT
return lift(3, -1)
