// Everything anybody says in the storage hall. The rules for the lines are in DESIGN.md
export const WHO = { baker: ['The Baker', 0, 330, 'hall_face.webp', 2], stacker: ['The Stacker', 1, 150, 'hall_face.webp', 2] };
export const NAMES = { h_bag: 'School bag, homework inside', h_skate: 'One roller skate', h_cake: 'Birthday cake with one candle', h_bowl: 'Goldfish bowl, fish included', h_cup: 'Cup for second place', h_socks: 'Box of odd socks', h_alarm: 'Alarm clock, still ringing', h_cat: 'Photo of somebody\'s cat', h_boat: 'Toy boat', h_key: 'Front door key', h_glove: 'One red glove', h_globe: 'Globe with a dent in it' };
export const TALK = {
  h_dark: [['dennis', 'You can climb up on those boxes, and I\'ll keep the light on for you.']],
  h_bolt: [['dennis', 'There\'s a big bolt next to the hatch. If you turn it with your wrench, the hatch should open.']],
  h_road: [['dennis', 'Look at all those houses! Stowe has put every one of them on a shelf.'], ['hob', 'And there\'s a big round door at the far end, so that must be the way out.']],
  bell: [['dennis', 'Nobody is coming to the door. Maybe they think we work for Stowe.']],
  h_belt: [['dennis', 'This belt moves by itself! If we run along with it, we\'ll be really fast.']],
  h_jump: [['hob', 'That gap is too wide for a normal jump, so we\'ll run along the belt and jump off the end.']],
  h_bake: [['baker', 'Hob, thank goodness you\'re here! Stowe is putting our whole street on a train!'], ['hob', 'Do you know where the train is going?'], ['baker', 'Nobody will tell us, but it leaves through the big round door very soon.'], ['dennis', 'Then we have to reach that door before the train leaves.']],
  h_glass: [['stowe', 'Do you mind? I\'m trying on a lampshade, and I would like some privacy.'], ['hob', 'You\'ve stolen our whole street, Stowe.'], ['stowe', 'I\'m only looking after it. Derek, please have these two locked up again.']],
  h_label: [['dennis', 'That box has legs, and it has put a sticky label on you! Jump up and down to shake it off.']],
  h_against: [['dennis', 'This belt is going the wrong way, and there are parcels coming towards us!'], ['hob', 'We\'ll have to keep running and jump over them.']],
  h_squeeze: [['dennis', 'The shelves are rolling together! Stay in the middle!']],
  h_nan: [['nan', 'There you are, love! They\'ve put my machine on a shelf, but I\'m still open.']],
  h_rail: [['nan', 'You can slide down that rail to the sorting floor, and the big door is on the other side of it.']],
  h_sort: [['tannoy', 'Attention, please. Two visitors are walking around without a label. Would somebody kindly put one on them?']],
  h_sorted: [['hob', 'I\'ll turn that bolt and see what it does to the belts.']],
  h_turn: [['dennis', 'This belt is much too fast for us to run against.'], ['hob', 'Then we\'ll turn that big bolt and make it run the other way.']],
  h_flip: [['dennis', 'All the belts have turned round! Now they\'ll carry us towards the door.']],
  h_lamps: [['dennis', 'That\'s the lighthouse from your town, and its light is still on!'], ['hob', 'We can swing past it on those lamps.']],
  h_up: [['dennis', 'I can see our van up there! They\'ve put a label on it.'], ['hob', 'Good, because we\'ll need the van to catch a train.']],
  h_van: [['dennis', 'If you turn that bolt, the whole shelf will take us down to the ground, and the van too.']],
  h_hot: [['dennis', 'He can\'t stand a crooked box! Hit his head while he\'s bending down!']],
  phase1: [['stacker', 'You\'re making a mess of my nice clean floor!']],
  phase2: [['stacker', 'Please stop it! I can\'t tidy up this fast!']],
  idle: [['dennis', 'I tried to count the houses, but I lost my place after two hundred.'], ['hob', 'We only have to find the ones from our street.']],
  idle2: [['dennis', 'Somebody up there is cooking onions.'], ['hob', 'I hope they save us some.']],
  idle3: [['dennis', 'Do you think the people in the houses are scared?'], ['hob', 'A little, but they\'ll be home soon.']],
};
export const NEAR = {};
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  arrive: [['dennis', 'There, now we can see a little. Stowe has locked the door, so we need to find another way out.'], ['hob', 'I saw our bakery on a shelf out there, so the rest of our street must be here too.'], ['dennis', 'Then let\'s get out of this room and find it!'], ['dennis', 'I can feel fresh air coming from that hatch up there.']],
  boss: [['stacker', 'Stop right there! You two are not on my list.'], ['hob', 'We only want to go through that door behind you.'], ['stacker', 'Nobody uses my door until everything in this hall is in its place.'], ['dennis', 'Excuse me, but where is our place?'], ['stacker', 'In a box, on the very top shelf!']],
  ending: [['dennis', 'You\'ve opened the door! Now everybody in this hall can get out.'], ['hob', 'There goes the train, and our whole street is on it.'], ['baker', 'Hob! We\'re over here! Please hurry!'], ['hob', 'Get in the van, Dennis. We\'re going to catch that train.'], ['dennis', 'I\'ve never been in the snow before!']],
};
