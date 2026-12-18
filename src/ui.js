import { forgeSchools, sparkPowers, sparkPrice, forgePower, relicSlots, armorFor, armors, offer, purchase, stockFor, strikePower, swingTime, originWeapon } from './shop.js?v=classic33';
import { signatures, signature, signatureCD, arts, learned, talents, invest } from './arts.js?v=classic33';
import { townHint } from './oakhaven.js?v=classic33';
import { missionHint, districts } from './trials.js?v=classic33';
import { favors, journalEntries, journeyStatus } from './journey.js?v=classic33';
import { setupControls, controlText } from './controls.js?v=classic33';
import { availableHairstyles, normalizeHairstyle, CHAPTERS, OPENING, CUSTOMIZATION, SHOP_UPGRADES, WEAPONS } from './data.js?v=classic33';
import { characterLook, drawPlayerSprite, drawWeaponIcon } from './sprites.js?v=classic33';
import { sfx } from './audio.js?v=classic33';

const looks = {
  gender: { boy: 'Boy', girl: 'Girl' },
  accessory: { none: 'No accessory', band: 'Headband', mask: 'Half mask', crown: 'Circlet', patch: 'Eye patch' },
};
const scarfNames = ['Silver', 'Gold', 'Rose', 'Sky', 'Emerald', 'Lilac', 'Midnight', 'Orange'];

export class UIController {
  constructor(game) {
    this.game = game;
    this.dialogueQueue = [];
    this.dialogueOnDone = null;
    this.currentMerchant = null;

    this.custom = {
      name: 'Kael',
      gender: 'boy',
      cloak: CUSTOMIZATION.cloaks[0],
      hair: CUSTOMIZATION.hairs[0],
      skin: CUSTOMIZATION.skins[1],
      scarf: CUSTOMIZATION.scarves[0],
      hairStyle: 'crop',
      accessory: 'none',
      trait: CUSTOMIZATION.traits[0],
    };

    this.el = {
      decisionModal: document.getElementById('decisionModal'),
      upgradeModal: document.getElementById('upgradeModal'),
      openingScreen: document.getElementById('openingScreen'),
      titleScreen: document.getElementById('titleScreen'),
      customizeScreen: document.getElementById('customizeScreen'),
      hud: document.getElementById('hud'),
      shopModal: document.getElementById('shopModal'),
      arsenalModal: document.getElementById('arsenalModal'),
      pauseModal: document.getElementById('pauseModal'),
      endModal: document.getElementById('endModal'),
      dialogueOverlay: document.getElementById('dialogueOverlay'),
      chapterCard: document.getElementById('chapterCard'),
    };

    setupControls(game);
    const listen = document.getElementById('listen');
    const volumes = document.querySelectorAll('.music-volume');
    const syncMusic = () => {
      for (const slider of volumes) slider.value = Math.round(sfx.music.volume*100);
      listen.textContent = sfx.ctx?.state === 'running' && !sfx.muted && sfx.music.volume ? '♫  MUTE MUSIC' : '♫  PLAY MUSIC';
      setText(document.getElementById('btnMute'), sfx.muted ? 'AUDIO OFF' : 'AUDIO ON');
    };
    const changeMusic = volume => {
      if (volume && sfx.muted) sfx.toggleMute();
      sfx.music.setVolume(volume, sfx.muted);
      if (volume) sfx.ensure();
      syncMusic();
    };
    listen.onclick = () => changeMusic(sfx.ctx?.state === 'running' && !sfx.muted && sfx.music.volume ? 0 : sfx.music.volume || 0.48);
    for (const slider of volumes) slider.oninput = () => changeMusic(Number(slider.value)/100);
    this.syncMusic = syncMusic;
    sfx.bindPlayback(listen, syncMusic);
    syncMusic();
    this.setupTitle();
    this.setupCustomizer();
    this.setupModals();
  }

  hideAllOverlays() {
    Object.values(this.el).forEach((el) => {
      if (el.classList.contains('overlay')) el.classList.remove('active');
    });
  }

  showTitle() {
    this.syncMusic();
    this.hideAllOverlays();
    this.el.hud.classList.add('hidden');
    this.el.dialogueOverlay.classList.add('hidden');
    this.game.mode = 'title';
    this.refreshContinueButton();
    this.el.titleScreen.classList.add('active');
  }

  refreshContinueButton() {
    const btn = document.getElementById('btnContinue');
    const meta = this.game.getSaveMeta();
    if (meta) {
      btn.classList.remove('hidden');
      setText(document.getElementById('continueMeta'), meta);
    } else {
      btn.classList.add('hidden');
    }
  }

  setupTitle() {
    document.getElementById('btnNewGame').onclick = () => {
      sfx.ensure();
      this.hideAllOverlays();
      this.el.customizeScreen.classList.add('active');
      this.renderPreview();
    };
    document.getElementById('btnContinue').onclick = () => {
      sfx.ensure();
      if (this.game.loadGame()) {
        this.hideAllOverlays();
        this.el.hud.classList.remove('hidden');
      }
    };
    document.getElementById('btnCompendium').onclick = () => {
      sfx.ensure();
      this.syncMusic();
      document.getElementById('ledger').hidden = true;
      document.getElementById('storySoFar').hidden = true;
      setText(document.getElementById('pauseTitle'), 'CONTROLS & KEYBINDS');
      setText(document.getElementById('btnResume'), 'CLOSE');
      this.el.pauseModal.classList.add('active');
    };
    this.refreshContinueButton();
  }

  setupCustomizer() {
    const inputName = document.getElementById('inputName');
    inputName.oninput = () => {
      this.custom.name = inputName.value.trim() || 'Kael';
      setText(document.getElementById('previewName'), this.custom.name);
    };

    const buildChoices = (id, key, choices, { swatches = false, onSelect = () => {} } = {}) => {
      const wrap = document.getElementById(id);
      wrap.innerHTML = '';
      const buttons = [];
      for (const [value, label] of choices) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = swatches ? 'swatch' : 'look-btn';
        button.value = value;
        button.title = label;
        button.setAttribute('aria-label', label);
        if (swatches) button.style.backgroundColor = value;
        else button.textContent = label;
        button.onclick = () => {
          this.custom[key] = value;
          onSelect();
          refresh();
          this.renderPreview();
        };
        buttons.push(button);
        wrap.appendChild(button);
      }
      function refreshSelection(selected) {
        for (const button of buttons) {
          const active = button.value === selected;
          button.classList.toggle('selected', active);
          button.setAttribute('aria-pressed', String(active));
        }
      }
      const refresh = () => refreshSelection(this.custom[key]);
      refresh();
    };
    const rebuildHairstyles = () => {
      const { gender, hairStyle } = this.custom;
      this.custom.hairStyle = normalizeHairstyle(gender, hairStyle);
      buildChoices('hairStyle', 'hairStyle', Object.entries(availableHairstyles(gender)));
    };
    buildChoices('gender', 'gender', Object.entries(looks.gender), { onSelect: rebuildHairstyles });
    buildChoices('accessory', 'accessory', Object.entries(looks.accessory));
    rebuildHairstyles();
    for (const [key, colors] of Object.entries({
      cloak: CUSTOMIZATION.cloaks, hair: CUSTOMIZATION.hairs,
      skin: CUSTOMIZATION.skins, scarf: CUSTOMIZATION.scarves,
    })) {
      const choices = colors.map((color, i) => [color,
        key === 'scarf' ? scarfNames[i] + ' scarf' : key + ' ' + color]);
      buildChoices(key + 'Swatches', key, choices, { swatches: true });
    }

    const traitWrap = document.getElementById('traitChoices');
    traitWrap.innerHTML = '';
    CUSTOMIZATION.traits.forEach((t) => {
      const b = document.createElement('button');
      b.className = 'trait-btn' + (this.custom.trait.id === t.id ? ' selected' : '');
      b.innerHTML = `<strong>${t.name}</strong><span>${t.desc}</span><span class="origin-detail">${signatures[t.id][0]} · ${signatures[t.id][1]}</span><span class="trait-gear">Shop · ${originWeapon({traitId:t.id}).name}</span>`;
      b.onclick = () => {
        this.custom.trait = t;
        setText(document.getElementById('previewTrait'), t.name);
        traitWrap.querySelectorAll('.trait-btn').forEach((x) => x.classList.remove('selected'));
        b.classList.add('selected');
      };
      traitWrap.appendChild(b);
    });

    document.getElementById('btnBackToTitle').onclick = () => this.showTitle();
    document.getElementById('btnStartAdventure').onclick = () => this.showOpening(0);
    document.getElementById('openingBack').onclick = () => {
      if (this.openingPage > 0) return this.showOpening(this.openingPage - 1);
      this.hideAllOverlays();
      this.el.customizeScreen.classList.add('active');
      document.getElementById('btnStartAdventure').focus();
    };
    document.getElementById('openingNext').onclick = () => this.showOpening(this.openingPage + 1);
    document.getElementById('openingSkip').onclick = () => this.showOpening(OPENING.length);
  }

  showOpening(index) {
    this.hideAllOverlays();
    if (index === OPENING.length) {
      this.el.hud.classList.remove('hidden');
      this.game.startNewGame(this.custom);
      return;
    }
    this.openingPage = index;
    const page = OPENING[index];
    setText(document.getElementById('openingStep'), 'OAKHAVEN · ' + (index + 1) + ' / ' + OPENING.length);
    setText(document.getElementById('openingTitle'), page.title);
    setText(document.getElementById('openingText'), page.text.replaceAll('{NAME}', () => this.custom.name));
    setText(document.getElementById('openingDetail'), page.detail);
    const last = index === OPENING.length - 1;
    document.getElementById('openingSkip').hidden = last;
    const next = document.getElementById('openingNext');
    setText(next, last ? 'BEGIN PROLOGUE' : 'NEXT');
    this.el.openingScreen.classList.add('active');
    next.focus();
  }

  renderPreview() {
    const canvas = document.getElementById('previewCanvas');
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const { gender, hairStyle, accessory, scarf } = this.custom;
    setText(document.getElementById('previewLook'), [
      looks.gender[gender], availableHairstyles(gender)[hairStyle], looks.accessory[accessory],
      scarfNames[CUSTOMIZATION.scarves.indexOf(scarf)] + ' scarf',
    ].join(' · '));
    drawPlayerSprite(ctx, 106, 115, 8.6, {
      ...this.custom,
      expression: 'smile',
      facing: 1,
      weaponType: 'none',
      weaponColor: '#cbd5e1',
    });
  }

  openDecision(story) {
    const modal = this.el.decisionModal;
    const mission = districts[this.game.chapterIdx];
    setText(document.getElementById('decisionWho'), story.who + ' · ' + story.role);
    setText(document.getElementById('decisionTitle'), story.place);
    setText(document.getElementById('decisionQuestion'), story.lines.at(-1));
    setText(document.getElementById('decisionMission'), 'Next mission · ' + mission.title);
    setText(document.getElementById('decisionGoal'), controlText(mission.goal));
    modal.querySelectorAll('button').forEach((button, i) => {
      setText(button.querySelector('strong'), story.options[i][0]);
      setText(button.querySelector('span'), controlText(mission.choices[i]));
      button.onclick = () => {
        modal.classList.remove('active');
        this.game.decide(i);
      };
    });
    modal.classList.add('active');
  }

  showLedger(after = false) {
    if (!after) {
      const { chapterIdx, roomIdx, town } = this.game;
      const status = journeyStatus(CHAPTERS[chapterIdx], roomIdx);
      document.getElementById('storySoFar').hidden = !status;
      if (status) {
        setText(document.getElementById('storyRecap'), status[0]);
        setText(document.getElementById('storyGoal'), town ? controlText(townHint(this.game)) : status[1]);
      }
    }
    const list = document.getElementById(after ? 'letterList' : 'ledgerEntries');
    list.replaceChildren();
    const entries = journalEntries(this.game.player);
    if (!entries.length) setText(list, 'Decisions you make on the climb will appear here.');
    for (const entry of entries) {
      const item = document.createElement('p');
      const title = document.createElement('strong');
      title.textContent = entry.name + ' · ' + entry.title;
      item.append(title, document.createElement('br'), after ? entry.reply : entry.choice);
      list.appendChild(item);
    }
    if (!after) {
      for (const [chapter,route] of Object.entries(this.game.player.routes)) {
        const path=document.createElement('p');
        path.textContent='Chapter '+chapter+' · '+route;
        list.appendChild(path);
      }
    }
    const favor = this.game.player.decisions[this.game.chapterIdx];
    if (!after && favor !== undefined) {
      const active = document.createElement('p');
      const chapter = CHAPTERS[this.game.chapterIdx];
      const atBoss = chapter.rooms[this.game.roomIdx].type === 'boss';
      active.textContent = atBoss
        ? favors[chapter.id][favor]
        : districts[chapter.id].choices[favor];
      list.appendChild(active);
    }
  }

  openUpgrade(p) {
    setText(document.getElementById('upgradeLevel'), 'LEVEL ' + p.level + ' · ' + p.upgrades + ' TO SPEND');
    setText(document.getElementById('damagePreview'), '+' + p.damageBonus + '% → +' + (p.damageBonus + 4) + '%');
    setText(document.getElementById('speedPreview'), (215 + p.speedBonus) + ' → ' + (224 + p.speedBonus));
    setText(document.getElementById('healthPreview'), p.maxHp + ' → ' + (p.maxHp + 10));
    this.el.upgradeModal.classList.add('active');
    this.el.upgradeModal.querySelector('button').focus();
  }

  setupModals() {
    const reducedEffects = document.getElementById('reducedCombatEffects');
    reducedEffects.checked = this.game.reducedCombatEffects;
    reducedEffects.onchange = () => this.game.setReducedCombatEffects(reducedEffects.checked);
    for (const button of this.el.upgradeModal.querySelectorAll('button')) {
      button.onclick = () => {
        this.el.upgradeModal.classList.remove('active');
        this.game.chooseUpgrade(button.dataset.stat);
      };
    }
    document.getElementById('dialogueOverlay').onclick = () => this.advanceDialogue();
    document.getElementById('btnCloseShop').onclick = () => this.closeShop();
    document.getElementById('btnCloseArsenal').onclick = () => this.closeArsenal();
    document.getElementById('sparkButton').onclick=()=>this.toggleArsenal();
    document.getElementById('btnWeaponSwitch').onclick = () => this.toggleArsenal();
    document.getElementById('btnPause').onclick = () => this.togglePause();
    document.getElementById('btnMute').onclick = () => {
      const muted = sfx.toggleMute();
      setText(document.getElementById('btnMute'), muted ? 'AUDIO OFF' : 'AUDIO ON');
    };
    document.getElementById('btnResume').onclick = () => {
      this.el.pauseModal.classList.remove('active');
      if (this.game.mode === 'paused') this.game.mode = 'playing';
    };
    document.getElementById('btnReturnTitle').onclick = () => this.showTitle();
    document.getElementById('btnRetryRoom').onclick = () => {
      this.el.endModal.classList.remove('active');
      this.game.retryRoom();
    };
    document.getElementById('btnEndToTitle').onclick = () => this.showTitle();
  }

  onRoomChanged(chapter, room, showCard) {
    setText(document.getElementById('hudChapter'), `${chapter.num} · ${chapter.title}`);
    this.el.hud.classList.toggle('peaceful', this.game.peaceful);
    if(room.id==='prologue_town') setText(document.getElementById('hudChapter'),'Midnight · Lantern Alley');
    if (room.type === 'town') {
      setText(document.getElementById('hudChapter'), room.title);
    }
    if (room.type === 'mission') setText(document.getElementById('hudChapter'), chapter.num + ' · ' + districts[chapter.id].title);
    const stage = room.elite ? 'Hunt · ' : room.type === 'combat' ? 'Fight ' + (chapter.rooms.filter(r => r.type === 'combat' && !r.elite).indexOf(room) + 1) + '/3 · '
      : room.type === 'shop' ? 'Rest · HP restored · ' : '';
    this.roomObjective = stage + room.objective;

    if (room.id === 'ch1_combat1') this.roomObjective = 'Hold {j} to attack. Orange rings warn of enemy strikes. Dash ({dash}) before impact.';
    setText(document.getElementById('hudObjective'), controlText(this.roomObjective));
    if (showCard && !this.game.town) {
      setText(document.getElementById('chapterCardNum'), chapter.num);
      setText(document.getElementById('chapterCardTitle'), chapter.title);
      setText(document.getElementById('chapterCardDepth'), chapter.depth);
      setText(document.getElementById('chapterCardQuote'), chapter.quote);
      const card = this.el.chapterCard;
      card.classList.remove('hidden');
      card.style.animation = 'none';
      void card.offsetWidth;
      card.style.animation = '';
      clearTimeout(this.cardTimer);
      this.cardTimer = setTimeout(() => card.classList.add('hidden'), 3200);
    }
  }

  startDialogue(lines, onDone) {
    const game = this.game;
    game.mode = 'dialogue';
    game.cam.shake = game.hitStop = game.attackBuffer = 0;
    game.mouse.down = false;
    if(game.peaceful){
      game.stroll={x:0,y:0};
      game.player.walkPhase=0;
      if(game.friend)game.friend.walkPhase=0;
    }
    game.keys.clear();
    game.slashArcs = [];
    game.afterimages = [];
    game.floatTexts = [];
    game.particles = [];
    game.player.hurtFlash = game.player.attackAnim = 0;
    if (!game.enemies.length) game.projectiles = [];
    this.updateHud(game.player, game.enemies.find(e => e.isBoss), null);
    this.dialogueQueue = lines.map((l) => ({
      speaker: l.speaker.replaceAll('{NAME}', this.game.player.name.toUpperCase()),
      hero: l.speaker === '{NAME}',
      expression: l.expression || 'talk',
      important: l.important || l.speaker === 'SYSTEM',
      role: l.role, knocks:l.knocks,
      text: l.text.replaceAll('{NAME}', this.game.player.name),
    }));
    this.dialogueOnDone = onDone;
    this.el.dialogueOverlay.classList.remove('hidden');
    this.advanceDialogue();
  }

  advanceDialogue() {
    if (this.dialogueQueue.length === 0) {
      this.game.dialogueFace = null;
      this.el.dialogueOverlay.classList.add('hidden');
      const done = this.dialogueOnDone;
      this.dialogueOnDone = null;
      if (done) done();
      return;
    }
    const next = this.dialogueQueue.shift();
    this.game.dialogueFace = next;
    const portrait = document.getElementById('dialoguePortrait');
    const speaker = this.game.npcs.find(npc => !npc.prop && npc.name.toUpperCase() === next.speaker);
    const appearance = next.hero ? this.game.player : characterLook(next.speaker, speaker);
    portrait.classList.toggle('hidden', !appearance);
    if (appearance) {
      const ctx = portrait.getContext('2d');
      ctx.clearRect(0, 0, portrait.width, portrait.height);
      drawPlayerSprite(ctx, 45, 84, 6.55, {
        ...appearance, expression: next.expression, time: 0, walkPhase: 0,
        shadow: false, scarfTail: false, weaponType: 'none',
      });
    }
    if (!this.game.reducedCombatEffects) {
      document.getElementById('dialogueText').animate?.(
        [{ opacity: 0.55 }, { opacity: 1 }],
        { duration: this.game.town?.id === 'lower_lift' ? 420 : 240, easing: 'ease-out' }
      );
    }
    setText(document.getElementById('dialogueSpeaker'), next.speaker);
    setText(document.getElementById('dialogueRole'), next.role || '');
    document.getElementById('dialogueText').classList.toggle('important', !!next.important);
    setText(document.getElementById('dialogueText'), controlText(next.text));
    if(next.knocks){
      for(let i=0;i<next.knocks;i++){
        sfx.tone(185,78,.17,'triangle',.14,.33*i);
        sfx.tone(490,410,.13,'sine',.035,.33*i);
      }
    }else if(this.game.town?.id!=='lower_lift')sfx.blip();
  }

  renderForge(container,refresh) {
    const p=this.game.player;
    const block=document.createElement('div');
    block.className='spark-forge';
    const owned=sparkPowers.filter(([id])=>p.forged[id]);
    const ready=sparkPowers.filter(([id,,cost,,power])=>!p.forged[id]&&p.sparks>=cost&&(!power||p.powers[power]));
    const groups={...forgeSchools,Affordable:ready,Forged:owned};
    const selected=this.forgeTab||'Weapons';
    block.innerHTML=`<h3>◆ Spark Forge · ${p.sparks} Sparks <small>${owned.length} / ${sparkPowers.length} forged</small></h3>
      <p>Fights earn 1 ◆, missions and elite hunts earn 2 ◆, bosses earn 3 ◆. Powers last this adventure and use no gear slots.</p>`;
    const tabs=document.createElement('div');
    tabs.className='forge-tabs';
    for(const [name,items] of Object.entries(groups)){
      const tab=document.createElement('button');
      tab.textContent=name+(name==='Affordable'||name==='Forged'?' · '+items.length:'');
      tab.setAttribute('aria-pressed',String(selected===name));
      tab.onclick=()=>{
        this.forgeTab=name;
        container.replaceChildren();
        this.renderForge(container,refresh);
      };
      tabs.appendChild(tab);
    }
    block.appendChild(tabs);
    const grid=document.createElement('div');
    grid.className='tech-grid';
    for(const [id,name,cost,detail,need] of groups[selected]){
      const button=document.createElement('button');
      const locked=need&&!p.powers[need];
      button.className='trait-btn'+(p.forged[id]?' selected':'');
      button.disabled=!!(locked||p.forged[id]||p.sparks<cost);
      const action=p.forged[id]?'✓ FORGED':locked?'Requires '+(need==='voidPulse'?'Void Pulse':'Chrono-Shatter'):
        p.sparks<cost?'Need '+(cost-p.sparks)+' more ◆':'Forge · '+cost+' ◆';
      button.innerHTML=`<strong>${name}</strong><span>${detail}</span>
        <b>${button.disabled&&!p.forged[id]?cost+' ◆ · ':''}${action}</b>`;
      button.onclick=()=>{
        if(!forgePower(this.game,id))return;
        sfx.levelUp();
        refresh();
        if(this.game.mode==='shop')setText(document.getElementById('shopReceipt'),name+' forged · −'+cost+' ◆');
      };
      grid.appendChild(button);
    }
    if(!groups[selected].length){
      grid.textContent=selected==='Forged'?'Your forged powers will appear here.':
        'No powers available at this balance. Browse the categories to plan your next upgrade.';
    }
    block.appendChild(grid);
    container.appendChild(block);
  }

  openShop(merchant) {
    this.currentMerchant = merchant;
    this.shopSection='Weapons';
    this.paySparks=false;
    setText(document.getElementById('shopReceipt'),'Swap owned gear in the Arsenal.');
    this.el.shopModal.querySelector('.shop-card').scrollTop = 0;
    setText(document.getElementById('shopTitle'), merchant.shopTitle || 'MERCHANT');
    setText(document.getElementById('shopSubtitle'), merchant.shopSubtitle || '');
    this.renderShopItems();
    this.el.shopModal.classList.add('active');
  }

  renderShopItems() {
    const p=this.game.player, equipped=WEAPONS[p.weaponId], armor=armorFor(p);
    const stock=stockFor(p,this.currentMerchant);
    const stats=w=>Math.round(strikePower(p,w)*(1+p.damageBonus/100))+' DMG · '+(1/swingTime(p,w)).toFixed(2)+'/s';
    setText(document.getElementById('shopGold'),p.gold);
    setText(document.getElementById('shopSparks'),p.sparks);
    setText(document.getElementById('shopLoadout'),
      'LV '+p.level+' · '+equipped.name+' · '+stats(equipped)+' · '+(armor?armor.name+' −'+armor.defense+'% damage taken':'No armor')+' · '+p.relics.length+'/'+relicSlots(p)+' relics');
    const tabs=document.getElementById('shopTabs');
    tabs.replaceChildren();
    for(const section of [...Object.keys(stock),'◆ Spark Forge']){
      const tab=document.createElement('button');
      tab.className='btn btn-sm';
      tab.textContent=section;
      tab.setAttribute('aria-pressed',String(section===this.shopSection));
      tab.onclick=()=>{
        this.shopSection=section;
        this.renderShopItems();
        this.el.shopModal.querySelector('.shop-card').scrollTop=0;
      };
      tabs.appendChild(tab);
    }
    const grid=document.getElementById('shopItems');
    grid.replaceChildren();
    const pay=document.getElementById('shopPayment');
    pay.replaceChildren();
    if(this.shopSection==='◆ Spark Forge'){
      this.renderForge(grid,()=>this.renderShopItems());
      return;
    }
    for(const useSparks of [false,true]){
      const button=document.createElement('button');
      button.className='btn btn-sm';
      button.textContent=useSparks?'Pay with ◆ Sparks':'Pay with gold';
      button.setAttribute('aria-pressed',String(this.paySparks===useSparks));
      button.onclick=()=>{this.paySparks=useSparks;this.renderShopItems()};
      pay.appendChild(button);
    }
    const useSparks=this.paySparks;
    for(const item of stock[this.shopSection]){
      const cost=useSparks?sparkPrice(item)+' ◆':item.price+'g';
      const {disabled,label,count,cap}=offer(p,item,useSparks);
      const card=document.createElement('div');
      card.className='shop-item'+(item.trait?' origin-item':'');
      const tag=item.trait?CUSTOMIZATION.traits.find(t=>t.id===p.traitId).name+' · Exclusive'
        :item.type||item.tag||(item.defense?'Body armor':'Relic');
      const detail=item.type?stats(item):item.defense?item.defense+'% damage reduction':
        item.kind==='stat'?'Rank '+count+' / '+cap:item.kind==='potion'?count+' / '+cap+' carried':
        item.kind==='supply'?(count?'Active':'Lasts this run'):p.relics.includes(item.id)?'Active':p.storedRelics.includes(item.id)?'Stored':p.relics.length===relicSlots(p)?'Goes to storage':'Auto-equip';
      card.style.setProperty('--metal',item.color||'#87e4dc');
      card.innerHTML=`
        <div class="item-tag">${tag}</div>
        <div class="item-name">${item.name}</div>
        <div class="item-detail">${detail}</div>
        <div class="item-desc">${item.desc}</div>
        <div class="item-footer">
          <span class="price-tag">${cost}</span>
          <button class="btn btn-primary btn-sm" ${disabled?'disabled':''}>${label}</button>
        </div>`;
      if(item.type||item.defense){
        const icon=document.createElement('canvas');
        icon.width=icon.height=32;
        drawWeaponIcon(icon,item);
        card.prepend(icon);
      }
      card.querySelector('button').onclick=()=>{
        if(!purchase(p,this.currentMerchant,item,useSparks))return;
        sfx.buy();
        this.game.saveGame();
        this.renderShopItems();
        setText(document.getElementById('shopReceipt'),item.name+' · '+(item.type||item.defense?'Equipped':'Purchased')+' · −'+cost);
      };
      grid.appendChild(card);
    }
  }

  closeShop() {
    this.el.shopModal.classList.remove('active');
    if (this.game.mode === 'shop') this.game.mode = 'playing';
  }

  toggleArsenal() {
    if (this.el.arsenalModal.classList.contains('active')) {
      this.closeArsenal();
      return;
    }
    if (this.game.mode !== 'playing' || this.game.peaceful) return;
    this.game.mode = 'paused';
    this.game.keys.clear();
    this.game.mouse.down = false;
    this.renderArsenal();
    this.el.arsenalModal.classList.add('active');
    this.el.arsenalModal.querySelector('.arsenal-card').scrollTop=0;
  }

  renderArsenal() {
    const p = this.game.player;
    setText(document.getElementById('arsenalHint'),(armorFor(p)?.name||'No armor')+' · '+p.relics.length+'/'+relicSlots(p)+' relics · +'+p.attackSpeed+'% attack speed · '+Math.round(100*(p.critChance+(WEAPONS[p.weaponId].critBonus||0)))+'% crit');
    const panel=document.getElementById('techniques');
    const [name,desc]=signature(p);
    panel.innerHTML=`
      <div class="tech-origin"><strong>${controlText('{z}')} · ${name} · ${+signatureCD(p).toFixed(1)}s</strong>　${desc}</div>
      <div id="arsenalForge"></div>
      <h3>Technique upgrades</h3>
      <div class="tech-grid">${talents.map(([id,label,info])=>{
        const n=p.talents[id],cost=2+2*n;
        return `<button class="trait-btn" data-rank="${id}" ${n===4||p.sparks<cost?'disabled':''}>
          <strong>${label} · ${n}/4</strong><span>${info}</span>
          <b>${n===4?'MAX':'+1 rank · '+cost+' ◆'}</b></button>`;
      }).join('')}</div>
      <h3>${controlText('{x}')} · Learned arts</h3>
      <div class="tech-grid">${arts.map(a=>{
        const active=p.art===a.id,locked=p.artChapter<a.chapter;
        return `<button class="trait-btn ${active?'selected':''}" data-art="${a.id}" ${locked||active?'disabled':''}>
          <strong>${a.name} · ${a.cd}s</strong><span>${a.desc}</span>
          <b>${locked?'Chapter '+a.chapter:active?'Equipped':'Equip'}</b></button>`;
      }).join('')}</div><h3>Weapons, armor &amp; relics</h3>`;
    for(const button of panel.querySelectorAll('button')){
      button.onclick=()=>{
        if(button.dataset.rank){
          if(!invest(this.game,button.dataset.rank))return;
        }else{
          p.art=button.dataset.art;
          this.game.saveLoadout();
        }
        sfx.buy();
        this.renderArsenal();
      };
    }
    this.renderForge(document.getElementById('arsenalForge'),()=>this.renderArsenal());
    const list = document.getElementById('arsenalList');
    list.innerHTML = '';
    if (p.ownedWeapons.length === 0) {
      list.innerHTML = '<p style="color:var(--muted)">No weapons discovered yet.</p>';
    } else {
      p.ownedWeapons.forEach((wId) => {
        const w = WEAPONS[wId];
        const eq = p.weaponId === wId;
        const card = document.createElement('div');
        card.className = 'arsenal-item' + (eq ? ' equipped' : '');
        card.innerHTML = `
          <div>
            <div class="item-tag">${w.type.toUpperCase()}</div>
            <div class="item-name">${w.name}</div>
            <div class="item-desc">${w.desc}</div>
          </div>
          <div class="item-footer">
            <span class="price-tag">${Math.round(strikePower(p,w)*(1+p.damageBonus/100))} DMG · ${(1/swingTime(p,w)).toFixed(2)}/s</span>
            <button class="btn ${eq ? 'btn-ghost' : 'btn-primary'} btn-sm">${eq ? 'EQUIPPED' : 'EQUIP'}</button>
          </div>
        `;
        card.querySelector('button').onclick = () => {
          p.weaponId = wId;
          sfx.buy();
          this.game.saveLoadout();
          this.renderArsenal();
        };
        list.appendChild(card);
      });
    }
    for(const armor of armors.filter(a=>p.ownedArmor.includes(a.id))){
      const active=p.armorId===armor.id;
      const card=document.createElement('div');
      card.className='arsenal-item'+(active?' equipped':'');
      card.innerHTML='<div class="item-tag">ARMOR · '+armor.defense+'% PROTECTION</div><strong>'+armor.name+'</strong><div class="item-desc">'+armor.desc+'</div><button class="btn btn-secondary btn-sm">'+(active?'REMOVE':'EQUIP')+'</button>';
      card.querySelector('button').onclick=()=>{
        p.armorId=active?null:armor.id;
        this.game.saveLoadout();
        this.renderArsenal();
      };
      list.appendChild(card);
    }
    for (const item of SHOP_UPGRADES.filter(u => p.relics.includes(u.id) || p.storedRelics.includes(u.id))) {
      const active = p.relics.includes(item.id);
      const card = document.createElement('div');
      card.className = 'arsenal-item' + (active ? ' equipped' : '');
      card.innerHTML = '<div class="item-tag">' + (active ? 'ACTIVE' : 'STORED') + ' RELIC</div><strong>' + item.name + '</strong><div class="item-desc">' + item.desc + '</div>';
      const button = document.createElement('button');
      button.className = 'btn btn-secondary btn-sm';
      button.disabled = !active && p.relics.length >= relicSlots(p);
      button.textContent = active ? 'REMOVE' : button.disabled ? 'SLOTS FULL' : 'EQUIP';
      button.onclick = () => {
        this.game.changeRelic(item.id);
        this.game.saveLoadout();
        this.renderArsenal();
      };
      card.appendChild(button);
      list.appendChild(card);
    }
  }

  closeArsenal() {
    this.el.arsenalModal.classList.remove('active');
    if (this.game.mode === 'paused') this.game.mode = 'playing';
  }

  togglePause() {
    if (this.el.pauseModal.classList.contains('active')) {
      this.el.pauseModal.classList.remove('active');
      if (this.game.mode === 'paused') this.game.mode = 'playing';
    } else if (this.game.mode === 'playing') {
      this.game.mode = 'paused';
      this.game.mouse.down = false;
      this.game.keys.clear();
      document.getElementById('ledger').hidden = false;
      this.showLedger();
      setText(document.getElementById('pauseTitle'), 'PAUSED');
      setText(document.getElementById('btnResume'), 'RESUME');
      this.el.pauseModal.classList.add('active');
    }
  }

  onEscape() {
    if (this.el.shopModal.classList.contains('active')) return this.closeShop();
    if (this.el.arsenalModal.classList.contains('active')) return this.closeArsenal();
    if (this.game.mode === 'title') this.el.pauseModal.classList.remove('active');
    if (this.game.mode === 'playing' || this.game.mode === 'paused') this.togglePause();
  }

  updateHud(p, boss, interactable) {
    if(this.game.town?.id==='empty') setText(document.getElementById('hudChapter'),
      this.game.errand===2?'Six weeks later · Records office':this.game.town.title);
    const cleared = this.game.portal && !this.game.npcs.length;
    const route=this.game.route;
    let routeGoal='';
    if(route){
      routeGoal=route.name+' · '+route.deal+' · '+route.rule;
      if(route.id==='press')routeGoal=route.elapsed<=35?'Clear in '+Math.ceil(35-route.elapsed)+'s for 125 bonus gold':'Deadline missed · Clear the remaining guards';
      if(route.id==='ink'&&route.hit)routeGoal='Bonus lost · Finish the patrol';
      if (route.id === 'ward' && route.used) routeGoal = 'Rescue used · Enemies have 30% more HP';
    }
    setText(document.getElementById('hudObjective'), controlText(this.game.shortcut
      ? 'Pick a route on the right · Press {f} at your gate'
      : boss && boss.favor!==undefined ? favors[this.game.chapterIdx][boss.favor]
      : routeGoal ? routeGoal : this.game.town ? (this.game.mode === 'dialogue' ? '' : townHint(this.game)) : cleared
      ? (p.upgrades ? 'Level up! Go right to the gate and press {f} to choose an upgrade.' : 'Room clear. Press {f} at the gate on the right to climb.')
      : this.roomObjective || ''));
    setText(document.getElementById('hudName'), p.name);
    setText(document.getElementById('hudLevel'), `LV ${p.level}`);
    document.getElementById('hpBar').style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    setText(document.getElementById('hpText'), `${Math.ceil(p.hp)} / ${p.maxHp}`);
    document.getElementById('xpBar').style.width = `${Math.min(100, (p.xp / p.xpNext) * 100)}%`;
    setText(document.getElementById('xpText'), `XP ${p.xp} / ${p.xpNext}`);
    setText(document.getElementById('hudGold'), p.gold);
    if (this.lastSparks !== undefined && p.sparks > this.lastSparks && !this.game.reducedCombatEffects) {
      document.getElementById('sparkButton').animate?.([{boxShadow:'0 0 14px #6ee7ff8c'},{boxShadow:'none'}],{duration:850});
    }
    this.lastSparks=p.sparks;
    setText(document.getElementById('sparkCount'),p.sparks);
    const art=learned(p);
    setText(document.getElementById('sigName'),signature(p)[0]);
    setText(document.getElementById('artName'),art?.name || 'Chapter 2');
    document.getElementById('artSlot').classList.toggle('locked',!art);
    document.getElementById('sigCd').style.height=Math.min(100,100*p.sigCd/signatureCD(p))+'%';
    document.getElementById('artCd').style.height=Math.min(100,100*p.artCd/(art?.cd||1))+'%';
    const flask=document.getElementById('hudPotions');
    if(flask.parentElement)flask.parentElement.title='Health potion · '+(p.purchases.flask?5:8)+' second cooldown';
    setText(document.getElementById('hudPotions'), p.potions + (p.potionCd > 0 ? ' · ' + Math.ceil(p.potionCd) + 's' : ''));
    const hint = document.getElementById('missionHint');
    hint.classList.toggle('hidden', !this.game.mission && !this.game.field && !p.counter);
    if (this.game.mission) setText(hint, controlText(missionHint(this.game)));
    else if (p.counter) setText(hint, p.forged.riposte?'PERFECT DODGE · NEXT STRIKE ×3':'PERFECT DODGE · NEXT STRIKE ×2');
    else if (this.game.field) setText(hint, this.game.field.hint);

    const wep = WEAPONS[p.weaponId] || WEAPONS.none;
    setText(document.getElementById('hudWeaponName'), wep.name);
    if (this.lastWeapon !== wep) {
      drawWeaponIcon(document.getElementById('weaponIconCanvas'), wep);
      this.lastWeapon = wep;
    }

    document.getElementById('whirlCd').style.height = ((p.whirlCd || 0) * 25) + '%';
    const chargeMeter = document.getElementById('whirlMomentum');
    const charge = this.game.whirlMomentum.hits;
    if (chargeMeter.value !== charge) chargeMeter.value = charge;
    const overcharged = charge >= 5;
    setText(document.getElementById('whirlName'), overcharged ? 'Overcharged' : 'Whirl');
    document.getElementById('whirlSlot').classList.toggle('charged', overcharged);
    // Powers & cooldown overlays
    setText(document.getElementById('dashName'), p.powers.phantomDash ? 'Phantom Dash' : 'Dodge');
    document.getElementById('dashCd').style.height = `${Math.min(100, (p.dashCd / 1.25) * 100)}%`;

    const p1 = document.getElementById('power1Slot');
    p1.classList.toggle('locked', !p.powers.voidPulse);
    document.getElementById('power1Cd').style.height = `${Math.min(100, (p.voidCd / 6.0) * 100)}%`;

    const p2 = document.getElementById('power2Slot');
    p2.classList.toggle('locked', !p.powers.chronoShatter);
    document.getElementById('power2Cd').style.height = `${Math.min(100, (p.chronoCd / 12.0) * 100)}%`;

    // Boss bar
    const bossHud = document.getElementById('bossHud');
    if (boss) {
      bossHud.classList.remove('hidden');
      setText(document.getElementById('bossName'), boss.name + (boss.enraged ? ' · PHASE II' : ''));
      const warning = document.getElementById('bossWarning');
      const timer = document.getElementById('bossTimer');
      warning.classList.toggle('hidden', !boss.cast && !boss.blooms);
      timer.classList.toggle('hidden', !boss.cast);
      if (boss.cast) {
        const { name, hint, left, delay } = boss.cast;
        const count = boss.steps > 1 ? ' ' + (boss.step + 1) + '/' + boss.steps : '';
        setText(warning, name + count + ' · ' + hint);
        timer.style.transform = 'scaleX(' + Math.max(0, left / delay) + ')';
      } else if (boss.blooms) setText(warning, 'Spores · Avoid the purple pools');
      document.getElementById('bossBar').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      bossHud.classList.add('hidden');
    }

    // Interact prompt
    const prompt = document.getElementById('interactPrompt');
    if (interactable) {
      prompt.classList.remove('hidden');
      setText(prompt, controlText(interactable.label));
    } else {
      prompt.classList.add('hidden');
    }
  }

  showGameOver(p) {
    const { spent, weakened, sparks } = this.game.revival;
    const payment = spent === 1 ? '1 Spark spent.' : `${spent} Sparks spent.`;
    document.getElementById('afterword').hidden = true;
    setText(document.getElementById('endBadge'), 'YOU FELL');
    setText(document.getElementById('endTitle'), 'CONSUMED BY THE ABYSS');
    const recovery = weakened ? 'You needed 2 Sparks for a full recovery. You’ll restart at half health.'
      : 'You’ll restart the room at full health.';
    setText(document.getElementById('endText'), `${payment} ${recovery}`);
    document.getElementById('endStats').innerHTML = `<span>LV ${p.level}</span><span>KILLS ${p.kills}</span><span>◆ ${sparks} REMAINING</span>`;
    const retry = document.getElementById('btnRetryRoom');
    setText(retry, weakened ? 'RISE AGAIN · 50% HP' : 'RISE AGAIN · FULL HP');
    retry.classList.remove('hidden');
    this.el.endModal.classList.add('active');
  }

  showVictory(p) {
    document.getElementById('afterword').hidden = false;
    this.showLedger(true);

    setText(document.getElementById('endBadge'), 'ASCENDED');
    setText(document.getElementById('endTitle'), 'THE LAST SHIFT ENDS');
    setText(document.getElementById('endText'), `${p.name} exposed Marrow, freed the workers and restored river power to Oakhaven.`);
    document.getElementById('endStats').innerHTML = `<span>LV ${p.level}</span><span>KILLS ${p.kills}</span><span>WEAPONS ${p.ownedWeapons.length}/6</span>`;
    document.getElementById('btnRetryRoom').classList.add('hidden');
    this.el.endModal.classList.add('active');
  }
}

function setText(node, value) {
  if (node.textContent !== String(value)) node.textContent = value;
}
