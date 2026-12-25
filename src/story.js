// Everything anybody says. Rules for the lines are in DESIGN.md. Every line has a name of its own, so a voice can be put to it later: scene.number
export const WHO = { hob: ['Hob', 0, 300], dennis: ['Dennis', 1, 520], nan: ['Nan', 2, 430], stowe: ['Gordon Stowe', 3, 210], foreman: ['The Foreman', 4, 110], tannoy: ['Loudspeaker', 3, 230] };
// while you play: [who, what]
export const TALK = {
  gate: [['dennis', 'There\'s a motor in the back. Jump, then jump again and I\'ll do the second one.'], ['hob', 'What\'s it run on?'], ['dennis', 'I had some of your tea.']],
  lane: [['hob', 'They\'re taking Mrs Oakley\'s standard lamp.'], ['hob', 'Oi! That\'s my tacker!']],
  block: [['hob', 'They\'ve parked across the lane. We can go up by Mr Finch\'s balcony.'], ['dennis', 'Will he mind?'], ['hob', 'He\'ll shout.']],
  market: [['nan', 'Is that Hob? You\'re thin. There\'s men in overalls all over my market and one of them\'s been rude about the fish. Here, borrow this. It\'s for the shutters but it\'ll do.']],
  shutter: [['nan', 'Lovely. Now the shutter\'s jammed, it\'s the red wheel you want, I\'d do it myself but I\'m in a machine.']],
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
export const SCENES = {
  intro: [
    { go: 'night', cam: [[-74, 10.4, 30.5], [-81, 11.6, 45], 52, [-75.4, 10.6, 32], [-81, 11.0, 45]], t: 2.6 }, { go: 'fall', cam: [[-75.4, 10.6, 32], [-81, 15.5, 46], 55, [-76, 10.6, 32.6], [-81, 11, 45.5]], t: 2.5 },
    { go: 'lie', cam: [[-79.4, 8.7, 35.2], [-81.5, 8.7, 38.6], 40, [-79.9, 8.7, 35.8], [-81.5, 8.6, 38.6]], say: ['dennis', 'Nine. Eight. Seven.'] }, { go: 'come', cam: [[-84.6, 9.3, 35.4], [-81.2, 8.8, 39.4], 46, [-84.2, 9.3, 35.6], [-81.2, 8.8, 39.4]], t: 2.6 },
    { cam: [[-80.1, 8.62, 36.5], [-81.62, 8.52, 38.7], 28], say: ['dennis', 'Seven.'] }, { cam: [[-81.0, 9.0, 37.0], [-80.7, 9.25, 40.2], 38], face: 'wide', say: ['hob', 'You\'ve said that one.'] }, { cam: [[-80.1, 8.62, 36.5], [-81.62, 8.52, 38.7], 28], say: ['dennis', 'It appears to be stuck.'] }, { cam: [[-81.0, 9.0, 37.0], [-80.7, 9.25, 40.2], 38], face: 'angry', say: ['hob', 'That was my roof.'] }, { cam: [[-84.2, 9.2, 36.2], [-81.2, 8.9, 39.2], 44, [-84.6, 9.4, 35.8], [-81.2, 9, 39.4]], say: ['dennis', 'I\'m very sorry about the roof. I was meant for the whole street.'] }, { say: ['hob', 'Kettle\'s on. Mind the step.'] },
    { go: 'day', cam: [[-60, 17, 62], [-78, 14, 0], 58, [-62, 18, 58], [-78, 15, -10]], card: ['Pell Quay', 'Low Tilly'], t: 3.4 }, { go: 'tannoy', cam: [[-62, 18, 58], [-74, 24, -40], 56, [-64, 18, 54], [-74, 27, -40]], say: ['tannoy', 'Good morning, Pell Quay. Gordon Stowe, Stowe Self Storage. Would the owner of a yellow van please move it. You\'re blocking the lorry.'] }, { go: 'lift', say: ['tannoy', 'Everybody else, leave everything where it is. We\'re taking the lot.'], cam: [[-56, 13, 22], [-61, 20, -34], 50, [-56, 13, 24], [-60, 32, -34]] }, { say: ['tannoy', 'No, the blue ones go at the back. Is this still on?'] },
    { go: 'pair', cam: [[-80.2, 9.1, 34.6], [-81.5, 9.0, 38.5], 40, [-80.5, 9.1, 34.9], [-81.5, 9.0, 38.5]], face: 'wide', say: ['hob', 'That\'s Mrs Oakley\'s house. She\'s got my ladder in there.'] }, { cam: [[-83.2, 9.2, 40.6], [-81.5, 8.85, 38.4], 40], say: ['dennis', 'I could still go off, by the way.'] }, { cam: [[-80.2, 9.1, 34.6], [-81.5, 9.0, 38.5], 40], act: ['spin', 1.4], say: ['hob', 'Get on.'] } ],
  shutter: [ { cam: [[-65, 13.0, -59.5], [-54.5, 13.4, -58], 56, [-64, 13.2, -59.2], [-54.5, 13.6, -58]], t: 1.6 }, { cam: [[-58, 12.4, -57], [-44, 16.5, -58], 55, [-57, 12.6, -57.4], [-42, 17, -58]], t: 1.4 } ],
  boss: [
    { go: 'boss', cam: [[70, 8.2, 41], [78, 13, 56], 56, [71.4, 8.0, 42.4], [78, 11.5, 53]], t: 2.4 }, { cam: [[80.6, 10.2, 43.4], [78, 12.0, 52], 50], say: ['foreman', 'You can\'t be in here without a hard hat.'] }, { cam: [[76.4, 7.6, 46.2], [77.4, 7.2, 42.5], 42], say: ['hob', 'I\'ve come about the lighthouse.'] }, { cam: [[76.4, 9.0, 45.6], [78, 12.4, 52], 44], say: ['foreman', 'Everybody\'s come about something. Have you got a form?'] }, { go: 'turnback', cam: [[78.9, 7.5, 40.6], [77.6, 7.0, 43], 40], say: ['dennis', 'Good morning. I\'m a bomb.'] }, { go: 'roar', cam: [[72, 7.6, 40.5], [78, 11, 52], 60, [71, 7.6, 39.5], [78, 11, 52]], card: ['The Foreman', 'Acting Site Manager'], t: 2.2 } ],
  ending: [
    { go: 'after', cam: [[73, 8.6, 44], [78, 8, 52], 52, [73.6, 8.4, 44.6], [78, 8, 52]], say: ['foreman', 'That\'s me on my break.'] }, { go: 'tower', cam: [[70, 8, 40], [78, 20, 63], 58, [69, 8, 38.5], [78, 34, 63]], t: 3.6 }, { cam: [[78.3, 7.35, 47.0], [77, 7.25, 44.6], 40], face: 'sad', say: ['hob', 'They\'ve left the light on.'] }, { go: 'stowe', cam: [[70.8, 7.9, 47.4], [69.4, 7.3, 51.5], 40, [71.0, 7.8, 47.8], [69.4, 7.35, 51.5]], say: ['stowe', 'And that\'s the lighthouse. Derek, what\'s after this? The one with the trees?'] }, { go: 'measure', cam: [[67.6, 6.9, 49.6], [69.4, 7.5, 51.6], 40, [67.8, 6.8, 49.8], [69.4, 7.5, 51.6]], say: ['stowe', 'That can\'t be right. Do it again. I had a small breakfast.'] }, { cam: [[70.8, 7.9, 47.4], [69.4, 7.3, 51.5], 40], say: ['stowe', 'Oh, hello. We\'re closed.'] }, { go: 'stoweup', cam: [[72, 7.4, 46], [69.6, 9, 52], 56, [72.4, 7.4, 45.6], [69.6, 22, 54]], t: 2.8 },
    { go: 'van', cam: [[-77.2, 9.5, 37.6], [-73.2, 8.9, 41.4], 46], t: .9 }, { say: ['hob', 'It turns over and then it dies.'] }, { cam: [[-75.4, 9.0, 41.0], [-73.5, 8.85, 40.1], 44], say: ['dennis', 'What does it need?'] }, { say: ['hob', 'A motor.'] }, { cam: [[-74.9, 9.2, 37.4], [-73.5, 8.85, 40.4], 40], say: ['dennis', 'I\'m demolition, though.'] }, { go: 'fly', cam: [[-64, 9.4, 36], [-72, 10, 42], 60, [-66, 9.4, 30], [-70, 40, 10]], t: 3.8 } ],
};
export const TIPS = { move: ['W A S D', 'Run'], jump: ['Space', 'Jump twice'], glide: ['Hold Space', 'Glide'], crank: ['F', 'Crank'], fire: ['Click', 'Fire'], wheel: ['Tab', 'Weapons'], high: ['Shift + Space', 'High jump'], strafe: ['Right click', 'Aim'], throw: ['R', 'Throw the crank'] };
