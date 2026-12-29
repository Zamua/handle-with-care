// Behind the loading picture everything a place can show is drawn once, three corners of each thing. The graphics card builds a shader for good only when it is first drawn with, for each kind of picture anew, and takes a shape when it is first seen: in play every one of these is a stumble
import { U } from './shaders.js';
export function rehearse(R, world) {
  const r = R.r, S = R.scene, cam = R.cam, undo = [], thinned = new Set(), put = (o, k, v) => { const w = o[k]; if (w === v) return; undo.push(() => { o[k] = w; }); o[k] = v; };
  const thin = G => { if (!G || thinned.has(G)) return; thinned.add(G); put(G, 'drawRange', { start: 0, count: 3 }); if (G.groups.length) put(G, 'groups', G.groups.map(g => ({ start: 0, count: 3, materialIndex: g.materialIndex }))); if (G.isInstancedBufferGeometry) put(G, 'instanceCount', 1); };
  world.far?.part(); S.updateMatrixWorld(); put(R, 'whole', true); S.traverse(o => {
    put(o, 'visible', true); if (!o.geometry) return; put(o, 'frustumCulled', false); if (o.isInstancedMesh) put(o, 'count', 1); thin(o.geometry); o.L?.forEach(thin);
    const t = o.material?.transparent, l = o.layers; if (t !== undefined && t !== l.isEnabled(2)) { l.toggle(0); l.toggle(2); } if (o.userData.still) l.enable(3);
  });
  // the pieces of the place change shape with distance, and shader close to the camera
  const C = world.chunks.map(m => { const u = m.userData, own = m.L?.[0] || m.geometry; put(m, 'geometry', m.geometry); if (Array.isArray(m.material)) put(m, 'material', m.material); return { m, k: u.kinds, G: [...(u.lod || [u.own_ || own]), u.bulk || null] }; }); for (const c of C) c.G.forEach(thin);
  const as = i => { for (const c of C) c.m.geometry = c.G[i] || c.G[0]; }, near = on => { for (const c of C) if (c.k) c.m.material = c.k.map(q => (on ? world.fade : world.by)[q]); world.scatter?.near(on); };
  const e = U0(), draw = (rt, side, c) => { r.setRenderTarget(rt, side); r.clear(); r.render(S, c); }, at = cam.position; cam.updateMatrixWorld();
  R.swap(true); for (const s of R.sun) R.sunMap(s, at); cam.layers.set(1); for (let i = 0; i < 4; i++) { as(i); draw(R.pre, 0, cam); } R.swap(false);
  e.uEnvOn.value = 0; e.uScreenOn.value = 0; const back = R.cube[1 - R.eye.front]; back.texture.generateMipmaps = false; R.eyeCam.position.copy(at); R.eyeCam.updateMatrixWorld(true);
  for (const on of [false, true]) { near(on); for (const i of [3, 0]) { as(i); draw(back, 0, R.eyeCam.children[0]); } cam.layers.set(0); draw(R.rt, 0, cam); } e.uDepth.value = R.rt.depthTexture; cam.layers.set(2); draw(R.veil, 0, cam); cam.layers.set(0);
  r.setRenderTarget(null); world.scatter?.near(false); while (undo.length) undo.pop()(); e.back(); R.eye.at = null; for (const s of R.sun) s.at = null;
  const gl = r.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));       // waits until the card is really done
}
const U0 = () => { const was = ['uEnvOn', 'uScreenOn', 'uDepth'].map(k => [k, U[k].value]); return { ...U, back() { for (const [k, v] of was) U[k].value = v; } }; };
