import { drawPlace, placeFootprints } from './places.js?v=classic33';
// A day in Oakhaven, and the places the three friends return to.
const tomas = (text, expression) => ({ speaker: 'TOMAS', role: 'Lamplighter', text, expression });
const mara = (text, expression) => ({ speaker: 'MARA', role: 'Tomas’s sister', text, expression });
const nell = text => ({ speaker: 'NELL', role: 'City printer', text });
const me = (text, expression) => ({ speaker: '{NAME}', role: 'Archivist', text, expression });
const note = text => ({ speaker: 'OAKHAVEN', role: 'City of lamps', text, important: true });
const stop = (name, x, y, art, lines, extra = {}) => ({ name, x, y, art, lines, ...extra });
const street = (id, title, steps, extra = {}) => ({
  id, title, type: 'town', objective: title, steps, ...extra,
});

export const townMorning = [
  street('market', 'Saturday · Baker’s Row', [
    stop('Tomas', 290, 305, 'Tomas', [
      tomas('You’re late. I’ve had to stand here smelling cinnamon for nine whole minutes.', 'smile'),
      me('I said I’d meet you at eight. It’s ten to.'),
      tomas('Well, I missed you. Are you going to make me say it twice?'),
      tomas('I’ve got three pennies and a hole in my pocket. Pick us something before I lose another one.'),
    ]),
    stop('Choose breakfast', 580, 290, 'bread', [
      tomas('Good choice. You get the bigger half.'),
      me('That’s the smaller half.'),
      tomas('Ah. Good. Your eyesight’s back.', 'smile'),
    ], { options: [
      { name:'Honey loaf', x:545, y:202, food:'honey loaf' },
      { name:'Cinnamon twist', x:640, y:386, food:'cinnamon twist' },
    ] }),
    stop('Set aside Mara’s share', 820, 285, 'table', [
      note('You wrap a piece of the {food} in a napkin and put it at Mara’s usual place.'),
      me('You broke it into three pieces before you even checked if she was home.'),
      tomas('Always three. Even when you were off at school I kept doing it. Mara used to eat yours on the way home.'),
      tomas('Come to the library with me? I drew up a plan for a waterwheel. Can you file it before I show the engineers at the tower?'),
    ]),
  ]),
  street('archives', 'Late morning · City library', [
    stop('Find Tomas’s drawing', 310, 180, 'returns', [
      tomas('I left the drawing inside the book about bridges. It’s the blue one on the returns desk.'),
      note('You open the blue book. A folded drawing slides out.'),
      me('I’ve got it. Help me put these books away and then we can file it.'),
    ]),
    stop('Put the books away', 650, 210, 'shelf', [
      me('Show me how the wheel works.'),
      tomas('The river turns the wheel. The wheel makes power for the streetlamps.'),
      me('The lamps could stay on even if the tower went dark.'),
      tomas('And if we built a big enough wheel, it could power the hospital too.'),
    ]),
    stop('File the waterwheel plan', 500, 410, 'drawing', [
      me('I’ll enter it in the city register. This stamp shows when we filed it and whose drawing it is.'),
      note('You stamp FILED next to Tomas’s name. Beside the wheel he’s drawn a horse with five legs.'),
      tomas('The spare leg’s for hills.', 'smile'),
      tomas('Could you give my spare copy to Nell, the city printer? She’s over by the shelves. I’ll take the original to the tower tonight.'),
    ]),
    stop('Leave a copy with Nell', 736, 345, 'Nell', [
      me('Could you keep a copy of Tomas’s waterwheel plan? He’s bringing the original to the tower.'),
      nell('I will. Aegis just ordered me to print that the river can’t power Oakhaven. If his drawing goes missing at the tower, you can come to me.'),
      nell('I’ll tuck it in my hymn book. I keep the names they ask me to leave out of the notices in there, too. Families come asking.'),
      tomas('Thanks, Nell. Come on, {NAME}. Help me light the streetlamps. Mara’s meeting us at the bell after my round.'),
    ]),
  ]),
  street('lampwalk', 'Dusk · The lamplighter’s round', [
    stop('Light the bakery lamp', 265, 380, 'lamp', [
      tomas('Pull once. Now wait for the wick to catch. There you go.'),
      tomas('The tower sends the power down the old lines. Someone still has to walk the round and open every lamp by hand.'),
    ]),
    stop('Fix the loose plate', 382, 280, 'plate', [
      me('Hold still. Let me bend this corner back before it tears your coat.'),
      tomas('See that silver shield? Aegis puts it on every lamp and every coat. Guess which one they pay to get fixed.'),
      me('You’d think the people who run the whole clocktower could spare you a new coat.'),
      tomas('I asked. They sent me another shield.'),
    ]),
    stop('Light the bridge lamp', 490, 175, 'lamp', [
      tomas('I used to hurry past this one. Then I found out who sits under it.'),
      note('On a bench below, an old man opens a letter. He holds it close to the light.'),
    ]),
    stop('Light the window lamp', 760, 344, 'lamp', [
      me('You turned that one toward my desk.'),
      tomas('You get headaches when you read in the dark.'),
      me('You’ve been coming all the way up here every night?'),
      tomas('It’s on my way.'),
      note('His house is on the other side of the river.'),
      tomas('That’s the last one. Mara said she’d meet us under the bell.'),
    ]),
  ], { dusk:true }),
  street('bells', 'Evening · Our signal', [
    stop('Meet Mara', 350, 290, 'Mara', [
      mara('Look what I fixed. Remember our signal? One for me, one for Tomas, one for you.'),
      tomas('Three rings means drop what you’re doing and come running. No questions until we’re all here.'),
      mara('Go on, {NAME}. Let’s see if it still carries.'),
    ]),
    stop('Ring the bell', 640, 245, 'bell', [
      note('Three notes roll down the hill. A little farther away, three pots answer from a kitchen window.'),
      tomas('That’s our mum. She still remembers.'),
    ], { rings:3 }),
    stop('Walk Tomas to work', 820, 378, 'door', [
      tomas('Aegis put me on the night shift to check the tower machinery. I’m bringing the drawing we filed. Maybe the engineers will look at it.'),
      mara('You’re going below?'),
      tomas('Just the tower, Mara. Those guards in silver cloaks won’t even let me near the lift.'),
      mara('The Grand Marshal posted two of his guards at our bridge today. Since when does the city need soldiers to count lamplighters?'),
      tomas('Since Director Vane put him in charge of the night shift.'),
      mara('Take my mittens. And don’t you dare lose them.'),
      tomas('Breakfast again tomorrow, {NAME}? Your turn to buy the {food}.'),
      me('Eight sharp. I’ll be ten minutes early.'),
    ]),
  ], { dusk:true }),
  street('empty', 'Sunday · Ten to eight', [
    stop('Collect breakfast', 330, 255, 'bread', [note('You pay for the {food}. The baker cuts it into three without asking.')]),
    stop('Wait by the bridge', 620, 340, 'bench', [
      note('Eight o’clock. Then nine. A fine rain begins. You tuck his piece inside your coat.'),
      me('He’s never late for breakfast.'),
    ]),
    stop('Read the tower’s reply', 820, 180, 'books', [
      note('Six weeks after you report Tomas missing, Aegis sends you a form that says he asked to move to another job. There’s a blot at the end of his signature.'),
      mara('Did anyone actually see him sign it?'),
      me('Vane’s office told me to close the case. If I keep looking through their records, they’ll take my keys to the archives.'),
      mara('And what am I supposed to tell Mum?'),
      note('You stamp the case CLOSED. You slip the transfer form into your bottom drawer before you leave.'),
    ]),
  ], { alone:true }),
  street('payroll', 'Spring · Archive office', [
    stop('Open the new payroll', 400, 235, 'books', [
      note('Winter is over. Tomas’s lamp still hasn’t been lit. A ledger from the tower arrives with the morning returns.'),
      me('Here he is. Tomas, night shift. He was paid yesterday.'),
    ]),
    stop('Compare the transfer form', 556, 300, 'paper', [
      note('You lay the old form beside yesterday’s entry. Every stroke matches, down to the little ink blot at the end.'),
      me('They copied the signature. This doesn’t tell me where he is. It tells me the tower lied.'),
    ]),
    stop('Pick up Mara’s note', 704, 361, 'letter', [
      note('Mara has slipped a note under your door. “Aegis says Tomas collected his pay yesterday. They sent me a receipt. Bring the payroll to Lantern Alley so we can compare.”'),
    ]),
  ], { alone:true, dusk:true }),
];

// The landing runs on the same saved errands as the morning in Oakhaven.
export const landing = street('lower_lift', 'Aegis service lift · Lower pumps', [
  stop('Call the workers’ lift',245,310,'key',[
    note('The selector has two positions. One calls the lift for supplies. The other is sealed and marked PERSONNEL RETURN. Vane’s key fits the seal.'),
    me('How many times did the lift come up empty while we were waiting for him?'),
    mara('Use the key. We can count later.', 'worry'),
    note('The brass seal cracks. The cable pulls tight.'),
  ]),
  stop('Ring your old signal',406,211,'bell',[
    mara('They use two bells to call the workers to their stations. Ring it three times, the way we did at home. He’ll know it’s us.'),
    note('The third note carries down the shaft. You keep your ear against the rail.'),
  ],{rings:3}),
  stop('Wait with Mara',489,413,'bench',[
    note('Under the bench is a numbered coat hook. The peg marked 412 still has a strip of red wool caught on it.'),
    mara('They let me leave a parcel the first week. I never knew if he got it.'),
    { ...note('Two knocks travel up the rail. Mara closes her hand over yours.'), knocks:2 },
    { ...note('A third.'), knocks:1 },
  ]),
  stop('Slide the gate open',668,255,'gate',[
    note('The cage stops just below the floor. An Aegis recording tells the passenger to wait for clearance. A red mitten grips the rail.'),
    mara('Tomas?', 'surprise'),
    tomas('Is it all right if I get out?', 'worry'),
    note('Mara slides the gate aside. Tomas stays behind the yellow line.'),
    me('Yes, Tom. The lift is ours now.', 'smile'),
  ]),
  stop('Give Tomas a moment',668,293,'Tomas',[
    note('Tomas steps onto the landing and keeps one hand on the rail.'),
    tomas('I could hear the bell down at the pumps. Only when the engines stopped.'),
    mara('I rang it every evening.'),
    tomas('I know.'),
    note('He puts his forehead against his sister’s sleeve. She keeps smoothing the same patch of hair.'),
    tomas('When the shift ended, I used to count the steps from the bakery to your desk. I think I’ve got them wrong now.', 'worry'),
    me('We’ll count them together.'),
  ]),
  stop('Walk outside together',839,395,'door',[
    tomas('Can we take the library stairs? I know the way from there. I don’t want to go through another gate if I can help it.'),
    me('We can stop whenever you want.'),
    mara('Take him outside. I’ll keep the key and run the lift until the last worker comes up.'),
  ]),
],{dusk:true,alone:true});

export const returnStreet = street('first_air', 'The surface · The long way home', [
  stop('Stop by the bridge', 320, 310, 'Tomas', [
    me('I went to the bridge the next morning. I waited until it rained.'),
    tomas('Did you buy the {food}?'),
    me('Yes.'),
    tomas('I spent months trying to remember what we picked. I could remember the price. I could remember your stupid joke about being early.'),
    note('He takes the original drawing from inside a red mitten. The horse still has five legs. The FILED stamp has nearly faded.'),
  ]),
  stop('Mend the window lamp', 620, 212, 'lamp', [
    tomas('You’ll need both hands. Mine still shake sometimes.'),
    note('You hold the match together. The light falls across your empty desk.'),
    note('The lamp burns steadier when your hand is near it. Under your sleeve, the pale lines climb another inch. You move your hand away.'),
    me('I closed your case. I’m sorry, Tomas.', 'worry'),
    tomas('I’m angry with you. I’m also very glad you’re here. Can we leave it at both for tonight?', 'worry'),
  ]),
  stop('Follow the lanterns', 815, 375, 'door', [
    tomas('There’s something I need to tell you. We could hear another furnace through the pipes. Even after the tower went quiet.'),
    me('Then the workers at the other furnace are still down there. We need to know who’s sending out the orders.'),
    mara('Aegis is calling people to the square. Nell sent a runner to tell me to look at the portrait over the door. She wouldn’t tell him whose face was on it.'),
  ]),
], { dusk:true });

export const firstLight = street('first_light', 'Above Oakhaven · First light', [
  stop('Listen for the last lift', 270, 352, 'radio', [
    tomas('I’ve got the register. Six people came up on the last lift. Nell’s reading their names back to me. We’re all here.'),
    nell('The square can hear us. I’m leaving the speaker on.'),
  ]),
  stop('Disconnect the furnace', 527, 246, 'relay', [
    note('You throw the switch. The hum you’ve felt in your bones since the Abyss cuts out. For a breath, the whole city seems to hold still.'),
    tomas('Look at the hospital.'),
    note('Far below, one blue light comes on. Then another. The river keeps the wards lit as the sun clears the roof.'),
    me('The mark’s still here. I thought it might go when the furnace stopped.'),
    tomas('Come down when you’re ready. We’re by the stairs.'),
  ]),
  stop('Take the stairs home', 816, 388, 'stairs', [
    note('On the way down, you pass Nell reading from the register. A woman stops her and asks to read the next name. Nell moves aside.'),
    tomas('I know a place that opens at eight. If we hurry, we’ll be early.'),
  ]),
], { alone:true });

export const homecoming = [
  street('homecoming', 'Dawn · The first free morning', [
    stop('Open the bakery', 285, 240, 'bread', [
      note('The ovens are cold. You stack wood. Mara finds the flour. Tomas spends a full minute arguing with the door before he notices it says PULL.'),
      mara('I missed this part.'),
      me('What part?'),
      mara('Being annoyed with him.'),
    ]),
    stop('Bring the {food} to the bench', 560, 385, 'bench', [
      tomas('You kept my place.'),
      me('Of course.'),
      note('He takes the biggest piece. For once you let him.'),
    ]),
    stop('Return the mittens', 770, 210, 'Mara', [
      tomas('I only lost the thumb.'),
      mara('I can knit a thumb.'),
      note('She folds his hands inside hers. The clock strikes eight. Nobody gets up.'),
    ]),
  ]),
  street('last_page', 'One year later · The old bridge', [
    stop('Inspect the waterwheel', 360, 225, 'wheel', [
      tomas('The hospital’s on river power. So is the bakery. I’ve got the plans for the school right here.'),
      me('Do you still need a city stamp?'),
      tomas('Already got one. They let me put the horse on the plans.'),
    ]),
    stop('Sign the last page', 620, 370, 'paper', [
      note('There is an empty space beside the date you closed Tomas’s case. You hand him the pen.'),
      tomas('What do I write?'),
      me('Whatever you like. It’s your page.'),
      note('“Home. Eight sharp.”'),
      note('Tomas pushes the book back and takes your hand. The light under your skin is still there in the morning.'),
    ]),
    stop('Ring for breakfast', 800, 210, 'bell', [
      mara('You know it doesn’t always have to mean trouble. Sometimes we just want you here.'),
    ], { rings:3 }),
  ]),
];

export function townText(text, player) {
  return text.replaceAll('{food}', player.breakfast || 'honey loaf');
}

export function townTargets(room, index) {
  const step = room.steps[index];
  return step.options || [step];
}

const landmarkFootprints = {
  lamp: [-12, -7, 12, 5], plate: [-12, -7, 12, 5],
  bench: [-43, -27, 43, 5], table: [-38, -25, 38, 6],
  bread: [-37, -34, 37, 5], shelf: [-36, -45, 36, 5],
  books: [-36, -22, 36, 5], returns: [-36, -22, 36, 5], paper: [-36, -22, 36, 5],
  door: [-40, -96, 40, 4], bell: [-33, -80, 33, 5],
  key: [-23, -64, 23, 8], gate: [-100, -175, 84, 4],
  letter: [-15, -11, 16, 7], wheel: [-35, -75, 35, 4],
  relay: [-22, -47, 22, 8], radio: [-25, -24, 25, 8], stairs: [-39, -34, 39, 5],
  Tomas: [-10, 5, 10, 20], Mara: [-10, 5, 10, 20], Nell: [-10, 5, 10, 20],
};

function showsTownStep(room, index, errand) {
  if (room.id === 'archives' && room.steps[index].art === 'drawing') return errand >= index;
  return room.id !== 'empty' || (index === 2) === (errand === 2);
}

export function townFootprints(game) {
  const room = game.town;
  const footprints = placeFootprints(game);
  if (!room) return footprints;
  for (const [index, step] of room.steps.entries()) {
    if (!showsTownStep(room, index, game.errand)) continue;
    if (step.art === 'Tomas' && index < game.errand) continue;
    if (room.id === 'lower_lift' && ((step.art === 'gate' && game.errand >= 4) ||
        (step.art === 'Tomas' && game.errand < index))) continue;
    // The wax stamp and wage book already sit on their respective desks.
    if (step.art === 'drawing' || room.id === 'payroll' && index === 0 ||
        room.id === 'empty' && index === 2) continue;
    const bounds = landmarkFootprints[step.art];
    if (!bounds) continue;
    for (const obj of townTargets(room, index)) {
      footprints.push([obj.x + bounds[0], obj.y + bounds[1], obj.x + bounds[2], obj.y + bounds[3]]);
    }
  }
  if (room.id === 'lower_lift' && game.errand >= 4) {
    footprints.push([556, 80, 585, 253], [735, 80, 769, 253], [585, 80, 735, 222]);
  }
  return footprints;
}

export function slideAroundProps(actor, startX, startY, footprints) {
  // A sprite's ground contact is below its world anchor. Resolve each axis
  // separately so diagonal movement can glide along a table or bench.
  const footOffset = 17;
  const radius = 7;
  for (const [left, top, right, bottom] of footprints) {
    const xMin = left - radius, xMax = right + radius;
    const yMin = top - footOffset - radius, yMax = bottom - footOffset + radius;
    if (startY > yMin && startY < yMax) {
      if (startX <= xMin && actor.x > xMin) actor.x = xMin;
      else if (startX >= xMax && actor.x < xMax) actor.x = xMax;
    }
    if (actor.x > xMin && actor.x < xMax) {
      if (startY <= yMin && actor.y > yMin) actor.y = yMin;
      else if (startY >= yMax && actor.y < yMax) actor.y = yMax;
    }
    if (actor.x > xMin && actor.x < xMax && actor.y > yMin && actor.y < yMax) {
      const leftGap = actor.x - xMin, rightGap = xMax - actor.x;
      const topGap = actor.y - yMin, bottomGap = yMax - actor.y;
      const closestFace = Math.min(leftGap, rightGap, topGap, bottomGap);
      if (closestFace === leftGap) actor.x = xMin;
      else if (closestFace === rightGap) actor.x = xMax;
      else if (closestFace === topGap) actor.y = yMin;
      else actor.y = yMax;
    }
  }
}

export function canReachTownTarget(player, target, art) {
  if (Math.hypot(player.x - target.x, player.y - target.y) < 78) return true;
  const bounds = landmarkFootprints[art];
  if (!bounds) return false;
  const x = player.x - target.x;
  const y = player.y + 17 - target.y;
  const dx = Math.max(bounds[0] - x, 0, x - bounds[2]);
  const dy = Math.max(bounds[1] - y, 0, y - bounds[3]);
  return Math.hypot(dx, dy) <= 26;
}

export function townHint(game) {
  const room = game.town;
  const step = room.steps[game.errand];
  if (!step) return '';
  const action = step.options ? 'Pick honey loaf (above) or cinnamon twist (below)' : townText(step.name, game.player);
  return action + (step.rings ? ' · ' + game.rings + '/3' : '') + ' · {f} nearby';
}

function townGlow(ctx,x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'rgba(255,165,60,0)');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}

function landmark(ctx,art,x,y,lit,time,strike) {
  ctx.save();ctx.translate(x,y);
  const rect=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a,b,w,h)};
  const wood='#a55631',ink='#301e35',gold='#ffc36a',paper='#ffe1a6',blue='#356585';
  rect(-30,0,60,7,'#15132c66');
  if(art==='lamp'||art==='plate'){
    rect(-6,-53,12,57,ink);rect(-13,-6,26,9,ink);rect(-16,-80,32,34,ink);
    rect(-11,-75,22,23,lit||art==='plate'?'#ffec94':'#52708c');rect(-18,-83,36,5,wood);rect(-7,-90,14,7,ink);
    if(art==='plate'){
      ctx.save();ctx.translate(0,-30);
      if(!lit)ctx.rotate(.17+.04*Math.sin(time*3));
      rect(-17,-10,34,20,ink);rect(-15,-8,30,16,'#395070');
      rect(-6,-6,12,8,'#d4e8f7');rect(-4,2,8,2,'#d4e8f7');rect(-2,4,4,2,'#d4e8f7');
      rect(-1,-5,2,8,blue);rect(-4,-3,8,2,blue);
      ctx.restore();
    }
    if(lit||art==='plate')townGlow(ctx,0,-65,112+strike*34+Math.sin(time*5)*3,'#ffd158a6');
  }else if(art==='bell'){
    for(const i of [-33,28])rect(i,-80,6,84,wood);
    rect(-39,-85,78,10,ink);rect(-2,-78,4,65,ink);
    ctx.translate(0,-75);ctx.rotate(Math.sin(time*2)*0.035+strike*Math.sin(strike*14)*.42);ctx.translate(0,75);
    rect(-13,-69,26,26,gold);rect(-18,-57,36,17,gold);rect(-23,-42,46,7,'#de873c');rect(-4,-35,8,8,gold);
  }else if(art==='door'){
    rect(-40,-95,80,98,ink);rect(-30,-84,60,86,wood);rect(-3,-84,6,86,ink);rect(10,-43,6,6,gold);
    rect(-47,-100,94,10,blue);rect(-22,-112,44,12,blue);
  }else if(art==='bench'){
    for(const i of [-38,30])rect(i,-36,7,40,ink);
    rect(-44,-35,88,12,wood);rect(-46,-16,92,9,'#c97b48');
  }else if(art==='table'){
    for(const leg of [-32,23]){
      rect(leg,-19,9,24,ink);rect(leg+2,-16,5,19,wood);
    }
    rect(-42,-35,84,20,ink);
    rect(-40,-33,80,13,'#d89155');rect(-40,-27,80,2,'#ad6239');
    rect(-39,-20,78,4,'#80412e');
    if(lit){
      rect(-13,-35,26,4,'#76432e');rect(-11,-43,22,10,paper);
      rect(-8,-46,16,4,'#ffefd0');rect(-2,-46,4,13,'#a64143');
    }
  }else if(art==='relay'){
    rect(-22,-47,44,53,ink);
    rect(-19,-44,38,32,'#555469');
    rect(-15,-38,19,14,'#22273e');
    rect(-12,-34,13,6,lit?'#9be5c2':'#d2a56c');
    rect(9,-37,6,27,lit?gold:'#ad8257');
    rect(-17,-9,34,7,'#6f606b');
  }else if(art==='radio'){
    rect(-23,-25,46,29,ink);rect(-19,-22,38,23,'#817185');
    rect(-15,-19,19,13,'#2b273d');rect(-13,-16,15,5,lit?'#9be5c2':'#ffc36a');
    for(let y=-17;y<-5;y+=4)rect(8,y,10,2,'#332c40');
    rect(14,-39,2,16,'#d4af91');rect(12,-41,6,3,'#d4af91');
  }else if(art==='stairs'){
    rect(-39,-40,78,45,'#494052');rect(-33,-34,66,33,'#131529');
    for(let i=0;i<5;i++)rect(-31+i*2,-8-i*5,62-i*4,2,'#c19b8270');
    for(const x of [-39,34]){
      rect(x,-46,5,47,'#695263');rect(x,-46,5,2,'#d2a68d');
    }
  }else if(art==='letter'){
    rect(-17,-9,35,18,ink);rect(-15,-11,31,16,paper);
    rect(-13,-7,27,2,'#ad8566');rect(-3,-7,6,6,'#ad4752');
  }else if(art==='wheel'){
    ctx.translate(0,-37);ctx.rotate(time*0.55);
    for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);rect(-3,-38,6,38,wood);rect(-16,-42,32,8,'#d69054')}
    rect(-7,-7,14,14,gold);
  }else{
    rect(-36,-20,72,24,wood);rect(-40,-24,80,7,ink);
    if(art==='shelf'||art==='books'){
      const rows=art==='shelf'?3:1;
      for(let r=0;r<rows;r++){
        rect(-36,-48-r*26,72,25,ink);
        for(let i=0;i<8;i++)rect(-32+8*i,-45-r*26,6,20,[blue,wood,gold,'#ad4752'][i%4]);
      }
    }else if(art==='returns'){
      if(!lit){
        rect(-18,-33,38,7,'#ad4752');rect(-15,-30,30,2,paper);
        rect(-21,-40,38,7,'#c48542');rect(-17,-37,30,2,paper);
        rect(-17,-49,35,9,'#477fa3');rect(-14,-47,6,5,'#accece');
      }
    }else if(art==='drawing'){
      rect(-30,-56,60,33,paper);
      ctx.beginPath();ctx.arc(-8,-40,10,0,Math.PI*2);ctx.strokeStyle=blue;ctx.lineWidth=2;ctx.stroke();
      rect(-18,-41,20,2,blue);rect(-9,-50,2,20,blue);
      rect(-25,-28,34,2,blue);
      rect(12,-42,11,4,ink);rect(20,-46,5,6,ink);
      for(const leg of [12,14,16,18,21])rect(leg,-38,1,4,ink);
      if(lit)rect(13,-32,12,6,'#c43145');
    }else if(art==='paper'){
      rect(-17,-48,34,25,paper);for(let i=0;i<3;i++)rect(-12,-44+5*i,22,2,ink);
      rect(5,-32,8,8,'#c43145');
    }else if(art==='twist'){
      for(let i=0;i<7;i++){
        rect(-25+7*i,-39+(i%2)*4,10,11,'#c56b30');rect(-25+7*i,-40+(i%2)*4,8,4,paper);
      }
    }else{
      rect(-26,-36,52,12,'#c77431');rect(-21,-42,42,10,gold);
      for(let i=-12;i<=12;i+=12)rect(i,-42,5,8,paper);
    }
  }
  ctx.restore();
}

function liftLanding(ctx,game,drawNpc,rect){
  const t=game.time,step=game.errand;
  const age=t-game.lastTownAction;
  const active=game.mode==='dialogue';
  const open=step>3 || (step===3&&active);
  const ink='#111627',iron='#52627a',brass='#b77f49';
  rect(0,0,960,580,ink);
  for(let j=0;j<13;j++)for(let i=0;i<11;i++){
    const x=96*i-48*(j%2),y=j*46;
    rect(x,y,94,44,j<3?'#222b40':['#30394c','#333d50','#303748'][(i+j*j)%3]);
    rect(x,y,94,2,'#59657955');
  }
  for(const x of [32,165,335,520,791,908]){
    rect(x,0,24,152,ink);rect(x+3,0,7,148,iron);
    for(const y of [12,81,133])rect(x-4,y,32,7,brass);
  }
  rect(0,468,960,112,'#0b1425');
  for(let i=0;i<40;i++)rect((i*83+t*7)%941,482+i*47%93,18,2,'#7baacc38');
  for(let i=0;i<19;i++)rect(i*54,450,6,38,ink);
  rect(0,449,960,6,brass);
  rect(558,0,204,259,ink);rect(571,0,178,250,'#080e1c');
  const moving=(step===0&&active)||step===1||step===2;
  for(const x of [585,728]){
    rect(x,0,6,242,iron);
    for(let n=0;n<12;n++)rect(x-3,n*21+(moving?20-(t*50%21):0),12,5,brass);
  }
  rect(568,240,184,15,iron);
  const slide=open?Math.min(1,step>3?1:age*1.25):0;
  if(open)townGlow(ctx,663,214,152,'#ffc27e77');
  for(const side of [-1,1]){
    const x=660+side*80*slide;
    for(let n=0;n<6;n++)rect(x+side*n*15,80,5,159,iron);
    for(const y of [80,166,231])rect(x+(side<0?-75:0),y,80,6,brass);
  }
  rect(552,43,216,40,ink);ctx.fillStyle='#e9c597';ctx.font='bold 10px monospace';ctx.textAlign='center';
  ctx.fillText('AEGIS · PERSONNEL RETURN', 660, 57);
  ctx.font='bold 13px monospace';
  ctx.fillText(['LOWER PUMPS  •  12','PUMP SHAFT  •  08','PUMP SHAFT  •  02'][step]||'LANDING  •  00',660,75);
  rect(222,246,46,72,ink);rect(225,250,40,36,iron);rect(242,265,6,12,ink);
  rect(229,294,32,6,step||active?'#84e5d1':'#edab5c');
  landmark(ctx,'bell',406,211,false,t,step===1?Math.max(0,1-age/.85):0);
  landmark(ctx,'bench',489,413,false,t,0);
  landmark(ctx,'door',839,395,false,t,0);
  rect(792, 270, 94, 15, ink);
  ctx.fillStyle = '#c8d7e4'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
  ctx.fillText('SURFACE EXIT', 839, 281);
  for(const x of [114,497,859]){
    rect(x,77,20,32,ink);rect(x+4,82,12,20,'#ffd99b');
    townGlow(ctx,x+10,94,128+3*Math.sin(t+x),'#ed9f484d');
  }
  for(let i=0;i<26;i++)rect(50+(i*163)%850+Math.sin(i+t)*8,450-(i*79+t*9)%361,2,2,'#f4d09a66');
  const maraPos=open?[619,294]:step>=2?[440,386]:[335,293];
  drawNpc(ctx,{name:'Mara',x:maraPos[0],y:maraPos[1],cloak:'#0f766e',hair:'#592d26'},t);
  if(slide>.6&&step<=4)drawNpc(ctx,{name:'Tomas',x:668,y:245+48*slide,cloak:'#844138',hair:'#592d26'},t);
}

export function drawStreet(ctx, game, drawNpc) {
  const room=game.town, t=game.time;
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const onLift=room?.id==='lower_lift';
  if(onLift){
    ctx.save();ctx.beginPath();ctx.rect(0,0,960,580);ctx.clip();
    liftLanding(ctx,game,drawNpc,rect);
    ctx.restore();
  }else if (room?.id !== 'first_light') drawPlace(ctx,game);
  if (!room) return;
  const filing=room.id==='empty' && game.errand===2;
  if(filing) drawNpc(ctx,{name:'Mara',x:708,y:219,cloak:'#0f766e',hair:'#592d26'},t);
  for(const [i,step] of room.steps.entries()){
    if(!showsTownStep(room, i, game.errand)) continue;
    for(const obj of townTargets(room,i)){
      if(!onLift){
        if (['Tomas', 'Mara', 'Nell'].includes(step.art)) {
          if(i>=game.errand||step.art!=='Tomas')drawNpc(ctx,{...obj,name:step.art},t);
        }else {
          const active=i===game.errand;
          const age=game.time-game.lastTownAction;
          const strike=active && age<.85 ? 1-age/.85 : 0;
          const art=(obj.food || (step.art==='bread' && room.alone && game.player.breakfast))==='cinnamon twist'?'twist':step.art;
          landmark(ctx,art,obj.x,obj.y,i<game.errand || (active && game.mode==='dialogue'),t,strike);
          if(strike && art==='bell'){
            ctx.save();ctx.globalAlpha=strike;ctx.strokeStyle='#ffe6a2';ctx.lineWidth=3;
            ctx.beginPath();ctx.arc(obj.x,obj.y-52,28+(1-strike)*75,0,Math.PI*2);ctx.stroke();ctx.restore();
          }
        }
      }
      if(i===game.errand && game.mode==='playing'){
        const h=['lamp','plate','door','shelf'].includes(step.art)?124:step.art==='bell'?105:78;
        const y=obj.y-h+Math.sin(t*3)*3;
        const text=townText(obj.name,game.player)+(step.rings?' '+game.rings+'/3':'');
        ctx.font='bold 13px monospace';ctx.textAlign='center';
        const width=text.length*8+20;
        rect(obj.x-width/2,y-15,width,22,'#151627ed');
        ctx.fillStyle='#ffdc87';ctx.fillText(text,obj.x,y);
        rect(obj.x-6,y+9,12,4,'#ffcf64');rect(obj.x-3,y+13,6,4,'#ffcf64');
      }
    }
  }

  const targets=townTargets(room,game.errand);
  const p=game.player;
  const distance=o=>Math.hypot(o.x-p.x,o.y-p.y);
  const target=targets.reduce((best,o)=>distance(o)<distance(best)?o:best);
  const frame=game.cameraFrame();
  const sx=frame.left+target.x*frame.scale,sy=frame.top+target.y*frame.scale;
  const offscreen=sx<24 || sx>game.canvas.width-24 || sy<30 || sy>game.canvas.height-24;
  if(game.mode==='playing' && offscreen && distance(target)>85){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(target.y-p.y,target.x-p.x));
    ctx.beginPath();ctx.moveTo(56,0);ctx.lineTo(42,-7);ctx.lineTo(42,7);ctx.fillStyle='#ffe69a';ctx.fill();ctx.restore();
  }
  if(game.friend)drawNpc(ctx,game.friend,t);
}

export function skyline(ctx,w,h,time) {
  ctx.save();
  const sky=ctx.createLinearGradient(0,0,0,h);
  ['#131634','#392864','#9a486f','#fa8866','#ffc475','#4b3760'].forEach((color,i)=>sky.addColorStop([0,.22,.43,.56,.66,1][i],color));
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))};
  const disc=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
  const peak=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-a,y);ctx.lineTo(x,y-b);ctx.lineTo(x+a,y);ctx.fill()};
  const s=Math.min(w/920,h/620),cx=w*.748;
  for(let i=0;i<83;i++)rect((i*379)%w,(i*119)%(h*.39),2,2,'rgba(255,241,205,'+(.55+.32*Math.cos(time*1.4+i))+')');
  townGlow(ctx,cx+44*s,h*.35,230*s,'#ffae69b3');
  disc(cx+44*s,h*.35,95*s,'#ffe1a2');
  for(let i=0;i<15;i++){
    const x=(i*287+time*(3+i%4))%(w+260)-200,y=h*(.2+.028*(i%11));
    rect(x,y,150*s,6*s,'#ffb28232');rect(x+50*s,y-6*s,82*s,6*s,'#ffba9144');
  }
  for(let layer=0;layer<3;layer++){
    const color=['#684064','#38274c','#1d1c37'][layer];
    for(let i=0;i<36;i++){
      const x=(i+.27*layer)*w/34, y=h*(.64+.094*layer-.111*Math.abs(Math.sin(i*77+layer)));
      rect(x,y,w/33,h-y,color);peak(x+w/68,y+1,w/61,h*(.022+i%4*.014),color);
      for(let j=0;j<4;j++)if((i+j+layer)%3)rect(x+6,y+10+j*16,4,7,(i+j)%4?'#faab6188':'#ffd481');
    }
  }
  ctx.save();ctx.translate(cx,h*.67);ctx.scale(s,s);
  for(const side of [-1,1]){
    const x=side*57;
    rect(x-15,-116,30,185,'#28203e');peak(x,-116,21,69,'#372344');rect(x-4,-105,8,30,'#f8a45e');
    rect(x-1,-204,2,25,'#342141');
  }
  rect(-43,-222,86,290,'#221e38');rect(-32,-220,64,253,'#452845');
  rect(-50,-225,100,10,'#211d35');peak(0,-225,56,99,'#201c36');
  rect(-2,-348,4,35,'#221e38');rect(0,-345,31,9,'#d64c52');rect(23,-336,21,6,'#ea6b5d');
  for(let i=-1;i<=1;i++){rect(i*20-5,-119,10,86,'#1a1830');rect(i*20-3,-115,6,56,'#f79b4b')}
  rect(-48,-141,96,7,'#18172b');disc(0,-180,32,'#15172e');disc(0,-180,27,'#ffda83');
  for(let i=0;i<12;i++)rect(Math.cos(i*Math.PI/6)*22-1,-181+Math.sin(i*Math.PI/6)*22,3,3,'#713a3b');
  ctx.save();ctx.translate(0,-180);ctx.rotate(time*.035);rect(-1,-20,3,22,'#361f37');ctx.rotate(-2.1);rect(-2,-14,4,16,'#361f37');ctx.restore();
  townGlow(ctx,0,-180,79,'#ffbf4d41');
  ctx.restore();
  for(let i=0;i<8;i++){
    const x=i*w/7;
    rect(x-12,h*.78,24,h*.22,'#111326');
    ctx.strokeStyle='#111326';ctx.lineWidth=23;
    ctx.beginPath();ctx.arc(x+w/14,h*.81+w/14,w/14,Math.PI,Math.PI*2);ctx.stroke();
  }
  rect(0,h*.765,w,h*.028,'#111326');rect(0,h*.76,w,4,'#e08b53');
  for(let i=0;i<24;i++){
    const x=(i*169+Math.sin(time*.4+i)*22+w)%w,y=h-((i*271+time*(8+i%7))%(h*1.1));
    const a=(3+i%4)*s;
    townGlow(ctx,x,y,a*5,'#ff8d4577');rect(x-a,y-a,a*2,a*2.4,'#ffa64c');rect(x-a*.6,y-a*.6,a*1.2,a*1.6,'#ffdf84');
  }
  ctx.restore();
}
