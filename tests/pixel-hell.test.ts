import {advanceHeartTrial,createHeartTrial,heartRounds,heartTrialDuration} from '../public/assets/jiajia-pixel-heart.js';
import {createHellRun,sceneFor,simulate,retryRun} from '../public/assets/jiajia-pixel-world.js';
import {hellHazards,hellLevers,hellSolids} from '../public/assets/jiajia-pixel-hell.js';
import {practiceLessons,tutorialTarget,tickCombat,hellKeyboardAction,hellAttackAim,combatBlade,hellDashActive,hellDashMotion,hellDashReady,bossParryCue,combatLayout,bossSweepEnd} from '../public/assets/jiajia-pixel-combat.js';
import {drawHellHazard} from '../public/assets/jiajia-pixel-hell-art.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {navigate,advance,observeInputs,recordInputs,crossPogo,fightBoss} from './helpers/campaign-pilot.ts';
test('Hell clears with normal inputs and every real flag survives reload and death',()=>{
 const r=createHellRun(),s=sceneFor(r),log=recordInputs(r),marks=new Map();
 const phases=new Set();
 observeInputs(r,q=>{
  if(q.troll.combat.boss)phases.add(q.troll.combat.boss.phase);
  const point=q.checkpoint;
  if(point&&!marks.has(point.id))marks.set(point.id,structuredClone(q));
 });
 const go=(x,y=160,condition)=>{
  const sign=r.troll.drag;
  if(!sign.bridge&&r.player.x>sign.x+sign.w-60&&r.player.x<3670){
   advance(r,{direction:0,jump:false,event:{type:'click',x:sign.x+sign.w/2,y:sign.y+7}});
   advance(r,{direction:0,jump:false,event:{type:'place',x:r.player.x+153,y:66}});
  }
  try{navigate(r,x,y,false,condition);}catch(e){throw Error(x+': '+e.message+' '+JSON.stringify(r.player));}};
 for(const [x,y] of [[75,160],[143,160],[183,146],[223,133],[270,160],[308,160],[372,160],[452,160],[482,160],[525,143],[566,126],[609,145],[657,124],[702,144],[746,120],[800,143],[869,160],[953,160],[1008,160],[1037,139],[1089,160],[1136,160],[1195,129],[1230,160]])go(x,y);
 for(let i=0;i<102&&r.player.x<1296;i++)advance(r,{direction:r.troll.reverse?-1:1,jump:i===5});
 assert.equal(r.deaths,0);
 for(const [x,y] of [[1301,160],[1408,160],[1454,139],[1501,125],[1547,160],[1606,160],[1690,160],[1755,160]])go(x,y);
 for(const [x,y] of [[1796,160],[1849,89],[1920,160],[1970,110],[2048,160],[2108,132],[2160,160],[2192,132],[2218,160]])go(x,y);
 go(2245,160,q=>q.player.x>=2236&&q.player.y<115&&!q.troll.size);
 go(2268,132,q=>q.player.grounded&&Math.abs(q.player.y+17-132)<.1&&q.player.x>=2256&&q.player.x<=2279);
 advance(r,{direction:0,jump:true});for(let i=0;i<48;i++)advance(r,{direction:0,jump:false});
 assert.ok(r.revealed.has('hell-head-a'));
 go(2297,143);
 go(2345,108,q=>q.player.grounded&&Math.abs(q.player.y+17-108)<.1&&q.player.x>=2336&&q.player.x<=2359);
 advance(r,{direction:0,jump:true});for(let i=0;i<48;i++)advance(r,{direction:0,jump:false});
 assert.ok(r.revealed.has('hell-head-b'));
 go(2374,112,q=>q.player.grounded&&Math.abs(q.player.y+17-112)<.1&&q.player.x>=2362);
 go(2440,112);
 go(2525,112);
 go(2606,160);
 go(2630,160);
 // Wait on solid ground for the moving boards to line up after the entrance changes.
 for(let i=0;i<48;i++)advance(r,{direction:0,jump:false});
 go(2720);
 const ferryStart=r.elapsed;
 go(2749);
 for(const [id,x,y] of [['a',2805,146],['b',2848,136],['c',2924,141]] as const){
  go(x,y,q=>q.player.grounded&&!!hellSolids(q).find(b=>b.id==='hell-ferry-'+id&&Math.abs(q.player.y+q.player.h-b.y)<.1&&q.player.x+q.player.w>b.x&&q.player.x<b.x+b.w));
 }
 const ferrySeconds=r.elapsed-ferryStart;
 for(const [x,y] of [[2978,160],[3073,160],[3157,160],[3200,160]])go(x,y);
 go(3234,158,q=>q.troll.at.roofRide!==undefined&&q.player.grounded&&q.player.x>=3210);
 for(let i=0;i<214;i++)advance(r,{direction:0,jump:false});
 go(3280,44,q=>q.player.grounded&&q.player.x>3270&&Math.abs(q.player.y+17-44)<.1);
 go(3432,44,q=>q.troll.roofDone);
 go(3485,160);
 go(3510,160);
 for(const [x,y] of [[3544,160],[3607,160],[3675,160]])go(x,y);
 const click=(type,x,y)=>advance(r,{direction:0,jump:false,event:{type,x,y}});
 const sign=r.troll.drag;
 click('click',sign.x+sign.w/2,sign.y+7);
 click('place',(s.pit.left+s.pit.right)/2,s.pit.top);
 assert.ok(r.troll.drag.bridge);
 for(const [x,y] of [[3747,141],[3827,141],[3885,160],[3954,160],[4003,160],[4035,143],[4078,124],[4124,142],[4169,124],[4215,142],[4259,130],[4290,160],[4334,160],[4412,160],[4462,160],[4524,160],[4563,160],[4600,142],[4638,123],[4684,140],[4748,160],[4792,160],[4858,160],[4891,143],[4933,126],[4973,142],[5041,160],[5096,160],[5138,148],[5179,134],[5224,123],[5255,140],[5284,160],[5345,160],[5375,160],[5440,144],[5486,132],[5522,146],[5567,160],[5640,160]])go(x,y);
 // Dash through the cloud's opening volley, then jump from the end of the ledge.
 for(let i=0;i<4;i++)advance(r,{direction:1,jump:false,dash:i===0});
 for(let i=0;i<75;i++)advance(r,{direction:r.player.x<5685?1:0,jump:i===0});
 assert.ok(r.player.grounded&&r.player.y+r.player.h===143);
 for(const [x,y] of [[5741,127],[5795,140],[5845,160],[5911,160],[5971,160],[6003,140],[6055,123],[6119,160],[6203,160],[6251,160],[6302,160],[6355,160]])go(x,y);
 go(6415,160,q=>q.troll.at.doorReady!==undefined&&q.player.x>6400&&q.player.grounded);
 go(6460,160,q=>q.checkpoint?.id==='hell-pogo-entry'&&q.player.grounded);
 const pogoStart=r.elapsed;
 crossPogo(r);
 const pogoSeconds=r.elapsed-pogoStart;
 go(7306);
 const bossStart=r.elapsed;
 fightBoss(r);
 const bossSeconds=r.elapsed-bossStart;
 go(7720);
 click('click',s.exit.x+8,s.exit.y+11);
 navigate(r,s.exit.x+6,160,true);
 assert.equal(r.phase,'won');
 assert.equal(r.deaths,0);
 assert.equal(marks.size,12);
 assert.ok(marks.has('hell-gravity-entry'));
 assert.ok(marks.has('hell-final-stretch'));
 assert.ok(r.troll.combat.bounces>=12);
 assert.ok(r.troll.combat.finished);
 assert.deepEqual([...phases],[1,2,3,4]);
 assert.ok(r.troll.combat.parries>0);
 console.log({challenge:r.elapsed,ferrySeconds,pogoSeconds,bossSeconds,bounces:r.troll.combat.bounces,parries:r.troll.combat.parries});
 assert.equal(s.levers.length,13);
 assert.ok(Object.keys(r.troll.used).length>=8);
 for(const id of [1,4,5,10,11,13])assert.ok(r.troll.used['hell-lever-'+id],'main lever '+id+' was skipped');
 assert.ok(r.elapsed>=87);
 const replay=createHellRun();
 for(const [count,direction,action,x,y] of log){
  for(let i=0;i<count;i++)simulate(replay,{direction,jump:!!(action&1),dash:!!(action&65536),vertical:action&16384?-1:action&32768?1:0,attack:action&8192?'down':action&4096?'up':action&2048?'forward':undefined,event:action===16||action===32?{type:action===16?'click':'place',x,y}:undefined});
 }
 assert.equal(replay.phase,'won');
 assert.equal(replay.deaths,0);
 assert.equal(replay.elapsed,r.elapsed);
 for(const [id,mark] of marks){
  const saved=createHellRun({point:id,elapsed:mark.elapsed,deaths:mark.deaths,state:mark.checkpoint.hell});
  assert.equal(saved.checkpoint.id,id);
  assert.equal(saved.troll.reverse,mark.troll.reverse);
  assert.deepEqual(saved.troll.drag,mark.troll.drag);
  saved.player.y=s.bottom+5;
  simulate(saved,{direction:0,jump:false});
  assert.equal(saved.phase,'dead');
  for(let i=0;i<100&&saved.phase==='dead';i++)simulate(saved,{direction:0,jump:false});
  assert.equal(saved.phase,'playing');
  assert.equal(saved.checkpoint.id,id);
  assert.equal(saved.deaths,1);
  assert.ok(saved.player.grounded);
  retryRun(saved);
  assert.equal(saved.checkpoint.id,id);
 }
});

test('All three decoy flags keep the previous checkpoint when triggered',()=>{
 const cases=[
  ['hell-fake-sink','hell-rest-1',798,143,true],
  ['hell-fake-retreat','hell-rest-2',1185,129,false],
  ['hell-fake-cheer','hell-rest-5',3912,160,true],
 ] as const;
 for(const [id,point,x,y,harmful] of cases){
  const r=createHellRun({point});
  Object.assign(r.player,{x,y:y-r.player.h,grounded:true});
  simulate(r,{direction:0,jump:false});
  assert.equal(r.checkpoint.id,point);
  if(harmful){
   assert.ok(hellHazards(r).some(h=>h.id===id&&h.warning),id);
   for(let i=0;i<140&&r.phase==='playing';i++)simulate(r,{direction:0,jump:false});
   assert.equal(r.phase,'dead',id);
   assert.equal(r.lastThreat,id);
  }else{
   const flag=r.troll.fakeFlags.find(f=>f.id===id);
   assert.ok(flag.x>flag.origin);
  }
  assert.equal(r.checkpoint.id,point);
  retryRun(r);
  assert.equal(r.checkpoint.id,point);
 }
});

test('Hell keeps the dragged sign on retry and assisted play still dies in a pit',()=>{
 const r=createHellRun({point:'hell-rest-5'});
 const s=sceneFor(r);
 simulate(r,{direction:0,event:{type:'sign-recover'}});
 assert.equal(r.troll.drag.x,3540);
 simulate(r,{direction:0,event:{type:'click',x:3590,y:75}});
 simulate(r,{direction:0,event:{type:'place',x:3610,y:60}});
 const sign={...r.troll.drag};
 retryRun(r);
 assert.deepEqual(r.troll.drag,sign);
 for(let i=0;i<2;i++)simulate(r,{direction:0,event:{type:'novice'}});
 const hazard=s.spikes.find(b=>b.x===3580);
 Object.assign(r.player,{x:hazard.x,y:143,grounded:true});
 simulate(r,{direction:0});
 assert.equal(r.phase,'playing');
 assert.equal(r.hellAssisted,true);
 r.player.y=s.bottom+5;
 simulate(r,{direction:0});
 assert.equal(r.phase,'dead');
});

test('Lever bases remain on their physical supports and the attached ferry lever keeps its origin',()=>{
 const run=createHellRun();
 const anchors=[];
 for(const time of [0,.63,1.29]){
  run.sceneTime=time;
  const supports=hellSolids(run);
  for(const lever of hellLevers(run)){
   const board=lever.board?supports.find(b=>b.id===lever.board):null;
   const surface=board??sceneFor(run).platforms.find(b=>b.y===lever.y+lever.h&&b.x<=lever.x&&lever.x+lever.w<=b.x+b.w);
   assert.ok(surface,lever.id);
   assert.equal(lever.y+lever.h,surface.y);
   assert.ok(lever.x>=surface.x&&lever.x+lever.w<=surface.x+surface.w);
   if(lever.id==='hell-lever-8')anchors.push([lever.x,lever.y]);
  }
 }
 assert.notDeepEqual(anchors[0],anchors[1]);
});

test('A reversal fires a warned low sweep that actually kills a player who keeps standing there',()=>{
 const run=createHellRun();
 const scene=sceneFor(run);
 for(const guard of scene.guards)run.troll.at[guard.id]=0;
 Object.assign(run.player,{x:328,y:143,grounded:true});
 run.troll.at['hell-lever-1']=0;
 let warned=false;
 for(let i=0;i<120&&run.phase==='playing';i++){
  simulate(run,{direction:0,jump:false});
  warned||=hellHazards(run).some(h=>h.id==='hell-fire-after-first-lever-0'&&h.warning);
 }
 assert.ok(warned);
 assert.equal(run.phase,'dead');
 assert.equal(run.lastThreat,'hell-fire-after-first-lever-0');
});


test('The Hell tutorial can be completed with ordinary inputs before the timer starts',()=>{
 const r=createHellRun(null,true);
 for(let frame=0;frame<2300&&!r.hellLearned;frame++){
  const lesson=practiceLessons[r.hellLesson],c=r.troll.combat,p=r.player,center=p.x+6,monster=tutorialTarget(r);
  let x=lesson.x-14,attack,jump=false;
  const ready=r.sceneTime>=c.next;
  if(lesson.aim==='forward'&&Math.abs(center-x)<3)attack='forward';
  if(lesson.aim==='up'){
   x=lesson.x+8;
   if(Math.abs(center-x)<3)attack='up';
  }
  if(lesson.aim==='down'||lesson.aim==='combo'){
   if(p.grounded)jump=Math.abs(center-x)<3;
   else{
    x=monster.x+8;
    if(p.vy>0&&monster.y-p.y-p.h<27&&Math.abs(center-x)<11)attack='down';
   }
  }
  if(lesson.aim==='parry'){
   x=lesson.x-11;
   const bolt=c.bolts.find(b=>b.owner==='enemy'&&b.warning<=0&&b.x-center>=2&&b.x-center<33);
   if(bolt?.parry&&ready){attack='forward';x=center+2;}
   else if(bolt&&!bolt.parry&&p.grounded)jump=true;
  }
  if(lesson.aim==='transfer'){
   const [first,second]=hellSolids(r);
   const drill=c.training;
   if(!drill.boarded){
    x=first.x+first.w/2;
    jump=p.grounded&&p.y+p.h>first.y+.1;
   }else if(!drill.comboHits){
    x=monster.x+monster.w/2;
    jump=p.grounded;
    if(p.vy>35&&monster.y-p.y-p.h<21&&Math.abs(center-x)<11)attack='down';
   }else if(!drill.transferred){
    x=second.x+second.w/2;
   }else{
    x=second.x+second.w-5;
    const bolt=c.bolts.find(b=>b.owner==='enemy'&&b.warning<=0&&b.x-center>=1&&b.x-center<32);
    if(bolt&&ready){attack='forward';x=center+2;}
   }
  }
  simulate(r,{direction:Math.abs(center-x)>1?Math.sign(x-center):0,jump,attack:ready?attack:undefined});
 }
 assert.equal(r.hellLearned,true,JSON.stringify({lesson:r.hellLesson,p:r.player,c:r.troll.combat,msg:r.message}));
 assert.equal(r.hellTraining,false);
 assert.equal(r.elapsed,0);
 assert.equal(r.deaths,0);
 assert.equal(r.troll.combat.bounces,5);
 assert.equal(r.troll.combat.parries,2);
});

test('Bare stomps die but all three helmet strikes bounce exactly once, including the killing blow',()=>{
 const setup=()=>{
  const r=createHellRun({point:'hell-pogo-entry'});
  const helmet={id:'armour',x:6480,y:140,w:17,h:13,hp:3,maxHp:3,kind:'helmet',alive:true,flight:true,home:6480,flightHeight:140,flightRange:0,flightRise:0};
  r.troll.monsters=[helmet];
  return {r,helmet};
 };
 const stomp=setup();
 Object.assign(stomp.r.player,{x:6482,y:117,vy:200,grounded:false});
 for(let f=0;f<15&&stomp.r.phase==='playing';f++)simulate(stomp.r,{direction:0});
 assert.equal(stomp.r.phase,'dead');
 assert.equal(stomp.r.troll.combat.bounces,0);
 const {r,helmet}=setup();
 for(let strike=1;strike<=3;strike++){
  Object.assign(r.player,{x:6482,y:100,vy:110,grounded:false});
  for(let frame=0;frame<23;frame++)simulate(r,{direction:0,attack:frame===0?'down':undefined});
  assert.equal(helmet.hp,3-strike);
  assert.equal(r.troll.combat.bounces,strike);
  assert.equal(r.phase,'playing');
  for(let f=0;f<14;f++)simulate(r,{direction:0});
 }
 assert.equal(helmet.alive,false);
});


test('The boss approach clears reversed controls and leaves both corners outside the sweep',()=>{
 const r=createHellRun({point:'hell-boss-entry',state:{reverse:true}});
 assert.equal(r.troll.reverse,false);
 for(let i=0;i<100&&!r.troll.combat.boss&&r.phase==='playing';i++)advance(r,{direction:1,jump:false});
 const b=r.troll.combat.boss,arena=combatLayout.boss;
 assert.ok(b);
 for(let i=0;i<104;i++)advance(r,{direction:-1,jump:false});
 assert.equal(r.deaths,0);
 const wall=hellSolids(r).find(b=>b.id==='hell-boss-left');
 assert.equal(r.player.x,wall.x+wall.w);
 assert.ok(bossSweepEnd({...b,x:arena.left+100,facing:-1})-r.player.x>=r.player.w*4);
 assert.ok(arena.right-bossSweepEnd({...b,x:arena.right-100,facing:1})-b.w>=r.player.w*4);
 const edge=r.player.x;
 for(let i=0;i<24;i++)advance(r,{direction:1,jump:i===0});
 assert.ok(r.player.x>edge+12&&r.player.y<143);
 assert.equal(r.deaths,0);
});

test('The boss can also be defeated by dodging and attacking its recovery without parrying',()=>{
 const r=createHellRun({point:'hell-boss-entry'});
 fightBoss(r,false);
 assert.equal(r.troll.combat.parries,0);
 assert.equal(r.deaths,0);
 assert.equal(r.troll.combat.boss.phase,4);
 assert.equal(r.troll.combat.bolts.length,0);
 assert.equal(r.troll.open,false);
 const s=sceneFor(r);
 navigate(r,s.exit.x,160);
 advance(r,{direction:0,event:{type:'click',x:s.exit.x+8,y:s.exit.y+11}});
 navigate(r,s.exit.x+6,160,true);
 assert.equal(r.phase,'won');
});

test('The arena gives three hits, protects briefly after a hit, and heals at phase changes and supplies',()=>{
 const run=createHellRun({point:'hell-boss-entry'}),c=run.troll.combat;
 for(let i=0;i<100&&!c.boss;i++)simulate(run,{direction:1});
 assert.equal(c.playerHp,3);
 const hit=()=>{
  c.bolts.push({...run.player,id:'test-paper',vx:0,vy:0,warning:0,life:.02,owner:'enemy'});
  simulate(run,{direction:0});
  c.bolts=[];
 };
 hit();
 assert.equal(run.phase,'playing');
 assert.equal(c.playerHp,2);
 hit();
 assert.equal(c.playerHp,2);
 const finishPhase=(hp)=>{
  run.player.facing=1;
  Object.assign(c.boss,{x:run.player.x+21,y:run.player.y-12,hp,mode:'recover',age:0,stun:0});
  c.next=run.sceneTime;
  for(let i=0;i<15;i++)simulate(run,{direction:0,attack:i===0?'forward':undefined});
 };
 finishPhase(69);
 assert.equal(c.boss.phase,2);
 assert.equal(c.playerHp,3);
 c.playerHp=2;
 c.boss.hp=51;
 simulate(run,{direction:0});
 assert.ok(c.healPickup);
 Object.assign(run.player,{x:c.healPickup.x,y:c.healPickup.y,grounded:false});
 simulate(run,{direction:0});
 assert.equal(c.playerHp,3);
 assert.equal(c.healPickup,null);
 for(let i=0;i<160;i++)simulate(run,{direction:0});
 c.playerHp=1;
 finishPhase(35);
 assert.equal(c.boss.phase,3);
 assert.equal(c.playerHp,2);
 c.playerHp=3;
 for(const hp of [2,1,0]){
  c.playerGraceUntil=0;
  hit();
  assert.equal(c.playerHp,hp);
 }
 assert.equal(run.phase,'dead');
 retryRun(run);
 assert.equal(run.troll.combat.playerHp,3);
 assert.equal(run.troll.combat.boss,null);
});

test('A lethal bolt before the last strike wins the race; a same-time blade wins the tie',()=>{
 for(const earlier of [true,false]){
  const r=createHellRun({point:'hell-boss-entry'}),c=r.troll.combat;
  c.playerHp=1;
  Object.assign(r.player,{x:7370,y:143,facing:1});
  const previous={...r.player,x:earlier?7340:7370};
  r.sceneTime=1;
  c.boss={id:'boss-fixture',x:earlier?7400:7395,y:125,w:36,h:35,hp:1,phase:3,mode:'recover',age:0,stun:0};
  c.swing={at:.93,dir:'forward',facing:1,touched:[]};
  c.bolts.push({id:'bolt-fixture',x:previous.x+2,y:146,w:7,h:7,vx:0,vy:0,warning:0,life:1,owner:'enemy'});
  tickCombat(r,{},1/120,previous);
  assert.equal(c.finished,false);
  assert.equal(Boolean(c.heart),!earlier);
  assert.equal(r.lastThreat,earlier?'bolt-fixture':'');
  assert.equal(c.boss.hp,earlier?1:0);
  if(!earlier)assert.equal(c.heart.hp,2);
 }
});

test('A sign thrown past the gap can be retrieved near either boarding ledge, and rejected drops cancel selection',()=>{
 const r=createHellRun({point:'hell-rest-5'});
 Object.assign(r.player,{x:3650,y:143,grounded:true});
 Object.assign(r.troll.drag,{x:3890,y:55});
 simulate(r,{direction:0,event:{type:'sign-recover'}});
 assert.equal(r.troll.drag.x,3540);
 simulate(r,{direction:0,event:{type:'click',x:3600,y:72}});
 assert.equal(r.troll.selected,'sign');
 simulate(r,{direction:0,event:{type:'place',x:4000,y:70}});
 assert.equal(r.troll.selected,null);
 assert.equal(r.troll.drag.x,3540);
});

test('The final door accepts the interaction key after the Boss is defeated',()=>{
 const r=createHellRun({point:'hell-boss-entry'});
 Object.assign(r.player,{x:7700,y:143,grounded:true});
 simulate(r,{direction:0,interact:true});
 assert.equal(r.troll.open,false);
 r.troll.combat.finished=true;
 simulate(r,{direction:0,interact:true});
 assert.equal(r.troll.open,true);
 assert.ok(Number.isFinite(r.troll.openAt));
});


test('W aims the next slash upward while Space and K are the Hell jump keys',()=>{
 assert.equal(hellKeyboardAction('KeyW'),'aim');
 assert.equal(hellKeyboardAction('Space'),'jump');
 assert.equal(hellKeyboardAction('KeyK'),'jump');
 assert.equal(hellKeyboardAction('KeyL'),'dash');
 const jumpRun=createHellRun();
 simulate(jumpRun,{direction:0,jump:hellKeyboardAction('KeyK')==='jump'});
 assert.ok(jumpRun.player.vy<0&&!jumpRun.player.grounded);
 assert.equal(hellKeyboardAction('KeyJ'),'attack');
 const r=createHellRun(null,true);
 r.hellLesson=1;
 r.troll.combat.training.lesson=1;
 Object.assign(r.player,{x:practiceLessons[1].x+2,y:143,grounded:true});
 const attack=hellAttackAim(new Set(['KeyW']));
 for(let i=0;i<15;i++)simulate(r,{direction:0,attack:i===0?attack:undefined});
 assert.equal(r.hellLesson,2);
 assert.equal(r.player.y,143);
 assert.equal(r.player.vy,0);
});

test('The curved blade can linger visually after its hit window has closed',()=>{
 const r=createHellRun();
 simulate(r,{direction:0,attack:'forward'});
 for(let i=0;i<17;i++)simulate(r,{direction:0});
 assert.equal(combatBlade(r),null);
 const drawing=combatBlade(r,true);
 assert.ok(drawing&&drawing.fade>0&&drawing.fade<1);
 assert.equal(drawing.ready,false);
});


test('Ten fixed steps of dash avoid spikes and a live paper bolt, then ordinary hazard damage comes back',()=>{
 const r=createHellRun();
 Object.assign(r.player,{x:75,y:143,grounded:true});
 const combat=r.troll.combat;
 combat.bolts.push({id:'dash-test-bolt',x:91,y:150,w:7,h:7,vx:0,vy:0,warning:0,life:1,owner:'enemy'});
 for(let frame=0;frame<10;frame++){
  simulate(r,{direction:1,dash:frame===0});
  assert.equal(r.phase,'playing');
  assert.equal(hellDashActive(r),true);
 }
 assert.ok(Math.abs(r.player.x-96)<.01);
 simulate(r,{direction:0});
 assert.equal(hellDashActive(r),false);
 assert.equal(r.phase,'dead');
});

test('Dash keeps walls and pits solid as rules, and airborne dashes only recharge on the ground',()=>{
 const wall=createHellRun();
 Object.assign(wall.player,{x:2545,y:143,grounded:true});
 for(let frame=0;frame<10;frame++)simulate(wall,{direction:1,dash:frame===0});
 assert.ok(wall.player.x+wall.player.w<=2563);
 assert.equal(wall.phase,'playing');
 const pit=createHellRun();
 pit.player.y=sceneFor(pit).bottom+6;
 pit.player.grounded=false;
 simulate(pit,{direction:1,dash:true});
 assert.equal(pit.phase,'dead');
 retryRun(pit);
 assert.equal(hellDashReady(pit),true);

 const r=createHellRun();
 r.player.grounded=false;
 r.player.facing=-1;
 assert.equal(hellDashMotion(r,{dash:true},0).direction,-1);
 r.sceneTime=.7;
 assert.equal(hellDashReady(r),false);
 assert.equal(hellDashMotion(r,{dash:true},1).speed,86);
 r.player.grounded=true;
 hellDashMotion(r,{},0);
 assert.equal(hellDashReady(r),true);
});

test('A reverse lever flips dash input in world space without changing forward attack aim',()=>{
 const r=createHellRun();
 r.troll.reverse=true;
 Object.assign(r.player,{x:120,y:143,grounded:true,facing:1});
 simulate(r,{direction:1,dash:true,attack:'forward'});
 assert.ok(r.player.x<120);
 assert.equal(r.player.facing,-1);
 assert.equal(r.troll.combat.swing.facing,-1);
});


test('The cloud warns from its visible mouth only when Jiajia reaches the safe firing lane',()=>{
 const r=createHellRun({point:'hell-rest-7'});
 const cloud=sceneFor(r).guards.find(g=>g.parryLane);
 Object.assign(r.player,{x:5565,y:111,grounded:false});
 simulate(r,{direction:0});
 assert.equal(r.troll.combat.bolts.length,0);
 Object.assign(r.player,{x:5565,y:143,grounded:true,vy:0});
 simulate(r,{direction:0});
 const gold=r.troll.combat.bolts.find(b=>b.parry);
 assert.equal(gold.source,cloud.id);
 assert.equal(gold.x,cloud.parryLane.x);
 assert.equal(gold.vy,0);
 assert.ok(gold.warning>=.5);
 assert.deepEqual(hellHazards(r).filter(b=>b.source===cloud.id).map(b=>b.type),['parry-bolt']);
 for(let i=0;i<60;i++)simulate(r,{direction:0});
 assert.equal(gold.x,cloud.parryLane.x);
 assert.equal(r.phase,'playing');
 for(let i=0;i<40&&gold.x-r.player.x>34;i++)simulate(r,{direction:0});
 simulate(r,{direction:0,attack:'forward'});
 for(let i=0;i<48;i++)simulate(r,{direction:0});
 assert.ok(r.troll.combat.parries>=1);
 assert.ok(!r.troll.monsters.some(m=>m.id===cloud.id&&m.alive));
});

test('Projectile visuals distinguish warning, normal shot, gold parry shot and reflection',()=>{
 const paint=b=>{
  const painted=[];
  assert.equal(drawHellHazard((...args)=>painted.push(args),b),true);
  assert.ok(painted.every(([,x,y,w,h])=>[x,y,w,h].every(Number.isFinite)&&w>0&&h>0));
  return painted;
 };
 const sample={x:30,y:100,w:8,h:8,vx:-140,vy:0};
 const styles=[
  paint({...sample,type:'bolt',warning:true,progress:.6,emitter:true}),
  paint({...sample,type:'bolt'}),
  paint({...sample,type:'parry-bolt'}),
  paint({...sample,type:'reflected'}),
 ];
 assert.equal(new Set(styles.map(s=>JSON.stringify(s))).size,styles.length);
 assert.ok(styles[0].some(([,x])=>x<sample.x));
});


test('The boss locks its gold-bolt side early and the charge marker matches the shot',()=>{
 const r=createHellRun({point:'hell-boss-entry'});
 const c=r.troll.combat;
 Object.assign(r.player,{x:7575,y:143,grounded:true});
 c.boss={id:'hell-boss',x:7510,y:125,w:36,h:35,hp:24,phase:1,mode:'windup',age:0,move:'volley',origin:7510,stun:0,turn:1};
 for(let i=0;i<40;i++)simulate(r,{direction:0});
 const cue=bossParryCue(c.boss);
 assert.ok(cue&&cue.vx>0);
 Object.assign(r.player,{x:7475,y:143});
 for(let i=0;i<29;i++)simulate(r,{direction:0});
 const bolt=c.bolts.find(b=>b.parry);
 assert.ok(bolt&&bolt.warning>0);
 assert.equal(bolt.x,cue.x);
 assert.equal(bolt.vx,cue.vx);
 assert.equal(bolt.source,c.boss.id);
});


test('The heart stays in its arena, takes damage once per grace window and restarts from the Boss flag',()=>{
 const r=createHellRun({point:'hell-boss-entry'});
 const c=r.troll.combat;
 c.heart=createHeartTrial();
 c.boss={phase:4,hp:0,mode:'heart'};
 const savedX=r.player.x,savedY=r.player.y;
 c.heart.graceUntil=2;
 for(let i=0;i<210;i++)simulate(r,{direction:-1,vertical:-1,jump:true,dash:true,attack:'down'});
 assert.equal(c.heart.x,3.5);
 assert.equal(c.heart.y,3.5);
 assert.equal(r.player.x,savedX);
 assert.equal(r.player.y,savedY);
 assert.equal(r.troll.open,false);
 assert.equal(c.swing,null);
 const hurt=()=>c.heart.bolts.push({x:c.heart.x,y:c.heart.y,vx:0,vy:0});
 c.heart.graceUntil=c.heart.time;
 hurt();simulate(r,{direction:0});
 assert.equal(c.heart.hp,2);
 hurt();simulate(r,{direction:0});
 assert.equal(c.heart.hp,2);
 c.heart.bolts=[];
 c.heart.graceUntil=c.heart.time;
 hurt();simulate(r,{direction:0});
 assert.equal(c.heart.hp,1);
 c.heart.graceUntil=c.heart.time;
 hurt();simulate(r,{direction:0});
 assert.equal(r.phase,'dead');
 assert.equal(r.deaths,1);
 assert.equal(r.troll.open,false);
 for(let i=0;i<72;i++)simulate(r,{direction:0});
 assert.equal(r.phase,'playing');
 assert.equal(r.checkpoint.id,'hell-boss-entry');
 assert.equal(r.troll.combat.heart,null);
 assert.equal(r.troll.combat.boss,null);
});


test('An optional supply in the heart arena restores only one heart',()=>{
 const heart=createHeartTrial(1);
 while(heart.time<19.9)advanceHeartTrial(heart,{direction:0},1/120,true);
 Object.assign(heart,{x:174,y:29});
 assert.equal(advanceHeartTrial(heart,{direction:0},1/120,true).cue,'boss-heal');
 assert.equal(heart.hp,2);
 advanceHeartTrial(heart,{direction:0},1/120,true);
 assert.equal(heart.hp,2);
});

test('A timed heart parry clears nearby ink once and leaves a second gold seal',()=>{
 const heart=createHeartTrial();
 const shot=(dx,ink)=>({x:heart.x+dx,y:heart.y,vx:0,vy:0,ink,w:8,h:8});
 heart.bolts.push(shot(10,'gold'),shot(12,'gold'),shot(14,'ink'),shot(37,'ink'));
 assert.equal(advanceHeartTrial(heart,{attack:'forward'},1/120).cue,'parry');
 assert.deepEqual(heart.bolts.map(b=>b.ink),['gold','ink']);
 assert.equal(heart.parries,1);
 advanceHeartTrial(heart,{attack:'forward'},1/120);
 assert.equal(heart.parries,1);
});

test('The harder heart trial has ten rounds and standing in the starting spot loses',()=>{
 const heart=createHeartTrial();
 let result;
 for(let i=0;i<heartTrialDuration*120&&!result?.failed;i++){
  result=advanceHeartTrial(heart,{direction:0,vertical:0},1/120);
 }
 assert.equal(heartRounds.length,10);
 assert.equal(result.failed,true);
 assert.equal(result.cleared,false);
});

test('An aimed volley fixes its marked landing point for the whole warning',()=>{
 const heart=createHeartTrial();
 for(let i=0;i<1320;i++)advanceHeartTrial(heart,{direction:0,vertical:0},1/120,true);
 const [id,aim]=Object.entries(heart.aims).at(-1);
 for(let i=0;i<30;i++)advanceHeartTrial(heart,{direction:1,vertical:-1},1/120,true);
 assert.deepEqual(heart.aims[id],aim);
 assert.notDeepEqual([heart.x,heart.y],aim);
});


test('A shutter beam hurts only while its marked lane is firing',()=>{
 const heart=createHeartTrial();
 while(heart.time<17.39)advanceHeartTrial(heart,{direction:0,vertical:0},1/120,true);
 heart.x=102;heart.y=48;heart.bolts=[];
 advanceHeartTrial(heart,{direction:0,vertical:0},1/120);
 assert.equal(heart.hp,3);
 const cues=[];
 while(heart.time<17.43)cues.push(advanceHeartTrial(heart,{direction:0,vertical:0},1/120).cue);
 assert.equal(heart.hp,2);
 assert.equal(cues.filter(cue=>cue==='heart-hit').length,1);
 for(let i=0;i<12;i++)advanceHeartTrial(heart,{direction:0,vertical:0},1/120);
 assert.equal(heart.hp,2);
});


test('The direct sixth-board crossing reaches the far bank only with the short dash',()=>{
 for(const dash of [false,true]){
  const run=createHellRun({point:'hell-rest-1'});
  Object.assign(run.player,{x:767,y:103,grounded:true,coyote:.09});
  for(let i=0;i<145&&run.phase==='playing';i++){
   simulate(run,{direction:1,jump:i===0,dash:dash&&i===30});
   if(run.player.grounded)break;
  }
  assert.equal(run.phase,dash?'playing':'dead');
  if(dash){
   assert.equal(run.player.y+run.player.h,160);
   assert.ok(run.player.x+run.player.w>862&&run.player.x+run.player.w<868);
  }
 }
});

test('The entry lever has open jump clearance and the sixth board no longer drops either spike wave',()=>{
 const r=createHellRun({point:'hell-rest-1'}),scene=sceneFor(r);
 assert.ok(!scene.platforms.some(b=>b.x===264&&b.y===99));
 const board=scene.platforms.find(b=>b.x===733&&b.y===120);
 assert.ok(board?.oneway&&board.w===35);
 Object.assign(r.player,{x:744,y:103,vy:0,grounded:true});
 for(let frame=0;frame<180;frame++){
  simulate(r,{direction:0});
  assert.ok(!hellHazards(r).some(h=>h.id==='hell-target'));
 }
 assert.equal(r.phase,'playing');
 assert.equal(r.player.grounded,true);
 assert.equal(r.player.y+r.player.h,board.y);
});

import {foremanMoves,foremanMove} from '../public/assets/jiajia-pixel-foreman.js';
test('Every foreman phase schedules ten attacks and its own finisher, with ordered events',()=>{
 const all=new Set();
 for(let phase=1;phase<=3;phase++){
  const moves=new Set();
  for(const loss of [0,11,23])for(let turn=0;turn<12;turn++){
   const id=foremanMove({phase,phaseStartHp:34,hp:34-loss,turn});
   const move=foremanMoves[id];
   assert.ok(move.windup>0&&move.recover>0);
   let previous=-1;
   for(const [time] of move.events){
    assert.ok(time>previous&&time<move.attack);
    previous=time;
   }
   moves.add(id);all.add(id);
  }
  assert.equal(moves.size,10);
 }
 assert.equal(all.size,Object.keys(foremanMoves).length);
});
test('Holding a direction, jumping, dashing or mashing slash cannot clear the audit',()=>{
 for(const mode of ['idle','left','right','jump','attack','dash']){
  const r=createHellRun({point:'hell-boss-entry'});
  for(let i=0;i<160&&!r.troll.combat.boss;i++)simulate(r,{direction:1});
  for(let i=0;i<2400&&!r.deaths;i++)simulate(r,{
   direction:mode==='left'?-1:mode==='right'?1:0,jump:mode==='jump'&&i%8===0,
   attack:mode==='attack'&&i%6===0?'forward':undefined,dash:mode==='dash'&&i%6===0
  });
  assert.equal(r.deaths,1,mode);
 }
});

test('Gravity reverses with a fresh velocity and jump works on both edges',()=>{
 const h=createHeartTrial();
 const step=(vertical=0,jump=false)=>advanceHeartTrial(h,{vertical,jump},1/120,true);
 while(h.time<71.3)step();
 assert.equal(h.gravity,1);
 assert.equal(h.y,108.5);
 step(-1);
 assert.ok(h.vy<0);
 while(h.time<79.8)step();
 assert.equal(h.gravity,-1);
 assert.equal(h.y,3.5);
 step(1);
 assert.ok(h.vy>0);
 while(h.time<81)step();
 step(0,true);
 assert.ok(h.vy>0);
 while(h.time<87.1)step();
 assert.equal(h.gravity,0);
 const y=h.y;step(1);assert.ok(h.y>y);
});
test('Adaptive selection avoids recent moves and does not rush a cornered player',()=>{
 for(let phase=1;phase<=3;phase++){
  const history=[];
  for(let turn=1;turn<20;turn++){
   const boss={phase,phaseStartHp:32,hp:18,turn,history};
   const player={x:turn%2?7313:7690,y:143};
   const id=foremanMove(boss,player);
   assert.equal(foremanMove(boss,player),id);
   assert.ok(!history.slice(-2).includes(id));
   assert.ok(!['dive','sweep'].includes(foremanMoves[id].pose));
   history.push(id);
  }
 }
});
test('Guard break grants a single vulnerability window and a retry removes it',()=>{
 const r=createHellRun({point:'hell-boss-entry'});
 for(let i=0;i<160&&!r.troll.combat.boss;i++)advance(r,{direction:1});
 const c=r.troll.combat,b=c.boss;
 Object.assign(b,{guard:11,x:r.player.x+21,mode:'recover',age:0});
 r.player.facing=1;
 for(let i=0;i<15;i++)simulate(r,{direction:0,attack:i===0?'forward':undefined});
 assert.equal(b.guard,0);assert.equal(b.broken,true);assert.ok(b.stun>1.4);
 for(let i=0;i<202;i++)simulate(r,{direction:0});
 assert.equal(b.broken,false);
 retryRun(r);
 assert.ok(!r.troll.combat.boss?.broken);
});

test('Two separate slashes hurt the foreman during windup and each swing hits once',()=>{
 const run=createHellRun({point:'hell-boss-entry'});
 for(let i=0;i<160&&!run.troll.combat.boss;i++)advance(run,{direction:1});
 const c=run.troll.combat,b=c.boss;
 Object.assign(b,{x:run.player.x+21,age:0});
 run.player.facing=1;
 const hp=b.hp;
 assert.equal(hp,102);
 for(let i=0;i<49;i++)simulate(run,{direction:0,attack:i===0||i===31?'forward':undefined});
 assert.equal(b.mode,'windup');
 assert.equal(b.hp,hp-2);
 assert.equal(b.guard,2);
 b.mode='transition';b.transitionY=b.y;b.age=0;
 for(let i=0;i<18;i++)simulate(run,{direction:0,attack:i===0?'forward':undefined});
 assert.equal(b.hp,hp-2);
});
