// When each line that is said while he plays fits. EVERY talk needs an entry here, dev/moments.mjs looks for them (engine: src/chat.js).
// A talk waits while a fight goes on or a robot close by is awake, unless it is about that (war). Beside that:
// over: from then on it is never said (his thing is done, or he is past it) · ok: what must be so when it begins · see: the spot that must be in the picture · wait: seconds it may queue (9) · far: how far from its spot he may be · {}: whoever calls it has looked himself
const { hypot, abs } = Math;
const done = (...k) => G => k.some(k => G.done.has(k)), won = (...z) => G => z.some(z => G.zones[z]?.fin || G.done.has('z:' + z)), beat = done('beat', 'end', 'again');
// he has reached this checkpoint, or a later one, or he is through with the place and has come back by van, which puts him at its first one. Only for places with one way through
const past = id => G => G.done.has('end') || G.checks.indexOf(G.check) >= G.checks.findIndex(k => k.id === id), bolt = (...L) => G => L.some(id => { const o = G.valves.find(o => o.id === id); return G.done.has('r:' + id) || !!o && (o.k >= 1 || o.st === 'done'); });
const any = (...L) => G => L.some(f => f(G)), not = f => G => !f(G), foe = (t, r = 16) => G => G.foes.some(f => (t === '*' || t.includes(f.t)) && !f.dead && f.pos.distanceTo(G.hero.pos) < r), band = (...z) => G => G.foes.some(f => z.includes(f.zone?.id) && !f.dead), boss = G => G.foes.some(f => f.k.boss && !f.dead);
const at = (x, y, z, r) => G => hypot(G.hero.pos.x - x, G.hero.pos.z - z) < r && abs(G.hero.pos.y - y) < 4, left = n => G => ['works', 'houses', 'lock3'].filter(id => !G.done.has('r:' + id)).length === n;
// about what happens this very second
const now = (o = {}) => ({ war: 1, wait: 1.5, ...o }), fight = (o = {}) => now({ ok: boss, ...o }), SHOUT = now();
const lines = (names, rule) => Object.fromEntries(names.split(' ').map(k => [k, rule]));
// in every place
const ALL = {
  low: { war: 1, wait: 2, ok: G => G.hero.hp < G.hero.hpMax * .4 }, boom: now({ wait: 3 }), solder: { ok: G => G.solder > 0 }, wet: {}, box: now(), phase1: SHOUT, phase2: SHOUT, fell: SHOUT, idle: {},
  // the hidden parts of his guns: whoever calls them has looked (src/gfx/spots.js)
  ...lines('p_hum p_again p_loud p_tower p_boots', { ok: G => !!G.hum && !G.hum.s.taken && !G.hum.s.got, wait: 6, far: 30 }), ...lines('p_tacker p_horn p_cables p_clam p_paint p_phone', { wait: 12, far: 40 }), idle2: {}, idle3: {},
};
export const WHEN = {
  quay: {
    q_hung: { wait: 20, over: any(done('n:tacker'), past('roofs')), see: [-76.4, 11.8, 29] }, q_knock: { over: any(done('n:tacker'), past('roofs')) }, tacker: { over: won('market') }, gate: { over: past('roofs') }, block: { over: past('market') }, shutter: { ok: won('market'), over: bolt('shutter') }, cable: { over: past('pier1') }, pier1: { war: 1, over: won('pier1') }, q_derek: { over: past('light'), wait: 25, far: 60 }, gap: { over: past('pier2'), see: [63, 13.5, -30] },
    cause: { over: past('light') }, light: { over: any(beat, won('light')), see: [78, 30, 63.5] }, hot: fight(), roofmen: now({ ok: G => G.fight?.id === 'pier1' }), ladder: fight(),
  },
  wood: {
    w_isle: { over: past('ring') }, w_post: { over: past('deck'), see: [5.2, 19.3, 2.2] }, w_bridge: { over: past('deck') }, w_deck: { war: 1, over: won('deck') }, w_gate: { over: past('camp') }, w_line: { over: past('camp') }, w_camp: { war: 1, over: any(won('camp'), past('hooks')) },
    a2: { ok: won('camp'), over: past('base') }, w_base: { over: past('up') }, w_up: { over: past('top') }, w_top: { over: any(beat, past('top')) },
  },
  hall: {
    h_dark: { over: any(bolt('hatch'), won('racks')) }, h_road: { over: won('racks') }, bell: { wait: 3 }, h_bake: { over: beat, see: [429.2, 31, .3] }, h_two: { ok: left(2), over: not(left(2)) }, h_one: { ok: left(1), over: not(left(1)) }, h_all: { over: beat }, h_legs: now({ ok: foe('*', 20) }), h_nan: {}, h_lamps: { over: beat, see: G => G.hero.pos.clone().set(385, 24, 32) },
    h_van: { over: beat, see: [506.4, 31, 2.6] }, h_hot: fight(), idle: { over: beat },
  },
  snow: {
    s_drift: { over: past('village') }, s_village: { over: past('slide'), ok: band('green') }, master1: { over: past('yard') }, s_blower: { war: 1, over: any(past('yard'), G => !G.foes.some(f => f.t === 'blower' && f.zone?.id === 'alone' && !f.dead)) }, s_slide: { over: past('yard') },
    plough1: now({ ok: G => G.fight?.id === 'yard' }), s_points: { ok: won('yard'), over: bolt('points') }, s_gap: { over: any(bolt('signal'), past('wagon')) }, s_cable: { over: past('wagon') }, s_catch: now({ wait: 3, far: 90, over: past('wagon') }), s_again: now({ far: 90, over: past('wagon') }), s_train: { over: past('front') }, s_tunnel: { war: 1, wait: 2, over: past('front') }, s_wind: { over: past('front') },
    s_dining: { over: past('front') }, s_soup: { war: 1, over: past('front'), wait: 20, far: 40 }, s_couple: { war: 1, over: any(bolt('couple'), past('front')) }, s_beside: now({ wait: 3, over: won('flat') }), master2: { over: beat }, hot: fight(), idle3: { over: beat },
  },
  cloud: {
    c_market: { over: past('vane'), see: [3.2, 23.2, 28.6] }, c_nan: { over: past('vane') }, c_wind: { over: past('vane') }, c_shafts: { over: past('vane') }, c_deck: { war: 1, over: any(won('deck'), past('vane')) }, c_fans: { over: any(bolt('fan1'), past('vane')) }, c_float: { war: 1, ok: G => G.foes.some(f => f.t === 'floater' && !f.dead && f.st !== 'sleep' && f.pos.distanceTo(G.hero.pos) < 18), over: past('net') },
    c_vane: { over: past('net') }, c_net: { over: past('back') }, c_rise: { over: past('back') }, c_paint: { war: 1, over: any(won('back'), past('stage')) }, c_curtain: { over: any(bolt('curtain'), past('stage')) }, c_hot: fight(), c_shield: fight(),
  },
  works: {
    k_village: { over: past('line') }, k_nan: { over: past('line') }, k_line: { over: past('school') }, k_tip: now({ wait: 3 }), k_count: { over: past('wheel') }, k_wind: { war: 1, over: past('village'), ok: G => G.foes.some(f => f.t === 'winder' && !f.dead && (f.st === 'sleep' || f.st === 'empty') && f.pos.distanceTo(G.hero.pos) < 16) }, k_alone: { over: past('bench'), wait: 25, far: 80 }, k_high: { over: past('rings') }, k_tick: { over: past('plates') },
    k_dial: { over: any(bolt('dial'), past('bench')) }, k_key: fight({ wait: 2 }), left_right: SHOUT, k_boots: now({ wait: 4 }), k_need: { over: any(done('boots'), past('hall')) }, k_great: { over: any(bolt('great'), past('line')) }, k_run: { over: past('rings') },
  },
  home: {
    h_oakley: { over: any(won('harbour'), done('lit:harbour')) }, h_harbour: {}, h_shaker: { war: 1, ok: foe('shaker', 18), over: won('market') }, h_caught: now(), h_clang: now({ wait: 2.5, ok: foe('shaker', 26) }), h_cable: { over: won('market') }, h_baker: { war: 1, over: won('market') }, h_market: {}, h_open: { over: done('lit:front', 'lit:hill') },
    h_walks: now({ wait: 3, ok: G => G.fight?.id === 'square' }), h_front: {}, h_finch: { over: done('lit:hill') }, h_hill: {}, h_net: { over: any(beat, done('net')) }, h_ready: { over: any(beat, done('net')), ok: G => G.home?.house?.st === 'calm' }, h_tip: now(), h_fall: now(), b_oakley: SHOUT, b_baker: SHOUT, b_finch: SHOUT, b_plough: SHOUT,
    idle3: { over: beat }, idle: { over: done('lit:hill') },
  },
  ship: {
    t9_oakley: { over: beat }, t9_baker: { over: beat }, t9_finch: { over: beat }, t9_nan: { over: beat }, k9_belts: { over: bolt('room1') }, k9_room1: { ok: bolt('room1'), over: bolt('room2') }, k9_frost: { over: bolt('room2') }, k9_rings: { over: bolt('room2') }, k9_seen: now({ wait: 3 }), t9_knit: {}, t9_bath: {},
    k9_room2: now({ wait: 3 }), k9_stairs: { over: won('stairs') }, k9_room3: now({ wait: 3 }), k9_ride: { over: won('ball') }, k9_clocks: { over: won('ball') }, d9_snow: SHOUT, d9_logs: SHOUT, d9_belt: SHOUT, d9_kitchen: now({ wait: 4 }), d9_knock: SHOUT, d9_manners: now({ wait: 4, ok: G => G.fight?.id === 'ball' }), d9_after: {},
    k9_house: { war: 1, over: won('shop') }, b9_oakley: now({ wait: 4 }), k9_pot: {}, k9_fell: now({ wait: 4 }), k9_roof: now({ wait: 3 }), k9_hole: now({ wait: 2 }), k9_missed: now({ wait: 2 }), k9_back: now({ wait: 3 }), b9_baker: SHOUT, b9_bye: { war: 1 }, k9_out: { over: beat },
    // they talk while they search, not once they have seen him
    o9_rug: { war: 1, ok: G => !G.fight && band('search')(G) && !G.foes.some(f => f.zone?.id === 'search' && f.st !== 'sleep' && f.st !== 'work') }, o9_sock: { war: 1, ok: G => !G.fight && band('search')(G) && !G.foes.some(f => f.zone?.id === 'search' && f.st !== 'sleep' && f.st !== 'work') },
    phase3: SHOUT, b9_fit1: SHOUT, b9_fit2: SHOUT, b9_fit3: SHOUT, b9_fit4: SHOUT, b9_fit5: SHOUT, k9_head: now({ wait: 3 }), k9_bare: now({ wait: 4 }), k9_small: fight({ wait: 3 }), k9_derek: fight({ wait: 3 }), idle: { over: beat }, idle2: { over: beat }, idle3: { over: beat },
  },
  dawn: {
    // three places in any order; their first words come as soon as he sees what is wrong, at the rock as well
    d_start: { wait: 15, far: 60, over: any(won('market'), won('hill'), won('rock')) }, d_market: { over: any(beat, done('lit:market')) }, d_hill: { over: any(beat, done('lit:hill')) }, d_rock: { over: any(beat, done('lit:rock')) }, d_market2: { wait: 15 }, d_hill2: { wait: 15 }, d_rock2: { wait: 15 }, d_two: { wait: 15, far: 60, over: any(beat, done('one')) }, d_last: { wait: 15, far: 60, over: any(beat, done('one')) },
    ...lines('m_0 m_1 m_2 m_3 m_4 m_5 m_6 m_7 m_8 m_9 m_10 m_11 m_12 m_13', { over: any(beat, done('lit:market')) }), m_1: now({ wait: 6, over: any(beat, done('lit:market')) }), m_0: { over: any(beat, won('market')) }, m_6: now({ wait: 6, over: any(beat, won('stack2')) }), m_13: now({ wait: 6, over: any(beat, won('stack3')) }),
    ...lines('h_1 h_2 h_4 h_ok h_plot h_thin h_hook', { over: any(beat, done('lit:hill')) }), h_thin: now({ wait: 5, over: any(beat, done('c:tree'), done('lit:hill')) }), h_hook: now({ wait: 8, over: any(beat, won('hill3'), done('lit:hill')) }), h_go: now({ wait: 6, over: any(beat, done('lit:hill')) }), h_3: now({ wait: 6, over: any(beat, done('c:tip1')) }), h_block: now({ wait: 6, over: any(beat, done('c:tree')) }), h_tip2: now({ wait: 6, over: any(beat, done('c:tip2')) }), h_bolt: now({ wait: 12, over: any(beat, done('lit:hill')) }),
    ...lines('r_1 r_2 r_5 r_6', { over: any(beat, done('lit:rock')) }), r_3: now({ wait: 6, far: 60 }), r_4: now({ wait: 9, far: 60 }),
    // over the bay he is a long way off in no time
    d_chase: now({ wait: 8, far: 400, over: any(G => !!G.fight, beat) }), run1: now({ wait: 5, far: 400, over: any(beat, done('chased')) }), run2: now({ wait: 5, far: 400, over: any(beat, done('chased')) }),
    ...lines('c_stacker c_plough c_auction c_brothers c_sergeant c_plum c_ambrose c_oakley w_leg w_top w_eye in1 in2 in3 in_fall b_up b_bench b_told b_sit b_more b_all b_shut b_bells b_bell2', now({ wait: 4, far: 90, over: beat })),
    // out on the water he is fast, and what is said there is about what he sees at that moment
    ti_goes: now({ wait: 8, far: 600, over: done('tilly') }), ti_after: now({ wait: 8, far: 600, over: done('tilly') }), ti_gulp: now({ wait: 3, far: 600, ok: G => G.dawn?.tilly?.move?.m === 'gulp', over: done('tilly') }), ...lines('ti_wall ti_hurt ti_one ti_chain ti_cross ti_glow ti_neck ti_inside ti_more ti_far', now({ wait: 4, far: 600, over: done('tilly') })),
    ...lines('e_up1 e_up2 e_up3 e_1 e_2 e_3 e_4 e_5 e_6', now({ wait: 9, far: 900 })), ...lines('e_morn e_stowe e_tock e_derek e_dot e_oakley e_night', {}), idle: { over: beat }, idle2: { over: beat },
  },
  city: {
    c6_sea: { wait: 4 }, c6_down: { over: any(done('met:dot'), G => G.hero.pos.y < 40) }, c6_cafe: { far: 9 }, c6_again: { far: 9, wait: 3 }, c6_table: { far: 12 }, c6_thanks: { far: 14 }, ...Object.fromEntries([1, 2, 3].map(n => ['c6_n' + n, { over: G => ['wheel', 'pendulum', 'hand'].filter(k => G.done.has('part:' + k)).length !== n }])),
    g_shop: { over: done('part:hand') }, g_chase: { war: 1, over: done('part:hand') }, g_caught: {}, g_butter: {},
    p_see: { over: done('park:met'), see: G => G.city?.park?.goal && G.hero.pos.clone().set(G.city.park.goal.x, G.city.park.goal.y + 1.2, G.city.park.goal.z) }, p_high: { over: won('park1') }, p_ride: { war: 1, wait: 3 }, p_top: { war: 1, wait: 2 }, p_land: { war: 1, wait: 3, over: won('park1') }, p_duck: now(), p_gone: {}, p_hi: { far: 16 }, p_hi2: { far: 16, wait: 3 }, p_lamp: {}, p_caught: { war: 1, wait: 3 },
    t_front: { over: done('struck') }, t_in: { over: any(done('struck'), bolt('clock-wheel')) }, t_turn: { wait: 4 }, t_pend: { over: any(done('struck'), bolt('clock-pendulum')) }, t_face: { over: done('struck') }, t_chase: { war: 1, wait: 4, over: beat }, t_clamp1: SHOUT, t_clamp2: SHOUT, t_hook: fight(), t_stuck: fight(),
    // the errands: whoever speaks stands beside him, or it has just happened
    ...Object.fromEntries('dog_ask dog_found dog_end dog_after keys_ask keys_end keys_after soup_ask soup_late soup_again soup_end soup_after lights_ask lights_end lights_after pigeons_ask pigeons_one pigeons_two pigeons_end pigeons_after beach_ask beach_on beach_end beach_after jump_ask jump_again jump_end jump_after hat_ask hat_again hat_end hat_after'.split(' ').map(k => [k, { far: 14, wait: /after|again/.test(k) ? 3 : 6 }])), ...Object.fromEntries('dog keys soup lights pigeons beach jump hat'.split(' ').map(k => ['paper_' + k, { far: 9, wait: 3 }])), paper_none: { far: 9, wait: 3 },
  },
  // he has the Captain's ship by then: nobody goes back to what was said before it
  rust: { r_hello: { over: any(past('cove'), G => !!G.arms.bottle) }, r_ships: { over: any(past('cove'), G => !!G.arms.bottle) }, r_gun: {}, r_won: { over: past('pier') } /* it sends him up on the pier */, r_mast: {}, r_push: {}, r_dennis: {}, r_chain: {}, r_deck: { over: won('sundeck') }, r_sails: {}, r_rise: {}, r_view: {}, r_tied: { war: 1 }, r_down: { war: 1 }, r_end: { war: 1 }, r_home: {} },
};
// ids: the talks a place has. What is not in its own list and not for every place is not said there at all
for (const k in WHEN) WHEN[k] = { ...ALL, ...WHEN[k] };
export const SHARED = Object.keys(ALL);
// On Sheen (two) nothing is taken from the first story: the first Dennis, Nan and the Foreman are not there
export const linesOf = (P, TALK, id) => P.talk?.[id] || !P.two && (!P.talk || SHARED.includes(id)) && TALK[id] || null;
// what people in the street call to him, by the first words: over from then on
export const CALLS = {
  quay: { 'Go and get Mrs Oakley': beat, 'Good luck, Hob!': beat, 'You\'re going the right way': past('market') }, wood: { 'If you\'re going up there': any(beat, past('top')) },
  hall: { 'Follow the lights in the floor': left(0), 'Hob! Have you come to take us': beat }, snow: { 'If you want the ski lift': past('yard') }, cloud: { 'If you want to see the theatre': past('vane') }, home: { 'Give those robots a good shake': beat },
  dawn: { ...Object.fromEntries(['Hob! I can see our house!', 'Careful, dear', 'There\'ll be rolls', 'Up there, Hob!', 'Is it nearly over?', 'That\'s my front door!', 'Welcome home, everybody!'].map(k => [k, beat])), ...Object.fromEntries(['Those three little islands never', 'I rowed past those three', 'My grandad waved to Big Tilly', 'Did you hear that deep rumbling', 'Hob! Something out by those three'].map(k => [k, done('tilly')])) },
};
