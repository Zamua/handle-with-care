// Is what is drawn also solid, on every spot he gets to: open.mjs (ways into closed things), covers.mjs (floors across his way) and roofs.mjs (slopes he sinks into), in one process because they share the longest step
import open from './open.mjs'; import covers from './covers.mjs'; import roofs from './roofs.mjs';
export default async C => { const out = []; for (const [f, s] of [[open, 'open'], [covers, 'cover'], [roofs, 'roof']]) out.push(...(await f(C)).map(q => ({ ...q, what: `${s}: ${q.what}` }))); return out; };
