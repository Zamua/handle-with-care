// The pieces of the Twice Works that move (own:... in bake/twice.py), as many of each as a picture needs: begin, put (name, matrix) as often as one likes, end. A piece that has too few copies gets another one, all of them share one shape
import OWN from './twice_own.json';
export function pieces(X) {
  const { THREE } = X, M4 = THREE.Matrix4, W = X.world(), D = W.mats, first = new Map(), pool = new Map(), used = new Map(), S = new M4(), box = new THREE.Box3();
  for (const m of [...W.chunks]) { const n = m.userData.own; if (!n) continue; m.updateMatrix(); (first.get(n) || first.set(n, []).get(n)).push(m); }
  const keep = m => ({ m, base: m.matrix.clone(), box: (m.userData.box0 ??= m.userData.box.clone()).clone() }), LIGHT = /^(rope|wheel|hook|hookB|qmark|qlabel|row|band|water|needle|st?\d)$/;
  const twin = m => { const c = new THREE.Mesh(m.geometry, Array.isArray(m.material) ? [...m.material] : m.material); Object.assign(c.userData, m.userData, { box: m.userData.box.clone() }); if (m.L) c.L = [...m.L]; c.position.copy(m.position); c.scale.copy(m.scale); c.updateMatrix(); c.renderOrder = m.renderOrder; X.R.scene.add(c); if (D && !LIGHT.test(m.userData.own) && !m.userData.back && !m.userData.small) X.R.addCaster(c, D[m.userData.kinds ? 3 : 4]); W.chunks.push(c); return c; };
  for (const [n, L] of first) pool.set(n, [L.map(m => { const o = keep(m); o.m.matrixAutoUpdate = false; return o; })]);
  // a copy is made from the first one as it was built
  const more = n => { const L = pool.get(n), o = L[0].map(q => { const c = twin(q.m); c.matrixAutoUpdate = false; return { m: c, base: q.base, box: q.box }; }); L.push(o); return o; };
  return {
    has: n => pool.has(n) || !!OWN.own[n],
    begin() { used.clear(); },
    // mat: where its foot goes. It was built round (0, own[n], 0)
    put(n, mat) { const L = pool.get(n), i = used.get(n) || 0; used.set(n, i + 1); if (!L) return; const P = L[i] || more(n); S.makeTranslation(0, -OWN.own[n], 0).premultiply(mat); for (const o of P) { o.m.visible = true; o.m.matrix.multiplyMatrices(S, o.base); o.m.matrixWorld.copy(o.m.matrix); o.m.userData.box.copy(o.box).applyMatrix4(S); } },
    end() { for (const [n, L] of pool) for (let i = used.get(n) || 0; i < L.length; i++) for (const o of L[i]) { o.m.visible = false; o.m.userData.box.min.set(0, -9001, 0); o.m.userData.box.max.set(0, -9000, 0); } },
    dispose() { for (const L of pool.values()) for (const P of L.slice(1)) for (const o of P) { o.m.removeFromParent(); X.R.dropCaster(o.m); const i = W.chunks.indexOf(o.m); if (i >= 0) W.chunks.splice(i, 1); } pool.clear(); },
  };
}
