// What the people of Pell Quay say to each other as Hob walks past, and what they call out to him. at: where in town it is said (the areas in quay_people.js).
// The names are kinds of people (src/gfx/folk.js); a voice belongs to the name and the text. Every talk is heard once in a game. then: what the same two say instead once this place is done; a call with { then: 1 } is only for that time
export const HEARD = [
  // the lane by Hob's house
  { at: 'lane', L: [['sailor', 'Have you seen the size of that ship?'], ['fisher', 'It\'s the biggest one I\'ve ever seen.'], ['sailor', 'I wonder where he parks it.']],
    then: [['sailor', 'That big ship has taken our lighthouse!'], ['fisher', 'So how do you find your way home at night?'], ['sailor', 'My wife stands on the pier and shouts.']] },
  // the harbor front
  { at: 'front', L: [['fisher', 'I caught a fish as big as me yesterday.'], ['keeper', 'What did you do with it?'], ['fisher', 'I let it go. It was stronger than me.']] },
  { at: 'front', L: [['clerk', 'How much is this fish?'], ['keeper', 'Three washers.'], ['clerk', 'And without the smell?'], ['keeper', 'Four, because then I\'d have to wash it.']] },
  { at: 'front', L: [['sailor', 'Have you caught anything today?'], ['fisher', 'Only a boot.'], ['sailor', 'That\'s better than nothing.'], ['fisher', 'It\'s my own boot. I caught my foot.']] },
  { at: 'front', L: [['baker', 'A gull stole my sandwich.'], ['sailor', 'Did you chase it?'], ['baker', 'It came back and took my crisps as well!']] },
  { at: 'front', L: [['child', 'I\'m going to be a pirate when I grow up.'], ['sailor', 'And what does your mum say?'], ['child', 'She says I have to be back in time for tea.']] },
  { at: 'front', L: [['elder', 'I\'ve come down here every morning for sixty years.'], ['clerk', 'You must really love the sea.'], ['elder', 'I\'m waiting for the ferry.']] },
  { at: 'front', L: [['keeper', 'Those robots took all my ice.'], ['local', 'What do robots want with ice?'], ['keeper', 'I don\'t know, but two of them have slipped over already.']] },
  { at: 'front', L: [['singer', 'Did you like my song?'], ['elder', 'I liked the end best.'], ['singer', 'Oh, thank you! Which part of the end?'], ['elder', 'When you stopped.']] },
  // the first street, on the way over the roofs
  { at: 'first', L: [['local', 'Something fell through Hob\'s roof last night.'], ['baker', 'What was it?'], ['local', 'A bomb. He made it a cup of tea.']],
    then: [['local', 'Hob\'s old van flew right over my house!'], ['baker', 'But that van hasn\'t worked in years.'], ['local', 'It works now. It knocked my chimney off.']] },
  { at: 'first', L: [['sailor', 'I\'ve locked my front door, so nobody can steal my house.'], ['keeper', 'But they\'re taking the whole house.'], ['sailor', 'Yes, but they won\'t be able to get in.']],
    then: [['sailor', 'Those robots never even tried to steal my house.'], ['keeper', 'Then you were lucky!'], ['sailor', 'I know, but I thought it was a nice house.']] },
  { at: 'first', L: [['singer', 'They took my house this morning!'], ['clerk', 'That\'s terrible! What did you do?'], ['singer', 'I went to my sister\'s. She\'s got a nicer kitchen.']],
    then: [['singer', 'I\'m still staying at my sister\'s.'], ['clerk', 'Don\'t you miss your own house?'], ['singer', 'Only when she sings.']] },
  { at: 'first', L: [['keeper', 'Hob mended my toaster last week.'], ['fisher', 'Does it work now?'], ['keeper', 'It works so well that my toast landed next door.']] },
  { at: 'first', L: [['child', 'Can I have another bun?'], ['baker', 'You\'ve had three already.'], ['child', 'But that was this morning.'], ['baker', 'It\'s still this morning.']] },
  { at: 'first', L: [['clerk', 'The lane is blocked, so I came home over the roofs.'], ['elder', 'Wasn\'t that dangerous?'], ['clerk', 'Not at all. I met three of my neighbours.']] },
  // the second street
  { at: 'second', L: [['elder', 'The house next door went up into the sky this morning.'], ['local', 'You must be very upset.'], ['elder', 'Well, I can see the sea now.']],
    then: [['elder', 'The house next door is still gone.'], ['local', 'Do you miss your neighbours?'], ['elder', 'Yes, but I don\'t miss their trumpet.']] },
  { at: 'second', L: [['baker', 'I\'ve been up those stairs four times today.'], ['elder', 'Did you forget something?'], ['baker', 'Yes, and I keep forgetting what it is.']] },
  { at: 'second', L: [['child', 'I\'ve counted all the stairs!'], ['keeper', 'How many are there?'], ['child', 'More than I can count.']] },
  { at: 'second', L: [['fisher', 'My brother snores so loudly that ships think he\'s the foghorn.'], ['singer', 'Can\'t you wake him up?'], ['fisher', 'Not when it\'s foggy. The ships need him.']] },
  { at: 'second', L: [['clerk', 'Mr Stowe wrote to say that my house belongs to him now.'], ['sailor', 'What did you write back?'], ['clerk', 'That the roof leaks, and he should hurry up and fix it.']] },
  { at: 'second', L: [['keeper', 'My cat came home at last, and it brought me a present.'], ['local', 'That\'s sweet. What was it?'], ['keeper', 'Another cat.']] },
  // the third street and the bell tower
  { at: 'third', L: [['clerk', 'The clock on the bell tower is five minutes slow.'], ['elder', 'Why does nobody put it right?'], ['clerk', 'Because then I\'d have to get up five minutes earlier.']] },
  { at: 'third', L: [['child', 'How old are you?'], ['elder', 'I\'m a hundred and four.'], ['child', 'Wow! Were you ever small?']] },
  { at: 'third', L: [['sailor', 'You can see the whole town from up here.'], ['baker', 'Can you see my shop?'], ['sailor', 'Yes, and there\'s a long queue outside it.'], ['baker', 'Oh dear, I\'d better go and open it!']] },
  { at: 'third', L: [['fisher', 'Why do you live all the way up here?'], ['clerk', 'My sister can\'t stand stairs.'], ['fisher', 'But then she never visits you.'], ['clerk', 'Yes, it\'s lovely and quiet up here.']] },
  { at: 'third', L: [['local', 'Which of those houses in the sky is yours?'], ['singer', 'The one with the washing still out.'], ['local', 'At least it\'ll dry quickly.']],
    then: [['local', 'Has your house come back yet?'], ['singer', 'No, it flew away with that ship.'], ['local', 'Don\'t worry, Hob\'s going after it.']] },
  { at: 'third', L: [['child', 'What happens when the bell rings?'], ['sailor', 'Everybody goes home for lunch.'], ['child', 'Can I ring it now?']] },
  // the market, once the robots are gone
  { at: 'market', L: [['clerk', 'I\'d like half a melon, please.'], ['keeper', 'Which half?'], ['clerk', 'Whichever is bigger.']] },
  { at: 'market', L: [['elder', 'Did you bake these buns today?'], ['baker', 'Yes, this morning.'], ['elder', 'And those ones?'], ['baker', 'I baked those on a different morning.']] },
];
// called out to him by one person, now and then. A second line is somebody answering
export const HAIL = [
  [['baker', 'Good morning, Hob! I\'ve saved you a bun.']],
  [['keeper', 'Hob! My kettle\'s broken again!']],
  [['fisher', 'Hob! If you see my house up there, could you turn the oven off?']],
  [['child', 'Hello, bomb!'], ['dennis', 'Hello!']],
  [['clerk', 'There\'s a hole in your roof, Hob!']],
  [['singer', 'Good luck, Hob! I\'m writing a song about you.']],
  [['sailor', 'Go and get Mrs Oakley\'s house back, Hob!']],
  [['elder', 'Is he heavy, dear?'], ['dennis', 'No, I\'m only little!']],
  [['local', 'You\'re going the right way, Hob. Just keep climbing!'], 'first'],
  [['child', 'Can I have a go with your wrench?']],
  [['sailor', 'Hob! Have you found our lighthouse yet?'], { then: 1 }],
];
// when he has won a fight and they saw it
export const HOORAY = [['sailor', 'Well done, Hob!'], ['keeper', 'That\'ll teach them!'], ['child', 'Do it again!']];
