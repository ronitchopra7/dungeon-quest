// A cast is a sequence of telegraphed areas. Positions lock when each warning starts.
const moves = {
  slam: ['Gravebreak', 'Leave the impact circle', 1.05],
  spores: ['Spore garden', 'Stay clear of the blooms', 1.1],
  cross: ['Forge press', 'Move diagonally off the rails', 1.0],
  refuge: ['Blackout', 'Get inside the blue ring', 1.3],
  ranks: ['Firing line', 'Move between the lanes', 0.95],
  tide: ['High tide', 'Cross into the dry half', 1.35],
  levy: ['Blood debt', 'Escape the drain or it heals', 0.95],
  echoes: ['Forged orders', 'Keep moving past your echoes', 0.88],
};

function target(game, boss) {
  const { x, y } = game.player;
  const { roomW: w, roomH: h } = game;
  const hard = boss.enraged;
  const disk = (cx, cy, radius) => ({ x: cx, y: cy, radius });
  const box = (x, y, width, height) => ({ x, y, width, height });
  const cross = (cx, cy, size) => [
    box(cx - size, 0, size * 2, h), box(0, cy - size, w, size * 2),
  ];
  switch (boss.signature) {
    case 'slam':
      return [disk(x, y, hard ? 118 : 98)];
    case 'spores': {
      const angle = boss.castCount * 1.2;
      const areas = [disk(x, y, 80)];
      const count=boss.favor===1?2:hard?5:3;
      for (let i = 0; i < count; i++) {
        const a = angle + 2 * Math.PI * i / count;
        areas.push(disk(x + 210 * Math.cos(a), y + 210 * Math.sin(a), 68));
      }
      return areas;
    }
    case 'cross':
      return cross(x, y, hard ? 72 : 57);
    case 'refuge': {
      const dx = x > w / 2 ? -130 : 130;
      const dy = y > h / 2 ? -80 : 80;
      return [{ ...disk(x + dx, y + dy, (hard ? 60 : 82)*(boss.favor===0?1.5:1)), safe: true }];
    }
    case 'ranks': {
      const vertical = (boss.castCount + boss.step) % 2 === 0;
      const lanes = [];
      for (let offset = -960; offset <= 960; offset += (boss.favor===0?320:160)) {
        lanes.push(vertical ? box(x + offset - 43, 0, 86, h) : box(0, y + offset - 43, w, 86));
      }
      return lanes;
    }
    case 'tide': {
      // The front starts just beyond the player, leaving a reachable escape in either half.
      if(boss.favor===0)game.player.dashCd=0;
      const edge = y + (y < h / 2 ? 1 : -1)*(boss.favor===1?30:94);
      return [y < h / 2 ? box(0, 0, w, edge) : box(0, edge, w, h - edge)];
    }
    case 'levy':
      return [disk(x, y, (hard ? 124 : 103)*(boss.favor===1?.5:1))];
    case 'echoes': {
      const areas = [disk(x, y, 75), ...boss.trail];
      if(boss.favor!==1)boss.trail.push(disk(x, y, 66));
      if (hard && boss.step === 3) return [...areas, ...cross(x, y, 40)];
      return areas;
    }
  }
}

function warn(game, boss) {
  const [name, baseHint, time] = moves[boss.signature];
  const hint=boss.signature==='levy'&&boss.favor===0?'Escape the drain':baseHint;
  const delay = time * (boss.enraged ? 0.85 : 1)+(boss.signature==='slam'&&boss.favor===0?.7:0);
  boss.cast = { name, hint, delay, left: delay, zones: target(game, boss), resolved: false };
}

function contains(zone, p) {
  if (zone.radius) {
    const inside = Math.hypot(p.x - zone.x, p.y - zone.y) <= zone.radius;
    return zone.safe ? !inside : inside;
  }
  return p.x >= zone.x && p.x <= zone.x + zone.width &&
    p.y >= zone.y && p.y <= zone.y + zone.height;
}

export function updateBoss(game, boss, dt) {
  const hero=game.player;
  if(boss.signature==='cross'&&boss.favor===0&&!boss.treated&&hero.hp>0&&hero.hp<hero.maxHp*.5){
    boss.treated=true;
    hero.hp+=Math.round(hero.maxHp*.35);
    game.spawnFloatText(hero.x,hero.y-48,'FIELD KIT +35%','#6ee7b7');
  }
  if (!boss.enraged && boss.hp <= boss.maxHp / 2) {
    boss.enraged = true;
    if(boss.signature==='echoes'&&boss.favor===0){
      boss.cast=null;
      boss.stunTimer=5;
      hero.hp=Math.min(hero.maxHp,hero.hp+Math.round(hero.maxHp*.5));
      game.playNote(2);
      game.spawnFloatText(hero.x,hero.y-40,'MARA · +50% HP','#ffe387');
    }
    boss.specialCd = Math.min(boss.specialCd, 0.35);
    game.spawnFloatText(boss.x, boss.y - 55, 'PHASE II', '#fbbf24');
  }
  if (!boss.cast) {
    boss.specialCd -= dt;
    if (boss.specialCd > 0 || boss.stunTimer > 0) return;
    boss.castCount++;
    boss.step = 0;
    boss.trail = [];
    const repeats = { ranks: 2, tide: 2, echoes: 3 };
    boss.steps = (repeats[boss.signature] || 1) + (boss.enraged && boss.signature !== 'spores' ? 1 : 0);
    if(boss.favor===1 && boss.signature==='cross')boss.steps=1;
    if(boss.favor===1 && boss.signature==='ranks')boss.steps--;
    warn(game, boss);
    return;
  }
  const cast = boss.cast;
  cast.left -= dt;
  if (cast.left > 0) return;
  if (!cast.resolved) {
    cast.resolved = true;
    const p = game.player;
    const hit = cast.zones.some(zone => contains(zone, p));
    if(!hit&&boss.signature==='refuge'&&boss.favor===1){
      const backlash=Math.ceil(boss.maxHp*.06);
      boss.hp-=backlash;
      game.spawnFloatText(boss.x,boss.y-60,'BLACKOUT −'+backlash,'#ffd580');
    }
    if (hit && p.perfect > 0) game.perfectDodge();
    if (hit && p.invuln <= 0) {
      const before = p.hp;
      game.hurtPlayer(Math.round(boss.damage * (boss.enraged ? 1.85 : 1.55)));
      if (boss.signature === 'levy' && boss.favor!==0 && p.hp < before) {
        const heal = Math.min(boss.maxHp - boss.hp, Math.round(boss.maxHp * 0.06));
        boss.hp += heal;
        game.spawnFloatText(boss.x, boss.y - 52, '+' + heal + ' HP', '#4ade80');
      }
    }
    if (boss.signature === 'spores' && boss.favor!==0) {
      boss.blooms = { zones: cast.zones, life: boss.enraged ? 3.6 : 2.6 };
    }
    game.cam.shake = Math.max(game.cam.shake, 3);
  }
  if (cast.left > -0.18) return;
  if (++boss.step < boss.steps) {
    warn(game, boss);
  } else {
    boss.cast = null;
    boss.specialCd = boss.enraged ? 2.2 : 3.4;
    boss.shootTimer = Math.max(boss.shootTimer, 0.55);
  }
}

export function updateBlooms(game, boss, dt) {
  if (!boss.blooms) return;
  boss.blooms.life -= dt;
  if (boss.blooms.life <= 0) boss.blooms = null;
  else if (game.player.invuln <= 0 && boss.blooms.zones.some(z => contains(z, game.player))) {
    game.hurtPlayer(Math.ceil(boss.damage * 0.7));
  }
}

export function drawBossZones(ctx, boss, w, h) {
  if (!boss.cast && !boss.blooms) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  function paint(z, progress, active, bloom = false) {
    ctx.beginPath();
    if (z.safe) {
      ctx.rect(0, 0, w, h);
      ctx.moveTo(z.x + z.radius, z.y);
    }
    if (z.radius) ctx.arc(z.x, z.y, z.radius, 0, Math.PI * 2);
    else ctx.rect(z.x, z.y, z.width, z.height);
    ctx.fillStyle = bloom ? '#a21caf' : active ? '#fb923c' : '#ef244e';
    ctx.globalAlpha = active ? 0.55 : 0.14 + progress * 0.22;
    ctx.fill('evenodd');
    ctx.globalAlpha = 1;
    ctx.strokeStyle = z.safe ? '#67e8f9' : bloom ? '#f0abfc' : active ? '#fff7ed' : '#ff8294';
    ctx.lineWidth = z.safe ? 5 : 2;
    ctx.stroke();
    if (!active && !z.safe) {
      ctx.beginPath();
      if (z.radius) ctx.arc(z.x, z.y, z.radius * progress, 0, Math.PI * 2);
      else ctx.rect(z.x + z.width * (1 - progress) / 2, z.y + z.height * (1 - progress) / 2,
        z.width * progress, z.height * progress);
      ctx.strokeStyle = '#ffe4b5';
      ctx.stroke();
    }
  }
  if (boss.blooms) for (const z of boss.blooms.zones) paint(z, 1, true, true);
  if (boss.cast) {
    const { left, delay, resolved, zones } = boss.cast;
    for (const z of zones) paint(z, 1 - Math.max(0, left) / delay, resolved);
  }
  ctx.restore();
}
