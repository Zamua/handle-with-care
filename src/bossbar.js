// Whose life stands in the bar at the top, and under what name. A boss, or somebody who is no boss to the rules (no loot, he doesn't fall) but has a fight of his own: his kind has a title
export const barOf = (G, name) => { const f = G.foes.find(f => (f.k.boss || f.k.title) && f.st !== 'enter'); return f ? { f, name: f.k.title || name || 'The Foreman' } : null; };
