// Everything anybody says in the great ship. The rules for the lines are in DESIGN.md
export const WHO = { derek: ['Derek', 0, 120, 'ship_face.webp', 8], doorman: ['The Doorman', 1, 190, 'ship_face.webp', 8], mover: ['A robot', 2, 210, 'ship_face.webp', 8], mover2: ['Another robot', 2, 230, 'ship_face.webp', 8], baker: ['The Baker', 1, 260, 'home_face.webp', 8], finch: ['Mr Finch', 2, 330, 'home_face.webp', 8], elder: ['An old neighbour', 5, 360, 'city_face2.webp', 9], local: ['A neighbour', 2, 320, 'city_face2.webp', 9] };
export const NAMES = { s9_base1: 'Umbrella for two', s9_base2: 'Hat with a bite out of it', s9_base3: 'Glove, no other glove', s9_base4: 'Door key, no door', s9_moves1: 'Cushion that has seen a lot', s9_moves2: 'Snow globe, half melted', s9_moves3: 'Upside-down vase', s9_moves4: 'Roller skate', s9_door1: 'Dancing shoe', s9_door2: 'Whisk', s9_house1: 'Hob\'s old lunch box', s9_house2: 'Tin of tea, nearly empty' };
export const TALK = {
  // the hatch: whoever stays there
  t9_oakley: [['oakley', 'If any robot comes near this van, it\'ll get the hoover.']],
  t9_baker: [['baker', 'I\'ve found my own oven up here! There\'ll be warm rolls when you come back.']],
  t9_finch: [['finch', 'I\'m counting my balloons, Hob. We might need every one of them to get people home.']],
  t9_nan: [['nan', 'They took my machine as well, love. So, what can I get you?']],
  // belts, frost, rings, stairs, the ride
  k9_belts: [['dennis', 'The sofas are going for a ride! Can we jump on?'], ['hob', 'Pick a comfortable one.']],
  k9_room1: [['dennis', 'You\'ve moved somebody\'s whole living room!'], ['hob', 'Then let\'s go through it. Wipe your feet.']],
  k9_frost: [['dennis', 'It\'s snowing in this kitchen!'], ['hob', 'Somebody must have left the window open.']],
  k9_rings: [['dennis', 'That big lamp is looking for us, Hob.'], ['hob', 'Then we won\'t hang about.']],
  k9_seen: [['dennis', 'It\'s seen us! Now it\'s calling the robots!']],
  t9_knit: [['elder', 'Are we moving again? Do mind the rug, dears.'], ['dennis', 'Would you like to come home with us?'], ['elder', 'I\'d love to. I\'ll just finish this sleeve.']],
  t9_bath: [['local', 'Do you mind? I\'ve been waiting for the water to get hot all week.'], ['hob', 'Sorry. We\'ll come back when you\'re dry.']],
  k9_room2: [['stowe', 'Derek, somebody keeps moving my rooms!'], ['derek', 'I\'ll look into it, sir.']],
  k9_stairs: [['dennis', 'Those stairs are the wrong way up!'], ['hob', 'It\'s a good thing I\'ve got my boots on.']],
  k9_room3: [['dennis', 'Hob, is this room a lift?'], ['hob', 'It is now.']],
  k9_ride: [['dennis', 'Are we allowed to ride a hoverboard indoors?'], ['hob', 'Just this once.']],
  k9_clocks: [['dennis', 'So many clocks! And every one of them says something different.'], ['hob', 'Yours is the only one I\'m going by.']],
  // the Doorman
  d9_snow: [['doorman', 'This is my winter door. Do mind the step!']],
  d9_logs: [['doorman', 'And this one goes to the forest!']],
  d9_belt: [['doorman', 'Oh, I\'d forgotten where this one goes!']],
  d9_kitchen: [['doorman', 'Come through to the kitchen! Everybody always ends up in the kitchen.']],
  d9_knock: [['doorman', 'A knock! Somebody knocked! Do come in!']],
  d9_manners: [['dennis', 'He\'s ever so polite, Hob.'], ['hob', 'Then we\'ll knock politely.']],
  d9_after: [['doorman', 'That was the nicest visit I\'ve ever had. After you, please.'], ['dennis', 'We\'ll come and see you again!']],
  // Hob's house
  k9_house: [['dennis', 'There\'s your house, Hob!'], ['hob', 'And they\'re turning my shop upside down.']],
  b9_oakley: [['oakley', 'We heard the noise, Hob! We\'re coming through!']],
  k9_fell: [['dennis', 'The teapot! It fell right through my hole!'], ['hob', 'It landed on my armchair!']],
  k9_pot: [['dennis', 'Here it is! Can I carry it?'], ['hob', 'You can. Hold on to it tightly.'], ['dennis', 'Have we got time for a cup of tea?'], ['hob', 'We\'ll have one when we get home.']],
  k9_roof: [['dennis', 'Hob, they\'ve taken your whole roof off!'], ['hob', 'Hey! I live under that!']],
  k9_hole: [['dennis', 'There\'s still a hole in it, Hob! It\'s exactly our size.']],
  k9_missed: [['dennis', 'It fell right round us!'], ['hob', 'I\'m glad I never mended that hole.']],
  k9_back: [['dennis', 'It\'s on a bit crooked.'], ['hob', 'It always was.']],
  b9_baker: [['baker', 'Fresh rolls! Mind your heads!']],
  b9_bye: [['oakley', 'Right, back to the van! We\'ve left the engine running.']],
  k9_out: [['dennis', 'Look at all these stairs! Whose are they?'], ['hob', 'Everybody\'s, I should think. Hold on to the banister.']],
  o9_rug: [['mover', 'Have you looked under the rug?'], ['mover2', 'Twice. There\'s only floor.']],
  o9_sock: [['mover', 'I\'ve found a sock.'], ['mover2', 'Put it with the other socks.']],
  // Stowe's shell comes off, layer by layer
  phase1: [['stowe', 'That was my best ballroom! You\'ll pay for every window!']],
  phase2: [['stowe', 'You won\'t get me out that easily! I\'ve got plenty more!']],
  phase3: [['stowe', 'Not my hats! Derek, where\'s my good suit?']],
  b9_fit1: [['stowe', 'Too tight!']], b9_fit2: [['stowe', 'Too big!']], b9_fit3: [['stowe', 'This one scratches!']], b9_fit4: [['stowe', 'No, no, not this one!']], b9_fit5: [['stowe', 'This one\'s got somebody else\'s name in it.']],
  k9_head: [['dennis', 'His head\'s gone inside! What\'s he looking for?'], ['hob', 'Something that fits, I should think.']],
  k9_bare: [['dennis', 'Hob, he\'s got his eyes shut.']],
  k9_small: [['dennis', 'He\'s getting smaller, Hob!'], ['hob', 'I think he was small all along.']],
  k9_derek: [['derek', 'Please, sir. Do look at what they\'ve brought you.']],
  idle: [['dennis', 'Somebody\'s slippers are still by the bed.'], ['hob', 'They\'ll be glad to have them back.']],
  idle2: [['dennis', 'What do we say to Mr Stowe when we find him?'], ['hob', 'We say good evening.']],
  idle3: [['dennis', 'I can see the harbour from here! It\'s tiny.'], ['hob', 'It only looks tiny.']],
};
export const LINES = {
  arrive: [['dennis', 'Hob, look! It\'s all rooms! There must be hundreds of them!'], ['oakley', 'That\'s my bathroom up there! I\'ve been looking for that all evening!'], ['hob', 'Then my house must be in here too, and the teapot with it.'], ['baker', 'You two go and find it. We\'ll keep the hatch open for you.'], ['dennis', 'What\'s that light in the middle?'], ['hob', 'I think that\'s where Mr Stowe lives. And he\'s got your key.'], ['stowe', 'Derek! I can feel a draught. Is somebody at the door?']],
  // the hall of coats
  coats: [['dennis', 'So many coats! Is somebody having a party?'], ['hob', 'No, they\'re all covered in dust. And this door is locked.'], ['derek', 'Just a moment, please. I\'m not very fast.'], ['dennis', 'Thank you very much!'], ['stowe', 'Derek! Where have you got to?'], ['derek', 'Coming, sir.'], ['dennis', 'Hob! That was Derek!'], ['hob', 'He isn\'t a giant, then.']],
  doorman: [['doorman', 'Visitors! Real visitors! All these doors, and nobody has ever knocked.'], ['hob', 'We can\'t stay long, I\'m afraid. We\'re looking for my house.'], ['doorman', 'But you can\'t go yet! You haven\'t seen what\'s behind my doors!']],
  // before the glass hall, the teapot at Dennis's side
  derek: [['derek', 'Good evening. I\'m Derek. I\'ve lived with Mr Stowe since we were both very little.'], ['dennis', 'He shouts for you all day long, and we never knew where you were!'], ['derek', 'I live in the back of his shell. Nobody ever looks in there.'], ['hob', 'So it was you who left us that soup!'], ['derek', 'And the balloon. I told him that one had a hole in it.'], ['hob', 'Then we\'ve got a lot to thank you for, Derek.'], ['derek', 'That\'s very kind of you. I don\'t often hear that.'], ['dennis', 'But why did you help us?'], ['derek', 'Because you help everybody you meet. I hoped you might help him too.'], ['derek', 'He isn\'t a bad crab, you know. He\'s just never found a place to sit down.'], ['derek', 'Oh. That teapot hasn\'t got a lid.'], ['hob', 'It\'s never had one, as long as I\'ve known it.'], ['derek', 'There\'s a lid on his watch chain. He\'s kept it all his life.'], ['dennis', 'So it really is his! Hob, we\'ve got to show him!'], ['hob', 'Is he in there now?'], ['derek', 'He is. But please be careful. When he\'s upset, he puts everything on.']],
  boss: [['stowe', 'Stop right there! This is my room, and nobody comes in here!'], ['hob', 'Good evening, Mr Stowe. We\'ve brought you a teapot.'], ['stowe', 'Another one? They bring me teapots every week, and it\'s never the right one!'], ['dennis', 'But this one\'s been on Hob\'s roof!'], ['stowe', 'I\'m not looking at it! Derek, fetch me my shell!'], ['derek', 'Which one, sir?'], ['stowe', 'All of it!']],
  ending: [['stowe', 'Go on, then. You can laugh now.'], ['hob', 'Nobody\'s laughing, Mr Stowe. Open your eyes.'], ['stowe', 'There\'s a chip in the spout. I did that on the day I moved in.'], ['dennis', 'Try the lid!'], ['stowe', 'It fits.'], ['stowe', 'It hasn\'t changed at all, Derek.'], ['derek', 'No, sir. But we have.'], ['stowe', 'This belongs to your clock, young man. I should never have taken it.'], ['dennis', 'My key!']],
  tipping: [['hob', 'Why is the floor moving?'], ['derek', 'There are too many houses on board, sir. And it\'s still fetching more.'], ['stowe', 'Then stop the ship, Derek!'], ['derek', 'I\'ve pulled the brake, sir. It came off.'], ['dennis', 'The key! It\'s sliding away!'], ['oakley', 'Hob! Your house has come loose! Everybody out, quick!'], ['stowe', 'I can\'t go out there. I\'ve got nothing on.'], ['hob', 'Here, try this. I\'ve finished the soup.'], ['dennis', 'Hob? My clock\'s ticking again.'], ['hob', 'Then we\'d better get that key back.']],
};
