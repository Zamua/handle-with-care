# HOB & DENNIS: HANDLE WITH CARE (contains every spoiler)

Third-person shooter / platformer / light RPG in the browser, modelled on how Ratchet & Clank plays. Own world, people, names, art, music.

## What we take from the real games (feel, not content)
- You are never still: fire while running, jumping, gliding. Aim is generous (soft lock on what is near the middle of the screen), so the skill is which weapon, and where you stand.
- Hold aim: camera locks, you strafe, jump becomes a side flip.
- Double jump, held jump glides, crouch + jump is a high jump, running crouch + jump is a long jump. Melee: three-hit combo, jump slam, throw that comes back.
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
- **Nan**: runs Nan's, the shop in a vending machine, on a screen. Everybody's gran. Sells weapons. Checks whether you have eaten. Health is soup.
- **Gordon Stowe**: a hermit crab in a very good suit. Stowe Self Storage. Sends worlds into storage for unpaid fees nobody has heard of.
- **The Movers**: robots in blue overalls. Not evil. On the clock.
- **Twist (never tell):** Stowe has outgrown every shell he ever had and none of them felt right. He is not after fees, land or a new world. He is looking for his first one: a small teapot he lost when he was little. He can't remember where, so he takes everywhere he has ever been and means to go through it later. The teapot without a lid that Hob finds on his own roof in the first five minutes is it. (Changed after the review: nobody may take planets because he needs a new home, that is another game's villain.)

## Money and things
Washers (currency), solder (weapon upgrades), soup (health), Lost Property (12 per place: something somebody misses).

## Arsenal
| | V1 | V5 | does |
|-|-|-|-|
|1|Tacker|Brass Section|fast tacks; V5 three at a time, bounce once|
|2|Emulsion|Full Redecoration|thrown paint tin, bursts, paints everything; V5 the lid throws four small tins|
|3|Good Morning|Very Good Morning|air horn, close cone, throws them off their feet; V5 a second blast|
|4|Toast Rack|Full Breakfast|toaster on legs that shoots toast; V5 also throws frying eggs that burn|
|5|Please Hold|Please Hold Forever|a phone that plays hold music. They wait. Double damage while waiting; V5 the line goes dead, with a bang|
|6|Jumper Cables|The Mains|lightning that jumps on; V5 more jumps, stuns|
|7|Flatpacker|Some Assembly|folds an enemy into a small box; smash it for double washers; V5 the box fights for you|
|8|The Upright|Concert Grand|drops a piano. V5 a grand|

## Place 1: Pell Quay, on Low Tilly (late morning, sea, ringed planet, Stowe's ship over everything)
Storyboard:
1. The opening, about 95 seconds. Stowe's ship slides in at dusk; on its deck Dennis, a bomb, stands too near the edge and is knocked off. At Hob's counter Mrs Oakley waves her storage bill, cut off by a whistle. He comes through the roof into Hob's living room (behind the shop, `home()` in `bake/harbor.py`, only seen in scenes), sticks at seven, sees that somebody lives here, and would rather not. "Well, have a seat."
2. Morning. The beam takes Mrs Oakley's house while she holds her hoover. Hob says he'll get it back; Dennis knows the Foreman works the beam, at the lighthouse. Nobody has missed Dennis. Hob picks up the wrench.
3. Repair yard: crates, jumping, the crank, first Packers.
4. The lane: up over the roofs; first Movers; the Tacker.
5. Market square: fight. Nan's machine. Emulsion for sale.
6. Tram cable: a rail over the bay, dodging parcels.
7. Harbour: containers on cranes, swinging on the hook, Lifters, Tape Drones.
8. The lighthouse: arena, then the Foreman: a huge crane that walks on its fists like a gorilla, stolen houses chained to its back, Mrs Oakley's on top with the lights on. The fight knocks them loose, hers at the very end, so Hob keeps his word. Model `bake/thief.py`, then `bake/swap.py`; how he moves: `src/gfx/foreman.js`; rules: `src/sim/foes.js`. The design and the motion have the user's yes (2026-12-26).
9. The van flies. The lighthouse goes up after all. They follow it.

## Place 2: Tall Acre, on Muchelm (evening, very big trees, mist over dark water)
Files: `bake/wood.py`, `bake/wood_tex.py`, `bake/acre.py`, `src/places/wood.js` (light, crates, containers, what happens in scenes), `src/places/wood_story.js` (every line). Jump straight there: `?place=wood`, or `?place=wood&at=<check>` (land, ring, deck, post, camp, hooks, base, up, top); a visitor's game keeps nothing.
- Way: landing, stump jumps, the isle, fungus steps up the first tree, lift, bridges, fight on the market deck (a container full of men comes down), the post line (rail through the trees), fight in the felling camp (men on the stacks all round), two hook swings where the bridge was, up round the great tree by caps and lifts, the top. 12 lost things.
- Mrs Ambrose, a snail, delivers the post. She is slow, never in a hurry, and always already there.
- The Night Foreman has the late shift. Half way through the fight the whole tree is lifted into the sky and the fight goes on up there.
- End: the tree lands in the storage hall next to the lighthouse. Mrs Oakley's house is not there: it came free at the lighthouse. The letters are Stowe's own unpaid reminders. Stowe comes in person, small, on a wheeled chair, admires Mrs Ambrose's shell, tries nothing on, and shuts the door. Dennis makes a light. Never say what Stowe is looking for.
- Tests: `dev/walk-wood.mjs [part]`, `dev/esc-wood.mjs`, `dev/travel.mjs "" a|b`. Bake about 10 to 30 minutes, `quick` for tests.

## Wrench bolts (the user, 2026-12-25: "wrench bolts should be throughout periodically")
Part of the game in every place, about three to a place, well apart. A bolt on a round pad that only Hob's wrench fits: he locks on, runs round it, and something big moves with him.
- Each one moves something else, and he sees it move while he turns. Not only gates. So far, place 1: the market gate goes up, the ring of the crane comes up out of the water, the harbour barrier goes down. Place 2: a lift he stands on and winds up himself, the post line gate, the last long lift.
- In the open, on the way he goes anyway, in front of what it moves. A line of light leads there.
- Flush while there is a fight, up when it is won (`after`, or on a lift when nobody is left round it). Never while somebody shoots at him: he can't fight back.
- Two turns, about 4 s. Lifts three or four. Letting go stops it and loses nothing. No text beyond "Turn" and "Push".
- The wrench button is held, never tapped (the user, 2026-12-26). On a bolt he stays for as long as it is held, also when it is done; a swing point takes him only from the air and lets him go with the button. On the ground, away from bolts, the button is always a blow.
- To add one, in `more` of the place, no bake: `{ k: 'valve', id, p, a, turns }` and one of `opens: <door>`, `hook: <hook>`, `lift: <lift>`; `a` is the way the camera looks, `to` where the line of light ends. Needs 3 m of flat floor. Rules `bolt`, `boltStep`, `wind` in `src/sim/game.js`, drawing `src/gfx/bolt.js`, test `dev/bolt.mjs`. Add it to the place's walk test with `screw(id)`.

## Dialogue rules
Read each line aloud. If nobody at a counter would say it, it goes.
Never:
- "not X, but Y" / "it's not just X, it's Y" in any form, including split over two lines.
- three things in a row for rhythm. A closing line that sums up the scene. A saying nobody has ever said.
- a line that names the feeling ("I'm scared", "that means a lot"). Say something about the kettle.
- quips after danger: "Well, that happened", "So... that's a thing", "Did you just", "I hate it here", "Noted.", "Fair enough." as a punchline, "Right. Right."
- "Look,", "Listen,", "Here's the thing", "Honestly?", "You know what?", "Let's do this", "we've got company", "on it", "trust me".
- one-word echo jokes ("A bomb." "A bomb." "...A bomb.").
- questions answered by the next line that fits it perfectly. People mishear, answer something else, go on with what they were doing.
- the dry, exact, literal little answer that closes an exchange (one per place at most), and exact numbers, days and paperwork as the joke. End on somebody doing something.
- hedged villains explaining the plan. Dashes. Ellipses more than once per scene. Exclamation marks from Hob.
- whisper, hum, shimmer, echo, dance, tapestry, testament, ghost of a smile.
Do:
- everybody wants something small and concrete right now (a signature, a biscuit, the van to start).
- Hob: short, leaves off the start of sentences. Dennis: whole sentences, too much information, apologises. Nan: runs three subjects together. Stowe: talks to staff while talking to you.
- cut the first and the last line of every scene, then see whether anyone misses them.
- at most six lines in a row while you stand still; most talk happens while you run.
