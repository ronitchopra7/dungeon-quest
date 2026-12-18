// Each answer changes the local mission and the boss encounter.
export const districts = [
  null,
  { id:'lanterns', title:'Lantern wake', goal:'Lead enemies to the unlit lamps. Each nearby defeat lights one.',
    choices:['Light four lamps. Defeat enemies anywhere inside the wider circles.', 'One lamp is already lit. Light the remaining three inside the smaller circles.'] },
  { id:'garden', title:'Second spring', goal:'Dash through the sleeping bulbs to scatter their seeds.',
    choices:['Each bulb you dash through heals you for 12 HP.', 'The patrol map reveals a route with fewer enemy reinforcements.'] },
  { id:'brake', title:'The missing minute', goal:'Pull the brake when the needle crosses the gold band.',
    choices:['Pull four brakes. You have more time to pull each one.', 'Use a shortcut marked on the time cards. You only need to pull three brakes.'] },
  { id:'mirror', title:'Mirror gallery', goal:'Whirl as a pink bolt approaches to return it to the tower.',
    choices:['Mara lends you her mirror. Reflect five bolts, with room to Whirl from farther away.', 'Use your signed report to open one seal. Reflect four bolts at close range.'] },
  { id:'press', title:'Midnight edition', goal:'Escort the printing cart. Clear guards near its wheels.',
    choices:['Families push alongside you. The cart travels a third faster.', 'The payment orders show a quieter route. Face fewer reinforcements as you escort the cart.'] },
  { id:'locks', title:'Against the river', goal:'Turn the sluice wheels in any order. The current reverses.',
    choices:['Open the side channel to nearly halve the current. Turn each valve yourself.', 'Use the original plans. Turning the first valve also opens a second one.'] },
  { id:'ward', title:'The night train', goal:'Reach each patient and guide them to the field clinic.',
    choices:['The child shows you a shelter in the center. Escort all four patients on shorter trips.', 'The parents escort one patient. Guide the remaining three to the clinic on the left.'] },
  { id:'bells', title:'A borrowed voice', goal:'Ring the three bells in the order shown. Wrong notes call guards.',
    choices:['Ring the first six notes. Mara plays the last two.', 'Take the hidden stair and ring all eight notes. Guards only come if you ring a wrong note.'] },
];

const at = (x,y) => ({x,y});
const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const middle = at(480,290);
const corners = () => [at(255,158),at(710,162),at(710,417),at(255,417)];
const near = (game, radius) => game.mission.points.find(pt=>!pt.done && dist(pt,game.player)<radius);

const missionBounds = {
  lanterns: [-10,-21,10,10], brake: [-24,-24,24,24],
  mirror: [-18,-18,18,18], locks: [-22,-22,22,22],
  ward: [-9,-19,9,12], bells: [-18,-20,18,7],
};

export function missionFootprints(mission) {
  if (!mission) return [];
  if (mission.id === 'press') {
    const { x, y } = mission.cart;
    return [[x - 29, y - 22, x + 29, y + 14]];
  }
  const bounds = missionBounds[mission.id];
  if (!bounds) return []; // The dash-through flower beds are contact triggers.
  return mission.points.filter(point => mission.id !== 'ward' || !point.done && point !== mission.passenger)
    .map(point => [point.x + bounds[0], point.y + bounds[1], point.x + bounds[2], point.y + bounds[3]]);
}

function closest(m,p) {
  return m.points.filter(pt=>!pt.done).sort((a,b)=>dist(a,p)-dist(b,p))[0];
}

export function beginMission(game, room) {
  const n=game.chapterIdx, aid=game.player.decisions[n]!==1;
  const m=game.mission={
    ...districts[n], aid, elapsed:0, step:0, wave:0, next:1.5, pulse:0,
    points:corners(), radius:65, progress:0,
  };
  const p=game.player;
  switch(m.id){
    case 'lanterns':
      m.radius=aid?153:115;
      if(!aid)m.points.pop();
      break;
    case 'garden':
      m.points.push({...middle},at(835,285),at(127,290));
      m.radius=50;
      break;
    case 'brake':
      m.points=[at(296,285),at(655,285),at(475,170),at(475,417)];
      if(!aid)m.points.pop();
      m.window=aid?.23:.15;
      break;
    case 'mirror':
      m.points=[at(760,290)];
      m.radius=aid?145:107;
      m.fire=1.1;
      m.limit=aid?5:4;
      p.whirlCd=0;
      break;
    case 'press':
      m.points=[at(182,305),at(340,185),at(585,390),at(822,255)];
      m.cart={...m.points[0]};
      m.radius=138;
      m.step=1;
      break;
    case 'locks':
      m.points.push({...middle});
      m.radius=76;
      break;
    case 'ward':
      m.clinic=aid?{...middle}:at(125,290);
      if(!aid)m.points.splice(0,1);
      m.radius=56;
      break;
    case 'bells':
      m.points=[at(245,340),at(480,180),at(715,340)];
      m.notes=aid?[0,1,2,1,0,2]:[0,1,2,1,0,2,0,1];
      m.limit=m.notes.length;
      break;
  }
  m.limit ??= m.points.length;
  m.target=targetFor(m,p);
}

function targetFor(m,p){
  switch(m.id){
    case 'press':return m.cart;
    case 'bells':return m.points[m.notes[m.step]];
    case 'mirror':return null;
    case 'ward':if(m.passenger)return m.clinic;
  }
  return closest(m,p);
}

export function missionHint(game) {
  const m=game.mission;
  const count=' · '+m.step+'/'+m.limit;
  switch(m.id){
    case 'lanterns':return 'Defeat foes inside a gold circle'+count;
    case 'garden':return 'Dash {dash} through a bulb'+count;
    case 'brake':return (m.ready?'PULL NOW · {f}':'Wait for gold, then press {f}')+count;
    case 'mirror':return (m.ready?'WHIRL NOW · {k}':'Watch the pink bolt · Whirl {k}')+count;
    case 'press':return (m.blocked?'Clear the wheels':m.moving?'Cart moving':'Stay near the cart')+' · '+Math.floor(m.progress*100)+'%';
    case 'locks':return 'Turn {f} · Current '+(m.flow>0?'→':'←')+count;
    case 'ward':return (m.passenger?'Guide them to the green cross':'Approach a patient')+count;
    case 'bells':return 'Ring {f} · '+m.notes.map((v,i)=>i<m.step?'✓':i===m.step?'['+(v+1)+']':v+1).join('  ');
  }
}

function mark(game,pt,note){
  const m=game.mission;
  if(pt && !pt.done){
    if(!['mirror','bells'].includes(m.id))pt.done=true;
    game.spawnParticles(pt.x,pt.y,'#ffdf89',13);
    game.playNote(note??m.step%5);
    m.step++;
    m.pulse=.42;
  }
}

export function missionKill(game,enemy){
  const m=game.mission;
  if(m?.id!=='lanterns') return;
  const lamp=closest(m,enemy);
  if(lamp && dist(lamp,enemy)<=m.radius)mark(game,lamp);
}

export function missionWhirl(game){
  const m=game.mission;
  if(m?.id!=='mirror')return;
  const p=game.player;
  let reflected=false;
  for(const bolt of game.projectiles){
    if(!bolt.mirror || bolt.returning || dist(p,bolt)>m.radius)continue;
    bolt.returning=true;
    bolt.color='#67e8f9';
    reflected=true;
  }
  p.whirlCd=reflected?.5:1.15;
  if(reflected)game.playNote(3);
}

export function missionAction(game){
  const m=game.mission;
  if(!m || m.step>=m.limit)return;
  const pt=near(game,m.radius);
  if(!pt || m.cooldown>0)return;
  m.cooldown=.2;
  switch(m.id){
    case 'brake':
      if(m.ready)mark(game,pt);
      else {m.cooldown=.5;game.spawnFloatText(pt.x,pt.y-56,'WAIT FOR GOLD','#ffba77')}
      break;
    case 'locks':
      mark(game,pt);
      if(!m.aid && m.step===1)mark(game,closest(m,middle));
      break;
    case 'bells': {
      const bell=m.points.indexOf(pt);
      if(m.notes[m.step]===bell)mark(game,pt,bell);
      else {
        game.playNote(0);
        game.spawnFloatText(pt.x,pt.y-58,'WRONG BELL','#fb7185');
        summon(game,1);
      }
    }
  }
}

function summon(game,count){
  if(game.enemies.length>=6)return;
  const m=game.mission, room=game.trialRoom;
  const team=Array.from({length:count},(_,n)=>room.team[(n+m.wave)%2]);
  game.spawnTeam(room,team,true);
  for(const [i,e] of game.enemies.slice(-count).entries()){
    e.x=game.player.x>480?120:840;
    e.y=138+((i+m.wave)%3)*149;
    e.noLoot=true;
    e.xp=0;
  }
  m.wave++;
}

function mirror(game,m,dt){
  const p=game.player,source=m.points[0];
  m.fire-=dt;
  m.ready=false;
  if(m.fire<=0){
    const angle=Math.atan2(p.y-source.y,p.x-source.x);
    game.projectiles.push({...source,mirror:true,life:6,radius:12,color:'#ff66b4',
      vx:Math.cos(angle)*205,vy:Math.sin(angle)*205,damage:21});
    m.fire=2.45;
  }
  for(const b of game.projectiles){
    if(!b.mirror || b.life<=0)continue;
    if(b.returning && dist(b,source)<24){
      b.life=0;
      if(m.step<m.limit)mark(game,source);
      continue;
    }
    const target=b.returning?source:p;
    const speed=b.returning?540:205;
    const d=dist(b,target)||1;
    b.vx=(target.x-b.x)*speed/d;
    b.vy=(target.y-b.y)*speed/d;
    if(!b.returning && d<m.radius)m.ready=true;
  }
}

function advance(game,m,dt){
  const p=game.player;
  const pt=near(game,m.radius);
  switch(m.id){
    case 'garden':
      if(pt && p.dashTimer>0){
        mark(game,pt);
        p.dashCd=.24;
        if(m.aid)p.hp=Math.min(p.maxHp,p.hp+12);
      }
      break;
    case 'brake':
      m.needle=.5+.5*Math.sin(m.elapsed*2.25);
      m.ready=Math.abs(m.needle-.5)<m.window;
      break;
    case 'mirror':mirror(game,m,dt);break;
    case 'press': {
      const c=m.cart,goal=m.points[m.step];
      m.blocked=game.enemies.some(e=>e.hp>0 && dist(c,e)<79);
      m.moving=dist(c,p)<m.radius && !m.blocked;
      if(m.moving){
        const ratio=Math.min(1,dt*(m.aid?76:57)/(dist(c,goal)||1));
        c.x+=(goal.x-c.x)*ratio;
        c.y+=(goal.y-c.y)*ratio;
        if(dist(c,goal)<1)mark(game,goal);
      }
      m.progress=(c.x-182)/640;
      break;
    }
    case 'locks':
      m.flow=Math.cos(m.elapsed*1.12)*(m.aid?55:104);
      if(p.dashTimer<=0)p.x=Math.min(904,Math.max(56,p.x+m.flow*dt));
      break;
    case 'ward':
      if(!m.passenger && pt)m.passenger=pt;
      if(m.passenger && dist(p,m.clinic)<m.radius){
        mark(game,m.passenger);
        m.passenger=null;
        p.hp=Math.min(p.maxHp,p.hp+15);
      }
      break;
  }
}

export function updateMission(game,room,dt){
  const m=game.mission,p=game.player;
  m.elapsed+=dt;
  m.cooldown=Math.max(0,(m.cooldown||0)-dt);
  m.pulse=Math.max(0,m.pulse-dt);
  if(m.step<m.limit)advance(game,m,dt);
  if(m.step>=m.limit){
    game.enemies=[];
    game.mission=null;
    game.settleRoom();
    game.spawnPortal(true);
    const xp=30+30*game.chapterIdx;
    game.gainXp(xp);
    p.gold+=25;
    game.spawnFloatText(p.x,p.y-67,'+'+xp+' XP   +25g','#fde68a');
    game.saveGame();
    return;
  }
  m.target=targetFor(m,p);
  m.next-=dt;
  if(m.next<=0 && game.enemies.length<4 && m.id!=='mirror' && !(m.id==='bells'&&!m.aid)){
    const sparse=(m.id==='garden'||m.id==='press')&&!m.aid;
    summon(game,m.wave===0?3:sparse?1:2);
    m.next=sparse?7:m.id==='bells'?8:4.8;
  }
}

// Smaller versions of district mechanics teach the rules outside the main mission.
const tactics = [
  '', 'Fight in lamplight for 30% stronger hits.',
  'Dash through a flower to heal and scatter frost.',
  'Lure enemies into the furnace strip before it ignites.',
  'Whirl returns nearby enemy shots.',
  'Fight beside the moving banner to recharge Whirl twice as fast.',
  'The current pushes everyone. Dash to cut across it.',
  'Stand on the green cross to draw from its healing supply.',
  'Every eighth beat freezes enemies briefly.',
];

export function beginField(game,room){
  const n=game.chapterIdx;
  game.field={
    district:n,t:0,hint:tactics[n],x:room.formation==='arc'?550:360,y:290,
    charges:4, timer:2.6, direction:room.formation==='flanks'?-1:1,
  };
}

export function updateField(game,dt){
  const f=game.field,p=game.player;
  f.t+=dt;
  f.timer-=dt;
  switch(f.district){
    case 1: f.lit=dist(p,f)<114;break;
    case 2:
      if(p.dashTimer>0 && dist(p,f)<55 && f.charges>0){
        p.hp=Math.min(p.maxHp,p.hp+10);
        f.charges--;
        game.spawnParticles(f.x,f.y,'#a5f3fc',16);
        for(const e of game.enemies)if(dist(e,f)<235)e.chillTimer=3;
        f.x=f.x<480?680:245;f.y=f.y<290?411:166;
      }
      break;
    case 3:
      if(f.timer<=0){
        if(Math.abs(p.x-f.x)<64 && p.invuln<=0)game.hurtPlayer(21);
        for(const e of game.enemies)if(Math.abs(e.x-f.x)<64&&!e.guarded){
          e.hp-=Math.min(87,e.maxHp*.44);e.hurtTimer=.17;
        }
        for(let y=90;y<520;y+=68)game.spawnParticles(f.x,y,'#ff8d47',6);
        f.x=f.x>480?310:642;f.timer=3.2;
      }
      break;
    case 5:
      f.x=480+275*Math.sin(f.t*.6);f.y=290+130*Math.cos(f.t*.85);
      if(dist(p,f)<130)p.whirlCd=Math.max(0,p.whirlCd-dt);
      break;
    case 6:
      f.flow=72*Math.sin(f.t*1.18)*f.direction;
      for(const actor of [...game.enemies,p])if(!actor.dashTimer && !actor.rush){
        actor.x=Math.max(56,Math.min(904,actor.x+f.flow*dt));
      }
      break;
    case 7:
      if(f.charges>0 && dist(p,f)<68 && f.timer<=0 && p.hp<p.maxHp){
        p.hp=Math.min(p.hp+10,p.maxHp);
        f.timer=1.25;f.charges--;
        game.spawnFloatText(p.x,p.y-30,'WARD +10','#71f5c4');
      }
      break;
    case 8:
      if(f.timer<=0){
        f.timer=4.8;
        game.playNote(2);
        for(const e of game.enemies)e.stunTimer=Math.max(1.05,e.stunTimer);
        game.spawnFloatText(p.x,p.y-42,'TIME STOP','#ffe6a7');
      }
      break;
  }
}

export function reflectField(game){
  if(game.field?.district!==4)return;
  const p=game.player;
  for(const bolt of game.projectiles){
    if(!bolt.fromPlayer && dist(bolt,p)<145){
      bolt.vx*=-1.55;bolt.vy*=-1.55;bolt.fromPlayer=true;
      bolt.color='#93f3ff';bolt.life=2;bolt.damage*=3;bolt.homing=true;
    }
  }
}
