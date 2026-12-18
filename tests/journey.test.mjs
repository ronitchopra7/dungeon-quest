import assert from 'node:assert/strict';
import test from 'node:test';
import { GameEngine } from '../src/game.js';
import { CHAPTERS, WEAPONS } from '../src/data.js';
import { endingLines, favors, journalEntries, journeyStatus } from '../src/journey.js';
import { districts } from '../src/trials.js';
import { UIController } from '../src/ui.js';

function engine() {
  const storage = new Map();
  globalThis.localStorage = {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
  };
  globalThis.window = { innerWidth: 960, innerHeight: 580, addEventListener() {} };
  globalThis.requestAnimationFrame = () => {};
  const game = new GameEngine({ getContext: () => ({}), addEventListener() {} }, {
    onRoomChanged() {}, onHudUpdate() {}, onGameOver() {}, onDecision() {},
    onStartDialogue(lines, done) { done(); },
  });
  game.startNewGame({});
  return game;
}

test('all 256 paths retain their own letters and lead to three civic outcomes', () => {
  const outcomes = new Set();
  for (let path = 0; path < 256; path++) {
    const decisions = {};
    for (let i = 1; i <= 8; i++) decisions[i] = (path >> (i - 1)) & 1;
    const entries = journalEntries({ decisions });
    assert.equal(entries.length, 8);
    assert.ok(entries.every(entry => entry.choice && entry.reply));
    outcomes.add(endingLines({ decisions })[0].text);
  }
  assert.equal(outcomes.size, 3);
});

function solve(g) {
  // Isolate each objective while the encounter loop runs, including real mirror bolts.
  const m = g.mission, p = g.player;
  for (let frame = 0; frame < 2400 && g.mission; frame++) {
    p.invuln = 2;
    if (m.target) Object.assign(p, { x:m.target.x, y:m.target.y });
    switch(m.id) {
      case 'lanterns':
        if (g.enemies[0]) Object.assign(g.enemies[0], { x:p.x,y:p.y,hp:0 });
        break;
      case 'garden': g.tryDash(); break;
      case 'brake': if (m.ready) g.tryInteract(); break;
      case 'mirror': if (m.ready) g.tryWhirl(); break;
      case 'press': for (const e of g.enemies) e.hp=0; break;
      case 'locks': case 'bells': g.tryInteract(); break;
    }
    g.update(1/60);
  }
  assert.ok(g.portal && g.shortcut, m.id+' should open both gates');
}

for (const choice of [0,1]) test('all mission mechanics, saves, upgrades and exits · route '+choice, () => {
  const g=engine();
  g.cb.onUpgrade=()=>{};
  const modes=new Set();
  for(const chapter of CHAPTERS.slice(1)){
    const index=chapter.rooms.findIndex(room=>room.id.endsWith('_promise'));
    g.enterRoom(chapter.id,index);
    g.activeInteractable={kind:'npc',ref:g.npcs[0]};
    g.tryInteract();
    assert.equal(g.mode,'decision');
    g.decide(choice);
    assert.ok(g.loadGame());
    assert.equal(g.player.decisions[chapter.id],choice);
    g.advanceRoom();
    modes.add(g.mission.id);
    const before=g.player.gold;
    solve(g);
    assert.ok(g.loadGame());
    assert.equal(g.mission,null);
    assert.equal(g.enemies.length,0);
    assert.equal(g.player.gold,before+25);
    const gate=choice ? g.portal : g.shortcut;
    const next=index+(gate.skip ? 3 : 2);
    assert.equal(chapter.rooms[next].type,'combat');
    const p=g.player;
    const oldAttack=p.attackBonus, oldSpeed=p.speedBonus;
    Object.assign(p,{x:gate.x,y:gate.y,hp:45,upgrades:1});
    g.update(.016);
    g.tryInteract();
    assert.equal(g.mode,'upgrade');
    g.chooseUpgrade('speed');
    assert.equal(g.roomIdx,next);
    assert.equal(p.hp,45+(gate.heal||0));
    assert.equal(g.route.id,gate.id);
    assert.equal(p.attackBonus,oldAttack+(gate.attack||0));
    assert.equal(p.speedBonus,oldSpeed+9+(gate.move||0));
    assert.ok(g.loadGame());
    assert.equal(g.player.routes[chapter.id],gate.name);
    assert.equal(g.route.id,gate.id);
    const attack=g.player.attackBonus, speed=g.player.speedBonus;
    g.retryRoom();
    assert.equal(g.player.attackBonus,attack);
    assert.equal(g.player.speedBonus,speed);
    assert.equal(g.route.id,gate.id);
  }
  assert.equal(modes.size,8);
});

test('a missed attempt restores entry inventory, while swapping gear preserves the checkpoint', () => {
  const g = engine();
  g.player.relics = ['heart', 'boots', 'mirror'];
  g.player.storedRelics = ['fuse'];
  g.enterRoom(1, 0);
  const { potions, gold, kills, xp } = g.player;
  g.enemies[0].hp = 0;
  g.update(0.016);
  g.player.gold += 60;
  g.player.potions--;
  g.changeRelic('fuse');
  assert.equal(g.player.relics.length, 3);
  g.changeRelic('boots');
  g.changeRelic('fuse');
  g.saveLoadout();
  g.retryRoom();
  assert.deepEqual([g.player.potions,g.player.gold,g.player.kills,g.player.xp], [potions,gold,kills,xp]);
  assert.ok(g.player.relics.includes('fuse'));
  assert.ok(g.loadGame());
  assert.equal(g.player.gold,gold);
});

test('a perfect dodge powers one counter and an elite recalls guards only once', () => {
  const g = engine();
  g.enterRoom(1, 0);
  const p = g.player;
  p.critChance = 0;
  g.tryDash();
  g.projectiles.push({x:p.x,y:p.y,radius:8,vx:0,vy:0,damage:10,life:1});
  g.update(0.016);
  assert.ok(p.counter > 0);
  const target = g.enemies[0];
  target.x = p.x + 50;
  target.y = p.y;
  const hp = target.hp;
  g.tryAttack(true);
  assert.equal(hp - target.hp, 36);
  assert.equal(p.counter, 0);
  g.enterRoom(1, CHAPTERS[1].rooms.findIndex(r => r.elite));
  const elite = g.enemies[0];
  const hit = () => g.damageEnemy(elite, 10000, {});
  const clearGuards = () => {
    g.enemies.slice(1).forEach(e => { e.hp = 0; });
    g.update(0.016);
  };
  hit();
  assert.equal(elite.hp, elite.maxHp);
  clearGuards();
  hit();
  g.update(0.016);
  assert.equal(g.enemies.length, 3);
  assert.ok(elite.guarded);
  clearGuards();
  hit();
  g.update(0.016);
  assert.ok(g.portal);
});

test('melee tells can be dodged and a filled Whirl charge extends the sweep and clears shots', () => {
  const g = engine();
  g.enterRoom(1, 0);
  const p = g.player;
  const foe = g.enemies[0];
  g.enemies = [foe];
  g.field = null;
  p.critChance = 0;
  Object.assign(foe, { x: p.x + 40, y: p.y, hp: 500, maxHp: 500, speed: 0 });
  const hp = p.hp;
  g.update(0.016);
  assert.ok(foe.windup.left > 0);
  assert.equal(p.hp, hp);
  foe.windup.left = 0.01;
  p.perfect = 0.1;
  g.update(0.016);
  assert.equal(p.hp, hp);
  assert.ok(p.counter > 0);

  for (let i = 0; i < 3; i++) g.damageEnemy(foe, 1, WEAPONS.cleaver);
  assert.equal(g.whirlMomentum.hits, 5);
  foe.x = p.x + 150;
  const hostile = { x:p.x+130, y:p.y, radius:6 };
  const missionBolt = { ...hostile, mirror:true };
  g.projectiles = [hostile, missionBolt];
  g.tryWhirl();
  assert.equal(g.whirlMomentum.hits, 0);
  assert.ok(foe.hp < 497);
  assert.deepEqual(g.projectiles, [missionBolt]);
});

test('fast shots hit the first enemy crossed even when the enemy array is reversed', () => {
  const g = engine();
  g.enterRoom(1, 0);
  const [first, second] = g.enemies;
  for (const [enemy, x] of [[first,145],[second,185]]) {
    Object.assign(enemy, { x, y:200, hp:100, maxHp:100, radius:8, speed:0, ranged:true, shootTimer:99 });
  }
  g.player.critChance = 0;
  g.enemies = [second, first];
  g.projectiles = [{ x:115, y:200, vx:2400, vy:0, radius:4, fromPlayer:true, life:1, damage:10 }];
  g.update(0.05);
  assert.equal(first.hp, 90);
  assert.equal(second.hp, 100);
});

test('hospital recap reveals the supplier after reaching the next story milestone', () => {
  const chapter = CHAPTERS[7];
  assert.doesNotMatch(journeyStatus(chapter, 0)[0], /Marrow/);
  const afterMeeting = chapter.rooms.findIndex(room => room.id === 'ch7_promise');
  assert.match(journeyStatus(chapter, afterMeeting)[0], /Marrow/);
});

test('decision cards describe the next mission and leave boss advice for the encounter', () => {
  const previousDocument = globalThis.document;
  const elements = new Map();
  globalThis.document = { getElementById(id) {
    if (!elements.has(id)) elements.set(id, { textContent: '' });
    return elements.get(id);
  }};
  try {
    let chosen;
    const buttons = [0, 1].map(() => ({
      elements: { strong: { textContent: '' }, span: { textContent: '' } },
      querySelector(tag) { return this.elements[tag]; },
    }));
    const ui = Object.create(UIController.prototype);
    ui.game = { decide(choice) { chosen = choice; } };
    ui.el = { decisionModal: { querySelectorAll: () => buttons, classList: { add() {}, remove() {} } } };
    for (const chapter of CHAPTERS.slice(1)) {
      ui.game.chapterIdx = chapter.id;
      const { story } = chapter.rooms.find(room => room.id.endsWith('_promise'));
      ui.openDecision(story);
      assert.match(elements.get('decisionMission').textContent, /^Next mission/);
      assert.equal(elements.get('decisionGoal').textContent, districts[chapter.id].goal);
      for (const [choice, button] of buttons.entries()) {
        assert.equal(button.elements.span.textContent, districts[chapter.id].choices[choice]);
        assert.ok(!button.elements.span.textContent.includes(favors[chapter.id][choice]));
        button.onclick();
        assert.equal(chosen, choice);
      }
    }
  } finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});

function followGate(ch,upper){
  const g=engine();
  const i=CHAPTERS[ch].rooms.findIndex(r=>r.type==='mission');
  g.enterRoom(ch,i,false,true);
  g.takeShortcut=upper;
  g.advanceRoom();
  return g;
}

test('press challenges pay once, with independent time and damage conditions',()=>{
  for(const timed of [true,false])for(const win of [true,false]){
    const g=followGate(5,timed);
    const p=g.player;
    if(timed)g.route.elapsed=win?35:36;
    else if(!win)g.hurtPlayer(12);
    const {gold,sparks}=p;
    g.settleRoom();
    g.settleRoom();
    assert.equal(p.gold-gold,timed&&win?125:0);
    assert.equal(p.sparks-sparks,!timed&&win?5:1);
    assert.equal(g.route,null);
  }
});
test('mirror dodge removes shots on both sides of the triggering projectile',()=>{
  const g=followGate(4,true),p=g.player;
  p.perfect=.1;p.sigCd=p.artCd=8;
  g.projectiles=[90,0,60].map(dx=>({x:p.x+dx,y:p.y,vx:0,vy:0,radius:5,life:2}));
  g.update(.016);
  assert.equal(g.projectiles.length,0);
  assert.equal(p.sigCd+p.artCd,0);
});
test('emergency ward and Last Light each protect once without spending Sparks',()=>{
  const g=followGate(7,true);
  g.player.sparks = 3;
  g.enterRoom(g.chapterIdx, g.roomIdx);
  g.hurtPlayer(1000);
  assert.equal(g.player.hp,35);
  assert.equal(g.player.sparks,3);
  g.hurtPlayer(1000);
  assert.equal(g.player.hp,0);
  assert.ok(g.loadGame());
  assert.equal(g.player.sparks,1);
  assert.equal(g.player.hp,g.player.maxHp);

  g.player.sparks = 0;
  g.player.relics = ['fuse'];
  g.enterRoom(1,0);
  g.hurtPlayer(1000);
  assert.equal(g.player.hp,Math.ceil(g.player.maxHp * 0.3));
  assert.equal(g.player.sparks,0);
  g.hurtPlayer(1000);
  assert.equal(g.player.hp,0);
});

test('death charges the checkpoint once and underfunded retries start at half health', () => {
  for (const sparks of [0, 1, 2, 5]) {
    for (const reload of [false, true]) {
      const g = engine();
      g.player.sparks = sparks;
      g.enterRoom(1, 0);
      g.player.gold = 99;
      g.hurtPlayer(1000);
      g.hurtPlayer(1000);
      if (reload) assert.ok(g.loadGame());
      else g.retryRoom();
      assert.equal(g.player.gold, 0);
      assert.equal(g.player.sparks, Math.max(0, sparks - 2));
      assert.equal(g.player.hp, sparks >= 2 ? g.player.maxHp : Math.ceil(g.player.maxHp / 2));
    }
  }
});

test('each answer changes the mechanics of its chapter boss', async()=>{
  const {updateBoss}=await import('../src/bosses.js');
  for(let chapter=1;chapter<=8;chapter++)for(const choice of [0,1]){
    const g=engine(),p=g.player;
    p.decisions[chapter]=choice;
    g.enterRoom(chapter,CHAPTERS[chapter].rooms.findIndex(r=>r.boss));
    const b=g.enemies[0];
    assert.equal(b.favor,choice);
    b.specialCd=0;
    p.dashCd=1;
    if(chapter===3){b.hp=b.maxHp*.45;p.hp=30}
    if(chapter===7)b.hp=b.maxHp*.8;
    if(chapter===8&&!choice){b.hp=b.maxHp*.45;p.hp=30}
    updateBoss(g,b,.01);
    switch(chapter){
      case 1:{
        assert.equal(b.cast.delay,choice?1.05:1.75);
        p.critChance=0;
        g.damageEnemy(b,100,{});
        assert.equal(b.maxHp-b.hp,choice?100:45);
        break;
      }
      case 2:
        assert.equal(b.cast.zones.length,choice?3:4);
        p.invuln=2;updateBoss(g,b,1.2);
        assert.equal(!!b.blooms,!!choice);
        break;
      case 3:assert.equal(p.hp,choice?30:65);assert.equal(b.steps,choice?1:2);break;
      case 4:{
        const z=b.cast.zones[0];
        assert.equal(z.radius,choice?82:123);
        p.x=z.x;p.y=z.y;
        updateBoss(g,b,1.4);
        assert.equal(b.hp,choice?b.maxHp-Math.ceil(b.maxHp*.06):b.maxHp);
        break;
      }
      case 5:assert.equal(b.steps,choice?1:2);assert.equal(b.cast.zones.length,choice?13:7);break;
      case 6:assert.equal(p.dashCd,choice?1:0);assert.equal(b.cast.zones[0].height,choice?320:384);break;
      case 7:{
        const hp=b.hp;p.hp=500;
        assert.equal(b.cast.zones[0].radius,choice?51.5:103);
        updateBoss(g,b,1);
        assert.equal(b.hp>hp,!!choice);
        break;
      }
      case 8:
        if(choice){p.invuln=2;updateBoss(g,b,1.1);assert.equal(b.cast.zones.length,1)}
        else {assert.equal(b.stunTimer,5);assert.equal(p.hp,80)}
    }
  }
});
