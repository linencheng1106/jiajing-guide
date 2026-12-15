import {drawSkyCloud,drawCheckpointFlag} from './jiajia-pixel-detail.js?v=roof-door-1';
import {questionBlock,animatedDoor} from './jiajia-pixel-props.js?v=soft-footsteps-1';
import {trollSolids,trollHazards,bushBodies,leverBodies} from './jiajia-pixel-fifty.js?v=foreman-gravity-16';
import {combatBlade,tutorialTarget,trainingReceiver,hellDashActive,bossParryCue,bossSweepEnd} from './jiajia-pixel-combat.js?v=foreman-gravity-16';
import {drawHellHazard,drawHellMushroom,drawHellFlag,drawHellLever,drawHellHardware,drawHellDoor,drawScrollBoss} from './jiajia-pixel-hell-art.js?v=foreman-gravity-16';
import {drawSprite} from './jiajia-pixel-character.js?v=soft-footsteps-1';
import {drawHealingHeart} from './jiajia-pixel-heart.js?v=foreman-gravity-16';
import {foremanMoves,foremanSweepPoints,foremanBoards,foremanArena} from './jiajia-pixel-foreman.js?v=foreman-3';
function drawArmour(rect,m,charging=false){
 if(m.kind==='helmet'){
  rect(m.hp===1?'#b07876':'#59677d',m.x-1,m.y-3,m.w+2,7);
  rect('#c6d4e4',m.x+4,m.y-4,m.w-8,3);
  if(m.hp<3)rect('#302e45',m.x+8,m.y-3,2,4);
  if(m.hp===1)rect('#302e45',m.x+11,m.y-1,2,4);
 }else if(m.kind==='bubble-cloud'){
  rect('#e7e4fa',m.x-2,m.y+2,m.w+4,5);
  rect('#f9f2fb',m.x+2,m.y-3,m.w-4,7);
  rect('#6d567f',m.x+6,m.y+3,2,2);rect('#6d567f',m.x+11,m.y+3,2,2);
  rect('#5e435c',m.x+1,m.y+9,m.w-4,3);
  rect(charging?'#fff0a8':'#ae8679',m.x+1,m.y+9,4,1);
  if(charging)rect('#dfac63',m.x-3,m.y+9,2,2);
 }else if(m.kind==='hat'){
  rect('#a65979',m.x+5,m.y-4,m.w-10,4);rect('#f8c0a6',m.x+3,m.y-1,m.w-6,2);
 }else if(m.kind==='shell')rect('#776b9b',m.x+(m.vx>0?m.w-4:0),m.y+2,4,m.h-3);
 else if(m.kind==='roller')rect('#e7ad68',m.x+2,m.y+1,m.w-4,3);
}
function drawHellSlash(ctx,blade){
 const {x,y,w,h,dir,facing,ready,progress,fade}=blade;
 // Each slash shares the same curved blade, rotated and scaled to its actual reach.
 const point=(angle,radius)=>{
  const depth=Math.cos(angle)*radius;
  const side=Math.sin(angle)*radius;
  const u=(side+1)/2;
  const px=dir==='up'||dir==='down'?x+w*u:facing>0?x+w*depth:x+w*(1-depth);
  const py=dir==='up'?y+h*(1-depth):dir==='down'?y+h*depth:y+h*u;
  return [Math.round(px*2)/2,Math.round(py*2)/2];
 };
 const band=(from,to,outer,inner,ink)=>{
  ctx.beginPath();
  for(let i=0;i<=9;i++){
   const t=i/9,p=point(from+(to-from)*t,outer(t));
   if(i===0)ctx.moveTo(...p);else ctx.lineTo(...p);
  }
  for(let i=9;i>=0;i--){
   const t=i/9;
   ctx.lineTo(...point(from+(to-from)*t,inner(t)));
  }
  ctx.closePath();ctx.fillStyle=ink;ctx.fill();
 };
 ctx.save();
 if(!ready&&!fade){
  ctx.globalAlpha=.42+progress*.18;
  band(-1.19,-.64,()=>.57,t=>.57-Math.sin(Math.PI*t)*.14,'#387c76');
 }else{
  const tip=-.26+progress*1.66;
  const start=Math.max(-1.34,tip-1.75);
  const lobe=t=>Math.sin(Math.PI*t);
  ctx.globalAlpha=(1-progress*.34)*(1-fade);
  band(start,tip,t=>.88+.11*lobe(t),t=>.88-.43*lobe(t),'#346f69');
  band(start+.13,tip,t=>.87+.115*lobe(t),t=>.87-.29*lobe(t),'#a7ead9');
  band(start+.29,tip,t=>.89+.11*lobe(t),t=>.89-.135*lobe(t),'#fff3d7');
 }
 ctx.restore();
}
function drawHellCombat(ctx,rect,run,reduced){
 const blade=combatBlade(run,true),t=run.troll,b=t.combat.boss;
 if(hellDashActive(run)){
  const {x,y,w,h}=run.player,d=t.combat.dash.direction;
  const tail=d>0?x:x+w;
  rect('#458c89',tail-(d>0?15:0),y+h*.32,15,2);
  rect('#bbf2e4',tail-(d>0?12:0),y+h*.55,12,2);
  rect('#f8f4d7',tail-(d>0?8:0),y+h*.75,8,1);
 }
 if(blade)drawHellSlash(ctx,blade);
 const practice=tutorialTarget(run);
 if(practice){rect('#83c6ac',practice.x,practice.y,practice.w,practice.h);drawArmour(rect,practice);rect('#273d52',practice.x+4,practice.y+6,3,3);}
 const receiver=trainingReceiver(run);
 if(receiver){
  rect('#61466f',receiver.x,receiver.y,receiver.w,receiver.h);
  rect('#f6d796',receiver.x+2,receiver.y+2,receiver.w-4,receiver.h-4);
  rect('#87465a',receiver.x+4,receiver.y+5,4,4);
 }
 if(!b?.hp)return;
 const supply=t.combat.healPickup;
 if(supply)drawHealingHeart(rect,supply.x+supply.w/2,supply.y+supply.h/2);
 for(const bolt of t.combat.bolts){
  if(bolt.warning>0&&bolt.vy>100){
   rect('#835879',bolt.x-2,158,bolt.w+4,2);
   rect('#ffd991',bolt.x,155,bolt.w,2);
  }
 }
 if(b.mode==='windup'&&(b.move==='sweep'||foremanMoves[b.move]?.pose==='sweep')){
  const end=bossSweepEnd(b),left=Math.min(b.x,end),right=Math.max(b.x,end)+b.w;
  const facing=b.facing??-1;
  rect('#efb36d',left,158,right-left,2);
  for(let x=left+5;x+5<right;x+=13){
   rect('#8f5673',x+2,155,3,2);
   rect('#fff0ba',x+(facing>0?5:0),156,2,2);
  }
 }
 if(b.form&&foremanMoves[b.move]?.pose==='sweep'&&b.mode==='attack'&&b.age>.59&&b.age<.73){
  const [from,to]=foremanSweepPoints(b);
  rect('#f2ae79',Math.min(from,to),156,Math.abs(from-to)+b.w,3);
 }
 if(b.form&&b.mode==='windup'&&foremanMoves[b.move]?.pose==='dive'){
  const end=Math.max(foremanArena.sweepMin,Math.min(foremanArena.sweepMax,b.target??run.player.x));
  const steps=Math.max(6,Math.ceil(Math.abs(end-b.x)/7));
  for(let i=1;i<=steps;i++){
   const part=i/steps;
   rect('#e9a576',b.x+b.w/2+(end-b.x)*part,b.y+18+(b.phase===3?125-b.y:109-b.y)*part,3,2);
  }
 }
 if(b.form&&b.mode==='windup'&&foremanMoves[b.move]?.events.some(([,kind])=>kind==='rewrite')){
  const affected=b.turn%2?[1,3]:[2,4];
  for(const [index,board] of foremanBoards(b,run.sceneTime).entries()){
   if(affected.includes(index))for(let i=4;i<board.w-5;i+=12)rect('#df8f88',board.x+i,board.y-6,6,2);
  }
 }
 drawScrollBoss(rect,b,reduced);
 const cue=bossParryCue(b);
 if(cue)drawHellHazard(rect,cue);
}
export function drawTroll(ctx,rect,s,r,tile,portal,reduced=false){
 const t=r?.troll;if(!t)return;
 const text=(label,b,color='#234d48')=>{ctx.save();ctx.font='600 5px system-ui';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(label,b.x+b.w/2,b.y+b.h/2+2,b.w-3);ctx.restore()};
 const cloud=b=>drawSkyCloud(rect,b,s);

 if(s.hell)drawHellCombat(ctx,rect,r,reduced);
 if(s.hell&&!r.hellTraining){
  for(const track of [...s.ferryWalls,...s.pogoWalls]){
   const steps=Math.max(1,Math.ceil(Math.hypot(track.dx,track.dy)/4));
   for(let i=0;i<=steps;i++){
    const x=track.x+track.w/2+track.dx*i/steps,y=track.y+track.h/2+track.dy*i/steps;
    rect(i===0||i===steps?'#dca663':'#a6a5b4',x,y,2,2);
   }
  }
  for(const f of t.fakeFlags)drawHellFlag(rect,f.x,f.y,false);
  for(const b of s.questions){
   const head=b.id.endsWith('-a')?'hell-head-a':'hell-head-b';
   questionBlock(rect,b,r.revealed.has(head),r.sceneTime);
   rect('#c9985f',b.x+2,b.y+b.h-2,b.w-4,1);
  }
  if(t.size!=='big')drawHellMushroom(rect,s.cap,true);
  drawHellMushroom(rect,s.uncap,false);
  for(const b of s.rain)cloud({x:b.x-16,y:b.y-14,w:32,h:13});
  if(t.roofDoor.y<250)drawHellDoor(rect,t.roofDoor);
  const lever=s.roofLever;
  drawHellLever(rect,lever,t.roofOn);
  if(t.roofOn){
   const spikes=s.roofSpikes;
   rect('#53646c',spikes.x,spikes.y+spikes.h-3,spikes.w,3);
   for(let x=spikes.x+1;x<spikes.x+spikes.w;x+=5)rect('#8faaa0',x,spikes.y+4,2,spikes.h-5);
  }
  if(t.at.doorAmbush!==undefined&&r.sceneTime-t.at.doorAmbush<.42)rect('#e3a76e',s.doorAmbush.end,157,s.doorAmbush.home-s.doorAmbush.end,2);
 }
 if(s.troll===34&&t.at.fall===undefined){rect('#806448',t.falling.x,t.falling.y,t.falling.w,t.falling.h);rect('#fff2cc',t.falling.x+1,t.falling.y+1,t.falling.w-2,t.falling.h-2);text('陷阱',t.falling);}
 if(s.troll===34){
  const age=r.sceneTime-(t.at.press??Infinity);
  rect(age>=0&&age<.49?'#e0a459':'#7e5656',600,113,12,6);
 }
 if(s.troll===27&&t.ambushCloud&&['dormant','warning'].includes(t.ambushCloud.phase))cloud(t.ambushCloud);
 if(s.troll===27)for(const c of t.ambushClouds||[])if(['dormant','warning'].includes(c.phase))cloud(c);
 if(s.troll===21){for(let x=92,k=0;x<s.right-110;x+=48,k++){const age=r.sceneTime-(t.at['fakefall'+k]??Infinity);const b={x,y:146-(k%3)*9+(age>0?Math.min(120,age*110):0),w:27,h:8};if(!t.broken.includes(k))tile(rect,b)}}
 if(s.showers)for(const shower of s.showers)cloud({x:shower.x-21,y:12,w:42,h:15});
 if([25,38,49].includes(s.troll))cloud({x:[38,49].includes(s.troll)?Math.max(30,r.player.x-70):25,y:8,w:190,h:14});
 if(s.troll===50){
  for(const shower of t.finalShowers){
   const vol=shower.volley;
   const drop=vol?.drops[vol.fall];
   const offset=shower.board==='final-ride-a'?0:9;
   const previous=vol?.drops[vol.fall-1];
   const start=previous?previous.x-offset:shower.x;
   const end=drop?drop.x-offset:shower.x;
   const age=vol?r.sceneTime-vol.started:0;
   const approach=Math.max(0,Math.min(1,(age-(previous?.delay??0))/.16));
   cloud({x:start+(end-start)*approach-21,y:shower.y,w:42,h:15});
   if(drop){
    rect('#b57558',drop.x-6,shower.height+9,12,2);
    rect('#f0bc76',drop.x-4,shower.height+7,8,2);
   }
  }
  for(const door of t.finalDoors)if(door.active&&!door.danger){portal(rect,door);text('☺',door,'#fff3b3');}
  const limit=s.finalClearance;
  text('限高',{x:limit.x,y:limit.y+5,w:limit.w,h:9},'#fff2cc');
  const {left,right,top}=s.finalePit,{w,h}=s.finaleSign,edge=(left+right-w)/2;
  for(const x of [edge,edge+w-7]){
   rect('#577470',x,top+h,7,9);
   rect('#e1b976',x,top+h-2,7,3);
   if(!t.drag.bridge){
    rect('#a8895f',x,top,7,1);
    rect('#a8895f',x===edge?x:x+6,top,1,6);
   }
  }
 }
 for(const b of trollSolids(r,s)){
  if(b.corpse||b.id==='slime-corpse'||b.id==='last-head'||b===t.drag||b.id==='sign'||s.troll===21&&b.w===21)continue;
  if(b.id==='final-umbrella'){
   const rising=Boolean(t.umbrellaStrike);
   rect('#b45e77',b.x,b.y+4,b.w,4);
   rect(rising?'#e38951':'#e494a1',b.x+5,b.y+1,b.w-10,5);
   rect(rising?'#f3cb86':'#f0b9aa',b.x+12,b.y,b.w-24,3);
   rect('#f4dcb8',b.x+b.w/2,b.y+6,2,11);
   rect('#f4dcb8',b.x+b.w/2-5,b.y+16,6,2);
  }else if(b.cloud)cloud(b);else {
   tile(rect,b,b.crack?.75:0);
   if(s.hell)drawHellHardware(rect,b);
   if(b.sharpTop)for(let x=b.x;x<b.x+b.w;x+=4)rect('#e7a194',x,b.y-2,2,3);
  }
 }
 if(s.billboard){const b=s.billboard;rect('#806448',b.x,b.y,b.w,b.h);rect('#fff2cc',b.x+1,b.y+1,b.w-2,b.h-2);text(b.text,b);}
 for(const sign of s.finalSigns||[]){
  if(sign.left&&!t.leftFinale)continue;
  for(const post of sign.posts)rect('#806448',sign.x+post,sign.y+sign.h,2,160-sign.y-sign.h);
  rect('#806448',sign.x,sign.y,sign.w,sign.h);
  rect('#fff2cc',sign.x+1,sign.y+1,sign.w-2,sign.h-2);
  ctx.save();ctx.font='700 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#234d48';
  for(const [i,line] of sign.lines.entries()){
   ctx.fillText(line,sign.x+sign.w/2,sign.y+sign.h/2+(i-(sign.lines.length-1)/2)*12,sign.w-5);
  }
  ctx.restore();
 }
 if(t.leftFinale)portal(rect,s.leftFakeDoor);
 // Draggable signs have one world-anchored DOM surface, shared with their pointer target.
 for(const b of t.corpses){ctx.save();ctx.translate(b.x+b.w,b.y+b.h/2);ctx.scale(b.w/27,b.w/27);ctx.rotate(-Math.PI/2);drawSprite(ctx,{x:-6,y:-17,w:12,h:17,facing:1},'hurt',0);ctx.restore()}
 if(t.mushroom&&!t.mushroomTaken){const b=t.mushroom;rect('#fff4dd',b.x+4,b.y+5,5,7);rect(s.troll===8?'#e16e74':'#8f91d5',b.x,b.y,b.w,7);rect('#fff6e9',b.x+2,b.y+1,3,2)}
 for(const b of t.finalMushrooms||[])if(!t.finalTaken.includes(b.id)){rect('#fff4dd',b.x+4,b.y+5,5,7);rect(b.effect==='big'?'#e16e74':b.effect==='small'?'#8f91d5':b.effect==='dark'?'#454665':'#eacb79',b.x,b.y,b.w,7);rect('#fff6e9',b.x+2,b.y+1,3,2)}
 for(const b of s.hidden)if(b.id==='question'||b.id?.startsWith('final-question'))questionBlock(rect,b,r.revealed.has(b.id)||t.at[b.id]!==undefined,r.sceneTime);
 if(t.head&&r.revealed.has(t.head.id))tile(rect,t.head);
 for(const b of trollHazards(r,s)){
  if(b.type==='ui')continue;
  if(s.hell&&drawHellHazard(rect,b))continue;
  if(b.type==='slime'||b.type==='king'){rect('#619f89',b.x,b.y+4,b.w,b.h-4);rect('#a4ddae',b.x+1,b.y+2,b.w-2,b.h-4);rect('#a4ddae',b.x+4,b.y,b.w-8,b.h-2);rect('#c9efc4',b.x+5,b.y+1,Math.max(3,b.w*.3),1);rect('#264c51',b.x+b.w*.25,b.y+b.h*.4,2,3);rect('#264c51',b.x+b.w*.65,b.y+b.h*.4,2,3);rect('#e99b9f',b.x+2,b.y+b.h*.65,3,1);rect('#42675b',b.x+b.w*.5-1,b.y+b.h*.72,3,1);rect('#effbce',b.x+b.w*.25,b.y+b.h*.4,1,1);if(s.hell&&b.ref)drawArmour(rect,b.ref,b.ref.kind==='bubble-cloud'&&t.combat.bolts.some(shot=>shot.source===b.ref.id&&shot.parry&&shot.warning>0));}
  else if(b.type==='bolt'||b.type==='parry-bolt'||b.type==='reflected'){
   if(b.type!=='bolt'){
    rect(b.type==='parry-bolt'?'#9d6c35':'#368780',b.x,b.y,b.w,b.h);
    rect(b.warning?'#f4c995':b.type==='parry-bolt'?'#fff2a1':'#9bf0dc',b.x+2,b.y+2,b.w-4,b.h-4);
    if(b.warning)rect('#a27249',b.x+b.w/2-1,b.y+b.h/2-1,2,2);
    continue;
   }
   rect(b.warning?'#efae56':'#87265f',b.x,b.y,b.w,b.h);
   if(!b.warning)rect('#ffb3de',b.x+2,b.y+2,b.w-4,b.h-4);
  }
  else if(b.type==='confetti'){rect('#d990a6',b.x,b.y,b.w,b.h);rect('#ffe3a4',b.x+1,b.y+1,b.w-2,2);rect('#f8f1da',b.x+2,b.y+4,b.w-4,2)}
  else if(b.type==='poop'){rect('#9d735c',b.x,b.y+4,b.w,b.h-4);rect('#c39a6b',b.x+2,b.y+1,b.w-4,5);rect('#73513f',b.x+b.w/2,b.y,2,3)}
  else if(b.type==='cloud')drawSkyCloud(rect,b,s,true);
  else if(b.type==='door'){if(s.hell)drawHellDoor(rect,b,0,true);else portal(rect,b);if(b.smile)text('☺',b,'#fff3b3');}
  else if(b.type==='umbrella'){for(let x=b.x;x<b.x+b.w;x+=5)rect('#f6d29f',x,b.y+1,3,2);}
  else if(b.type==='sign'){rect('#f6d6a0',b.x,b.y,b.w,b.h);text(t.falling.text,b)}
  else if(b.type==='spike'&&b.warning){rect('#e3a76e',b.x,b.y+b.h-2,b.w,2);}
  else if(b.type==='flag'){rect('#bd8777',b.x,b.y,2,b.h);rect('#f6d695',b.x+2,b.y,10,6)}
  else{for(let x=b.x;x<b.x+b.w;x+=5){
   rect('#b9506c',x,b.y+(b.down?0:3),Math.min(4,b.x+b.w-x),b.h-3);
   if(x+1<b.x+b.w)rect('#ffd3b6',x+1,b.y,Math.min(2,b.x+b.w-x-1),b.h);
  }}
 }
 for(const m of t.monsters)if(!m.alive&&!m.fell){rect('#89ad92',m.x,m.y+m.h-4,m.w,4);rect('#fff0b3',m.x+3,m.y+m.h-3,2,1)}
 if(s.troll===3)for(const b of bushBodies(s,r)){rect('#547c65',b.x,b.y-5,b.w,5);rect('#7ca47c',b.x+2,b.y-8,b.w-4,7)}
 for(const lever of leverBodies(r,s)){
  const {x,y,w,h,id}=lever,on=t.at[id]!==undefined||!!t.used?.[id];
  if(s.hell){drawHellLever(rect,lever,on);continue;}
  const base=y+h,center=x+w/2;
  rect('#705d48',x-1,base-4,w+2,4);
  const poleHeight=h-7;
  const lean=on?4:-4;
  for(let i=0;i<poleHeight;i+=2){
   const bend=Math.round(lean*i/poleHeight);
   rect('#d8c190',center+bend-1,base-5-i,2,2);
  }
  rect(on?'#8bc7a9':lever.ready===false?'#ab9278':'#e8bc74',center+lean-2,y,4,5);
 }
 if(s.upperSpikes&&t.flag){const b=s.upperSpikes;for(let x=b.x;x<b.x+b.w;x+=5){rect('#b9506c',x,b.y+3,4,b.h-3);rect('#ffd3b6',x+1,b.y,2,b.h);}}
 if(s.troll===31||s.troll===32){rect('#705d48',72,155,14,5);rect('#d2b384',77,146,3,10);rect('#805c4a',t.flag?80:74,140,3,10);rect('#e4a65d',t.flag?79:73,138,5,4);}
 if(s.troll===39&&!(t.at.fakeFlag!==undefined&&r.sceneTime-t.at.fakeFlag>.1))drawCheckpointFlag(rect,156,160,false);
 if(t.flagBox){rect('#9b8666',t.flagBox.x,t.flagBox.y,2,20);rect('#d2de93',t.flagBox.x+2,t.flagBox.y,10,6)}
 for(const flag of s.falseFlags||[])drawCheckpointFlag(rect,flag.x,flag.y+flag.h,false);
 if(t.sprungFlag){const flag=t.sprungFlag;for(let x=flag.x-4;x<flag.x+flag.w+4;x+=4){rect('#b9506c',x,flag.y+3,3,flag.h-3);rect('#ffd3b6',x+1,flag.y,2,flag.h);}}
 if(t.fake){portal(rect,t.fake);text('☺',t.fake)}
 if(t.doorShow){
  const actor=t.doorShow.actor;
  if(actor&&!actor.danger){portal(rect,actor);text('☺',actor,'#fff3b3');}
  if(t.doorShow.stage===4)animatedDoor(rect,t.door,t.open?Math.min(1,(r.sceneTime-t.openAt)/.4):t.slamAt!==undefined?Math.min(1,(r.sceneTime-t.slamAt)/.15):0);
 }else if(s.hell){
  if(t.combat.finished)drawHellDoor(rect,t.door,t.open?Math.min(1,(r.sceneTime-t.openAt)/.36):0);
 }else if(!(s.troll===29&&t.drag.x<t.door.x+t.door.w&&t.drag.x+t.drag.w>t.door.x&&t.drag.y<t.door.y+t.door.h&&t.drag.y+t.drag.h>t.door.y)){if(s.troll===4)animatedDoor(rect,t.door,t.open?Math.min(1,(r.sceneTime-t.openAt)/.4):t.slamAt!==undefined?Math.min(1,(r.sceneTime-t.slamAt)/.15):0);else portal(rect,t.door);}
}
export function drawDarkness(ctx,s,r,view){
 if(!r||!(s.troll===11&&r.sceneTime>=(s.darkAfter??2)||s.troll===50&&r.troll?.finalDark))return;
 const p=r.player,radius=s.lightRadius||34,cx=p.x+p.w/2,cy=p.y+p.h*.55;
 ctx.save();
 const light=ctx.createRadialGradient(cx,cy,radius*.58,cx,cy,radius);
 light.addColorStop(0,'rgba(6,11,19,0)');light.addColorStop(.45,'rgba(6,11,19,.2)');light.addColorStop(1,'#060b13');
 ctx.fillStyle=light;ctx.fillRect(view.x,view.y,view.width,view.height);ctx.restore();
}
