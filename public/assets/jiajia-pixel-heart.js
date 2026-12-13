const width=204,height=112,heartSize=7,speed=82;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const isVertical=dir=>dir==='down'||dir==='up';
export const heartTrialDuration=30;
export const bossHeartLimit=3;
export const heartRounds=[
 {at:0,label:'一 · 迎面换缝'},
 {at:5.4,label:'二 · 斜行墨带'},
 {at:11,label:'三 · 锁位飞笔'},
 {at:16.9,label:'四 · 横竖落闸'},
 {at:22.85,label:'五 · 连环收卷'},
];
const gate=(at,dir,gap,gapSize,drift=0)=>({at,dir,gap,gapSize,drift,type:'gate',lead:.51});
const fan=(at,dir,origin)=>({at,dir,origin,type:'fan',lead:.61});
const beam=(at,axis,lane)=>({at,axis,lane,type:'beam',lead:.59});
const attacks=[
 gate(.85,'right',31,32),gate(1.80,'left',73,32),gate(2.93,'down',112,43),
 gate(4.02,'right',55,34),gate(4.38,'up',122,47),
 gate(5.87,'down',55,47,20),gate(6.99,'up',145,46,-21),
 gate(8.04,'left',82,37,-16),gate(8.80,'right',28,35,18),gate(9.94,'down',113,43),
 fan(11.49,'right',25),fan(12.45,'up',170),fan(13.47,'down',65),
 gate(13.99,'left',70,36),fan(14.72,'right',80),fan(15.58,'down',157),gate(16.14,'left',44,37),
 beam(17.42,'y',48),gate(17.88,'down',125,47),beam(18.52,'x',108),
 beam(19.35,'y',86),gate(19.73,'left',44,35),beam(20.44,'x',64),
 beam(21.27,'x',154),beam(22.03,'y',43),
 gate(23.29,'right',73,38,-11),beam(23.79,'x',83),fan(24.47,'down',155),
 gate(25.11,'up',136,46),beam(25.71,'y',57),gate(26.22,'left',24,35,12),
 fan(26.83,'right',79),beam(27.38,'x',154),gate(27.67,'down',64,43,14),
 gate(28.64,'right',70,35),beam(29.16,'y',27),
].map((wave,id)=>({...wave,id,warnAt:wave.at-wave.lead}));
const alerts=[...attacks].sort((a,b)=>a.warnAt-b.warnAt);
const beamSize=17,beamLife=.25;
const fanSpread=[-.27,0,.27];
const heartSupplies=[{at:8.3,x:33,y:83},{at:19.9,x:174,y:29}];
function heartSupply(heart){
 return heartSupplies.find((supply,id)=>heart.time>=supply.at&&heart.time<supply.at+3.2&&!heart.healsTaken.includes(id));
}
function lanes(wave){
 const size=isVertical(wave.dir)?width:height;
 const result=[];
 for(let n=8;n<size;n+=14){
  if(Math.abs(n-wave.gap)>wave.gapSize/2)result.push(n);
 }
 return result;
}
function source(wave,lane){
 if(wave.dir==='left')return [width+7,lane];
 if(wave.dir==='right')return [-7,lane];
 if(wave.dir==='up')return [lane,height+7];
 return [lane,-7];
}
function warnings(heart){
 return attacks.filter(wave=>wave.at>heart.time&&wave.warnAt<=heart.time+.001).map(wave=>({
  ...wave,progress:clamp(1-(wave.at-heart.time)/wave.lead,0,1),
 }));
}
function spawn(heart,wave){
 if(wave.type==='beam'){
  heart.beams.push({...wave,end:wave.at+beamLife});
  return;
 }
 if(wave.type==='fan'){
  const [x,y]=source(wave,wave.origin);
  const [tx,ty]=heart.aims[wave.id]??[heart.x,heart.y];
  const aim=Math.atan2(ty-y,tx-x);
  for(const offset of fanSpread){
   const angle=aim+offset;
   heart.bolts.push({x,y,vx:166*Math.cos(angle),vy:166*Math.sin(angle),w:8,h:8,ink:'quill'});
  }
  delete heart.aims[wave.id];
  return;
 }
 const v=isVertical(wave.dir),dir=wave.dir==='right'||wave.dir==='down'?1:-1;
 const velocity=wave.at<5.4?144:wave.at<17?150:159;
 for(const lane of lanes(wave)){
  const [x,y]=source(wave,lane);
  heart.bolts.push({x,y,vx:v?wave.drift:dir*velocity,vy:v?dir*velocity:wave.drift,ink:wave.drift?'ribbon':v?'seal':'ink'});
 }
}
export function createHeartTrial(hp=bossHeartLimit){
 return {time:0,round:0,x:width/2,y:height/2,hp,graceUntil:0,bolts:[],beams:[],aims:{},nextRow:0,nextWarning:0,healsTaken:[]};
}
function axisOverlap(a,b,distance){
 if(!distance)return Math.abs(a)<b?[0,Infinity]:[Infinity,-Infinity];
 const left=(-b-a)/distance,right=(b-a)/distance;
 return [Math.min(left,right),Math.max(left,right)];
}
function sweptHit(heart,fromX,fromY,bolt,dt){
 const x=axisOverlap(bolt.x-fromX,(heartSize+(bolt.w??11))/2,bolt.vx*dt-(heart.x-fromX));
 const y=axisOverlap(bolt.y-fromY,(heartSize+(bolt.h??11))/2,bolt.vy*dt-(heart.y-fromY));
 return Math.max(0,x[0],y[0])<Math.min(1,x[1],y[1]);
}
function beamHit(heart,fromX,fromY,beam){
 const from=beam.axis==='x'?fromX:fromY,to=heart[beam.axis];
 const clearance=(beamSize+heartSize)/2;
 return Math.min(from,to)<beam.lane+clearance&&Math.max(from,to)>beam.lane-clearance;
}
export function advanceHeartTrial(heart,input,dt,assisted=false){
 const fromX=heart.x,fromY=heart.y;
 const horizontal=Math.sign(input.direction||0),v=Math.sign(input.vertical||0);
 const velocity=horizontal&&v?speed/Math.SQRT2:speed;
 heart.time+=dt;
 heart.x=clamp(heart.x+horizontal*velocity*dt,heartSize/2,width-heartSize/2);
 heart.y=clamp(heart.y+v*velocity*dt,heartSize/2,height-heartSize/2);
 let cue;
 if(heart.round<heartRounds.length-1&&heart.time>=heartRounds[heart.round+1].at){
  heart.round++;
  cue='heart-round';
 }
 while(alerts[heart.nextWarning]?.warnAt<=heart.time){
  const warning=alerts[heart.nextWarning++];
  if(warning.type==='fan')heart.aims[warning.id]=[heart.x,heart.y];
  cue??=warning.type==='beam'?'heart-beam-warn':'heart-warning';
 }
 while(attacks[heart.nextRow]?.at<=heart.time){
  const wave=attacks[heart.nextRow++];
  spawn(heart,wave);
  if(wave.type==='beam')cue='heart-beam-fire';
 }
 heart.beams=heart.beams.filter(beam=>beam.end>heart.time);
 const canHit=!assisted&&heart.time>=heart.graceUntil;
 let hit=canHit&&heart.beams.some(beam=>beamHit(heart,fromX,fromY,beam));
 for(const bolt of heart.bolts){
  if(canHit&&!hit&&sweptHit(heart,fromX,fromY,bolt,dt)){
   hit=true;bolt.spent=true;
  }
  bolt.x+=bolt.vx*dt;bolt.y+=bolt.vy*dt;
 }
 heart.bolts=heart.bolts.filter(b=>!b.spent&&b.x>=-8&&b.x<=width+8&&b.y>=-8&&b.y<=height+8);
 if(hit){
  heart.hp--;
  heart.graceUntil=heart.time+.46;
  cue='heart-hit';
 }else if(heart.hp>0&&heart.hp<bossHeartLimit){
  const supply=heartSupply(heart);
  if(supply&&Math.abs(heart.x-supply.x)<8&&Math.abs(heart.y-supply.y)<8){
   heart.hp++;
   heart.healsTaken.push(heartSupplies.indexOf(supply));
   cue='boss-heal';
  }
 }
 return {cue,failed:heart.hp<=0,cleared:heart.hp>0&&heart.time>=heartTrialDuration&&heart.bolts.length===0&&heart.beams.length===0};
}
export function heartThreatDistance(heart){
 return Math.min(24,...heart.bolts.map(b=>Math.hypot(b.x+b.vx*.15-heart.x,b.y+b.vy*.15-heart.y)),
  ...heart.beams.map(b=>Math.abs(heart[b.axis]-b.lane)),
  ...attacks.filter(b=>b.type==='beam'&&b.at>=heart.time&&b.at-heart.time<.28).map(b=>Math.abs(heart[b.axis]-b.lane)));
}

function heartPixels(rect,x,y,scale,color){
 const rows=[[1,2,4,2],[0,7],[0,7],[1,5],[2,3],[3,1]];
 for(const [row,spans] of rows.entries()){
  for(let i=0;i<spans.length;i+=2)rect(color,x+(spans[i]-3.5)*scale,y+(row-3)*scale,spans[i+1]*scale,scale);
 }
}
export function drawHealingHeart(rect,x,y){
 heartPixels(rect,x,y,1.65,'#255052');
 heartPixels(rect,x,y,1.15,'#87e1af');
 rect('#fff6cb',x-2,y-1,4,1);
 rect('#fff6cb',x-.5,y-2.5,1,4);
}
export function drawHeartTrial(ctx,rect,view,heart,reduced){
 const x=view.x+(view.width-width)/2,y=view.y+(view.height-height)/2+3;
 rect('#242c41',view.x,view.y,view.width,view.height);
 rect('#30364b',x-6,y-6,width+12,height+12);
 rect('#d1a566',x-2,y-2,width+4,height+4);
 rect('#343b51',x,y,width,height);
 for(let i=0;i<height;i+=14)rect('#3c4257',x,y+i,width,1);
 for(const warning of warnings(heart)){
  const color=warning.progress>.58?'#ffc995':'#a98584';
  if(warning.type==='beam'){
   const longitudinal=warning.axis==='y',extent=longitudinal?width:height;
   for(let n=1;n<extent-3;n+=10){
    if(longitudinal)rect(color,x+n,y+warning.lane-1,5,2);
    else rect(color,x+warning.lane-1,y+n,2,5);
   }
   continue;
  }
  if(warning.type==='fan'){
   const [sx,sy]=source(warning,warning.origin);
   const [tx,ty]=heart.aims[warning.id]??[heart.x,heart.y];
   rect('#b98db9',x+clamp(sx,1,width-7),y+clamp(sy,1,height-7),6,6);
   const angle=Math.atan2(ty-sy,tx-sx),reach=Math.hypot(tx-sx,ty-sy);
   for(const offset of fanSpread){
    for(let i=1;i<8;i++){
     const d=reach*i/8,dx=sx+Math.cos(angle+offset)*d,dy=sy+Math.sin(angle+offset)*d;
     if(dx>1&&dx<width-2&&dy>1&&dy<height-2)rect(offset===0?color:'#aa86ba',x+dx,y+dy,2,2);
    }
   }
   rect('#f4c5d0',x+tx-5,y+ty-1,10,2);
   rect('#f4c5d0',x+tx-1,y+ty-5,2,10);
   continue;
  }
  const length=3+warning.progress*3;
  for(const lane of lanes(warning)){
   if(isVertical(warning.dir))rect(color,x+lane-2,y+(warning.dir==='down'?0:height-length),4,length);
   else rect(color,x+(warning.dir==='right'?0:width-length),y+lane-2,length,4);
  }
 }
 for(const beam of heart.beams){
  const horizontal=beam.axis==='y',half=beamSize/2;
  const bx=horizontal?x:x+beam.lane-half,by=horizontal?y+beam.lane-half:y;
  const w=horizontal?width:beamSize,h=horizontal?beamSize:height;
  rect('#8e3761',bx,by,w,h);
  rect('#f3a0b3',bx+(horizontal?0:3),by+(horizontal?3:0),w-(horizontal?0:6),h-(horizontal?6:0));
  rect('#ffe4ac',bx+(horizontal?0:6),by+(horizontal?6:0),w-(horizontal?0:12),h-(horizontal?12:0));
 }
 for(const bolt of heart.bolts){
  const bx=x+bolt.x,by=y+bolt.y;
  if(bolt.ink==='quill'){
   rect('#4b3164',bx-4,by-4,8,8);
   rect('#d79fdb',bx-3,by-2,6,4);
   rect('#ffddf5',bx-1,by-3,2,6);
   continue;
  }
  const color=bolt.ink==='seal'?'#edae85':bolt.ink==='ribbon'?'#b7a8ef':'#86ced0';
  rect('#202638',bx-5.5,by-4,11,8);
  rect(color,bx-4,by-5.5,8,11);
  rect(color,bx-5,by-4,10,8);
  rect('#fff0be',bx-1.5,by-2,3,3);
 }
 const supply=heart.hp<bossHeartLimit&&heartSupply(heart);
 if(supply)drawHealingHeart(rect,x+supply.x,y+supply.y);
 const flash=heart.time<heart.graceUntil&&(reduced||Math.floor(heart.time*17)%2===0);
 heartPixels(rect,x+heart.x,y+heart.y,1,flash?'#fff2e2':'#f17d9f');
 for(let i=0;i<bossHeartLimit;i++)heartPixels(rect,x+5+i*11,y+height+9,.8,i<heart.hp?'#f17d9f':'#6c667b');
 const filled=Math.min(1,heart.time/heartTrialDuration);
 rect('#655d72',x+53,y+height+8,width-53,2);
 rect('#e4b87f',x+53,y+height+8,(width-53)*filled,2);
 ctx.save();
 ctx.textAlign='center';ctx.fillStyle='#f8dfb9';ctx.font='600 9px system-ui';
 ctx.fillText(heartRounds[heart.round].label,x+width/2,y-11);
 ctx.restore();
}
