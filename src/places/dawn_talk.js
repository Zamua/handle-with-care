// What people say to each other while their houses come home, and what they call out to Hob. How it is used: quay_talk.js
export const HEARD = [
  { at: 'front', L: [['keeper', 'Is that your house up there?'], ['sailor', 'No, mine\'s the one behind it, with the bath hanging out.'], ['keeper', 'It\'s a lovely bath.']],
    then: [['keeper', 'Is everything still in your house?'], ['sailor', 'Everything but the bath. That landed in my neighbour\'s garden.'], ['keeper', 'What does your neighbour say?'], ['sailor', 'She says the water\'s lovely.']] },
  { at: 'front', L: [['fisher', 'Why are you wearing a saucepan on your head?'], ['clerk', 'Because there are houses falling out of the sky.'], ['fisher', 'Have you got another saucepan?']],
    then: [['fisher', 'Mr Stowe carried my shopping home for me today.'], ['clerk', 'The man who stole your house?'], ['fisher', 'Yes. He said sorry on every single step.']] },
  { at: 'front', L: [['child', 'Our house is coming down! Can we live in the sky for a bit longer?'], ['elder', 'No, your breakfast is down here.']],
    then: [['child', 'Can we live in the sky again one day?'], ['elder', 'Not until you\'ve tidied your room down here.']] },
  { at: 'front', L: [['baker', 'I\'ve been baking since three o\'clock. How many people are coming home?'], ['local', 'All of them.'], ['baker', 'I\'ll put another tray in.']],
    then: [['baker', 'I baked rolls for the whole town, and they were gone in ten minutes.'], ['local', 'Did you get one yourself?'], ['baker', 'No, I had toast.']] },
  { at: 'front', L: [['fisher', 'Those three little islands never used to be that close.'], ['clerk', 'Islands don\'t move.'], ['fisher', 'They do now. It began the night the lighthouse was taken.']] },
  // on the piers: whoever listens hears that something is out there (CALLS in when.js: never again once he has met her)
  { at: 'pier', L: [['child', 'I rowed past those three little islands, and one of them sneezed!'], ['fisher', 'Islands can\'t sneeze.'], ['child', 'Then why am I all wet?']] },
  { at: 'pier', L: [['fisher', 'My grandad waved to Big Tilly every single night.'], ['sailor', 'Who\'s Big Tilly?'], ['fisher', 'He never told me. He just waved at those three little islands.']] },
  { at: 'pier', L: [['sailor', 'Did you hear that deep rumbling last night?'], ['fisher', 'Yes, I thought it was your tummy.'], ['sailor', 'No, it came from the three little islands.']] },
  { at: 'first', L: [['local', 'My street has come back, but the houses are in the wrong order.'], ['singer', 'Do you mind?'], ['local', 'Not at all. I\'ve always wanted to live on the corner.']] },
  { at: 'first', L: [['clerk', 'I left the house for five minutes, and somebody took it.'], ['keeper', 'When was that?'], ['clerk', 'In March.']],
    then: [['clerk', 'I\'ve got my house back, and Mr Stowe left a letter in it.'], ['keeper', 'What does it say?'], ['clerk', 'That he\'s very sorry, and that he\'s mended my roof.']] },
  { at: 'second', L: [['elder', 'I\'ve swept the whole front garden, so it\'s all ready.'], ['fisher', 'But there isn\'t a house in it.'], ['elder', 'Not yet. It\'ll be here any minute.']],
    then: [['elder', 'My house is back, and it landed right in the middle of my garden.'], ['fisher', 'That\'s good, isn\'t it?'], ['elder', 'Yes, but that\'s where my tulips were.']] },
  { at: 'second', L: [['child', 'Will my goldfish still know me?'], ['baker', 'Of course it will. Just wave.'], ['child', 'And what if it waves back?']],
    then: [['child', 'My goldfish still knows me!'], ['baker', 'How can you tell?'], ['child', 'I waved, and it came straight to the glass.']] },
  { at: 'second', L: [['sailor', 'Those big robots are helping us now.'], ['local', 'I know. One of them said good morning to me.'], ['sailor', 'What did you say?'], ['local', 'I said it was still night, and he said sorry.']],
    then: [['sailor', 'The Foreman wants to fight Hob again.'], ['local', 'Is he still cross with him?'], ['sailor', 'No, he just enjoyed it so much the first time.']] },
  { at: 'third', L: [['singer', 'It\'s getting light already. Shall I sing something for the sunrise?'], ['clerk', 'Let\'s not frighten it.']],
    then: [['singer', 'I sang for the sunrise this morning.'], ['clerk', 'I know, and so does the whole street.']] },
  { at: 'third', L: [['elder', 'From up here I can count them all. Forty-one, forty-two...'], ['child', 'Forty-seven!'], ['elder', 'Now I\'ll have to start again.']],
    then: [['elder', 'There were forty-seven houses, and every single one is back.'], ['child', 'But I\'ve counted forty-eight!'], ['elder', 'Then somebody has brought one too many.']] },
  { at: 'market', L: [['keeper', 'That\'s the best stack of houses I\'ve ever seen.'], ['fisher', 'How will I get into mine? It\'s right at the top.'], ['keeper', 'Have you tried the neighbour\'s stairs?']] },
];
export const HAIL = [[['local', 'Hello, Hob! Over here!']], [['child', 'Hob! I can see our house!']], [['elder', 'Careful, dear, there\'s one coming down behind you!']], [['baker', 'There\'ll be rolls for everybody!']], [['sailor', 'Up there, Hob! It\'s the lighthouse!']], [['clerk', 'Is it nearly over?'], ['keeper', 'Very nearly.']], [['fisher', 'Hob! Something out by those three little islands keeps pulling on my line!'], { by: 'line', far: 11 }],
  [['child', 'Good morning, Dennis!'], ['dennis', 'Good morning!'], { then: 1 }], [['baker', 'Hob! I\'ve kept a warm roll for you!'], { then: 1 }], [['elder', 'Thank you for bringing my house home, dear!'], { then: 1 }], [['sailor', 'Where are you flying to today, Hob?'], { then: 1 }]];
export const HOORAY = [['child', 'Hooray for Hob!'], ['local', 'That\'s my front door! It\'s home!'], ['singer', 'Welcome home, everybody!']];
