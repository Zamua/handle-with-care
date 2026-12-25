// Everything anybody says in Tall Acre. The rules for the lines are in DESIGN.md
export const WHO = { ambrose: ['Mrs Ambrose', 5, 470, 'wood_face.webp'], night: ['The Night Foreman', 4, 96] };
export const NAMES = { boot: 'One boot, full of water', umbrella: 'Umbrella, used as a bucket', wig: 'Wig, wind-blown', antler: 'Antler, left', kettle: 'Kettle, still warm', plate: 'Commemorative plate', spoon: 'Wooden spoon, chewed', ladder: 'Ladder, one rung', teeth: 'Somebody\'s teeth', pillow: 'Pillow, damp', oar: 'Oar, no boat', cake: 'Cake. Still good?' };
export const TALK = {
  w_walk: [['dennis', 'Sorry about the bridge. That was us.'], ['hob', 'We\'ll use the stumps.']],
  w_isle: [['hob', 'They\'ve wrapped that one up already.'], ['dennis', 'There are birds in it. I can hear them.']],
  w_post: [['ambrose', 'There you are. I\'ve done the whole of the second class waiting for you.'], ['dennis', 'We ran all the way. How did you get up here?'], ['ambrose', 'Mind my letters, dear.']],
  w_bridge: [['dennis', 'Is it meant to do that?'], ['hob', 'Keep still, then.']],
  w_deck: [['nan', 'They\'ve plugged me in next to the hat man, he doesn\'t say much, and you\'ve got sawdust all down you. Oh, there\'s a whole crowd of them on the back stairs.']],
  w_gate: [['nan', 'That\'s the gate up. It\'s only for parcels, that line, so tuck your elbows in.']],
  w_line: [['hob', 'It\'ll hold.'], ['dennis', 'What makes you say that?'], ['hob', 'Ready?']],
  w_camp: [['tannoy', 'Whoever signed for the big tree, I can\'t read your writing. And nobody unwraps anything till I\'ve been through it. Derek, that\'s you as well.']],
  a2: [['ambrose', 'I had a parcel for a Mr Stowe. He wasn\'t in, so I\'ve had his sandwich.'], ['hob', 'Did you sign for that tree?'], ['ambrose', 'I sign for everything, dear, it\'s quicker.']],
  w_hook: [['hob', 'They\'ve had the bridge.'], ['dennis', 'I don\'t enjoy the swinging. I know you do.']],
  w_base: [['ambrose', 'Lovely old thing. I did her post when she was this high.'], ['dennis', 'She\'s in front of us again.'], ['hob', 'Don\'t ask.'], ['ambrose', 'I can hear you, dear.']],
  w_up: [['tannoy', 'Night team, do the straps up before you turn the lights off. We\'re still looking for Kevin.']],
  w_top: [['hob', 'They\'ve had the top off.'], ['dennis', 'Somebody lived in that bit. There\'s a sock.']],
  phase1: [['night', 'Hold on to something. That\'s the lift.']],
  phase2: [['night', 'I don\'t like heights. I did say, when I started.']],
  idle: [['hob', 'Something\'s burning.'], ['dennis', 'That\'s your collar. Sorry.']], idle2: [['dennis', 'There\'s a beetle on my label. I think it\'s reading.'], ['hob', 'Leave it alone.']], idle3: [['hob', 'Did you bring the spanner?'], ['dennis', 'I thought the spanner was yours.']],
};
// where the talk needs a neighbour: [who stands there, how near]
export const NEAR = { a2: 5.5 };
const van = [[-3.4, 4.6, 65.2], [6.2, 4.4, 76.4], 54, [-3.0, 4.3, 65.8], [6.2, 3.6, 75.6]], two = [[.4, 3.75, 67.9], [2.4, 3.45, 71.4], 40, [.7, 3.7, 68.2], [2.4, 3.45, 71.4]], hob = [[1.2, 3.75, 69.4], [2.5, 3.6, 71.5], 36], her = [[.6, 3.75, 64.8], [-.6, 3.55, 67.2], 40, [.8, 3.75, 65.2], [-.6, 3.55, 67.2]], both = [[-2.6, 4.4, 73.4], [1.6, 3.4, 68.4], 48];
export const SCENES = {
  arrive: [
    { go: 'sky', cam: [[17, 13, 63], [8, 13, 0], 60, [15, 15, 60], [10, 14, 0]], card: ['Tall Acre', 'Muchelm'], t: 3.6 }, { go: 'crash', cam: van, t: 3.1 },
    { go: 'out', cam: two, say: ['dennis', 'I\'m so sorry. I said left and I meant the other one.'] }, { cam: hob, face: 'angry', say: ['hob', 'Exhaust\'s come off.'] },
    { go: 'post', cam: her, say: ['ambrose', 'Are you the van? I\'ve a card here for a van.'] }, { cam: hob, say: ['hob', 'We\'re after a ship. Big blue thing. It\'s got a lighthouse in it.'] }, { cam: her, say: ['ambrose', 'It says nobody was in.'] }, { cam: both, act: ['give', 1.4], say: ['ambrose', 'They\'re up at the old tree, dear, with a saw. I\'m going that way myself.'] } ],
  boss: [
    { go: 'boss', cam: [[150.4, 40.4, -89], [154, 43.6, -100], 58, [150.8, 40.2, -89.6], [154, 42.6, -100]], t: 2.4 }, { cam: [[149.4, 41.4, -91.6], [153.6, 43.8, -100], 48], say: ['night', 'You can\'t be up here, I\'m lifting.'] }, { cam: [[152.4, 39.7, -92.4], [150.8, 39.1, -88.4], 42], say: ['hob', 'There\'s people live in this tree.'] }, { cam: [[149.6, 41.2, -92], [153.8, 44, -100], 42], say: ['night', 'I knocked.'] }, { go: 'turnback', cam: [[152.8, 39.5, -87.0], [151.2, 39.0, -88.8], 40], say: ['dennis', 'Good evening. I\'m a bomb.'] }, { cam: [[156.6, 43.2, -92.6], [154, 44.2, -100], 38], say: ['night', 'Nobody tells nights anything.'] }, { go: 'roar', cam: [[146, 39.8, -87], [154, 43, -100], 60, [145, 39.8, -86], [154, 43, -100]], card: ['The Night Foreman', 'Relief Cover'], t: 2.2 } ],
  ending: [
    { go: 'after', cam: [[149, 40.4, -89], [154, 39.6, -100], 52, [149.6, 40.2, -89.6], [154, 39.6, -100]], say: ['night', 'Tell them I clocked out.'] }, { cam: [[152.9, 39.7, -90.8], [151.4, 39.15, -88.2], 40], face: 'wide', say: ['dennis', 'That\'s Mrs Oakley\'s house up there. I can see into the kitchen.'] }, { go: 'hatch', cam: [[139, 40.4, -84], [154, 50, -100], 62, [138, 40.2, -82], [154, 62, -100]], t: 3.6 },
    { go: 'hall', cam: [[34, 148, 13], [54, 149, -26], 62, [38, 147, 11], [57, 148.4, -26]], t: 3.6 }, { go: 'ladder', cam: [[56.2, 144.0, -20.6], [66, 142.6, -20.4], 46], say: ['hob', 'That\'s my ladder.'] }, { go: 'her', cam: [[63.8, 143.9, -18.6], [60.8, 143.1, -23.4], 44], say: ['ambrose', 'Low Tilly, wasn\'t it? I\'ve some post for Low Tilly.'] }, { go: 'letters', cam: [[59.6, 143.7, -20.0], [61.6, 143.1, -23], 34], face: 'wide', say: ['hob', 'Stowe Self Storage. Final reminder.'] }, { cam: [[60.4, 143.7, -20.4], [62.4, 143.4, -23.2], 36], say: ['ambrose', 'It\'s a long way, dear. I stopped for the winter.'] },
    { go: 'stowe', cam: [[64.6, 144.0, -26.4], [61.6, 142.2, -16], 46, [64.2, 143.9, -26], [61.6, 142.2, -16]], say: ['stowe', 'Oh, that\'s nice. The round one. Is it warm?'] }, { cam: [[60.4, 143.7, -20.4], [62.4, 143.4, -23.2], 34], say: ['ambrose', 'It\'s taken.'] }, { cam: [[60.6, 142.5, -17.6], [61.8, 141.35, -14.4], 38], say: ['stowe', 'They always are. Derek, get the door.'] }, { go: 'door', cam: [[60, 144.6, -29.8], [60.6, 146, -10], 58, [60, 144.4, -29.2], [60.6, 143.6, -10]], t: 4.4 }, { go: 'dark', say: ['dennis', 'I can make a light. It\'s only a small one.'] } ],
};
