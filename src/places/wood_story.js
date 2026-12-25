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
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  arrive: [['dennis', 'I\'m so sorry. I said left and I meant the other one.'], ['hob', 'Exhaust\'s come off.'], ['ambrose', 'Are you the van? I\'ve a card here for a van.'], ['hob', 'We\'re after a ship. Big blue thing. It\'s got a lighthouse in it.'], ['ambrose', 'It says nobody was in.'], ['ambrose', 'They\'re up at the old tree, dear, with a saw. I\'m going that way myself.']],
  boss: [['night', 'You can\'t be up here, I\'m lifting.'], ['hob', 'There\'s people live in this tree.'], ['night', 'I knocked.'], ['dennis', 'Good evening. I\'m a bomb.'], ['night', 'Nobody tells nights anything.']],
  ending: [['night', 'Tell them I clocked out.'], ['dennis', 'That\'s Mrs Oakley\'s house up there. I can see into the kitchen.'], ['hob', 'That\'s my ladder.'], ['ambrose', 'Low Tilly, wasn\'t it? I\'ve some post for Low Tilly.'], ['hob', 'Stowe Self Storage. Final reminder.'], ['ambrose', 'It\'s a long way, dear. I stopped for the winter.'], ['stowe', 'Oh, that\'s nice. The round one. Is it warm?'], ['ambrose', 'It\'s taken.'], ['stowe', 'They always are. Derek, get the door.'], ['dennis', 'I can make a light. It\'s only a small one.']],
};
