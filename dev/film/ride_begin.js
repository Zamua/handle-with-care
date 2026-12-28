// starts the place for real, as reel.js does; without it the page stays on its title view
{ const g = window.game; g.newGame({ ...g.place.guest, place: g.place.id || 'cloud' }); g.G.says.length = 0; g.begin(); step(.3); g.skip?.(); step(.3); }
