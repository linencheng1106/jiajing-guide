const box=(x,y,w,h)=>({x,y,w,h});
const touches=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const timing={windup:.05,active:.075,recovery:.17,buffer:.093};
const dashTiming={duration:10/120,cooldown:.62,speed:252};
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
 boss:{left:7330,right:7705,center:7535},
};
const patterns=[
 ['sweep','volley','pages'],
 ['shield','gate','sweep','pages'],
 ['chain','uppercut','shield','gate'],
];
const telegraph={
 sweep:'卷轴监工压低帽子。准备越过冲刺。',volley:'两排纸弹错开飞来，金边泡泡可以弹回。',
 pages:'落笔的地方会先亮黄。',shield:'护壳打开前，金边泡泡可以打破它。',
 gate:'纸墙正沿轨道移动，找下方空隙。',chain:'先低扫，再回马枪，最后是金边弹。',
 uppercut:'卷轴抬起来了。等上扫结束再借力。',
};
export function resetCombat(run){
 const lesson=run.hellLesson??0;
 run.troll.combat={
  swing:null,queued:null,next:0,hits:0,bounces:0,parries:0,boltSerial:0,bolts:[],
  training:run.hellTraining?{start:run.sceneTime,lesson,shot:-1,comboHits:0,boarded:false,transferred:false}:null,
  boss:null,finished:false,dash:{startedAt:-Infinity,direction:1,airUsed:false},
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
function pushBolt(c,x,y,vx,vy,parry=false,warning=.2){
 c.bolts.push({...box(x,y,parry?10:7,parry?10:7),id:'hell-combat-bolt-'+ ++c.boltSerial,vx,vy,parry,warning,life:2.8,owner:'enemy'});
}
function tickBolts(c,dt){
 for(const bolt of c.bolts){
  bolt.old={x:bolt.x,y:bolt.y,w:bolt.w,h:bolt.h};
  bolt.life-=dt;
  bolt.warning-=dt;
  if(bolt.warning<=0){bolt.x+=bolt.vx*dt;bolt.y+=bolt.vy*dt;}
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
   pushBolt(c,stand.x,transfer?108:147,-125,0,transfer||phase%2===1,.24);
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
 return {...box(x,125,36,35),id:'hell-boss',name:'卷轴监工',hp:24,maxHp:24,phase:1,turn:0,mode:'windup',age:0,move:'sweep',origin:x,stun:0};
}
function emitBoss(c,b){
 if(b.move==='volley'||b.move==='shield'||b.move==='chain'){
  pushBolt(c,b.x+2,140,-144,0,true,.18);
  pushBolt(c,b.x+6,153,-144,0,false,.49);
  pushBolt(c,b.x+42,137,140,3,false,.31);
 }
 if(b.move==='pages'||b.move==='gate'){
  for(const i of [0,1,2])pushBolt(c,b.target+(i-1)*38,54,0,165,false,.32+i*.10);
 }
 if(b.move==='chain'){
  pushBolt(c,combatLayout.boss.left+18,150,178,0,false,.15);
  pushBolt(c,combatLayout.boss.right-24,112,-174,12,false,.52);
 }
 if(b.move==='uppercut'){
  pushBolt(c,b.x-15,114,-107,-123,false,.14);
  pushBolt(c,b.x+41,114,107,-123,false,.14);
 }
}
function tickBoss(run,dt){
 const p=run.player,c=run.troll.combat;
 if(p.x>combatLayout.boss.left+24&&!c.boss){
  c.boss=spawnBoss();
  run.message=telegraph[c.boss.move];
 }
 const b=c.boss;
 if(!b||!b.hp)return;
 b.old={x:b.x,y:b.y,w:b.w,h:b.h};
 b.stun=Math.max(0,b.stun-dt);
 if(b.stun)return;
 b.age+=dt;
 if(b.mode==='windup'&&b.age>=.54){
  b.age=0;b.mode='attack';b.origin=b.x;
  b.target=clamp(p.x,combatLayout.boss.left+55,combatLayout.boss.right-58);
  b.facing=p.x<b.x?-1:1;
  emitBoss(c,b);
 }else if(b.mode==='attack'){
  if(b.move==='sweep'){
   b.x=clamp(b.origin+b.facing*b.age*213,combatLayout.boss.left+58,combatLayout.boss.right-54);
  }
  if(b.move==='uppercut')b.y=125-Math.sin(Math.min(1,b.age/.59)*Math.PI)*41;
  if(b.age>=.64){b.y=125;b.mode='recover';b.age=0;}
 }else if(b.mode==='recover'&&b.age>(b.phase===3?.48:.64)){
  const phase=b.hp<=8?3:b.hp<=16?2:1;
  if(phase!==b.phase){b.phase=phase;run.event='boss-phase';}
  b.turn++;
  const sequence=patterns[b.phase-1];
  b.move=sequence[b.turn%sequence.length];
  b.mode='windup';b.age=0;
  run.message=telegraph[b.move];
 }
}
export function bossWalls(run){
 const b=run.troll.combat?.boss;
 if(!b?.hp||b.move!=='gate'||b.mode!=='attack')return [];
 const x=combatLayout.boss.left+46+b.age*200;
 return [{...box(x,56,10,58),id:'hell-boss-wall',kind:'iron',moving:true}];
}
function hurtBoss(run,damage,reflected){
 const c=run.troll.combat,b=c.boss;
 if(!b?.hp||!reflected&&b.mode!=='recover'&&!b.stun)return false;
 b.hp=Math.max(0,b.hp-damage);
 if(reflected){b.stun=.49;b.mode='recover';b.age=0;}
 if(!b.hp){c.finished=true;c.bolts=[];run.message='监工倒下了。真门已经出现，点开后从门里出去。';}
 return true;
}

function cloudVolley(run,monsters){
 const p=run.player,time=run.sceneTime,c=run.troll.combat;
 for(const m of monsters){
  if(m.kind!=='bubble-cloud'||time<(m.nextShot??0)||Math.abs(p.x-m.x)>74||Math.abs(p.y-m.y)>48)continue;
  m.nextShot=time+2.32;
  const aim=Math.atan2(p.y+p.h/2-m.y-m.h/2,p.x+p.w/2-m.x-m.w/2);
  for(const [i,offset] of [-.37,0,.37].entries()){
   pushBolt(c,m.x+m.w/2,m.y+m.h/2,Math.cos(aim+offset)*105,Math.sin(aim+offset)*105,i===1,.33+i*.08);
  }
 }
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
  if(target===boss)hurtBoss(run,3,true);
  else{
   target.hp=Math.max(0,(target.hp??1)-1);
   if(!target.hp){target.alive=false;target.fell=true;}
  }
 }
}

export function tickCombat(run,input,dt,previous){
 const p=run.player,c=run.troll.combat,time=run.sceneTime;
 const aim=hellCombatKeys.includes(input.attack)?input.attack:null;
 if(aim&&!(aim==='down'&&p.grounded&&previous.grounded))c.queued={dir:aim,at:time};
 if(c.queued&&time-c.queued.at>timing.buffer)c.queued=null;
 if(c.queued&&time>=c.next){
  const dir=c.queued.dir;
  c.swing={dir,facing:p.facing,at:time,touched:[]};
  c.next=time+timing.windup+timing.active+timing.recovery;
  c.queued=null;
  run.event='slash';
 }
 tickTraining(run);
 if(!run.hellTraining)tickBoss(run,dt);
 tickBolts(c,dt);
 const drillTarget=tutorialTarget(run);
 const monsters=run.hellTraining?(drillTarget?[drillTarget]:[]):run.troll.monsters.filter(m=>m.alive);
 if(!run.hellTraining)cloudVolley(run,monsters);
 const targets=[...monsters,...c.bolts.filter(b=>b.warning<=0&&b.owner==='enemy'&&b.parry)];
 const boss=c.boss;
 if(boss?.hp&&(boss.mode==='recover'||boss.stun))targets.push(boss);
 const blade=combatBlade(run);
 const swing=c.swing;
 const contacts=[...monsters,...c.bolts.filter(b=>b.warning<=0&&b.owner==='enemy'),...(boss?.hp?[boss]:[])]
  .map(hazard=>({hazard,at:relativeSweep(previous,p,hazard.old??hazard,hazard)}))
  .filter(contact=>contact.at!==Infinity)
  .sort((a,b)=>a.at-b.at||String(a.hazard.id).localeCompare(String(b.hazard.id)));
 const firstDanger=()=>run.noviceStep===2||hellDashActive(run)?undefined:contacts.find(({hazard})=>{
  if(hazard===boss&&(!boss.hp||boss.stun)||hazard.alive===false||hazard.owner==='player')return false;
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
    target.vx=boss?.hp?Math.sign(boss.x+18-target.x)*224:-target.vx*1.65;
    target.vy=boss?.hp?clamp((boss.y+17-target.y)*2.2,-91,91):-target.vy;
    c.parries++;run.event='parry';

   }else{
    const tutorialAim=c.training?practiceLessons[run.hellLesson].aim:null;
    if(c.training&&(tutorialAim==='combo'||tutorialAim==='transfer'?swing.dir!=='down':tutorialAim!==swing.dir))continue;
    if(target===boss){if(!hurtBoss(run,1,false))continue;}
    else if(!c.training){
     if(target.kind==='shell'&&swing.dir==='forward'&&Math.sign(p.x+p.w/2-target.x-target.w/2)===Math.sign(target.vx))continue;
     target.hp=(target.hp??1)-1;
     if(!target.hp){target.alive=false;target.fell=true;}
    }
    c.hits++;run.event='strike';
    if(swing.dir==='down'&&!swing.boosted&&(!p.grounded||!previous.grounded)){
     swing.boosted=true;swing.bounceTarget=target.id;swing.bounceAt=time;p.vy=-263;p.grounded=false;p.buffer=0;p.coyote=0;
     p.y=Math.min(p.y,target.y-p.h-1.5);
     c.bounces++;run.event='pogo';
     if(c.training&&tutorialAim==='combo'&&++c.training.comboHits===3)advanceLesson(run);
     if(c.training&&tutorialAim==='transfer'){
      c.training.comboHits++;
      run.message='下劈命中。往右落在高处移动板上。';
     }
    }
    if(c.training&&tutorialAim===swing.dir)advanceLesson(run);
   }
   if(swing.boosted||run.event==='training-end')break;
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
 if(!danger||c.finished&&danger.hazard.owner)return;
 const {hazard}=danger;
 run.lastThreat=hazard.id;
 run.trollDeath=hazard===boss?'撞到了卷轴监工。':hazard.owner?'撞上了纸弹。':'碰到怪物了。下劈先命中才会反弹。';
}
export function combatHazards(run){
 const c=run.troll.combat;
 return c.bolts.map(b=>({...b,warning:b.warning>0,type:b.owner==='player'?'reflected':b.parry?'parry-bolt':'bolt'}));
}
