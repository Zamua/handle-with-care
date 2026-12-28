// Everything anybody says in the clockworks. The rules for the lines are in DESIGN.md
export const WHO = { tock: ['Mrs Tock', 0, 330, 'works_face.webp', 2], mouse: ['Wim', 1, 560, 'works_face.webp', 2], pip: ['Small bomb', 1, 620] };
export const NAMES = { w7_ball: 'Football, slightly oily', w7_ruler: 'School ruler', w7_egg: 'Egg timer, four minutes', w7_music: 'Music box, one tune', w7_train: 'Toy train, wound up', w7_cuckoo: 'Cuckoo, no clock', w7_watch: 'Pocket watch, right twice a day', w7_metro: 'Metronome, in a hurry', w7_oil: 'Oil can', w7_top: 'Spinning top', w7_alarm: 'Alarm clock number twelve', w7_duck: 'Clockwork duck' };
export const TALK = {
  k_village: [['mouse', 'Did Mrs Tock send you? We haven\'t seen her since the robots came.'], ['hob', 'She\'s back, and she\'s waiting by the lift.'], ['mouse', 'Oh no, and I haven\'t done the washing up!']],
  k_nan: [['nan', 'Hello, love. The mice have bought all my cheese, but I\'ve kept something for you.']],
  k_line: [['dennis', 'Look, Hob! This is where they painted me red.'], ['hob', 'What were you before?'], ['dennis', 'I can\'t remember. Shiny, I think.']],
  k_tip: [['dennis', 'Hob, the whole room is tipping over!']],
  k_count: [['bombs', 'One! Two! Five! Eleven!'], ['dennis', 'They\'re coming with us, Hob!']],
  k_wind: [['dennis', 'That robot has stopped. Is it all right?'], ['hob', 'I think it needs somebody to wind it up.']],
  k_alone: [['dennis', 'There was nobody else in there, Hob. So who was he talking to?'], ['hob', 'Derek, I suppose.'], ['dennis', 'But I couldn\'t see him anywhere!']],
  k_high: [['tock', 'I can see you through my telescope! You\'re over halfway now.']],
  k_tick: [['tock', 'Be careful in the next hall. When the arrows start to tick, that piece is about to let go!']],
  k_dial: [['dennis', 'Mrs Tock? Does it hurt when you open somebody?'], ['tock', 'Not a bit. It only tickles.']],
  k_key: [['dennis', 'He\'s run down! There\'s a key in his back!']],
  phase1: [['sergeant', 'Wind me up again! This lesson isn\'t over!']],
  phase2: [['sergeant', 'Left! Right! You\'ll never guess which one\'s coming!']],
  left_right: [['sergeant', 'Left!'], ['sergeant', 'Right!']],
  idle: [['dennis', 'Do you think the big wheels ever get dizzy?'], ['hob', 'I do, and I\'m only looking at them.']],
  idle2: [['hob', 'What time is it?'], ['dennis', 'Which clock should I ask?']],
  idle3: [['dennis', 'I like the sound in here. It\'s like everybody\'s snoring.']],
  k_need: [['dennis', 'It\'s too steep, Hob. We need those boots first!']],
  k_boots: [['dennis', 'Those arrows go all the way up. Try your new boots!']],
  k_great: [['dennis', 'If you turn that bolt, the big wheel might wake up!']],
  k_run: [['dennis', 'We can run inside the big wheel, right over the top!']],
};
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  arrive: [['tock', 'Here we are. This is my factory.'], ['dennis', 'It\'s like being inside a giant clock!'], ['tock', 'My workbench is behind that round window, right at the far end.'], ['hob', 'How do we get all the way over there?'], ['tock', 'With my magnet boots. I left them just down there, by the big red magnet.'], ['tock', 'I\'m too old for ceilings now, so I\'ll talk to you through the brass horns.']],
  school: [['sergeant', 'Listen up, bombs! What does a good bomb do?'], ['bombs', 'Goes bang, Sergeant!'], ['sergeant', 'Dennis! You were supposed to go bang days ago!'], ['dennis', 'Sorry, Sergeant. I\'m a van now.'], ['pip', 'Are we allowed to be vans?'], ['dennis', 'You can be anything you like. Nobody has to go bang.'], ['pip', 'Then I\'d like to be a boat, please.'], ['sergeant', 'Come back here! That\'s an order!'], ['bombs', 'Sorry, Sergeant!']],
  pots: [['stowe', 'No, this isn\'t the one either.'], ['stowe', 'I was very small, Derek. I went out to look for shells, and when I came back, the sea had taken my teapot.'], ['stowe', 'It was the only house I ever liked.'], ['stowe', 'Put this one with the others. We\'ll keep looking.'], ['dennis', 'All those houses, and he\'s looking for a teapot?'], ['dennis', 'Hob?'], ['hob', 'Come on. Mrs Tock is waiting for us.']],
  boss: [['sergeant', 'Dennis! My whole class has walked out, and every one of them said sorry!'], ['dennis', 'That was very polite of them.'], ['sergeant', 'They were the best bombs I ever had!'], ['hob', 'They don\'t want to go bang, Sergeant.'], ['sergeant', 'Bombs do as they\'re told, and so will you! Quick march!']],
  ending: [['sergeant', 'Left... right... left...'], ['pip', 'He\'s stopped. Shall we wind him up?'], ['dennis', 'Yes, but only a little bit.'], ['sergeant', 'Where was I? What does a good bomb do?'], ['bombs', 'Anything it likes, Sergeant!'], ['sergeant', 'Oh. I\'ve been teaching it wrong, haven\'t I? I\'m sorry.']],
  bench: [['tock', 'Up you come, Dennis. Let\'s have a look inside.'], ['tock', 'There it is. Alarm clock number one thousand, the last one I ever made.'], ['dennis', 'I\'m an alarm clock?'], ['tock', 'You were, until Mr Stowe\'s robots got hold of you.'], ['dennis', 'So is there a bang in me or not?'], ['tock', 'I don\'t know. But if I stop your clock with the little gold key, we\'ll never have to find out.'], ['tock', 'It always hung right here. Somebody has taken it.'], ['dennis', 'Mr Stowe has a gold key on his watch chain!'], ['stowe', 'Derek, the sea must have washed it up in that little harbour town! We\'ll go back and shake every house!'], ['hob', 'I know what he\'s looking for. It\'s the old teapot on my roof.'], ['dennis', 'Can\'t we just let him find it?'], ['tock', 'If he finds it himself, he\'ll never give us the key.'], ['hob', 'Then we have to get there first.'], ['pip', 'Climb on! We\'ve borrowed the tea trolley!']],
};
