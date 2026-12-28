// Everything anybody says in the parks. The rules for the lines are in DESIGN.md
export const WHO = { midge: ['Midge', 4, 430, 'city_face.webp', 8], spotter: ['Spotter', 5, 170, 'city_face.webp', 8] };
export const TALK = {
  p_see: [['dennis', 'Look, Hob! That swing is the pendulum from the big clock!']],
  p_high: [['midge', 'If you swing really high, you can jump on its back!']],
  p_ride: [['dennis', 'Hob, we\'re flying on a swan!'], ['hob', 'I know! Hold on tight!']],
  p_top: [['dennis', 'I can see the big clock from here. It looks so small!']],
  p_land: [['spotter', 'Nobody has searched this swan yet! Take it away!'], ['dennis', 'But where would a swan hide anything?'], ['midge', 'Quick, everybody up into the tree house!']],
  p_duck: [['midge', 'Out of the way, Hob! We\'re letting the swing go!']],
  p_gone: [['midge', 'They\'re all gone! Come down, everybody!']],
  p_hi: [['midge', 'Hello, Hob! The swan says hello as well!']], p_hi2: [['midge', 'Look, Hob! I can touch the sky!']],
  p_lamp: [['dennis', 'That lamp is one of Stowe\'s. Don\'t let it shine on us, Hob!']],
  p_caught: [['spotter', 'Nobody has searched you two yet! Stay where you are!'], ['dennis', 'It\'s calling a van! Run, or get ready!']],
};
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  p_meet: [['midge', 'Hello, I\'m Midge! Do you want a go on our swing?'], ['hob', 'I\'d love one, Midge. But this is part of the big clock, and we need it to make the clock go again.'], ['midge', 'You can have it if you find us another one. There are six of us, and only two fit on this one anyway.'], ['midge', 'We wanted the swan from the merry-go-round, but it got loose, and nobody can catch it.'], ['dennis', 'Does it bite?'], ['midge', 'It\'s made of wood!']],
  p_swap: [['midge', 'Look, Hob! We all fit on!'], ['hob', 'Then we\'ll take the pendulum now. Thank you, Midge.'], ['dennis', 'How are we going to carry it? It\'s bigger than you are!'], ['hob', 'We\'ll send it by post.']],
};
// overheard: [who says it: x, z of both, which bodies they have], and the words
export const HEARD = [
  { at: [-31.6, -170.6], look: [-46, -182], who: ['baker', 'fisher'], park: 1, L: [['a', 'Our Molly\'s been on that swing since this morning.'], ['b', 'Doesn\'t she get hungry?'], ['a', 'We throw her sandwiches.']] },
  { at: [-12.6, -154.6], who: ['clerk', 'elder'], L: [['a', 'That duck follows me to work every day.'], ['b', 'What does it do there?'], ['a', 'It\'s my boss.']] },
  { at: [-120.5, 163], gap: .95, who: ['elder', 'keeper'], L: [['a', 'It\'s your turn.'], ['b', 'I know, I\'m thinking.'], ['a', 'You\'ve been thinking since lunch.'], ['b', 'I know. I\'ve forgotten the rules.']] },
  { at: [-117, 182], gap: .8, who: ['local', 'sailor'], L: [['a', 'Who packed the picnic?'], ['b', 'I did. I brought six forks.'], ['a', 'And the food?'], ['b', 'You only said forks.']] },
  { at: [-140.5, 177.5], who: ['singer', 'clerk'], bot: 1, L: [['a', 'My robot wanted to see some trees.'], ['b', 'Does he like them?'], ['a', 'He\'s looking for the plug.']] },
];
