// The words of the part `people`: talk overheard in passing, calls to Hob, the small errands and the sellers. The rules for the lines are in DESIGN.md. No word is changed without the user
// at: where it is said (street, market, park, sea, or the sign of the shop). The names are kinds of people (city_life.js, WHO)
export const HEARD = [
  { at: 'street', L: [['clerk', 'My new phone answers all my calls for me.'], ['local', 'Isn\'t that handy?'], ['clerk', 'It\'s got more friends than I have.']] },
  { at: 'street', L: [['baker', 'I asked for a room with a nice view.'], ['sailor', 'And did you get one?'], ['baker', 'Yes, I can see a much nicer room.']] },
  { at: 'street', L: [['local', 'How long have you been waiting for the bus?'], ['elder', 'Since Tuesday.'], ['local', 'Hasn\'t one come yet?'], ['elder', 'Oh, lots have come. I just like it here.']] },
  { at: 'street', L: [['keeper', 'I\'ve opened a shop that only sells doors.'], ['clerk', 'Is it going well?'], ['keeper', 'No, everybody opens one and walks out again.']] },
  { at: 'street', L: [['singer', 'I live on the ninetieth floor.'], ['fisher', 'What do you do when you forget your keys?'], ['singer', 'I buy a new flat.']] },
  { at: 'street', L: [['child', 'Why is that robot staring at us?'], ['clerk', 'That\'s a bin, darling.'], ['child', 'Then why did it say hello?']] },
  { at: 'street', L: [['clerk', 'I\'ve got a meeting about having too many meetings.'], ['local', 'When is it?'], ['clerk', 'Every morning.']] },
  { at: 'street', L: [['sailor', 'I bought a map, so I can\'t get lost any more.'], ['local', 'Where is it?'], ['sailor', 'It\'s at home. Do you know where that is?']] },
  { at: 'street', L: [['elder', 'When I was a boy, this was all fields.'], ['child', 'Where did the cows go?'], ['elder', 'They sold it all and moved to the seaside.']] },
  { at: 'street', L: [['local', 'My new flat is very small.'], ['baker', 'Can you turn round in it?'], ['local', 'Yes, but I have to go outside first.']] },
  { at: 'street', L: [['keeper', 'What\'s that big picture of a fish for?'], ['fisher', 'It only says "Look, a fish".'], ['keeper', 'Well, it\'s right.']] },
  { at: 'street', L: [['clerk', 'I was stuck in a lift with six strangers.'], ['baker', 'How awful!'], ['clerk', 'It was lovely. We\'re all going on holiday together.']] },
  { at: 'street', L: [['local', 'Why are you wearing two coats?'], ['keeper', 'They said it would be twice as cold today.']] },
  { at: 'street', L: [['child', 'My robot dog ate my homework.'], ['elder', 'Did you tell your teacher?'], ['child', 'Yes, and now it has to do the homework.']] },
  { at: 'street', L: [['sailor', 'A flying car stopped outside my window last night.'], ['clerk', 'What did the driver want?'], ['sailor', 'He asked if he could borrow some milk.']] },
  { at: 'street', L: [['elder', 'I\'ve never once been lost in this city.'], ['sailor', 'How do you manage that?'], ['elder', 'I\'ve never left this corner.']] },
  { at: 'street', L: [['singer', 'I\'m going to the theatre tonight.'], ['local', 'What are you going to see?'], ['singer', 'The back of somebody\'s head, usually.']] },
  { at: 'street', L: [['clerk', 'My new office is right at the top of that tower.'], ['fisher', 'What do you do up there?'], ['clerk', 'Mostly I wait for the lift.']] },
  { at: 'street', L: [['fisher', 'I had to take my cooking robot back to the shop.'], ['clerk', 'What was wrong with it?'], ['fisher', 'It wouldn\'t eat anything I made.']] },
  { at: 'street', L: [['baker', 'That tower is so high that there\'s snow on the roof.'], ['child', 'Can we go and see it?'], ['baker', 'Yes, but it\'ll be summer by the time we get there.']] },
  { at: 'market', L: [['clerk', 'Is this soup very hot?'], ['keeper', 'It\'s the hottest soup in the city.'], ['clerk', 'What does it taste of?'], ['keeper', 'Nobody has been able to tell me.']] },
  { at: 'market', L: [['elder', 'What\'s this cheese called?'], ['keeper', 'I call it Gerald. I\'ve had it for a very long time.']] },
  { at: 'market', L: [['child', 'How much is this apple?'], ['keeper', 'You can have it for nothing. It\'s got a worm in it.'], ['child', 'How much is the worm?']] },
  { at: 'market', L: [['sailor', 'I need a very big bag, please.'], ['keeper', 'What do you want to put in it?'], ['sailor', 'All my other bags.']] },
  { at: 'market', L: [['local', 'This carrot looks just like my uncle.'], ['keeper', 'Would you like to buy it?'], ['local', 'I\'ll have to. I can\'t leave him here.']] },
  { at: 'market', L: [['singer', 'Have you got any quiet crisps?'], ['keeper', 'What do you need quiet crisps for?'], ['singer', 'I\'m going to the library.']] },
  { at: 'market', L: [['baker', 'I need some eggs for a very big cake.'], ['keeper', 'How many would you like?'], ['baker', 'Could I just take the hens?']] },
  { at: 'park', L: [['child', 'I fed the ducks!'], ['clerk', 'Well done! What did you give them?'], ['child', 'Your lunch.']] },
  { at: 'park', L: [['elder', 'I come to the park for some peace and quiet.'], ['singer', 'So do I! Shall I sing you something?']] },
  { at: 'park', L: [['local', 'That tree is three hundred years old.'], ['child', 'How does it blow out all its candles?']] },
  { at: 'park', L: [['baker', 'My dog is afraid of pigeons.'], ['sailor', 'What does he do when he sees one?'], ['baker', 'He hides behind the cat.']] },
  { at: 'park', L: [['clerk', 'I\'m going to walk ten thousand steps today.'], ['elder', 'How many have you done so far?'], ['clerk', 'Eleven. Do you mind if I sit down?']] },
  { at: 'park', L: [['child', 'Can ducks really fly?'], ['fisher', 'Of course they can.'], ['child', 'Then why do they always walk?'], ['fisher', 'You\'ve got a bicycle, and you still ask me to carry you.']] },
  { at: 'sea', L: [['sailor', 'The sea is very flat today.'], ['local', 'Isn\'t that nice?'], ['sailor', 'Not if you sell surfboards.']] },
  { at: 'sea', L: [['child', 'I\'ve buried Dad in the sand!'], ['singer', 'That\'s funny. Where is he?'], ['child', 'I was hoping you\'d know.']] },
  { at: 'sea', L: [['clerk', 'I\'ve come to the beach to get away from work.'], ['fisher', 'Good for you!'], ['clerk', 'Is there anywhere I can plug in my computer?']] },
  { at: 'sea', L: [['elder', 'I swim in the sea every day, even in winter.'], ['baker', 'Isn\'t it freezing?'], ['elder', 'Yes, but it\'s never crowded.']] },
  { at: 'tea', L: [['elder', 'Have you read this book?'], ['clerk', 'Yes, the butler did it.'], ['elder', 'Oh. I thought it was about cakes.']] },
  { at: 'socks', L: [['sailor', 'I\'d like one left sock, please.'], ['keeper', 'I\'m afraid we\'ve only got right ones left.']] },
  { at: 'arcade', L: [['child', 'I\'ve got the highest score!'], ['local', 'How did you manage that?'], ['child', 'I waited until my sister had to go home.']] },
  { at: 'bowling', L: [['singer', 'I knocked them all over with one ball!'], ['baker', 'That\'s brilliant!'], ['singer', 'The people in the queue didn\'t think so.']] },
  { at: 'soup', L: [['fisher', 'That fish has been following me all morning.'], ['local', 'Perhaps it knows you.'], ['fisher', 'I hope not. I had its cousin for lunch.']] },
];
// called out to him by one person as he goes by, now and then. A second line is the answer. When: 'ride' only on the board, 'foot' only on foot
export const HAIL = [
  [['child', 'Look, that man\'s got a bomb on his back!'], ['dennis', 'Hello!']],
  [['elder', 'Slow down on that thing, young man!'], 'ride'],
  [['clerk', 'That\'s a lovely hoverboard!'], 'ride'],
  [['sailor', 'Are you two looking for the sea? Just keep going until your feet get wet.'], 'foot'],
  [['singer', 'What a lovely big wrench!'], ['hob', 'Thank you.']],
  [['local', 'Good evening! It\'s lovely weather for a walk.'], 'foot'],
];
// who they are when they speak for longer: [the name on the screen, the kind of person]. A voice belongs to the kind
export const CAST = {
  poppy: ['Poppy', 'child'], plum: ['Mrs Plum', 'singer'], pickle: ['Mr Pickle', 'clerk'], penny: ['Penny Pickle', 'child'], cook: ['The cook', 'keeper'], reed: ['Mr Reed', 'elder'], lola: ['Lola', 'singer'], moss: ['Mrs Moss', 'local'], waiter: ['The waiter', null], rudi: ['Rudi', 'sailor'], hatter: ['The hat maker', 'keeper'],
  news: ['Paper boy', 'child'], noodles: ['Noodle seller', 'baker'], tea: ['Tea seller', 'singer'], ice: ['Ice cream seller', 'baker'], balloon: ['Balloon seller', 'elder'], sock: ['Sock seller', 'local'],
};
// the small errands. ask: when he comes near the first time; again: when he comes back too early; end: when it is done; after: one line whenever he passes later
export const ERRANDS = {
  dog: {
    ask: [['poppy', 'Have you seen my dog? He\'s called Captain.'], ['poppy', 'He ran after a pigeon, all the way up to the roofs.'], ['hob', 'Then we\'ll have a look up there.']],
    found: [['dennis', 'There he is! Hello, Captain!'], ['hob', 'Come on, boy. Poppy\'s waiting for you.']],
    end: [['poppy', 'Captain! You came back!'], ['dennis', 'He caught the pigeon, but I think they\'re friends now.']],
    after: [['poppy', 'Captain won\'t go for a walk without his pigeon!']],
  },
  keys: {
    ask: [['plum', 'Hob! Dennis! What a lovely surprise!'], ['plum', 'I\'ve opened a little shop. I only sell houses that nobody has stolen.'], ['plum', 'The Pickles bought their first one today, but they\'ve gone up without the key.'], ['hob', 'We\'ll take it to them. Where are they?'], ['plum', 'On the roof of that tower. You can take the lift, dear.']],
    end: [['pickle', 'Our key! We\'ve been standing out here since breakfast.'], ['penny', 'Can I open the door, Dad? Please?'], ['pickle', 'Go on, then.'], ['dennis', 'I\'ve never seen anybody so happy about a door.']],
    after: [['plum', 'The Pickles rang me up. They\'ve had tea in every room.']],
  },
  soup: {
    ask: [['cook', 'You\'ve got a hoverboard! Are you quick?'], ['cook', 'Old Mr Reed has ordered a bowl of soup. He\'s right down by the sea, and he only eats it hot.'], ['hob', 'How long have we got?'], ['cook', 'About a minute. Off you go!']],
    late: [['dennis', 'It\'s gone cold, Hob. We\'ll have to get another bowl.']], again: [['cook', 'Here\'s a fresh one. Quick, while it\'s hot!']],
    end: [['reed', 'It\'s still steaming! I haven\'t had hot soup in years.'], ['hob', 'Enjoy it, Mr Reed.'], ['reed', 'You didn\'t bring a spoon, did you?']],
    after: [['reed', 'That was the best soup I\'ve ever had.']],
  },
  lights: {
    ask: [['lola', 'I\'m supposed to sing tonight, but all three of my lights have gone out.'], ['lola', 'Nobody will even know I\'m here.'], ['hob', 'Sometimes a light just needs a good knock.']],
    end: [['lola', 'Oh, that\'s so much better! Thank you!'], ['lola', 'Come closer, everybody!'], ['dennis', 'Look at all those people, Hob!']],
    after: [['lola', 'This one\'s for the man with the wrench!']],
  },
  pigeons: {
    ask: [['moss', 'I\'m trying to count the pigeons, but they keep walking about and getting mixed up.'], ['dennis', 'Would it help if they were in the air?'], ['moss', 'Oh, yes! Could you make them fly up for me?']],
    one: [['moss', 'Seven!']], two: [['moss', 'Fourteen!']],
    end: [['moss', 'Twenty-one! That\'s every pigeon on the square.'], ['hob', 'So you\'re finished now?'], ['moss', 'No, tomorrow I\'m counting their feet.']],
    after: [['moss', 'Hello, dear! I\'ve got as far as thirty-eight feet.']],
  },
  beach: {
    ask: [['waiter', 'Excuse me, sir. May I ask you something?'], ['waiter', 'I\'ve been putting little umbrellas in drinks for nine years, and I\'ve never seen a beach.'], ['hob', 'There\'s one at the end of this road. Come with us.']],
    on: [['dennis', 'Not too fast, Hob. He\'s only got one wheel.']],
    end: [['waiter', 'Oh! It\'s so much bigger than a glass of water.'], ['dennis', 'Are you going to swim?'], ['waiter', 'No, sir. I\'m going to sit down.']],
    after: [['waiter', 'Would you bring me a drink, please? With a little umbrella.']],
  },
  jump: {
    ask: [['rudi', 'I\'ve built a ramp, so that I can jump right over the canal.'], ['hob', 'Does it work?'], ['rudi', 'I don\'t know yet. I\'m too scared to try it.'], ['dennis', 'We could try it for you!']],
    again: [['rudi', 'That was close! Try it a bit faster.']],
    end: [['rudi', 'You did it! You flew right over!'], ['hob', 'It\'s a very good ramp.'], ['rudi', 'Right. Now it\'s my turn!']],
    after: [['rudi', 'I can\'t stop! I mean, I don\'t want to!']],
  },
  hat: {
    ask: [['hatter', 'I\'ve made a hat for every cat in the city, but Duchess still hasn\'t got hers.'], ['hatter', 'She runs away as soon as anybody runs up to her.'], ['hob', 'Then we\'ll go very slowly.']],
    again: [['dennis', 'That was too fast. She\'s gone round the corner.']],
    end: [['hob', 'There you are, Duchess. Very smart.'], ['dennis', 'She\'s purring! Or is that me?']],
    after: [['hatter', 'Now all the dogs want one!']],
  },
};
// who sells things: call as he comes near, sold when he has bought, more the second time. cost in washers
export const SELLERS = {
  noodles: { cost: 20, call: [['noodles', 'Hot noodles! They\'re longer than you are!']], sold: [['noodles', 'There you go. You\'ll feel better straight away.']] },
  tea: { cost: 60, call: [['tea', 'Bubble tea! It wakes everything up!']], sold: [['dennis', 'Hob, even the tacker\'s had some!']] },
  ice: { cost: 15, call: [['ice', 'Ice cream! I\'ve got two flavours, cold and very cold!']], sold: [['hob', 'That really is very cold.']] },
  balloon: { cost: 30, call: [['balloon', 'Would your little friend like a balloon?'], ['dennis', 'Can we, Hob? Please?']], sold: [['dennis', 'I\'ve got a balloon!']] },
  sock: { cost: 5, call: [['sock', 'Get your lovely sock here! Only five washers!']], sold: [['hob', 'Where\'s the other one?'], ['sock', 'The other one costs five hundred.']], more: [['dennis', 'Two socks! Now all I need is feet.']] },
  news: { cost: 5, call: [['news', 'Read all about it! Everything that happened today!']] },
};
// what the paper says: about an errand he has not done yet, and it shows him where
export const PAPER = {
  dog: 'Dog chases pigeon over the roofs! His owner is very worried.', keys: 'New shop sells houses that nobody has stolen!', soup: 'Hungry man by the sea still waiting for his soup!', lights: 'Singer left standing in the dark!', pigeons: 'Nobody knows how many pigeons there are!',
  beach: 'Waiter would like a day off after nine years!', jump: 'Man builds ramp, but is too scared to use it!', hat: 'One cat in the city still has no hat!', none: 'There\'s no news today. Everybody\'s happy.',
};
// every line, for the voices: [who, text, where]
export const lines = () => { const O = []; HEARD.forEach((h, i) => h.L.forEach(l => O.push([...l, 'heard' + i + '_' + h.at]))); HAIL.forEach((h, i) => h.filter(Array.isArray).forEach(l => O.push([...l, 'hail' + i]))); for (const [id, q] of Object.entries(ERRANDS)) for (const k in q) q[k].forEach(l => O.push([...l, id + '_' + k])); for (const [id, q] of Object.entries(SELLERS)) for (const k of ['call', 'sold', 'more']) (q[k] || []).forEach(l => O.push([...l, id + '_' + k])); for (const k in PAPER) O.push(['news', PAPER[k], 'paper_' + k]); return O; };
