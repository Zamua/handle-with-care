// Everything anybody says in Tall Acre. The rules for the lines are in DESIGN.md
export const WHO = { ambrose: ['Mrs Ambrose', 5, 470, 'wood_face.webp'], night: ['The Night Foreman', 4, 96] };
export const NAMES = { boot: 'One boot, full of water', umbrella: 'Umbrella, used as a bucket', wig: 'Wig, wind-blown', antler: 'One antler', kettle: 'Kettle, still warm', plate: 'Fancy plate, never used', spoon: 'Wooden spoon, chewed', ladder: 'Ladder, one rung', teeth: 'Somebody\'s teeth', pillow: 'Pillow, damp', oar: 'Oar, no boat', cake: 'Cake. Still good?' };
export const TALK = {
  w_walk: [['dennis', 'I think we broke the bridge when we landed.'], ['hob', 'Then we\'ll jump across on the stumps.']],
  w_isle: [['hob', 'They\'ve wrapped up a whole tree.'], ['dennis', 'I can hear birds still inside it!']],
  w_post: [['dennis', 'We ran all the way, so how did you get here first?'], ['ambrose', 'Slow and steady, dear.']],
  w_bridge: [['dennis', 'Is the bridge meant to wobble like this?'], ['hob', 'Stop wriggling, then.']],
  w_deck: [['nan', 'Hello, love, it\'s Nan again! Come and see me when you\'ve dealt with those robots.']],
  w_gate: [['nan', 'The gate\'s open, so you can slide down the parcel line. Keep your elbows in!']],
  w_line: [['hob', 'This rope will hold us.'], ['dennis', 'Are you sure?'], ['hob', 'Not really, but here we go.']],
  w_camp: [['tannoy', 'Derek, nobody unwraps the big tree until I\'ve looked inside it!']],
  a2: [['ambrose', 'Hurry, dears! They\'re going to steal the big tree, and everybody who lives in it is still inside!'], ['hob', 'How do we get up there?'], ['ambrose', 'Swing across to it, and then climb all the way round.']],
  w_hook: [['hob', 'The bridge is gone, so we\'ll have to swing.'], ['dennis', 'Oh no, not the swinging.']],
  w_base: [['ambrose', 'Here it is, dears. Up you go, and mind the steps.'], ['dennis', 'How is she ahead of us again?'], ['hob', 'Don\'t ask.'], ['ambrose', 'I can hear you, dear.']],
  w_up: [['tannoy', 'Derek! Tie that tree down tight, we\'re lifting it any minute!']],
  w_top: [['dennis', 'We\'re nearly at the top, and I can hear somebody stamping about up there.'], ['hob', 'Then let\'s go and stop them.']],
  phase1: [['night', 'Hold on tight! The whole tree\'s going up!']],
  phase2: [['night', 'I hate heights! Why did I take this job?']],
  idle: [['hob', 'Something\'s burning.'], ['dennis', 'Sorry, that\'s your collar.']], idle2: [['dennis', 'There\'s a beetle on me, and I think it\'s reading my label.'], ['hob', 'Leave it alone.']], idle3: [['hob', 'Did you bring the map?'], ['dennis', 'I thought you had the map.']],
};
// where the talk needs a neighbour: [who stands there, how near]
export const NEAR = { a2: 5.5 };
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  arrive: [['dennis', 'Sorry! I said left, but I meant the other left.'], ['hob', 'The van\'s broken again.'], ['ambrose', 'Hello, dears! I\'m Mrs Ambrose, and I bring the post round here.'], ['hob', 'We\'re after a big blue ship that stole our lighthouse.'], ['ambrose', 'Oh, them. They\'re stealing our trees now.'], ['ambrose', 'They\'re up at the big old tree with a saw. I\'m going there myself, dear, so try to keep up.']],
  boss: [['night', 'You\'re the two who beat my little brother!'], ['dennis', 'The Foreman is your brother? You do look just like him.'], ['night', 'I\'m much bigger! And I\'m stealing this whole tree, so now I\'ll be Mr Stowe\'s favourite.'], ['hob', 'You can\'t steal it. People live in this tree.'], ['night', 'Then they can live in it somewhere else!'], ['dennis', 'Hob, I don\'t think he\'s going to put it down.'], ['hob', 'Then we\'ll have to make him.']],
  ending: [['night', 'Tree\'s loaded! Take her up!'], ['dennis', 'Hob, we\'re still on the tree.'], ['hob', 'That\'s the bakery.'], ['stowe', 'There\'s my bomb! We looked everywhere.'], ['hob', 'He\'s with me.'], ['stowe', 'Then I\'ll store you together. Derek, the door.'], ['dennis', 'It\'s very dark in here, Hob. Does your wrench light up?']],
};
