// "Measure" (Settings, below Show speed while that is on): what each part of the picture costs on this very machine. The paused view is drawn again and again as it stands, each time with one part left out, and in between whole, twice round. The page waits for the card after every picture, so the screen's 60 a second don't matter. Everything is put back at the end
const { max, min, abs } = Math, mid = L => { const s = [...L].sort((a, b) => a - b), n = s.length; return (s[n - 1 >> 1] + s[n >> 1]) / 2; }, off = (a, b) => abs(a - b) / max(a, b);
const parts = (R, touched) => {
  const q = o => () => { const was = R.q; R.q = { ...was, ...o }; return () => { R.q = was; }; }, own = (k, f) => () => { R[k] = f(R[k]); return () => { delete R[k]; }; };
  // some things not drawn at all: shown again after every drawing, because the game itself says each picture who is there
  const without = f => () => { const L = [], r = R.r, draw = r.render; R.scene.traverse(o => { if (o.isMesh && f(o, [o.material].flat()[0])) L.push(o); }); r.render = function (s, c) { if (s !== R.scene) return draw.call(r, s, c); const on = L.filter(o => o.visible); for (const o of on) o.visible = false; draw.call(r, s, c); for (const o of on) o.visible = true; }; return () => { r.render = draw; }; };
  const edit = f => () => { const L = new Set(), was = []; R.scene.traverse(o => { for (const m of [o.material].flat()) if (m?.fragmentShader) L.add(m); }); for (const m of L) { const s = f(m.fragmentShader, m); if (s !== m.fragmentShader) { was.push([m, m.fragmentShader]); touched.add(m); m.fragmentShader = s; m.needsUpdate = true; } } return () => { for (const [m, s] of was) { m.fragmentShader = s; m.needsUpdate = true; } }; };
  const sized = f => () => { const { ms, scale } = R; f(); R.size(R.w, R.h, true); return () => { R.ms = ms; R.scale = scale; R.size(R.w, R.h, true); }; }, sea = m => !!m?.uniforms?.uSteps, many = o => !!o.geometry?.isInstancedBufferGeometry;
  return [
    ['soft shade', q({ ao: 0 })], ['light shafts', q({ haze: 0 })], ['glow', own('pass', f => function (m, t) { if (m !== R.pDown && m !== R.pUp) f.call(R, m, t); })], ['sharpening', () => { R.noUp = true; return () => { R.noUp = false; }; }],
    ['sun shadows', own('shadows', () => () => R.swap(true))], ['foam, small waves', edit((s, m) => sea(m) ? s.replace('vec3 lw=longs(p)', 'if(true){o=vec4(uDark,1.);return;}vec3 lw=longs(p)') : s)], ['whole sea', without((o, m) => sea(m))],
    ['town: its paint', edit(s => s.includes('Surf surface(') ? s.replace('Surf s=surface(V,dist,Ng);', 'o=vec4(Ng*.5+.5,0.);return;Surf s=surface(V,dist,Ng);') : s)], ['town: all of it', without(o => !!o.userData.box)], ['scattered things', without((o, m) => many(o) && !o.userData.box && !sea(m))],
    ['people, movers', without((o, m) => !many(o) && !o.userData.box && !sea(m) && !o.userData.still)], ['smooth edges', sized(() => { R.ms = 0; })], ['half the points', sized(() => { R.scale *= Math.SQRT1_2; })], ['a quarter of points', sized(() => { R.scale *= .5; })]];
};
// el: where it says how far it is, and the table at the end. draw(): one picture of what is to be seen
// two of them within half a millisecond of each other
const good = L => L.filter(x => x === x), sure = L => { const s = good(L).sort((a, b) => a - b); return s.some((x, i) => i && x - s[i - 1] <= .5); }, value = L => good(L).length ? mid(good(L)) : 0;
export async function measure(R, draw, el, head) {
  const gl = R.r.getContext(), dot = new Uint8Array(4), touched = new Set(), P = parts(R, touched), T = P.map(() => []), all = [], page = [], frame = () => new Promise(r => requestAnimationFrame(r)); let js = 0, busy = 0, undo = null;
  // always three pictures at once: every third draws the wide shadow. The card gets work without a break for 60 ms at a time, or it slows down to save power
  const three = async () => { js = 0; const a = performance.now(); for (let i = 0; i < 3; i++) { const t = performance.now(); draw(); js += performance.now() - t; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); } const b = performance.now(); if (b - busy > 60) { await frame(); busy = performance.now(); } return (b - a) / 3; };
  // drawn until two threes take the same (new targets, a card that wakes up), then the middle one of all that fit in: a single hitch doesn't count
  const some = async () => { for (let i = 0, was = await three(); i < 10; i++) { const t = await three(); if (off(t, was) < .06) break; was = t; } const L = [], J = [], t0 = performance.now(); while (L.length < 7 || performance.now() - t0 < 450) { L.push(await three()); J.push(js / 3); } return [mid(L), mid(J)]; };
  const without = async i => { undo = P[i][1](); const x = await some(); undo(); undo = null; return x[0]; };
  try {
    // every way of drawing once beforehand, so that all its shaders are there
    el.textContent = 'Getting ready'; await frame(); for (const p of P) { undo = p[1](); await three(); await three(); undo(); undo = null; } await some();
    for (let round = 0, k = 0; round < 3; round++) { const again = P.map((_, i) => i).filter(i => round < 2 || !sure(T[i])), all_ = round < 2 ? P.length * 2 : k + again.length; if (!again.length) break; let before = await some(); for (const i of again) { el.textContent = `Measuring ${++k} / ${all_}`; let best = 1e9, val = 0; for (let go = 0; go < 4; go++) { const x = await without(i), after = await some(), d = off(before[0], after[0]); if (d < best) { best = d; val = (before[0] + after[0]) / 2 - x; } before = after; if (d < .06) break; } T[i].push(best < .12 ? val : NaN); all.push(before[0]); page.push(before[1]); } }
  } finally { undo?.(); for (const m of touched) m.dispose(); R.rehearse?.(); draw(); }   // dispose: only the shaders go, rehearse.js makes the right ones again, also those that are not in view
  const n1 = x => (x === x ? x.toFixed(1) : '-').padStart(6), row = (n, L) => `${n.padEnd(20)}${n1(good(L).length ? value(L) : NaN)}${sure(L) ? '  ' : ' ?'}  ${L.map(n1).join('')}`;
  return [head, `one picture ${mid(all).toFixed(1)} ms (${min(...all).toFixed(1)} to ${max(...all).toFixed(1)}), page ${mid(page).toFixed(1)}`, '', 'saved without it      ms    each try', ...P.map(([n], i) => [n, T[i]]).sort((a, b) => value(b[1]) - value(a[1])).map(([n, L]) => row(n, L))].join('\n');
}
