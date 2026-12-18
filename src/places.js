// Static scenery is painted once per location. Moving light and weather stay live.
let backdrop;
const deskLocations = { archives: [500, 410], records: [820, 180], payroll: [400, 235] };
const alleyLampPosts = [196, 716];
export function placeFor(game) {
  const id=game.town?.id;
  if (id==='empty' && game.errand===2) return 'records';
  return id || 'alley';
}

export function placeFootprints(game) {
  const place = placeFor(game);
  const desk = deskLocations[place];
  if (desk) {
    const [x, y] = desk;
    return [[x - 72, y - 32, x + 72, y + 7]];
  }
  if (place === 'alley' || place === 'first_air') {
    return alleyLampPosts.map(x => [x - 4, 208, x + 11, 218]);
  }
  return [];
}

function paintPlace(c,place,t,live) {
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
  const ink='#211b32', brass='#d99550', cream='#ffe0a2';
  const inside=['archives','payroll','records'].includes(place);
  const night=['payroll','alley','bells','first_air','lampwalk'].includes(place);
  const rain=place==='empty'||place==='records';
  const market=['market','empty','homecoming'].includes(place);
  const tower=place==='bells';
  function glow(x,y,size,color) {
    const g=c.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,color);g.addColorStop(1,'#ffbf6000');
    r(x-size,y-size,size*2,size*2,g);
  }
  function windowPane(x,y,w,h) {
    r(x-6,y-5,w+12,h+11,ink);
    r(x,y,w,h,inside?(night?'#3b5391':rain?'#7092a5':'#ffe4a3'):night?'#ffb65e':'#74abb4');
    r(x+3,y+3,w-6,5,'#fffcdf66');
    r(x+w/2-2,y,4,h,ink);r(x,y+h*.46,w,4,ink);
    r(x-9,y+h+2,w+18,5,brass);
  }
  function shelf(x,y,w,rows) {
    const colors=['#9b4143','#26706e','#c48542','#527490','#704063','#936342'];
    r(x-5,y-5,w+10,rows*25+12,ink);
    for(let j=0;j<rows;j++) {
      const base=y+25*j+21;
      for(let i=0;i<Math.floor(w/9);i++) {
        const h=12+((x+i*7+j*5)%10), a=x+i*9;
        r(a,base-h,7,h,colors[(i*5+j+x)%6]);r(a+1,base-h+3,5,2,'#ffda8e88');
      }
      r(x-3,base,w+6,4,'#995239');
    }
    r(x-8,y-8,w+16,5,brass);
  }
  function runner(x,y,w,h) {
    r(x-6,y-5,w+12,h+12,'#20162477');r(x,y,w,h,'#64233d');
    for(const d of [5,11]){
      c.strokeStyle=d===5?'#e0a861':'#ac4a49';c.lineWidth=2;c.strokeRect(x+d,y+d,w-d*2,h-d*2);
    }
    for(let a=x+10;a<x+w-5;a+=10)for(const b of [y-6,y+h])r(a,b,4,6,'#ddb471');
    for(let i=-2;i<=2;i++){
      c.save();c.translate(x+w/2+i*64,y+h/2);c.rotate(Math.PI/4);
      c.strokeStyle='#da965568';c.strokeRect(-17,-17,34,34);r(-4,-4,8,8,brass);c.restore();
    }
  }
  if(!live) {
    r(0,0,960,580,inside?'#462338':night?'#32334f':'#87685e');
    const palette=inside?['#884a38','#95523c','#9c5c40']:night?['#45405c','#494660','#504961']:['#ba9477','#b68c72','#c59e7f'];
    const w=inside?130:64,h=inside?19:32;
    for(let j=0;j<580/h;j++)for(let i=0;i<=960/w;i++){
      const x=i*w-(j%2)*w/2,y=j*h;
      r(x,y,w-2,h-2,palette[(i+j*j)%3]);r(x,y,w-2,2,'#fff4bf19');
      if((i+j)%3===0)r(x+6,y+h/2,inside?54:13,2,'#3b172421');
    }
    if(inside) {
      r(0,0,960,112,'#392037');r(0,108,960,12,'#29193277');
      for(const x of [14,174,654,814])shelf(x,8,132,4);
      for(const x of [346,462,578])windowPane(x,9,52,78);
      runner(254,226,460,140);
      for(const x of [15,853])for(const y of [158,322])shelf(x,y,90,5);
      r(0,485,960,95,ink);
      for(let x=12;x<960;x+=160)shelf(x,488,137,4);
      if(place!=='archives'){
        for(const x of [235,560]){
          r(x,131,175,66,ink);
          for(let i=0;i<4;i++)for(let j=0;j<3;j++){
            r(x+i*43+2,133+j*21,40,18,'#824836');r(x+i*43+16,139+j*21,12,4,brass);
          }
        }
        r(0,0,960,580,night?'#0a12478c':'#27446055');
      }
      for(const x of [346,462,578]){
        c.fillStyle=night?'#85aaff15':'#ffe39e21';c.beginPath();c.moveTo(x,88);c.lineTo(x+52,88);
        c.lineTo(x-38,389);c.lineTo(x-157,389);c.fill();
      }
      const desk = deskLocations[place];
      const [x,y]=desk;
      r(x-76,y-37,152,46,ink);r(x-72,y-34,144,37,'#ba7344');r(x-70,y-26,140,25,'#753c34');
      r(x-62,y-48,6,20,cream);r(x-68,y-29,18,4,brass);
      glow(x-59,y-50,128,'#ffc25ca0');
    } else {
      if(market || place==='first_air'||place==='alley'){
        for(let i=0;i<6;i++){
          const x=i*160;
          r(x,0,160,104,ink);r(x+5,0,150,96,night?'#533950':['#af5342','#b98156','#64847e'][i%3]);
          for(const a of [25,104])windowPane(x+a,9,30,46);
          if(market){
            for(let j=0;j<10;j++){
              const a=x+j*16;
              r(a,58,16,22+(j%2)*4,j%2?cream:i%2?'#326f65':'#ae363e');
              r(a,76,16,6,'#2b163444');
            }
            r(x+8,93,144,15,'#693432');
            for(let j=0;j<12;j++)r(x+13+j*11,86+j%3*2,9,8,[brass,'#bc4336','#89ae55'][(i+j%2)%3]);
          }
        }
      } else {
        r(0,0,960,102,night?'#392d56':'#84c2ca');
        r(0,52,960,50,night?'#a35a71':'#ffc283');
        for(let i=0;i<32;i++){
          const x=i*30,y=20+(i*37)%48;
          r(x,y,30,100-y,night?'#292344':'#6d6a79');r(x+6,y-7,6,8,ink);
          for(let j=0;j<3;j++)r(x+4+j*8,y+9,4,7,night?cream:'#bd9473');
        }
        r(0,94,960,15,ink);r(0,90,960,4,brass);
        if(tower){
          for(const x of [70,786]){
            r(x,0,104,130,ink);r(x+9,0,86,117,'#713f48');windowPane(x+29,12,46,72);
            r(x-8,110,120,15,brass);
          }
          runner(245,218,470,129);
        }
      }
      r(0,486,960,94,night?'#172540':'#28627a');
      r(0,477,960,12,ink);
      for(let i=0;i<25;i++)r(i*40,454,8,28,ink);
      r(0,453,960,6,'#573346');r(0,451,960,3,brass);
      if(rain)r(0,0,960,580,'#19365b77');
      if(place==='alley')r(0,0,960,580,'#090d3480');
      if (place === 'alley') {
        r(487, 286, 102, 47, '#181425');
        r(491, 290, 94, 38, '#44434e');
        for (let x = 498; x < 581; x += 11) r(x, 291, 4, 33, '#2c263b');
        r(494, 288, 89, 3, '#696477');
        r(529, 319, 18, 5, '#ac8151');
      }
      if(place==='alley'||place==='first_air'){
        for(const x of alleyLampPosts){
          r(x,126,7,90,ink);r(x-10,107,27,33,ink);r(x-5,111,17,22,cream);
          glow(x,125,145,'#ffac5299');
        }
      }
    }
    return;
  }
  if(inside) {
    const [x,y]=place==='archives'?[441,360]:place==='records'?[761,130]:[341,185];
    r(x-2,y-6,5,9+Math.sin(t*9)*2,cream);glow(x,y,33+Math.sin(t*7)*3,'#ffb538aa');
    for(let i=0;i<34;i++)r(210+i*79%455+Math.sin(t+i)*10,96+(i*43+t*9)%285,2,2,'#ffeda377');
  } else {
    for(let i=0;i<90;i++)r((i*71+t*12)%960,492+i*29%86,10+i%5*6,2,i%4?'#8accd94a':'#ffd79077');
    if(market&&!rain)for(let i=0;i<23;i++){
      const y=130+Math.sin(i*.52)*12;
      r(i*42,y,42,2,ink);
      for(let j=0;j<5;j++)r(i*42+10+j*2+Math.sin(t*3+i)*j,y+j*3,20-j*4,3,['#c94342',cream,'#237873'][i%3]);
    }
    if(tower||place==='alley'||place==='lampwalk')for(let i=0;i<35;i++){
      r(i*89%947+Math.sin(t+i)*9,454-(t*13+i*73)%350,3,3,'#ffda827a');
    }
  }
  if(rain)for(let i=0;i<106;i++){
    const x=(1050+i*83-t*54%1050+1050)%1050,y=(i*61+t*370)%580;
    if(!inside || (y<71 && y>8 && x>=346 && x<630 && (x-346)%116<52))r(x,y,2,11,'#d4ecff66');
  }
}

export function drawPlace(ctx,game) {
  const place=placeFor(game);
  ctx.save();ctx.beginPath();ctx.rect(0,0,960,580);ctx.clip();
  if (typeof document!=='undefined' && document.createElement) {
    if(backdrop?.place!==place){
      const layer=document.createElement('canvas');
      layer.width=960;layer.height=580;
      paintPlace(layer.getContext('2d'),place,0,false);
      backdrop={place,layer};
    }
    ctx.drawImage(backdrop.layer,0,0);
  } else paintPlace(ctx,place,0,false);
  paintPlace(ctx,place,game.time,true);
  ctx.restore();
}
