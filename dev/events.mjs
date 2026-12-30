// node dev/events.mjs [-v]: events of one name that are not the same thing, over all of src, in a second and without a page. It runs at the start of dev/level.mjs and of build.mjs too.
//   twice    a key that stands twice in one object: the later one wins without a word
//   clash    one name sent out with contents that have nothing in common
//   lacks    a handler looks into something (o.p) that one of the senders does not send
// What the hero himself sends (H.emit) is heard as 'h:' + its name, see fromHero in src/sim/game.js.
//   hides    an object takes in handlers of others ({ ...parts.on, x() {} }) and has one of the same name that never calls theirs
// What is right all the same stands in dev/events.json with its reason: { "kind name": "why" }
import fs from 'fs'; import { parse } from './vendor/acorn.mjs';
const files = (d = 'src') => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? files(d + '/' + f.name) : /\.js$/.test(f.name) ? [d + '/' + f.name] : []);
const kids = n => Object.entries(n).flatMap(([k, v]) => k === 'type' || k === 'loc' ? [] : Array.isArray(v) ? v.filter(x => x?.type) : v?.type ? [v] : []), walk = (n, f, up = []) => { f(n, up); const u = [...up, n]; for (const k of kids(n)) walk(k, f, u); };
const name = p => p.type === 'SpreadElement' || p.computed ? null : p.key.name ?? String(p.key.value), isF = n => /Function/.test(n?.type), word = n => n?.type === 'Identifier' ? n.name : n?.type === 'MemberExpression' && !n.computed ? n.property.name : null;
// the names an expression may give: 'a', c ? 'a' : 'b'
const names = n => n?.type === 'Literal' && typeof n.value === 'string' ? [n.value] : n?.type === 'ConditionalExpression' ? [...names(n.consequent), ...names(n.alternate)] : [];
// what a handler looks into without asking first whether it is there: a.b, a[b], a(), const { b } = a
function needs(fn) {
  const p = fn.params[0]; if (!p) return []; const pat = p.type === 'ObjectPattern' ? p : null, vars = new Map(); if (pat) for (const q of pat.properties) { if (q.type === 'Property' && q.value.type === 'Identifier') vars.set(q.value.name, name(q)); else if (q.type === 'Property' && q.value.type === 'ObjectPattern') vars.set('{' + name(q), name(q)); }
  const own = p.type === 'Identifier' ? p.name : null, key = n => n?.type === 'Identifier' ? vars.get(n.name) : own && n?.type === 'MemberExpression' && !n.computed && n.object.type === 'Identifier' && n.object.name === own ? n.property.name : undefined, use = new Set([...vars].filter(([v]) => v[0] === '{').map(v => v[1])), asked = new Set();
  walk(fn.body, (n, up) => {
    const k = key(n); if (k === undefined) return; const q = up.at(-1);
    if (q.type === 'MemberExpression' && q.object === n && !q.optional || q.type === 'CallExpression' && q.callee === n && !q.optional || q.type === 'VariableDeclarator' && q.init === n && q.id.type === 'ObjectPattern') use.add(k);
    else if (/^(If|Conditional)/.test(q.type) && q.test === n || q.type === 'LogicalExpression' || q.type === 'UnaryExpression' && q.operator === '!' || q.type === 'BinaryExpression' && /^[!=]=/.test(q.operator)) asked.add(k);
  });
  return [...use].filter(k => !asked.has(k));
}
export function faults(list = files(), read = f => fs.readFileSync(f, 'utf8')) {
  const out = [], sent = new Map(), heard = new Map(), put = (M, k, v) => (M.get(k) || M.set(k, []).get(k)).push(v);
  for (const f of list) {
    const at = n => `${f}:${n.loc.start.line}`, handler = (k, n, v = n) => { if (isF(v)) put(heard, k, { at: at(n), need: needs(v) }); };
    walk(parse(read(f), { ecmaVersion: 'latest', sourceType: 'module', locations: true }), (n, up) => {
      if (n.type === 'ObjectExpression') {
        const seen = new Map(); for (const p of n.properties) { const k = name(p); if (k === null || p.kind === 'get' || p.kind === 'set') continue; if (seen.has(k)) out.push({ kind: 'twice', name: k, what: `${at(seen.get(k))} and ${at(p)}` }); seen.set(k, p); }
        // a table of handlers: ON = { }, on: { }, x.on = { }
        const q = up.at(-1), as = q?.type === 'VariableDeclarator' ? q.id.name : q?.type === 'Property' ? name(q) : q?.type === 'AssignmentExpression' ? word(q.left) : null; if (!/^on$/i.test(as || '') && !(q?.type === 'ReturnStatement' && up.some(u => u.type === 'MethodDefinition' && name(u) === 'told'))) return; // told(): see gfx/riding.js
        for (const p of n.properties) if (name(p) !== null) handler(name(p), p, p.value);
        const over = n.properties.map((p, i) => [p, i]).filter(([p]) => p.type === 'SpreadElement'); if (over.length && n.properties.length > 1 /* else a mere copy */) put(heard, '...', { at: at(n), n, f });
      }
      if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && /^on$/i.test(word(n.left.object) || '')) for (const k of n.left.computed ? names(n.left.property) : [n.left.property.name]) handler(k, n, n.right);
      if (n.type === 'CallExpression' && word(n.callee) === 'emit') { const a = n.arguments[1], full = a?.type === 'ObjectExpression' && !a.properties.some(p => p.type === 'SpreadElement'); for (const k of names(n.arguments[0]).map(k => /^(H|hero)$/.test(word(n.callee.object)) || f === 'src/sim/hero.js' && n.callee.object?.type === 'ThisExpression' ? 'h:' + k : k)) put(sent, k, { at: at(n), has: !a ? [] : full ? a.properties.map(name) : null }); }
    });
  }
  // handlers of others taken in with ..., and one of the same name beside them. parts and P are what join() made of the folder with the place's name (that one lets all of them hear it), riding is gfx/riding.js
  const from = (f, x) => word(x) === 'riding' ? 'src/gfx/riding.js' : word(x) === 'clam' ? 'src/gfx/clam.js' : word(x) === 'spin' ? 'src/gfx/spinshow.js' : word(x) === 'ship' ? 'src/gfx/bottleshow.js' : word(x) === 'two' ? 'src/gfx/twoshow.js' : word(x) === 'show' && /twice/.test(f) ? 'src/places/control_show.js' : /_make\.js$/.test(f) ? f.replace(/_make\.js$/, '/') : f.replace(/\.js$/, '_') /* another file of the same place: cloud.js takes from cloud_strong.js */;
  for (const { at, n, f } of heard.get('...') || []) {
    const got = new Map(); for (const p of n.properties) if (p.type === 'SpreadElement') {
      if (!/^on$/.test(word(p.argument) || '')) continue; // built on the spot
      const dir = from(f, p.argument.object || p.argument), L = [...heard].flatMap(([k, L]) => L.filter(h => h.at.startsWith(dir)).map(h => [k, h.at])); if (!L.length) out.push({ kind: 'hides', name: '?', what: `${at}: no handlers found in ${dir}, so nothing is known about this one` });
      for (const [k, a] of L) { const was = got.get(k); if (was && was.dir !== dir) out.push({ kind: 'hides', name: k, what: `${at}: ${a} hides ${was.a}` }); got.set(k, { dir, a }); }
    } else { const k = name(p), was = got.get(k); let calls = false; walk(p.value, x => { if (word(x) === k && word(x.object) === 'on') calls = true; }); if (was && !calls) out.push({ kind: 'hides', name: k, what: `${f}:${p.loc.start.line} hides ${was.a}` }); }
  }
  for (const [k, L] of sent) {
    const known = L.filter(e => e.has?.length), first = known[0], odd = first && known.filter(e => !e.has.some(x => first.has.includes(x))); if (odd?.length) out.push({ kind: 'clash', name: k, what: [first, ...odd].map(e => `${e.at} { ${e.has.join(', ')} }`).join('  |  ') });
    for (const h of heard.get(k) || []) for (const e of L) if (e.has) { const no = h.need.filter(x => !e.has.includes(x)); if (no.length) out.push({ kind: 'lacks', name: k, what: `${h.at} looks into ${no.join(', ')}, ${e.at} sends { ${e.has.join(', ')} }` }); }
  }
  return { out, sent, heard };
}
export function check(v) {
  const why = fs.existsSync('dev/events.json') ? JSON.parse(fs.readFileSync('dev/events.json')) : {}, { out, sent, heard } = faults(), bad = out.filter(o => !why[o.kind + ' ' + o.name]); for (const o of v ? out : bad) console.log(`${bad.includes(o) ? 'BAD' : 'ok '} ${o.kind.padEnd(6)}${o.name.padEnd(12)}${o.what}${bad.includes(o) ? '' : '   (' + why[o.kind + ' ' + o.name] + ')'}`);
  console.log(`${bad.length ? 'BAD' : 'ok '} events: ${sent.size} names sent, ${heard.size} heard, ${out.length - bad.length} known, ${bad.length} faults`); return bad.length;
}
if (process.argv[1]?.endsWith('dev/events.mjs')) process.exit(check(process.argv.includes('-v')) ? 1 : 0);
