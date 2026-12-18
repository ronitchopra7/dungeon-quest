import test from 'node:test';
import assert from 'node:assert/strict';
import {GameEngine} from '../src/game.js';
import {CUSTOMIZATION,CHAPTERS} from '../src/data.js';
import {stockFor, purchase, armors} from '../src/shop.js';

const merchant=CHAPTERS[1].rooms.find(r=>r.merchant).merchant;
function setup(id='resilient'){
  const storage=new Map();
  globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  globalThis.window={innerWidth:1200,innerHeight:800,addEventListener(){}};
  globalThis.requestAnimationFrame=()=>{};
  const ctx=new Proxy({},{get:()=>()=>({addColorStop(){}})});
  const g=new GameEngine({getContext:()=>ctx,addEventListener(){}},{
    onRoomChanged(){},onHudUpdate(){},onGameOver(){},onStartDialogue(lines,done){done()}
  });
  g.startNewGame({trait:CUSTOMIZATION.traits.find(t=>t.id===id)});
  g.enterRoom(1,0);
  const p=g.player;
  p.critChance=0;p.gold=1000;
  g.field=null;
  const e=g.enemies[0];
  g.enemies=[e];
  Object.assign(e,{x:p.x+37,y:p.y,hp:3000,maxHp:3000,speed:0,vx:0,vy:0});
  const stock=stockFor(p,merchant);
  return {g,p,e,stock,buy:item=>purchase(p,merchant,item)};
}

test('each trait sees exactly its own weapon at level one and can trigger its effect',()=>{
  const seen=new Set();
  for(const {id} of CUSTOMIZATION.traits){
    const {g,p,e,buy,stock}=setup(id);
    const [w]=stock.Weapons;
    assert.equal(stock.Weapons.filter(x=>x.trait).length,1);
    assert.equal(w.trait,id);
    seen.add(w.name);
    assert.equal(buy(stockFor({traitId:id==='swift'?'keen':'swift'},merchant).Weapons[0]),false);
    assert.ok(buy(w));
    assert.equal(buy(w),false);
    assert.equal(p.gold,950);
    const hit=()=>{p.attackCd=0;g.tryAttack(true);g.render()};
    switch(id){
      case 'resilient':p.hp=10;hit();assert.equal(e.hp,3000-41);break;
      case 'swift':p.dashCd=1;hit();assert.ok(p.dashCd<.9);break;
      case 'keen':hit();g.update(.04);assert.ok(e.exposed>0);break;
      case 'keeper':g.hurtPlayer(20);hit();assert.equal(e.hp,3000-w.damage*3);break;
      case 'mender':p.hp=30;for(let i=0;i<4;i++)hit();assert.equal(p.hp,36);break;
      case 'bell':hit();hit();assert.equal(g.projectiles.length,0);hit();assert.ok(g.projectiles[0].pierce);break;
      case 'courier':g.tryDash();hit();assert.equal(e.hp,3000-w.damage*3);break;
      case 'scout':
        e.x=p.x+300;
        hit();assert.ok(g.projectiles[0].pierce);
        for(let i=0;i<50;i++)g.update(.016);
        assert.equal(e.hp,3000-w.damage*3);break;
      case 'alchemist':hit();assert.ok(e.burnTimer>0);hit();assert.equal(e.hp,3000-21-29);break;
    }
  }
  assert.equal(seen.size,9);
});

test('armor mitigation, passives, equip and save',()=>{
  const {g,p,e,buy}=setup();
  assert.equal(buy(armors[4]),false);
  p.level=10;
  for(const a of armors){
    assert.ok(buy(a));assert.equal(p.armorId,a.id);
    p.hp=100;g.hurtPlayer(50);
    assert.equal(p.hp,100-Math.round(50*(1-a.defense/100)));
    if(a.id==='leather'){g.tryDash();assert.ok(p.dashCd<1)}
    if(a.id==='silk'){p.sigCd=2;p.critChance=1;g.tryAttack(true);assert.equal(p.sigCd,1.5)}
    if(a.id==='thorn')assert.ok(e.hp<2900);
    if(a.id==='sun'){const hp=p.hp;g.perfectDodge();assert.equal(p.hp,hp+8)}
  }
  g.saveGame();assert.ok(g.loadGame());
  assert.equal(g.player.ownedArmor.length,5);
  g.player.armorId='thorn';g.saveLoadout();g.retryRoom();
  assert.equal(g.player.armorId,'thorn');assert.equal(g.player.relics.length,0);
});

test('affordability, training caps and supplies',()=>{
  const {g,p,stock,buy}=setup();
  p.gold=49;assert.equal(buy(stock.Weapons[0]),false);
  p.gold=1000;
  const speed=stock.Training.find(i=>i.id==='tempoGrip');
  for(let i=0;i<3;i++)assert.ok(buy(speed));
  assert.equal(buy(speed),false);
  assert.equal(p.gold,835);
  g.tryAttack(true);assert.equal(p.attackCd,.38/1.3);
  for(const s of stock.Supplies.filter(i=>i.kind==='supply')){
    assert.ok(buy(s));assert.equal(buy(s),false);
  }
  p.hp=1;g.tryDrinkPotion();assert.equal(p.potionCd,5);
  g.drops=[{x:p.x+250,y:p.y,kind:'heal',value:10}];
  g.update(.016);assert.ok(g.drops[0].x<p.x+250);
  g.saveGame();assert.ok(g.loadGame());assert.equal(g.player.attackSpeed,30);
});

test('all five shop tabs support purchases through their displayed buttons',async()=>{
  const {UIController}=await import('../src/ui.js');
  const {g,p}=setup();
  const ctx=new Proxy({},{get:()=>()=>{}});
  const nodes={};
  const make=()=>({children:[],style:{setProperty(){}},replaceChildren(){this.children=[]},
    appendChild(x){this.children.push(x)},prepend(){},setAttribute(){},
    querySelector(){return this.button??={}},getContext:()=>ctx});
  globalThis.document={createElement:make,getElementById:id=>nodes[id]??=make()};
  const ui=Object.create(UIController.prototype);
  p.level=12;
  ui.game=g;
  ui.el={shopModal:make()};
  ui.el.shopModal.classList={add(){}};
  ui.openShop(merchant);
  for(let i=0;i<5;i++){
    nodes.shopTabs.children[i].onclick();
    const gold=p.gold;
    nodes.shopItems.children[0].button.onclick();
    assert.ok(p.gold<gold);
  }
  delete globalThis.document;
});

test('Spark purchases and forged powers persist and apply once',async()=>{
  const {forgePower}=await import('../src/shop.js');
  const {g,p,e,stock}=setup();
  p.gold=0;p.sparks=43;
  assert.ok(purchase(p,merchant,stock.Weapons[0],true));
  assert.equal(p.sparks,41);
  g.saveGame();
  for(const id of ['nova','socket','echo','phoenix']){
    assert.ok(forgePower(g,id));
    assert.equal(forgePower(g,id),false);
  }
  assert.equal(p.sparks,0);
  assert.equal(purchase(p,merchant,stock.Armor[0],true),false);
  for(let i=0;i<5;i++)g.damageEnemy(e,1,stock.Weapons[0]);
  assert.equal(e.hp,2945);
  p.sigCd=p.whirlCd=5;g.perfectDodge();
  assert.equal(p.sigCd+p.whirlCd,0);
  p.relics=['mirror','lens','heart'];p.storedRelics=['boots'];
  g.changeRelic('boots');
  g.saveLoadout();
  assert.ok(g.loadGame());
  assert.equal(g.player.relics.length,4);
  assert.equal(g.player.sparks,0);
  const bossIndex = CHAPTERS[1].rooms.findIndex(r=>r.boss);
  g.enterRoom(1, bossIndex);
  g.hurtPlayer(500);
  assert.equal(g.player.hp,Math.ceil(g.player.maxHp*.6));
  assert.equal(g.player.sparks,0);
  g.hurtPlayer(500);
  assert.equal(g.player.hp,0);
});

test('all 30 powers enforce costs, prerequisites, ownership and persistence',async()=>{
  const {forgeSchools,sparkPowers,forgePower}=await import('../src/shop.js');
  const {p,g}=setup();
  assert.equal(Object.keys(forgeSchools).length,5);
  assert.equal(new Set(sparkPowers.map(row=>row[0])).size,30);
  p.sparks=1000;
  assert.equal(forgePower(g,'clock'),false);
  p.powers.voidPulse=p.powers.chronoShatter=true;
  g.saveGame();
  for(const [id,,cost] of sparkPowers){
    const before=p.sparks;
    assert.ok(forgePower(g,id),id);
    assert.equal(forgePower(g,id),false);
    assert.equal(p.sparks,before-cost);
  }
  assert.ok(g.loadGame());
  assert.equal(Object.keys(g.player.forged).length,30);
  assert.equal(g.player.sparks,p.sparks);
});

test('dash chills, extended Whirl shatters, and technique casting links cooldowns',()=>{
  const {p,g,e}=setup();
  Object.assign(p.forged,{wake:true,orbit:true,shatter:true,relay:true,shelter:true,steps:true});
  e.x=p.x+150;
  g.tryDash();
  assert.equal(p.dashCd,1);
  assert.equal(e.chillTimer,3);
  g.tryWhirl();
  assert.equal(e.hp,3000-68);
  p.artCd=7;
  g.keys.clear();
  p.traitId='swift';
  return import('../src/arts.js').then(({castArt})=>{
    castArt(g,true);
    assert.equal(p.artCd,3);
    assert.equal(p.invuln,1);
  });
});

test('forge filters display only eligible powers and allow purchases',async()=>{
  const {UIController}=await import('../src/ui.js');
  const {g,p}=setup();
  const make=()=>({children:[],appendChild(el){this.children.push(el)},replaceChildren(){this.children=[]},setAttribute(){}});
  globalThis.document={createElement:make};
  try{
    const ui=Object.create(UIController.prototype);
    ui.game=g;
    const container=make();
    const draw=()=>{container.replaceChildren();ui.renderForge(container,draw)};
    p.sparks=2;draw();
    const tabs=()=>container.children[0].children[0].children;
    const cards=()=>container.children[0].children[1].children;
    assert.equal(cards().length,6);
    tabs()[5].onclick();
    assert.equal(cards().length,3);
    cards()[0].onclick();
    assert.equal(p.sparks,0);
    assert.equal(cards().length,0);
    tabs()[6].onclick();
    assert.equal(cards().length,1);
    assert.equal(cards()[0].disabled,true);
  }finally{delete globalThis.document}
});
