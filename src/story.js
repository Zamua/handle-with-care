// Everything anybody says. Rules for the lines are in DESIGN.md. Every line has a name of its own, so a voice can be put to it later: scene.number
export const WHO = { hob: ['Hob', 0, 300], dennis: ['Dennis', 1, 520], nan: ['Nan', 2, 430], stowe: ['Gordon Stowe', 3, 210], foreman: ['The Foreman', 4, 110], tannoy: ['Loudspeaker', 3, 230], oakley: ['Mrs Oakley', 2, 460] };
// while you play: [who, what]
export const TALK = {
  gate: [['dennis', 'There\'s a motor in the back. Jump, then jump again and I\'ll do the second one.'], ['hob', 'What\'s it run on?'], ['dennis', 'I had some of your tea.']],
  lane: [['hob', 'They\'re taking Mrs Oakley\'s standard lamp.'], ['hob', 'Oi! That\'s my tacker!']],
  block: [['hob', 'They\'ve parked across the lane. We can go up by Mr Finch\'s balcony.'], ['dennis', 'Will he mind?'], ['hob', 'He\'ll shout.']],
  market: [['nan', 'Is that Hob? You\'re thin. There\'s men in overalls all over my market and one of them\'s been rude about the fish. Here, borrow this. It\'s for the shutters but it\'ll do.']],
  shutter: [['nan', 'Lovely. Now the shutter\'s jammed. It\'s the big bolt wants turning, with that thing you hit people with. I\'d do it myself but I\'m in a machine.']],
  cable: [['dennis', 'The sign says the next car isn\'t for...']],
  pier1: [['tannoy', 'Would whoever is hitting my staff please stop. Derek, have you told them? Well, go and tell them.']],
  gap: [['hob', 'There\'s a ring on that crane. I can get the crank round it.'], ['dennis', 'My label says not to be swung.']],
  cause: [['hob', 'Tide took the middle out in the spring. The council were going to send somebody.']],
  light: [['nan', 'That\'s the big crane they\'ve got up there, he was at my wedding, he did a speech. Watch his hook.']],
  phase1: [['foreman', 'That was a new boom. That comes out of somebody\'s wages.']],
  phase2: [['foreman', 'I was going to have my lunch.']],
  hot: [['dennis', 'He\'s opened his vents. Aim underneath, where it\'s orange.']],
  solder: [['nan', 'Is that solder? Bring it here, I can do things with solder.']],
  low: [['dennis', 'Soup. Now, please.']],
  boom: [['dennis', 'The red ones are a sort of cousin of mine.']],
  wet: [['hob', 'My sandwich was in that pocket!'], ['dennis', 'It still is.']],
  box: [['hob', 'That nearly had my foot off!'], ['dennis', 'Four metres.'], ['hob', 'It felt closer.']],
  roofmen: [['hob', 'Get down off there, you\'ll hurt yourself!'], ['dennis', 'You\'re shooting at him.']],
  ladder: [['hob', 'That\'s for my ladder!'], ['dennis', 'He hasn\'t got your ladder.'], ['hob', 'Well, somebody has.']],
  idle: [['dennis', 'Do you have ears? I\'ve been looking.'], ['hob', 'Mind your own business.']], idle2: [['hob', 'I left the kettle on.'], ['dennis', 'The roof\'s off. It\'ll be fine.']], idle3: [['hob', 'Are you leaking?'], ['dennis', 'That\'s the soup.']],
};
// the scenes. A step: say [who, what], or t seconds; cam: from, to where it looks, how wide, and where it drifts to; go: what happens then
// the words of scenes that are films (src/film.js). A line's name for a voice is scene.number, counted from 0
export const LINES = {
  intro: [['stowe', 'Good evening, Low Tilly! What a charming little place. Derek, wrap it.', 1.45], ['dennis', 'Excuse me? Hello? Should I be this close to the edge?', 1.15], ['oakley', 'It says I owe for storage. Storage of what? I\'ve got one cupboard!', 1.15], ['hob', 'Put it under the kettle. That\'s where mine is.'], ['oakley', 'And they\'re coming in the morning, and I haven\'t even hoovered the...', 1.1], ['dennis', 'Nine. Eight. Seven.'], ['dennis', 'Seven.'], ['hob', 'Go on, then.'], ['dennis', 'I\'m so sorry, it\'s my first time.', 1.15], ['hob', 'You came through my roof.'], ['dennis', 'I\'m here to knock down the street. It\'s meant to be empty.', 1.15], ['hob', 'I live here.'], ['dennis', 'They said nobody would be in. I\'d rather not, if it\'s all the same to you.', 1.2], ['hob', 'Well, have a seat. I\'ve just put the kettle on.'], ['tannoy', 'Good morning! Don\'t lift a finger. We\'re taking everything.', 1.45], ['oakley', 'Hob. That\'s my house.'], ['hob', 'I\'ll get it back.'], ['dennis', 'The Foreman works the beam. He\'s up at the lighthouse. He\'s quite big, I should warn you.', 1.15], ['hob', 'Won\'t they miss you?'], ['dennis', 'I don\'t think anyone\'s noticed.', 1.2], ['hob', 'Get on, then.']],
  boss: [['foreman', 'You can\'t be in here without a hard hat.'], ['hob', 'I\'ve come about the lighthouse.'], ['foreman', 'Everybody\'s come about something. Have you got a form?'], ['dennis', 'Good morning. I\'m a bomb.']],
  ending: [['foreman', 'That\'s me on my break.'], ['hob', 'They\'ve left the light on.'], ['stowe', 'And that\'s the lighthouse. Derek, what\'s after this? The one with the trees?'], ['stowe', 'That can\'t be right. Do it again. I had a small breakfast.'], ['stowe', 'Oh, hello. We\'re closed.'], ['hob', 'It turns over and then it dies.'], ['dennis', 'What does it need?'], ['hob', 'A motor.'], ['dennis', 'I\'m demolition, though.']],
};
export const TIPS = { move: ['W A S D', 'Run'], jump: ['Space', 'Jump twice'], glide: ['Hold Space', 'Glide'], crank: ['F', 'Crank'], fire: ['Click', 'Fire'], wheel: ['Tab', 'Weapons'], high: ['Shift + Space', 'High jump'], strafe: ['Right click', 'Aim'], throw: ['R', 'Throw the crank'], push: ['W A S D', 'Push'], swing: ['Space, hold E', 'Swing'] };
