// Everything anybody says in the storage hall. The rules for the lines are in DESIGN.md
export const WHO = { baker: ['The Baker', 0, 330, 'hall_face.webp', 2], stacker: ['The Stacker', 1, 150, 'hall_face.webp', 2] };
export const NAMES = { h_bag: 'School bag, homework inside', h_skate: 'One roller skate', h_cake: 'Birthday cake with one candle', h_bowl: 'Goldfish bowl, fish included', h_cup: 'Cup for second place', h_socks: 'Box of odd socks', h_alarm: 'Alarm clock, still ringing', h_cat: 'Photo of somebody\'s cat', h_boat: 'Toy boat', h_key: 'Front door key', h_glove: 'One red glove', h_globe: 'Globe with a dent in it' };
export const TALK = {
  h_dark: [['dennis', 'Let\'s climb up on those boxes, Hob. Your wrench will light the way.']],
  h_road: [['dennis', 'Look at all those houses! Stowe has put every one of them on a shelf.']],
  bell: [['dennis', 'Nobody is coming to the door. Maybe they think we work for Stowe.']],
  h_bake: [['baker', 'Hob! Stowe is putting our whole street on a train, and my bakery is next!'], ['hob', 'Then we\'ll stop that train.']],
  h_two: [['dennis', 'One bolt is open! Two more to go.']],
  h_one: [['dennis', 'That\'s the second one! Now there\'s only one left.']],
  h_all: [['dennis', 'That was the last one! Let\'s catch that train!']],
  h_legs: [['dennis', 'That box has legs!']],
  h_nan: [['nan', 'There you are, love! They\'ve put my machine in here as well, but I\'m still open.']],
  h_lamps: [['dennis', 'That\'s the lighthouse from your town, and its light is still on!']],
  h_van: [['dennis', 'There\'s our van!']],
  h_hot: [['dennis', 'His box is stuck! Hit him while he\'s bending down!']],
  phase1: [['stacker', 'Stand still, so I can put you away!']],
  phase2: [['stacker', 'Why won\'t you two stay in the box?']],
  idle: [['dennis', 'I tried to count the houses, but I lost my place after two hundred.'], ['hob', 'We only have to find the ones from our street.']],
  idle2: [['dennis', 'Somebody up there is cooking onions.'], ['hob', 'I hope they save us some.']],
};
export const NEAR = {};
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  arrive: [['dennis', 'There, now we can see a little. Stowe has locked the door, so we need to find another way out.'], ['hob', 'I saw our bakery on a shelf out there, so the rest of our street must be here too.'], ['dennis', 'Then let\'s get out of this room and find it!'], ['dennis', 'I can feel fresh air coming from that hatch up there.']],
  locks: [['dennis', 'There\'s the train, Hob! And the door is wide open!'], ['stowe', 'Oh no, you don\'t! Derek, shut the door and lock it!'], ['hob', 'He\'s locked it with three big bolts, and they\'re all on our side.'], ['dennis', 'Then we\'ll find all three of them and turn them back!']],
  boss: [['stacker', 'You two have climbed all over my shelves! I\'d only just tidied them!'], ['hob', 'Sorry. We only want to go through that door behind you.'], ['stacker', 'Not until everything is back in its box. And that means you two as well!'], ['dennis', 'Can we at least have a box with a window?']],
  ending: [['dennis', 'You\'ve opened the door! Now everybody in this hall can get out.'], ['hob', 'There goes the train, and our whole street is on it.'], ['baker', 'Hob! We\'re over here! Please hurry!'], ['hob', 'Get in the van, Dennis. We\'re going to catch that train.'], ['dennis', 'I\'ve never been in the snow before!']],
};
