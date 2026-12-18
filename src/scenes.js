// World-space decorations are kept behind every gameplay marker.
const tau=Math.PI*2;
function rect(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
}
function disk(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
}
function ring(c,x,y,r,color,width=2,start=0,span=tau){
  c.beginPath();c.arc(x,y,r,start,start+span);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  rect(c,x-r,y-r,r*2,r*2,g);
}
function lineToPoint(c,x,y,u,v,color,width=2){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function cog(c,x,y,r,t,color){
  c.save();c.translate(x,y);c.rotate(t);
  for(let n=0;n<12;n++){
    rect(c,-r*.12,-r-4,r*.24,9,color);
    if(n%2===0)rect(c,-2,-r,4,r,color);
    c.rotate(tau/12);
  }
  ring(c,0,0,r-4,color,6);
  disk(c,0,0,7,'#1b1821');ring(c,0,0,7,color);
  c.restore();
}
function crystal(c,x,y,r,color){
  c.save();c.translate(x,y);c.rotate(Math.PI/4);
  rect(c,-r,-r,r*2,r*2,color);rect(c,-r*.55,-r*.55,r,r,'#ffffffad');c.restore();
}
function script(c,x,y,text,color){
  c.textAlign='center';c.font='bold 13px monospace';
  rect(c,x-text.length*4-6,y-14,text.length*8+12,19,'#090e20e8');
  c.fillStyle=color;c.fillText(text,x,y);
}

export function drawMeleeWarning(ctx, enemy) {
  if (!enemy.windup) return;
  const { reach, left, duration } = enemy.windup;
  const progress = Math.max(0, Math.min(1, 1 - left / duration));
  disk(ctx, enemy.x, enemy.y, reach, '#ff845023');
  ring(ctx, enemy.x, enemy.y, reach, '#ff866788', 2);
  ring(ctx, enemy.x, enemy.y, reach, '#ffd58b', 3, -Math.PI / 2, progress * tau);
}

export function drawDirectionCue(ctx, player, target, label, color) {
  const angle = Math.atan2(target.y - player.y, target.x - player.x);
  const x = player.x + 48 * Math.cos(angle), y = player.y + 48 * Math.sin(angle);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(-4, -7);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-4, 7);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
  script(ctx, x, y + 23, label, color);
}

export const ROOF_EDGE = 127;

export function drawClocktowerRoof(ctx, game) {
  const { time, roomW: width, roomH: height, town, errand } = game;
  const afterFight = town?.id === 'first_light';
  const insideFuseScene = afterFight && errand === 1 && game.mode === 'dialogue';
  const dawn = afterFight && errand >= 2 ? 1
    : insideFuseScene ? Math.max(0, Math.min(1, (time - game.lastTownAction) / 3.2)) : 0;
  const floorY = ROOF_EDGE - 11;

  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, floorY + 14);
  sky.addColorStop(0, '#191d41');
  sky.addColorStop(0.51, '#50405c');
  sky.addColorStop(1, '#e89a79');
  rect(ctx, 0, 0, width, floorY + 16, sky);
  if (dawn > 0) {
    const morning = ctx.createLinearGradient(0, 0, 0, floorY + 14);
    morning.addColorStop(0, '#4a7198');
    morning.addColorStop(0.58, '#e5ad8f');
    morning.addColorStop(1, '#ffe8b0');
    ctx.globalAlpha = dawn;
    rect(ctx, 0, 0, width, floorY + 16, morning);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 43; i++) {
    const shade = 0.44 * (1 - dawn);
    rect(ctx, (i * 229 + 17) % width, 5 + i * 61 % 61.7, 1.6, 1.6, `rgba(255,238,212,${shade})`);
  }
  const sunX = width * 0.63, sunY = 119 - 73 * dawn;
  glow(ctx, sunX, sunY, 158, '#f9bc756a');
  disk(ctx, sunX, sunY, 21 + dawn * 13, '#fff2b7');

  // City roofs and the river appear in the gaps between cloud banks.
  for (let i = 0; i < 37; i++) {
    const x = i * 27 - 4;
    const skylineY = 96 - (i * 13 % 23);
    rect(ctx, x, skylineY, 24, floorY - skylineY, i % 3 ? '#50465a' : '#64515f');
    rect(ctx, x + 5, skylineY - 3 - (i % 3) * 3, 14, 5, '#5d4d61');
    if (i % 4 !== 0) {
      rect(ctx, x + 7, skylineY + 8, 3, 3, dawn > 0.58 ? '#b6f2ee' : '#edb885');
      rect(ctx, x + 15, skylineY + 13, 3, 3, dawn > 0.58 ? '#98d2de' : '#bd8d79');
    }
  }
  for (let band = 0; band < 3; band++) {
    const motion = game.reducedCombatEffects ? 0 : time * (1.4 + band);
    for (let i = 0; i < 9; i++) {
      const x = ((i * 137 + band * 69 + motion) % (width + 144)) - 104;
      const y = 89 + band * 10 + (i * 19 + band * 7) % 12;
      rect(ctx, x, y + 3, 102, 6, band === 2 ? '#b9a2a07a' : '#dcc2bc67');
      rect(ctx, x + 19, y, 76, 6, '#efe0da45');
      rect(ctx, x + 39, y - 3, 33, 5, '#f5e6db45');
    }
  }

  const stone = ctx.createLinearGradient(0, floorY, 0, height);
  stone.addColorStop(0, '#424359');
  stone.addColorStop(0.22, '#28293f');
  stone.addColorStop(1, '#191b2d');
  rect(ctx, 0, floorY, width, height - floorY, stone);
  for (let y = floorY + 28, row = 0; y < height; y += 38, row++) {
    lineToPoint(ctx, 0, y, width, y, '#67628740', 1);
    for (let x = row % 2 ? 48 : 0; x < width; x += 96) rect(ctx, x, y, 1, 38, '#67628740');
  }
  for (const radius of [101, 139, 149]) ring(ctx, width * 0.49, 333, radius, '#d8b48459', 2);
  for (let i = 0; i < 12; i++) {
    const a = i * tau / 12;
    crystal(ctx, width * 0.49 + Math.cos(a) * 134, 333 + Math.sin(a) * 134, i % 3 === 0 ? 6 : 3, '#e2ba7c8a');
  }
  for (const y of [floorY - 4, height - 31]) {
    rect(ctx, 0, y, width, 18, '#202032');
    rect(ctx, 0, y + 2, width, 3, '#bb947d');
    for (let x = 21; x < width; x += 62) {
      rect(ctx, x, y - 9, 9, 25, '#4b4054');
      rect(ctx, x - 4, y - 10, 17, 4, '#c79b81');
    }
  }
  if (dawn > 0) {
    ctx.globalAlpha = 0.25 * dawn;
    glow(ctx, sunX, floorY + 18, 410, '#ffca899c');
  }
  ctx.restore();
}

export function drawDistrict(c,game,ch){
  const id=ch.id, t=game.time, a=ch.theme.accent;
  c.save();
  const radius=game.enemies.some(e=>e.isBoss)?190:120;
  // Broken concentric inlays vary between arenas, with a distinct compass for boss rooms.
  const cx=game.roomIdx%2?530:430;
  for(let j=0;j<3;j++)ring(c,cx,290,radius+j*9,a+'27',j===1?4:1);
  for(let j=0;j<12;j++){
    const angle=tau*j/12;
    crystal(c,cx+(radius+9)*Math.cos(angle),290+(radius+9)*Math.sin(angle),j%3?2:5,a+'66');
  }
  for(const y of [34,546]){
    rect(c,28,y-18,904,36,'#080e1b95');
    for(let k=0;k<9;k++){
      const x=80+k*100, spin=t*.36*(k%2?1:-1),b=Math.sin(t*1.7+k);
      switch(id){
        case 1:
          rect(c,x-19,y-17,38,30,'#38384a');
          rect(c,x-13,y-20,26,21,'#b8aca0');
          for(const dx of [-8,2])rect(c,x+dx,y-13,6,7,'#201d2c');
          for(let j=0;j<4;j++)rect(c,x-11+6*j,y,5,6,'#decfba');
          rect(c,x+27,y-6,6,16,'#eddbb3');
          disk(c,x+30,y-10+b*2,3,'#ffcd68');glow(c,x+30,y-9,49,'#ff993b63');
          break;
        case 2:
          for(let j=0;j<3;j++){
            const dx=x+j*14-20,dy=y+7-9*(j%2)+b*2;
            rect(c,dx-2,dy,5,13,'#437d77');
            disk(c,dx,dy-2,9,'#0c444e');ring(c,dx,dy,11,j%2?'#76efb7':'#ad9aff',3,Math.PI,Math.PI);
          }
          glow(c,x,y,77,k%2?'#07ffc437':'#9569ff54');
          break;
        case 3:
          rect(c,x-51,y-5,102,10,'#732e16');rect(c,x-51,y-2,102,4,'#ff8a3388');
          cog(c,x,y,23,spin,'#b46d35');glow(c,x+45,y,60,'#fb581445');break;
        case 4:
          rect(c,x-20,y-18,40,36,'#473757');rect(c,x-14,y-14,28,28,'#1f213d');
          crystal(c,x,y,10,'#d29afa');ring(c,x,y,20,'#feb8dd99',2,spin,4);
          glow(c,x,y,60,'#fe558735');break;
        case 5:
          lineToPoint(c,x-50,y-13,x+50,y-13,'#c0886c');
          rect(c,x+b*3-11,y-11,22,24,'#bb3942');rect(c,x+b*3-6,y-11,12,24,'#ffb15d');
          rect(c,x+b*3-3,y+14,6,9,'#ecc187');glow(c,x+b*3,y,75,'#ff8b3a55');break;
        case 6:
          for(let j=0;j<5;j++)rect(c,x-46+Math.sin(t+j)*11,y-16+j*7,63,3,j%2?'#167686':'#27b6c39a');
          cog(c,x,y,20,spin*2,'#52808a');break;
        case 7:
          rect(c,x-24,y-21,48,42,'#464d77');rect(c,x-19,y-17,38,33,'#171e39');
          rect(c,x-4,y-12,8,24,'#aaf7e7');rect(c,x-12,y-4,24,8,'#aaf7e7');glow(c,x,y,57,'#43f4c834');break;
        case 8:
          disk(c,x,y,21,'#161222');ring(c,x,y,21,'#de9d47',3);
          for(let j=0;j<12;j++)disk(c,x+16*Math.cos(j*tau/12),y+16*Math.sin(j*tau/12),1.3,'#ffe6a9');
          lineToPoint(c,x,y,x+14*Math.sin(spin*4),y-14*Math.cos(spin*4),'#ffcf73');
          lineToPoint(c,x,y,x+9*Math.cos(spin),y+9*Math.sin(spin),'#fc9185');break;
      }
    }
  }
  // Environmental motion stays subtle in the fighting area.
  for(let j=0;j<43;j++){
    const x=55+((j*131+Math.sin(t+j)*10)%849+849)%849;
    const y=63+((j*97+t*(id===5?32:-12))%450+450)%450;
    if(id===6)rect(c,((j*133+t*63)%830)+58,y,30,2,'#8cebf61a');
    else if(id===5)rect(c,x,y,5,2,j%2?'#ffad4288':'#fb718588');
    else if(id===2)ring(c,x,y,2+Math.sin(t+j),'#64ffcc54',1);
    else rect(c,x,y,2,3,a+'66');
  }
  if(id===8){
    for(const speed of [0.16,-0.06]){
      const angle=t*speed;
      lineToPoint(c,cx,290,cx+radius*Math.cos(angle),290+radius*Math.sin(angle),'#ffcf752f',7);
    }
  }
  c.restore();
}

export function drawGate(c,pt,t,accent){
  c.save();c.translate(pt.x,pt.y);
  const r=31+Math.sin(t*3)*2;
  glow(c,0,0,82,accent+'80');
  disk(c,0,0,r,'#0d1227');
  for(let i=0;i<3;i++){
    ring(c,0,0,r+i*4,i===1?'#ffe6ac':accent,2,t*(i%2?-1:1)+i,4.7);
    ring(c,0,0,r*(.2+((t*.45+i/3)%1)*.76),accent+'65',1.4);
  }
  for(let j=0;j<6;j++){
    const angle=j*tau/6+t*.55;
    crystal(c,Math.cos(angle)*40,Math.sin(angle)*40,3,'#fff2bc');
  }
  if(pt.icon){
    disk(c,0,0,19,'#0d1227');
    c.fillStyle=accent;c.textAlign='center';c.font='bold 25px sans-serif';
    c.fillText(pt.icon,0,9);
  }else for(const i of [-1,1])lineToPoint(c,-5,12*i,8,0,'#fff4c7',4);
  c.restore();
}

export function drawMission(c,g){
  const m=g.mission,t=m.elapsed,p=g.player;
  c.save();
  const mint='#71f5c4', gold='#ffdb87', sky='#65ebff';
  if(m.id==='press'){
    for(let i=1;i<m.points.length;i++){
      const u=m.points[i-1],v=m.points[i];
      lineToPoint(c,u.x,u.y,v.x,v.y,'#d3ac7470',8);
    }
    const {x,y}=m.cart;
    ring(c,x,y,m.radius,m.blocked?'#fa797d':sky);
    rect(c,x-29,y-22,58,34,'#aa643c');rect(c,x-21,y-32,42,23,'#ffe2b1');
    for(let j=0;j<4;j++)rect(c,x-15,y-29+j*5,28,2,'#533947');
    for(const d of [-1,1])cog(c,x+17*d,y+12,11,m.progress*50,'#e4a963');
  }
  if(m.id==='locks'){
    for(let j=0;j<24;j++){
      const x=110+j*31+Math.sin(t*1.12)*43,y=102+(j*81)%380;
      for(const d of [-1,1])lineToPoint(c,x,y,x-14*Math.sign(m.flow),y+d*6,'#60dcff75',3);
    }
  }
  if(m.id==='ward'){
    const {x,y}=m.clinic;
    ring(c,x,y,m.radius,mint);glow(c,x,y,76,'#4ff9b942');
    rect(c,x-5,y-20,10,40,mint);rect(c,x-20,y-5,40,10,mint);
    script(c,x,y-65,'CLINIC',mint);
  }
  if(m.id==='mirror'){
    ring(c,p.x,p.y,m.radius,m.ready?gold:'#67e8f960',m.ready?4:1);
    for(const b of g.projectiles)if(b.mirror)glow(c,b.x,b.y,45,b.color+'a0');
  }
  if(m.id!=='press')for(const [i,pt] of m.points.entries()){
    let {x,y}=pt;
    const active=pt===m.target;
    const color=pt.done?mint:active?gold:sky;
    if(pt===m.passenger){x=p.x-38*p.facing;y=p.y+10;}
    if(!pt.done && !m.passenger && m.id!=='mirror'){
      ring(c,x,y,m.radius,color+'88',1.5);
      ring(c,x,y,m.radius,color,3,t*1.7+i,1.6);
    }
    glow(c,x,y,56,color+(pt.done?'40':'69'));
    switch(m.id){
      case 'lanterns':
        rect(c,x-10,y-22,20,32,'#312637');rect(c,x-6,y-16,12,18,pt.done?mint:'#b5915a');
        rect(c,x-13,y-24,26,4,gold);if(pt.done)glow(c,x,y-9,87,'#71ffcc77');break;
      case 'garden':
        for(let j=0;j<6;j++){
          const a=t*.3+j*tau/6,r=pt.done?19:9;
          disk(c,x+r*Math.cos(a),y+r*Math.sin(a),pt.done?10:6,pt.done?'#2dd4bf':'#ac70dc');
        }
        disk(c,x,y,8,gold);break;
      case 'brake':
        cog(c,x,y,24,pt.done?0:t,color);
        if(!pt.done){
          rect(c,x-59,y-50,118,12,'#151327');rect(c,x-110*m.window,y-48,220*m.window,8,gold);
          rect(c,x-57+m.needle*110,y-53,5,17,'#fff');
        }break;
      case 'mirror':
        crystal(c,x,y,22,'#ed69be');ring(c,x,y,39,'#fea6df',3,t*3,5.1);break;
      case 'locks':cog(c,x,y,22,pt.done?t*3:0,color);break;
      case 'ward':
        if(!pt.done){
          rect(c,x-8,y-16,16,27,'#e0d5ed');rect(c,x-7,y-27,14,12,'#ecc290');
          rect(c,x-10,y-29,20,6,'#cb577b');
          if(!m.passenger)script(c,x,y-40,'HELP',gold);
        }break;
      case 'bells':
        rect(c,x-12,y-20,24,23,color);rect(c,x-18,y,36,6,color);
        disk(c,x,y+10,4,gold);script(c,x,y-34,String(i+1),color);break;
    }
  }
  if(m.target && distTo(p,m.target)>m.radius){
    c.translate(p.x,p.y);c.rotate(Math.atan2(m.target.y-p.y,m.target.x-p.x));
    c.beginPath();c.moveTo(59,0);c.lineTo(44,-8);c.lineTo(44,8);c.fillStyle=gold;c.fill();
  }
  c.restore();
}
function distTo(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}

export function drawField(c,f){
  const {x,y,t}=f;
  c.save();
  switch(f.district){
    case 1:
      glow(c,x,y,152,'#ffb04049');ring(c,x,y,114,'#ffda7580');
      for(let n=0;n<6;n++){
        const a=n*tau/6;
        const u=x+114*Math.cos(a),v=y+114*Math.sin(a);
        rect(c,u-3,v-5,6,11,'#c4ab8a');disk(c,u,v-7+Math.sin(n+t*4),3,'#ffe399');
      }
      break;
    case 2:
      if(!f.charges)break;
      glow(c,x,y,90,'#52ffda55');
      for(let j=0;j<6;j++)disk(c,x+13*Math.cos(t+j*tau/6),y+13*Math.sin(t+j*tau/6),11,'#4fcf9d');
      crystal(c,x,y,7,'#fff5a3');ring(c,x,y,55,'#87f5cb88');break;
    case 3:
      rect(c,x-64,60,128,460,f.timer<1?'#ff493f66':'#ffb03917');
      for(const d of [-1,1]){
        rect(c,x+d*64,60,2,460,'#ff995a88');
        if(f.timer<1)rect(c,x+d*64*f.timer,60,3,460,'#ffedaa');
      }
      break;
    case 5:
      ring(c,x,y,130,'#ffcb7988');glow(c,x,y,120,'#eb9c3c44');
      rect(c,x,y-51,4,58,'#f7bb73');rect(c,x+4,y-51,30,18,'#bb3044');
      rect(c,x+34,y-49+Math.sin(t*5)*3,13,16,'#f56352');crystal(c,x+19,y-42,4,'#ffd384');break;
    case 6:
      for(let j=0;j<25;j++){
        const u=90+j*32-45*Math.cos(t*1.18)*f.direction,v=110+(j*91)%355;
        for(const d of [-1,1])lineToPoint(c,u,v,u-13*Math.sign(f.flow||1),v+d*6,'#92ebff5c');
      }
      break;
    case 7:
      if(!f.charges)break;
      ring(c,x,y,68,'#75ffdc',3,-Math.PI/2,tau*f.charges/4);
      glow(c,x,y,75,'#33ffd53d');rect(c,x-6,y-20,12,40,'#71f5c4');rect(c,x-20,y-6,40,12,'#71f5c4');break;
    case 8:
      for(let j=0;j<8;j++){
        const a=tau*j/8-Math.PI/2;
        crystal(c,480+128*Math.cos(a),290+128*Math.sin(a),6,j<8-f.timer/.6?'#ffdc90':'#726374');
      }
      if(f.timer>3.75) ring(c,480,290,(4.8-f.timer)*590,'#c6edff77',5);
      break;
  }
  c.restore();
}

export function projectileTrail(c,pr){
  const angle=Math.atan2(pr.vy,pr.vx), r=pr.radius;
  c.save();c.translate(pr.x,pr.y);c.rotate(angle);
  c.fillStyle=pr.color;c.globalAlpha=.42;
  c.beginPath();c.moveTo(-r*4.6,0);c.lineTo(0,-r*.9);c.lineTo(0,r*.9);c.fill();
  c.globalAlpha=1;
  disk(c,0,0,r,pr.color);disk(c,r*.12,0,r*.54,'#fff7dd');
  c.restore();
}

// Each event has a consistent silhouette and palette so it can be read in combat.
export const combatFeedback = {
  hit:    { life: 0.19, radius: 32,  color: '#ffd7a6', shards: 5,  spread: Math.PI * 0.85 },
  crit:   { life: 0.34, radius: 56,  color: '#ffcf63', shards: 8,  spread: Math.PI * 1.25 },
  defeat: { life: 0.48, radius: 68,  color: '#ffc781', shards: 9,  spread: tau },
  boss:   { life: 1.15, radius: 123, color: '#ffdc86', shards: 16, spread: tau },
  dodge:  { life: 0.46, radius: 73,  color: '#6cf3ff', shards: 8,  spread: tau },
  heal:   { life: 0.65, radius: 54,  color: '#83efb0', shards: 5,  spread: tau },
  spark:  { life: 0.78, radius: 63,  color: '#74e8ff', shards: 6,  spread: tau },
  level:  { life: 0.85, radius: 92,  color: '#ffe992', shards: 10, spread: tau },
  gate:   { life: 0.9,  radius: 88,  color: '#ffdc86', shards: 8,  spread: tau },
};

export function drawCombatFeedback(ctx, game) {
  const reduced = game.reducedCombatEffects;
  for (const effect of game.combatEffects) {
    const { kind, x, y, start, angle, color } = effect;
    const { life, radius, shards, spread } = combatFeedback[kind];
    const progress = Math.max(0, (game.time - start) / life);
    if (progress >= 1 || (game.mode === 'dialogue' && kind !== 'boss')) continue;
    const ease = 1 - (1 - progress) ** 3;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.globalAlpha = 0.85 * Math.min(1, (1 - progress) * 2) * (reduced ? 0.68 : 1);

    if (kind !== 'hit') {
      const edge = radius * (reduced ? 0.45 : 0.3 + 0.7 * ease);
      const lift = ['heal', 'spark', 'level'].includes(kind) ? 15 : 0;
      if (kind === 'dodge') {
        for (let i = 0; i < 4; i++) {
          ring(ctx, 0, 0, edge, color, 3, i * Math.PI / 2 + 0.18, 0.82);
        }
      } else {
        ring(ctx, 0, lift, edge, color, 2);
        if (!reduced && (kind === 'boss' || kind === 'gate')) {
          ring(ctx, 0, lift, edge * 0.74, color, 1.5);
        }
      }
    }

    if (!reduced) {
      const rising = kind === 'heal' || kind === 'spark' || kind === 'level' || kind === 'gate';
      for (let i = 0; i < shards; i++) {
        const direction = angle + spread * ((i + 0.5) / shards - 0.5);
        const distance = radius * (0.19 + 0.81 * ease) * (i % 2 ? 0.73 : 1);
        const dx = Math.cos(direction), dy = Math.sin(direction);
        const rise = rising ? ease * radius * 0.62 : 0;
        const px = dx * distance, py = dy * distance - rise;
        if (kind === 'hit' || kind === 'crit') {
          const length = 10 * (1 - progress);
          lineToPoint(ctx, px, py, px + dx * length, py + dy * length, color, 2.5);
        } else if (kind === 'heal') {
          rect(ctx, px - 4, py - 1, 9, 3, color);
          rect(ctx, px - 1, py - 4, 3, 9, color);
        } else {
          crystal(ctx, px, py, 2 + (i % 3) * (1 - progress), color);
        }
      }
    }
    ctx.restore();
  }
}

export function drawFallShaft(ctx, width, height, progress, reduced, drawClimber) {
  if (width <= 0 || height <= 0) return;
  const unit = Math.min(width / 780, height / 530);
  const center = width / 2;
  const descent = height * (0.45 * progress + 3.9 * progress ** 2);
  const depth = reduced ? descent * 0.25 : descent;
  const stoneStep = 66 * unit;
  const shoulder = Math.min(width * 0.27, unit * 192);
  const landing = Math.max(0, Math.min(1, (progress - 0.68) / 0.32));

  ctx.save();
  const dark = ctx.createLinearGradient(0, 0, 0, height);
  dark.addColorStop(0, '#241b31');
  dark.addColorStop(0.46, '#11172b');
  dark.addColorStop(1, '#143037');
  rect(ctx, 0, 0, width, height, dark);

  // Warm light from the street disappears above the machinery.
  const openingY = height * (0.13 - 1.25 * progress);
  const light = Math.max(0, 1 - progress * 1.8);
  if (light > 0) {
    ctx.save();
    ctx.globalAlpha = light * 0.85;
    glow(ctx, center, openingY, height * (0.56 - 0.32 * progress), '#ffb361c9');
    const span = width * (0.09 - 0.05 * progress);
    const beam = ctx.createLinearGradient(0, openingY, 0, openingY + height * 0.67);
    beam.addColorStop(0, '#ffd99855');
    beam.addColorStop(1, '#ffd99800');
    ctx.beginPath();
    ctx.moveTo(center - span * 0.85, openingY);
    ctx.lineTo(center + span * 0.71, openingY);
    ctx.lineTo(center + width * 0.26, openingY + height * 0.67);
    ctx.lineTo(center - width * 0.27, openingY + height * 0.67);
    ctx.fillStyle = beam;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(center - span, openingY);
    ctx.lineTo(center - span * 0.52, openingY - 21 * unit);
    ctx.lineTo(center + span * 0.62, openingY - 23 * unit);
    ctx.lineTo(center + span, openingY);
    ctx.lineTo(center + span * 0.46, openingY + 12 * unit);
    ctx.lineTo(center - span * 0.55, openingY + 14 * unit);
    ctx.fillStyle = '#ffda9e';
    ctx.fill();
    ctx.restore();
  }

  // Far beams, service ledges, and lights move more slowly than the walls.
  ctx.save();
  ctx.globalAlpha = 0.8;
  const beamHeight = 145 * unit;
  const firstBeam = -((depth * 0.38) % beamHeight);
  for (let row = -1; row < height / beamHeight + 2; row++) {
    const y = row * beamHeight + firstBeam;
    rect(ctx, shoulder * 0.86, y, width - shoulder * 1.72, 13 * unit, '#121b2c');
    rect(ctx, shoulder * 0.86, y, width - shoulder * 1.72, 2 * unit, '#374159');
    for (const side of [-1, 1]) {
      const x = center + side * (center - shoulder * 1.45);
      rect(ctx, x - 13 * unit, y - 9 * unit, 26 * unit, 34 * unit, '#171f33');
      rect(ctx, x - 2 * unit, y + 3 * unit, 4 * unit, 12 * unit, '#589c99');
    }
  }
  // The service cage comes into view once, then disappears overhead.
  const cageX = center + width * 0.19;
  const cageY = height * (1.55 - 3.1 * progress);
  if (cageY > -110 * unit && cageY < height + 70 * unit) {
    const left = cageX - 39 * unit;
    const top = cageY - 54 * unit;
    rect(ctx, cageX - 3 * unit, 0, 6 * unit, Math.max(0, top), '#1d1c2c');
    rect(ctx, left - 5 * unit, top - 7 * unit, 88 * unit, 103 * unit, '#161724');
    rect(ctx, left, top, 78 * unit, 90 * unit, '#594641');
    rect(ctx, left + 6 * unit, top + 7 * unit, 66 * unit, 73 * unit, '#211e2d');
    for (let bar = 1; bar <= 5; bar++) {
      rect(ctx, left + 12 * bar * unit, top + 6 * unit, 3 * unit, 74 * unit, '#7b6052');
    }
    rect(ctx, cageX - 8 * unit, top + 56 * unit, 4 * unit, 7 * unit, '#ffce84');
    glow(ctx, cageX, top + 58 * unit, 49 * unit, '#f4ab664b');
  }
  glow(ctx, center, height * (1.18 - 0.32 * landing), height * 0.64, '#5dd8ca65');
  ctx.restore();

  for (const side of [-1, 1]) {
    ctx.save();
    // Mirror the cutaway stone along the opposite edge of the shaft.
    if (side === 1) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    rect(ctx, 0, 0, shoulder * 0.72, height, '#141827');
    const rowStart = Math.floor(depth / stoneStep);
    for (let row = rowStart - 1; row <= rowStart + height / stoneStep + 1; row++) {
      const y = row * stoneStep - depth;
      const edge = shoulder * (0.81 + 0.24 * Math.sin(row * 1.67 + side));
      const color = row % 3 === 0 ? '#29293b' : '#212638';
      rect(ctx, 0, y, edge, stoneStep - 2 * unit, color);
      rect(ctx, 0, y, edge, 3 * unit, '#3a3a50');
      rect(ctx, edge - 5 * unit, y + 4 * unit, 5 * unit, stoneStep - 9 * unit, '#424052');
      rect(ctx, edge * 0.43, y + 3 * unit, 3 * unit, stoneStep - 6 * unit, '#171c2c');
      if (row % 4 === 0) {
        const lamp = edge - 18 * unit;
        rect(ctx, lamp - 6 * unit, y + 16 * unit, 12 * unit, 23 * unit, '#121827');
        rect(ctx, lamp - 3 * unit, y + 20 * unit, 6 * unit, 14 * unit, '#bdf5df');
        glow(ctx, lamp, y + 28 * unit, 46 * unit, '#60c6bb52');
      }
    }
    ctx.restore();
  }

  if (landing > 0) {
    const floor = height * (1.12 - 0.33 * landing);
    for (const side of [-1, 1]) {
      const x = center + side * width * 0.22;
      const pillarWidth = 28 * unit;
      const y = floor - 83 * landing * unit;
      rect(ctx, x - pillarWidth, y, pillarWidth * 2, floor - y, '#223039');
      rect(ctx, x - pillarWidth + 5 * unit, y + 5 * unit, 4 * unit, floor - y, '#496b6a');
      glow(ctx, x, y + 14 * unit, 52 * unit, '#9bd3aa70');
      crystal(ctx, x, y + 14 * unit, 4.8 * unit, '#c2e3a5');
    }
    const stone = '#233b42';
    ctx.beginPath();
    ctx.moveTo(shoulder * 0.74, height);
    ctx.lineTo(center - width * 0.27, floor);
    ctx.lineTo(center + width * 0.27, floor);
    ctx.lineTo(width - shoulder * 0.74, height);
    ctx.fillStyle = stone;
    ctx.fill();
    rect(ctx, center - width * 0.27, floor - 2 * unit, width * 0.54, 4 * unit, '#75b3ad');
    for (let i = 1; i <= 6; i++) {
      const y = floor + i ** 2 * 3.8 * unit;
      if (y < height) lineToPoint(ctx, shoulder, y, width - shoulder, y, '#52736c', 2 * unit);
    }
  }

  const climberX = center + (reduced ? 0 : Math.sin(progress * 9) * 34 * unit);
  const climberY = height * (0.33 + 0.22 * progress + 0.21 * landing ** 2);
  const tilt = reduced ? 0 : Math.sin(progress * 11) * 0.38 + 0.12;
  glow(ctx, climberX, climberY - 10 * unit, 90 * unit, '#8ce4e829');
  drawClimber(climberX, climberY, (4.7 + 0.65 * landing) * unit, tilt);

  // Loose masonry crosses the foreground after the climber is drawn.
  const debrisCount = reduced ? 7 : 24;
  for (let i = 0; i < debrisCount; i++) {
    const seed = (i * 0.61803398875) % 1;
    const speed = 0.31 + (i % 5) * 0.14;
    const travel = (((height * seed - depth * speed) % height) + height) % height;
    const x = width * (0.11 + 0.78 * ((i * 37 % 71) / 71));
    const size = (2.5 + (i % 4) * 1.65) * unit;
    ctx.save();
    ctx.translate(x + Math.sin(progress * 6 + i) * 15 * unit, travel);
    ctx.rotate(reduced ? 0 : i + 4 * progress);
    ctx.globalAlpha = 0.46 + 0.09 * (i % 5);
    rect(ctx, -size, -size * 0.45, size * 2, size * 1.5, i % 3 === 0 ? '#806251' : '#39495b');
    rect(ctx, -size, -size * 0.45, size * 1.28, 1.5 * unit, '#91a6ab');
    ctx.restore();
  }

  const edgeShade = ctx.createRadialGradient(center, height * 0.53, height * 0.2, center, height * 0.53, Math.hypot(width, height) * 0.54);
  edgeShade.addColorStop(0, '#06081200');
  edgeShade.addColorStop(1, '#060812e0');
  rect(ctx, 0, 0, width, height, edgeShade);
  if (progress > 0.91) {
    ctx.globalAlpha = 0.83 * ((progress - 0.91) / 0.09) ** 2;
    rect(ctx, 0, 0, width, height, '#080a18');
  }
  ctx.restore();
}

export function drawFork(c,game){
  const {portal, shortcut, time}=game;
  c.save();
  for(const gate of [portal,shortcut]){
    const color=gate.color;
    drawGate(c,gate,time,color);
    script(c,gate.x,gate.y-56,gate.name,color);
    script(c,gate.x,gate.y+65,gate.deal,color);
    if(gate.rule)script(c,gate.x,gate.y+85,gate.rule,'#f2e8cf');
  }
  c.restore();
}
