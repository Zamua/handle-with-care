// P=<place> node dev/play.mjs out.jpg 844x390 dev/lib.js dev/lifts.js: is every lift of a place drawn where it is? Hob goes to each one, and something visible in the scene has to stand at its place
{
  const G = g.G, bad = [], rows = o => Object.values(o.geometry?.attributes || {}).filter(a => a.isInstancedBufferAttribute && a.itemSize === 4).slice(0, 3), shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }; G.quiet = true; G.foes.length = 0; g.begin();
  for (const l of G.lifts) {
    const p = l.m.pos, H = G.hero; for (let i = 0; i < 90; i++) { H.put(p.x + l.size[0] / 2 + 4, p.y + .5, p.z, -Math.PI / 2); G.foes.length = 0; g.cam().snap(H, -Math.PI / 2); g.tick(1 / 60); } let near = 0;
    g.R.scene.traverse(o => { if (!o.isMesh || !shown(o)) return; const r = rows(o); if (r.length < 3) return; for (let i = 0; i < (o.geometry.instanceCount || 0); i++) if (Math.hypot(r[0].array[i * 4 + 3] - p.x, r[2].array[i * 4 + 3] - p.z) < 1 && Math.abs(r[1].array[i * 4 + 3] - p.y) < 1.6) near++; });
    console.log(near ? 'ok ' : 'NOT DRAWN', l.id, [p.x, p.y, p.z].map(v => v.toFixed(1)).join(' ')); if (!near) bad.push(l.id);
  } console.log(bad.length ? 'LIFTS NOT DRAWN: ' + bad.join(' ') : 'ALL LIFTS DRAWN');
}
