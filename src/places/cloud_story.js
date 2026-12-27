// Everything anybody says in Fairweather. The rules for the lines are in DESIGN.md
export const WHO = { auction: ['The Auctioneer', 0, 150, 'cloud_face.webp', 4], plum: ['Mrs Plum', 1, 410, 'cloud_face.webp', 4], finch: ['Mr Finch', 2, 250, 'cloud_face.webp', 4], ambrose: ['Mrs Ambrose', 3, 470, 'cloud_face.webp', 4] };
export const NAMES = { c_kite: 'Kite with a note on it', c_opera: 'One opera glass', c_hat: 'Hat, still tipping itself', c_bell: 'Doorbell, still ringing', c_keys: 'Keys to number nine', c_photo: 'Wedding photo', c_gnome: 'Garden gnome', c_slipper: 'Left slipper', c_brush: 'Toothbrush, wet', c_whistle: 'Bird whistle', c_wool: 'Half a scarf', c_ballet: 'One ballet shoe' };
export const TALK = {
  c_pier: [['dennis', 'Why does every house have a number on it?'], ['hob', 'So that people can pick the one they want to buy.']],
  c_market: [['plum', 'Hello! Are you here to buy a house too? They\'re very cheap today.'], ['hob', 'They\'re only cheap because they\'re stolen.'], ['plum', 'Stolen? The sign says bargain!']],
  c_nan: [['nan', 'Hello, love. They\'ve shut the stairs to the theatre, so you\'ll have to go up on the wind.']],
  c_wind: [['dennis', 'If we jump into that wind, I can glide us all the way up!']],
  c_shafts: [['hob', 'There\'s no floor under this one, so don\'t let go of the wind.']],
  c_deck: [['auction', 'Robots, throw that newt out of my sale!']],
  c_tilt: [['dennis', 'They\'ve let go of the ropes, and now the floor is tipping!']],
  c_fans: [['dennis', 'If you turn that bolt, the big fan will blow us up to the tower!']],
  c_float: [['dennis', 'That robot is dropping boxes on us!'], ['hob', 'It won\'t for long if we pop its balloon.']],
  c_vane: [['dennis', 'I can see big nets full of houses under the town.'], ['hob', 'Those are the ones they\'ve already sold. Let\'s get down there.']],
  c_net: [['finch', 'Hob, it\'s me, Mr Finch! They sold my house while I was still in it!'], ['hob', 'We\'re going to stop the sale, Mr Finch, and then you can all go home.'], ['finch', 'The theatre is right above us. Turn the bolt on my roof, and the house will take you up!']],
  c_rise: [['finch', 'Up we go, and mind the chimney!']],
  c_back: [['dennis', 'We\'re behind the stage, and the sale is on the other side of that curtain.']],
  c_paint: [['dennis', 'Look, a forest! Is it real?'], ['hob', 'No, it\'s only painted, but we can hide behind it.']],
  c_curtain: [['dennis', 'If you lift the curtain, everybody will see us!'], ['hob', 'Good, because I\'ve got something to tell them.']],
  c_hot: [['dennis', 'His hammer is stuck, so get him now!']],
  c_shield: [['dennis', 'Don\'t shoot the house, somebody lives there! We have to get behind him!']],
  phase1: [['auction', 'Stop cheering for the newt!']],
  phase2: [['auction', 'Bid faster, everything must go!']],
  idle: [['dennis', 'That cloud looks just like a duck.'], ['hob', 'It\'s even got a beak.']], idle2: [['hob', 'Are you scared of heights?'], ['dennis', 'No, I\'m only scared of falling.']], idle3: [['dennis', 'If I had a balloon, I\'d want a red one.'], ['hob', 'Then nobody could tell you apart.']],
};
// a line's name for a voice is scene.number, counted from 0
export const LINES = {
  arrive: [['dennis', 'Look at all the balloons! Is it a party?'], ['hob', 'No, those are the houses Stowe took.'], ['auction', 'House number twelve! Going, going, gone!'], ['dennis', 'They just sold somebody\'s house!'], ['hob', 'We have to stop the sale before they sell the rest.'], ['dennis', 'It must be in that big theatre with the red roof!']],
  boss: [['auction', 'And now, house number twenty-four! Who wants it?'], ['hob', 'Stop! These houses are stolen!'], ['plum', 'Stolen? Is that true?'], ['auction', 'Of course not! Who are you, anyway?'], ['hob', 'I\'m Hob, and I\'ve come to take the houses home.'], ['auction', 'Then I\'ll sell you too! One newt with a bomb on his back, going...']],
  ending: [['auction', 'Sold... to the newt.'], ['plum', 'So they really were stolen?'], ['hob', 'All of them were, and people live in them!'], ['auction', 'You can all have your money back.'], ['plum', 'Then everybody help with the ropes, and we\'ll send them home!'], ['ambrose', 'I know the way to Low Tilly, dears. I\'ll deliver them.'], ['finch', 'Thank you, Hob, and see you at home!'], ['stowe', 'Derek, my houses are flying away!'], ['stowe', 'I only wanted to look through them.'], ['hob', 'You could have just asked.'], ['dennis', 'We did it, Hob. Everybody is going home.'], ['dennis', 'Hob, my clock just ticked. It has never done that before.'], ['hob', 'Then we\'d better find out why.']],
};
