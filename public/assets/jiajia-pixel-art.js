const palettes={
 gate:['#c0d7b5','#a6bca1','#759e8c','#547b6d','#efd89c','#4d8170'],
 sakura:['#e9bec3','#d7a5b2','#ae8da7','#816d89','#fce4b0','#97647d'],
 archive:['#43566c','#39475d','#354454','#293846','#edc783','#50847b'],
 tower:['#363c61','#303550','#455065','#24394b','#ffe0a1','#508477'],
};
const tilePalette={
 stone:['#718d77','#324c46','#557264','#a5b6a1'],
 green:['#9fbd86','#264743','#47705d','#bbcb94'],
 loose:['#d8a476','#603e4a','#a57868','#f6c490'],
 plate:['#f4c984','#53364c','#b28068','#ffe3ad'],
 brick:['#f2cb87','#65494a','#ae7455','#ffe4a5'],
 fake:['#bd9881','#573b4b','#89636a','#f7c39a'],
 tower:['#a2b787','#233a41','#456859','#c2d1a2'],
};

function painter(ctx){
 return (color,x,y,w,h)=>{
  ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);
 };
}
function mountains(rect,base,color,shift){
 for(let x=-8;x<320;x+=8){
  const y=base-Math.round((Math.sin(x/32+shift)*15+Math.cos(x/15)*7)/4)*4;
  rect(color,x,y,8,180-y);
 }
}
function roof(rect,x,y,width){
 rect('#233e43',x,y+7,width,4);rect('#436957',x+4,y+3,width-8,5);
 rect('#739780',x+9,y,width-18,4);rect('#aeb48a',x+17,y-3,width-34,3);
 for(let i=4;i<width-4;i+=8)rect('#99ab86',x+i,y+6,4,1);
}
function pavilion(rect,x,y,width){
 rect('#d1aa83',x+5,y+10,width-10,26);
 rect('#a1796a',x+5,y+29,width-10,7);
 for(let i=9;i<width-8;i+=11){
  rect('#4c5d58',x+i,y+15,6,14);
  rect('#75918a',x+i+1,y+16,4,5);
  rect('#e6c59c',x+i+7,y+12,2,18);
 }
 roof(rect,x,y,width);
}
function tree(rect,x,y,pink){
 rect('#705461',x,y+13,4,46);rect('#8a6874',x+3,y+24,2,21);
 const shades=pink?['#b7758e','#ce91a2','#f3bdd0','#ffdccf']:['#486e65','#6c9070','#91ad75','#bcbd83'];
 const tiers=[[-16,10,33,16],[-23,19,46,14],[-12,4,25,13],[-19,15,39,11]];
 tiers.forEach(([a,b,w,h],i)=>rect(shades[i%shades.length],x+a,y+b,w,h));
 rect(shades[1],x-20,y+29,18,6);rect(shades[2],x+8,y+27,12,7);
 for(let i=0;i<12;i++)rect(shades[3],x-18+(i*13)%39,y+12+(i*7)%20,2,2);
}
function backdrop(rect,theme,time,reduced){
 const [sky,haze,far,near,sun,accent]=palettes[theme];
 rect(sky,0,0,320,180);rect(haze,0,57,320,101);
 if(theme==='archive'){
  rect('#313f51',0,31,320,126);
  for(let x=3;x<320;x+=45){
   rect('#465869',x+2,41,39,103);rect('#546478',x+2,44,39,3);
   for(let y=59;y<150;y+=17){
    rect('#2b394a',x+6,y-10,31,14);
    for(let k=0;k<6;k++)rect(['#687875','#92756f','#705f76'][k%3],x+8+k*4,y-8+(k*3)%4,3,10-(k*3)%4);
    rect('#5c6570',x+5,y+3,33,2);
   }
  }
  for(const x of [30,106,254]){rect('#87785d',x,31,2,14);rect('#b39465',x-4,43,10,6);rect('#e7ba77',x-3,44,8,3)}
  return;
 }
 rect(sun,244,23,31,26);rect(sun,249,19,21,34);
 rect(haze,243,44,34,2);rect(haze,253,48,23,1);
 for(let i=0;i<4;i++){
  const x=(37+i*75),y=20+(i*17)%26;
  rect(theme==='tower'?'#77768d':'#e3dcc6',x,y,25+i*4,2);
  rect(theme==='tower'?'#77768d':'#e3dcc6',x+6,y-3,12+i*4,3);
 }
 mountains(rect,119,far,0);mountains(rect,146,near,2);
 if(theme==='gate'){
  pavilion(rect,27,64,93);pavilion(rect,117,94,62);tree(rect,43,98,false);tree(rect,264,95,false);
 }else if(theme==='sakura'){
  pavilion(rect,190,71,75);tree(rect,46,76,true);tree(rect,94,92,true);tree(rect,278,80,true);
 }else{
  for(let row=0;row<4;row++){
   const width=91-row*15,y=135-row*26;
   rect('#4a5966',210-width/2,y-15,width,19);
   roof(rect,203-width/2,y,width+14);
   rect('#938772',205,y-14,10,7);rect('#d6ab79',208,y-13,4,5);
  }
 }
 for(let i=0;i<17;i++){
  const offset=reduced?0:time*(theme==='sakura'?8:2);
  rect(theme==='sakura'?'#f4b8ca':accent,(i*59+offset)%318,11+(i*23+offset*.28)%125,i%3===0?2:1,1);
 }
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
 if(kind==='plate'||kind==='brick'){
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
function portal(rect,box,falseDoor=false){
 const {x,y,w,h}=box;
 const shadow=falseDoor?'#60364d':'#263d46';
 const frame=falseDoor?'#eb937a':'#f5d89b';
 rect(shadow,x,y+3,w,h-3);rect(frame,x+2,y+1,w-4,h-1);rect(shadow,x+4,y+5,w-8,h-5);
 rect(frame,x+7,y-2,w-14,3);rect(frame,x+4,y+9,w-8,1);
 rect(falseDoor?'#946475':'#76bab0',x+5,y+10,w-10,h-12);
 rect('#fff0b1',x+w-7,y+15,2,2);
}
function sign(rect,{x,y,color,up}){
 const ink={gold:'#e0bc76',red:'#e89a85',blue:'#a3ddd0'}[color];
 rect('#3b4549',x+5,y-10,2,11);rect('#263943',x,y-17,13,10);
 rect(ink,x+1,y-16,11,8);
 if(up){rect('#263943',x+5,y-14,3,6);rect('#263943',x+4,y-13,5,2)}
 else{rect('#263943',x+3,y-13,6,2);rect('#263943',x+8,y-14,2,4)}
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
 ctx.imageSmoothingEnabled=false;
 backdrop(rect,scene.theme,time,reduced);
 for(const box of scene.platforms)tiles(rect,box);
 for(const item of scene.signs)sign(rect,item);
 for(const trap of run?.traps||scene.traps){
  const started=trap.remaining!=null;
  if(trap.type==='collapse'){
   if(!started||trap.remaining>0)tiles(rect,trap.box,started?1-trap.remaining/trap.delay:.0);
   else if(trap.remaining>-.18&&!reduced){
    for(let i=0;i<trap.box.w;i+=10)rect('#b7896c',trap.box.x+i,trap.box.y+10-trap.remaining*110,6,3);
   }
  }else if(trap.type==='fall'){
   const y=trap.y??trap.box.y,{x,w,h}=trap.box;
   if(started&&trap.remaining>0)rect('#9f5760',x-2,trap.end+h-2,w+4,2);
   rect('#324654',x+2,y,w-4,h);rect('#b57670',x,y+3,w,h-5);rect('#f2c488',x+2,y+4,w-4,2);
  }else if(started){
   const {x,y,w,h}=trap.box;
   if(trap.remaining>0)rect('#a95259',x,y+h-2,w,2);
   else if(trap.remaining>-.72)for(let i=0;i<w;i+=5){
    rect('#aa4359',x+i,y+5,4,h-5);rect('#f38e81',x+i+1,y+2,2,h-4);
   }
  }
 }
 for(const box of scene.hidden)if(run?.revealed.has(box.id))tiles(rect,box);
 if(scene.falseDoor&&!run?.traps.find(t=>t.id==='false-door'&&t.remaining<=0&&t.remaining!==null))portal(rect,scene.falseDoor,true);
 portal(rect,scene.exit);
 if(run){
  const p=run.player;
  const pose=run.phase==='dead'?'hurt':run.phase==='won'?'win':!p.grounded?(p.vy<0?'jump':'fall'):run.direction?'run':'idle';
  if(p.y<173)jiajia(rect,p,pose,reduced?0:time);
 }else jiajia(rect,{x:scene.start[0],y:143,w:12,h:17,facing:1},'idle',0);
}
