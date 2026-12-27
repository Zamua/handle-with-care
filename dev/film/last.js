// the scene of a weapon's last level: ARM=cuckoo|lamp|... (put `window.ARM = '...'` in a script before this one)
const arm = window.ARM || 'tacker', g = window.game; g.newGame({}); g.begin(); step(1);
if (arm !== 'crank') { if (!g.G.arms[arm]) g.G.give(arm); g.G.arms[arm].lvl = 5; g.G.cur = arm; } step(.5);
return { n: Math.round((window.SEC || 11) * 30), at: i => { if (i === 3) g.rises.push({ arm, lvl: 5 }); } };
