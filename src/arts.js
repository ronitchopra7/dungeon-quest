// Origin techniques and learned arts share the same damage, guard and reward rules as weapons.
export const signatures = {
  resilient: ['Iron Oath','Take no damage for 2.5s. Strike nearby foes harder at low HP.',14,'#ffbd65'],
  swift: ['Slipstream','Gain 55% speed and faster weapon attacks for 5s. Refresh Dash.',13,'#86edff'],
  keen: ['Expose','Mark every current enemy for guaranteed critical hits for 4s.',15,'#fde68a'],
  keeper: ['Bulwark','Restore your block and erase hostile shots. Each erased shot boosts the blast.',12,'#7dd3fc'],
  mender: ['Second Wind','Recover 28% HP. Cleanse nearby shots and slow nearby enemies.',22,'#6ee7b7'],
  bell: ['Peal','Send three widening sound waves through the crowd. Refresh Whirl.',15,'#fcd34d'],
  courier: ['Night Run','Blink behind the nearest foe, strike them and charge your next attack.',9,'#c4b5fd'],
  scout: ['Deadeye','Shoot the farthest foe. Damage increases with distance.',10,'#fb7185'],
  alchemist: ['Wildfire','Ignite the nearest group. Leave a burning pool for 5s.',14,'#ff914d'],
};
export const arts = [
  {id:'chain', chapter:2, name:'Arc Relay', desc:'Lightning jumps to up to five enemies, up to 300 apart.', cd:9,color:'#6ee7ff'},
  {id:'well', chapter:4, name:'Star Well', desc:'Pull lesser foes into a crushing vortex for 4s.',cd:14,color:'#c4a4ff'},
  {id:'haven', chapter:6, name:'Haven', desc:'Stand in the sanctuary to heal and stop incoming shots for 5s.',cd:20,color:'#56efc0'},
  {id:'eclipse', chapter:8, name:'Eclipse', desc:'Strike all enemies. Triple damage below 35% health.',cd:16,color:'#ff8888'},
];
export const talents = [
  ['tempo','Quickening','10% shorter signature cooldown per rank.'],
  ['force','Resonance','25% more damage from signature and learned attacks per rank.'],
  ['spring','Renewal','Recover 4 HP per rank when you cast either technique.'],
];
export function signature(p) { return signatures[p.traitId] || signatures.resilient; }
export function learned(p) { return arts.find(a=>a.id===p.art && a.chapter<=p.artChapter); }
export function signatureCD(p) {return signature(p)[2]*(1-.1*p.talents.tempo)}
export function rewardSparks(g,room) {
  const p=g.player;
  if(p.sparkClaims[room.id])return;
  const amount=room.boss?3:room.elite||room.type==='mission'?2:1;
  p.sparkClaims[room.id]=true;
  p.sparks+=amount;
  g.spawnFloatText(p.x,p.y-89,'+'+amount+' ◆ Sparks · Click ◆ to forge','#6ee7ff');
  g.addCombatEffect('spark', p.x, p.y);
  g.playNote(2);
}
export function invest(g,key) {
  const p=g.player, rank=p.talents[key], price=2+2*rank;
  if(!talents.some(([id])=>id===key)||rank>=4||p.sparks<price)return false;
  p.sparks-=price;
  p.talents[key]++;
  g.saveLoadout();
  return true;
}
const distanceTo=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function strike(g,e,damage,color) {
  g.damageEnemy(e,damage*(1+.25*g.player.talents.force),{color});
}
function effect(g,kind,center,radius,color,duration,target) {
  g.techEffects.push({kind,x:center.x,y:center.y,radius,color,duration,life:duration,
    end:target && {x:target.x,y:target.y},tick:0,count:0});
}
const safeShot=pr=>pr.fromPlayer||pr.mirror||pr.returning;
export function castArt(g,origin) {
  const p=g.player, a=learned(p);
  if(g.peaceful||g.mode!=='playing'||(origin?p.sigCd>0:!a||p.artCd>0))return;
  if(g.portal || (!g.enemies.length && !g.mission && !g.reserveTimer))return;
  const name=origin?signature(p)[0]:a.name, color=origin?signature(p)[3]:a.color;
  const id=origin?p.traitId:a.id;
  const foes=g.enemies.filter(e=>e.hp>0&&!e.guarded).sort((x,y)=>distanceTo(p,x)-distanceTo(p,y));
  const near=foes[0],far=foes.at(-1);
  if(!near && !['haven','keeper','resilient','swift','mender','bell'].includes(id)){
    g.spawnFloatText(p.x,p.y-45,'No target',color);return;
  }
  if(origin)p.sigCd=signatureCD(p);
  else p.artCd=a.cd;
  if(p.forged.shelter)p.invuln=Math.max(p.invuln,1);
  if(p.forged.relay){
    const other=origin?'artCd':'sigCd';
    p[other]=Math.max(0,p[other]-4);
  }
  const power=42+6*p.level;
  const blast=(radius,damage)=>{
    effect(g,'ring',p,radius,color,.42);
    for(const e of foes)if(distanceTo(e,p)<=radius+e.radius)strike(g,e,damage,color);
  };
  const cleanse=radius=>{
    const n=g.projectiles.length;
    g.projectiles=g.projectiles.filter(pr=>safeShot(pr)||distanceTo(pr,p)>radius);
    return n-g.projectiles.length;
  };
  switch(id){
    case 'resilient':
      p.invuln=Math.max(p.invuln,2.5);
      effect(g,'aura',p,34,color,2.5);
      blast(155,power*(2-p.hp/p.maxHp));break;
    case 'swift':
      p.haste=5;p.dashCd=0;effect(g,'aura',p,29,color,5);break;
    case 'keen':
      for(const e of foes)e.exposed=4;
      break;
    case 'keeper':
      p.guardReady=true;blast(200,power*(1+.3*Math.min(6,cleanse(Infinity))));break;
    case 'mender':
      p.hp=Math.min(p.maxHp,p.hp+Math.ceil(.28*p.maxHp));
      cleanse(170);effect(g,'ring',p,170,color,.5);
      for(const e of foes)if(distanceTo(p,e)<170)e.chillTimer=4;
      break;
    case 'bell':
      p.whirlCd=0;effect(g,'peal',p,255,color,1.3);break;
    case 'courier': {
      const dest={x:Math.max(g.wallPad,Math.min(g.roomW-g.wallPad,near.x+(near.x>p.x?40:-40))),y:near.y};
      effect(g,'beam',p,0,color,.3,dest);
      Object.assign(p,dest,{chargedAttack:true,attackCd:0,invuln:Math.max(.5,p.invuln)});
      strike(g,near,power,color);break;
    }
    case 'scout':
      effect(g,'beam',p,0,color,.35,far);
      strike(g,far,power*(1+distanceTo(p,far)/310),color);break;
    case 'alchemist':
      effect(g,'fire',near,130,color,5);break;
    case 'chain': {
      let source=p;
      for(let i=0;i<5&&foes.length;i++){
        foes.sort((x,y)=>distanceTo(source,x)-distanceTo(source,y));
        const e=foes.shift();
        if(i && distanceTo(source,e)>300)break;
        effect(g,'beam',source,0,color,.45,e);strike(g,e,power,color);source=e;
      }
      break;
    }
    case 'well':effect(g,'well',near,180,color,4);break;
    case 'haven':effect(g,'haven',p,106,color,5);break;
    case 'eclipse':
      for(const e of foes){
        effect(g,'ring',e,62,color,.55);
        strike(g,e,power*(e.hp<.35*e.maxHp?3:1),color);
      }
      break;
  }
  p.hp=Math.min(p.maxHp,p.hp+4*p.talents.spring);
  g.spawnFloatText(p.x,p.y-48,name,color);
  g.spawnParticles(p.x,p.y,color,12);
  if(id!=='bell')g.playNote(origin?1:2);
}

export function tickArts(g,dt) {
  const p=g.player;
  for(const k of ['sigCd','artCd','haste'])p[k]=Math.max(0,p[k]-dt);
  for(const e of g.enemies)if(e.exposed>0)e.exposed-=dt;
  for(const fx of g.techEffects){
    fx.life-=dt;fx.tick-=dt;
    const kind=fx.kind;
    if(kind==='haven'){
      if(distanceTo(fx,p)<=fx.radius)p.hp=Math.min(p.maxHp,p.hp+dt*p.maxHp*.075);
      g.projectiles=g.projectiles.filter(pr=>safeShot(pr)||distanceTo(fx,pr)>fx.radius);
    }
    if(!['peal','fire','well'].includes(kind))continue;
    const pulse=fx.tick<=0 && fx.count<(kind==='peal'?3:kind==='fire'?10:8);
    if(pulse){
      fx.count++;fx.tick+=.5;
      if(kind==='peal'){
        fx.radius=75+60*fx.count;
        effect(g,'ring',fx,fx.radius,fx.color,.4);
        g.playNote(fx.count-1);
      }
    }
    for(const e of g.enemies){
      const d=distanceTo(fx,e);
      if(e.hp<=0||d>fx.radius||e.guarded)continue;
      if(kind==='well'&&!e.isBoss&&!e.elite){
        const k=Math.min(1,dt*4);
        e.x+=(fx.x-e.x)*k;e.y+=(fx.y-e.y)*k;
      }
      if(pulse)strike(g,e,(42+6*p.level)*(kind==='peal'?.58:.29),fx.color);
    }
  }
  if(g.techEffects.length)g.techEffects=g.techEffects.filter(f=>f.life>0);
}
export function drawArts(c,g) {
  c.save();
  for(const e of g.enemies)if(e.exposed>0){
    c.strokeStyle='#ffe686';c.lineWidth=2;c.beginPath();c.arc(e.x,e.y,e.radius+6,0,Math.PI*2);c.stroke();
  }
  for(const f of g.techEffects){
    if(f.kind==='peal')continue;
    c.save();
    const center=f.kind==='aura'?g.player:f;
    c.translate(center.x,center.y);
    c.strokeStyle=f.color;c.lineWidth=3;c.globalAlpha=Math.min(1,f.life*4);
    if(f.end){
      c.beginPath();c.moveTo(0,0);c.lineTo(f.end.x-f.x,f.end.y-f.y);c.stroke();
    }else{
      const r=f.kind==='ring'?f.radius*(1-f.life/f.duration):f.radius;
      c.fillStyle=f.color+'20';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke();
      c.fillStyle=f.color;c.rotate(g.time*1.5);
      for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.fillRect(r-6,-2,9,4)}
    }
    c.restore();
  }
  c.restore();
}
