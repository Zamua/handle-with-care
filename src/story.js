// Everything anybody says. Rules for the lines are in DESIGN.md. Every line has a name of its own, so a voice can be put to it later: scene.number
// red: the first Dennis where the second one is on his back (on Sheen `dennis` is that one, see settle in main.js)
export const WHO = { red: ['Dennis', 1, 520], dennis2: ['Dennis 2', 0, 640, 'heap_face.webp', 4], hob: ['Hob', 0, 300], dennis: ['Dennis', 1, 520], nan: ['Nan', 2, 430], stowe: ['Gordon Stowe', 3, 210], foreman: ['The Foreman', 4, 110], tannoy: ['Loudspeaker', 3, 230], oakley: ['Mrs Oakley', 0, 460, 'home_face.webp', 8], sergeant: ['The Sergeant', 0, 150, 'works_face2.webp', 3], bombs: ['The bombs', 1, 520, 'works_face2.webp', 3], pip: ['Small bomb', 2, 620, 'works_face2.webp', 3] };
// while you play: [who, what]
export const TALK = {
  // shouted when they go over the edge, one after the other. Never on the screen
  fell: [['dennis', 'Waaaah!'], ['dennis', 'Not agaaain!'], ['dennis', 'Hold on tiiight!']],
  tacker: [['hob', 'I\'ve got my tacker back! Now let\'s stop those robots nicking the whole street.']],
  gate: [['dennis', 'I\'ve got a rocket motor! Jump, then jump again, and I\'ll give you a push.'], ['hob', 'What does it run on?'], ['dennis', 'Tea.']],
  q_hung: [['hob', 'That\'s my tacker! They\'ve hung it up where I can\'t reach it.']],
  q_knock: [['dennis', 'Could you throw your wrench at that button, Hob?']],
  block: [['hob', 'They\'ve blocked the lane, so we\'ll go over the roofs.'], ['dennis', 'Won\'t people mind?'], ['hob', 'They\'ve got bigger problems.']],
  shutter: [['nan', 'Well done, love! Now the gate\'s stuck, so turn that big bolt with your wrench. I\'d do it myself, but I\'m in a vending machine.']],
  cable: [['dennis', 'That rail goes all the way down to the harbour! Jump on, and hop over anything in the way.']],
  pier1: [['tannoy', 'Derek! Somebody is hitting my robots! Go and stop them!']],
  q_derek: [['hob', 'Who\'s Derek?'], ['dennis', 'I don\'t know. Mr Stowe shouts for him all day long, but I\'ve never seen him.']],
  gap: [['hob', 'Let\'s swing from that ring on the crane.'], ['dennis', 'All right, but please don\'t let go!']],
  cause: [['hob', 'The bridge is broken, so we\'ll hop across on those floats.']],
  light: [['dennis', 'That\'s the lighthouse! The Foreman is up there, and he\'s got Mrs Oakley\'s house.']],
  phase1: [['foreman', 'Oi! I stole that house fair and square!']],
  phase2: [['foreman', 'That\'s it! I\'m going to squash you like a tin can!']],
  hot: [['dennis', 'He\'s overheating! Aim underneath, where it\'s orange!']],
  solder: [['nan', 'Is that solder? Bring it here, love, and I\'ll make your weapons better.']],
  p_hum: [['dennis', 'Listen, Hob! Something\'s humming.']], p_again: [['dennis', 'There\'s that humming again!']], p_loud: [['dennis', 'It\'s getting louder, Hob! We must be close.']], p_tower: [['dennis', 'It\'s coming from that tower, and it hasn\'t even got a door!']], p_boots: [['dennis', 'Your boots, Hob! We can walk up!']],
  p_tacker: [['dennis', 'That\'s made for your Tacker!']], p_horn: [['dennis', 'That\'s made for your Good Morning!']], p_cables: [['dennis', 'That\'s made for your Jumper Cables!']], p_clam: [['dennis', 'That\'s made for your Thunderclam!']], p_paint: [['dennis', 'That\'s made for your Emulsion!']], p_phone: [['dennis', 'That\'s made for your Please Hold!']],
  low: [['dennis', 'You\'re badly hurt, we need to find some soup!']],
  boom: [['dennis', 'Careful, the red ones explode. They\'re my cousins.']],
  wet: [['hob', 'My sandwich got all wet!'], ['dennis', 'Now you can call it soup.']],
  box: [['hob', 'That nearly squashed me!'], ['dennis', 'It missed by miles.']],
  roofmen: [['hob', 'There are more robots up on those containers!'], ['dennis', 'Then you\'ll have to aim a bit higher.']],
  ladder: [['hob', 'That\'s for Mrs Oakley\'s house!'], ['dennis', 'Careful, it\'s still on his back!']],
  idle: [['dennis', 'Do you have ears? I\'ve been looking for them.'], ['hob', 'They\'re under my frills somewhere. Keep looking!']], idle2: [['hob', 'I left the kettle on.'], ['dennis', 'There\'s a hole in the roof, so the rain will put it out.']],
};
// the scenes. A step: say [who, what], or t seconds; cam: from, to where it looks, how wide, and where it drifts to; go: what happens then
// the words of scenes that are films (src/film.js). A line's name for a voice is scene.number, counted from 0
export const LINES = {
  intro: [['stowe', 'Good evening, everybody! I\'m Mr Stowe, and tomorrow I\'m taking all your houses.', 1.45], ['sergeant', 'Listen up, bombs! What does a good bomb do?'], ['bombs', 'Goes bang, Sergeant!'], ['dennis', 'Says sorry first, Sergeant?'], ['sergeant', 'Bombs don\'t say sorry, Dennis!'], ['dennis', 'Sorry, Sergeant.'], ['sergeant', 'One of you is going down there tonight, to scare everybody out of their houses. Who wants to go first?'], ['sergeant', 'Well done, Dennis!'], ['dennis', 'Oh.'], ['oakley', 'Look at this letter, Hob! Mr Stowe says he\'s going to take my house tomorrow!', 1.15], ['hob', 'He can\'t just take a house, Mrs Oakley.'], ['oakley', 'He says he\'ll be here first thing in the morning, and I haven\'t even hoovered the...', 1.1], ['dennis', 'Nine. Eight. Seven.'], ['dennis', 'Seven.'], ['hob', 'Aren\'t you going to say six?'], ['dennis', 'I\'m so sorry. I\'m supposed to explode, but I think I\'m stuck.', 1.15], ['hob', 'Explode? Who are you?'], ['dennis', 'I\'m Dennis. I\'m one of Mr Stowe\'s bombs.', 1.15], ['hob', 'I\'m Hob, and I live here.'], ['dennis', 'Oh, it\'s lovely in here! Sorry about your roof.', 1.2], ['hob', 'Well, have a seat. I\'ve just put the kettle on.'], ['tannoy', 'Good morning! This is Mr Stowe, and I\'ve come for your houses!', 1.45], ['oakley', 'Hob, that\'s my house!'], ['hob', 'Don\'t worry, Mrs Oakley. I\'ll get it back.'], ['dennis', 'It\'ll be with the Foreman, up at the lighthouse. He\'s Mr Stowe\'s biggest robot.', 1.15], ['hob', 'Won\'t Mr Stowe want you back?'], ['dennis', 'I don\'t think so. Nobody\'s ever come back before.', 1.2], ['hob', 'Then you can come with me.']],
  market: [['nan', 'Hob! It\'s Nan, in the machine! Those robots are wrecking my market. Here, love, throw some paint at them!']],
  boss: [['foreman', 'Stop! Nobody is allowed up here!'], ['hob', 'That\'s Mrs Oakley\'s house on your back, and I\'ve come to fetch it.'], ['foreman', 'You can\'t have it! Mr Stowe wants every house in town.'], ['hob', 'Well, he isn\'t having this one.']],
  ending: [['foreman', 'Mr Stowe is going to hear about this!'], ['hob', 'We got the house back, but now they\'ve taken the lighthouse.'], ['stowe', 'That\'s the lighthouse and the bakery done. Derek, we\'ll take the big trees next!'], ['stowe', 'Am I taller than the lighthouse now? Measure me again, Derek!'], ['stowe', 'Oh, it\'s you! Well, you\'re too late.'], ['hob', 'We have to follow that ship, but my van hasn\'t worked in years.'], ['dennis', 'What does it need?'], ['hob', 'A new motor.'], ['dennis', 'Where would we get one of those?'], ['dennis', 'I\'ve never been a van before!']],
};
// what a player finds out alone: said only to one who has stayed near the spot for a while (main.js, `say`)
export const HELP = new Set(['q_knock', 'cable', 'cause', 'w_gate', 'h_dark', 'h_hot', 's_blower', 's_slide', 's_points', 's_wind', 's_gap', 's_couple', 'c_wind', 'c_shafts', 'c_fans', 'c_float', 'k_boots', 'k_need', 'k_great', 'k_run']);
export const TIPS = { boots: ['{move}', 'Up the glowing wall'], move: ['{move}', 'Run'], jump: ['{jump}', 'Jump twice'], glide: ['Hold {jump}', 'Glide'], crank: ['{m}', 'Wrench'], fire: ['{fire}', 'Fire'], wheel: ['{w}', 'Weapons'], high: ['{c} + {jump}', 'High jump'], throw: ['{thr}', 'Throw the wrench'], push: ['{move}', 'Push'], swing: ['{jump}, then {use}', 'Swing'], ride: ['{ride}', 'Ride'], go: ['Hold {fire}', 'Boost'], drift: ['Hold {c}', 'Drift', 'Slide to drift'] };
