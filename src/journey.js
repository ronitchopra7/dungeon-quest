import { districts } from './trials.js?v=classic33';
// Each chapter has a person to meet, a decision, a playable consequence and a later reply.
const letters = [
  {
    who: 'Iva', role: 'Lift operator', place: 'The spare chair', task: 'Relight the lamps along the lift shaft',
    lines: [
      'Mind the chair. My boy used to sit there and read me the racing results. He always let my horse win.',
      'I saw your name on his transfer slip. Your pen makes a little hook on the last letter.',
      'The shaft has enough wire for one signal. The bunkhouse is full of people who think they’re alone. The records office has the names of everyone taken from here.',
    ],
    options: [
      ['Call the bunkhouse', 'Iva reads the racing results down the line. Halfway through, a voice interrupts. “Mum, that horse retired.”', 'Iva saved me a seat at her son’s first race. His horse came last.'],
      ['Call the records office', 'A clerk stays on the line until you’ve copied all forty names. Iva makes you spell the seventh twice. “He has his father’s name.”', 'Forty families got letters in Iva’s careful hand. She delivered the seventh herself.'],
    ],
    elite: 'The Tollkeeper',
  },
  {
    who: 'Ren', role: 'Mushroom grower', place: 'A small green thing', task: 'Carry the seed lamp across the nursery',
    lines: [
      'We used to cut the tops off the milk bottles and grow onions in them. You’d be surprised what wants to live down here.',
      'I see the light under your sleeve. It grew on my hands too. Upstairs they called me dangerous. Down here they still call me Ren.',
      'Tomas grew this one. He meant to give it to his sister. Then the guards took him to the pumps.',
      'There’s a list of the guards’ routes scratched into the pot. The clay will break if you take a rubbing. I can save the roots or the writing.',
    ],
    options: [
      ['Wrap the roots', 'Ren puts the onion in your breast pocket. For the rest of the climb you smell faintly of someone’s kitchen.', 'Mara planted the onion in a cracked blue cup. It put out two green shoots.'],
      ['Make the rubbing', 'You press the clay into your ledger. The guards take the same path every Thursday. So do the prisoners who follow them out.', 'Ren walked six growers out along the route we copied. They brought cuttings.'],
    ],
    elite: 'Glasswing',
  },
  {
    who: 'Ada', role: 'Foundry apprentice', place: 'A minute missing', task: 'Hold the brake while the workers cross',
    lines: [
      'Listen. The big gear skips a tooth every minute. We built that in. It’s the only break we get.',
      'When it skips, I can slip a hand inside and turn the wheel once. Left opens the infirmary. Right opens the door to the time cards.',
      'My father lost a hand here. They told him he’d never worked a day in his life.',
    ],
    options: [
      ['Open the infirmary', 'Two nurses come out carrying a man between them. Ada takes his good hand. You turn away to give them a minute.', 'Ada’s father taught himself to write left-handed. His first word was her name.'],
      ['Take the time cards', 'Ada holds the stack against her chest. “Twenty-three years,” she says. “They owe him twenty-three years.”', 'The foundry paid Ada’s father. He bought the clock above the gate and took out its hands.'],
    ],
    elite: 'The Timekeeper',
  },
  {
    who: 'Mara', role: 'Old friend', place: 'The roof we knew', task: 'Light a path through the falling ash',
    lines: [
      'I kept hearing you hit the bottom. All night, every time I blinked. And now you’re standing here and I can’t think of a single decent thing to say.',
      'I found this in your desk. My first letter asking you to look for Tomas. You stamped it CLOSED.',
      'Tell me what happened. Please.',
    ],
    options: [
      ['“I was afraid.”', '“So was I.” She sits beside you. Your shoulders touch. Neither of you moves until the bells stop.', 'Mara kept a chair beside hers at the hearings. I sat in it every day.'],
      ['“I trusted the records.”', '“Then write down what you did.” You reopen the file. This time you sign your name in front of her.', 'My signed confession was the first page read aloud at the inquiry. Mara read the second.'],
    ],
    elite: 'The Censor',
  },
  {
    who: 'Nell', role: 'Printer', place: 'The other poster', task: 'Keep the presses turning through the raid',
    lines: [
      'The tower wants the whole run collected before dawn. After Tomas disappeared I kept printing their notices. I told myself keeping the press open meant I could help later.',
      'The hymnal’s full now. I have enough ink to put the missing workers’ faces on every corner, or enough to send the payment orders to every household.',
      'Either way, this is the last time I print a name for the tower. What goes on the front page?',
    ],
    options: [
      ['Print the missing faces', 'The first sheet comes out crooked. A guard recognizes his wife, puts down his pike and asks for the whole bundle.', 'The station walls were covered in portraits. People penciled HOME beneath the faces they knew.'],
      ['Print the payment orders', 'At daybreak, the city sees what a life costs. The printers leave a blank line for the names of the buyers.', 'The press stayed open all night. By morning the blank lines were full.'],
    ],
    elite: 'The Paper Crown',
  },
  {
    who: 'Tomas', role: 'Lamplighter', place: 'What the river took', task: 'Carry a dry spark through the sluice gates',
    lines: [
      'I practiced the walk from the lift to our house every night. Forty steps to the baker, nine to the corner, mind the loose stone.',
      'They fixed the stone. I stood in the street this morning and cried over a bit of pavement.',
      'I can lead the families out through the old drain. Or I can show you where they buried the first river engine.',
    ],
    options: [
      ['Walk with the families', 'You take the smallest hand. Tomas counts the steps aloud. A dozen voices join him for the last nine.', 'Tomas walks the children to school now. They stop at every loose stone.'],
      ['Uncover the engine', 'The brass plate reads DONATED TO THE CITY. Tomas rubs at it with his red mitten until you can see your faces.', 'We put the brass plate back over the river. No one will be able to sell it again.'],
    ],
    elite: 'The Drowned Foreman',
  },
  {
    who: 'Dr. Sen', role: 'Night surgeon', place: 'Room nine', task: 'Keep the emergency lights on for the ward',
    lines: [
      'The girl in room nine is awake. She wants to know whether the clocktower can see her if she hides under the sheet.',
      'I told her no. I have no idea whether that’s true.',
      'Her mother’s outside with a wrench and a hundred other parents. They need someone to tell them where to go.',
    ],
    options: [
      ['Stay beside the bed', 'You draw a tiny clocktower on the sheet. She gives it two enormous feet and makes it run away.', 'The girl in room nine drew the cover of this book. The tower is still running.'],
      ['Go to the parents', 'You show them the service entrance. A hundred wrenches come down on a hundred locks. From upstairs you hear a child cheering.', 'The parents brought the broken locks to court. They filled three benches.'],
    ],
    elite: 'The Night Porter',
  },
  {
    who: 'Mara', role: 'Bell keeper', place: 'Before the third ring', task: 'Send the last signal across the rooftops',
    lines: [
      'Do you remember why we picked three rings? One for me, one for Tomas, one for you.',
      'I thought if we all heard the same sound, none of us could ever really go missing.',
      'When this is over, I want one ordinary morning. Bread too hot to hold. My brother complaining about the price. What do you want?',
    ],
    options: [
      ['“A place at your table.”', '“You’ll have to wash up.” She grins. “That’s a binding agreement, archivist.”', 'There were three plates on the table. I washed them twice just to stay a little longer.'],
      ['“To put my name on the truth.”', 'She hands you the pen you left behind. There are little teeth marks on the cap. You’d forgotten you did that.', 'I signed the last page with my old pen. This time I knew every word above my name.'],
    ],
    elite: 'The False Witness',
  },
];

export function expandJourney(chapters) {
  for (const chapter of chapters.slice(1)) {
    const i = chapter.id;
    const story = letters[i - 1];
    const prefix = 'ch' + i + '_';
    const theme = chapter.theme;
    const team = [
      ['skeleton','spore'], ['stalker','spitter'], ['stalker','automaton'], ['stalker','enforcer'],
      ['runner','sentry'], ['runner','keeper'], ['keeper','sentry'], ['runner','sentry'],
    ][i-1];
    const scene = {
      id: prefix + 'promise', type: 'story', story,
      objective: story.place + ' · Walk right and speak to ' + story.who + ' ({f}).',
      npcs: [{ name: story.who, x: 510, y: 295, cloak: story.who === 'Mara' ? '#0f766e' : theme.accent,
        hair: '#78350f', dialogue: story.lines.map(text => ({ speaker: story.who.toUpperCase(), role: story.role, text })),
        onComplete: 'choose' }],
    };
    const mission = { id: prefix + 'mission', type: 'mission', mode: districts[i].id, story, team,
      objective: districts[i].goal, scale: i > 4 ? 1 + (i - 5) * 0.2 : 1 };
    const hunt = { id: prefix + 'hunt', type: 'combat', elite: story.elite,
      objective: story.elite + ' · Defeat the linked guards to break the shield.',
      enemies: [team[0], team[1], team[0], team[1], ...(i >= 4 ? [team[0]] : [])],
      formation: 'arc', scale: i > 4 ? 1.3 + (i - 5) * 0.2 : 1.25 };
    const after = id => chapter.rooms.findIndex(r => r.id === prefix + id) + 1;
    chapter.rooms.splice(after(i >= 5 ? 'witness' : 'combat1'), 0, scene, mission);
    chapter.rooms.splice(after('combat3'), 0, hunt);
  }
}

export function journalEntries(p) {
  return letters.flatMap((entry, index) => {
    const option = entry.options[p.decisions[index + 1]];
    return option ? [{ title: entry.place, name: entry.who, choice: option[0], reply: option[2] }] : [];
  });
}

export function endingLines(p) {
  const entries = journalEntries(p);
  const community = Object.values(p.decisions).filter(v => v === 0).length;
  const publicRecord = entries.length - community;
  const outcome = community > publicRecord
    ? 'The empty tower becomes a kitchen. People come for soup, then stay to help the next family find a name.'
    : community < publicRecord
      ? 'The tower opens as a public archive. Every citizen keeps a key. The first hearing lasts eleven days.'
      : 'The kitchen opens downstairs. The hearings begin upstairs. Each day at noon the witnesses and the cooks trade places.';
  const result = [{ speaker: 'OAKHAVEN', role: 'One year later', important: true, text: outcome }];
  const selected = entries.filter((_,i) => i === 0 || i === Math.floor(entries.length / 2) || i === entries.length - 1);
  for (const entry of selected) result.push({ speaker: '{NAME}', role: entry.title, text: entry.reply });
  result.push({ speaker: 'MARA', role: 'An ordinary morning', text: 'You can put the book down now, {NAME}. Your bread’s getting cold.', important: true });
  return result;
}

const storyMilestones = {
  market: ['You keep the city records. Your best friend Tomas lights its lamps, and his sister Mara keeps the bell.', 'Spend the morning with Tomas.'],
  archives: ['Tomas drew a waterwheel that could use the river to power the streetlamps. He needs your help filing the plan before he takes it to the tower.', 'Find the drawing, file it and leave a spare with Nell, the city printer.'],
  lampwalk: ['Nell kept a spare copy of the waterwheel plan. Tomas will take the original to the tower after his usual round.', 'Help Tomas light the streetlamps, then meet Mara at the bell.'],
  bells: ['Aegis assigned Tomas to work a night shift at the tower. He’s bringing his waterwheel plan to show the engineers.', 'See Tomas off after ringing your childhood signal together.'],
  empty: ['Tomas went to work at the tower last night. He promised you breakfast at eight.', 'Look for Tomas when he misses breakfast.'],
  payroll: ['The tower said Tomas left voluntarily. You closed his file to keep your job at the archives.', 'Check his name against the latest payroll.'],
  prologue_town: ['Tomas’s name appeared on a recent payroll. Aegis sent Mara a receipt claiming he collected his wages in person.', 'Compare the receipt and the payroll with Mara in Lantern Alley.'],
  ch1_combat1: ['Silver-cloaked guards threw you into the Abyss on Director Vane’s orders. Mara rang your old signal from the street.', 'Find out where the guards sent Tomas and follow the lift route back.'],
  ch2_combat1: ['The workers use the old lift shaft to pass news between levels. The route climbs toward the machinery that powers the city.', 'Reach the foundry and look for records of the night shift.'],
  ch3_combat1: ['The deeper works and the city’s clocktower are connected. The shift records can show who worked here and who signed them in.', 'Reach Orin and find a way to release the lift brakes.'],
  ch4_combat1: ['Director Vane oversees the Aegis night shift. Vane’s tower runs on the power taken from people who climb out of the Abyss.', 'Take Vane’s lift key and bring the workers back.'],
  lower_lift: ['Vane’s key unseals the return switch for the workers’ lift. Tomas was assigned to the lower pumps.', 'Call the lift and ring three times so Tomas knows it’s you.'],
  first_air: ['Tomas made it back to the surface. Mara stayed at the landing to send the lift down again for the other workers.', 'Take the long way home with Tomas.'],
  ch5_combat1: ['A forged order names you as Vane’s replacement. Nell, the printer who kept a copy of Tomas’s plans, saw the posters before you fell.', 'Reach Nell’s printworks and find who paid for the posters.'],
  ch5_promise: ['Nell printed a welcome and a memorial for you. The courier paid in brass tokens and headed for the waterworks.', 'Finish the print run with Nell and get past the Marshal’s cordon.'],
  ch6_combat1: ['The Marshal drove the crowd into the flood tunnels. The gates will trap them when the river rises.', 'Find Tomas at the pumps and open the bypass to drain the shelter.'],
  ch6_promise: ['Tomas and the other workers proved that the river could power the hospital. Someone sealed the bypass to keep selling the city Sparks.', 'Get the families out and turn the main wheel.'],
  ch7_combat1: ['River power reached the wards. The night shift orders kept coming, even for children.', 'Help Dr. Sen protect the ward and find who collects payment for each worker.'],
  ch7_promise: ['The three-toothed stamp on the invoices belongs to Marrow, the merchant who helped you climb. He profits each time someone disappears.', 'Get the ward to safety and take the Collector’s register.'],
  ch8_combat1: ['The Collector kept a plate engraved with your signature. Marrow forged the appointment so you would take Vane’s place.', 'Meet Mara at the tower and bring the plate as evidence.'],
  ch8_promise: ['Mara connected the speaking tube to every loudspeaker in the square. The whole city can hear what Marrow says at the roof.', 'Send the signal and get Marrow to admit who sent the workers below.'],
  first_light: ['The city heard Marrow at the roof. The old furnace is still running while Tomas brings the last workers up.', 'Wait for Tomas to clear the lift, then cut the furnace feed.'],
  homecoming: ['The last lift brought the workers home. The river now powers the city, and the families can hear the case in public.', 'Go back to the bakery with Tomas and Mara.'],
  last_page: ['A year later, the town is running on the river engine Tomas planned. The old register is open to a new page.', 'Finish the record together.'],
};

export function journeyStatus(chapter, roomIndex) {
  for (let i = roomIndex; i >= 0; i--) {
    const progress = storyMilestones[chapter.rooms[i].id];
    if (progress) return progress;
  }
  return null;
}

export const favors = [
  null,
  ['The workers whistle before Gravebreak, giving you 0.7s more warning.',
   'The Warden’s file reveals a weak point. Hit him during Gravebreak to bypass his armor.'],
  ['Ren’s roots absorb the poison. Spores leave no lingering pools.',
   'The map marks the gaps. Only two outer blooms sprout per attack.'],
  ['The nurses leave a field kit. The first time you fall below half HP against the Arbiter, recover 35% of max HP.',
   'The time cards reveal the skipped tooth. The press never strikes twice in phase two.'],
  ['Mara holds the light steady. Vane’s safe circle is 50% wider.',
   'Your confession exposes Vane. Survive inside the light to turn Blackout against him for 6% of his max HP.'],
  ['Guards recognize their families. Every other firing lane stands down.',
   'The paymaster freezes the Marshal’s funds. Each volley loses its last round.'],
  ['Families throw you a line. Every high tide readies Dash.',
   'Tomas reverses the pumps. You only need to move a third as far to reach dry ground.'],
  ['Her drawing hides you. Blood Debt can no longer heal the Collector.',
   'The parents break the drain locks. Blood Debt’s reach is cut in half.'],
  ['Mara rings for you. When Marrow reaches half HP, he freezes for 5s and you regain 50% of max HP.',
   'Your signature voids the forged orders. Marrow’s echoes no longer linger at your previous positions.'],
];

export function updateElite(game,e,dt) {
  if (!e.recalled && e.hp <= e.maxHp / 2) {
    e.recalled = true;
    const { team, scale } = game.hunt;
    game.spawnTeam({ formation: 'flanks', scale }, team, true);
    game.spawnFloatText(e.x,e.y-75,'GUARDS RETURN','#67e8f9');
    e.rushCd = Math.min(0.3, e.rushCd);
  }
  e.guarded = game.enemies.some(other => other !== e && other.hp > 0);
  e.rushCd -= dt;
  if (e.rushCd <= 0 && !e.rush) {
    const p = game.player;
    const angle = Math.atan2(p.y-e.y,p.x-e.x);
    e.rush = { dx:Math.cos(angle),dy:Math.sin(angle),left:0.95 };
  }
  if (!e.rush) return;
  const r = e.rush;
  r.left -= dt;
  if (r.left <= 0) {
    e.x += r.dx * 850 * dt;
    e.y += r.dy * 850 * dt;
    if (r.left <= -0.48) { e.rush = null; e.rushCd = e.recalled ? 1.4 : 2.4; e.stunTimer = 0.6; }
  }
}

export function drawElite(ctx, game, e) {
  ctx.save();
  if (e.guarded) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#67e8f9aa';
    for (const other of game.enemies) {
      if (other === e) continue;
      ctx.beginPath(); ctx.moveTo(e.x,e.y); ctx.lineTo(other.x,other.y);ctx.stroke();
    }
    ctx.beginPath();ctx.arc(e.x,e.y,e.radius+8,0,Math.PI*2);ctx.stroke();
  }
  if (e.rush && e.rush.left>0) {
    ctx.save();
    ctx.translate(e.x,e.y);
    ctx.rotate(Math.atan2(e.rush.dy,e.rush.dx));
    ctx.fillStyle='#ef444456';ctx.fillRect(0,-39,410,78);
    ctx.fillStyle='#fca5a5';ctx.fillRect(0,-2,410*(1-e.rush.left/0.95),4);
    ctx.restore();
  }
  ctx.font='bold 13px monospace';ctx.textAlign='center';
  ctx.fillStyle=e.guarded?'#67e8f9':'#fbbf24';
  ctx.fillText(e.elite + (e.guarded?' · SHIELDED':''),e.x,e.y-48);
  ctx.restore();
}

// The quiet rooms share an oil lamp. Each keeps one object from the conversation.
export function drawKeepsake(ctx, chapter, time, npc) {
  const x = npc.x + 78, y = npc.y + 18;
  ctx.save();
  ctx.translate(x,y);
  const light = ctx.createRadialGradient(0,-35,4,0,-35,155);
  light.addColorStop(0,'rgba(255,190,90,0.34)');
  light.addColorStop(1,'rgba(255,162,61,0)');
  ctx.fillStyle=light;
  ctx.fillRect(-160,-195,320,320);
  const rect = (x,y,w,h,c) => { ctx.fillStyle=c;ctx.fillRect(x,y,w,h); };
  const wood='#8f5737', paper='#f8dca6', ink='#463135';
  rect(-36,-14,76,10,wood);
  rect(-31,-4,6,16,ink);rect(28,-4,6,16,ink);
  rect(-32,-35,12,21,ink);rect(-30,-32,8,13,'#fbbf24');
  rect(-28,-29+Math.sin(time*6),4,9,'#fff7cb');
  if (chapter === 1) {
    rect(44,-48,5,62,wood);rect(49,-33,22,4,wood);rect(44,-6,32,6,wood);rect(70,0,5,14,wood);
    rect(-9,-21,22,7,paper);
  } else if (chapter === 2) {
    rect(0,-25,19,11,'#b45332');rect(-2,-29,23,5,'#e78961');
    rect(7,-45,4,16,'#84cc16');rect(2,-45,6,6,'#a3e635');rect(11,-40,7,5,'#4ade80');
  } else if (chapter === 3 || chapter === 7) {
    rect(-4,-20,28,6,'#8e9ea9');rect(-9,-25,6,16,'#d5e2e9');rect(-5,-27,6,4,'#d5e2e9');
    rect(-5,-13,6,4,'#d5e2e9');
  } else if (chapter === 6) {
    for (const offset of [-8,12]) {
      rect(offset,-34,13,20,'#be123c'); rect(offset-4,-26,5,8,'#ef4444');rect(offset,-18,13,4,paper);
    }
  } else {
    rect(-11,-36,34,22,paper);
    for(let i=0;i<4;i++)rect(-7,-32+4*i,19-i*2,2,ink);
    rect(14,-24,6,7,'#b91c1c');
  }
  ctx.restore();
}

// A fork previews the complete deal. Entry rewards are applied before the next
// checkpoint, while encounter rules are rebuilt on retries and reloads.
const pathOption=(id,name,color,icon,deal,rule,extra={})=>({id,name,color,icon,deal,rule,...extra});
export const forks=[
  null,
  [
    pathOption('lift','Lift shaft','#68edd2','+','Skip one fight · Heal 25','', {skip:true,heal:25}),
    pathOption('bones','Bone bridge','#ffb961','◆','Extra skeletons','Clear for 2 bonus Sparks',{extra:['skeleton','skeleton'],bonus:2}),
  ],
  [
    pathOption('roots','Bloodroot grove','#f694ad','♥','Heal 7 per kill','Enemies move 20% faster',{speed:1.2}),
    pathOption('frost','Frostcap beds','#86dbff','❄','Enemies move 35% slower','They have 25% more HP',{speed:.65,hp:1.25}),
  ],
  [
    pathOption('forge','Hammer forge','#ff975a','⚒','Gain 5 attack for the run','Face two extra automatons',{attack:5,extra:['automaton','automaton']}),
    pathOption('rail','Rail yard','#79e6ea','»','Gain 16 speed for the run','Enemies move 30% faster',{move:16,speed:1.3}),
  ],
  [
    pathOption('mirror','Mirror hall','#caabff','◇','Perfect dodge clears shots','And refreshes both arts'),
    pathOption('stairs','Hidden stairs','#ffcf73','↑','Skip one fight','Take a potion with you',{skip:true,potions:1}),
  ],
  [
    pathOption('press','Morning edition','#ffce62','◷','Clear within 35 seconds','Earn 125 bonus gold'),
    pathOption('ink','Invisible ink','#86e4bf','✧','Clear without losing HP','Earn 4 bonus Sparks'),
  ],
  [
    pathOption('wheel','Turbine room','#72c9ff','↻','Kills refresh Whirl','Face three extra hounds',{extra:['runner','runner','runner']}),
    pathOption('drain','Flood bypass','#a8eda3','↑','Skip to the elite hunt','Start with 8s of slow time',{skip:true}),
  ],
  [
    pathOption('ward','Emergency ward','#ff9db2','+','Survive one lethal hit','Enemies have 30% more HP',{hp:1.3}),
    pathOption('supply','Supply depot','#ffcb78','✚','Carry out two potions','Enemies hit 25% harder',{damage:1.25,potions:2}),
  ],
  [
    pathOption('chime','Echo chamber','#be9fff','♫','Arts recharge twice as fast','Kills refresh Void Pulse'),
    pathOption('spire','Lightning rod','#ffe287','ϟ','Deal 60% more damage','Take 40% more damage',{damage:1.4}),
  ],
];

export function takePath(g,gate){
  const p=g.player;
  p.routes[g.chapterIdx]=gate.name;
  p.path={id:gate.id,chapter:g.chapterIdx,room:g.roomIdx+(gate.skip?2:1)};
  p.hp=Math.min(p.maxHp,p.hp+(gate.heal||0));
  p.potions+=gate.potions||0;
  p.attackBonus+=gate.attack||0;
  p.speedBonus+=gate.move||0;
  return p.path.room;
}

export function beginPath(g){
  const path=g.player.path;
  if(path?.chapter!==g.chapterIdx || path.room!==g.roomIdx)return;
  const option=forks[g.chapterIdx]?.find(o=>o.id===path.id);
  if(!option)return;
  g.route={...option,elapsed:0,hit:false};
  if(option.id==='drain')g.player.chronoActive=8;
}

export function finishPath(g){
  const route=g.route;
  if(!route)return;
  const p=g.player;
  const sparks=route.id==='ink'&&!route.hit?4:route.bonus||0;
  const gold=route.id==='press'&&route.elapsed<=35?125:0;
  p.sparks+=sparks;
  p.gold+=gold;
  if(sparks||gold)g.spawnFloatText(p.x,p.y-112,sparks?'+'+sparks+' BONUS SPARKS':'+125 BONUS GOLD','#ffdb73');
  g.route=null;
  delete p.path;
}
