// Everything anybody says in Tall Acre. The rules for the lines are in DESIGN.md
export const WHO = { ambrose: ['Mrs Ambrose', 5, 470, 'wood_face.webp'], night: ['The Night Foreman', 4, 96] };
export const NAMES = { boot: 'One boot, full of water', umbrella: 'Umbrella, used as a bucket', wig: 'Wig, wind-blown', antler: 'One antler', kettle: 'Kettle, still warm', plate: 'Fancy plate, never used', spoon: 'Wooden spoon, chewed', ladder: 'Ladder, one rung', teeth: 'Somebody\'s teeth', pillow: 'Pillow, damp', oar: 'Oar, no boat', cake: 'Cake. Still good?' };
export const TALK = {
  w_walk: [['dennis', 'Sorry about the bridge, that was us.'], ['hob', 'We\'ll jump across the stumps.']],
  w_isle: [['hob', 'They\'ve wrapped up a whole tree.'], ['dennis', 'I can hear birds still inside it!']],
  w_post: [['ambrose', 'There you are, dears. What kept you?'], ['dennis', 'We ran all the way, so how did you get here first?'], ['ambrose', 'Slow and steady, dear.']],
  w_bridge: [['dennis', 'Is the bridge meant to wobble like this?'], ['hob', 'Stop wriggling, then.']],
  w_deck: [['nan', 'Hello, love, it\'s Nan again! Get ready, there\'s a whole crowd of robots coming up the back stairs.']],
  w_gate: [['nan', 'The gate\'s open, so you can slide down the parcel line. Keep your elbows in!']],
  w_line: [['hob', 'This rope will hold us.'], ['dennis', 'Are you sure?'], ['hob', 'Not really, but here we go.']],
  w_camp: [['tannoy', 'Attention, robots! Nobody unwraps the big tree until I\'ve looked inside it. That means you too, Derek.']],
  a2: [['ambrose', 'Mr Stowe wasn\'t in, so I ate his sandwich.'], ['hob', 'Is he really taking the big tree?'], ['ambrose', 'Not if you hurry, dear.']],
  w_hook: [['hob', 'The bridge is gone, so we\'ll have to swing.'], ['dennis', 'Oh no, not the swinging.']],
  w_base: [['ambrose', 'This is the big tree, dears, and lots of people live in it.'], ['dennis', 'How is she ahead of us again?'], ['hob', 'Don\'t ask.'], ['ambrose', 'I can hear you, dear.']],
  w_up: [['tannoy', 'Night team! Tie that tree down tight, we\'re lifting it any minute. And has anybody seen Derek?']],
  w_top: [['hob', 'They\'ve sawn the top off.'], ['dennis', 'Somebody lived up here, and they left a sock behind.']],
  phase1: [['night', 'Hold on tight! The whole tree\'s going up!']],
  phase2: [['night', 'I hate heights! Why did I take this job?']],
  idle: [['hob', 'Something\'s burning.'], ['dennis', 'Sorry, that\'s your collar.']], idle2: [['dennis', 'There\'s a beetle on me, and I think it\'s reading my label.'], ['hob', 'Leave it alone.']], idle3: [['hob', 'Did you bring the map?'], ['dennis', 'I thought you had the map.']],
};
// where the talk needs a neighbour: [who stands there, how near]
export const NEAR = { a2: 5.5 };
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  arrive: [['dennis', 'Sorry! I said left, but I meant the other left.'], ['hob', 'The van\'s broken again.'], ['ambrose', 'Hello, dears! That was a loud landing.'], ['hob', 'We\'re after a big blue ship that stole our lighthouse.'], ['ambrose', 'Oh, them. They\'re stealing our trees now.'], ['ambrose', 'They\'re up at the big old tree with a saw. I\'m going there myself, dear, so try to keep up.']],
  boss: [['night', 'You can\'t be up here! I\'m stealing this tree!'], ['hob', 'People live in this tree.'], ['night', 'I knocked.'], ['dennis', 'Good evening. I\'m a bomb.'], ['night', 'A bomb? Nobody told me about a bomb!']],
  ending: [['night', 'Tree\'s loaded! Take her up!'], ['dennis', 'Hob, we\'re still on the tree.'], ['hob', 'That\'s the bakery.'], ['stowe', 'There\'s my bomb! We looked everywhere.'], ['hob', 'He\'s with me.'], ['stowe', 'Then I\'ll store you together. Derek, the door.'], ['dennis', 'I can make a light. It\'s only a small one.']],
};
