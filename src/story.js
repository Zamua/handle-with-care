// Everything anybody says. Rules for the lines are in DESIGN.md. Every line has a name of its own, so a voice can be put to it later: scene.number
export const WHO = { hob: ['Hob', 0, 300], dennis: ['Dennis', 1, 520], nan: ['Nan', 2, 430], stowe: ['Gordon Stowe', 3, 210], foreman: ['The Foreman', 4, 110], tannoy: ['Loudspeaker', 3, 230], oakley: ['Mrs Oakley', 2, 460] };
// while you play: [who, what]
export const TALK = {
  gate: [['dennis', 'I\'ve got a rocket motor! Jump, then jump again, and I\'ll give you a push.'], ['hob', 'What does it run on?'], ['dennis', 'Tea.']],
  lane: [['hob', 'They\'re nicking the whole street.'], ['hob', 'Oi! That\'s my tacker!']],
  block: [['hob', 'They\'ve blocked the lane, so we\'ll go over the roofs.'], ['dennis', 'Won\'t people mind?'], ['hob', 'They\'ve got bigger problems.']],
  shutter: [['nan', 'Well done, love! Now the gate\'s stuck, so turn that big bolt with your wrench. I\'d do it myself, but I\'m in a vending machine.']],
  cable: [['dennis', 'If we\'re sliding down that, you\'d better jump over anything in the way!']],
  pier1: [['tannoy', 'Somebody is hitting my robots! Derek, tell them to stop.']],
  gap: [['hob', 'Let\'s swing from that ring on the crane.'], ['dennis', 'My label says do not swing.']],
  cause: [['hob', 'The middle\'s gone, so we\'ll hop across on the floats.']],
  light: [['nan', 'That\'s the Foreman up ahead, love, the one who\'s taking all the houses. Be careful, he\'s enormous!']],
  phase1: [['foreman', 'Oi! I stole that house fair and square!']],
  phase2: [['foreman', 'Now you\'ve made me miss my lunch!']],
  hot: [['dennis', 'He\'s overheating! Aim underneath, where it\'s orange!']],
  solder: [['nan', 'Is that solder? Bring it here, love, and I\'ll make your weapons better.']],
  low: [['dennis', 'You\'re badly hurt, we need to find some soup!']],
  boom: [['dennis', 'Careful, the red ones explode. They\'re my cousins.']],
  wet: [['hob', 'My sandwich was in that pocket!'], ['dennis', 'It still is.']],
  box: [['hob', 'That nearly squashed me!'], ['dennis', 'It missed by miles.']],
  roofmen: [['hob', 'Get down off there, you\'ll hurt yourself!'], ['dennis', 'You\'re shooting at him.']],
  ladder: [['hob', 'That\'s for Mrs Oakley\'s house!'], ['dennis', 'Careful, it\'s still on his back!']],
  idle: [['dennis', 'Do you have ears? I\'ve been looking for them.'], ['hob', 'Mind your own business.']], idle2: [['hob', 'I left the kettle on.'], ['dennis', 'There\'s a hole in the roof, so the rain will put it out.']], idle3: [['hob', 'Are you ticking?'], ['dennis', 'Only when I\'m hungry.']],
};
// the scenes. A step: say [who, what], or t seconds; cam: from, to where it looks, how wide, and where it drifts to; go: what happens then
// the words of scenes that are films (src/film.js). A line's name for a voice is scene.number, counted from 0
export const LINES = {
  intro: [['stowe', 'Good evening, Low Tilly! What a charming little place. Derek, pack it up.', 1.45], ['dennis', 'Excuse me? Hello? Should I be this close to the edge?', 1.15], ['oakley', 'It says I owe money for storage, but I\'ve only got one cupboard!', 1.15], ['hob', 'Put it under the kettle with mine.'], ['oakley', 'If I don\'t pay, they\'ll take my house in the morning! And I haven\'t even hoovered the...', 1.1], ['dennis', 'Nine. Eight. Seven.'], ['dennis', 'Seven.'], ['hob', 'Go on, then.'], ['dennis', 'I\'m so sorry, I\'m meant to explode but I think I\'m stuck.', 1.15], ['hob', 'You came through my roof.'], ['dennis', 'I\'m here to knock down the street, but it\'s meant to be empty.', 1.15], ['hob', 'I live here.'], ['dennis', 'They told me nobody lived here, and I don\'t want to blow up your house.', 1.2], ['hob', 'Well, have a seat. I\'ve just put the kettle on.'], ['tannoy', 'Good morning! Don\'t lift a finger, we\'re taking everything.', 1.45], ['oakley', 'Hob. That\'s my house.'], ['hob', 'I\'ll get it back.'], ['dennis', 'The Foreman works the beam, up at the lighthouse. He\'s quite big, I should warn you.', 1.15], ['hob', 'Won\'t they miss you?'], ['dennis', 'I don\'t think anyone\'s noticed.', 1.2], ['hob', 'Get on, then.']],
  market: [['nan', 'Hob! It\'s Nan, in the machine! Those robots are wrecking my market. Here, love, throw some paint at them!']],
  boss: [['foreman', 'You can\'t be in here without a hard hat.'], ['hob', 'I want Mrs Oakley\'s house back.'], ['foreman', 'Get in line, everybody wants their house back.'], ['dennis', 'Good morning. I\'m a bomb.']],
  ending: [['foreman', 'Mr Stowe is going to hear about this!'], ['hob', 'We got the house back, but now they\'ve taken the lighthouse.'], ['stowe', 'That\'s the lighthouse and the bakery done. Derek, we\'ll take the big trees next!'], ['stowe', 'That can\'t be my size, I only had a small breakfast. Measure me again!'], ['stowe', 'Oh, hello. We\'re closed.'], ['hob', 'We have to follow that ship, but my van hasn\'t worked in years.'], ['dennis', 'What does it need?'], ['hob', 'A new motor.'], ['dennis', 'Why are you looking at me?'], ['dennis', 'I\'ve never been a van before!']],
};
export const TIPS = { move: ['W A S D', 'Run'], jump: ['Space', 'Jump twice'], glide: ['Hold Space', 'Glide'], crank: ['F', 'Wrench'], fire: ['Click', 'Fire'], wheel: ['Tab', 'Weapons'], high: ['Shift + Space', 'High jump'], strafe: ['Right click', 'Aim'], throw: ['R', 'Throw the wrench'], push: ['W A S D', 'Push'], swing: ['Space, hold E', 'Swing'] };
