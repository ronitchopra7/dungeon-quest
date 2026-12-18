import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from '../src/game.js';
import { CUSTOMIZATION, CHAPTERS } from '../src/data.js';
import { arts, signatures, tickArts, invest, learned, rewardSparks } from '../src/arts.js';
import { placeFor } from '../src/places.js';

function start(trait) {
  const events={},storage=new Map();
  globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  globalThis.window={innerWidth:1200,innerHeight:780,addEventListener:(k,f)=>events[k]=f};
  globalThis.requestAnimationFrame=()=>{};
  const ctx=new Proxy({},{get:()=> (...args)=>{
    assert.ok(!args.some(x=>typeof x==='number' && !Number.isFinite(x)));
    return {addColorStop(){}};
  }});
  const g=new GameEngine({getContext:()=>ctx,addEventListener(){}},{
    onRoomChanged(){},onStartDialogue(lines,done){done()},onHudUpdate(){},
  });
  g.startNewGame({trait});
  g.press=key=>events.keydown({key,preventDefault(){}});
  return g;
}

test('all nine origin actions are distinct, respect cooldowns and stay disabled in town',()=>{
  assert.equal(new Set(Object.values(signatures).map(s=>s[0])).size,9);
  for(const trait of CUSTOMIZATION.traits){
    const g=start(trait),p=g.player;
    g.press('z');assert.equal(p.sigCd,0);
    g.enterRoom(1,0);
    const e=g.enemies[0];
    e.x=p.x+80;e.y=p.y;e.hp=e.maxHp=2000;
    p.hp=50;p.guardReady=false;p.whirlCd=3;
    g.press('x');assert.equal(p.artCd,0);
    g.press('z');assert.equal(p.sigCd,signatures[trait.id][2]);
    const n=g.techEffects.length;
    g.press('z');assert.equal(g.techEffects.length,n);
    tickArts(g,.016);g.render();
    const check={
      resilient:p.invuln>=2, swift:p.haste>0, keen:e.exposed>0, keeper:p.guardReady,
      mender:p.hp>50, bell:p.whirlCd===0&&e.hp<2000, courier:p.chargedAttack,
      scout:g.techEffects.some(f=>f.kind==='beam'),alchemist:e.hp<2000
    };
    assert.ok(check[trait.id],trait.id);
  }
});

test('chapter unlocks, active effects and shared cooldown when switching arts',()=>{
  const g=start(),p=g.player;
  for(const a of arts){
    g.enterRoom(a.chapter,CHAPTERS[a.chapter].rooms.findIndex(r=>r.type==='combat'));
    p.art=a.id;p.artCd=0;p.hp=70;
    assert.equal(learned(p),a);
    g.press('x');assert.equal(p.artCd,a.cd);
    tickArts(g,.05);g.render();
    if(a.id==='haven')assert.ok(p.hp>70);
    else assert.ok(g.enemies.some(e=>e.hp<e.maxHp));
    p.art='chain';g.press('x');assert.equal(p.artCd,a.cd-.05);
  }
});

test('Sparks award once, purchases survive retry and reload, ranks cap at four',()=>{
  const g=start();g.enterRoom(1,0);
  assert.equal(invest(g,'force'),false);
  for(const r of CHAPTERS[1].rooms.filter(r=>r.type==='combat')) {
    rewardSparks(g,r);
    const n=g.player.sparks;rewardSparks(g,r);assert.equal(g.player.sparks,n);
  }
  const balance=g.player.sparks;
  assert.ok(invest(g,'force'));
  g.retryRoom();assert.equal(g.player.talents.force,1);
  assert.ok(g.loadGame());assert.equal(g.player.sparks,balance-2);
  assert.equal(g.player.talents.force,1);
  g.player.sparks=100;
  for(let i=0;i<3;i++)assert.ok(invest(g,'force'));
  assert.equal(invest(g,'force'),false);
});

test('the report moves indoors and both recordings offer inspection',()=>{
  const g=start();
  assert.equal(placeFor(g),'market');
  g.enterRoom(0,1);assert.equal(placeFor(g),'archives');
  g.enterRoom(0,4,false,false,2);assert.equal(placeFor(g),'records');g.render();
  for(const i of [1,2]){
    g.enterRoom(i,CHAPTERS[i].rooms.findIndex(r=>r.loreNpc));
    const prop=g.npcs.find(n=>n.prop);
    Object.assign(g.player,{x:prop.x,y:prop.y});
    g.update(.016);g.render();
    assert.match(g.activeInteractable.label,/Inspect/);
  }
});
