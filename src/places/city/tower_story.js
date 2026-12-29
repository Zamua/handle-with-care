// Everything anybody says at the clock tower. The rules for the lines are in DESIGN.md; the list to read is in/city/tower/lines.md
export const WHO = { tow: ['The Tow Truck', 7, 92, 'city_face.webp', 8], tock: ['Mrs Tock', 6, 330, 'city_face.webp', 8] };
export const TALK = {
  t_front: [['dennis', 'The big wheel left a hole when it fell out! It\'s just above the door.'], ['hob', 'Then that\'s our way in.']],
  t_in: [['dennis', 'It\'s all wheels, and not one of them is turning.'], ['hob', 'Then let\'s put this one back.']],
  t_turn: [['dennis', 'They\'re turning, Hob! Even the lift is!']],
  t_pend: [['hob', 'That\'s a very long way to swing.'], ['dennis', 'Now you know why the park wanted to keep it.']],
  t_face: [['dennis', 'You can see the whole city through the clock!']],
  t_chase: [['dennis', 'The cable is held by three clamps! Get close, and pull them off with your wrench!']],
  t_clamp1: [['tow', 'Oi! Leave my cable alone!']], t_clamp2: [['tow', 'Get off! That one\'s holding my bumper on!']],
  t_hook: [['dennis', 'If his hook gets stuck in the tower, he can\'t go anywhere!']], t_stuck: [['dennis', 'His hook is stuck! Get him now!']],
  phase1: [['tow', 'I\'ve had buses that made less trouble than you!']], phase2: [['tow', 'I\'m not going home without that tower!']],
};
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  change: [['tow', 'Now look what you\'ve done! I\'ll tow you away instead!']],
  strike: [['dennis', 'The hands are moving! It\'s not seven any more!'], ['dennis', 'Hob, they\'ve all stopped to look at us!'], ['hob', 'They\'re looking at the clock. I think they\'ve missed it.'], ['dennis', 'Was that the clock as well?'], ['hob', 'No, that came from the street.']],
  boss: [['tow', 'You can\'t leave that tower there!'], ['hob', 'It\'s been there for three hundred years!'], ['tow', 'Then it\'s time somebody moved it! Mr Stowe wants Mrs Tock back at work, and she won\'t come out, so I\'m taking the whole tower!'], ['dennis', 'But she lives in there!'], ['tow', 'They\'ve never let me tow anything bigger than a bus. Today I\'m going to tow a clock!']],
  ending: [['tow', 'Could somebody please call a tow truck?'], ['tock', 'Who mended my clock?'], ['hob', 'We did. Are you Mrs Tock?'], ['tock', 'I am. Mr Stowe took my factory to build bombs in, so I locked myself in up there.'], ['tock', 'Hello, little one. I made you.'], ['dennis', 'You made me?'], ['tock', 'It says so on your back. I wrote it there myself.'], ['hob', 'His clock was stuck, but now it\'s running again. Can you stop it?'], ['tock', 'The fall bent one of his little wheels, and that stopped the clock. Now the wheel is bending back.'], ['tock', 'I can\'t open him here. My tools are in my factory, right under the city.'], ['dennis', 'What did you make me for?'], ['tock', 'I\'ll show you when we get there.'], ['stowe', 'It looked much smaller from down there, Derek!'], ['stowe', 'No, I\'m not stuck! Just pull!'], ['tock', 'Hold on tight. It\'s a long way down.'], ['dennis', 'It\'s five now, Hob.'], ['hob', 'I know. We\'re nearly there.']],
};
