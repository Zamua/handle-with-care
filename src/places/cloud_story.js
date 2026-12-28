// Everything anybody says in Fairweather. The rules for the lines are in DESIGN.md
export const WHO = { auction: ['The Auctioneer', 0, 150, 'cloud_face.webp', 4], plum: ['Mrs Plum', 1, 410, 'cloud_face.webp', 4], finch: ['Mr Finch', 2, 250, 'cloud_face.webp', 4], ambrose: ['Mrs Ambrose', 3, 470, 'cloud_face.webp', 4] };
export const NAMES = { c_kite: 'Kite with a note on it', c_opera: 'One opera glass', c_hat: 'Hat, still tipping itself', c_bell: 'Doorbell, still ringing', c_keys: 'Keys to number nine', c_photo: 'Wedding photo', c_gnome: 'Garden gnome', c_slipper: 'Left slipper', c_brush: 'Toothbrush, wet', c_whistle: 'Bird whistle', c_wool: 'Half a scarf', c_ballet: 'One ballet shoe' };
export const TALK = {
  c_market: [['plum', 'Hello! Are you here to buy a house too?'], ['hob', 'No, these houses are stolen!'], ['plum', 'Oh, I don\'t think so. The man with the hammer was very polite.']],
  c_nan: [['nan', 'Hello, love. They\'ve shut the stairs to the theatre, so you\'ll have to go up on the wind.']],
  c_wind: [['dennis', 'If we jump into that wind, I can glide us all the way up!']],
  c_shafts: [['hob', 'There\'s no floor under this one, so don\'t let go of the wind.']],
  c_deck: [['auction', 'Robots, throw that newt out of my sale!']],
  c_fans: [['dennis', 'If you turn that bolt, the big fan will blow us up to the tower!']],
  c_float: [['dennis', 'That robot is dropping boxes on us!'], ['hob', 'Then let\'s pop its balloon.']],
  c_vane: [['dennis', 'I can see big nets full of houses under the town.'], ['hob', 'Those are the ones they\'ve already sold. Let\'s get down there.']],
  c_net: [['finch', 'Hob, it\'s me, Mr Finch! They sold my house while I was still in it!'], ['hob', 'We\'re going to stop the sale, Mr Finch, and then you can all go home.'], ['finch', 'The theatre is right above us. Hop on my roof, and I\'ll take you up there!']],
  c_rise: [['finch', 'Up we go, and mind the chimney!']],
  c_paint: [['dennis', 'Look, a forest! Is it real?'], ['hob', 'No, it\'s only painted, but we can hide behind it.']],
  c_curtain: [['dennis', 'If you lift the curtain, everybody will see us!'], ['hob', 'Good, because I\'ve got something to tell them.']],
  c_hot: [['dennis', 'His hammer is stuck, so get him now!']],
  c_shield: [['dennis', 'Don\'t shoot the house! We have to get behind him!']],
  phase1: [['auction', 'Next for sale, one very flat newt!']],
  phase2: [['auction', 'I\'ve never lost a sale, and I\'m not starting now!']],
  idle: [['dennis', 'That cloud looks just like a duck.'], ['hob', 'It\'s even got a beak.']], idle2: [['hob', 'Are you scared of heights?'], ['dennis', 'No, I\'m only scared of falling.']], idle3: [['dennis', 'If I had a balloon, I\'d want a red one.'], ['hob', 'Then nobody could tell you apart.']],
};
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  arrive: [['dennis', 'Look at all the balloons! Is it a party?'], ['hob', 'No, those are the houses Stowe took.'], ['auction', 'House number twelve! Going, going, gone!'], ['dennis', 'They just sold somebody\'s house!'], ['hob', 'We have to stop the sale before they sell the rest.'], ['dennis', 'It must be in that big theatre with the red roof!']],
  boss: [['auction', 'Next is house number twenty-four! It has two bedrooms, a lovely garden and a very good view!'], ['hob', 'Stop the sale! These houses are stolen!'], ['plum', 'He told me that at the market. Is it true?'], ['auction', 'Don\'t listen to him! Mr Stowe has finished with these houses, so everything must go!'], ['hob', 'They\'re not his to sell. I\'m taking them home.'], ['auction', 'Then I\'ll sell you as well! Who wants a newt with a bomb on his back?']],
  ending: [['auction', 'Going... going... gone.'], ['plum', 'So it was true! And I\'ve already bought three of them.'], ['hob', 'Then help me send them home.'], ['plum', 'Come on, everybody! Let\'s untie the ropes!'], ['ambrose', 'I know where they all live, dears. I\'ll show them the way.'], ['finch', 'Thank you, Hob! I\'ll see you back on our street!'], ['stowe', 'Derek, stop those houses! What if I missed it?'], ['hob', 'Missed what?'], ['stowe', 'Something I lost! And I\'ll take every house in the world until I find it!'], ['dennis', 'We did it, Hob. Everybody is going home.'], ['dennis', 'Hob? My clock isn\'t stuck anymore. It just went from seven to six.'], ['hob', 'What happens when it gets to zero?'], ['dennis', 'I go bang. That\'s what I\'m for.'], ['hob', 'Not anymore. You\'re my van\'s motor now.'], ['hob', 'Come on. We\'ll find somebody who can stop it.']],
};
