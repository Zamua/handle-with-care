// Everything anybody says in the town by night, but for the people in the streets (home_talk.js). The rules for the lines are in DESIGN.md
export const WHO = { night: ['The Night Foreman', 0, 96, 'home_face2.webp'], baker: ['The Baker', 1, 260, 'home_face.webp', 8], finch: ['Mr Finch', 2, 330, 'home_face.webp', 8], master: ['The station master', 3, 150, 'home_face.webp', 8], plough: ['The Big Plough', 4, 80, 'snow_face2.webp'], ambrose: ['Mrs Ambrose', 7, 470, 'home_face.webp', 8], pip: ['Small bomb', 1, 620] };
export const NAMES = { n_base1: 'Rubber duck, well shaken', n_base2: 'Alarm clock, fast asleep', n_base3: 'Left slipper', n_base4: 'Jigsaw, one piece missing', n_front1: 'One piece of a jigsaw', n_front2: 'Tin of odd buttons', n_front3: 'Right slipper', n_front4: 'Ship in a bottle', n_hill1: 'Birdcage, door open', n_hill2: 'Photo of somebody\'s cat', n_hill3: 'Trumpet full of socks', n_hill4: 'Night light, shaped like a moon' };
export const TALK = {
  // rock, harbour
  h_oakley: [['oakley', 'Hob, thank goodness! The robots have turned off every lamp in town, so that nobody can see what they\'re up to.'], ['oakley', 'I\'m not letting them shake my house again. Just bang on my lamp, and I\'ll switch on the hoover!']],
  h_harbour: [['dennis', 'The lamps are back on! Look, everybody\'s coming out!'], ['hob', 'Then let\'s light up the rest of the town.']],
  h_shaker: [['dennis', 'Hob, that robot hasn\'t got a head!'], ['hob', 'No, but it\'s got very long arms.']],
  h_caught: [['dennis', 'Wriggle, Hob! Wriggle!']],
  h_clang: [['dennis', 'It ran after your wrench! It can\'t see us, it can only hear us.']],
  h_cable: [['stowe', 'Good evening, everybody! Please stay indoors while we shake your houses.']],
  // market
  h_baker: [['baker', 'Hob! I baked all these rolls in the dark, and they\'ve come out as hard as bricks.'], ['baker', 'If a big robot bothers you, bang on my lamp and I\'ll throw it one!']],
  h_market: [['nan', 'That\'s better, love. Now I can see who I\'m selling to.']],
  h_open: [['dennis', 'It\'s still dark down at the harbour front, and up on the hill.'], ['hob', 'Then that\'s where we\'re going.']],
  // front, hill
  h_walks: [['dennis', 'Hob, that house is getting up!'], ['hob', 'Then don\'t stand under its feet.']],
  h_front: [['stowe', 'Derek, why is it so bright down there? I can\'t have people watching!'], ['dennis', 'Poor Derek. Do you think anybody ever says thank you to him?'], ['hob', 'I don\'t think so. If we ever meet him, we will.']],
  h_finch: [['finch', 'Good evening, Hob! The robots took my stairs away, but they forgot about my balloons.'], ['finch', 'Bang on my lamp if you\'d like one!']],
  h_hill: [['dennis', 'You can see your house from up here, Hob!'], ['hob', 'And the teapot\'s still on the roof.']],
  // the crane over Hob's lane, and the house on it
  h_net: [['dennis', 'They\'ve put a net over your whole lane!'], ['hob', 'And they\'ve hung a house right above it.']],
  h_ready: [['dennis', 'The crane has stopped shaking that house! Can we get in?'], ['hob', 'We can knock.']],
  h_tip: [['dennis', 'Hob, the floor\'s tipping over!'], ['hob', 'Mind the wardrobe!']],
  h_fall: [['dennis', 'The rope\'s snapped! Hold on tight!']],
  // the two brothers
  phase1: [['night', 'Nobody hits my little brother!']],
  phase2: [['foreman', 'Both of us at once! He can\'t dodge that!']],
  b_oakley: [['oakley', 'I\'ve put it on full power, Hob!']],
  b_baker: [['baker', 'Fresh rolls, straight from the oven!']],
  b_finch: [['finch', 'Balloon coming down, Hob!']],
  b_plough: [['master', 'Stand back, please! The late train is coming through!'], ['plough', 'And I\'m on my holiday!']],
  idle: [['dennis', 'Are you afraid of the dark, Hob?'], ['hob', 'No. Are you?'], ['dennis', 'I\'ve got a light in my clock.']],
  idle2: [['dennis', 'Everybody\'s curtains are moving. I think they\'re watching us.'], ['hob', 'Give them a wave.']],
  idle3: [['dennis', 'So we swap the teapot for the little gold key?'], ['hob', 'That\'s right.'], ['dennis', 'And then can we have a cup of tea?'], ['hob', 'As many as you like.']],
};
export const LINES = {
  // the tea trolley, low over the dark sea
  arrive: [['pip', 'There\'s your town! But where are all the lights?'], ['hob', 'Somebody\'s turned them off.'], ['stowe', 'Shake every house, Derek, until my teapot falls out!'], ['dennis', 'He means the one on your roof!'], ['hob', 'It\'s still there. If we get to it first, we can swap it for your key.'], ['pip', 'Mr Hob? I think we\'ve lost a wheel.'], ['dennis', 'We\'re going down!']],
  boss: [['foreman', 'It\'s him! He\'s the one who beat me at the lighthouse!'], ['night', 'He beat me as well, up in the big tree.'], ['hob', 'Evening, lads. I\'ve only come to fetch a teapot.'], ['foreman', 'A teapot? That\'s what Mr Stowe\'s looking for!'], ['night', 'Well, you\'re not having it! We\'ve shaken nearly every house in town for that teapot.'], ['foreman', 'Then let\'s get him together.']],
  ending: [['foreman', 'Stop! My brother\'s hurt!'], ['night', 'I\'m all right. I\'m only tired. We\'ve worked every night this week.'], ['hob', 'Then sit down, both of you. You\'ve finished work.'], ['oakley', 'And tomorrow you can put my house back where you found it.'], ['foreman', 'Yes, Mrs Oakley.'], ['dennis', 'Look, Hob! The whole town\'s here!'], ['hob', 'Wait here. I\'ll fetch the teapot.']],
  // the light comes down on Hob's own house
  taken: [['stowe', 'One more house, Derek? Put it with the others.'], ['dennis', 'He\'s got the teapot, Hob. And he doesn\'t even know it.'], ['hob', 'Then we\'ll have to go up there and get it.'], ['ambrose', 'Good evening, dears. I\'ve got a yellow van here for a Mr Hob.'], ['dennis', 'Our van! Can it still fly?'], ['ambrose', 'It should do. I put enough stamps on it.'], ['oakley', 'Move up, then! We\'re all coming with you!']],
};
