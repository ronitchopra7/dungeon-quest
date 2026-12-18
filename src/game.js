import { potionLimit, relicSlots, armorFor, swingTime, strikePower } from './shop.js?v=classic33';
import { arts, signature, castArt, tickArts, drawArts, rewardSparks, learned } from './arts.js?v=classic33';
import { canReachTownTarget, townText, townTargets, townFootprints, slideAroundProps, drawStreet, skyline } from './oakhaven.js?v=classic33';
import { beginMission, updateMission, missionFootprints, missionKill, missionWhirl, missionAction, beginField, updateField, reflectField } from './trials.js?v=classic33';
import { combatFeedback, drawClocktowerRoof, drawCombatFeedback, drawFallShaft, drawDirectionCue, drawDistrict, drawGate, drawFork, drawField, drawMeleeWarning, drawMission, projectileTrail, ROOF_EDGE } from './scenes.js?v=classic33';
import { forks, takePath, beginPath, finishPath, updateElite, drawElite, drawKeepsake, endingLines } from './journey.js?v=classic33';
import { updateBoss, updateBlooms, drawBossZones } from './bosses.js?v=classic33';
import { actionFor } from './controls.js?v=classic33';
import { normalizeHairstyle, CHAPTERS, ENEMY_TYPES, WEAPONS } from './data.js?v=classic33';
import { drawEnemySprite, drawNpcSprite, drawPlayerSprite } from './sprites.js?v=classic33';
import { sfx } from './audio.js?v=classic33';
import { musicScene } from './music.js?v=classic33';

const SAVE_KEY = 'abyssal_ascent_save_v1';
const CHECKPOINT_REVIVE_COST = 2;
const FALL_DURATION = 3.4;
const WHIRL_CHARGE = 5;
const ATTACK_BUFFER_TIME = 0.18;

function projectileContact(x, y, vx, vy, actor, reach) {
  const offsetX = x - actor.x, offsetY = y - actor.y;
  const lengthSquared = vx * vx + vy * vy;
  const startDistance = offsetX * offsetX + offsetY * offsetY - reach * reach;
  if (startDistance <= 0) return 0;
  if (lengthSquared === 0) return null;
  const projection = offsetX * vx + offsetY * vy;
  const discriminant = projection * projection - lengthSquared * startDistance;
  if (discriminant < 0) return null;
  const contact = (-projection - Math.sqrt(discriminant)) / lengthSquared;
  return contact >= 0 && contact <= 1 ? contact : null;
}

export class GameEngine {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cb = callbacks;

    this.mode = 'title'; // 'title' | 'playing' | 'paused' | 'dialogue' | 'shop' | 'falling' | 'end'
    this.time = 0;
    this.lastFrame = performance.now();

    // Arena dimensions (world space)
    this.roomW = 960;
    this.roomH = 580;
    this.wallPad = 56;

    // Input state
    this.keys = new Set();
    this.mouse = { x: 480, y: 290, down: false };

    // Camera & juice
    this.cam = { x: 480, y: 290, shake: 0 };
    this.hitStop = 0;
    this.fallTimer = 0;

    // World entities
    this.chapterIdx = 0;
    this.roomIdx = 0;
    this.enemies = [];
    this.npcs = [];
    this.projectiles = [];
    this.drops = [];
    this.particles = [];
    this.combatEffects = [];
    this.reducedCombatEffects = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
    try {
      const savedEffects = localStorage.getItem('abyssal_reduced_combat_effects');
      if (savedEffects !== null) this.reducedCombatEffects = savedEffects === 'true';
    } catch { /* Browser preferences still apply without storage. */ }
    this.floatTexts = [];
    this.attackBuffer = 0;
    this.whirlMomentum = { hits: 0, remaining: 0 };
    this.slashArcs = [];
    this.afterimages = [];
    this.portal = null;
    this.activeInteractable = null;

    this.player = this.createDefaultPlayer();
    this.bindInputs();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    requestAnimationFrame((t) => this.loop(t));
  }

  createDefaultPlayer(custom = {}) {
    const trait = custom.trait || { hpBonus: 0, spdBonus: 0, critBonus: 0, extraPotion: 0, goldMult: 1 };
    const maxHp = 100 + (trait.hpBonus || 0);
    return {
      name: custom.name || 'Kael',
      gender: custom.gender === 'girl' ? 'girl' : 'boy',
      cloak: custom.cloak || '#3b82f6',
      hair: custom.hair || '#27272a',
      skin: custom.skin || '#f3c6a5',
      scarf: custom.scarf || '#e2e8f0',
      hairStyle: normalizeHairstyle(custom.gender, custom.hairStyle),
      accessory: custom.accessory || 'none',
      traitId: trait.id || 'resilient',
      goldMult: trait.goldMult || 1,
      x: 180,
      y: 300,
      vx: 0,
      vy: 0,
      facing: 1,
      walkPhase: 0,
      hp: maxHp,
      maxHp,
      level: 1,
      xp: 0,
      xpNext: 50,
      upgrades: 0,
      damageBonus: 0,
      gold: 0,
      sparks: 0, forged:{}, novaHits:0, sparkClaims: {}, talents: { tempo:0, force:0, spring:0 },
      artChapter:0, art:null, sigCd:0, artCd:0, haste:0,
      potions: 1 + (trait.extraPotion || 0),
      attackBonus: 0,
      speedBonus: trait.spdBonus || 0,
      critChance: 0.08 + (trait.critBonus || 0),
      weaponId: 'none',
      ownedWeapons: [], ownedArmor: [], armorId:null, attackSpeed:0, stitchHits:0,
      relics: [],
      storedRelics: [],
      decisions: {},
      routes: {},
      purchases: {},
      potionCd: 0,
      heartHits: 0,
      powers: { phantomDash: false, voidPulse: false, chronoShatter: false },
      attackCd: 0,
      attackAnim: 0,
      dashCd: 0,
      dashTimer: 0,
      dashDir: { x: 1, y: 0 },
      voidCd: 0,
      chronoCd: 0,
      chronoActive: 0,
      invuln: 0,
      hurtFlash: 0,
      kills: 0,
    };
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const raw = e.key.toLowerCase();
      const k = actionFor(raw);
      if (this.mode === 'playing' && [' ', 'tab'].includes(raw)) e.preventDefault();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        if (this.mode === 'playing') e.preventDefault();
      }
      if (this.mode === 'playing' && k) this.keys.add(k);
      if (e.repeat && ['escape', 'tab', 'f'].includes(k)) return;
      if (e.repeat && this.mode === 'dialogue') return;

      if (this.mode === 'dialogue') {
        if (raw === ' ' || k === 'enter' || k === 'f') {
          e.preventDefault();
          this.cb.onAdvanceDialogue();
        }
        return;
      }

      if (k === 'escape') {
        this.cb.onEscape();
        return;
      }

      if (this.mode !== 'playing') return;

      if (this.peaceful) {
        if (k === 'f') this.tryInteract();
        return;
      }
      if (k === 'j' && !e.repeat) this.queueAttack(true);
      if (k === 'k' && !e.repeat) this.tryWhirl();
      if (k === ' ' || k === 'shift') this.tryDash();
      if (!e.repeat && (k==='z'||k==='x')) castArt(this,k==='z');
      if (k === 'q') this.tryVoidPulse();
      if (k === 'e') this.tryChrono();
      if (k === 'r') this.tryDrinkPotion();
      if (k === 'f') this.tryInteract();
      if (k === 'tab') {
        e.preventDefault();
        this.cb.onToggleArsenal();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(actionFor(e.key.toLowerCase()));
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.peaceful || e.button !== 0) return;
      if (this.mode === 'playing') {
        this.mouse.down = true;
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
        this.queueAttack(false);
      }
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouse.down = false;
      this.attackBuffer = 0;
    });
    window.addEventListener('mouseup', () => {
      this.mouse.down = false;
    });
  }

  getStoredChapter() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY))?.chapterIdx ?? -1; }
    catch { return -1; }
  }

  hasSave() {
    try {
      return !!localStorage.getItem(SAVE_KEY);
    } catch {
      return false;
    }
  }

  getSaveMeta() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      const ch = CHAPTERS[s.chapterIdx] || CHAPTERS[0];
      return `${s.player.name} · ${ch.num} · LV ${s.player.level}`;
    } catch {
      return null;
    }
  }

  saveGame(player = this.player) {
    // Preserve an existing adventure until the player descends into the Abyss.
    if (this.chapterIdx === 0 && this.getStoredChapter() > 0) return;
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          chapterIdx: this.chapterIdx,
          errand: this.errand,
          roomIdx: this.roomIdx,
          roomId: CHAPTERS[this.chapterIdx].rooms[this.roomIdx].id,
          cleared: !!this.portal && !this.npcs.length,
          player,
        })
      );
    } catch {}
  }

  loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const s = JSON.parse(raw);
      this.player = { ...this.createDefaultPlayer(), ...s.player };
      this.player.hairStyle = normalizeHairstyle(this.player.gender, this.player.hairStyle);
      this.player.storedRelics.push(...this.player.relics.splice(relicSlots(this.player)));
      this.chapterIdx = s.chapterIdx ?? 1;
      // Older saves used positions in the original combat / shop / boss sequence.
      const rooms = CHAPTERS[this.chapterIdx].rooms;
      const legacy = this.chapterIdx === 4 ? ['combat1', 'boss'] : ['combat1', 'shop', 'boss'];
      const id = s.roomId || 'ch' + this.chapterIdx + '_' + legacy[s.roomIdx || 0];
      this.roomIdx = Math.max(0, rooms.findIndex(room => room.id === id));
      this.mode = 'playing';
      this.enterRoom(this.chapterIdx, this.roomIdx, true, !!s.cleared, s.errand || 0);
      return true;
    } catch {
      return false;
    }
  }

  startNewGame(custom) {
    this.player = this.createDefaultPlayer(custom);
    this.chapterIdx = 0;
    this.roomIdx = 0;
    this.mode = 'playing';
    this.enterRoom(0, 0, true);
  }

  captureTown() {
    if (!this.town || !globalThis.document?.createElement) return;
    const layer=document.createElement('canvas');
    layer.width=this.canvas.width;
    layer.height=this.canvas.height;
    layer.getContext('2d').drawImage(this.canvas,0,0);
    this.previousPlace=layer;
    this.arrival=.48;
  }

  enterRoom(chIdx, rIdx, showCard = false, cleared = false, errand = 0) {
    this.dialogueFace = null;
    this.revival = null;
    this.previousPlace=null;
    if(this.mode==='playing' && (chIdx===0 || CHAPTERS[chIdx].rooms[rIdx].type==='town')) this.captureTown();
    this.techEffects=[];
    this.player.haste=0;
    const newArt=arts.find(a=>a.chapter===chIdx && a.chapter>this.player.artChapter);
    this.player.artChapter=Math.max(this.player.artChapter,chIdx);
    if (!learned(this.player)) this.player.art=arts.filter(a=>a.chapter<=chIdx).at(-1)?.id || null;
    this.lastTownAction=-10;
    this.chapterIdx = chIdx;
    this.roomIdx = rIdx;
    const ch = CHAPTERS[chIdx];
    const room = ch.rooms[rIdx];
    this.town = room.type === 'town' ? room : null;
    this.peaceful = !!this.town || chIdx === 0;
    this.errand = this.town ? Math.min(errand, room.steps.length - 1) : 0;
    this.rings = 0;
    this.keys.clear();
    this.mouse.down = false;
    const metTomas=room.id==='lower_lift' && this.errand>room.steps.findIndex(s=>s.art==='Tomas');
    this.friend = this.town && (metTomas || (!room.alone && (this.errand > 0 || !['market','first_air'].includes(room.id))))
      ? { name: 'Tomas', x: 87, y: 310, cloak: '#ae3e32', hair: '#592d26' } : null;

    this.enemies = [];
    this.npcs = [];
    this.projectiles = [];
    this.drops = [];
    this.particles = [];
    this.combatEffects = [];
    this.attackBuffer = 0;
    this.whirlMomentum = { hits: 0, remaining: 0 };
    this.slashArcs = [];
    this.afterimages = [];
    this.portal = null;

    this.stroll={x:0,y:0};
    this.player.x = 140;
    this.player.y = this.roomH / 2;
    if(room.id==='lower_lift' && this.errand>0){
      const previous=room.steps[this.errand-1];
      this.player.x=previous.x-50;
      this.player.y=previous.y+18;
      if(this.friend)Object.assign(this.friend,{x:previous.x,y:previous.y});
    }
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.blockStrike=false;
    this.player.pealSwings=0;
    this.player.chargedAttack = false;
    this.player.phoenixReady=!!room.boss;
    this.player.fuseReady = true;
    this.reserveTimer = 0;
    this.mission = null;
    this.trialRoom = null;
    this.field = null;
    this.arrival = .48;
    this.route=null;
    this.shortcut = null;
    this.takeShortcut = false;
    this.player.perfect = 0;
    this.player.counter = 0;
    this.player.potionCd = 0;
    this.reserves = cleared ? [] : room.reserves || [];
    this.player.guardReady = this.player.traitId === 'keeper';
    this.cam = { x: this.player.x, y: this.player.y, shake: 0 };
    this.hitStop = 0;
    this.floatTexts = [];
    this.activeInteractable = null;
    Object.assign(this.player, { dashTimer: 0, hurtFlash: 0, attackAnim: 0,
      invuln: 0, chronoActive: 0, walkPhase: 0 });

    // Give starter weapon when entering Chapter 1
    if (chIdx >= 1 && this.player.weaponId === 'none') {
      this.player.weaponId = 'cleaver';
      if (!this.player.ownedWeapons.includes('cleaver')) {
        this.player.ownedWeapons.push('cleaver');
      }
    }

    if (!cleared && room.type === 'mission') {
      this.trialRoom = room;
      beginMission(this, room);
    }
    if (!cleared && room.type === 'story' && room.npcs) {
      room.npcs.forEach((n) => this.npcs.push({ ...n }));
    }

    if (cleared) this.spawnPortal();
    if (room.type === 'shop') {
      this.player.hp = this.player.maxHp;
      if (room.merchant) {
        this.npcs.push({ ...room.merchant, isMerchant: true });
      }
      if (room.loreNpc) {
        this.npcs.push({ ...room.loreNpc });
      }
      this.spawnPortal();
    }

    if (!cleared && room.type === 'combat' && room.enemies) {
      beginPath(this);
      beginField(this,room);
      this.spawnTeam(room,room.enemies);
      if(this.route?.extra)this.spawnTeam({...room,formation:'backline'},this.route.extra,true);
      if (room.elite) {
        const champion = this.enemies[0];
        this.hunt = { team: room.enemies.slice(0, 2), scale: room.scale };
        const hp = 240 + chIdx * 75 + chIdx * chIdx * 23;
        Object.assign(champion, { elite: room.elite, guarded: true, rushCd: 1.5,
          hp, maxHp: hp, x: 730, y: 290, radius: 25, ranged: false,
          speed: 96 + chIdx * 5, damage: 15 + chIdx * 4, xp: 30 * chIdx, gold: 32 });
      }
    }

    if (!cleared && room.type === 'boss' && room.boss) {
      const b = room.boss;
      this.enemies.push({
        ...b,
        id: 999,
        isBoss: true, favor:this.player.decisions[chIdx],
        kind: 'boss',
        x: this.roomW - 210,
        y: this.roomH / 2,
        maxHp: b.hp,
        hurtTimer: 0,
        burnTimer: 0,
        chillTimer: 0,
        stunTimer: 0,
        shootTimer: 1.4,
        patternIdx: 0,
        specialCd: 0.85,
        castCount: 0,
        enraged: false,
        vx: 0,
        vy: 0,
      });
      sfx.bossRoar();
    }

    this.checkpoint = JSON.stringify(this.player);
    this.saveGame();
    this.cb.onRoomChanged(ch, room, showCard);
    this.cb.onHudUpdate(this.player, this.enemies.find(e => e.isBoss), null);

    let intro = room.encounter || (room.id === 'ch' + chIdx + '_combat1' && ch.introDialogue);
    if(room.id==='ch1_combat1') {
      const [name,description]=signature(this.player);
      intro=[...(intro||[]),{speaker:'SYSTEM',role:'Origin ability',text:
        '{z} · '+name+'. '+description+' Clear rooms for Sparks. Click ◆ to forge powers or spend them at a merchant.'}];
    }
    if(newArt) intro=[...(intro||[]),{speaker:'SYSTEM',role:'New technique',important:true,
      text:newArt.name+' learned. '+newArt.desc+' '+(this.player.art===newArt.id?'Press {x} to use it.':'Equip it in the Arsenal with {tab}.')}];
    if (!cleared && intro) {
      this.cb.onStartDialogue(intro, () => {
        this.mode = 'playing';
      });
    }
  }

  playNote(step) {
    const note = [294, 370, 440, 554, 587][step % 5];
    sfx.tone(note, note, 1.4, 'sine', 0.095);
    sfx.tone(note * 2, note * 2, 0.9, 'triangle', 0.025);
  }

  decide(index) {
    if (this.mode !== 'decision' || ![0, 1].includes(index)) return;
    const story = CHAPTERS[this.chapterIdx].rooms[this.roomIdx].story;
    this.player.decisions[this.chapterIdx] = index;
    this.playNote(index + 2);
    this.cb.onStartDialogue([{ speaker: '{NAME}', role: story.place, text: story.options[index][1], important: true }], () => {
      this.mode = 'playing';
      this.npcs = [];
      this.activeInteractable = null;
      this.spawnPortal();
      this.saveGame();
    });
  }

  spawnTeam(room, team, reinforcing = false) {
    team.forEach((kind, i) => {
      const def = ENEMY_TYPES[kind];
      let ex = 420 + (i % 3) * 150 + (Math.random() - 0.5) * 60;
      let ey = 140 + Math.floor(i / 3) * 180 + (Math.random() - 0.5) * 50;
      if(room.formation==='backline'){
        ex=850;ey=140+150*i;
      }else if (room.formation === 'flanks') {
        ex = 360 + Math.floor(i / 2) * 190;
        ey = i % 2 ? 460 : 120;
      } else if (room.formation === 'arc') {
        const angle = Math.PI * (i / (team.length - 1) - 0.5);
        ex = 350 + 410 * Math.cos(angle);
        ey = 290 + 190 * Math.sin(angle);
      }
      if (reinforcing && Math.hypot(ex - this.player.x, ey - this.player.y) < 180) {
        ex = this.player.x > 480 ? 140 : 820;
      }
      const difficulty = 1 + 0.065 * this.chapterIdx;
      const hp = Math.round(def.hp * (room.scale || 1) * difficulty * (this.route?.hp||1));
      this.enemies.push({
        ...def,
        id: i + Math.random(),
        x: Math.min(this.roomW - 90, ex),
        y: Math.max(100, Math.min(this.roomH - 100, ey)),
        hp, maxHp: hp,
        damage: Math.round(def.damage * (1.1 + this.chapterIdx * 0.04)),
        speed: def.speed * 1.12 * (this.route?.speed||1),
        hurtTimer: 0,
        burnTimer: 0,
        chillTimer: 0,
        stunTimer: 0,
        shootTimer: 0.9 + Math.random() * 1.2,
        vx: 0,
        vy: 0,
      });
    });
  }

  settleRoom() {
    finishPath(this);
    const hero=this.player;
    if(hero.forged.ration)hero.hp=Math.min(hero.maxHp,hero.hp+15);
    rewardSparks(this,CHAPTERS[this.chapterIdx].rooms[this.roomIdx]);
    this.field = null;
    const gold = this.drops.reduce((sum, drop) => sum + (drop.kind === 'gold' ? drop.value : 0), 0);
    this.drops = this.drops.filter(drop => drop.kind !== 'gold');
    this.player.gold += gold;
    this.projectiles = [];
    if (gold) {
      sfx.coin();
      this.spawnFloatText(this.player.x, this.player.y - 60, '+' + gold + 'g', '#fde047');
    }
  }

  spawnPortal(celebrate = false) {
    this.portal = { x: this.roomW - 110, y: this.roomH / 2, radius: 34 };
    if (CHAPTERS[this.chapterIdx].rooms[this.roomIdx].type === 'mission') {
      const [upper,lower]=forks[this.chapterIdx];
      this.portal={...lower,x:785,y:394,radius:34};
      this.shortcut={...upper,x:785,y:166,radius:34};
    }
    if (celebrate) {
      for (const gate of [this.portal, this.shortcut]) {
        if (gate) this.addCombatEffect('gate', gate.x, gate.y, { color: gate.color });
      }
    }
    sfx.portal();
  }

  triggerPrologueAmbush() {
    const ch = CHAPTERS[0];
    const room = ch.rooms[this.roomIdx];
    // Spawn hooded figures around player
    this.npcs.push(
      { id: 'syn1', name: '???', x: this.player.x - 85, y: this.player.y - 50, cloak: '#1e1b4b', hooded: true },
      { id: 'syn2', name: '???', x: this.player.x + 85, y: this.player.y - 45, cloak: '#1e1b4b', hooded: true },
      { id: 'syn3', name: '???', x: this.player.x, y: this.player.y + 80, cloak: '#1e1b4b', hooded: true }
    );

    sfx.bossRoar();
    this.cb.onStartDialogue(room.ambushDialogue, () => {
      this.mode = 'falling';
      this.fallTimer = FALL_DURATION;

    });
  }

  townAction(obj) {
    const step = this.town.steps[this.errand];
    this.lastTownAction=this.time;
    if (step.rings) {
      this.playNote(this.rings++);
      if (this.rings < step.rings) return;
    } else if(this.town.id==='lower_lift'){
      if(step.art==='key'||step.art==='gate')sfx.tone(105,54,.65,'triangle',.09);
    } else this.playNote(step.art === 'lamp' ? this.errand : 1);
    if (obj.food) this.player.breakfast = obj.food;
    this.activeInteractable = null;
    this.cb.onStartDialogue(step.lines.map(l => ({ ...l, text: townText(l.text, this.player) })), () => {
      this.mode = 'playing';
      this.rings = 0;
      if (this.errand + 1 < this.town.steps.length) {
        if(this.town.id==='empty' && this.errand===1) this.captureTown();
        this.errand++;
        this.lastTownAction=-10;
        if (step.art === 'Tomas') this.friend = { ...obj, cloak: '#ae3e32', hair: '#592d26' };
        this.saveGame();
      } else if (this.town.id === 'last_page') {
        this.cb.onStartDialogue(endingLines(this.player), () => {
          this.mode = 'end';
          this.cb.onVictory(this.player);
        });
      } else this.advanceRoom();
    });
  }

  tryInteract() {
    if (this.mission) return missionAction(this);
    if (!this.activeInteractable) return;
    const target = this.activeInteractable;
    if (target.kind === 'town') return this.townAction(target.ref);
    if (target.kind === 'portal') {
      this.takeShortcut = !!target.shortcut;
      if (this.player.upgrades > 0) {
        this.mode = 'upgrade';
        this.keys.clear();
        this.mouse.down = false;
        this.attackBuffer = 0;
        this.cb.onUpgrade(this.player);
      } else this.advanceRoom();
    } else if (target.kind === 'merchant') {
      this.mode = 'shop';
      this.cb.onOpenShop(target.ref);
    } else if (target.kind === 'npc') {
      const npc = target.ref;
      if (npc.dialogue) {
        this.cb.onStartDialogue(npc.dialogue, () => {
          if (npc.onComplete === 'triggerAmbush') {
            this.triggerPrologueAmbush();
          } else if (npc.onComplete === 'choose') {
            this.mode = 'decision';
            this.cb.onDecision(CHAPTERS[this.chapterIdx].rooms[this.roomIdx].story);
          } else if (npc.onComplete === 'openGate') {
            this.mode = 'playing';
            this.gainXp(150);
            this.spawnFloatText(this.player.x, this.player.y - 65, 'LEAD FOUND +150 XP', '#67e8f9');
            this.npcs = [];
            this.activeInteractable = null;
            this.spawnPortal();
            this.saveGame();
          } else {
            this.mode = 'playing';
          }
        });
      }
    }
  }

  chooseUpgrade(stat) {
    const p = this.player;
    if (this.mode !== 'upgrade' || p.upgrades <= 0) return;
    if (stat === 'damage') p.damageBonus += 4;
    else if (stat === 'speed') p.speedBonus += 9;
    else if (stat === 'health') {
      p.maxHp += 10;
      p.hp += 10;
    } else return;
    p.upgrades--;
    if (p.upgrades > 0) {
      this.saveGame();
      this.cb.onUpgrade(p);
    } else {
      this.mode = 'playing';
      this.advanceRoom();
    }
  }

  advanceRoom() {
    const ch = CHAPTERS[this.chapterIdx];
    if (this.roomIdx + 1 < ch.rooms.length) {
      const next=this.shortcut ? takePath(this,this.takeShortcut?this.shortcut:this.portal) : this.roomIdx+1;
      this.enterRoom(this.chapterIdx,next,false);
    } else if (this.chapterIdx + 1 < CHAPTERS.length) {
      this.enterRoom(this.chapterIdx + 1, 0, true);
    }
  }

  cameraFrame() {
    const { width, height } = this.canvas;
    const scale = Math.max(.82, Math.min(width / 1010, height / (this.peaceful ? 635 : 760), 2.25));
    // Keep the room centered when it fits and follow the player on smaller displays.
    const axis = (center, size, visible) => {
      const margin = Math.min(size / 2, visible / 2);
      return Math.min(size-margin,Math.max(margin,center));
    };
    const x = axis(this.cam.x, this.roomW, width/scale - 50);
    const y = axis(this.cam.y, this.roomH, Math.max(180,(height - (this.peaceful ? 90 : 220))/scale));
    return { scale, left:Math.round(width/2-x*scale), top:Math.round(height/2-y*scale) };
  }

  getAimAngle() {
    const { scale, left, top } = this.cameraFrame();
    return Math.atan2((this.mouse.y-top)/scale-this.player.y, (this.mouse.x-left)/scale-this.player.x);
  }

  tryWhirl() {
    const p = this.player;
    if (p.whirlCd > 0 || p.weaponId === 'none') return;
    p.weaponAngle = 0;
    p.whirlCd = 4;
    const powered = this.whirlMomentum.hits >= WHIRL_CHARGE;
    const reach = (p.forged.orbit ? 165 : 110) + (powered ? 36 : 0);
    if (powered) {
      this.whirlMomentum.hits = 0;
      this.spawnFloatText(p.x, p.y - 56, 'OVERCHARGED WHIRL', '#ffde88');
      this.addCombatEffect('dodge', p.x, p.y, { color: '#ffde88' });
    }
    missionWhirl(this);
    reflectField(this);
    if (powered || p.relics.includes('mirror')) {
      this.projectiles = this.projectiles.filter(pr => pr.mirror || pr.returning || pr.fromPlayer || Math.hypot(pr.x - p.x, pr.y - p.y) > reach + pr.radius);
    }
    p.attackAnim = 1;
    sfx.swing(true);
    const color = powered ? '#ffde88' : '#67e8f9';
    const damage = (30 + p.attackBonus + 4 * p.level) * (powered ? 1.45 : 1);
    this.slashArcs.push({ x:p.x, y:p.y, angle:0, range:reach, arc:2*Math.PI,
      color, life:0.25, maxLife:0.25 });
    for (const e of this.enemies) {
      const dx = e.x - p.x, dy = e.y - p.y;
      const distance = Math.hypot(dx, dy) || 1;
      if (distance <= reach + e.radius) {
        if (powered && e.windup) {
          e.windup = null;
          e.stunTimer = Math.max(e.stunTimer, 0.35);
        }
        const multiplier=(p.forged.shatter&&e.chillTimer>0?2:1)*(p.forged.silence&&p.chronoActive>0?1.6:1);
        this.damageEnemy(e, damage*multiplier, { color, knockback:280 }, dx/distance, dy/distance);
      }
    }
  }

  queueAttack(keyboard) {
    this.attackBuffer = ATTACK_BUFFER_TIME;
    this.bufferKeyboard = keyboard;
    this.tryAttack(keyboard);
  }

  tryAttack(keyboard) {
    const p = this.player;
    if (p.attackCd > 0 || p.weaponId === 'none') return;
    const w = WEAPONS[p.weaponId];
    this.attackBuffer = 0;
    p.attackCd = swingTime(p,w) * (p.haste>0?.6:1);
    p.attackAnim = 1;

    let angle = this.getAimAngle();
    if (keyboard) {
      angle = p.facing < 0 ? Math.PI : 0;
      let closest = w.ranged ? 520 : w.range + 48;
      for (const enemy of this.enemies) {
        const distance = Math.hypot(enemy.x - p.x, enemy.y - p.y);
        if (!enemy.guarded && enemy.hp > 0 && distance < closest) {
          closest = distance;
          angle = Math.atan2(enemy.y - p.y, enemy.x - p.x);
        }
      }
    }
    p.facing = Math.cos(angle) >= 0 ? 1 : -1;
    p.weaponAngle = p.facing === 1 ? angle : Math.atan2(Math.sin(angle),-Math.cos(angle));
    sfx.swing(w.type === 'greatsword' || w.type === 'halberd');

    if (w.lunge) {
      p.vx += Math.cos(angle) * w.lunge;
      p.vy += Math.sin(angle) * w.lunge;
    }

    const triple=(p.forged.riposte&&p.counter>0)||(w.trait==='keeper'&&p.blockStrike)||(w.trait==='courier'&&p.chargedAttack);
    const baseDmg=Math.round(strikePower(p,w)*(triple?3:p.counter>0?2:p.chargedAttack?1.5:1));
    if(w.trait==='keeper')p.blockStrike=false;
    p.counter = 0;
    p.chargedAttack = false;

    if (w.ranged) {
      this.projectiles.push({
        fromPlayer: true,
        x: p.x + Math.cos(angle) * 20,
        y: p.y + Math.sin(angle) * 20,
        vx: Math.cos(angle) * 420,
        vy: Math.sin(angle) * 420,
        radius: 8,
        damage: baseDmg,
        color: w.color,
        homing: !!w.homing, weapon:w, originX:p.x, originY:p.y,
        pierce:w.trait==='scout', struck:w.trait==='scout'?new Set():undefined,
        life: 1.5,
      });
      return;
    }

    // Melee arc slash visual
    this.slashArcs.push({
      x: p.x,
      y: p.y,
      angle,
      range: w.range,
      arc: w.arc,
      color: w.color,
      life: 0.16,
      maxLife: 0.16,
    });

    // Greatsword crescent wave projectile
    if (w.wave || (w.trait==='bell' && ++p.pealSwings%3===0)) {
      this.projectiles.push({
        fromPlayer: true,
        x: p.x + Math.cos(angle) * 26,
        y: p.y + Math.sin(angle) * 26,
        vx: Math.cos(angle) * 390,
        vy: Math.sin(angle) * 390,
        radius: 18,
        damage: Math.round(baseDmg * 0.75),
        color: '#fde047',
        pierce: true,
        struck: new Set(),
        life: 0.9,
      });
    }

    // Check melee hits
    for (const e of this.enemies) {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= w.range + e.radius) {
        let diff = Math.atan2(dy, dx) - angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) <= w.arc / 2 + 0.35) {
          this.damageEnemy(e, baseDmg, w, Math.cos(angle), Math.sin(angle));
        }
      }
    }
  }

  damageEnemy(e, rawDmg, weapon, kx = 0, ky = 0) {
    if (e.hp <= 0 || e.guarded) return;
    const p = this.player;
    if (weapon?.type) this.buildWhirlMomentum(1);
    switch(weapon?.trait){
      case 'resilient':
        if(p.hp<p.maxHp/2||this.techEffects.some(f=>f.kind==='aura'&&p.traitId==='resilient'))rawDmg*=1.5;
        break;
      case 'swift':p.dashCd=Math.max(0,p.dashCd-.18);break;
      case 'mender':
        if(++p.stitchHits%4===0){
          const heal=Math.min(6,p.maxHp-p.hp);
          p.hp+=heal;
          if(heal)this.spawnFloatText(p.x,p.y-32,'+'+heal,'#72eabe');
        }
        break;
      case 'alchemist':if(e.burnTimer>0)rawDmg*=1.4;break;
    }
    if(p.forged.edge&&e.hp<e.maxHp*.25)rawDmg*=1.4;
    if(p.forged.kindle&&e.burnTimer>0)rawDmg*=1.2;
    if(this.route?.id==='spire')rawDmg*=1.6;
    if (this.field?.lit) rawDmg *= 1.3;
    if (e.cast && !e.cast.resolved && !(e.signature==='slam' && e.favor===1)) rawDmg *= 0.45;
    if (e.isBoss && p.relics.includes('breaker')) rawDmg *= 1.25;
    if (p.relics.includes('heart') && ++p.heartHits >= 5) {
      p.heartHits = 0;
      const heal = Math.min(5, p.maxHp - p.hp);
      p.hp += heal;
      if (heal) this.spawnFloatText(p.x, p.y - 28, '+' + heal, '#4ade80');
    }
    const critChance = this.player.critChance + (weapon?.critBonus || 0);
    const isCrit = e.exposed>0 || Math.random() < critChance;
    if(weapon?.trait==='keen')e.exposed=Math.max(1,e.exposed||0);
    if(isCrit&&p.armorId==='silk'){
      p.sigCd=Math.max(0,p.sigCd-.5);
      p.artCd=Math.max(0,p.artCd-.5);
    }
    if (isCrit && p.relics.includes('lens')) {
      p.voidCd = Math.max(0, p.voidCd - 1);
      p.chronoCd = Math.max(0, p.chronoCd - 1);
    }
    if (this.player.traitId === 'scout' && e.hp === e.maxHp) rawDmg *= 2;
    const dmg = Math.round(rawDmg * (1 + this.player.damageBonus / 100) * (isCrit ? (p.forged.razor?2.25:1.75) : 1));
    e.hp -= dmg;
    if (e.elite && !e.recalled && e.hp <= e.maxHp / 2) {
      e.hp = Math.ceil(e.maxHp / 2);
      e.guarded = true;
    }
    if (this.player.traitId === 'bell' && this.player.whirlCd > 0) {
      this.player.whirlCd = Math.max(0, this.player.whirlCd - 0.5);
    }
    e.hurtTimer = 0.14;
    e.criticalImpact = isCrit;

    if (weapon?.knockback && !e.isBoss && !e.elite) {
      e.vx += kx * weapon.knockback;
      e.vy += ky * weapon.knockback;
    }
    if(weapon?.type && p.forged.nova && ++p.novaHits%5===0){
      this.slashArcs.push({x:e.x,y:e.y,range:145,arc:Math.PI*2,angle:0,color:'#77efff',life:.3,maxLife:.3});
      this.spawnFloatText(e.x,e.y-55,'STARFALL','#77efff');
      for(const other of this.enemies){
        if(Math.hypot(other.x-e.x,other.y-e.y)<=145+other.radius)
          this.damageEnemy(other,45+5*p.level,{color:'#77efff'});
      }
    }
    if(isCrit&&p.forged.frost)e.chillTimer=Math.max(2,e.chillTimer||0);
    if (weapon?.burn||(weapon?.type&&p.forged.kindle)) e.burnTimer = 3.0;
    if (weapon?.chill) e.chillTimer = 3.0;

    sfx.hit(isCrit);
    if (isCrit) {
      this.hitStop = Math.max(this.hitStop, 0.012);
      this.cam.shake = Math.max(this.cam.shake, 1.6);
    }
    this.spawnFloatText(e.x, e.y - e.radius, isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#fde047' : '#f8fafc', isCrit);
    const angle = kx || ky ? Math.atan2(ky, kx) : Math.atan2(e.y - p.y, e.x - p.x);
    this.addCombatEffect(isCrit ? 'crit' : 'hit', e.x, e.y, { angle, color: isCrit ? undefined : weapon?.color });
  }

  tryDash() {
    const p = this.player;
    if (p.dashCd > 0) return;
    let dx = 0, dy = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) dy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) dy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) dx -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) dx += 1;
    if (dx === 0 && dy === 0) dx = p.facing;
    const len = Math.hypot(dx, dy) || 1;
    p.dashDir = { x: dx / len, y: dy / len };
    p.dashTimer = 0.18;
    if(p.forged.wake){
      this.slashArcs.push({x:p.x,y:p.y,range:160,arc:Math.PI*2,angle:0,color:'#82e4ff',life:.22,maxLife:.22});
      for(const e of this.enemies)if(Math.hypot(e.x-p.x,e.y-p.y)<=160)e.chillTimer=3;
    }
    p.perfect = p.forged.grace?.21:.135;
    p.invuln = Math.max(p.invuln, 0.24);
    p.dashCd=(p.traitId==='swift'?.95:1.25)*(p.armorId==='leather'?.75:1)*(p.forged.steps?.8:1);
    if (p.traitId === 'courier' && p.weaponId !== 'none') {
      p.attackCd = 0;
      p.chargedAttack = true;
      this.spawnFloatText(p.x, p.y - 30, 'CHARGED', '#67e8f9');
    }
    sfx.dash();
  }

  tryVoidPulse() {
    const p = this.player;
    if (!p.powers.voidPulse || p.voidCd > 0) return;
    p.voidCd = 6.0;
    const radius=p.forged.gravity?260:185;
    sfx.voidPulse();
    this.cam.shake = Math.max(this.cam.shake, 5);
    this.slashArcs.push({
      x: p.x,
      y: p.y,
      angle: 0,
      range: radius,
      arc: Math.PI * 2,
      color: '#a855f7',
      life: 0.28,
      maxLife: 0.28,
    });
    // Shatter enemy projectiles
    this.projectiles = this.projectiles.filter((pr) => pr.mirror || pr.fromPlayer || Math.hypot(pr.x - p.x, pr.y - p.y) > radius+25);
    // Stun & damage nearby enemies
    for (const e of this.enemies) {
      const dist = Math.hypot(e.x - p.x, e.y - p.y);
      if (dist <= radius + e.radius) {
        const ang = Math.atan2(e.y - p.y, e.x - p.x);
        this.damageEnemy(e, (38 + p.level * 5)*(p.forged.silence&&p.chronoActive>0?1.6:1), { color: '#c084fc', knockback: p.forged.gravity?-550:320 }, Math.cos(ang), Math.sin(ang));
        e.stunTimer = e.isBoss ? 0.6 : 1.8;
      }
    }
  }

  tryChrono() {
    const p = this.player;
    if (!p.powers.chronoShatter || p.chronoCd > 0) return;
    p.chronoCd = 12.0;
    p.chronoActive = p.forged.clock?6:4;
    sfx.chrono();
    this.spawnFloatText(p.x, p.y - 36, 'CHRONO-SHATTER', '#38bdf8');
  }

  tryDrinkPotion() {
    const p = this.player;
    if (p.potionCd > 0 || p.potions <= 0 || p.hp >= p.maxHp) return;
    p.potionCd=p.purchases.flask?5:8;
    p.potions -= 1;
    if(p.forged.barrier)p.guardReady=true;
    const chemist = p.traitId === 'alchemist';
    const heal = Math.min(p.maxHp - p.hp, Math.round(p.maxHp * (chemist ? 1 : 0.55)));
    p.hp += heal;
    if (chemist) p.invuln = Math.max(p.invuln, 2);
    sfx.potion();
    this.spawnFloatText(p.x, p.y - 30, `+${heal} HP`, '#4ade80');
    this.addCombatEffect('heal', p.x, p.y);
  }

  setReducedCombatEffects(reduced) {
    this.reducedCombatEffects = reduced;
    try { localStorage.setItem('abyssal_reduced_combat_effects', String(reduced)); } catch {}
  }

  addCombatEffect(kind, x, y, { angle = 0, color = combatFeedback[kind].color } = {}) {
    if (this.reducedCombatEffects && kind === 'hit') return;
    const limit = this.reducedCombatEffects ? 10 : 24;
    if (this.combatEffects.length >= limit) {
      const hit = this.combatEffects.findIndex(effect => effect.kind === 'hit');
      if (hit < 0 && kind === 'hit') return;
      this.combatEffects.splice(Math.max(0, hit), 1);
    }
    this.combatEffects.push({ kind, x, y, start: this.time, angle, color });
  }

  spawnParticles(x, y, color, count) {
    const budget = this.reducedCombatEffects ? 24 : 120;
    const requested = this.reducedCombatEffects ? Math.ceil(count / 4) : count;
    const available = Math.min(requested, budget - this.particles.length);
    for (let i = 0; i < available; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color,
        size: 3 + Math.random() * 3,
        life: 0.25 + Math.random() * 0.25,
      });
    }
  }

  spawnFloatText(x, y, text, color, critical = false) {
    this.floatTexts.push({ x, y, text, color, critical, life: 0.75 });
  }

  gainXp(amount) {
    const p = this.player;
    p.xp += p.forged.study?Math.round(amount*1.2):amount;
    while (p.xp >= p.xpNext) {
      p.xp -= p.xpNext;
      p.level += 1;
      if(p.forged.cache&&p.potions<potionLimit(p))p.potions++;
      p.xpNext = Math.round(p.xpNext * 1.45);
      p.upgrades += 1;
      p.maxHp += 5;
      p.hp = Math.min(p.maxHp, p.hp + 22);
      sfx.levelUp();
      this.spawnFloatText(p.x, p.y - 42, `LV ${p.level} · Upgrade at gate`, '#fde047');
      if (!this.combatEffects.some(effect => effect.kind === 'level' && effect.start === this.time)) {
        this.addCombatEffect('level', p.x, p.y);
      }
    }
  }

  buildWhirlMomentum(hits) {
    const momentum = this.whirlMomentum;
    momentum.hits = Math.min(WHIRL_CHARGE, momentum.hits + hits);
    momentum.remaining = 2.4;
  }

  loop(now) {
    const rawDt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;
    this.time += rawDt;
    this.combatEffects = this.combatEffects.filter(effect => this.time - effect.start < combatFeedback[effect.kind].life);
    this.arrival = Math.max(0,(this.arrival || 0)-rawDt);
    if (!this.arrival) this.previousPlace=null;
    if (this.mode === 'falling') {
      this.fallTimer -= rawDt;
      if (this.fallTimer <= 0) {
        this.mode = 'playing';
        this.enterRoom(1, 0, true);
      }
    } else if (this.mode === 'playing') {
      const pausedTime = Math.min(rawDt, this.hitStop);
      this.hitStop -= pausedTime;
      const combatDt = rawDt - pausedTime;
      if (combatDt > 0) this.update(combatDt);
    }

    if (!document.hidden) sfx.playMusic(musicScene(this));
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }

  isOnClocktowerRoof() {
    const room = CHAPTERS[this.chapterIdx].rooms[this.roomIdx];
    return !!room.boss?.isFinalBoss || room.id === 'first_light';
  }

  update(dt) {
    const p = this.player;
    const northWall = this.isOnClocktowerRoof() ? ROOF_EDGE : this.wallPad;
    const startX = p.x, startY = p.y;
    const enemyTimeScale = p.chronoActive > 0 ? 0.3 : 1;
    const momentum = this.whirlMomentum;
    if (momentum.hits > 0 && momentum.hits < WHIRL_CHARGE) {
      momentum.remaining = Math.max(0, momentum.remaining - dt);
      if (momentum.remaining === 0) momentum.hits = 0;
    }

    if(this.route)this.route.elapsed+=dt;
    if(this.route?.id==='chime'){
      p.sigCd=Math.max(0,p.sigCd-dt);
      p.artCd=Math.max(0,p.artCd-dt);
    }
    tickArts(this,dt);
    // Cooldowns
    p.counter = Math.max(0, p.counter - dt);
    p.perfect = Math.max(0, p.perfect - dt);
    p.potionCd = Math.max(0, p.potionCd - dt);
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.attackAnim = Math.max(0, p.attackAnim - dt * 5);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.voidCd = Math.max(0, p.voidCd - dt);
    p.chronoCd = Math.max(0, p.chronoCd - dt);
    p.chronoActive = Math.max(0, p.chronoActive - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);

    p.whirlCd = Math.max(0, (p.whirlCd || 0) - dt);
    if (this.attackBuffer > 0) this.tryAttack(this.bufferKeyboard);
    else if (!this.peaceful && (this.mouse.down || this.keys.has('j'))) this.tryAttack(!this.mouse.down);
    this.attackBuffer = Math.max(0, this.attackBuffer - dt);

    // Movement
    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      const dashSpd = p.powers.phantomDash ? 620 : 470;
      p.x += p.dashDir.x * dashSpd * dt;
      p.y += p.dashDir.y * dashSpd * dt;
      const lastTrail = this.afterimages.at(-1);
      if (!this.reducedCombatEffects && (!lastTrail || Math.hypot(lastTrail.x - p.x, lastTrail.y - p.y) >= 14)) {
        this.afterimages.push({ x: p.x, y: p.y, facing: p.facing, life: 0.16 });
      }

      // Phantom Dash damages enemies passed through
      if (p.powers.phantomDash) {
        for (const e of this.enemies) {
          if (e.hurtTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < e.radius + 24) {
            this.damageEnemy(e, 26 + p.level * 4, { color: '#38bdf8', knockback: 120 }, p.dashDir.x, p.dashDir.y);
          }
        }
      }
    } else {
      let mx = 0, my = 0;
      if (this.keys.has('w') || this.keys.has('arrowup')) my -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) my += 1;
      if (this.keys.has('a') || this.keys.has('arrowleft')) mx -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) mx += 1;

      const spd = this.peaceful ? 192 : (215 + p.speedBonus)*(p.haste>0?1.55:1);
      if (this.peaceful) {
        const len=Math.hypot(mx,my)||1;
        const blend=1-Math.exp(-dt*22);
        this.stroll.x+=(mx/len-this.stroll.x)*blend;
        this.stroll.y+=(my/len-this.stroll.y)*blend;
        p.x+=this.stroll.x*spd*dt;
        p.y+=this.stroll.y*spd*dt;
        if(mx)p.facing=Math.sign(mx);
        const pace=Math.hypot(this.stroll.x,this.stroll.y);
        p.walkPhase=pace>.08?p.walkPhase+dt*pace*1.4:0;
      } else if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        p.x += (mx / len) * spd * dt;
        p.y += (my / len) * spd * dt;
        if (mx && p.attackAnim <= 0) p.facing = Math.sign(mx);
        p.walkPhase += dt * 1.4;
      } else {
        p.walkPhase = 0;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.82, dt * 60);
      p.vy *= Math.pow(0.82, dt * 60);
    }

    // Clamp to room bounds
    p.x = Math.max(this.wallPad, Math.min(this.roomW - this.wallPad, p.x));
    p.y = Math.max(northWall, Math.min(this.roomH - this.wallPad, p.y));

    const footprints = this.peaceful ? townFootprints(this) : missionFootprints(this.mission);
    for (const actor of this.npcs) {
      const { x, y, prop } = actor;
      footprints.push(prop ? [x-21,y-24,x+21,y+19] : [x-10,y+5,x+10,y+21]);
    }
    for (const gate of [this.portal, this.shortcut]) {
      if (gate) footprints.push([gate.x-23,gate.y-13,gate.x+23,gate.y+22]);
    }
    slideAroundProps(p, startX, startY, footprints);
    if (this.peaceful) {
      if(this.town && ['archives','payroll'].includes(this.town.id) || (this.town?.id==='empty' && this.errand===2)){
        p.x=Math.max(126,Math.min(834,p.x));
      }
      p.y = Math.max(126, Math.min(446, p.y));
      const f = this.friend;
      if (f) {
        const d = Math.hypot(p.x-f.x,p.y-f.y);
        f.walkPhase=d>65?(f.walkPhase||0)+dt*1.4:0;
        if (d > 64) {
          const follow = Math.min(d-64,dt*221)/d;
          const previousX = f.x, previousY = f.y;
          f.x += (p.x-f.x)*follow;
          f.y += (p.y-f.y)*follow;
          slideAroundProps(f, previousX, previousY, footprints);
        }
      }
    }
    if (this.field) {
      updateField(this,dt);
      if (this.mode !== 'playing') return;
    }
    if (this.mission) {
      const beforeMissionX = p.x, beforeMissionY = p.y;
      updateMission(this, CHAPTERS[this.chapterIdx].rooms[this.roomIdx], dt);
      if (this.mode !== 'playing') return;
      slideAroundProps(p, beforeMissionX, beforeMissionY, missionFootprints(this.mission));
    }
    if (this.reserveTimer > 0) {
      this.reserveTimer -= dt;
      if (this.reserveTimer <= 0) {
        this.spawnTeam(CHAPTERS[this.chapterIdx].rooms[this.roomIdx], this.reserves, true);
        this.reserves = [];
      }
    }

    // Update enemies
    const dead = [];
    for (const e of this.enemies) {
      const edt = dt * enemyTimeScale * (e.chillTimer > 0 ? 0.55 : 1);
      e.hurtTimer = Math.max(0, e.hurtTimer - dt);
      e.chillTimer = Math.max(0, e.chillTimer - dt);
      e.stunTimer = Math.max(0, e.stunTimer - dt);

      if (!e.guarded && e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.hp -= 10 * dt;
      }

      if (e.hp <= 0) {
        dead.push(e);
        continue;
      }

      if (e.isBoss) {
        // Slow time affects casts. Weapon chill only slows movement and ordinary volleys.
        const bossDt = dt * enemyTimeScale;
        updateBlooms(this, e, bossDt);
        if (this.mode !== 'playing') return;
        updateBoss(this, e, bossDt);
        if(e.hp<=0){dead.push(e);continue;}
        if (this.mode !== 'playing') return;
      }
      if (e.elite) updateElite(this, e, edt);
      const usesMeleeTell = !e.isBoss && !e.elite && !e.ranged;
      const windingUp = usesMeleeTell && this.updateEnemyWindup(e, edt);
      if (this.mode !== 'playing') return;
      if (!windingUp && !e.cast && !e.rush && e.stunTimer <= 0) {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const desiredDist = e.ranged ? 190 : 0;
        const pace = e.enraged ? 1.35 : 1;
        if (dist > desiredDist) {
          e.x += (dx / dist) * e.speed * edt * pace;
          e.y += (dy / dist) * e.speed * edt * pace;
        }

        // Ranged / Boss shooting
        if (e.ranged || e.isBoss) {
          e.shootTimer -= edt * pace;
          if (e.shootTimer <= 0) {
            const ang = Math.atan2(dy, dx);
            if (e.isBoss) {
              e.patternIdx = (e.patternIdx + 1) % 3;
              const pattern = e.pattern === 'final'
                ? (e.hp < e.maxHp / 2 ? 'spiral' : 'fan') : e.pattern;
              if (pattern === 'spiral' && e.patternIdx !== 0) {
                e.rotation = (e.rotation || 0) + 0.38;
                for (let arm = 0; arm < 5; arm++) {
                  const a = e.rotation + arm * Math.PI * 2 / 5;
                  this.projectiles.push({ fromPlayer: false, x: e.x, y: e.y,
                    vx: Math.cos(a) * 195, vy: Math.sin(a) * 195,
                    radius: 7, damage: e.damage, color: e.projColor, life: 3 });
                }
                e.shootTimer = 0.38;
              } else if (e.patternIdx === 0 || pattern === 'rings') {
                // Radial burst
                const count = pattern === 'rings' ? 14 : (e.prime || e.isFinalBoss ? 12 : 8);
                for (let i = 0; i < count; i++) {
                  const a = (Math.PI * 2 * i) / count + this.time;
                  this.projectiles.push({
                    fromPlayer: false,
                    x: e.x,
                    y: e.y,
                    vx: Math.cos(a) * 210,
                    vy: Math.sin(a) * 210,
                    radius: 8,
                    damage: e.damage,
                    color: e.projColor || '#f43f5e',
                    life: 3.2,
                  });
                }
                e.shootTimer = pattern === 'rings' ? (e.patternIdx === 1 ? 0.5 : 1.6) : 2;
              } else {
                // 3-way aimed spread
                const spread = pattern === 'fan' ? [-0.64, -0.32, 0, 0.32, 0.64] : [-0.25, 0, 0.25];
                spread.forEach((off) => {
                  this.projectiles.push({
                    fromPlayer: false,
                    x: e.x,
                    y: e.y,
                    vx: Math.cos(ang + off) * 270,
                    vy: Math.sin(ang + off) * 270,
                    radius: 7,
                    damage: e.damage,
                    color: e.projColor || '#fbbf24',
                    life: 2.6,
                  });
                });
                e.shootTimer = pattern === 'fan' ? 1 : 1.5;
              }
            } else {
              this.projectiles.push({
                fromPlayer: false,
                x: e.x,
                y: e.y,
                vx: Math.cos(ang) * 240,
                vy: Math.sin(ang) * 240,
                radius: 6,
                damage: e.damage,
                color: e.projColor || '#a3e635',
                life: 2.4,
              });
              e.shootTimer = e.shootCd || 2.1;
            }
          }
        }
      }

      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vx *= Math.pow(0.85, dt * 60);
      e.vy *= Math.pow(0.85, dt * 60);
      e.x = Math.max(this.wallPad, Math.min(this.roomW - this.wallPad, e.x));
      e.y = Math.max(northWall, Math.min(this.roomH - this.wallPad, e.y));

      // Contact damage to player
      if (!usesMeleeTell && !e.cast && (!e.rush || e.rush.left <= 0)) {
        if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + 15) {
          if (p.perfect > 0) this.perfectDodge();
          else if (p.invuln <= 0) this.hurtPlayer(e.rush ? Math.round(e.damage * 1.45) : e.damage);
          if (this.mode !== 'playing') return;
        }
      }
    }

    // Handle enemy deaths
    if (dead.length > 0) {
      this.enemies = this.enemies.filter((e) => !dead.includes(e));
      for (const d of dead) {
        this.addCombatEffect(d.isBoss ? 'boss' : 'defeat', d.x, d.y);
        missionKill(this,d);
        p.kills += 1;
        if(p.forged.rush)p.haste=Math.max(p.haste,2);
        if(this.route?.id==='roots')p.hp=Math.min(p.maxHp,p.hp+7);
        if(this.route?.id==='wheel')p.whirlCd=0;
        if(this.route?.id==='chime')p.voidCd=0;
        if (p.relics.includes('boots')) p.dashCd = 0;
        if (p.traitId === 'mender' && p.hp > 0 && p.hp < p.maxHp) {
          const healed = Math.min(6, p.maxHp - p.hp);
          p.hp += healed;
          this.spawnFloatText(p.x, p.y - 30, '+' + healed + ' HP', '#4ade80');
        }
        if (d.isBoss || d.elite) this.hitStop = Math.max(this.hitStop, d.isBoss ? 0.04 : 0.022);
        if (d.xp) this.spawnFloatText(d.x, d.y - d.radius - 22, '+' + d.xp + ' XP', '#fde68a');
        this.gainXp(d.xp);
        if (d.noLoot) continue;
        if(p.forged.salvage)p.gold+=4;
        const coins = d.isBoss ? 8 : 2;
        for (let i = 0; i < coins; i++) {
          this.drops.push({
            kind: 'gold',
            value: Math.max(3, Math.round((d.gold / coins) * p.goldMult * (p.purchases.bounty?1.25:1))),
            x: d.x + (Math.random() - 0.5) * 32,
            y: d.y + (Math.random() - 0.5) * 32,
          });
        }
        if (Math.random() < 0.16) {
          this.drops.push({ kind: 'heal', value: 18, x: d.x, y: d.y });
        }

        if (d.isBoss) {
          const room = CHAPTERS[this.chapterIdx].rooms[this.roomIdx];
          this.settleRoom();
          if (room.unlockPower) {
            p.powers[room.unlockPower] = true;
          }
          if (room.postBossDialogue) {
            const lines = room.postBossDialogue;
            this.cb.onStartDialogue(lines, () => {
              if (d.isFinalBoss) {
                this.mode = 'playing';
                this.advanceRoom();
              } else {
                this.mode = 'playing';
                this.spawnPortal(true);
                this.saveGame();
              }
            });
          } else {
            this.spawnPortal(true);
          }
        }
      }

      // If all regular combat enemies cleared, open portal
      const room = CHAPTERS[this.chapterIdx].rooms[this.roomIdx];
      if (!this.enemies.length && this.reserves.length) {
        this.reserveTimer = 1.4;
        this.spawnFloatText(p.x, p.y - 70, 'REINFORCEMENTS', '#fb923c');
      } else if (room.type === 'combat' && this.enemies.length === 0 && !this.portal) {
        this.settleRoom();
        this.spawnPortal(true);
        this.saveGame();
        if (!p.upgrades) this.spawnFloatText(p.x, p.y - 36, 'ASCENT GATE OPEN!', '#fde047');
      }
    }

    if (this.mode !== 'playing') return;

    // Projectiles
    const keptProj = [];
    for (const pr of this.projectiles) {
      const mist=p.forged.mist&&!pr.mirror&&!pr.returning&&Math.hypot(pr.x-p.x,pr.y-p.y)<180;
      const pdt = pr.fromPlayer ? dt : dt * enemyTimeScale*(mist?.65:1);
      pr.life -= pdt;
      if (pr.life <= 0) continue;

      if (pr.fromPlayer && pr.homing && this.enemies.length > 0) {
        let nearest = null;
        let bestD = Infinity;
        for (const e of this.enemies) {
          if (e.guarded || e.hp <= 0 || pr.struck?.has(e)) continue;
          const d = Math.hypot(e.x - pr.x, e.y - pr.y);
          if (d < bestD) { bestD = d; nearest = e; }
        }
        if (nearest) {
          const desired = Math.atan2(nearest.y - pr.y, nearest.x - pr.x);
          pr.vx += Math.cos(desired) * 900 * dt;
          pr.vy += Math.sin(desired) * 900 * dt;
          const spd = Math.hypot(pr.vx, pr.vy) || 1;
          pr.vx = (pr.vx / spd) * 400;
          pr.vy = (pr.vy / spd) * 400;
        }
      }

      const startX = pr.x, startY = pr.y;
      const stepX = pr.vx * pdt, stepY = pr.vy * pdt;
      pr.x += stepX;
      pr.y += stepY;
      let hit = false;
      if (pr.fromPlayer) {
        const contacts = [];
        for (const e of this.enemies) {
          if (e.guarded || e.hp <= 0 || pr.struck?.has(e)) continue;
          const contact = projectileContact(startX, startY, stepX, stepY, e, e.radius + pr.radius);
          if (contact !== null) contacts.push({ enemy:e, contact });
        }
        contacts.sort((a, b) => a.contact - b.contact);
        for (const { enemy } of contacts) {
          if (enemy.hp <= 0 || enemy.guarded) continue;
          pr.struck?.add(enemy);
          const distant = pr.weapon?.trait === 'scout' && Math.hypot(enemy.x - pr.originX, enemy.y - pr.originY) > 250;
          this.damageEnemy(enemy, pr.damage * (distant ? 1.5 : 1), pr.weapon || { color:pr.color });
          if (!pr.pierce) { hit = true; break; }
        }
      } else if (!pr.returning && (p.perfect > 0 || p.invuln <= 0)
        && projectileContact(startX, startY, stepX, stepY, p, 16 + pr.radius) !== null) {
        if (p.perfect > 0) this.perfectDodge();
        else this.hurtPlayer(pr.damage);
        if (this.mode !== 'playing') return;
        hit = true;
      }

      const inside = pr.x >= 20 && pr.x <= this.roomW - 20 && pr.y >= 20 && pr.y <= this.roomH - 20;
      if (!hit && inside) keptProj.push(pr);
    }
    this.projectiles = this.route?.id==='mirror'?keptProj.filter(pr=>pr.life>0):keptProj;

    // Drops (magnetic pickup)
    const keptDrops = [];
    for (const d of this.drops) {
      const dist = Math.hypot(p.x - d.x, p.y - d.y);
      if (dist < (p.purchases.magnet?300:130)) {
        d.x += ((p.x - d.x) / (dist || 1)) * 280 * dt;
        d.y += ((p.y - d.y) / (dist || 1)) * 280 * dt;
      }
      if (dist < 24) {
        if (d.kind === 'gold') {
          p.gold += d.value;
          sfx.coin();
          this.spawnFloatText(d.x, d.y - 10, `+${d.value}g`, '#fde047');
        } else {
          p.hp = Math.min(p.maxHp, p.hp + d.value);
          sfx.potion();
          this.spawnFloatText(d.x, d.y - 10, `+${d.value} HP`, '#4ade80');
        }
      } else {
        keptDrops.push(d);
      }
    }
    this.drops = keptDrops;

    // Visual effects decay
    this.particles = this.particles.filter((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      return pt.life > 0;
    });
    this.floatTexts = this.floatTexts.filter((ft) => {
      ft.y -= 28 * dt;
      ft.life -= dt;
      return ft.life > 0;
    });
    this.slashArcs = this.slashArcs.filter((sa) => {
      sa.life -= dt;
      return sa.life > 0;
    });
    this.afterimages = this.afterimages.filter((ai) => {
      ai.life -= dt;
      return ai.life > 0;
    });

    // Nearest interactable
    this.activeInteractable = null;
    if (this.town) {
      const step = this.town.steps[this.errand];
      const obj = townTargets(this.town, this.errand).find(target => canReachTownTarget(p, target, step.art));
      if (obj) this.activeInteractable = { kind: 'town', ref: obj, label: '{f} · ' + townText(obj.name, p) };
    } else if (this.shortcut) {
      for (const gate of [this.portal, this.shortcut]) {
        if (Math.hypot(p.x-gate.x,p.y-gate.y)<62) {
          this.activeInteractable = { kind:'portal', shortcut:gate===this.shortcut, label:'{f} · Take ' + gate.name };
        }
      }
    } else if (this.portal && Math.hypot(p.x - this.portal.x, p.y - this.portal.y) < 62) {
      this.activeInteractable = { kind: 'portal', label: p.upgrades ? 'Press {f} to upgrade and ascend' : 'Press {f} to Ascend' };
    } else {
      for (const n of this.npcs) {
        if (Math.hypot(p.x - n.x, p.y - n.y) < 64) {
          this.activeInteractable = {
            kind: n.isMerchant ? 'merchant' : 'npc',
            ref: n,
            label: n.isMerchant ? `Press {f} to Shop with ${n.name}` : n.prop ? `{f} · Inspect ${n.name}` : `Press {f} to Speak with ${n.name}`,
          };
          break;
        }
      }
    }

    // Smooth camera follow
    const cameraFollow = 1 - Math.exp(-8.5 * dt);
    this.cam.x += (p.x - this.cam.x) * cameraFollow;
    this.cam.y += (p.y - this.cam.y) * cameraFollow;
    this.cam.shake = Math.max(0, this.cam.shake - 28 * dt);

    // Update HUD
    const boss = this.enemies.find((e) => e.isBoss) || null;
    this.cb.onHudUpdate(p, boss, this.activeInteractable);
  }

  perfectDodge() {
    const p = this.player;
    this.buildWhirlMomentum(2);
    p.perfect = 0;
    if(this.route?.id==='mirror'){
      p.sigCd=p.artCd=0;
      for(const pr of this.projectiles)if(!pr.fromPlayer)pr.life=0;
    }
    if(p.forged.echo)p.sigCd=p.whirlCd=0;
    if(p.armorId==='sun')p.hp=Math.min(p.maxHp,p.hp+8);
    p.counter = p.forged.riposte?3:1.6;
    p.attackCd = 0;
    p.dashCd *= 0.5;
    this.playNote(3);
    this.spawnFloatText(p.x, p.y - 46, p.forged.riposte?'PERFECT · 3×':'PERFECT · 2×', '#67e8f9');
    this.addCombatEffect('dodge', p.x, p.y + 9, { angle: Math.atan2(p.dashDir.y, p.dashDir.x) });
  }

  updateEnemyWindup(enemy, dt) {
    if (enemy.stunTimer > 0) {
      enemy.windup = null;
      return false;
    }
    const player = this.player;
    const gap = Math.hypot(enemy.x - player.x, enemy.y - player.y);
    enemy.meleeRecovery = Math.max(0, (enemy.meleeRecovery || 0) - dt);
    if (!enemy.windup) {
      const reach = enemy.radius + 30;
      if (gap > reach - 3 || enemy.meleeRecovery > 0) return false;
      const duration = enemy.kind === 'runner' ? 0.38 : enemy.kind === 'keeper' ? 0.72 : 0.55;
      enemy.windup = { left: duration, duration, reach };
      return true;
    }
    const windup = enemy.windup;
    windup.left -= dt;
    if (windup.left > 0) return true;
    enemy.windup = null;
    enemy.meleeRecovery = 0.85;
    enemy.stunTimer = 0.26;
    this.slashArcs.push({ x: enemy.x, y: enemy.y, angle: 0, range: windup.reach, arc: 2 * Math.PI,
      color: '#fb9174', life: 0.18, maxLife: 0.18 });
    if (gap <= windup.reach) {
      if (player.perfect > 0) this.perfectDodge();
      else if (player.invuln <= 0) this.hurtPlayer(enemy.damage);
    }
    return true;
  }

  hurtPlayer(dmg) {
    const p = this.player;
    if (p.hp <= 0) return;
    if (p.guardReady) {
      if(WEAPONS[p.weaponId]?.trait==='keeper'){
        p.blockStrike=true;
        this.spawnFloatText(p.x,p.y-55,'GATEBREAKER ×3','#87cfff');
      }
      p.guardReady = false;
      p.invuln = 0.7;
      this.spawnFloatText(p.x, p.y - 30, 'BLOCK', '#67e8f9');
      this.spawnParticles(p.x, p.y, '#67e8f9', 8);
      return;
    }
    if(p.forged.resolve&&p.hp<p.maxHp*.4)dmg=Math.max(1,Math.round(dmg*.65));
    const armor=armorFor(p);
    if(armor)dmg=Math.max(1,Math.round(dmg*(1-armor.defense/100)));
    if(this.route?.damage)dmg=Math.round(dmg*this.route.damage);
    if (p.relics.includes('plate')) dmg = Math.round(dmg * 0.8);
    if (this.route) this.route.hit = true;
    if(this.route?.id==='ward'&&!this.route.used&&dmg>=p.hp){
      this.route.used=true;
      p.hp=Math.ceil(p.maxHp*.35);
      p.invuln=2;
      this.spawnFloatText(p.x,p.y-34,'RESCUED','#ff9db2');
      this.addCombatEffect('heal', p.x, p.y, { color: '#ff9db2' });
      return;
    }
    if (p.fuseReady && p.relics.includes('fuse') && dmg >= p.hp) {
      p.fuseReady = false;
      p.hp = Math.ceil(p.maxHp * 0.3);
      p.invuln = 2;
      this.spawnFloatText(p.x, p.y - 32, 'LAST LIGHT', '#fde047');
      this.addCombatEffect('heal', p.x, p.y, { color: '#fde047' });
      sfx.potion();
      return;
    }
    if(p.forged.phoenix&&p.phoenixReady&&dmg>=p.hp){
      p.phoenixReady=false;
      p.hp=Math.ceil(.6*p.maxHp);
      p.invuln=3;
      this.addCombatEffect('heal', p.x, p.y, { color: '#ffb354' });
      this.spawnFloatText(p.x,p.y-40,'PHOENIX HEART','#ffcb80');
      sfx.levelUp();
      return;
    }
    p.hp = Math.max(0, p.hp - dmg);
    if (this.whirlMomentum.hits < WHIRL_CHARGE) this.whirlMomentum.hits = 0;
    p.invuln = p.forged.patience?1.1:.7;
    if(p.forged.return)p.dashCd=p.whirlCd=0;
    if(p.armorId==='thorn'&&p.hp>0){
      this.slashArcs.push({x:p.x,y:p.y,range:110,arc:Math.PI*2,angle:0,color:'#f69382',life:.24,maxLife:.24});
      for(const e of this.enemies)if(Math.hypot(p.x-e.x,p.y-e.y)<=110+e.radius)this.damageEnemy(e,40+5*p.level,{color:'#f69382'});
    }
    p.hurtFlash = 0.18;
    this.cam.shake = Math.max(this.cam.shake, 4);
    sfx.playerHurt();
    this.spawnFloatText(p.x, p.y - 26, `-${dmg}`, '#ef4444');
    if (p.hp <= 0) {
      this.mode = 'end';
      const checkpoint = JSON.parse(this.checkpoint);
      const spent = Math.min(CHECKPOINT_REVIVE_COST, checkpoint.sparks);
      checkpoint.sparks -= spent;
      const weakened = spent < CHECKPOINT_REVIVE_COST;
      checkpoint.hp = weakened ? Math.ceil(checkpoint.maxHp / 2) : checkpoint.maxHp;
      this.revival = { spent, weakened, sparks: checkpoint.sparks };
      this.checkpoint = JSON.stringify(checkpoint);
      // Continuing from the title screen uses the same paid checkpoint as reviving here.
      this.saveGame(checkpoint);
      this.cb.onGameOver(p);
    }
  }

  changeRelic(id) {
    const p = this.player;
    const active = p.relics.includes(id);
    const from = active ? p.relics : p.storedRelics;
    if (!from.includes(id) || (!active && p.relics.length >= relicSlots(p))) return;
    from.splice(from.indexOf(id), 1);
    (active ? p.storedRelics : p.relics).push(id);
  }

  saveLoadout() {
    if (!this.chapterIdx) return;
    // Changing equipment must never save the spoils of an unfinished fight.
    const p = this.player;
    const equipment = { forged:p.forged, armorId:p.armorId, art:p.art, talents:p.talents, sparks:p.sparks, sparkClaims:p.sparkClaims, weaponId: p.weaponId, relics: p.relics, storedRelics: p.storedRelics };
    this.checkpoint = JSON.stringify({ ...JSON.parse(this.checkpoint), ...equipment });
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (saved?.roomId === CHAPTERS[this.chapterIdx].rooms[this.roomIdx].id) {
        Object.assign(saved.player, equipment);
        localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
      }
    } catch { /* Session-only play still works. */ }
  }

  retryRoom() {
    this.player = JSON.parse(this.checkpoint);
    if (!this.revival) this.player.hp = this.player.maxHp;
    this.mode = 'playing';
    this.enterRoom(this.chapterIdx, this.roomIdx, false);
  }

  drawOffscreenObjective(ctx, frame) {
    if (this.peaceful || this.mode !== 'playing' || this.mission || this.activeInteractable) return;
    const { player, portal, shortcut, npcs, enemies, canvas } = this;
    const distance = target => Math.hypot(target.x - player.x, target.y - player.y);
    let target = portal;
    let label = 'GATE', color = '#ffda8c';
    if (shortcut && distance(shortcut) < distance(portal)) target = shortcut;
    if (!target && npcs.length) {
      target = npcs[0];
      label = target.prop ? 'CLUE' : 'TALK';
      color = '#aff5e3';
    }
    if (!target && enemies.length === 1 && !enemies[0].isBoss) {
      target = enemies[0];
      label = 'LAST FOE';
      color = '#ffb2a0';
    }
    if (!target || distance(target) < 120) return;
    const x = frame.left + target.x * frame.scale, y = frame.top + target.y * frame.scale;
    const visible = x >= 20 && x <= canvas.width - 20 && y >= 36 && y <= canvas.height - 34;
    if (!visible) drawDirectionCue(ctx, player, target, label, color);
  }

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.imageSmoothingEnabled = false;
    const ch = CHAPTERS[this.chapterIdx];

    if (this.mode === 'title') {
      this.renderTitleBackdrop(ctx, w, h);
      return;
    }

    if (this.mode === 'falling') {
      this.renderFallingScene(ctx, w, h);
      return;
    }

    const theme = ch.theme;
    const shake = this.mode === 'playing' && !this.reducedCombatEffects ? this.cam.shake : 0;
    const sx = Math.sin(this.time * 47) * shake * 0.65;
    const sy = Math.sin(this.time * 39) * shake * 0.35;
    const frame = this.cameraFrame();
    const p = this.player;
    const wep = WEAPONS[p.weaponId] || WEAPONS.none;
    const armorColor = this.peaceful ? null : armorFor(p)?.color;
    const onRoof = this.isOnClocktowerRoof();
    const twilight = ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)*.54);
    twilight.addColorStop(0,theme.tile);
    twilight.addColorStop(1,'#060811');
    ctx.fillStyle = twilight;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(frame.left + sx, frame.top + sy);
    ctx.scale(frame.scale, frame.scale);

    ctx.fillStyle = theme.floor;
    ctx.fillRect(0, 0, this.roomW, this.roomH);
    const ts = 48;
    ctx.fillStyle = theme.tile;
    for (let y = ts; y < this.roomH - ts; y += ts) {
      for (let x = ts; x < this.roomW - ts; x += ts) {
        if (((x / ts) + (y / ts)) % 2 === 0) ctx.fillRect(x, y, ts - 2, ts - 2);
      }
    }

    if (onRoof) drawClocktowerRoof(ctx, this);
    else if (ch.id && !this.town) drawDistrict(ctx,this,ch);
    if (this.field) drawField(ctx,this.field);

    // Room border walls
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 4;
    if (!onRoof) ctx.strokeRect(32, 32, this.roomW - 64, this.roomH - 64);
    ctx.globalAlpha = 1;

    for (const enemy of this.enemies) {
      drawMeleeWarning(ctx, enemy);
      if (enemy.elite) drawElite(ctx, this, enemy);
      if (enemy.isBoss) drawBossZones(ctx, enemy, this.roomW, this.roomH);
    }

    if (this.mission) drawMission(ctx, this);

    const dialogue = this.mode === 'dialogue' ? this.dialogueFace : null;
    if (this.peaceful) {
      drawStreet(ctx, this, (context, npc, time) => drawNpcSprite(context, npc, time, dialogue));
    }

    if (this.shortcut) drawFork(ctx,this);
    else if (this.portal) drawGate(ctx,this.portal,this.time,theme.accent);

    // Drops
    for (const d of this.drops) {
      ctx.fillStyle = d.kind === 'gold' ? '#fbbf24' : '#4ade80';
      ctx.beginPath();
      ctx.arc(d.x, d.y + Math.sin(this.time * 6 + d.x) * 3, d.kind === 'gold' ? 5 : 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // NPCs
    for (const n of this.npcs) {
      if (n.onComplete === 'choose') drawKeepsake(ctx, this.chapterIdx, this.time, n);
      drawNpcSprite(ctx, n, this.time, dialogue);
    }

    if(!this.peaceful) drawArts(ctx,this);
    // Dash afterimages
    for (const ai of this.afterimages) {
      drawPlayerSprite(ctx, ai.x, ai.y, 2.5, {
        cloak: '#38bdf8',
        hair: p.hair,
        skin: p.skin,
        gender: p.gender,
        hairStyle: p.hairStyle, accessory: p.accessory, scarf: p.scarf,
        facing: ai.facing,
        weaponType: 'none',
        dashGhost: 0.42 * ai.life / 0.16,
      });
    }

    // Player
    let expression = 'idle';
    if (dialogue?.hero) expression = dialogue.expression;
    else if (p.hurtFlash > 0) expression = 'wince';
    else if (p.attackAnim > 0 || p.dashTimer > 0) expression = 'focus';
    else if (p.hp < p.maxHp * 0.25) expression = 'worry';
    drawPlayerSprite(ctx, p.x, p.y, 2.6, {
      cloak: p.cloak,
      hair: p.hair,
      skin: p.skin,
      gender: p.gender,
      expression,
      powers: p.powers,
      hairStyle: p.hairStyle, accessory: p.accessory, scarf: p.scarf,
      facing: p.facing,
      walkPhase: p.walkPhase,
      time: this.time,
      dashing: p.dashTimer > 0,
      attacking: p.attackAnim,
      weaponAngle: p.weaponAngle,
      weaponColor: wep.color,
      armorColor,
      weaponType: this.peaceful ? 'none' : wep.type,
      hurtFlash: !this.reducedCombatEffects && p.hurtFlash > 0,
    });

    // Enemies
    for (const e of this.enemies) {
      drawEnemySprite(ctx, e, this.time, this.reducedCombatEffects);
    }

    // Slash arcs
    for (const sa of this.slashArcs) {
      ctx.save();
      const t = 1 - sa.life / sa.maxLife;
      const sweep = 1 - (1 - t) ** 3;
      ctx.translate(sa.x, sa.y);
      ctx.shadowColor = sa.color;
      ctx.shadowBlur = this.reducedCombatEffects ? 0 : 9;
      if (sa.arc > 5) {
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = sa.color;
        ctx.lineWidth = 1 + 5 * (1 - t);
        ctx.beginPath();
        ctx.arc(0, 0, sa.range * (0.25 + 0.75 * sweep), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.rotate(sa.angle + (sweep - 0.55) * sa.arc * 0.4);
        const half = sa.arc / 2;
        const radius = sa.range * (0.82 + 0.18 * sweep);
        const x = radius * Math.cos(half), y = radius * Math.sin(half);
        for (const [width, color] of [[12, sa.color], [4, '#ffffff']]) {
          ctx.globalAlpha = (1 - t*t) * (width === 4 ? 1 : 0.72);
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(0, 0, radius, -half, half);
          const inner = (4 * (radius - width) - x) / 3;
          ctx.bezierCurveTo(inner, y * 0.45, inner, -y * 0.45, x, -y);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawCombatFeedback(ctx, this);

    for (const pr of this.projectiles) projectileTrail(ctx,pr);

    // Particles
    for (const pt of this.particles) {
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life * 2.5);
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // Floating combat text
    ctx.textAlign = 'center';
    for (const ft of this.floatTexts) {
      ctx.globalAlpha = Math.min(1, ft.life * 2);
      ctx.font = `bold ${ft.critical ? 19 : 14}px monospace`;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#100c1b';
      ctx.fillStyle = ft.color;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
    this.drawOffscreenObjective(ctx, frame);

    ctx.restore();

    if (this.previousPlace && this.arrival>0) {
      const k=this.arrival/.48;
      ctx.globalAlpha=k*k*(3-2*k);
      ctx.drawImage(this.previousPlace,0,0,w,h);
      ctx.globalAlpha=1;
    } else if (this.arrival > 0) {
      ctx.fillStyle = 'rgba(8,10,24,' + (.83 * (this.arrival/.48)**2) + ')';
      ctx.fillRect(0,0,w,h);
    }

    // Chrono-Shatter screen tint
    if (this.mode === 'playing' && !this.reducedCombatEffects && p.chronoActive > 0) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.fillRect(0, 0, w, h);
    }
  }

  renderTitleBackdrop(ctx, w, h) {
    skyline(ctx, w, h, this.time);
  }

  renderFallingScene(ctx, w, h) {
    const progress = Math.max(0, Math.min(1, 1 - this.fallTimer / FALL_DURATION));
    drawFallShaft(ctx, w, h, progress, this.reducedCombatEffects, (x, y, scale, tilt) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      drawPlayerSprite(ctx, 0, 0, scale, {
        ...this.player,
        time: progress * 9,
        walkPhase: 0,
        expression: progress < 0.58 ? 'surprise' : 'focus',
        shadow: false,
        weaponType: 'none',
        hurtFlash: false,
        dashing: !this.reducedCombatEffects,
      });
      ctx.restore();
    });
  }
}
