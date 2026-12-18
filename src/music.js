const harmony = [
  [38,57,62,66,69], [33,57,61,64,71], [35,54,59,62,66], [31,55,59,62,69],
  [42,57,62,66,69], [31,55,59,62,66], [28,55,59,64,67], [33,52,57,61,64],
  [35,54,59,62,69], [30,54,57,61,66], [31,55,59,62,67], [38,54,57,62,66],
  [28,52,55,59,64], [31,55,59,62,66], [33,57,62,64,69], [38,57,62,66,69],
];
const theme = [
  [74,0,78,81,0,0], [0,0,83,81,0,76], [78,0,0,74,0,71], [0,0,0,0,69,71],
  [74,0,78,81,0,85], [83,0,0,79,78,0], [76,0,71,74,0,76], [73,0,0,0,0,0],
  [78,0,81,83,0,86], [85,0,81,78,0,0], [79,0,78,76,0,74], [0,0,0,69,0,0],
  [71,0,74,79,0,78], [76,0,74,71,0,0], [69,0,73,76,0,78], [74,0,0,0,0,0],
];
// A steady four-beat title theme. The piano stays close to its starting register
// while related chord voicings keep the changes gentle.
const titlePhrase = [
  [47, [54,59,62], 71,69],
  [47, [54,59,62], 66,0],
  [43, [55,59,62], 67,66],
  [43, [55,59,62], 62,0],
  [40, [52,55,59], 64,66],
  [40, [52,55,59], 67,0],
  [45, [52,57,61], 69,66],
  [47, [54,59,62], 62,66],
];

function titleMusicBar(index) {
  const length = 3.84;
  const [bass, chord, first, second] = titlePhrase[index % titlePhrase.length];
  const notes = [
    { voice:'bass', pitch:bass, at:0, length:length - 0.17, gain:0.075 },
    ...chord.map(pitch => ({ voice:'bow', pitch, at:0, length:length - 0.16, gain:0.028 })),
    { voice:'felt', pitch:chord[0], at:0, length:1.65, gain:0.055 },
    { voice:'felt', pitch:chord[1], at:length / 2, length:1.65, gain:0.043 },
    { voice:'felt', pitch:first, at:0, length:second ? 1.74 : 3.44, gain:0.134 },
  ];
  if (second) notes.push({ voice:'felt', pitch:second, at:length / 2, length:1.73, gain:0.12 });
  return { notes, length };
}

// Each scene has its own melody, pulse, and instrumentation.
const cues = {
  town: { beat: 0.305, voice: 'flute', order: [0,3,4,1,2,3,7,0], arp: [0,null,1,2,null,3], leadGain:0.104, arpGain:0.060,
    melody: [[74,78,81,0,78,76],[79,0,74,76,74,0],[69,74,78,0,81,78],[76,0,73,71,69,0],
      [71,74,78,0,76,74],[79,78,76,74,71,0],[73,76,81,0,79,73],[74,0,78,74,0,0]] },
  evening: { beat: 0.377, voice: 'flute', order: [2,5,4,7,6,3,11,0], arp: [0,null,2,1,null,3], leadGain:0.110, arpGain:0.056,
    melody: [[78,0,74,0,71,0],[74,0,76,79,0,0],[81,0,78,76,0,74],[73,0,0,69,0,0],
      [76,0,79,0,83,0],[79,0,74,0,71,0],[78,0,76,74,0,69],[74,0,0,0,0,0]] },
  lost: { beat: 0.40, voice: 'felt', order: [8,12,9,5,8,6,9,2], arp: [0,null,null,1,null,null], leadGain:0.115, arpGain:0.048,
    melody: [[71,0,0,74,0,0],[67,0,0,71,0,0],[69,0,0,66,0,0],[62,0,0,0,0,0],
      [71,0,74,0,0,0],[67,0,0,76,0,0],[66,0,0,69,0,0],[71,0,0,0,0,0]] },
  fall: { beat: 0.18, voice: 'chime', order: [8,9,12,7], arp: [3,2,null,1,null,0], percussion: [0,3],
    melody: [[86,0,83,0,81,0],[78,0,73,0,69,0],[67,0,64,0,60,0],[61,0,57,0,49,0]] },
  reunion: { beat: 0.43, voice: 'felt', order: [2,5,11,9,12,3,7,0], arp: [0,null,null,2,null,1], leadGain:0.127, arpGain:0.045,
    melody: [[74,0,0,71,0,0],[74,0,76,0,79,0],[78,0,74,0,0,0],[66,0,69,0,0,0],
      [71,0,0,67,0,0],[74,0,71,0,0,0],[73,0,76,0,69,0],[74,0,0,0,0,0]] },
  explore: { beat: 0.37, voice: 'flute', order: [5,8,6,9,12,10,8,7], arp: [0,null,3,null,2,null], leadGain:0.107, arpGain:0.054,
    melody: [[62,0,67,0,0,71],[66,0,71,0,74,0],[67,0,64,0,0,0],[66,0,69,0,61,0],
      [64,0,67,71,0,0],[62,0,0,67,0,0],[66,0,62,0,71,0],[61,0,64,0,69,0]] },
  mission: { beat: 0.285, voice: 'felt', order: [6,3,8,5,4,3,12,7], arp: [0,null,1,2,null,3], leadGain:0.123, arpGain:0.060,
    melody: [[76,79,0,83,0,79],[74,79,0,71,0,74],[78,81,0,74,0,78],[79,83,0,74,0,76],
      [78,0,81,0,86,81],[79,0,74,0,71,74],[76,0,79,0,83,79],[73,0,76,0,81,0]] },
  fight: { beat: 0.188, voice: 'pluck', order: [8,8,5,6,9,8,12,7], arp: [0,2,null,1,3,1], percussion: [0,3,5], drive: true,
    melody: [[71,0,78,74,0,78],[69,0,71,74,0,78],[67,0,74,79,0,74],[64,67,0,71,0,67],
      [66,0,69,73,0,76],[74,71,0,78,0,81],[79,0,76,71,0,67],[69,73,0,76,69,0]] },
  surface: { beat: 0.198, voice: 'piano', order: [4,3,11,7,2,6,13,7], arp: [0,null,2,1,3,null,1,2], percussion: [0,4,6], drive: true,
    melody: [[78,0,81,0,86,0,81,78],[79,0,74,0,71,0,74,76],[78,0,74,0,69,0,74,78],[76,0,73,0,69,0,0,0],
      [71,0,74,0,78,0,81,78],[76,0,79,0,83,0,79,76],[74,0,79,0,81,0,79,74],[73,0,76,0,81,0,0,0]] },
  boss: { beat: 0.172, voice: 'brass', order: [8,9,10,8,12,9,6,7], arp: [1,2,0,3,0,2], percussion: [0,2,3,5], drive: true,
    melody: [[62,0,66,71,0,62],[61,0,66,69,0,61],[62,67,0,71,67,0],[66,62,0,59,0,62],
      [64,67,0,71,0,76],[73,69,0,66,0,61],[67,64,0,71,0,67],[69,0,73,76,69,0]] },
  finale: { beat: 0.155, voice: 'brass', order: [8,9,12,11,8,6,9,7], arp: [0,1,3,1,0,2,3,2], percussion: [0,3,4,6,7], drive: true,
    melody: [[71,0,74,78,0,74,71,0],[69,0,73,76,0,73,69,0],[67,0,71,76,79,0,76,71],[66,0,69,74,78,0,74,69],
      [71,74,0,78,81,0,78,74],[76,79,0,83,79,0,76,71],[73,76,0,81,76,0,73,69],[73,0,76,79,81,0,85,0]] },
  home: { beat: 0.38, voice: 'felt', order: [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], melody: theme, arp: [0,null,1,2,null,3], leadGain:0.129, arpGain:0.050 },
};

export function musicScene(game) {
  if (game.mode === 'title') return 'title';
  if (game.mode === 'end') return game.player.hp > 0 ? 'home' : 'lost';
  if (game.mode === 'falling') return 'fall';
  if (game.town) {
    if (['lower_lift', 'first_air'].includes(game.town.id)) return 'reunion';
    if (['first_light', 'homecoming', 'last_page'].includes(game.town.id)) return 'home';
    if (game.town.alone) return 'lost';
    return game.town.dusk ? 'evening' : 'town';
  }
  if (game.chapterIdx === 0) return 'lost';
  if (game.enemies.some(enemy => enemy.isFinalBoss && enemy.hp > 0)) return 'finale';
  if (game.enemies.some(enemy => (enemy.isBoss || enemy.elite) && enemy.hp > 0)) return 'boss';
  if (game.mission) return 'mission';
  if (game.enemies.length || game.reserveTimer > 0) return game.chapterIdx >= 5 ? 'surface' : 'fight';
  return 'explore';
}

export function musicBar(scene, index) {
  const cue = cues[scene];
  if (!cue) return titleMusicBar(index);
  const bar = index % cue.order.length;
  const [bass, ...chord] = harmony[cue.order[bar]];
  const steps = cue.arp.length;
  const notes = [];
  const add = (voice, pitch, at, length, gain) => notes.push({
    voice, pitch, at: at * cue.beat, length: length * cue.beat, gain,
  });
  add('bass', bass, 0, steps - 0.2, cue.drive ? 0.20 : 0.13);
  chord.slice(0, 3).forEach((pitch, i) => add('bow', pitch, i * 0.07, steps - 0.2, cue.drive ? 0.058 : 0.043));
  for (let i = 0; i < steps; i++) {
    const offset = i + (i % 2 ? 0.035 : 0);
    const tone = cue.arp[i];
    if (tone !== null) add('pluck', chord[tone], offset, cue.drive ? 1.1 : 2.45, cue.arpGain ?? (i === 0 ? 0.11 : 0.074));
    if (cue.percussion?.includes(i)) add('drum', 38, i, 1.25, i === 0 ? 0.25 : 0.13);
    if (cue.drive && i % 2 !== 0) add('bass', bass + (i % 3 === 0 ? 7 : 12), i, 0.82, 0.08);
    const pitch = cue.melody[bar][i];
    if (pitch) {
      const next = cue.melody[bar].findIndex((note, at) => at > i && note > 0);
      const length = Math.min(3.6, (next === -1 ? steps : next) - i);
      add(cue.voice, pitch, offset, length, cue.leadGain ?? (scene === 'fall' ? 0.23 : 0.145));
    }
  }
  return { notes, length: cue.beat * steps };
}

export class CityScore {
  constructor() {
    this.volume = 0.48;
    try {
      const saved = localStorage.getItem('oakhaven_music');
      if (saved !== null && Number(saved)>=0 && Number(saved)<=1) this.volume=Number(saved);
    } catch {}
  }

  attach(ctx) {
    this.ctx=ctx;
    this.output=ctx.createGain();
    this.output.gain.value=this.volume;
    this.output.connect(ctx.destination);
    this.echo=ctx.createDelay();
    this.echo.delayTime.value=0.31;
    const send=ctx.createGain();
    send.gain.value=0.17;
    this.echo.connect(send);
    send.connect(this.output);
    send.connect(this.echo);
    this.waves={};
    for (const [kind,harmonics] of Object.entries({
      piano:[0,1,.43,.14,.055,.03,.018], pluck:[0,1,.26,.19,.045],
      bow:[0,1,.21,.13,.07,.055,.021], bass:[0,1,.29,.07], drum:[0,1,.09],
      flute:[0,1,.12,.058,.014], chime:[0,1,.04,.21,.07,.11,.02],
      brass:[0,1,.54,.28,.12,.085,.04],
      felt:[0,1,.17,.063,.024,.012],
    })) this.waves[kind]=ctx.createPeriodicWave(new Float32Array(harmonics.length),Float32Array.from(harmonics));
  }

  setVolume(level, muted = false) {
    this.volume=level;
    try { localStorage.setItem('oakhaven_music',String(level)); } catch {}
    this.mix(muted);
  }

  mix(muted) {
    if (this.ctx) this.output.gain.setTargetAtTime(muted?0:this.volume,this.ctx.currentTime,0.045);
  }

  play(ctx, scene) {
    if (!ctx || !this.volume || ctx.state !== 'running') return;
    if (!this.ctx) this.attach(ctx);
    const now=ctx.currentTime;
    if (scene!==this.scene) {
      const fade = scene === 'fall' || cues[scene]?.drive ? 0.16 : 0.30;
      const old = this.bus;
      if (old) {
        old.gain.setTargetAtTime(0, now, fade);
        setTimeout(() => old.disconnect(), fade * 7000);
      }
      this.bus=ctx.createGain();
      if (old) {
        this.bus.gain.value = 0.12;
        this.bus.gain.setTargetAtTime(1, now, fade);
      }
      this.bus.connect(this.output);
      this.bus.connect(this.echo);
      this.scene=scene;
      this.index=0;
      this.next=now+0.012;
    }
    if (this.next>now+0.14) return;
    this.next=Math.max(now+0.012,this.next);
    const bar=musicBar(scene,this.index++);
    for(const {voice,pitch,at,length,gain} of bar.notes){
      const start=this.next+at;
      const osc=ctx.createOscillator(), env=ctx.createGain();
      const freq=440*2**((pitch-69)/12);
      osc.setPeriodicWave(this.waves[voice]);
      osc.frequency.setValueAtTime(voice==='drum'?118:freq,start);
      if(voice==='drum')osc.frequency.exponentialRampToValueAtTime(44,start+length*.7);
      const swell=voice==='bow';
      const felt = voice === 'felt';
      const peak=start+(swell?length*.32:voice==='bass'?.04:felt?.055:voice==='flute'?.035:.008);
      env.gain.setValueAtTime(0,start);
      env.gain.linearRampToValueAtTime(gain,peak);
      if(swell)env.gain.linearRampToValueAtTime(gain*.75,start+length*.8);
      if (felt) env.gain.exponentialRampToValueAtTime(gain * 0.36, start + length * 0.62);
      env.gain.exponentialRampToValueAtTime(.0001,start+length+(swell?.34:felt?.26:.05));
      osc.connect(env);env.connect(this.bus);
      osc.start(start);osc.stop(start+length+.4);
    }
    this.next+=bar.length;
  }
}
