import {drawHeartTrial} from './jiajia-pixel-heart.js?v=foreman-gravity-16';
import {drawTroll,drawDarkness} from './jiajia-pixel-fifty-art.js?v=foreman-gravity-16';
import {drawHellFlag} from './jiajia-pixel-hell-art.js?v=foreman-gravity-16';
import {cameraFor,isWorldFlipped,detailTile,drawCampus,drawCharacter,drawProp,drawCheckpointFlag} from './jiajia-pixel-detail.js?v=roof-door-1';
import {visibleHidden} from './jiajia-pixel-fifty.js?v=foreman-gravity-16';
import {actionSolids,actionVisuals} from './jiajia-pixel-remaster.js?v=soft-footsteps-1';
import {puzzleSolids,drawPuzzle} from './jiajia-pixel-puzzles.js?v=soft-footsteps-1';
import {deviceView,worldFrame} from './jiajia-pixel-world.js?v=foreman-gravity-16';

const palettes={
 training:['#294741','#34534a'],
 gate:['#2b414c','#344f58'],
 sakura:['#453947','#504250'],
 archive:['#303a4a','#3a4657'],
 tower:['#292d46','#323851'],
 study:['#313a50','#3b4659'],notice:['#33443a','#40574a'],
 terrace:['#493747','#584354'],service:['#293e47','#344c55'],
 belt:['#293d45','#34505a'],rain:['#354055','#424d63'],
 stamps:['#44384a','#564761'],clock:['#32334c','#40415e'],
 sweep:['#354339','#435145'],final:['#2d384a','#3c4b60'],
};
const tilePalette={
 stone:['#b7d5a0','#273c37','#557161','#d0e5b4'],
 green:['#b7d5a0','#273c37','#557161','#d0e5b4'],
 brick:['#f2cb87','#65494a','#ae7455','#ffe4a5'],
 tower:['#b7d5a0','#273c37','#557161','#d0e5b4'],
};

function painter(ctx,view){
 return (color,x,y,w,h)=>{
  if(view&&(x+w<view.x||x>view.x+view.width||y+h<view.y||y>view.y+view.height))return;
  const m=ctx.getTransform(),px=Math.round(x*m.a+m.e),py=Math.round(y*m.d+m.f);ctx.fillStyle=color;ctx.fillRect((px-m.e)/m.a,(py-m.f)/m.d,(Math.round((x+w)*m.a+m.e)-px)/m.a,(Math.round((y+h)*m.d+m.f)-py)/m.d);
 };
}

function archive(rect,v,phase,time){
 const {x,y,width:w,height:h}=v;
 const [sky,wall,trim,glow]=[['#443348','#392a40','#73505a','#d59969'],['#515379','#373d61','#6f7394','#a1bcd1'],['#302442','#241d39','#5b375f','#b45c77']][phase-1];
 rect(sky,x,y,w,h);
 for(let i=Math.floor(x/66)*66;i<x+w;i+=66){
  rect(wall,i,y,5,h);
  rect(trim,i+1,y,1,h);
  for(let row=0;row<5;row++){
   const top=155-row*32;
   if(phase===2&&row>0)continue;
   rect(wall,i+5,top,61,3);
   for(let k=0;k<10;k++){
    const height=8+((i+k*7+row*3)%11);
    rect(k%3?wall:trim,i+7+k*6,top-height,5,height);
    rect(sky,i+8+k*6,top-height+3,3,1);
   }
  }
  rect(trim,i-3,24,11,14);rect(glow,i-2,26,9,9);
  rect(wall,i+2,26,1,9);
 }
 const cx=x+w/2,cy=y+62;
 for(let j=0;j<96;j++){
  const a=j*Math.PI/48+time*.06;
  const r=j%4?41:39;
  rect(trim,cx+Math.round(Math.cos(a)*r),cy+Math.round(Math.sin(a)*r),2,2);
 }
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6;
  rect(glow,cx+Math.round(Math.cos(a)*34),cy+Math.round(Math.sin(a)*34),2,2);
 }
 for(const a of [time*.09,time*.45])for(let j=0;j<24;j++)rect(wall,cx+Math.round(Math.sin(a)*j),cy-Math.round(Math.cos(a)*j),2,2);
}
function backdrop(rect,theme,view,scene){drawCampus(rect,scene,view,scene._time||0)}
function contiguousTerrain(boxes){
 const merged=[];
 for(const box of [...boxes].sort((a,b)=>a.y-b.y||a.x-b.x)){
  const previous=merged.at(-1);
  if(previous&&previous.x+previous.w===box.x&&previous.y===box.y&&previous.h===box.h&&previous.kind===box.kind&&previous.belt===box.belt){
   previous.w+=box.w;
  }else merged.push({...box});
 }
 return merged;
}
function tiles(rect,box,crack=0){detailTile(rect,box,crack)}
function portal(rect,box){
 const {x,y,w,h}=box;
 const shadow='#263d46';
 const frame='#f5d89b';
 rect(shadow,x,y+3,w,h-3);rect(frame,x+2,y+1,w-4,h-1);rect(shadow,x+4,y+5,w-8,h-5);
 rect(frame,x+7,y-2,w-14,3);rect(frame,x+4,y+9,w-8,1);
 rect('#76bab0',x+5,y+10,w-10,h-12);
 rect('#fff0b1',x+w-7,y+15,2,2);
}
function sign(rect,{x,y,color,up,symbol,direction}){
 const ink={gold:'#e0bc76',red:'#e89a85',blue:'#a3ddd0'}[color];
 rect('#3b4549',x+5,y-10,2,11);rect('#263943',x,y-17,13,10);
 rect(ink,x+1,y-16,11,8);
 if(symbol==='wrench'){rect('#263943',x+3,y-14,6,3);rect('#263943',x+6,y-14,2,5);rect(ink,x+4,y-14,2,1)}
 else if(up){rect('#263943',x+5,y-14,3,6);rect('#263943',x+4,y-13,5,2)}
 else if(direction==='left'){rect('#263943',x+4,y-13,6,2);rect('#263943',x+3,y-14,2,4)}
 else{rect('#263943',x+3,y-13,6,2);rect('#263943',x+8,y-14,2,4)}
}
function spikes(rect,box){
 const {x,y,w,h}=box;
 for(let i=0;i<w;i+=5){
  rect('#ae4e62',x+i,y+3,Math.min(4,w-i),h-3);
  if(w-i>1)rect('#ffb299',x+i+1,y,Math.min(2,w-i-1),h-1);
 }
}
function drawDevice(ctx,rect,device){
 if(device.visible===false)return;
 const {type,box}=device;
 if(type==='sweep'){for(const spike of device.spikes)if(spike.warning)rect('#efb480',spike.x,spike.y+spike.h-2,spike.w,2);else spikes(rect,spike);return}
 const {x,y,w,h}=box;
 if(type==='cycle'||type==='gate'){
  rect('#83969b',x,y,w,4);
  if(!device.open){
   for(let i=2;i<w;i+=4)rect(type==='cycle'?'#e09c84':'#8fc3b7',x+i,y+4,2,h-4);
  }
  if(type==='cycle'){
   for(let i=0;i<3;i++)rect(device.open?'#a8e6a0':i<device.lamps?'#f1b98f':'#514b5b',x+i*5,y-7,3,4);
  }else rect(device.invert?'#ebb676':'#9bdbd9',x-2,y-5,w+4,3);
 }else if(type==='hatch'&&!device.offscreen){
  portal(rect,box);
  if(!device.open)rect('#3a4f54',x+5,y+10,w-10,h-12);
  sign(rect,{x:x+2,y:y-1,color:'blue',symbol:'wrench'});
 }else if(type==='lift'&&device.visible){
  rect('#516c77',x+w/2,device.top,2,device.bottom-device.top+4);
  tiles(rect,box);
 }else if(type==='stamp'){
  const color=device.value?'#8fd8cf':'#f1bd83';
  rect(color,x,y,w,h);rect(color,x+w/2-2,y-3,4,3);
 }else if(type==='dash'&&device.visible){
  rect('#f1bf91',x,y,w,h);rect('#964d62',x+3,y+4,w-6,3);rect('#964d62',x+3,y+9,w-8,2);
 }else if(type==='pendulum'){
  ctx.beginPath();
  ctx.moveTo(...device.anchor);ctx.lineTo(x+w/2,y+h/2);
  ctx.strokeStyle='#a9aaa9';ctx.lineWidth=2;ctx.stroke();
  rect('#d89977',x,y,w,h);rect('#f4c190',x+2,y+2,w-4,3);rect('#a05d69',x+3,y+h-3,w-6,2);
 }else if(type==='static')spikes(rect,box);
}
const hair='#29263c',hairLight='#4f4969',face='#f3c29d',cream='#f2e4bf',green='#4c8069',gold='#efbd67',rose='#d48683';
function jiajia(ctx,rect,p,pose,time){drawCharacter(rect,p,pose,time,ctx)}
export function drawWorld(ctx,scene,run,reduced,view=cameraFor(scene,run),gait){
 const rect=painter(ctx,scene.hell?view:null),time=run?.sceneTime||0;scene._time=reduced?0:time;
 const p=run?.player;
 const {x,y}=view;
 ctx.save();
 if(isWorldFlipped(scene,run)){ctx.translate(ctx.canvas.width,ctx.canvas.height);ctx.rotate(Math.PI)}
 ctx.scale(ctx.canvas.width/view.width,ctx.canvas.height/view.height);
 ctx.translate(-x,-y);
 ctx.imageSmoothingEnabled=false;
 if(run?.troll?.combat?.heart){drawHeartTrial(ctx,rect,view,run.troll.combat.heart,reduced);ctx.restore();return;}
 if(run?.troll?.combat?.boss?.form&&run.troll.combat.boss.hp)archive(rect,view,run.troll.combat.boss.phase,scene._time);else backdrop(rect,scene.theme,view,scene);
 const traps=run?.traps||scene.traps;
 const falseFloors=traps.filter(trap=>trap.type==='vanish'&&trap.remaining==null).map(trap=>trap.box);
 const terrain=[...scene.platforms,...falseFloors];
 const visible=scene.hell?terrain.filter(b=>b.x+b.w>=view.x&&b.x<=view.x+view.width):terrain;
 for(const box of contiguousTerrain(visible))tiles(rect,box);
 for(const box of scene.platforms)if(box.belt){
  const phase=reduced?0:((Math.floor(time*box.belt)%9)+9)%9;
  for(let i=phase+4;i<box.w-4;i+=9)rect('#c9db9c',box.x+i,box.y+5,3,2);
 }
 for(const item of scene.signs){
  if(!item.when)sign(rect,item);
  else if(run?.flags.has(item.when))sign(rect,{...item,color:'blue'});
  else sign(rect,{...item,direction:'right'});
 }
 for(const point of scene.checkpoints||[]){
  const [x,y]=point.start;
  if(scene.hell)drawHellFlag(rect,x,y,run?.checkpoint?.id===point.id);
  else drawCheckpointFlag(rect,x,y,run?.checkpoint?.id===point.id);
 }
 if(run)for(const device of scene.devices||[])drawDevice(ctx,rect,deviceView(device,run));
 for(const trap of traps){
  const started=trap.remaining!=null;
  if(trap.type==='collapse'){
   if(!started||trap.remaining>0)tiles(rect,trap.box,started?1-trap.remaining/trap.delay:.0);
   else if(trap.remaining>-.18&&!reduced){
    for(let i=0;i<trap.box.w;i+=10)rect('#b7896c',trap.box.x+i,trap.box.y+10-trap.remaining*110,6,3);
   }
  }else if(trap.type==='fall'){
   const y=trap.y??trap.box.y,{x,w,h}=trap.box;
   if(started&&trap.remaining>0){
    rect('#e69683',x,trap.end+h-2,w,2);
   }
   drawProp(rect,{type:'weight',x,y,w,h},time);
   if(trap.feint&&trap.fallStep===1&&trap.remaining===null)rect('#d9847f',x+2,y,w-4,2);
  }else if(trap.type==='spike'&&started){
   const {x,y,w,h}=trap.box;
   if(trap.remaining>0&&trap.remaining<.20)rect('#a95259',x,y+h-2,w,2);
   else if(trap.remaining<=0&&trap.remaining>-.72)for(let i=0;i<w;i+=5){
    rect('#aa4359',x+i,y+5,4,h-5);rect('#f38e81',x+i+1,y+2,2,h-4);
   }
  }
 }
 for(const box of scene.hidden)if(visibleHidden(scene,run,box))tiles(rect,box);
 if(scene.falseDoor&&traps.some(t=>t.id===(scene.falseDoorTrap||'false-door')&&t.remaining==null))portal(rect,scene.falseDoor);
 if(scene.decoy)portal(rect,scene.decoy);
 if(!scene.troll)portal(rect,scene.exit);
 if(scene.troll&&run)drawTroll(ctx,rect,scene,run,tiles,portal,reduced);
 if(scene.remastered&&run){for(const box of actionSolids(run,scene))tiles(rect,box,box.crack||0);for(const object of actionVisuals(run,scene)){if(object.type==='ghost'){ctx.save();ctx.globalAlpha=.38;drawCharacter(rect,{...object,facing:1},'idle',0,ctx);ctx.restore()}else drawProp(rect,object,reduced?0:time)}}
 else if(scene.puzzle&&run){for(const box of puzzleSolids(run,scene))tiles(rect,box)}
 if(run){
  const p=run.player;
  const pose=run.phase==='dead'?'hurt':run.phase==='won'?'win':!p.grounded?(p.vy<0?'jump':'fall'):gait?.moving&&!reduced?'run':'idle';
  jiajia(ctx,rect,p,pose,pose==='run'?gait.phase:reduced?0:time);
 }else jiajia(ctx,rect,{x:scene.start[0],y:143,w:12,h:17,facing:1},'idle',0);
 drawDarkness(ctx,scene,run,view);
 ctx.restore();
}
