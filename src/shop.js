import { WEAPONS, SHOP_UPGRADES } from './data.js?v=classic33';

export const armors=[
  {id:'leather',name:'Windhide',price:45,defense:6,color:'#64d6b5',desc:'Dash recharges 25% sooner.'},
  {id:'mail',name:'Watchman’s Mail',price:85,defense:18,color:'#b5c5db',desc:'Reliable protection with no movement penalty.'},
  {id:'silk',name:'Starweave',price:110,minLevel:4,defense:8,color:'#cba6ff',desc:'Critical hits shave 0.5s off your signature and learned art.'},
  {id:'thorn',name:'Briar Plate',price:135,minLevel:5,defense:12,color:'#f69382',desc:'When hurt, retaliate against nearby enemies for 40 + 5 per level.'},
  {id:'sun',name:'Dawn Guard',price:185,minLevel:7,defense:14,color:'#ffcd67',desc:'Perfect dodges restore 8 HP.'},
];
export const armorFor=p=>armors.find(a=>a.id===p.armorId);
export const originWeapon=p=>Object.values(WEAPONS).find(w=>w.trait===p.traitId);
export const swingTime=(p,w)=>w.cooldown/(1+p.attackSpeed/100);
export const strikePower=(p,w)=>w.damage+p.attackBonus+(p.level-1)*(w.growth??(w.id==='cleaver'?1:w.id==='daggers'?2:3));
export function stockFor(p,merchant){
  const origin=originWeapon(p);
  return {
    Weapons:[origin,...(merchant.weapons||[]).map(id=>WEAPONS[id])].filter(w=>w&&(!w.trait||w===origin)),
    Armor:armors,
    Training:SHOP_UPGRADES.filter(u=>u.kind==='stat'),
    Relics:SHOP_UPGRADES.filter(u=>u.kind==='relic'),
    Supplies:SHOP_UPGRADES.filter(u=>u.kind==='potion'||u.kind==='supply'),
  };
}
export function offer(p,item,useSparks=false){
  const money=useSparks?p.sparks:p.gold, price=useSparks?sparkPrice(item):item.price;
  const owned=p.ownedWeapons.includes(item.id)||p.ownedArmor.includes(item.id)||p.relics.includes(item.id)||p.storedRelics.includes(item.id);
  const equipped=p.weaponId===item.id||p.armorId===item.id||p.relics.includes(item.id);
  const count=item.kind==='potion'?p.potions:p.purchases[item.id]||0;
  const cap=item.kind==='stat'?3:item.kind==='supply'?1:item.kind==='potion'?potionLimit(p):Infinity;
  const locked=p.level<(item.minLevel||1)||!!(item.trait&&item.trait!==p.traitId);
  const disabled=owned||locked||count>=cap||money<price;
  const label=owned?(equipped?'EQUIPPED':'OWNED'):count>=cap?'MAX':locked?'LV '+item.minLevel:
    money<price?'NEED '+(price-money)+(useSparks?' ◆':'g'):item.type||item.defense?'BUY & EQUIP':'BUY';
  return {disabled,label,count,cap};
}
export function purchase(p,merchant,item,useSparks=false){
  if(!Object.values(stockFor(p,merchant)).some(group=>group.includes(item))||offer(p,item,useSparks).disabled)return false;
  if(item.type){
    p.ownedWeapons.push(item.id);
    p.weaponId=item.id;
  }else if(item.defense){
    p.ownedArmor.push(item.id);
    p.armorId=item.id;
  }else if(item.kind==='relic'){
    (p.relics.length<relicSlots(p)?p.relics:p.storedRelics).push(item.id);
  }else if(item.kind==='potion')p.potions++;
  else {
    p.purchases[item.id]=(p.purchases[item.id]||0)+1;
    if(item.kind==='stat'){
      p[item.stat]+=item.amount;
      if(item.stat==='maxHp')p.hp+=item.amount;
    }
  }
  if(useSparks)p.sparks-=sparkPrice(item);
  else p.gold-=item.price;
  return true;
}

export const forgeSchools={
  Weapons:[
    ['edge','Last Word',3,'Hits deal 40% more damage to enemies below 25% HP.'],
    ['frost','Winter Steel',4,'Critical hits chill their target for 2s.'],
    ['nova','Starfall',5,'Every fifth weapon hit releases a blast for 45 + 5 damage per level.'],
    ['kindle','Cinderbrand',6,'Weapon hits ignite targets for 3s. Burning enemies take 20% more hit damage.'],
    ['shatter','Icebreaker',7,'Whirl deals double damage to chilled enemies.'],
    ['razor','Glass Edge',8,'Critical damage rises from 1.75× to 2.25×.'],
  ],
  Defense:[
    ['patience','Second Breath',2,'Protection after taking damage lasts 1.1s instead of 0.7s.'],
    ['return','Spite',4,'Taking a hit instantly readies Whirl and Dash.'],
    ['barrier','Bottle Shield',5,'Drinking a potion blocks the next damaging hit. One block at a time.'],
    ['resolve','Hold Fast',6,'Take 35% less damage while below 40% HP.'],
    ['mist','Mist Mantle',7,'Hostile shots move 35% slower within 180 units of you.'],
    ['phoenix','Phoenix Heart',16,'Once per boss fight, survive a lethal hit with 60% HP and 3s of protection.'],
  ],
  Movement:[
    ['steps','Quickstep',2,'Dash recharges 20% sooner.'],
    ['grace','Grace Period',3,'Extend the perfect dodge window from 135 to 210 milliseconds.'],
    ['rush','Tailwind',4,'Each kill grants 2s of faster attacks and movement.'],
    ['wake','Cold Wake',5,'Dash chills enemies within 160 units of your starting point for 3s.'],
    ['riposte','Reversal',6,'Perfect dodge counters deal triple damage and stay ready for 3s.'],
    ['echo','Afterimage',12,'Perfect dodges instantly ready your signature and Whirl.'],
  ],
  Abilities:[
    ['orbit','Wide Orbit',3,'Whirl reaches 165 units instead of 110.'],
    ['relay','Crosscurrent',4,'Casting your signature subtracts 4s from your learned art cooldown and vice versa.'],
    ['shelter','Veil',5,'Casting either technique protects you from damage for 1s.'],
    ['gravity','Event Horizon',5,'Void Pulse pulls enemies inward and reaches 260 units.', 'voidPulse'],
    ['clock','Borrowed Time',6,'Chrono-Shatter lasts 6s instead of 4s.', 'chronoShatter'],
    ['silence','Stillpoint',8,'Void Pulse and Whirl deal 60% more damage during slow time.', 'chronoShatter'],
  ],
  Adventure:[
    ['study','Field Notes',2,'Earn 20% more XP.'],
    ['salvage','Salvager',3,'Each defeated enemy that drops loot gives 4 extra gold.'],
    ['canteen','Deep Pockets',4,'Carry up to 8 shop potions instead of 5.'],
    ['ration','Trail Rations',5,'Recover 15 HP after clearing a fight or mission.'],
    ['cache','Emergency Cache',6,'Receive a potion on level up if you have room.'],
    ['socket','Fourth Seal',8,'Equip a fourth relic alongside your armor.'],
  ],
};
export const sparkPowers=Object.values(forgeSchools).flat();
export const potionLimit=p=>p.forged.canteen?8:5;
export const relicSlots=p=>p.forged.socket?4:3;
export const sparkPrice=item=>Math.ceil(item.price/35);
export function forgePower(game,id){
  const power=sparkPowers.find(row=>row[0]===id),p=game.player;
  if(!power||(power[4]&&!p.powers[power[4]])||p.forged[id]||p.sparks<power[2])return false;
  p.sparks-=power[2];
  p.forged[id]=true;
  game.saveLoadout();
  return true;
}
