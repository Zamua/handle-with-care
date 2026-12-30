# HOB & DENNIS: HANDLE WITH CARE (contains every spoiler)

Third-person shooter / platformer / light RPG in the browser, modelled on how Ratchet & Clank plays. Own world, people, names, art, music.

## What we take from the real games (feel, not content)
- You are never still: fire while running, jumping, gliding. Aim is generous (soft lock on what is near the middle of the screen), so the skill is which weapon, and where you stand.
- No aim button (the user, 2026-12-28: "basically never gets used"). While he shoots he faces where the camera looks, and what is near the middle is hit by itself.
- Double jump, held jump glides, crouch + jump is a high jump, running crouch + jump is a long jump. Melee: a combo of three hits at the wrench's first level and one more with each level (`ROW` in `src/sim/hero.js`, seven at the fifth), jump slam, throw that comes back. The throw goes where he aims, up and down too, like a gun (the user, 2026-12-27), 11 m at the first level, 15 m at the fifth; held, it goes again and again.
- Every weapon must be funny, tactical and a spectacle, or it is cut. It levels V1 to V5 by being used; V5 changes its name and what it does.
- A second currency buys small permanent weapon upgrades at the vendor.
- Crates everywhere, stacks with rules: a stack stands beside the path, never on it; one exploding crate per stack at most, on the side you come from; ammo and soup before and after fights, never in the middle of one; a few crates only a jump or a thrown crank reaches.
- Currency pours out, hangs a moment, then flies to you with a rising tick.
- Enemies come in mixed groups: many small ones that run at you, a few that shoot slow bright shots you can dodge, one big one that changes where you stand. They wind up visibly before every attack.
- Health in numbers, few, that grows as you level. Checkpoints are close together.
- Huge things in the sky. You can see the end of the level from its start.
- Comedy from people with jobs.

## People
- **Hob**: newt, 1.4 m, runs the repair counter at Pell Quay. Practical, a bit short with people, worries about rent. Gills on his head show his mood. Fights with the crank handle of a dead delivery van.
- **Dennis**: a demolition bomb who did not go off. Red with a cream nose. Hangs slantwise on Hob's back from one strap, like a mail bag, and swings upright only when his motor is wanted. Rocket motor (double jump, glide, high jump), fins, a clock for a face, stuck at 0:07. Polite, literal, reads his own manual.
- **Nan**: runs Nan's, the shop in a vending machine, on a screen. Everybody's gran. Sells health, ammo and weapon upgrades, never weapons. Checks whether you have eaten. Health is soup.
- **Gordon Stowe**: a hermit crab in a very good suit. Stowe Self Storage. Sends worlds into storage for unpaid fees nobody has heard of.
- **The Movers**: robots in blue overalls. Not evil. On the clock.
- **Twist (never tell):** Stowe has outgrown every shell he ever had and none of them felt right. He is not after fees, land or a new world. He is looking for his first one: a small teapot he lost when he was little. He can't remember where, so he takes everywhere he has ever been and means to go through it later. The teapot without a lid that Hob finds on his own roof in the first five minutes is it. (Changed after the review: nobody may take planets because he needs a new home, that is another game's villain.)

## Money and things
Washers (currency: health, ammo, upgrades at Nan's), solder (each upgrade also costs one or more), soup (health), Lost Property (12 per place: something somebody misses). Its picture is the suitcase that lies in the world, everywhere (`PIC` in `src/ui.js`); the spool only ever means solder.

## Arsenal
| | V1 | V5 | does |
|-|-|-|-|
|1|Tacker|Brass Section|fast tacks; V5 three at a time, bounce once|
|2|Emulsion|Full Redecoration|thrown paint tin, bursts, paints everything; V5 the lid throws four small tins|
|3|Good Morning|Very Good Morning|air horn, close cone (10 m, a wall stops it past 7.5), throws them off their feet; V5 a second blast|
|4|Toast Rack|Full Breakfast|toaster on legs that shoots toast; hold to see where it will stand, let go to toss it there; V5 also throws frying eggs that burn|
|5|Please Hold|Please Hold Forever|a phone that plays hold music. They wait. Double damage while waiting; V5 the line goes dead, with a bang|
|6|Jumper Cables|The Mains|lightning that jumps on; V5 more jumps, stuns|
|7|Flatpacker|Some Assembly|folds an enemy into a small box; smash it for double washers; V5 the box fights for you|
|8|The Upright|Concert Grand|drops a piano. V5 a grand|
|9|Cuckoo|Twelve O'Clock|wooden birds that find robots by themselves; V5 twelve at once|
|10|Night Light|Broad Daylight|a laser: hold to charge, let go to fire, straight at the middle of the picture and through everybody in line. A tap does a seventh of a full charge; V5 full: three beams|

Weapons are bought (the user, 2026-12-28; before that every boss dropped one). Two come free in the first place and from no boss: the Tacker lies in the lane, Emulsion is fired out of Nan's machine in the market (`gifts` in `quay.js`). All others are behind a lock in Nan's shop until a boss is beaten: `sells` in each place file says which one its boss opens (1 Good Morning, 2 Please Hold, 3 Jumper Cables, 4 Flatpacker, 5 The Upright, 6 Toast Rack, 7 Cuckoo, 8 Night Light; 9 and 10 open none, their bosses pay five solder). What is for sale is read from the places behind him (`stock` in `src/main.js`), so nothing about it is in the save. A bought weapon rattles in the machine, is shot out and caught (`vend` in `src/award.js`); the washers go in the moment he has it. In a last fight a box of ammo falls beside Hob whenever every weapon is nearly empty (`supply` in `src/sim/game.js`).

Balance (the user, 2026-12-28: "a light and rewarding grind", weapons to V5 "much much slower", washers and solder came too quickly). A beaten boss pays a lot at once (the user, 2026-12-28: "beating a boss should reward a substantial amount of bolts and some solder"): `BOUNTY` and `bounty()` in `src/sim/game.js`, about half the price of the next weapon and 6 solder (8 where no weapon opens), out of the boss in a fountain of big pieces and then to Hob by itself; signs (a weapon at Nan's, more health) wait until it is over. What robots and crates pay went down a tenth for it. Paid once per boss; what is still in the air is in the save and is booked when a scene begins; played again: half the washers. A boss who does not go down through `onDead` calls it himself (levels 9 and 10): `node dev/bounty.mjs`. Numbers: `xp` and `price` in `src/sim/arms.js`, `fit` (washers) and `PERK` (solder 3, 6, 10) for the upgrades, `RATE` and `RICHER` in `src/sim/game.js` for what is paid out, `need` in `src/sim/kit.js` for the wrench, `PACE` in `src/sim/arms.js` for how fast all of them learn (the user, 2026-12-29: "leveling should be sped up by ~50%", "solder costs should come down by ~30%"; change the pace there, never the lists, or running games lose their place). Aim: the next weapon costs about what one place pays; a favourite weapon is V2 in the first place and V5 about the sixth; who wants everything fitted plays places again. `node dev/economy.mjs` shows what each place holds: look at it after a new place or a new weapon. In the city nothing can be broken outside fights, so its washers lie on the rails and the trains' beam and are paid for Lost Property and the pieces of the clock: `src/places/city/wash.js`, test `dev/city-wash.mjs`. In the last level there are no robots before its last fight, only things to work out (the user, 2026-12-28: "there should be no enemies when they're hauling the homes, only puzzles", and at the lighthouse: "this level shouldn't have any"); those pay what the robots there paid: `HAUL` in `src/places/dawn/haul.js`, test `dev/dawn-haul.mjs`. Whoever sets down a house ends up with 5 m free all round: `node dev/dawn-carry.mjs room`.
The reveal: `src/award.js` (a film made for wherever Hob stands: it flies up, he leaps, catches it, time runs at a sixth) and `src/gfx/banner.js` (the name across the finished picture, Hob drawn in front of it through a mask). The market scene has its own film and uses the same banner. Test: `dev/award.mjs`; films of buying at every machine: `dev/buy.sh`.

## The wrench's levels (user, 2026-12-27: first set "underwhelming", second "too silly", third "wrench is good")
One tool that gets sturdier, sharper and brighter; never a joke shape, never bigger than he can carry. It learns by hitting and by turning bolts (`src/sim/kit.js`), never in the shop. Level 2: hammer head, the third blow lunges through robots. 3: blade, thrown it stays and pulls them in. 4: heavy body, the slam calls lightning. 5: open jaws ("Torque of the Town"), the third blow splits the ground ahead. Models: `bake/wrench.py`, stacked crank to crank5. The slam reaches 2.4 m, 4.2 from level 4 (`K.slam` in `src/sim/hero.js`; the user, 2026-12-28: "slightly larger AOE", it was 1.95 and 3.45), not through walls out there. Test: `dev/kit.mjs`; films: `dev/kitfilm.sh`.
The armor waits for a new look (user, 2026-12-27: "skip the armor for now, we'll revisit that later"). Its code is there but off: `ARMOR` in `src/sim/kit.js`; when it comes back, `build.mjs` must pack `suit.bin` too.

## The interface (user, 2026-12-27: the old one "looks a bit like normal web UI")
Two materials only. Worn painted metal with rivets and brass: what is pressed or read off (buttons, bars, counters, the wheel). Paper labels, tape and a stamp: words (talk, tips, names). No see-through rounded boxes. The parts are pictures made by `python3 bake/ui.py` into `public/ui/`; the frames carry only light and wear, the color comes from the page (`--k`), `--bw` is how wide an edge is drawn. The rules sit in `:where()` in `pwa/index.html`, so any later rule wins. Orange is the likeliest button, blue the rest, red buys and fires, green is fitted. Pictures of every screen: `dev/ui.mjs` (`FLAT=1` without 3D; the full ones on the Mac, `SRC=old` for another copy to compare).

Controls: what a key, pad button or touch button does stands only in `src/controls.js` (`ACTS`, `TB`). A hint on the screen never names a key itself: it says `{jump}`, `{use}`, `{move}`, and `Controls.hint()` puts the key there that does it now. A new action goes into `ACTS` and `down()` in `src/input.js`. Test: `dev/keys.mjs`.

Using things (user, 2026-12-28): the button at the lower right lights up and shows what it would do; the words float over the thing, without a plate, so that nobody takes them for a button (a tap on them works all the same). All of it in `src/use.js`: a place that sets `G.near = { k: 'part', say }` gives with it `i` (a name from `ICON`) and `p` (where the thing is). While somebody is after him (`hunted()`), Nan's opens only from right in front. Test: `dev/use-page.mjs`.

## Goals (the user, 2026-12-28: "sometimes its hard to know current objective")
- Every level has goals with steps in `src/places/goals.js`, in one fixed order, and every boss a line for what to do right now in `src/places/goal_fights.js`. They are read from the state of the game, never stored.
- Save slots (the user, 2026-12-30): three per game, `slotsPage()` in `src/main.js`. Continue is the slot played last on any device (`home()` in `src/saves.js`); Saves goes on in a used slot and begins in an empty one; New game asks before it starts over in a used one. Each slot is a hearthsync record of its own (`KEYS`), the first keep the old names. A game on the screen writes only into its own slot (`G.slot`). Tests: `dev/saveslots.mjs`, `dev/slots-page.mjs` (Mac).
- Pause page: the goal, what is done, the next step, a small map that opens a big one (Hob, the goal, Nan's shops).
- The big map (`src/map.js`) always shows the whole place, can be brought nearer and pulled about, with rails, the van and the shops. A new or bigger place needs its line in `MAPS` there. Test: `node dev/map-look.mjs`.
- What somebody asks him for on the side (`src/places/city/wishes.js`) has a green tag with the distance, a green line on the pause page and a green pin on the map, also in a finished place. A new errand needs its line there. Test: `node dev/favors-look.mjs`.
- The marker over the goal is always there, exactly on its spot, also through walls (`src/pin.js`, the city's tags too). Out of the picture it waits at the left or right edge, on the side to turn to. Only against a boss it comes for a few seconds and after 14 seconds in which nothing helped. Test: `dev/marker-turn.mjs`.
- A new level, bolt or boss needs its line there. `node dev/goals.mjs` finds what is missing. Steps he hasn't been told about are not shown.

## Place 1: Pell Quay, on Low Tilly (late morning, sea, ringed planet, Stowe's ship over everything)
Storyboard:
1. The opening, about 95 seconds. Stowe's ship slides in at dusk; on its deck Dennis, a bomb, stands too near the edge and is knocked off. At Hob's counter Mrs Oakley waves her storage bill, cut off by a whistle. He comes through the roof into Hob's living room (behind the shop, `home()` in `bake/harbor.py`; in play he can go in through the front door, or fall in through the hole in the roof: `holes` in `quay.js`, test `dev/house.mjs`), sticks at seven, sees that somebody lives here, and would rather not. "Well, have a seat."
2. Morning. The beam takes Mrs Oakley's house while she holds her hoover. Hob says he'll get it back; Dennis knows the Foreman works the beam, at the lighthouse. Nobody has missed Dennis. Hob picks up the wrench.
3. Repair yard: crates, jumping, the crank, first Packers.
4. The lane: up over the roofs; first Movers; the Tacker.
5. Market square: fight. Nan's machine. Nan fires the Emulsion out of it.
6. Tram cable: a rail over the bay, dodging parcels.
7. Harbour: containers on cranes, swinging on the hook, Lifters, Tape Drones.
8. The lighthouse: arena, then the Foreman: a huge crane that walks on its fists like a gorilla, stolen houses chained to its back, Mrs Oakley's on top with the lights on. The fight knocks them loose, hers at the very end, so Hob keeps his word. Model `bake/thief.py`, then `bake/swap.py`; how he moves: `src/gfx/foreman.js`; rules: `src/sim/foes.js`. The design and the motion have the user's yes (2026-12-26).
9. The ship leaves over the roofs. The van coughs and dies, it needs a new motor, so Dennis is strapped to the back and they follow it.

## Place 2: Tall Acre, on Muchelm (evening, very big trees, mist over dark water)
Files: `bake/wood.py`, `bake/wood_tex.py`, `bake/acre.py`, `src/places/wood.js` (light, crates, containers, what happens in scenes), `src/places/wood_story.js` (every line). Jump straight there: `?place=wood`, or `?place=wood&at=<check>` (land, ring, deck, post, camp, hooks, base, up, top); a visitor's game keeps nothing.
- Way: landing, stump jumps, the isle, fungus steps up the first tree, lift, bridges, fight on the market deck (a container full of men comes down), the post line (rail through the trees), fight in the felling camp (men on the stacks all round), two hook swings where the bridge was, up round the great tree by caps and lifts, the top. 12 lost things.
- Mrs Ambrose, a snail, delivers the post. She is slow, never in a hurry, and always already there.
- The Night Foreman has the late shift. The top of the tree is empty when Hob gets there: two knocks from below, then he climbs over the edge and walks up (`climb` in `src/gfx/foreman.js`). After a defeat only the end of that is shown. Half way through the fight the whole tree is lifted into the sky and the fight goes on up there.
- End (the user, 2026-12-26, found the old one hard to follow; new script approved): the ship's hatch opens and the whole tree goes in with Hob and Dennis on it, seen from outside. It lands in the storage hall, with stolen houses on shelves up to the roof and the bakery from Low Tilly. Stowe comes himself, wants his bomb back, and locks them in together. Dennis makes a light. Mrs Ambrose is not in it. Mrs Oakley's house is not there: it came free at the lighthouse. Never say what Stowe is looking for.
- Tests: `dev/walk-wood.mjs [part]`, `dev/esc-wood.mjs`, `dev/travel.mjs "" a|b`. Bake about 10 to 30 minutes, `quick` for tests.

## Wrench bolts (the user, 2026-12-25: "wrench bolts should be throughout periodically")
Part of the game in every place, about three to a place, well apart. A bolt on a round pad that only Hob's wrench fits: he locks on, runs round it, and something big moves with him.
- Each one moves something else, and he sees it move while he turns. Not only gates. So far, place 1: the market gate goes up, the ring of the crane comes up out of the water, the harbour barrier goes down. Place 2: a lift he stands on and winds up himself, the post line gate, the last long lift.
- In the open, on the way he goes anyway, in front of what it moves. A line of light leads there.
- Flush while there is a fight, up when it is won (`after`, or on a lift when nobody is left round it). Never while somebody shoots at him: he can't fight back.
- Two turns, about 4 s. Lifts three or four. Letting go stops it and loses nothing. No text beyond "Turn" and "Push".
- The wrench button is held, never tapped (the user, 2026-12-26). On a bolt he stays for as long as it is held, also when it is done; a swing point takes him only from the air with one press, and the next press or a jump lets him go (the user, 2026-12-29); the line has no slack. On the ground, away from bolts, the button is always a blow.
- He takes a bolt with the beam (the user, 2026-12-27: "he should casually whip his plasma whip to wrap around the bolt"): from where he stands, an easy flick, twice round the bolt, tight, and it brings him along. Pose, line and times in `src/gfx/latch.js`; `BOLT.at` and `BOLT.lock` in hero.js go with them (.82 s in all). Film: `dev/film/bolt.js` with `dev/moves.mjs`.
- To add one, in `more` of the place, no bake: `{ k: 'valve', id, p, a, turns }` and one of `opens: <door>`, `hook: <hook>`, `lift: <lift>`; `a` is the way the camera looks, `to` where the line of light ends. Needs 3 m of flat floor. Rules `bolt`, `boltStep`, `wind` in `src/sim/game.js`, drawing `src/gfx/bolt.js`, test `dev/bolt.mjs`. Add it to the place's walk test with `screw(id)`. On a lift it need not stand in the middle: it keeps its place `p` and only goes up and down with it. All bolts of a place in pictures: `P=hall node dev/moves.mjs out.jpg 480x320 dev/film/bolts.js 1 6`.

## Grapple points

Magenta, a diamond (the swing ring is blue and round, magnet steel is blue with arrows: never mix them). Same button as swinging. It reels him straight in and he flies on past it, up and forward, with his double jump and glide still to come.
- One press is enough, also from the ground when the point hangs 2.4 m or more above him. Jump lets go early.
- It is offered only with a free line for his chest and feet, and only from the side it is meant for (`way`). The camera steps back and looks up at it.
- One point, one meaning: up, over a gap, or on to the next point. A miss lands him where he stood or at the last check, never in a place without a way out. No gate may be skipped with it.
- All points are in `src/places/reels.js`, no bake. A lift it stands in for stays as a still floor. Rules `REEL`, `onReel`, `fling` in `src/sim/hero.js`, `reels` in `src/sim/game.js`; model `bake/reel.py`. Test `dev/reel.mjs [places]`, film `dev/film/reel.js`. Put `reel(id, P)` into the walk test of the place.

## Round buttons (the user, 2026-12-28: "there's never a part where we teach the player how to throw the wrench ... that could also be a recurring puzzle")

- One look in every place: yellow and black rim, a ring of blue light, a pale cap with a wrench on it. Dark once it is done. Only a thrown wrench presses it.
- It always does something he sees happen from where he stands.
- The first one is in Hob's yard, on the hoist that holds his tacker. Nothing is shut there: whoever runs past goes on without a gun and finds the marker on it. Later: 2 it moves, 3 two at once, 5 across a gap.
- When it is lit, the throw goes to it. The words come only while he sees it, and never again after three.
- How to add one: the head of `src/sim/knock.js`. Tests: `dev/knock.mjs`, `dev/knock-page.mjs`.

## Dialogue rules
The user, 2026-12-26: "trying to be too clever and jam too many jokes at once ... if kids play this they'll be confused". A child of eight has to follow every line on the first hearing.
Do:
- One line says one thing. First what is happening or what to do, then at most one joke, and only if there is room.
- Say the plot outright: who took what, where it is, what we do next. Who somebody is, the first time they speak.
- Jokes come from what is on the screen or from who they are (Dennis is a bomb, Mrs Ambrose is a snail). An answer answers the question.
- Sentences flow. Join two stubby ones into one natural sentence, no chains of three-word sentences (the user, 2026-12-26: "this short stubby sentence thing is also a bit annoying"; "Let's swing from that ring on the crane."). A full stop before a punch line is fine.
- Short, common words. Use the same word every time: wrench, robots, the Foreman, the big tree.
- Hob: short and dry. Dennis: eager, polite, apologises. Nan: warm, "love". Mrs Ambrose: slow, "dears". Stowe: grand, orders Derek about. Foremen: big, sulky.
- At most six lines in a row while you stand still; most talk happens while you run.
Never:
- two jokes in one line, or a joke that needs an earlier remark, British office life, forms, wages or trade words to work ("Nobody tells nights anything").
- lines where people mishear or talk past each other. Half sentences that leave the point out ("It'll hold.").
- "not X, but Y". Quips after danger ("Well, that happened"). "Here's the thing", "trust me", "we've got company". Dashes.
- whisper, hum, shimmer, tapestry, testament, ghost of a smile.
Every changed line has to be recorded again, so agree on the words first.

How talk plays (2026-12-27, "still a bit confusing and janky"; `dev/talk.mjs` tests it):
- Nobody is cut off. A talk that comes while another plays waits its turn, and is dropped after 9 seconds, because its moment is over. Only a scene or a boss interrupts.
- A line comes only at its moment: what it is about is close, where he is looking, alive and still ahead of him, and nothing more urgent goes on (the user, 2026-12-27: "delivered at weird irrelevant time"). Every line of play has its entry in `src/places/when.js`, also `{}` for one whose caller has looked himself; `node dev/moments.mjs` fails without it. A line that does not fit yet waits at its spot, one whose thing is done is never said, and when a fight begins the speaker ends the sentence and drops the rest.
- What somebody calls out in the street goes into `CALLS` in the same file if it can go out of date.
- So a talk must fit the way to the next one: about 6 metres of running for each second of speech. Two talks close together: join them, drop one, or move one with `sayAt` in the place's file.
- A line names what the player sees when it starts ("that ring on the crane"), so look at a picture taken at its trigger, and read it straight after the line before it. "That" and "it" need something on the screen or in the last line.
- What a player finds out alone is not said (the user, 2026-12-27: "over-explained ... the player will figure that out"). Such a line goes into `HELP` in `src/story.js`: Dennis says it only to somebody who has stayed near the spot for 20 seconds. A line that only names what everybody sees is left out. Between two talks there is play.
- A villain does not announce what he does ("I'm stealing this tree!"), he has a reason that has to do with Hob (his little brother was beaten).
- What a boss shouts in a fight is a short threat at Hob in his own voice: no whining, no complaints, no apologies, nobody wants to be anybody's favourite (the user, 2026-12-28). A joke is fine if he still sounds like a boss. The two foremen speak low: a direction with "booming" or "shouting" makes them high and thin, write "deep, gravelly, low".
- A hint comes before the place where it is needed, a remark about a thing after the thing has been seen.

## Room for ten places
Every player loads what is shared (about 32 MB packed) and the first place at the start. Any other place is its own packets, fetched when he goes there (the next one a minute after he starts, in the background) and kept from then on for playing without a network. So the whole build may grow; what counts is the start and each place.
- A place at most 16 MB packed: world 10 (about 50 MB unpacked), own models and sea picture 1.5, music 3, voices 1.5. Shared files grow only for what several places use.
- `build.mjs` finds the packets of a place by its id: `<id>.bin`, `<id>_models.bin`, `<id>_sea.png`, `<id>_face.webp`, `snd/<id>_calm.mp3`, `_fight`, `_boss`, `_boss2`; voices by `place` on a group in `dev/voices/lines.json`.
- Test: `dev/offline.mjs`.

## Scenes: what made them look janky, and what to do instead
Found when the user asked for scenes "like actual movie scenes" (2026-12-26).
- Something happens in every shot. Two people standing and talking is not a scene: he thumps the van, it coughs, a part falls off.
- Cause and effect are both on the screen. Dennis became the motor between two shots, and nobody understood it. The strapping on is the scene.
- A thing the hero gets, he gets in a picture: where it comes from, the catch, a pose, its name. Then the fight.
- Nobody arrives between two shots. Large ones come from somewhere, with a sound first.
- Fast things come towards the camera and past it, and the next shot picks them up. Never through something else on their way.
- The face of whoever speaks is in the picture (Dennis's is his clock).
- A place on something that moves is a function, read in every picture.
