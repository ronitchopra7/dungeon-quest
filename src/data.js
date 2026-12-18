import { firstLight, landing, townMorning, returnStreet, homecoming } from './oakhaven.js?v=classic33';
import { expandJourney } from './journey.js?v=classic33';
// Complete Story, Weapons, Customization, Shops, Enemies, and Chapters for ABYSSAL ASCENT

export const CUSTOMIZATION = {
  hairstyles: { crop: 'Crop', spikes: 'Spikes', braid: 'Braid', bun: 'Topknot', shaved: 'Shaved' },
  girlHairstyles: {
    ponytail: 'High Ponytail',
    twinBuns: 'Twin Buns',
    waves: 'Loose Waves',
    sideBob: 'Side Bob',
    doubleBraids: 'Double Braids',
  },
  cloaks: ['#3b82f6', '#dc2626', '#10b981', '#a855f7', '#f59e0b', '#e2e8f0', '#171923', '#155e75', '#22d3ee', '#84cc16', '#f97316', '#9f1239', '#fb7185', '#f472b6', '#6366f1', '#c4b5fd'],
  hairs: ['#27272a', '#78350f', '#eab308', '#dc2626', '#e2e8f0', '#312e81', '#fff1ba', '#e879f9', '#14b8a6', '#64748b', '#ea580c', '#09090b'],
  skins: ['#fde2cc', '#f3c6a5', '#d99b72', '#a66b47', '#6f422b', '#492b24', '#855340', '#be865d'],
  scarves: ['#e2e8f0', '#fbbf24', '#f43f5e', '#22d3ee', '#4ade80', '#c084fc', '#111827', '#fb923c'],
  traits: [
    { id: 'resilient', name: 'Iron-Willed', desc: '+25 Max HP, +1 Potion', hpBonus: 25, spdBonus: 0, critBonus: 0, extraPotion: 1 },
    { id: 'swift', name: 'Fleet-Footed', desc: '+36 speed, +4% crit chance, faster dash', hpBonus: 0, spdBonus: 36, critBonus: 0.04, extraPotion: 0 },
    { id: 'keen', name: 'Archivist Eye', desc: '+15% Crit Chance, +20% Gold', hpBonus: 0, spdBonus: 0, critBonus: 0.15, goldMult: 1.2 },
    { id: 'keeper', name: 'Gatekeeper', desc: 'Block the first damaging hit in each room.' },
    { id: 'mender', name: 'Field Medic', desc: 'Recover 6 HP on each kill. Start with two extra potions.', extraPotion: 2 },
    { id: 'bell', name: 'Bell Ringer', desc: 'Each hit cuts 0.5s off Whirl’s cooldown, including Whirl hits.' },
    { id: 'courier', name: 'Night Courier', desc: 'Dash to ready your weapon instantly. Your next weapon attack deals 50% more damage.' },
    { id: 'scout', name: 'Tower Scout', desc: 'Deal double damage on your first hit against each full-health enemy.' },
    { id: 'alchemist', name: 'Lamp Chemist', desc: 'Potions restore all HP and protect you from damage for 2 seconds.' },
  ],
};

export function availableHairstyles(gender) {
  if (gender !== 'girl') return CUSTOMIZATION.hairstyles;
  return { ...CUSTOMIZATION.hairstyles, ...CUSTOMIZATION.girlHairstyles };
}

export function normalizeHairstyle(gender, style) {
  return Object.hasOwn(availableHairstyles(gender), style) ? style : 'crop';
}

export const OPENING = [
  {
    title: 'The city above the Abyss',
    text: 'Oakhaven stands on the rim of a vast underground chasm called the Abyss. Aegis runs the clocktower that powers the city.',
    detail: 'From the bridge, you can see the hospital windows glowing long after the rest of the city goes to bed.',
  },
  {
    title: 'Three friends',
    text: 'You’re {NAME}. You keep the city records at the library. Your best friend Tomas lights the streetlamps. His sister Mara looks after the bell above the square.',
    detail: 'The three of you have had breakfast together every Saturday since you were small enough to share one chair.',
  },
  {
    title: 'Saturday, ten to eight',
    text: 'You have the morning off. Tomas is waiting at the bakery. He says he’s paying this time.',
    detail: 'Walk with the arrow keys. Follow the gold marker and use the interact key when you get close.',
  },
];

// Every weapon has distinct attack geometry, speed, range, color, and special mechanic!
export const WEAPONS = {
  none: {
    id: 'none',
    name: 'Unarmed',
    type: 'none',
    damage: 0,
    cooldown: 0.5,
    range: 40,
    arc: 1.0,
    color: '#94a3b8',
    desc: 'Ordinary hands. Not meant for war.',
  },
  cleaver: {
    id: 'cleaver',
    name: 'Rust-Bitten Cleaver',
    type: 'cleaver',
    damage: 18,
    cooldown: 0.38,
    range: 68,
    arc: 1.5,
    knockback: 210,
    color: '#cbd5e1',
    desc: 'Starter blade with sturdy knockback. Gains only 1 damage per level.',
    price: 0,
  },
  daggers: {
    id: 'daggers',
    name: 'Twin Fang Daggers',
    type: 'daggers',
    damage: 14,
    cooldown: 0.17,
    range: 54,
    arc: 1.2,
    knockback: 75,
    critBonus: 0.22,
    lunge: 90,
    color: '#38bdf8',
    desc: 'Blazingly fast lunge strikes with high critical rate.',
    price: 55,
  },
  whip: {
    id: 'whip',
    name: 'Emberbrand Whip-Blade',
    type: 'whip',
    damage: 22,
    cooldown: 0.34,
    range: 128,
    arc: 0.55,
    knockback: 110,
    burn: true,
    color: '#fb923c',
    desc: 'Long piercing fiery lash that ignites enemies.',
    minLevel: 4,
    price: 110,
  },
  halberd: {
    id: 'halberd',
    name: 'Frostbite Halberd',
    type: 'halberd',
    damage: 32,
    cooldown: 0.48,
    range: 96,
    arc: 2.3,
    knockback: 240,
    chill: true,
    color: '#67e8f9',
    desc: 'Wide 180° sweeping polearm that chills and slows foes.',
    minLevel: 5,
    price: 165,
  },
  staff: {
    id: 'staff',
    name: 'Aether-Arc Staff',
    type: 'staff',
    damage: 24,
    cooldown: 0.32,
    range: 340,
    ranged: true,
    homing: true,
    color: '#c084fc',
    desc: 'Fires homing arcane bolts that curve toward enemies.',
    minLevel: 6,
    price: 210,
  },
  greatsword: {
    id: 'greatsword',
    name: 'Chronos Greatsword',
    type: 'greatsword',
    damage: 46,
    cooldown: 0.52,
    range: 92,
    arc: 1.9,
    knockback: 290,
    wave: true,
    color: '#fde047',
    desc: 'Legendary blade that unleashes a piercing crescent shockwave.',
    minLevel: 8,
    price: 310,
  },
};

// Origin weapons share their base animation and inherit only the listed special effects.
for(const [trait,name,type,damage,cooldown,range,color,desc] of [
  ['resilient','Oathsteel Longsword','longsword',27,.39,102,'#ffd475','Deal 50% more damage below half health or during Iron Oath.'],
  ['swift','Gale Twins','daggers',13,.16,64,'#68f1ff','Each hit cuts 0.18s off Dash.'],
  ['keen','Index of Stars','staff',19,.34,400,'#ffe69a','Homing bolts mark enemies for guaranteed critical hits for 1s.'],
  ['keeper','Gatebreaker','halberd',31,.48,105,'#87cfff','Blocking a hit primes your next swing for triple damage.'],
  ['mender','Heartstitch','longsword',22,.35,87,'#72eabe','Every fourth hit heals 6 HP, even during boss fights.'],
  ['bell','Cathedral Pike','halberd',28,.44,115,'#f9bc62','Every third swing sends a piercing wave through the crowd.'],
  ['courier','Midnight Fangs','daggers',16,.21,69,'#c5a4ff','Dash and Night Run charge a triple strike instead of 1.5×.'],
  ['scout','Horizon Lance','staff',25,.43,540,'#ff8dae','Piercing shots pass through enemies. +50% damage beyond 250 units.'],
  ['alchemist','Wicklash','whip',21,.35,133,'#ff944b','Ignite enemies. Hitting a burning target deals 40% extra damage.'],
]){
  const id='origin_'+trait;
  const ranged=type==='staff';
  WEAPONS[id]={id,name,type,trait,damage,cooldown,range,color,desc,price:50,growth:type==='daggers'?1:2,
    ranged,homing:trait==='keen',burn:trait==='alchemist',arc:type==='whip'?.75:type==='halberd'?2.3:1.7,
    knockback:ranged?0:type==='daggers'?55:150};
}

export const SHOP_UPGRADES = [
  {id:'tempoGrip',tag:'TRAINING',name:'Quick Hands',desc:'+10% weapon attack speed per rank.',price:55,kind:'stat',stat:'attackSpeed',amount:10},
  {id:'precision',tag:'TRAINING',name:'Keen Edge',desc:'+4 percentage points of critical chance per rank.',price:60,kind:'stat',stat:'critChance',amount:.04},
  {id:'flask',tag:'SUPPLIES',name:'Quickdraw Flask',desc:'Reduce potion cooldown from 8s to 5s for this run.',price:45,kind:'supply'},
  {id:'magnet',tag:'SUPPLIES',name:'Lodestone',desc:'Pull healing drops and gold from 300 units away.',price:35,kind:'supply'},
  {id:'bounty',tag:'SUPPLIES',name:'Guild Charter',desc:'Earn 25% more gold from enemy drops for this run.',price:65,kind:'supply'},
  { id: 'mirror', name: 'Mirror Buckler', price: 75, desc: 'Whirl destroys hostile shots within its reach.', minLevel: 2, kind: 'relic' },
  { id: 'boots', name: 'Switchback Boots', price: 125, desc: 'Defeating an enemy instantly refreshes Dash.', minLevel: 4, kind: 'relic' },
  { id: 'heart', name: 'Pump Heart', price: 180, desc: 'Every fifth weapon hit or ability hit restores 5 HP.', minLevel: 5, kind: 'relic' },
  { id: 'lens', name: 'Watchmaker’s Lens', price: 210, desc: 'Critical hits shorten both power cooldowns by 1 second.', minLevel: 6, kind: 'relic' },
  { id: 'plate', name: 'Kiln Plate', price: 290, desc: 'Take 20% less damage from all hits.', minLevel: 8, kind: 'relic' },
  { id: 'fuse', name: 'Last Light', price: 440, desc: 'Once per room, survive a lethal hit with 30% HP.', minLevel: 9, kind: 'relic' },
  { id: 'breaker', name: 'Bell Hammer', price: 520, desc: 'Deal 25% more hit damage to bosses.', minLevel: 10, kind: 'relic' },
  { id: 'potion', tag: 'CONSUMABLE', name: 'Crimson Vial', desc: 'Restores 55% HP when used.', price: 15, kind: 'potion' },
  { id: 'maxhp', tag: 'UPGRADE', name: 'Heart of Ash', desc: 'Permanently +25 Max HP & heal 25.', price: 45, kind: 'stat', stat: 'maxHp', amount: 25 },
  { id: 'atk', tag: 'UPGRADE', name: 'Whetstone Sigil', desc: 'Permanently +5 Base Attack Power.', price: 55, kind: 'stat', stat: 'attackBonus', amount: 5 },
  { id: 'spd', tag: 'UPGRADE', name: 'Quicksilver Treads', desc: 'Permanently +18 Move Speed.', price: 50, kind: 'stat', stat: 'speedBonus', amount: 18 },
];

export const ENEMY_TYPES = {
  runner: { kind: 'runner', name: 'Wire Hound', hp: 165, speed: 174, damage: 24, radius: 18, xp: 74, gold: 22 },
  sentry: { kind: 'sentry', name: 'Signal Kite', hp: 190, speed: 109, damage: 27, radius: 19, xp: 86, gold: 26, ranged: true, shootCd: 1.55, projColor: '#fb7185' },
  keeper: { kind: 'keeper', name: 'Gate Engine', hp: 370, speed: 78, damage: 42, radius: 26, xp: 115, gold: 34 },
  skeleton: { kind: 'skeleton', name: 'Bone Crawler', hp: 46, speed: 92, damage: 11, radius: 16, xp: 18, gold: 10 },
  spore: { kind: 'spore', name: 'Gloom Sporeling', hp: 38, speed: 112, damage: 9, radius: 15, xp: 16, gold: 9 },
  stalker: { kind: 'stalker', name: 'Mire Stalker', hp: 72, speed: 122, damage: 15, radius: 17, xp: 28, gold: 16 },
  spitter: { kind: 'spitter', name: 'Acid Spitter', hp: 58, speed: 70, damage: 13, radius: 16, xp: 26, gold: 15, ranged: true, shootCd: 2.1, projColor: '#a3e635' },
  automaton: { kind: 'automaton', name: 'Brass Automaton', hp: 115, speed: 82, damage: 19, radius: 20, xp: 40, gold: 24, ranged: true, shootCd: 2.4, projColor: '#38bdf8' },
  enforcer: { kind: 'enforcer', name: 'Aegis Enforcer', hp: 130, speed: 116, damage: 22, radius: 18, xp: 48, gold: 30, ranged: true, shootCd: 1.9, projColor: '#f43f5e' },
};

// Chapters & Story Rooms
export const CHAPTERS = [
  {
    id: 0,
    num: 'PROLOGUE',
    title: 'TEN TO EIGHT',
    depth: 'SURFACE · OAKHAVEN',
    quote: '“I said eight. Of course I came early.” — Tomas',
    theme: { floor: '#2b241d', tile: '#362d24', wall: '#1c1713', accent: '#f59e0b', fog: 'rgba(245, 158, 11, 0.05)' },
    rooms: [
      ...townMorning,
      {
        id: 'prologue_town',
        type: 'story',
        objective: 'Move right with {d} or →. Press {f} near Mara to compare records.',
        npcs: [
          {
            id: 'mara',
            name: 'Mara',
            role: 'Tomas’s sister',
            x: 560,
            y: 300,
            cloak: '#0f766e',
            hair: '#78350f',
            skin: '#f3c6a5',
            dialogue: [
              { speaker: 'MARA', role: 'Tomas’s sister', text: 'Here’s the receipt. It says Tomas picked up his wages yesterday. Does that match the payroll?' },
              { speaker: '{NAME}', role: 'Archivist', text: 'Same date. Same blot as the transfer form from last winter. They’ve been copying his signature to make it look like he chose to stay.' },
              { speaker: 'MARA', role: 'Tomas’s sister', text: 'Silver cloaks. The same Aegis guards I saw the night Tomas disappeared. Quick, give me the payroll!' },
            ],
            onComplete: 'triggerAmbush',
          },
        ],
        ambushDialogue: [
          { speaker: '???', role: 'Silver-Cloaked Figure', text: 'Archivist {NAME}. By order of Director Vane, you’re joining the night shift.' },
          { speaker: '{NAME}', role: 'Archivist', text: 'You took Tomas. Where is he?' },
          { speaker: '???', role: 'Silver-Cloaked Figure', important: true, text: 'You’ll pass his station on the way down. Open the service hatch.' },
          { speaker: 'NARRATOR', role: 'The Fall', text: 'You throw the ledger to Mara as the cobbles give way beneath you. Above the rush of air, you hear her shout, “I’ll ring the bell!”' },
        ],
      },
    ],
  },
  {
    id: 1,
    num: 'CHAPTER I',
    title: 'THE SUNKEN OSSUARY',
    depth: 'DEPTH: -900 METERS',
    quote: '"At the bottom of the world, only the stubborn breathe."',
    theme: { floor: '#181a24', tile: '#202330', wall: '#0f1118', accent: '#94a3b8', fog: 'rgba(148, 163, 184, 0.05)' },
    introDialogue: [
      { speaker: '{NAME}', role: 'Survivor', important: true, text: 'Three rings. Mara made it to the bell. The guard said Tomas is at a station down here. If that lift still works, I can go looking for him.' },
      { speaker: '{NAME}', role: 'Survivor', text: 'There’s a cleaver by the gate. Somebody laid it across the threshold, handle toward me.' },
    ],
    rooms: [
      {
        id: 'ch1_combat1',
        type: 'combat',
        objective: 'Hold {j} to attack. Press {k} when surrounded. Clear the room to open the gate.',
        enemies: ['skeleton', 'skeleton', 'spore', 'spore'],
      },
      {
        id: 'ch1_combat2',
        type: 'combat',
        objective: 'Bone bridge · Cross the bridge before the crawlers close in.',
        formation: 'flanks',
        enemies: ['skeleton', 'spore', 'skeleton', 'spore', 'skeleton'],
      },
      {
        id: 'ch1_combat3',
        type: 'combat',
        objective: 'Pump entrance · Clear the guards around the workers’ lift. Watch for acid.',
        formation: 'arc',
        enemies: ['skeleton', 'spore', 'skeleton', 'spore', 'spitter'],
      },
      {
        id: 'ch1_shop',
        type: 'shop',
        objective: 'Visit Marrow the Tinker ({f}) or climb to the Warden\'s Chamber.',
        merchant: {
          name: 'Marrow',
          role: 'Subterranean Tinker',
          x: 450,
          y: 260,
          cloak: '#7c2d12',
          hair: '#e2e8f0',
          skin: '#d99b72',
          shopTitle: "MARROW'S SUBTERRANEAN WARES",
          shopSubtitle: '"Keep the brass token, faller. Three little teeth, see? Fits every till in the city."',
          weapons: ['daggers', 'whip', 'halberd'],
        },
        loreNpc: {
          id: 'slate1', prop: 'slate',
          name: 'Cracked Slate',
          role: 'Ancient Recording',
          x: 260,
          y: 350,
          cloak: '#334155',
          hooded: true,
          dialogue: [
            { speaker: 'CRACKED SLATE', role: 'Fragment #01', text: 'Worker 412 — Tomas, lamplighter. Emergency contact — Mara, Oakhaven. Reassigned to the lower pumps.' },
            { speaker: '{NAME}', role: 'Survivor', important: true, text: 'Tomas survived the fall. If I can reach the lift controls at the surface, I can bring the workers back.' },
          ],
        },
      },
      {
        id: 'ch1_boss',
        encounter: [
          { speaker: 'WARDEN', role: 'Keeper of the lift', text: 'Worker 412 tried to ride this lift home. I sent him back to the pumps. His transfer carries the archive seal.' },
          { speaker: '{NAME}', role: 'Archivist', important: true, text: 'His name is Tomas. I stamped a missing-person file, and someone turned that into permission to keep him.' },
          { speaker: 'WARDEN', role: 'Keeper of the lift', text: 'You can read the order again while you wait for your turn.' },
        ],
        type: 'boss',
        objective: 'Defeat THE OSSUARY WARDEN to unlock Phantom Dash & ascend!',
        boss: {
          name: 'THE OSSUARY WARDEN',
          signature: 'slam',
          hp: 620,
          speed: 96,
          damage: 18,
          radius: 34,
          color: '#64748b',
          accent: '#f59e0b',
          xp: 120,
          gold: 85,
          projColor: '#fbbf24',
        },
        postBossDialogue: [
          { speaker: 'SYSTEM', role: 'Power Awakened', text: 'Absorbing the Warden\'s core awakens PHANTOM DASH! Your {dash} dash now blinks through foes and damages them!' },
          { speaker: '{NAME}', role: 'Archivist', text: 'There’s light running under my skin. When the Warden fell, I felt warm for the first time down here. For a second I wanted to go back for more.' },
        ],
        unlockPower: 'phantomDash',
      },
    ],
  },
  {
    id: 2,
    num: 'CHAPTER II',
    title: 'THE BIOLUMINESCENT MIRE',
    depth: 'DEPTH: -600 METERS',
    quote: '"Even in the deepest dark, strange things learn to glow."',
    theme: { floor: '#0f1f24', tile: '#152b32', wall: '#091317', accent: '#2dd4bf', fog: 'rgba(45, 212, 191, 0.06)' },
    introDialogue: [
      { speaker: '{NAME}', role: 'Ascendant', text: 'That’s the Aegis seal on the gate. The tower guards built this route. It must lead back to Oakhaven.' },
    ],
    rooms: [
      {
        id: 'ch2_combat1',
        type: 'combat',
        objective: 'Fight through the Mire Stalkers and Acid Spitters.',
        enemies: ['stalker', 'stalker', 'spitter', 'spitter', 'spore'],
      },
      {
        id: 'ch2_combat2',
        type: 'combat',
        objective: 'Reed beds · Cut through the stalkers protecting the acid spitters.',
        formation: 'flanks',
        enemies: ['stalker', 'stalker', 'spore', 'spitter', 'spitter'],
      },
      {
        id: 'ch2_combat3',
        type: 'combat',
        objective: 'Root chamber · Break the ring of creatures blocking Vesper’s camp.',
        formation: 'arc',
        enemies: ['spore', 'stalker', 'stalker', 'spitter', 'spitter', 'stalker'],
      },
      {
        id: 'ch2_shop',
        type: 'shop',
        objective: 'Gear up at Vesper\'s Camp ({f}), then face the Sovereign.',
        merchant: {
          name: 'Vesper',
          role: 'Exiled Alchemist',
          x: 450,
          y: 260,
          cloak: '#0f766e',
          hair: '#2dd4bf',
          skin: '#f3c6a5',
          shopTitle: "VESPER'S MIRE FORGE",
          shopSubtitle: '"Take frost or arcane fire. The Sovereign hates both."',
          weapons: ['whip', 'halberd', 'staff', 'greatsword'],
        },
        loreNpc: {
          id: 'slate2', prop: 'terminal',
          name: 'Silver Terminal',
          role: 'Encrypted Log',
          x: 650,
          y: 340,
          cloak: '#1e293b',
          hooded: true,
          dialogue: [
            { speaker: 'SILVER TERMINAL', role: 'Fragment #02', text: '"The Abyss is not a prison. It is a furnace. Only those who climb back to the surface awaken the Aegis Spark."' },
            { speaker: '{NAME}', role: 'Archivist', text: 'The gate knew I’d changed before I knew it myself. It only opened once I could power it.' },
          ],
        },
      },
      {
        id: 'ch2_boss',
        encounter: [
          { speaker: 'SOVEREIGN', role: 'Voice in the roots', text: 'The pumps feed my roots. Open the lifts and the workers will leave. What will I drink then?' },
          { speaker: '{NAME}', role: 'Archivist', important: true, text: 'There’s a river above us. You can have the water. You can’t keep the people.' },
        ],
        type: 'boss',
        objective: 'Defeat the MYCELIUM SOVEREIGN to unlock Void Pulse!',
        boss: {
          name: 'MYCELIUM SOVEREIGN',
          signature: 'spores',
          hp: 1100,
          speed: 88,
          damage: 21,
          radius: 38,
          color: '#0d9488',
          accent: '#e879f9',
          xp: 190,
          gold: 130,
          projColor: '#e879f9',
        },
        postBossDialogue: [
          { speaker: 'SYSTEM', role: 'Power Awakened', text: 'VOID PULSE unlocked! Press {q} to unleash a shockwave that shatters enemy projectiles and stuns nearby foes.' },
        ],
        unlockPower: 'voidPulse',
      },
    ],
  },
  {
    id: 3,
    num: 'CHAPTER III',
    title: 'THE CLOCKWORK FOUNDRY',
    depth: 'DEPTH: -300 METERS',
    quote: '"Beneath every golden city turn the gears of a darker engine."',
    theme: { floor: '#221a14', tile: '#2d2219', wall: '#140f0b', accent: '#f59e0b', fog: 'rgba(245, 158, 11, 0.06)' },
    introDialogue: [
      { speaker: '{NAME}', role: 'Ascendant', text: 'Three rings from above. Three knocks from the pipes below. The workers are alive! I need to get upstairs and open the lifts.' },
    ],
    rooms: [
      {
        id: 'ch3_combat1',
        type: 'combat',
        objective: 'Dismantle the Foundry Automatons.',
        enemies: ['automaton', 'automaton', 'stalker', 'spitter', 'automaton'],
      },
      {
        id: 'ch3_combat2',
        type: 'combat',
        objective: 'Casting floor · Dodge the brass sentries while the stalkers rush you.',
        formation: 'flanks',
        enemies: ['stalker', 'automaton', 'stalker', 'automaton', 'spitter'],
      },
      {
        id: 'ch3_combat3',
        type: 'combat',
        objective: 'Gearworks · Reach Orin’s workshop through the Aegis patrol.',
        formation: 'arc',
        enemies: ['automaton', 'stalker', 'automaton', 'stalker', 'enforcer', 'automaton'],
      },
      {
        id: 'ch3_shop',
        type: 'shop',
        objective: 'Visit Master Orin ({f}) for legendary weaponry.',
        merchant: {
          name: 'Master Orin',
          role: 'Foundry Smiths',
          x: 450,
          y: 260,
          cloak: '#b45309',
          hair: '#94a3b8',
          skin: '#a66b47',
          shopTitle: "ORIN'S LEGENDARY ARMORY",
          shopSubtitle: '"If you\'re marching into the Ivory Spire, you\'ll need a blade that bends time."',
          weapons: ['halberd', 'staff', 'greatsword'],
        },
      },
      {
        id: 'ch3_boss',
        encounter: [
          { speaker: 'IRON ARBITER', role: 'Foundry security', text: 'Override denied. Only Director Vane can release the lift brakes.' },
          { speaker: '{NAME}', role: 'Archivist', important: true, text: 'Then I’ll take the surface elevator and get his key myself.' },
        ],
        type: 'boss',
        objective: 'Defeat THE IRON ARBITER to unlock Chrono-Shatter!',
        boss: {
          name: 'THE IRON ARBITER',
          signature: 'cross',
          hp: 1700,
          speed: 102,
          damage: 25,
          radius: 40,
          color: '#b45309',
          accent: '#38bdf8',
          xp: 260,
          gold: 180,
          projColor: '#38bdf8',
        },
        postBossDialogue: [
          { speaker: 'SYSTEM', role: 'Power Awakened', text: 'CHRONO-SHATTER unlocked! Press {e} to slow time for all enemies and projectiles for 4 seconds!' },
          { speaker: '{NAME}', role: 'Ascendant', text: 'The surface elevator is open. Whoever runs this organization—I\'m coming for answers.' },
        ],
        unlockPower: 'chronoShatter',
      },
    ],
  },
  {
    id: 4,
    num: 'CHAPTER IV',
    title: 'THE IVORY SPIRE',
    depth: 'CITY WALL · AEGIS CITADEL',
    quote: '"The truth waits where the light was stolen."',
    theme: { floor: '#1e1b2e', tile: '#28243d', wall: '#110f1c', accent: '#f43f5e', fog: 'rgba(244, 63, 94, 0.05)' },
    introDialogue: [
      { speaker: 'DIRECTOR VANE', role: 'The Aegis Directorate', text: 'Hear the bells, {NAME}? Your friend has the whole square reading our payroll.' },
      { speaker: '{NAME}', role: 'Ascendant', text: 'Then tell them why you’re paying people who never come home.' },
      { speaker: 'DIRECTOR VANE', role: 'The Aegis Directorate', important: true, text: 'That light in your wrist is a Spark. You fed it every time you won a fight down there. Every lamp on your street used to be that same light in someone’s hand.' },
      { speaker: 'DIRECTOR VANE', role: 'The Aegis Directorate', text: 'The hospital sent me a list of children on ventilators the night the river generators stopped. I kept the list. I used it every time I signed a new shift.' },
      { speaker: '{NAME}', role: 'Archivist', text: 'I can still hear the names from the payroll when the light gets strong. Did you ever tell those children whose names you crossed out?' },
      { speaker: 'DIRECTOR VANE', role: 'The Aegis Directorate', text: 'Yours could power the hospital for a year. Hand it over. Or go out on that balcony and tell them why the lights went out.' },
    ],
    rooms: [
      {
        id: 'ch4_combat1',
        type: 'combat',
        objective: 'Break through the Aegis Enforcers guarding the throne.',
        enemies: ['enforcer', 'enforcer', 'automaton', 'enforcer'],
      },
      {
        id: 'ch4_combat2',
        type: 'combat',
        objective: 'Archive stairs · Drive the guards away from the payroll archives.',
        formation: 'flanks',
        enemies: ['stalker', 'enforcer', 'stalker', 'automaton', 'enforcer'],
      },
      {
        id: 'ch4_combat3',
        type: 'combat',
        objective: 'Bell tower · Free the bell tower so Mara can signal the hospital.',
        formation: 'arc',
        enemies: ['enforcer', 'automaton', 'enforcer', 'stalker', 'stalker', 'enforcer'],
      },
      {
        id: 'ch4_shop',
        type: 'shop',
        objective: 'Rest at the bell tower. Speak to Mara before facing Vane.',
        merchant: {
          name: 'Mara', role: 'Neighbor', x: 450, y: 260,
          cloak: '#0f766e', hair: '#78350f', skin: '#f3c6a5',
          shopTitle: 'THE BELL TOWER',
          shopSubtitle: '“The smiths sent their best gear. Every coin goes to the hospital.”',
          weapons: ['daggers', 'whip', 'halberd', 'staff', 'greatsword'],
        },
      },
      {
        id: 'ch4_boss',
        encounter: [
          { speaker: 'DIRECTOR VANE', role: 'At the furnace', text: 'I can hear the hospital generators turning. How long do you think your neighbors can keep that up?' },
          { speaker: '{NAME}', role: 'Archivist', important: true, text: 'Long enough to bring the engineers home. Mara, ring the bell!' },
        ],
        type: 'boss',
        objective: 'Defeat Director Vane and take the lift key.',
        boss: {
          name: 'DIRECTOR VANE · AEGIS PRIME',
          signature: 'refuge',
          hp: 2450,
          speed: 118,
          damage: 28,
          radius: 40,
          color: '#e2e8f0',
          accent: '#f43f5e',
          xp: 500,
          gold: 500,
          projColor: '#f43f5e',
          prime: true,
        },
        postBossDialogue: [
          { speaker: 'DIRECTOR VANE', role: 'Defeated', text: 'The lift still runs. We sealed the return switch so the workers couldn’t call it from below. My key opens the seal.' },
          { speaker: 'MARA', role: 'Bell tower', text: 'Tomas was at the pumps. We can call the lift from the landing. Come with me. If it’s him, I want him to see both of us.' },
        ],
      },
    ],
  },
];

// The surface investigation
function line(speaker, role, text, important = false) {
  return { speaker, role, text, important };
}
const heroLine = text => line('{NAME}', 'Archivist', text);
const maraLine = text => line('MARA', 'Bell keeper', text);
const tomasLine = text => line('TOMAS', 'Lamplighter', text);
const surface = [
  {
    num: 'V', title: 'THE EMPTY PARADE', district: 'Founders’ Square',
    colors: ['#242535', '#303248', '#101522', '#fb923c'],
    quote: 'The city has been expecting you.',
    intro: [
      line('NARRATOR', 'Surface · Midnight', 'Rain hits your face. Paper lanterns line the empty square, each bearing a portrait of you in Vane’s uniform.'),
      line('GRAND MARSHAL', 'Commander of the silver cloaks · Loudspeaker', 'By order of the city, Director Vane is relieved of duty. All guards will now answer to Director {NAME}.'),
      line('NARRATOR', 'Appointment order', 'A notice is nailed to the clocktower door. At the bottom, in your own handwriting, you accept the post.'),
      heroLine('That’s my signature. I never signed this.'),
      maraLine('The Grand Marshal commands every silver cloak in Oakhaven. His men put these posters up yesterday. Before you fell.'),
      maraLine('Nell pulled the extra copies before the guards sealed her shop. You trusted her with Tomas’s plans. Trust her with this.'),
      heroLine('I’ll find her. If she still has the original order, we can see who paid for these.'),
      tomasLine('I’ll go ahead to the waterworks. If the second furnace is still running, the pumps will be too.'),
    ],
    routes: ['Get past the Marshal’s guards to find the printer.', 'Follow the delivery carts to Nell’s printworks.', 'Reach the Grand Marshal at the river bridge.'],
    witness: 'Nell', evidence: [
      line('NELL', 'City printer', 'I kept the river plans. They’re still under the names in the hymn book. After Tomas went missing, I started writing the dates next to each one.'),
      line('NELL', 'City printer', 'The night before you fell, the tower ordered two posters. One welcomed you as Director. The other called you a loyal archivist and said you’d died at work.'),
      heroLine('They had a story ready either way.'),
      heroLine('Who paid for both?'),
      line('NELL', 'City printer', 'A courier with a bag of brass tokens. Three little teeth on each. I hid his receipt in the hymn book. His route ends at the waterworks.', true),
    ],
    boss: 'THE GRAND MARSHAL', pattern: 'fan', signature: 'ranks',
    challenge: 'Put on Vane’s coat, Director. Give my guards the order to start the next shift and I’ll let you through.',
    response: 'Those people came to the square to find their families. Where did your guards take them?',
    aftermath: [line('GRAND MARSHAL', 'Commander of the silver cloaks', 'The flood tunnels. I had orders to keep the square empty until you signed. The gates lock when the river rises.'), maraLine('That’s where the school shelters during storms. We have to open the drains.')],
  },
  {
    num: 'VI', title: 'HIGH WATER', district: 'East waterworks',
    colors: ['#092832', '#0e3741', '#061923', '#2dd4bf'],
    quote: 'A river runs beneath every street in Oakhaven.',
    intro: [
      tomasLine('I spent six months at these pumps. The river could turn every generator in the city if we opened the bypass.'),
      heroLine('You got it to work down here?'),
      tomasLine('For one night. We could see the hospital light up from our station. I thought they’d let us go home when they saw it.'),
      tomasLine('In the morning they took our tools and locked the wheel. The others kept hiding a wrench for me anyway.'),
    ],
    routes: ['Take the north sluice from the wire hounds.', 'Clear the flooded route to the shelter.', 'Reach the main wheel before the pumps reverse.'],
    witness: 'Tomas', evidence: [
      tomasLine('Here. My initials, scratched under the valve. I built this bypass with six other workers.'),
      line('MAINTENANCE LOG', 'Last winter', 'River trial successful. All wards powered. Close bypass before dawn. Bill the city for another year of sparks.', true),
      heroLine('The hospital could have had power all along. Somebody’s being paid to keep this wheel shut.'),
    ],
    boss: 'THE FLOODGATE', pattern: 'rings', signature: 'tide',
    challenge: 'Bypass sealed by order of the city supplier. No exceptions during a power shortage.',
    response: 'You’re the reason there’s a shortage. Tomas, get ready to turn that wheel.',
    aftermath: [line('NARRATOR', 'The spillway', 'The wheel moves an inch. Then a foot. Brown water rushes out of the shelter. The lamps on the bridge burn steady blue.'), tomasLine('Go to the hospital. If the blue lights reach the wards, we can shut down the second furnace.')],
  },
  {
    num: 'VII', title: 'THE PRICE OF LIGHT', district: 'Hospital hill',
    colors: ['#25243c', '#322f4b', '#161428', '#a5b4fc'],
    quote: 'Follow the money all the way to the bedside.',
    intro: [maraLine('The wards are running on river power. But the night shift orders keep coming. They just called a nine-year-old patient.'), heroLine('Get the children out through the laundry. I’ll find whoever’s printing the orders.')],
    routes: ['Protect the laundry exit from the patrol.', 'Take the courtyard and find the hospital accounts.', 'Stop the collection squad at the ward doors.'],
    witness: 'Dr. Sen', evidence: [
      line('DR. SEN', 'Night surgeon', 'I kept every invoice. The city pays one man every time a worker disappears. Recognize his stamp?'),
      heroLine('Three teeth. I’ve been carrying one of his tokens since the bottom of the Abyss.'),
      line('DR. SEN', 'Night surgeon', 'Marrow. The tinker owns the furnace, the guards and every debt Vane ever signed.', true),
      heroLine('He sold me the tools to kill his director. And now he wants me in that chair.'),
    ],
    boss: 'THE COLLECTOR', pattern: 'spiral', signature: 'levy',
    challenge: 'One signature and the child goes home. Pick a different name for the night shift.',
    response: 'I know what happens when I sign your forms. Hand over the register.',
    aftermath: [line('NARRATOR', 'Inside the register', 'Inside the cover is a brass plate engraved with your signature. Beneath it lie dozens more, one for every archivist who climbed before you.'), maraLine('He’s at the top of the clocktower. Bring the plate. We’ll make the whole city hear him.')],
  },
  {
    num: 'VIII', title: 'THE LAST SIGNATURE', district: 'Clocktower roof',
    colors: ['#341f2e', '#452437', '#180f22', '#fbbf24'],
    quote: 'Three rings mean someone needs help.',
    intro: [
      line('MARROW', 'Speaking tube', 'Vane was ready to open the river gates. Once the river ran the lamps, he wouldn’t need my furnace. So I picked someone to take his seat.'),
      heroLine('You sent me down there. Then you left me the cleaver.'),
      line('MARROW', 'Speaking tube', 'The first one was free, if you remember.'),
      heroLine('I found your plate in the Collector’s register. How long have you been signing orders with my name?'),
      line('MARROW', 'Speaking tube', 'I started with the name you wrote on your first day at the archives. I had plenty of time to practice.'),
      line('MARROW', 'Speaking tube', 'Look at your hands. How many times did you keep fighting because the warmth felt better than stopping?'),
      heroLine('Every time I stopped, I could hear somebody calling for help. I’m still listening.'),
    ],
    routes: ['Climb through the clockwork patrol.', 'Seize the bell ropes above the archives.', 'Climb past Marrow’s last guard to the roof.'],
    witness: 'Mara', evidence: [
      maraLine('Remember when we used to whisper down this pipe and scare the fruit sellers? I connected it to every speaker in the square.'),
      heroLine('He’ll hear the bell when you switch it on.'),
      maraLine('Then make him talk before I ring it. Three times, just like always.', true),
    ],
    boss: 'MARROW · THE CITY SUPPLIER', pattern: 'final', signature: 'echoes',
    challenge: 'The city sees what the light did to you. You can sign the next shift and call it duty, or we can tell them what you look like when you’re hungry.',
    response: 'Mara, turn the speaker up. I want everyone to hear what he’s been selling them.',
    aftermath: [
      line('NARRATOR', 'Above the square', 'Three rings. The guards lower their weapons. Then a woman in the square asks if the printer has her son’s name.', true),
      line('MARROW', 'Disarmed', 'Here. The keys to the furnace. You know as well as I do that the city can’t go without light.'),
      heroLine('Tomas built another way to light it. I’ll wait for his word.'),
    ],
  },
];

surface.forEach((chapter, index) => {
  const id = index + 5;
  const [floor, tile, wall, accent] = chapter.colors;
  const fight = (n, enemies, reserves = []) => ({
    id: 'ch' + id + '_combat' + n, type: 'combat', objective: chapter.routes[n-1],
    formation: ['line', 'flanks', 'arc'][n-1], enemies, reserves,
    scale: 1 + index * 0.18,
  });
  const shopkeeper = chapter.witness;
  CHAPTERS.push({
    id, num: 'CHAPTER ' + chapter.num, title: chapter.title, depth: chapter.district,
    quote: chapter.quote, introDialogue: chapter.intro, theme: { floor, tile, wall, accent },
    rooms: [
      fight(1, ['runner', 'keeper', 'sentry', 'runner', index ? 'sentry' : 'enforcer']),
      fight(2, ['runner', 'sentry', 'keeper', 'runner'], ['sentry', 'runner', 'keeper', ...Array(index).fill('runner')]),
      {
        id: 'ch' + id + '_witness', type: 'story',
        objective: 'Find ' + chapter.witness + ' to the right. Press {f} to investigate.',
        npcs: [{ name: chapter.witness, x: 505, y: 290, cloak: accent, hair: '#482e36',
          dialogue: chapter.evidence, onComplete: 'openGate' }],
      },
      fight(3, ['keeper', 'sentry', 'runner', 'sentry', 'keeper'], ['runner', 'sentry', 'runner', 'keeper', 'sentry']),
      {
        id: 'ch' + id + '_shop', type: 'shop', objective: 'Resupply with ' + shopkeeper + ' before facing ' + chapter.boss + '.',
        merchant: { name: shopkeeper, x: 425, y: 275, cloak: accent, hair: '#482e36',
          shopTitle: chapter.district.toUpperCase(), shopSubtitle: 'Supplies from the workers’ fund.',
          weapons: ['daggers', 'whip', 'halberd', 'staff', 'greatsword'] },
      },
      {
        id: 'ch' + id + '_boss', type: 'boss', objective: 'Defeat ' + chapter.boss + '.',
        encounter: [line(chapter.boss, chapter.district, chapter.challenge), heroLine(chapter.response)],
        boss: { name: chapter.boss, signature: chapter.signature, hp: [3250, 4100, 5100, 6800][index], speed: 104 + index * 9,
          damage: 32 + 4 * index, radius: 42, color: tile, accent, projColor: accent,
          xp: 620 + index * 120, gold: 250, pattern: chapter.pattern, isFinalBoss: index === surface.length - 1 },
        postBossDialogue: chapter.aftermath,
      },
    ],
  });
});

expandJourney(CHAPTERS);

CHAPTERS[4].rooms.push(landing);
CHAPTERS[5].rooms.unshift(returnStreet);
CHAPTERS[8].rooms.push(firstLight, ...homecoming);
