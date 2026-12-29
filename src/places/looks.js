// The camera's short looks at the next goal (src/look.js). Written by dev/looks.mjs write, which also tests that nothing stands before the lens: run it again for a level whose goals or shapes have changed.
// { place: { step: [shot, ...] } }, a shot: a slow push from a to b, looking at p. "(first)": while the bolt of that step still sleeps, at the fight that comes first
export const LOOKS = {
  quay: {
    "Get the tacker down": [{a:[-81.7,18,39.5],b:[-79.6,17,38.1],p:[-74.6,12.5,29.4]}],
    "Clear the market": [{a:[-75.1,20.2,-41.1],b:[-74,18.8,-43.1],p:[-74,12.3,-52]}],
    "Open the shutter (first)": [],
    "Open the shutter": [{a:[-67.2,16.3,-56.5],b:[-65.5,15.6,-56.1],p:[-58.4,12.3,-58]}],
    "Ride the rail to the harbour": [{a:[38.8,11.7,-57.5],b:[41.8,10.4,-56],p:[55.5,4.3,-56]}],
    "Raise the ring on the crane (first)": [],
    "Clear the second pier": [{a:[63.5,12.2,-17],b:[63.6,10.8,-14.7],p:[68,4.3,-7]}]
  },
  wood: {
    "Climb up into the trees": [{a:[-8.6,22.8,-0.2],b:[-7,22.1,0.6],p:[0.3,18.8,0.6]}],
    "Cross the rope bridge": [{a:[12.2,26.2,-4.3],b:[15.4,24.9,-5.4],p:[25,18.8,-15]}],
    "Open the gate (first)": [],
    "Open the gate": [{a:[39.7,26.7,-32.4],b:[40.9,25.3,-30.4],p:[48.6,18.8,-26]}],
    "Slide down the parcel line": [{a:[140.8,14.2,-2.9],b:[142.4,12.8,-1.3],p:[151,6.3,1]}],
    "Get the gate open": [{a:[168.3,16.4,-5],b:[169.4,15.4,-7.3],p:[169.4,10.9,-17.3]}],
    "Swing across to the big tree": [{a:[176.6,12.8,-83.2],b:[174.2,11.8,-83.7],p:[164.5,7.3,-81.1]}],
    "Stop them at the top": [{a:[151.9,44.8,-112.1],b:[151.4,43.8,-109.7],p:[154,39.3,-100]}]
  },
  hall: {
    "Get out of the dark room": [{a:[359.7,33.7,-0.4],b:[361.6,33.3,-0.5],p:[368.3,31.3,-4.4]}],
    "Bolt in the parcel works (first)": [],
    "Bolt in the parcel works": [{a:[387.3,20.8,-83.5],b:[385,19.8,-84.6],p:[375,15.3,-84.6]}],
    "Bolt past the houses (first)": [],
    "Bolt past the houses": [{a:[501.5,45.2,76.3],b:[500,43.8,79.3],p:[500,37.7,93]}],
    "Bolt past the lighthouse (first)": [],
    "Bolt past the lighthouse": [{a:[492.2,35.3,-0.1],b:[493.9,34.6,0.3],p:[501,31.3,-1.6]}]
  },
  snow: {
    "Get to the ski lift": [{a:[-70.7,102.8,76.4],b:[-71.5,101.8,74.1],p:[-78.6,97.3,67]}],
    "Clear the station": [{a:[-21.1,36.8,-118.9],b:[-18.7,35.8,-118.4],p:[-9,31.3,-121]}],
    "Turn the points (first)": [],
    "Turn the points": [{a:[-2,36.8,-121.6],b:[-0.1,35.8,-120],p:[9.6,31.3,-117.4]}],
    "Swing the signal across": [{a:[36.6,37.1,-117],b:[38.1,36,-116.6],p:[44.4,31.3,-118.3]}],
    "Leave the robots' wagon behind": [{a:[-1.1,309.2,-34.5],b:[0,307.8,-36.5],p:[0,301.3,-45.4]}],
    "Get to the front": [{a:[-5.8,308.7,-38.6],b:[-3.5,307.4,-41.2],p:[0,301.3,-54.4]}],
    "Clear the front wagon": [{a:[1.7,309.2,-64.5],b:[2.3,307.8,-66.7],p:[0,301.3,-75.3]}],
    "Stop the engine": [] /* he is on the train already, the engine right before him */
  },
  cloud: {
    "Go to the market": [{a:[-1.5,30.7,48.7],b:[0,29.4,45.7],p:[0,23.3,32]}],
    "Start the fan": [{a:[49.3,47.4,-3.6],b:[51.2,46.4,-2],p:[60.9,41.9,0.6]}],
    "Ride the wind up": [{a:[65.9,44.8,-3.9],b:[68.3,43.8,-3.4],p:[78,39.3,-6]}],
    "Start the big fan (first)": [],
    "Start the big fan": [{a:[77.8,44.8,-6.4],b:[80.1,43.8,-7.2],p:[87.2,39.3,-14.3]}],
    "Ride the wind to the tower": [{a:[97.4,51.8,-27.2],b:[99.7,50.8,-27.9],p:[106.8,46.3,-35.1]}],
    "Get down to the nets": [{a:[108.3,86.2,-39.3],b:[109.4,84.8,-41.3],p:[109.4,78.3,-50.2]},{a:[73.5,20.2,-117],b:[73.4,18.8,-119.3],p:[69,12.3,-127]}],
    "Take a house up to the theatre": [{a:[1.1,46.8,-176.7],b:[0,45.8,-174.4],p:[0,41.3,-164.4]}],
    "Raise the curtain": [{a:[1.1,46.8,-158.7],b:[0,45.8,-156.4],p:[0,41.3,-146.4]}],
    "Beat the Auctioneer": [{a:[1.1,46.8,-132.3],b:[0,45.8,-130],p:[0,41.3,-120]}]
  },
  city: {
    "Put the wheel back": [{a:[103.7,20.3,-55.4],b:[103.5,19.3,-57.9],p:[98.5,14.8,-66.6]}],
    "Put the hand back": [{a:[106.6,111.8,-58.9],b:[104.5,110.8,-57.5],p:[99.5,106.3,-48.8]}]
  },
  works: {
    "Climb the copper": [{a:[-4.9,65.3,9.2],b:[-3.3,64.6,10],p:[4,61.3,10]}],
    "Cross the first hall": [{a:[10.2,66.8,149.4],b:[8.6,65.8,151.3],p:[6,61.3,161]}],
    "Wake the big wheel": [{a:[14.7,85.6,195.7],b:[16.5,84.2,198.5],p:[28.4,78.1,205.4]}],
    "Get past the teapots": [{a:[2.7,96.8,432.9],b:[5,95.8,434],p:[15,91.3,434]}],
    "Start the next wheel": [{a:[21.1,118.8,481.6],b:[21.9,117.8,483.9],p:[29,113.3,491]}],
    "Clear the last hall": [{a:[1.1,124.8,734.7],b:[0,123.8,737],p:[0,119.3,747]}],
    "Open the round window (first)": [],
    "Open the round window": [{a:[0.7,124.8,749.6],b:[1.5,123.8,751.9],p:[8.6,119.3,759]}]
  },
  home: {
    "Lamps at the harbour": [{a:[70.1,9.8,2.7],b:[70.6,8.8,0.3],p:[68,4.3,-9.4]}],
    "Lamps in the market": [{a:[66.3,9.8,-54.9],b:[64,8.8,-56],p:[54,4.3,-56]},{a:[-66.8,18.1,-48.9],b:[-68.4,17,-48.8],p:[-74,12.3,-45.6]}],
    "Lamps on the hill (first)": [{a:[-128.7,42.5,10.5],b:[-127.3,41.5,12.6],p:[-118.6,37,17.6]},{a:[-140,34.5,-2.9],b:[-142.3,34,-4],p:[-153,31.3,-4]}],
    "Lamps at the harbour front": [{a:[-28.3,14.8,15.6],b:[-29.4,12.9,17.1],p:[-29.4,4.5,24.2]}]
  },
  ship: {
    "fans": [{a:[51.8,31.2,2.9],b:[50.7,29.9,-0.3],p:[41,23.8,-10]}],
    "Find a way in": [{a:[47.1,15.3,66.2],b:[48.7,14.6,67],p:[56,11.3,67]}],
    "Move the living room": [{a:[71.6,16.8,13.7],b:[69.7,15.8,12.1],p:[60,11.3,9.5]},{a:[69.1,31.2,-15.1],b:[71.1,29.8,-14],p:[80,23.3,-14]}],
    "Take the last room up (first)": [],
    "Take the last room up": [{a:[-73.8,26.8,35.4],b:[-75.4,25.8,37.3],p:[-78,21.3,47]}],
    "Get through the ballroom": [{a:[58.9,46.8,41.3],b:[60,45.8,39],p:[60,41.3,29]}],
    "Save Hob's shop": [{a:[55.1,50.8,-45.5],b:[55.6,49.8,-47.9],p:[53,45.3,-57.6]}],
    "Get out of the shop": [{a:[47.3,51.1,-60.6],b:[45.9,50,-61.4],p:[39.4,45.3,-61.4]}],
    "Go down to his door": [{a:[-6.1,36.7,-45.2],b:[-5.9,35.4,-41.9],p:[1,29.3,-30]}]
  },
  dawn: {
    "Help at the market": [{a:[-82,18.1,-68.2],b:[-82.4,17,-66.7],p:[-80.7,12.3,-60.4]}],
    "Help on the hill": [{a:[-69.2,14.9,47.6],b:[-70.3,13.9,48.7],p:[-72,9.2,55]}],
    "Help at the lighthouse": [{a:[74.6,74.5,48.6],b:[73.1,73.1,51.6],p:[73.1,67,65.3]}],
    "Get back to the harbour": [{a:[-27.5,8.5,32.8],b:[-27.1,7.8,31.1],p:[-29,4.5,24]}]
  }
};
