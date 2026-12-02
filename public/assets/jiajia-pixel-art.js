import {deviceView,fallStrikeBox,worldFrame} from './jiajia-pixel-world.js';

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

function painter(ctx){
 return (color,x,y,w,h)=>{
  ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);
 };
}
function backdrop(rect,theme,view){
 const [sky,lower]=palettes[theme];
 rect(sky,view.x,view.y,worldFrame.width,worldFrame.height);
 rect(lower,view.x,148,worldFrame.width,Math.max(0,view.y+worldFrame.height-148));
}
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
function tiles(rect,box,crack=0){
 const {x,y,w,h,kind}=box;
 const [top,dark,fill,light]=tilePalette[kind];
 rect(dark,x,y,w,h);rect(fill,x,y+3,w,Math.max(0,h-3));rect(top,x,y,w,3);
 for(let i=0;i<w;i+=16){
  if(w-i>3)rect(light,x+i+2,y+1,Math.min(8,w-i-3),1);
  if(i>0)rect(dark,x+i,y+4,1,Math.max(0,h-4));
  if(h>=14)rect(dark,x+i,y+11,Math.min(15,w-i),1);
 }
 if(kind==='brick'){
  const middle=x+Math.round(w/2);
  rect(light,middle-4,y+4,8,1);rect(light,middle-2,y+5,4,3);
 }
 if(crack>0){
  for(let i=0;i<w-6;i+=9){
   rect(dark,x+i+4,y+1,1,4);rect(dark,x+i+5,y+4,3,1);
   if(crack>.5)rect(dark,x+i+8,y+5,1,4);
  }
 }
}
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
function jiajia(rect,p,pose,time){
 const frame=Math.floor(time*12)%2,flip=p.facing<0;
 const x=Math.round(p.x+p.w/2)-12,y=Math.round(p.y+p.h)-24;
 const ink=(color,px,py,w,h)=>rect(color,x+(flip?24-px-w:px),y+py,w,h);
 const stride=pose==='run'&&frame===0;
 ink(hair,6,2,10,5);ink(hairLight,9,1,6,4);ink(green,7,5,9,2);
 ink(hair,4,6,15,11);ink(hairLight,5,6,11,3);ink(hairLight,7,9,4,3);
 ink(gold,2,7,8,2);ink(gold,2,6,3,4);ink(rose,3,9,2,4);
 ink(face,9,10,10,6);ink(face,11,15,6,2);ink(hair,9,9,5,2);ink(hair,14,8,4,2);
 if(pose==='hurt'){ink('#9d4657',13,12,2,1);ink('#9d4657',17,12,2,1);ink('#813c54',15,15,2,1)}
 else if(pose==='win'||(pose==='idle'&&time%3.5>3.39)){
  ink('#4c3032',13,12,2,1);ink('#4c3032',17,12,2,1);ink(rose,15,15,2,1);
 }else{
  ink('#4c3032',13,11,2,3);ink('#4c3032',17,11,1,3);ink(rose,10,14,2,1);ink(rose,15,15,2,pose==='fall'?2:1);
 }
 ink(hair,6,17,12,6);ink(green,8,16,8,6);ink(cream,7,17,4,4);ink(cream,13,17,4,3);
 ink(cream,8,22,3,1);ink(cream,14,22,3,1);ink(hair,7-(stride?1:0),23,4,1);ink(hair,14+(stride?1:0),23,4,1);
 const raised=pose==='jump'||pose==='win';
 const scrollY=raised?13:pose==='fall'?16:17;
 ink(rose,11,19,2,3);ink('#795448',17,scrollY,5,5);ink(gold,18,scrollY+1,3,4);
 ink(face,16,scrollY+2,2,2);
}
export function drawWorld(ctx,scene,run,reduced){
 const rect=painter(ctx),time=run?.sceneTime||0;
 const p=run?.player;
 const right=scene.right?scene.right-worldFrame.width:worldFrame.x;
 const playerX=p?.x||0;
 let cameraX=playerX-worldFrame.width/2+6;
 if(scene.lookAcross&&!run?.flags.has('entered')){
  const {from,to}=scene.lookAcross;
  cameraX=worldFrame.x+(right-worldFrame.x)*(playerX-from)/(to-from);
 }
 const x=Math.round(Math.max(worldFrame.x,Math.min(right,cameraX)));
 const y=Math.round(Math.max(worldFrame.y,Math.min((scene.bottom||180)-worldFrame.height,(p?.y||0)-122)));
 ctx.save();
 ctx.translate(-x,-y);
 ctx.imageSmoothingEnabled=false;
 backdrop(rect,scene.theme,{x,y});
 const traps=run?.traps||scene.traps;
 const falseFloors=traps.filter(trap=>trap.type==='vanish'&&trap.remaining==null).map(trap=>trap.box);
 for(const box of contiguousTerrain([...scene.platforms,...falseFloors]))tiles(rect,box);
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
  rect(run?.checkpoint?.id===point.id?'#eee3a2':'#80bda9',x,y-17,3,17);
  rect('#bedfc1',x+3,y-17,7,5);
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
    const reach=trap.fallStep>0?trap.feint.reach:0;
    rect('#e69683',x-reach-2,trap.end+h-2,w+reach+4,2);
   }
   const strike=fallStrikeBox(trap);
   if(strike){
    rect('rgba(223,114,129,.29)',strike.x,strike.y,strike.w,strike.h);
    rect('#e09583',strike.x,strike.y,1,strike.h);
   }
   rect('#324654',x+2,y,w-4,h);rect('#b57670',x,y+3,w,h-5);rect('#f2c488',x+2,y+4,w-4,2);
   if(trap.feint&&trap.fallStep===1&&trap.remaining===null)rect('#d9847f',x+2,y,w-4,2);
  }else if(trap.type==='spike'&&started){
   const {x,y,w,h}=trap.box;
   if(trap.remaining>0&&trap.remaining<.20)rect('#a95259',x,y+h-2,w,2);
   else if(trap.remaining<=0&&trap.remaining>-.72)for(let i=0;i<w;i+=5){
    rect('#aa4359',x+i,y+5,4,h-5);rect('#f38e81',x+i+1,y+2,2,h-4);
   }
  }
 }
 for(const box of scene.hidden)if(run?.revealed.has(box.id))tiles(rect,box);
 if(scene.falseDoor&&traps.some(t=>t.id===(scene.falseDoorTrap||'false-door')&&t.remaining==null))portal(rect,scene.falseDoor);
 if(scene.decoy)portal(rect,scene.decoy);
 portal(rect,scene.exit);
 if(run){
  const p=run.player;
  const pose=run.phase==='dead'?'hurt':run.phase==='won'?'win':!p.grounded?(p.vy<0?'jump':'fall'):run.direction?'run':'idle';
  if(p.y<y+worldFrame.height-7)jiajia(rect,p,pose,reduced?0:time);
 }else jiajia(rect,{x:scene.start[0],y:143,w:12,h:17,facing:1},'idle',0);
 ctx.restore();
}
