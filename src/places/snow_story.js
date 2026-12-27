// Everything anybody says on Whistle Mountain. The rules for the lines are in DESIGN.md
export const WHO = { master: ['The station master', 2, 150, 'snow_face.webp'], ambrose: ['Mrs Ambrose', 5, 470, 'wood_face.webp'], plough: ['The Big Plough', 4, 84, 'snow_face2.webp'], baker: ['The baker', 5, 210] };
export const NAMES = { s_mitten: 'One mitten, left', s_globe: 'Snow globe, cracked', s_sledge: 'Sledge, very fast', s_carrot: 'Carrot. A snowman wants it back', s_skate: 'Ice skate, size nine', s_flask: 'Flask of warm soup', s_ticket: 'Ticket to the seaside', s_bell: 'Bell from a cow', s_scarf: 'Scarf, three metres', s_goggles: 'Goggles, foggy', s_lamp: 'Railway lamp, red', s_cushion: 'Cushion from first class' };
export const TALK = {
  s_drift: [['dennis', 'That path is covered in ice, so let\'s slide down it on a dustbin lid!']],
  s_village: [['hob', 'Stowe\'s robots are blocking the way to the station.']],
  master1: [['master', 'Good morning! If you want that train, I\'m afraid you\'ve just missed it.'], ['hob', 'It has our town\'s houses on it. Where is it going?'], ['master', 'It goes round the mountain three times, and then it goes up to the top.'], ['master', 'You can catch it at the yard. The quickest way is down the big slide.']],
  s_blower: [['dennis', 'That robot will blow you over, so try to get behind it!']],
  s_slide: [['dennis', 'There are holes in this slide, so please jump when you see one.']],
  s_yard: [['dennis', 'I can see the train! It\'s coming round the mountain again.'], ['hob', 'We have to turn the big bolt by the gate, but the robots won\'t like it.']],
  plough1: [['dennis', 'When you hear a bell, please get off the rails!']],
  s_points: [['dennis', 'The robots are gone. The bolt by the gate is coming up.']],
  s_bridge: [['dennis', 'There goes our train! Let\'s cross this bridge and catch it, but watch out for the icicles.']],
  s_gap: [['dennis', 'The bridge is broken here, but if you turn that bolt, the signal will swing its arm across.']],
  s_cable: [['dennis', 'This cable goes straight down to the train.'], ['hob', 'Good. I was getting tired of walking.']],
  s_train: [['dennis', 'We\'re on the train! Now we have to get to the front and stop it.']],
  s_tunnel: [['dennis', 'When you hear the bell, a tunnel is coming. Please duck!']],
  s_wind: [['dennis', 'The wind is very strong here. It won\'t push you so much if you keep low.']],
  s_dining: [['stowe', 'Derek, those two have got out! Please close the curtain and bring me my pudding.'], ['hob', 'We\'ll deal with him after we\'ve stopped the train.']],
  s_couple: [['dennis', 'That wagon behind us is full of robots! Undo the bolt, and we\'ll leave it behind.']],
  uncoupled: [['dennis', 'Goodbye, robots! There they go.']],
  s_side: [['dennis', 'There\'s another train next to us, and more robots are jumping over!']],
  s_front: [['dennis', 'The engine is right in front of us, and we\'re nearly at the top.']],
  master2: [['master', 'You caught it! I have never seen anybody do that before.'], ['master', 'The engine is over there on the turntable. Stowe told it not to stop for anyone.'], ['hob', 'We only want our houses back. I\'ll talk to it.']],
  phase1: [['plough', 'Mind the doors! This train does not stop here!']],
  phase2: [['plough', 'Everybody hold on! We are going round and round!']],
  hot: [['dennis', 'It\'s stuck in the snow! Hit it now!']],
  idle: [['dennis', 'I can see my breath. I didn\'t know that I had any.']], idle2: [['hob', 'My ears are cold.'], ['dennis', 'You could borrow my label. It\'s quite warm.']], idle3: [['dennis', 'Do you think the houses like going by train?'], ['hob', 'I think they\'d rather be at home.']],
};
// where the talk needs a neighbour: [who stands there, how near]
export const NEAR = { master1: 5, master2: 5 };
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  arrive: [['dennis', 'I\'m sorry. I didn\'t know that snow was so slippery.'], ['hob', 'The van is stuck, so we\'ll have to walk from here.'], ['dennis', 'Look, there\'s the train! It has all our houses on it!'], ['hob', 'We have to catch that train before it leaves the mountain.']],
  boss: [['plough', 'Mind the doors! Nobody is allowed to stop this train.'], ['hob', 'Those houses belong to our town, and we\'re taking them home.'], ['plough', 'Mr Stowe says I must never stop for anyone.'], ['dennis', 'You look very tired. Wouldn\'t you like a rest?'], ['plough', 'I will rest when you are off my rails!']],
  ending: [['plough', 'I have no steam left. May I stop now?'], ['master', 'Of course you may. You\'ve worked very hard, so go to sleep.'], ['baker', 'You caught us, Hob! I\'ll bake you both a cake when we get home.'], ['ambrose', 'Good morning, dears. Are these houses for Low Tilly? I\'ll deliver them for you.'], ['hob', 'Thank you, but this is only half of them. Where are the others?'], ['dennis', 'There\'s a poster on this wagon. It says there is a big sale today, in the clouds.'], ['hob', 'He\'s going to sell our houses!'], ['stowe', 'Faster, Derek! The sale is about to start, and I still have pudding on my chin.'], ['dennis', 'We need to go up there too. Hob, look, there\'s one balloon left.'], ['hob', 'Then let\'s go before somebody else takes it.']],
};
