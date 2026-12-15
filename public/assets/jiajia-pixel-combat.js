import {createHeartTrial,advanceHeartTrial,bossHeartLimit} from './jiajia-pixel-heart.js?v=foreman-melee-17';
import {guardLimit,formLife,foremanArena,foremanMoves,foremanPhases,foremanMove,foremanWindup,foremanSweepPoints,foremanPosition,foremanRestPoint,foremanBoards} from './jiajia-pixel-foreman.js?v=foreman-4';
export {foremanBoards,foremanPhases} from './jiajia-pixel-foreman.js?v=foreman-4';
const box=(x,y,w,h)=>({x,y,w,h});
const touches=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const mix=(a,b,t)=>a+(b-a)*clamp(t,0,1);
const timing={windup:.05,active:.075,recovery:.17,buffer:.093};
const dashTiming={duration:10/120,cooldown:.62,speed:252};
const bossSweepSpeed=213,bossAttackTime=.64;
export const hellCombatKeys=['forward','up','down'];
const hellAimKeys=new Map([['KeyW','up'],['ArrowUp','up'],['KeyS','down'],['ArrowDown','down']]);
export function hellKeyboardAction(code){
 if(code==='KeyJ')return 'attack';
 if(hellAimKeys.has(code))return 'aim';
 if(code==='Space'||code==='KeyK')return 'jump';
 if(code==='KeyL')return 'dash';
}
export function hellAttackAim(held){
 if(held.has('KeyS')||held.has('ArrowDown'))return 'down';
 if(held.has('KeyW')||held.has('ArrowUp'))return 'up';
 return null;
}
export const practiceLessons=[
 {x:-643,aim:'forward',text:'按 J 或「攻击」击中练习史莱姆。'},
 {x:-530,aim:'up',text:'按住 W 再按 J，或按「上劈」，击中上方的怪。空格负责跳跃。'},
 {x:-403,aim:'down',text:'用空格或 K 起跳，再按 ↓＋J 或「下劈」。裸踩会倒下，刀口命中才会弹起。'},
 {x:-289,aim:'parry',text:'先躲紫弹，再用攻击击中描边的金弹，把它弹回去。'},
 {x:-207,aim:'combo',text:'在同一只头盔怪上反弹两次，再跳向右边，衔接下一次下劈。'},
 {x:-112,aim:'transfer',text:'先跳上低处移动板，再下劈头盔怪换乘。踩稳高处板后，把金弹打回靶子。'},
];
export const combatLayout={
 trainingStart:-678,
 pit:{left:6482,right:7166},
 boss:foremanArena,
};
const patterns=[
 ['sweep','volley','pages'],
 ['shield','gate','sweep','pages'],
 ['chain','uppercut','shield','gate'],
];
const parryMoves=new Set(['volley','shield','chain']);
function bossSweepX(origin,facing,age){
 return clamp(origin+facing*age*bossSweepSpeed,combatLayout.boss.sweepMin,combatLayout.boss.sweepMax);
}
export function bossSweepEnd(b){
 return b.form?foremanSweepPoints({...b,origin:b.x})[0]:bossSweepX(b.x,b.facing??-1,bossAttackTime);
}
const telegraph={
 sweep:'卷轴监工压低帽子。准备越过冲刺。',volley:'两排纸弹错开飞来，金边泡泡可以弹回。',
 pages:'落笔的地方会先亮黄。',shield:'护壳打开前，金边泡泡可以打破它。',
 gate:'纸墙正沿轨道移动，找下方空隙。',chain:'先低扫，再回马枪，最后是金边弹。',
 uppercut:'卷轴抬起来了。等上扫结束再借力。',
};
export function resetCombat(run){
 const lesson=run.hellLesson??0;
 run.troll.combat={
  swing:null,queued:null,next:0,hits:0,bounces:0,parries:0,boltSerial:0,bolts:[],sounds:[],
  training:run.hellTraining?{start:run.sceneTime,lesson,shot:-1,comboHits:0,boarded:false,transferred:false}:null,
  boss:null,heart:null,finished:false,playerHp:bossHeartLimit,playerGraceUntil:0,
  healPickup:null,healedAtBoard:false,nextHealAt:Infinity,dash:{startedAt:-Infinity,direction:1,airUsed:false},
 };
}
export function hellDashActive(run){
 const dash=run.troll?.combat?.dash;
 return Boolean(dash&&run.sceneTime-dash.startedAt<dashTiming.duration-1e-8);
}
export function hellDashReady(run){
 const dash=run.troll?.combat?.dash;
 return Boolean(run.phase==='playing'&&dash&&run.sceneTime-dash.startedAt>=dashTiming.cooldown&&(!dash.airUsed||run.player.grounded));
}
export function hellDashMotion(run,input,direction){
 const dash=run.troll.combat.dash;
 if(run.player.grounded&&!hellDashActive(run))dash.airUsed=false;
 if(input.dash&&hellDashReady(run)){
  dash.startedAt=run.sceneTime;
  dash.direction=Math.sign(direction||run.player.facing)||1;
  dash.airUsed=true;
 }
 return hellDashActive(run)?{direction:dash.direction,speed:dashTiming.speed}:{direction,speed:86};
}
export function startHellTraining(run){
 run.hellTraining=true;
 run.hellLesson??=0;
 const {x}=practiceLessons[run.hellLesson];
 const point=run.hellLesson===0?combatLayout.trainingStart:x-(practiceLessons[run.hellLesson].aim==='transfer'?65:31);
 Object.assign(run.player,{x:point,y:143,vy:0,facing:1,grounded:true});
 run.troll.reverse=false;
 run.message=practiceLessons[run.hellLesson].text;
}
function advanceLesson(run){
 if(run.hellLesson===practiceLessons.length-1){
  run.hellTraining=false;
  run.hellLearned=true;
  run.troll.combat.training=null;
  run.troll.combat.bolts=[];
  run.troll.combat.dash.startedAt=-Infinity;
  run.troll.combat.dash.airUsed=false;
  Object.assign(run.player,{x:10,y:143,vy:0,grounded:true});
  run.event='training-end';
  run.message='训练完成。真旗会保留进度，假旗附近留意预警。';
  return;
 }
 run.hellLesson++;
 const state=run.troll.combat.training;
 Object.assign(state,{lesson:run.hellLesson,start:run.sceneTime,shot:-1,comboHits:0,boarded:false,transferred:false});
 run.troll.combat.bolts=[];
 if(practiceLessons[run.hellLesson].aim==='transfer')startHellTraining(run);
 else run.message=practiceLessons[run.hellLesson].text;
}
export function trainingSolids(run){
 if(!run.hellTraining)return [];
 const guard=practiceLessons[run.hellLesson].x;
 if(run.hellLesson===5){
  const time=run.sceneTime-run.troll.combat.training.start;
  const platform=(id,x,y,w)=>({...box(x,y,w,7),id,oneway:true,kind:'cyan',moving:true});
  return [platform('hell-drill-board-a',-147+Math.sin(time*1.5)*8,142,34),
   platform('hell-drill-board-b',-89+Math.sin(time*1.4)*5,122,42),
   {...box(-6,72,6,88),kind:'iron'}];
 }
 return [{...box(run.hellLesson===4?-152:guard+28,77,6,83),kind:'iron'}];
}
export function tutorialTarget(run){
 if(!run.hellTraining)return null;
 const lesson=practiceLessons[run.hellLesson];
 if(lesson.aim==='parry')return null;
 const drill=run.troll.combat.training;
 if(lesson.aim==='transfer'&&(!drill.boarded||drill.comboHits))return null;
 const hits=drill.comboHits;
 const x=lesson.aim==='combo'&&hits>=2?lesson.x+31:lesson.x;
 const y=lesson.aim==='transfer'?127+Math.sin((run.sceneTime-drill.start)*2)*3:lesson.aim==='up'?110:lesson.aim==='down'||lesson.aim==='combo'?143:146;
 return {...box(x,y,17,14),id:'hell-drill-target-'+run.hellLesson+'-'+(hits>=2?1:0),type:'slime',kind:['combo','transfer'].includes(lesson.aim)?'helmet':'practice',hp:hits<2?3-hits:3,maxHp:3};
}
function knife(p,dir,facing){
 const middle=p.x+p.w/2;
 if(dir==='down')return box(middle-11,p.y+p.h-1,22,19);
 if(dir==='up')return box(middle-10,p.y-22,20,23);
 return box(facing>0?p.x+p.w-2:p.x-22,p.y-1,24,p.h+2);
}
export function combatBlade(run,visual=false){
 const swing=run.troll?.combat?.swing;
 if(!swing)return null;
 const age=run.sceneTime-swing.at;
 const end=timing.windup+timing.active;
 if(age<0||age>=end+(visual ? .052 : 0))return null;
 const ready=age>=timing.windup&&age<end;
 const progress=age<timing.windup?age/timing.windup:Math.min(1,(age-timing.windup)/timing.active);
 return {...knife(run.player,swing.dir,swing.facing),ready,progress,fade:Math.max(0,(age-end)/.052),dir:swing.dir,facing:swing.facing};
}
function relativeSweep(a,b,oldTarget,target){
 if(touches(a,oldTarget))return 0;
 let enter=0,leave=1;
 for(const [axis,extent] of [['x','w'],['y','h']]){
  const move=(b[axis]-a[axis])-(target[axis]-oldTarget[axis]);
  const min=oldTarget[axis]-a[axis]-a[extent];
  const max=oldTarget[axis]+oldTarget[extent]-a[axis];
  if(!move){if(min>=0||max<=0)return Infinity;continue;}
  enter=Math.max(enter,Math.min(min/move,max/move));
  leave=Math.min(leave,Math.max(min/move,max/move));
  if(enter>leave)return Infinity;
 }
 return enter;
}
function combatSound(c,cue){
 if(!c.sounds.includes(cue))c.sounds.push(cue);
}
function pushBolt(c,x,y,vx,vy,parry=false,warning=.2,source,ink){
 if(parry)combatSound(c,'gold-charge');
 c.bolts.push({...box(x,y,parry?10:7,parry?10:7),id:'hell-combat-bolt-'+ ++c.boltSerial,vx,vy,parry,warning,windup:warning,life:2.8,owner:'enemy',source,ink});
}
function tickBolts(c,dt){
 for(const bolt of c.bolts){
  bolt.old={x:bolt.x,y:bolt.y,w:bolt.w,h:bolt.h};
  bolt.life-=dt;
  const wasCharging=bolt.warning>0;
  bolt.warning-=dt;
  if(wasCharging&&bolt.warning<=0&&bolt.parry)combatSound(c,'gold-release');
  if(bolt.warning<=0){
   if(bolt.owner==='enemy'&&bolt.ink==='angled-gold')bolt.vy+=48*dt;
   if(bolt.owner==='enemy'&&bolt.ink==='reverse-gold'&&bolt.warning<=-.24&&Math.abs(bolt.vx)<189)bolt.vx+=Math.sign(bolt.vx)*84*dt;
   bolt.x+=bolt.vx*dt;bolt.y+=bolt.vy*dt;
  }
 }
 c.bolts=c.bolts.filter(b=>b.life>0&&b.y>-90&&b.y<245);
}
export function trainingReceiver(run){
 const drill=run.troll.combat.training;
 if(drill&&(practiceLessons[drill.lesson].aim==='parry'||drill.transferred))return practiceReceiver(practiceLessons[drill.lesson]);
 return null;
}
function practiceReceiver(lesson){
 return lesson.aim==='transfer'?box(-31,102,12,19):box(lesson.x+21,137,12,22);
}
function tickTraining(run){
 const c=run.troll.combat,drill=c.training;
 if(!drill)return;
 const lesson=practiceLessons[drill.lesson],p=run.player;
 if(lesson.aim==='transfer'){
  const support=trainingSolids(run).find(b=>p.grounded&&Math.abs(p.y+p.h-b.y)<.1&&p.x+p.w>b.x&&p.x<b.x+b.w);
  if(support?.id==='hell-drill-board-a'&&!drill.boarded){
   drill.boarded=true;
   run.message='第一板就位。起跳，在落下前用下劈命中头盔怪。';
  }
  if(drill.comboHits&&support?.id==='hell-drill-board-b'&&!drill.transferred){
   drill.transferred=true;drill.start=run.sceneTime;
   run.message='换乘成功。面向右侧，用刀接住金边弹。';
  }
 }
 if(lesson.aim==='parry'||drill.transferred){
  const transfer=lesson.aim==='transfer';
  const phase=Math.floor((run.sceneTime-drill.start)/1.42);
  if(phase!==drill.shot){
   drill.shot=phase;
   const stand=practiceReceiver(lesson);
   pushBolt(c,stand.x,transfer?108:147,-125,0,transfer||phase%2===1,.32,'training');
  }
 }
}
export function patrolArmour(run){
 const c=run.troll.combat;
 if(run.player.x>=6461)c.pogoAt??=run.sceneTime;
 const time=run.sceneTime-(c.pogoAt??run.sceneTime);
 for(const m of run.troll.monsters){
  if(!m.alive||!m.pogo)continue;
  m.old={x:m.x,y:m.y,w:m.w,h:m.h};
  m.x=m.home+Math.sin(time*m.tempo+m.offset)*m.range;
  m.y=m.height+Math.sin(time*(m.tempo+.45)+m.offset)*m.rise;
 }
}
function spawnBoss(){
 const x=combatLayout.boss.center;
 return {...box(x,125,36,35),id:'hell-boss',name:'卷轴监工',hp:3*formLife,maxHp:3*formLife,guard:0,phase:1,turn:0,mode:'windup',age:0,move:'double-sweep',origin:x,stun:0,form:true,facing:-1,phaseAt:0,phaseStartHp:3*formLife,events:0};
}
export function bossParryCue(b){
 if(b?.hp&&b.mode==='windup'&&parryMoves.has(b.move)){
  const side=b.facing??-1,edge=side<0?b.x:b.x+b.w;
  return {...box(edge+(side<0?-2:-8),140,10,10),type:'parry-bolt',warning:true,progress:Math.min(1,b.age/.54),vx:side*144,vy:0};
 }
 return null;
}
function emitBoss(c,b){
 if(parryMoves.has(b.move)){
  const side=b.facing,edge=side<0?b.x:b.x+b.w;
  const goldDelay=b.move==='chain'?.94:.31;
  pushBolt(c,edge+(side<0?-2:-8),140,side*144,0,true,goldDelay,b.id);
  pushBolt(c,edge+(side<0?0:-6),153,side*144,0,false,goldDelay+.25,b.id);
  pushBolt(c,edge+(side<0?b.w+6:-13),137,-side*140,3,false,.36,b.id);
 }
 if(b.move==='pages'||b.move==='gate'){
  for(const i of [0,1,2])pushBolt(c,b.target+(i-1)*38,54,0,165,false,.32+i*.10);
 }
 if(b.move==='chain'){
  pushBolt(c,7348,150,178,0,false,.15);
  pushBolt(c,combatLayout.boss.right-24,112,-174,12,false,.52);
 }
 if(b.move==='uppercut'){
  pushBolt(c,b.x-15,114,-107,-123,false,.14);
  pushBolt(c,b.x+41,114,107,-123,false,.14);
 }
}
function tickBoss(run,dt){
 const p=run.player,c=run.troll.combat;
 if(p.x>combatLayout.boss.trigger&&!c.boss){
  c.boss=spawnBoss();
  c.boss.phaseAt=run.sceneTime;
  run.message='卷轴监工 · 折返横扫。看清第二道冲刺线再动。';
 }
 const b=c.boss;
 if(!b||!b.hp)return;
 b.old={x:b.x,y:b.y,w:b.w,h:b.h};
 b.stun=Math.max(0,b.stun-dt);
 if(b.stun)return;
 if(b.broken)b.broken=false;
 if(b.form){tickForeman(run,b,dt);return;}
 b.age+=dt;
 if(b.mode==='windup'&&b.age<.27)b.facing=p.x+p.w/2<b.x+b.w/2?-1:1;
 if(b.mode==='windup'&&b.age>=.54){
  b.age=0;b.mode='attack';b.origin=b.x;
  b.target=clamp(p.x,combatLayout.boss.trigger+31,combatLayout.boss.right-58);
  emitBoss(c,b);
 }else if(b.mode==='attack'){
  if(b.move==='sweep'){
   b.x=bossSweepX(b.origin,b.facing,b.age);
  }
  if(b.move==='uppercut')b.y=125-Math.sin(Math.min(1,b.age/.59)*Math.PI)*41;
  if(b.age>=bossAttackTime){b.y=125;b.mode='recover';b.age=0;}
 }else if(b.mode==='recover'&&b.age>(b.phase===3?.48:.64)){
  const phase=b.hp<=8?3:b.hp<=16?2:1;
  if(phase!==b.phase){
   b.phase=phase;run.event='boss-phase';combatSound(c,'boss-phase');
   healBossPlayer(c);
  }
  b.turn++;
  const sequence=patterns[b.phase-1];
  b.move=sequence[b.turn%sequence.length];
  b.mode='windup';b.age=0;
  run.message=telegraph[b.move];
 }
}
function shootForeman(c,b,p,kind){
 const side=b.facing,edge=side<0?b.x:b.x+b.w;
 const gold=(direction,y,vy,delay=.44)=>{
  const x=direction<0?b.x-3:b.x+b.w-7;
  pushBolt(c,x,y,direction*154,vy,true,delay,b.id,kind);
 };
 switch(kind){
 case 'gold':gold(side,140,0);break;
 case 'angled-gold':{
  const y=b.y+b.h*.53;
  const landingY=clamp(p.y+p.h*.43,44,149);
  const distance=Math.max(43,Math.abs(p.x+b.w*.16-b.x-b.w/2));
  gold(side,y,clamp((landingY-y)*154/distance,-125,136),.47);
  break;
 }
 case 'reverse-gold':{
  const y=Math.min(144,b.y+21);
  const direction=p.x+p.w*.5<b.x+b.w*.5?-1:1;
  gold(direction,y,clamp((p.y+7-y)*.85,-75,90),.52);
  break;
 }

 case 'ladder':
  for(let i=0;i<3;i++)gold(side,148-i*27,0,.38+i*.26);
  break;
 case 'fork':
  for(const sign of [-1,1])pushBolt(c,edge,122+sign*26,side*137,-sign*42,sign===1,.46,b.id,kind);
  break;
 case 'rain':
  for(let i=-1;i<=1;i++)pushBolt(c,clamp(p.x+i*44,7320,7690),32,0,164,i===0,.54+Math.abs(i)*.31,b.id,kind);
  break;
 case 'iris':
  for(let i=-2;i<=2;i++)pushBolt(c,edge,b.y+16,side*129,i*47,i%2!==0,.48,b.id,kind);
  break;
 case 'low':pushBolt(c,edge,151,side*181,0,false,.25,b.id);break;
 case 'high':pushBolt(c,edge,110,side*162,10,false,.31,b.id);break;
 case 'fan':
  for(const dy of [-14,28,63])pushBolt(c,edge,b.y+10,side*146,dy,dy===28,.30,b.id);
  break;
 case 'pen':
  pushBolt(c,clamp(p.x+p.w/2-4,foremanArena.left+13,foremanArena.right-17),54,0,191,false,.47,b.id);
  break;
 case 'ring':
  for(const dir of [-1,1])pushBolt(c,b.x+b.w/2,151,dir*174,0,false,.22,b.id);
  break;
 case 'cord':
  for(const [i,vy] of [29,70,106].entries())pushBolt(c,edge,b.y-8+i*13,side*131,vy,vy===70,.42,b.id);
  break;
 case 'wall':
  for(const y of b.turn%2?[52,70,88,106]:[72,91,110,129])pushBolt(c,side<0?foremanArena.right-26:foremanArena.left+20,y,side*136,0,y===88||y===91,.55,b.id);
  break;
 }
}

function tickForeman(run,b,dt){
 const c=run.troll.combat,p=run.player;
 b.age+=dt;
 if(b.mode==='transition'){
  b.y=mix(b.transitionY,b.phase===2?75:98,b.age/.95);
  if(b.age<.95)return;
  b.age=0;b.mode='windup';
 }
 const move=foremanMoves[b.move];
 if(b.mode==='windup'){
  if(b.age<.22){
   b.facing=p.x+p.w/2<b.x+b.w/2?-1:1;
   b.target=p.x;
  }
  if(b.age<foremanWindup(b))return;
  combatSound(c,move.pose==='dive'?'wing-dive':move.pose==='stamp'?'seal-drop':move.events.length>=4?'audit-final':'page-turn');
  b.age=0;b.mode='attack';b.origin=b.x;b.originY=b.y;b.events=0;
  b.rest=foremanRestPoint(b,p);
 }
 if(b.mode==='attack'){
  while(move.events[b.events]?.[0]<=b.age){
   const kind=move.events[b.events++][1];
   if(kind==='rewrite'){
    b.rewrites??={};
    for(const zone of b.turn%2?[1,3]:[2,4]){
     const prior=b.rewrites[zone];
     const from=prior?mix(prior.from,prior.to,(run.sceneTime-prior.at)/.85):0;
     b.rewrites[zone]={at:run.sceneTime,from,to:prior?.to?0:1};
    }
   }
   else if(kind!=='return')shootForeman(c,b,p,kind);
  }
  const [x,y]=foremanPosition(b,b.rest);
  b.x=x;b.y=y;
  if(b.age<move.attack)return;
  b.age=0;b.mode='recover';return;
 }
 if(b.mode==='recover'&&b.age>=move.recover-(b.enraged?.11:0)){
  b.enraged=b.hp<=b.phaseStartHp-formLife*.65;
  b.turn++;
  if(b.phaseStartHp-b.hp>=formLife*.32)b.middleAt??=b.turn;
  b.history=[...(b.history??[]),b.move].slice(-5);
  b.move=foremanMove(b,p,c.bolts);if(b.enraged)b.finisher=true;b.mode='windup';b.age=0;
  run.message=foremanMoves[b.move].name+'。';
 }
}

function beginForemanPhase(run,phase){
 const c=run.troll.combat,b=c.boss;
 Object.assign(b,{phase,phaseAt:run.sceneTime,phaseStartHp:b.hp,transitionY:b.y,
  age:0,stun:0,mode:'transition',guard:0,broken:false,history:[],middleAt:null,finisher:false,enraged:false,turn:0,events:0,rewrites:null});
 b.move=foremanMove(b);
 c.bolts=[];c.swing=null;c.queued=null;c.healPickup=null;
 c.playerGraceUntil=run.sceneTime+1.1;
 healBossPlayer(c);combatSound(c,'boss-phase');run.event='boss-phase';
 run.message=phase===2?'飞天监工。踩上移动板，再用上劈或金弹反击。':'展卷监工。看清卷轴标记，改轨后再换板。';
}

function healBossPlayer(c){
 if(c.playerHp>=bossHeartLimit)return;
 c.playerHp++;
 combatSound(c,'boss-heal');
}
function tickBossSupply(run){
 const c=run.troll.combat,time=run.sceneTime;
 if(!c.boss?.hp)return;
 if(c.healPickup?.until<=time)c.healPickup=null;
 if(c.boss.form&&c.boss.phase===2&&!c.healedAtBoard&&c.boss.hp<=formLife*1.5){
  c.healedAtBoard=true;
  c.healPickup={...box(7601,115,11,11),until:time+6};
 }
 if(time>=c.nextHealAt){
  c.nextHealAt=time+13;
  if(c.playerHp<bossHeartLimit){
   const arena=combatLayout.boss;
   const x=run.player.x<c.boss.x?arena.left+65:arena.right-52;
   c.healPickup={...box(x,148,11,11),until:time+5};
  }
 }
 if(c.healPickup&&c.playerHp<bossHeartLimit&&touches(run.player,c.healPickup)){
  healBossPlayer(c);
  c.healPickup=null;
  run.message='捡到补血心，恢复了一滴血。';
 }
}
export function bossWalls(run){
 const b=run.troll.combat?.boss;
 if(b?.form||!b?.hp||b.move!=='gate'||b.mode!=='attack')return [];
 const x=combatLayout.boss.trigger+22+b.age*200;
 return [{...box(x,56,10,58),id:'hell-boss-wall',kind:'iron',moving:true}];
}
function bossCanTakeHit(b,reflected=false){
 return Boolean(b?.hp&&b.mode!=='transition'&&(b.form||reflected||b.mode==='recover'||b.stun));
}
function hurtBoss(run,damage,reflected){
 const c=run.troll.combat,b=c.boss;
 if(!bossCanTakeHit(b,reflected))return false;
 const threshold=b.form?formLife*(3-b.phase):0;
 b.hp=Math.max(threshold,b.hp-damage);
 if(threshold>0&&b.hp===threshold){beginForemanPhase(run,b.phase+1);return true;}
 if(b.form&&b.hp&&!b.broken){
  b.guard=(b.guard||0)+(reflected?4:1);
  if(b.guard>=guardLimit){
   b.guard=0;b.broken=true;b.stun=1.65;b.mode='recover';b.age=.61;
   c.bolts=c.bolts.filter(q=>q.owner!=='enemy');
   combatSound(c,'boss-break');run.message='审校核心破防！靠近连续攻击。';
   return true;
  }
 }
 if(reflected&&!b.broken){b.stun=.49;b.mode='recover';b.age=0;}
 combatSound(c,!b.hp?'heart-start':reflected?'boss-break':'boss-hit');
 if(!b.hp){
  b.phase=4;b.mode='heart';
  healBossPlayer(c);
  c.heart=createHeartTrial(c.playerHp);
  c.healPickup=null;
  c.bolts=[];
  c.queued=null;c.swing=null;
  run.message='卷轴展开了。用方向键或 WASD 移动爱心，躲过十轮弹幕。';
 }
 return true;
}

function cloudVolley(run,monsters){
 const p=run.player,time=run.sceneTime,c=run.troll.combat;
 for(const m of monsters){
  if(!m.parryLane||!p.grounded||p.x<m.parryLane.from||p.x>m.parryLane.to||time<(m.nextShot??0))continue;
  m.nextShot=time+2.45;
  const {x,y}=m.parryLane;
  if(!m.shownParry){
   m.shownParry=true;
   run.message='云团在亮金光。金边弹会平着飞过来，可以迎面弹回。';
  }
  pushBolt(c,x,y,-108,0,true,.56,m.id);
  pushBolt(c,x+1,y,-114,-37,false,.8,m.id);
  pushBolt(c,x+1,y,-117,24,false,.94,m.id);
 }
}
function damageMonster(c,monster){
 monster.hp=Math.max(0,(monster.hp??1)-1);
 if(!monster.hp){monster.alive=false;monster.fell=true;}
 if(monster.kind==='helmet'||monster.kind==='shell')combatSound(c,monster.hp?'armour-hit':'armour-break');
 else combatSound(c,monster.hp?'strike':'enemy-down');
}
function reflectHits(run,monsters,firstDanger){
 const c=run.troll.combat,boss=c.boss;
 for(const bolt of c.bolts){
  if(bolt.owner!=='player'||bolt.life<=0)continue;
  const hits=[...monsters.filter(m=>m.alive),...(boss?.hp?[boss]:[])].map(target=>({
   target,at:relativeSweep(bolt.old??bolt,bolt,target.old??target,target),
  })).filter(h=>h.at!==Infinity).sort((a,b)=>a.at-b.at||String(a.target.id).localeCompare(String(b.target.id)));
  const hit=hits[0];
  const danger=firstDanger();
  if(!hit||danger&&danger.at+.001<hit.at)continue;
  const {target}=hit;
  bolt.life=0;
  if(target===boss)hurtBoss(run,boss.form&&!['rain','ladder','iris'].includes(bolt.ink)?2:3,true);
  else damageMonster(c,target);
 }
}

export function tickCombat(run,input,dt,previous){
 const p=run.player,c=run.troll.combat,time=run.sceneTime;
 c.sounds.length=0;
 if(run.event==='jump'||run.event==='bump')combatSound(c,run.event);
 const aim=hellCombatKeys.includes(input.attack)?input.attack:null;
 if(aim&&!(aim==='down'&&p.grounded&&previous.grounded))c.queued={dir:aim,at:time};
 if(c.queued&&time-c.queued.at>timing.buffer)c.queued=null;
 if(c.queued&&time>=c.next){
  const dir=c.queued.dir;
  c.swing={dir,facing:p.facing,at:time,touched:[]};
  c.next=time+timing.windup+timing.active+timing.recovery;
  c.queued=null;
  run.event='slash';combatSound(c,'slash');
 }
 tickTraining(run);
 if(!run.hellTraining)tickBoss(run,dt);
 tickBossSupply(run);
 tickBolts(c,dt);
 const drillTarget=tutorialTarget(run);
 const monsters=run.hellTraining?(drillTarget?[drillTarget]:[]):run.troll.monsters.filter(m=>m.alive);
 if(!run.hellTraining)cloudVolley(run,monsters);
 const targets=[...monsters,...c.bolts.filter(b=>b.warning<=0&&b.owner==='enemy'&&b.parry)];
 const boss=c.boss;
 if(bossCanTakeHit(boss))targets.push(boss);
 const blade=combatBlade(run);
 const swing=c.swing;
 const contacts=[...monsters,...c.bolts.filter(b=>b.warning<=0&&b.owner==='enemy'),...(boss?.hp?[boss]:[])]
  .map(hazard=>({hazard,at:relativeSweep(previous,p,hazard.old??hazard,hazard)}))
  .filter(contact=>contact.at!==Infinity)
  .sort((a,b)=>a.at-b.at||String(a.hazard.id).localeCompare(String(b.hazard.id)));
 const firstDanger=()=>run.noviceStep===2||hellDashActive(run)?undefined:contacts.find(({hazard})=>{
  if(hazard===boss&&(!boss.hp||boss.stun||boss.form&&boss.mode!=='attack')||hazard.alive===false||hazard.owner==='player')return false;
  if(boss?.hp&&(hazard===boss||hazard.owner==='enemy')&&time<c.playerGraceUntil)return false;
  if(hazard.id===swing?.bounceTarget&&time-swing.bounceAt<.065)return false;
  if(run.troll.size==='big'&&!hazard.owner&&hazard!==boss)return false;
  return true;
 });
 if(blade?.ready){
  const prior=knife(previous,swing.dir,swing.facing);
  const candidates=targets.map(target=>({target,at:relativeSweep(prior,blade,target.old??target,target)}))
   .filter(({target,at})=>at!==Infinity&&!swing.touched.includes(target.id))
   .sort((a,b)=>a.at-b.at||String(a.target.id).localeCompare(String(b.target.id)));
  for(const {target,at} of candidates){
   const danger=firstDanger();
   if(danger&&danger.at+.001<at)break;
   if(target.parry&&swing.reflected)continue;
   swing.touched.push(target.id);
   if(target.parry){
    swing.reflected=true;
    target.owner='player';target.parry=false;target.life=1.55;
    target.old={x:target.x,y:target.y,w:target.w,h:target.h};
    const source=target.source===boss?.id?boss:monsters.find(m=>m.id===target.source);
    if(source&&source.alive!==false){
     const dx=source.x+source.w/2-target.x-target.w/2,dy=source.y+source.h/2-target.y-target.h/2;
     const travel=Math.hypot(dx,dy)||1;
     target.vx=224*dx/travel;target.vy=224*dy/travel;
    }else{
     target.vx*=-1.65;target.vy*=-1;
    }
    c.parries++;run.event='parry';combatSound(c,'parry');

   }else{
    const tutorialAim=c.training?practiceLessons[run.hellLesson].aim:null;
    if(c.training&&(tutorialAim==='combo'||tutorialAim==='transfer'?swing.dir!=='down':tutorialAim!==swing.dir))continue;
    if(target===boss){if(!hurtBoss(run,1,false))continue;}
    else if(!c.training){
     if(target.kind==='shell'&&swing.dir==='forward'&&Math.sign(p.x+p.w/2-target.x-target.w/2)===Math.sign(target.vx)){
      combatSound(c,'guard-block');
      continue;
     }
     damageMonster(c,target);
    }else combatSound(c,target.kind==='helmet'?'armour-hit':'strike');
    c.hits++;run.event='strike';
    if(swing.dir==='down'&&!swing.boosted&&(!p.grounded||!previous.grounded)){
     swing.boosted=true;swing.bounceTarget=target.id;swing.bounceAt=time;p.vy=-263;p.grounded=false;p.buffer=0;p.coyote=0;
     p.y=Math.min(p.y,target.y-p.h-1.5);
     c.bounces++;run.event='pogo';combatSound(c,'pogo');
     if(c.training&&tutorialAim==='combo'&&++c.training.comboHits===3)advanceLesson(run);
     if(c.training&&tutorialAim==='transfer'){
      c.training.comboHits++;
      run.message='下劈命中。往右落在高处移动板上。';
     }
    }
    if(c.training&&tutorialAim===swing.dir)advanceLesson(run);
   }
   if(swing.boosted||c.heart||boss?.mode==='transition'||run.event==='training-end')break;
  }
 }
 if(c.training&&(practiceLessons[run.hellLesson].aim==='parry'||c.training.transferred)){
  const stand=practiceReceiver(practiceLessons[run.hellLesson]);
  if(c.bolts.some(b=>b.owner==='player'&&relativeSweep(b.old??b,b,stand,stand)!==Infinity))advanceLesson(run);
 }
 if(run.event==='training-end')return;
 if(!run.hellTraining)reflectHits(run,monsters,firstDanger);
 c.bolts=c.bolts.filter(b=>b.life>0);
 const danger=firstDanger();
 if(!danger||c.heart)return;
 const {hazard}=danger;
 run.lastThreat=hazard.id;
 if(boss?.hp&&(hazard===boss||hazard.owner==='enemy')){
  c.playerHp--;
  c.playerGraceUntil=time+.85;
  combatSound(c,'heart-hit');
  if(c.playerHp>0){
   run.message='受到伤害。还剩 '+c.playerHp+' 颗心。';
   return;
  }
 }
 run.trollDeath=hazard===boss?'撞到了卷轴监工。':hazard.owner?'撞上了纸弹。':'碰到怪物了。下劈先命中才会反弹。';
}
export function tickHellHeart(run,input,dt){
 const c=run.troll.combat;
 c.sounds.length=0;
 const result=advanceHeartTrial(c.heart,input,dt,run.noviceStep===2);
 c.playerHp=c.heart.hp;
 if(result.cue==='parry')c.parries++;
 if(result.cue)combatSound(c,result.cue);
 if(result.cleared){
  c.heart=null;
  c.finished=true;
  c.dash.startedAt=-Infinity;c.dash.airUsed=false;
  Object.assign(run.player,{x:7402,y:143,vy:0,facing:1,grounded:true,buffer:0,coyote:0});
  run.message='撑过了最后一轮。监工倒下了，真门就在右边。';
  combatSound(c,'boss-down');
 }
 return result.failed;
}
export function combatHazards(run){
 const c=run.troll.combat;
 return c.bolts.filter(b=>b.warning<=.25||b.parry||b.vy>100||c.boss?.form&&b.source===c.boss.id).map(b=>({
  ...b,warning:b.warning>0,progress:Math.max(0,1-b.warning/(b.windup||1)),
  type:b.owner==='player'?'reflected':b.parry?'parry-bolt':'bolt',
 }));
}
