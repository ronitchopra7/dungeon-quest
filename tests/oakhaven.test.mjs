import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from '../src/game.js';
import { CHAPTERS } from '../src/data.js';
import { slideAroundProps, townFootprints, townTargets } from '../src/oakhaven.js';
import { musicBar, musicScene } from '../src/music.js';

function setup(gender) {
  const events = {}, log = [], storage = new Map();
  globalThis.window = { innerWidth: 1200, innerHeight: 800, addEventListener(k,f){events[k]=f;} };
  globalThis.requestAnimationFrame = () => {};
  globalThis.document = { hidden: false };
  globalThis.localStorage = { getItem:k=>storage.get(k), setItem:(k,v)=>storage.set(k,v) };
  const ctx = new Proxy({}, { get: () => () => ({addColorStop(){}}) });
  const game = new GameEngine({ getContext:()=>ctx,addEventListener(){} }, {
    onRoomChanged(){}, onHudUpdate(){}, onVictory(){log.push('VICTORY')},
    onStartDialogue(lines,done){log.push(...lines.map(l=>l.text));done()},
  });
  const press = key => {
    events.keydown({key, preventDefault(){}});
    events.keyup({key});
  };
  game.render();
  game.startNewGame({name:'Kai', gender, hairStyle: gender === 'girl' ? 'twinBuns' : 'crop' });
  return {game,press,log};
}

for (const [choice,food] of ['honey loaf','cinnamon twist'].entries()) {
  test('breakfast, separation, reunion and homecoming with ' + food, () => {
    const gender = choice === 0 ? 'boy' : 'girl';
    const {game:g,press,log}=setup(gender);
    const walk = () => {
      let count=0;
      while(g.town && g.mode!=='end') {
        assert.ok(++count<40);
        const step=g.town.steps[g.errand];
        const targets=townTargets(g.town,g.errand);
        const o=targets[choice] || targets[0];
        for(let n=0;n<350;n++){
          const dx=o.x-g.player.x,dy=o.y-g.player.y;
          g.keys.clear();
          if(Math.abs(dx)>8)g.keys.add(dx>0?'d':'a');
          if(Math.abs(dy)>8)g.keys.add(dy>0?'s':'w');
          g.update(1/60);
          if(g.activeInteractable?.ref===o)break;
        }
        g.keys.clear();
        g.render();
        assert.equal(g.activeInteractable?.ref,o);
        for(const key of [' ','j','k','e','q','r','tab'])press(key);
        assert.equal(g.player.attackAnim,0);
        assert.equal(g.player.dashTimer,0);
        assert.equal(g.enemies.length,0);
        for(let n=0;n<(step.rings||1);n++)press('f');
        if(g.town?.id==='lower_lift'&&[3,5].includes(g.errand)){
          const stage=g.errand;
          assert.ok(g.loadGame());
          assert.equal(g.errand,stage);
          assert.equal(!!g.friend,stage===5);
          g.render();
        }
        if(g.town?.id==='market' && g.errand===2){
          assert.ok(g.loadGame());
          assert.equal(g.errand,2);
          assert.equal(g.player.breakfast,food);
          assert.equal(g.player.gender, gender);
          assert.equal(g.player.hairStyle, gender === 'girl' ? 'twinBuns' : 'crop');
        }
        if(g.town?.id==='archives' && g.errand===2){
          assert.ok(g.loadGame());
          assert.equal(g.town.id,'archives');
          assert.equal(g.town.steps[g.errand].name,'File the waterwheel plan');
        }
        if(g.town?.id==='first_light' && g.errand===2){
          assert.ok(g.loadGame());
          assert.equal(g.town.id,'first_light');
          assert.equal(g.town.steps[g.errand].name,'Take the stairs home');
          g.render();
        }
      }
    };
    walk();
    const drawing = log.findIndex(t=>t.includes('A folded drawing slides out.'));
    const power = log.findIndex(t=>t.includes('The wheel makes power for the streetlamps.'));
    const filing = log.findIndex(t=>t.includes('You stamp FILED'));
    const spare = log.findIndex(t=>t.includes('I’ll tuck it in my hymn book.'));
    assert.ok(drawing>=0 && drawing<power && power<filing && filing<spare);
    assert.equal(g.player.weaponId,'none');
    assert.equal(g.player.breakfast,food);
    assert.equal(CHAPTERS[0].rooms[g.roomIdx].id,'prologue_town');
    g.player.x=560;g.update(.016);press('f');
    assert.equal(g.mode,'falling');
    for (let i = 0; i < 80 && g.mode === 'falling'; i++) {
      g.loop(g.lastFrame + 50);
    }
    assert.equal(g.chapterIdx, 1);
    assert.equal(g.player.gender, gender);
    assert.ok(log.some(t=>t.includes('plummet')||t.includes('cobbles')));
    assert.equal(g.player.weaponId,'cleaver');
    const vane=CHAPTERS[4].rooms.findIndex(r=>r.boss);
    g.enterRoom(4,vane);g.enemies[0].hp=0;g.update(.016);
    assert.ok(g.portal);
    assert.ok(!log.some(t=>t.includes('second furnace')));
    g.player.upgrades=0;
    Object.assign(g.player,{x:g.portal.x,y:g.portal.y});
    g.update(.016);press('f');
    assert.equal(g.town.id,'lower_lift');
    assert.equal(g.friend,null);
    walk();assert.equal(g.chapterIdx,5);assert.equal(g.roomIdx,1);
    const heard=log.findIndex(t=>t.includes('knocks travel'));
    const found=log.findIndex(t=>t.includes('all right if I get out'));
    const warning=log.findIndex(t=>t.includes('another furnace'));
    assert.ok(heard>0&&heard<found&&found<warning);
    assert.ok(log.some(t=>t.includes('Grand Marshal commands')));
    assert.ok(log.some(t=>t.includes('Did you buy the '+food)));
    const boss=CHAPTERS[8].rooms.findIndex(r=>r.boss);
    g.enterRoom(8,boss);g.enemies[0].hp=0;g.update(.016);
    assert.equal(g.town.id,'first_light');
    walk();assert.equal(log.at(-1),'VICTORY');assert.equal(g.mode,'end');
    const clear=log.findIndex(t=>t.includes('We’re all here.'));
    const sunrise=log.findIndex(t=>t.includes('The river keeps the wards lit'));
    assert.ok(clear>=0 && clear<sunrise && sunrise<log.length-1);
    assert.ok(log.every(t=>!t.includes('{food}')));
  });
}

test('each soundtrack schedules a distinct arrangement with finite notes',()=>{
  const scenes = ['title','town','evening','lost','fall','reunion','explore','mission','fight','surface','boss','finale','home'];
  const arrangements = new Set();
  for (const scene of scenes) {
    const bars = Array.from({length:32}, (_, i) => musicBar(scene, i));
    arrangements.add(JSON.stringify(bars));
    for (const bar of bars) {
      assert.ok(bar.length>0 && bar.notes.length>4);
      for(const n of bar.notes)assert.ok(n.pitch>0&&n.length>0&&n.gain>0&&n.at>=0&&n.at<bar.length);
    }
  }
  assert.equal(arrangements.size, scenes.length);
  const sceneFor = settings => musicScene({mode:'playing', chapterIdx:1, enemies:[], ...settings});
  assert.equal(sceneFor({town:{id:'market'}}),'town');
  assert.equal(sceneFor({town:{id:'lampwalk',dusk:true}}),'evening');
  assert.equal(sceneFor({town:{id:'lower_lift',alone:true}}),'reunion');
  assert.equal(sceneFor({town:{id:'first_light',alone:true}}),'home');
  assert.equal(sceneFor({mode:'falling'}),'fall');
  assert.equal(sceneFor({mission:{},enemies:[{hp:1}]}),'mission');
  assert.equal(sceneFor({enemies:[{hp:1,isFinalBoss:true}]}),'finale');
});

test('the title score has an even eight-bar loop and a close, unhurried melody', () => {
  const bars = Array.from({length:8}, (_, i) => musicBar('title', i));
  const melody = [];
  for (const bar of bars) {
    assert.equal(bar.length, 3.84);
    assert.ok(bar.notes.every(note => note.at === 0 || note.at === bar.length / 2));
    assert.ok(bar.notes.every(note => note.voice !== 'drum' && note.gain <= 0.14));
    melody.push(...bar.notes.filter(note => note.voice === 'felt' && note.gain > 0.1).map(note => note.pitch));
  }
  melody.push(melody[0]);
  assert.ok(melody.slice(1).every((pitch, i) => Math.abs(pitch - melody[i]) <= 5));
  assert.deepEqual(musicBar('title', 8), bars[0]);
});

test('the service lift console and exit door stop you at their fronts without blocking interaction', () => {
  const {game:g}=setup();
  const roomIndex = CHAPTERS[4].rooms.findIndex(room => room.id === 'lower_lift');
  for (const [index, startY, expectedX] of [[0,258,215],[5,337,792]]) {
    g.enterRoom(4,roomIndex,false,false,index);
    const target = g.town.steps[index];
    Object.assign(g.player, {x:expectedX - 27, y:startY});
    g.keys.add('d');
    for (let i = 0; i < 40; i++) g.update(1 / 60);
    assert.equal(g.player.x, expectedX);
    assert.equal(g.activeInteractable.ref, target);
  }
});

test('lamps and benches block movement at their bases and allow sliding around them',()=>{
  const {game:g}=setup();
  const lampWalk = CHAPTERS[0].rooms.findIndex(room => room.id === 'lampwalk');
  g.enterRoom(0,lampWalk);
  const lamp = g.town.steps[0];
  Object.assign(g.player, {x:lamp.x-27, y:lamp.y-17});
  g.keys.add('d');
  for (let i=0; i<24; i++) g.update(1/60);
  assert.equal(g.player.x, lamp.x-19);
  assert.equal(g.activeInteractable.ref, lamp);
  g.keys.add('w');
  for (let i=0; i<24; i++) g.update(1/60);
  assert.ok(g.player.x > lamp.x);

  const sunday = CHAPTERS[0].rooms.findIndex(room => room.id === 'empty');
  g.enterRoom(0,sunday);
  const bench = g.town.steps[1];
  const actor = { x:bench.x, y:bench.y-14 };
  slideAroundProps(actor, bench.x, bench.y+4, townFootprints(g));
  assert.equal(actor.y, bench.y-5);
});
