import assert from 'node:assert/strict';
import test from 'node:test';
import {createRun, retryRun, scenes, simulate} from '../public/assets/jiajia-pixel-world.js';
import {hit, leverBodies, on, trollEvent, trollExit, trollHazards, trollSolids} from '../public/assets/jiajia-pixel-fifty.js';
import {cameraFor,landscapeCameraFor} from '../public/assets/jiajia-pixel-detail.js';
import {drawTroll} from '../public/assets/jiajia-pixel-fifty-art.js';
import {runningFoot} from '../public/assets/jiajia-pixel-character.js';
import {navigate, observeInputs} from './helpers/campaign-pilot.ts';
import {event,solveFinale} from './helpers/fifty-pilot.ts';

const tick = (run, direction=0, jump=false) => simulate(run, {direction,jump});
const wait = (run, ticks) => {for(let i=0;i<ticks;i++)tick(run)};
function hold(run,ticks,direction=0,jump=false){
 for(let i=0;i<ticks&&run.phase==='playing';i++)tick(run,direction,jump&&i===0);
}

test('The next cloud remains armed after waiting for the first shower to end',()=>{
 const run=createRun(14), scene=scenes[14];
 navigate(run,106,142);
 assert.notEqual(run.troll.at[scene.showers[0].id],undefined);
 wait(run,360);
 assert.equal(run.deaths,0);
 for(const shower of scene.showers.slice(1))assert.equal(run.troll.at[shower.id],undefined);
 navigate(run,226,160);
 assert.notEqual(run.troll.at[scene.showers[1].id],undefined);
});

test('The true door rejects early clicks, plays its timed opening and knocks back an uninvited player',()=>{
 const scene=scenes[19];
 const closed=createRun(19);
 trollEvent(closed,scene,{type:'click',x:scene.exit.x+5,y:145});
 assert.equal(closed.troll.open,false);
 function approach(checkFakeDoors=false){
  const run=createRun(19);
  for(const [x,y] of scene.route)navigate(run,x,y);
  navigate(run,473,160);
  for(let stage=1;stage<=3;stage++){
   if(checkFakeDoors){
    const ignored=structuredClone(run);
    for(let i=0;i<230&&ignored.troll.doorShow.stage<=stage&&!ignored.deaths;i++)tick(ignored);
    assert.equal(ignored.deaths,1,`fake door ${stage} should hit a player who stays put`);
    assert.equal(ignored.troll.doorShow.stage,stage);
   }
   navigate(run,478,160,false,q=>q.troll.doorShow.stage===stage+1);
  }
  wait(run,144);
  assert.equal(run.troll.door.y,scene.exit.y);
  return run;
 }
 const run=approach(true);
 for(let i=0;i<120&&run.troll.slamAt===undefined;i++)tick(run,1);
 assert.ok(run.player.vy<0);
 assert.equal(run.phase,'playing');
 wait(run,32);
 assert.equal(run.deaths,1);
 const opened=approach();
 trollEvent(opened,scene,{type:'click',x:scene.exit.x+5,y:145});
 const started=opened.troll.openAt;
 wait(opened,18);
 trollEvent(opened,scene,{type:'click',x:scene.exit.x+5,y:145});
 assert.equal(opened.troll.openAt,started);
 navigate(opened,scene.exit.x,160,true);
 assert.equal(opened.deaths,0);
});

test('Top spikes keep their authored geometry when their damage is disabled',()=>{
 for(const index of [30,31]){
  const run=createRun(index),scene=scenes[index], spikes=scene.upperSpikes;
  assert.ok(trollHazards(run,scene).some(h=>h.x===spikes.x&&h.y===spikes.y));
  const cloned={...spikes};
  const topSpikesDrawn=()=>{
   const tiles=[];
   drawTroll(null,(color,x,y,w,h)=>{
    if(color==='#b9506c'&&y===spikes.y+3)tiles.push([x,y,w,h]);
   },scene,run,()=>{},()=>{});
   return tiles;
  };
  const before=topSpikesDrawn();
  assert.ok(before.length>0);
  navigate(run,82,160,false,q=>q.troll.flag);
  assert.equal(run.troll.flag,true);
  assert.deepEqual(scene.upperSpikes,cloned);
  assert.deepEqual(topSpikesDrawn(),before);
  assert.ok(!trollHazards(run,scene).some(h=>h.x===spikes.x&&h.y===spikes.y));
 }
});

test('Each of the level 36 pits catches a falling player and reveals its own ceiling on a jump',()=>{
 const scene=scenes[35];
 for(const [x,id] of [[190,'prison'],[348,'prison-second']] as const){
  const run=createRun(35);
  Object.assign(run.player,{x,y:151,grounded:false,vy:45});
  for(let i=0;i<70&&!run.player.grounded;i++)tick(run);
  assert.equal(run.deaths,0);
  assert.ok(run.player.grounded);
  assert.ok(run.player.y+run.player.h>180);
  assert.ok(!run.revealed.has(id));
  const camera=cameraFor(scene,run);
  assert.ok(run.player.y+run.player.h<=camera.y+camera.height);
  tick(run,0,true);
  wait(run,28);
  assert.ok(run.revealed.has(id));
 }
});

test('Level 44 rewards timely reactions in all three board rotations',()=>{
 const scene=scenes[43];
 const rotations=[
  ['slide','sink','spike'],
  ['sink','spike','slide'],
  ['spike','slide','sink'],
 ];
 for(const [round,firstThree] of rotations.entries()){
  const run=createRun(43);
  for(let i=0;i<round;i++)retryRun(run);
  const deaths=run.deaths;
  assert.deepEqual(run.troll.unstableBoards.map(b=>b.kind),[...firstThree,'crumble','lift','drop','retract']);

  for(const [k,[x,y,w]] of scene.steps.entries()){
   if(k>=7){navigate(run,x+w/2,y);continue;}
   const support=r=>trollSolids(r,scene).find(b=>b.id==='p'+k);
   navigate(run,x+w/2,y,false,r=>{
    const b=support(r);
    return b&&r.player.grounded&&on(r.player,b)&&r.player.x>=b.x-2&&r.player.x+r.player.w<=b.x+b.w-13;
   });
   wait(run,42);
   assert.equal(run.deaths,deaths,'waiting at the safe side of board '+(k+1));
   const state=run.troll.unstableBoards[k];
   const board=support(run);
   if(state.kind==='sink')assert.ok(board.y>y);
   if(state.kind==='lift')assert.ok(board.y<y);
   if(state.kind==='retract')assert.ok(board.w<w);
   if(state.kind==='crumble')assert.ok(board.crack);
   if(state.kind==='spike'){
    assert.ok(trollHazards(run,scene).some(b=>b.x===x+6&&b.warning));
   }
   if(state.kind==='drop'){
    const mark=trollHazards(run,scene).find(b=>b.id==='board-followup');
    assert.ok(mark?.warning&&hit(run.player,mark),'second strike warns at the landing point');
   }
   if(['spike','crumble','drop'].includes(state.kind)){
    const hesitated=structuredClone(run);
    hold(hesitated,160);
    assert.equal(hesitated.phase,'dead',state.kind+' must punish waiting too long');
   }
  }
  navigate(run,scene.exit.x,160,true);
  assert.equal(run.index,44);
  assert.equal(run.deaths,deaths);
 }
});

test('The back half of level 41 requires the player to observe the obstacle timing',()=>{
 const run=createRun(40);
 for(const [x,y] of [[330,160],[650,160],[969,71],[1080,160]])navigate(run,x,y);
 const unchanged=structuredClone(run);
 for(let i=0;i<400&&unchanged.phase==='playing';i++)tick(unchanged);
 assert.equal(unchanged.deaths,1);
 for(const [x,y] of [[1166,95],[1240,160],[1323,115],[1430,160]])navigate(run,x,y);
 navigate(run,scenes[40].exit.x,160,true);
 assert.equal(run.deaths,0);
});

test('Level 41 leaves a forgiving window for both keyboard and touch at the final spike',()=>{
 const approach=createRun(40);
 for(const [x,y] of [[330,160],[650,160],[969,71],[1080,160],[1166,95],[1240,160],[1323,115]])navigate(approach,x,y);
 navigate(approach,1383,160,false,r=>r.player.x>=1375&&r.player.grounded&&r.troll.gravity===1);

 for(const [rise,descend,touch] of [[1405,1497,false],[1420,1497,true],[1440,1497,false],[1430,1548,true]] as const){
  const run=structuredClone(approach);
  let up=false,down=false;
  for(let i=0;i<420&&run.index===40&&run.phase==='playing';i++){
   const flipUp=!up&&run.player.x>=rise;
   const flipDown=up&&!down&&run.player.x>=descend;
   const flip=flipUp||flipDown;
   up||=flipUp;
   down||=flipDown;
   simulate(run,{direction:0,jump:flip&&!touch,event:flip&&touch?{type:'click',x:300,y:70}:undefined});
  }
  assert.equal(run.index,41,'gravity changes at '+rise+' and '+descend);
  assert.equal(run.deaths,0);
 }
});

test('The second pit closes out to both walls and repeated corner jumps cannot escape',()=>{
 const scene=scenes[35];
 const ceiling=scene.hidden.find(b=>b.id==='prison-second');
 const floor=scene.platforms.find(b=>b.y===191);
 assert.equal(ceiling.x,floor.x);
 assert.equal(ceiling.x+ceiling.w,floor.x+floor.w);
 for(const direction of [-1,1]){
  const run=createRun(35);
  Object.assign(run.player,{x:direction<0?301:427,y:174,grounded:true});
  for(let i=0;i<240;i++){
   tick(run,direction,i%60===0);
   assert.ok(run.player.y>=ceiling.y+ceiling.h-.1);
   assert.equal(run.deaths,0);
  }
  assert.ok(run.revealed.has(ceiling.id));
 }
});

test('The finale left room locks behind the player and its fake exit kills on contact',()=>{
 const run=createRun(49),scene=scenes[49];
 assert.ok(cameraFor(scene,run).x>scene.leftFakeDoor.x);
 for(let i=0;i<120&&!run.troll.leftFinale;i++)tick(run,-1);
 assert.equal(run.troll.leftFinale,true);
 for(let i=0;i<150;i++)tick(run,1,i%45===0);
 assert.ok(run.player.x+run.player.w<=scene.leftGate.x);
 for(let i=0;i<360&&!run.deaths;i++)tick(run,-1);
 assert.equal(run.deaths,1);
 assert.match(run.message,/不是真的/);
 retryRun(run);
 assert.equal(run.player.x,scene.start[0]);
 assert.ok(!run.troll.leftFinale);
});

test('Jumping over the left decoy reveals the hidden road and reaches the real finale door from the right',()=>{
 const run=createRun(49),scene=scenes[49],door=scene.exit;
 const fake=scene.leftFakeDoor,edge=scene.leftRoomEdge;
 for(let frames=0;frames<400&&run.player.x>fake.x+50;frames++)tick(run,-1);
 assert.ok(!run.troll.leftPassage);
 assert.equal(cameraFor(scene,run).x,edge);
 assert.equal(fake.x-edge,1);
 navigate(run,edge-20,160,false,r=>r.troll.leftPassage&&r.player.grounded);
 hold(run,60,-1);
 assert.ok(cameraFor(scene,run).x<edge);
 for(let frames=0;frames<300&&!run.finaleDiscovery&&run.phase==='playing';frames++)tick(run,-1);
 assert.ok(run.finaleDiscovery);
 assert.ok(run.player.x>door.x+door.w);
 assert.equal(run.troll.swapRide,false);
 assert.equal(run.noviceStep,0);
 hold(run,150,0);
 assert.equal(run.phase,'playing');
 assert.equal(run.troll.door.y,door.y);
 event(run,'click',door.x+6,door.y+11);
 hold(run,55,0);
 for(let frames=0;frames<90&&run.phase==='playing';frames++)tick(run,-1);
 assert.equal(run.phase,'won');
 assert.equal(run.deaths,0);
 assert.doesNotMatch(scene.hint,/彩蛋|隐藏路线/);
});

test('The landscape view raises the ordinary floor while keeping high platforms and flipped scenes readable',()=>{
 const run=createRun(7),scene=scenes[7];
 const desktop=cameraFor(scene,run),mobile=landscapeCameraFor(scene,run);
 const feet=run.player.y+run.player.h;
 assert.equal(desktop.x,mobile.x);
 assert.ok((feet-desktop.y)/desktop.height>.9);
 assert.ok((feet-mobile.y)/mobile.height<=.77);
 assert.ok((feet-mobile.y)/mobile.height>.7);
 run.player.y=-32;
 const high=landscapeCameraFor(scene,run);
 assert.ok(run.player.y-high.y>=14);
 const flipped=createRun(41),flippedScene=scenes[41];
 assert.deepEqual(landscapeCameraFor(flippedScene,flipped),cameraFor(flippedScene,flipped));
});

test('The running cycle keeps a shoe on the floor while the other swings forward',()=>{
 let lifted=0;
 for(let i=0;i<100;i++){
  const phase=i/100,first=runningFoot(phase),second=runningFoot((phase+.5)%1);
  assert.equal(Math.max(first.y,second.y),0);
  if(Math.min(first.y,second.y)<-6)lifted++;
  assert.ok(Math.min(first.y,second.y)>=-15);
  assert.ok(Math.max(Math.abs(first.x),Math.abs(second.x))<=27);
 }
 assert.ok(lifted>50);
 assert.ok(runningFoot(.1).x>runningFoot(.4).x);
 assert.ok(runningFoot(.7).x<runningFoot(.9).x);
 assert.ok(Math.abs(runningFoot(.9999).x-runningFoot(0).x)<.01);
});

test('The added finale flag only activates on its upper platform and respawns there safely',()=>{
 const run=createRun(49),scene=scenes[49];
 const point=scene.checkpoints.find(p=>p.id==='final-boarding');
 const lower=createRun(49);
 Object.assign(lower.player,{x:590,y:143,grounded:true});
 tick(lower);
 assert.equal(lower.deaths,0);
 assert.equal(lower.checkpoint,null);
 solveFinale(run,true,'boarding',true);
 assert.equal(run.checkpoint?.id,point.id);
 retryRun(run);
 assert.equal(run.player.y+run.player.h,point.start[1]);
 wait(run,150);
 assert.equal(run.deaths,1);
 retryRun(run);
 solveFinale(run,true,'midpoint',true);
 assert.ok(run.troll.swapRide);
 assert.equal(run.deaths,2);
 assert.equal(run.checkpoint?.id,'final-mid');
 retryRun(run);
 assert.equal(run.player.x,1140);
 assert.equal(run.troll.reverse,false);
 solveFinale(run);
 assert.equal(run.phase,'won');
 assert.equal(run.deaths,3);
});

test('Landing past the finale midpoint flag saves even without a direct board swap',()=>{
 const run=createRun(49),scene=scenes[49];
 const earlier=scene.checkpoints.find(p=>p.id==='final-boarding');
 run.checkpoint={id:earlier.id,start:earlier.start,flags:[]};
 const flag=scene.checkpoints.find(p=>p.id==='final-mid');
 Object.assign(run.player,{x:1164,y:113,w:25,h:35,vy:32,grounded:false});
 run.troll.size='big';
 tick(run);
 assert.equal(run.checkpoint.id,earlier.id);
 for(let i=0;i<60&&!run.player.grounded;i++)tick(run);
 assert.equal(run.checkpoint.id,flag.id);
 assert.equal(run.troll.swapRide,false);
 assert.match(run.message,/到达检查点/);
 const atDoor=structuredClone(run);
 atDoor.troll.open=true;
 atDoor.troll.openAt=atDoor.sceneTime-.5;
 atDoor.troll.doorShow.stage=4;
 atDoor.troll.door.y=scene.exit.y;
 Object.assign(atDoor.player,{x:scene.exit.x,y:scene.exit.y});
 assert.ok(trollExit(atDoor,scene));

 hold(run,200,1);
 assert.equal(run.phase,'dead');
 wait(run,75);
 assert.equal(run.phase,'playing');
 assert.equal(run.player.x,flag.start[0]);
 retryRun(run);
 assert.equal(run.player.x,flag.start[0]);
 assert.equal(run.player.y+run.player.h,flag.start[1]);
 assert.equal(run.checkpoint.id,flag.id);
});

test('One descending stomp kills both overlapping slimes and side contact still hurts',()=>{
 const makeSlime=(x)=>({x,y:148,w:18,h:12,alive:true,vx:0,vy:0,grounded:true,left:x,right:x});
 const run=createRun(15);
 run.troll.monsters=[makeSlime(30),makeSlime(33)];
 Object.assign(run.player,{x:34,y:130.5,vy:100,grounded:false});
 tick(run);
 assert.equal(run.deaths,0);
 assert.ok(run.troll.monsters.every(m=>!m.alive));
 assert.equal(run.player.vy,-160);
 const side=createRun(15);
 side.troll.monsters=[makeSlime(30),makeSlime(33)];
 Object.assign(side.player,{x:34,y:143,vy:0,grounded:true});
 tick(side);
 assert.equal(side.deaths,1);
});

test('The lower route punishes a normal-size entry even without a roof gate',()=>{
 const run=createRun(49),scene=scenes[49];
 solveFinale(run,true,'midpoint');
 navigate(run,1244,160,false,r=>r.player.grounded&&r.player.x>=1231&&r.player.x<1254,r=>!r.troll.finalTaken.length);
 hold(run,200,1);
 assert.ok(['slime','swarm-entry-spikes','swarm-middle-spikes'].includes(run.lastThreat),run.lastThreat);
 assert.deepEqual(run.troll.finalTaken,[]);
 assert.ok(!trollSolids(run,scene).some(b=>b.id==='final-roof-gate'));
});

test('The shorter large slime can be stomped, but the ceiling and floor spikes guard the lower tunnel',()=>{
 const run=createRun(49),scene=scenes[49],slime=run.troll.monsters.find(m=>m.behaviour==='switch'&&m.w===34);
 const roof=scene.platforms.find(b=>b.x===1254);
 assert.ok(160-(roof.y+roof.h)>slime.h+run.player.h);
 const spikes=scene.spikes.filter(b=>b.id.startsWith('swarm-')).sort((a,b)=>a.x-b.x);
 assert.deepEqual(spikes.map(b=>Boolean(b.down)),[false,true,false,true,false]);
 for(const [i,spike] of spikes.entries()){
  if(i)assert.ok(spike.x-spikes[i-1].x-spikes[i-1].w>=run.player.w);
  if(spike.down){
   assert.equal(spike.y,roof.y+roof.h);
   assert.ok(160-spike.y-spike.h>run.player.h);
  }else assert.equal(spike.y+spike.h,160);
 }
 slime.x=1359;
 run.troll.monsters=[slime];
 Object.assign(run.player,{x:slime.x-2,y:slime.y-run.player.h-.05,vy:40,grounded:false});
 tick(run);
 assert.equal(run.phase,'playing');
 assert.equal(slime.alive,false);
});

test('The staggered swarm spikes leave a narrow route with the live slimes present',()=>{
 const run=createRun(49);
 Object.assign(run.player,{x:1245,y:143,grounded:true});
 for(const x of [1296,1332,1364,1394,1420]){
  navigate(run,x,160,false,r=>r.player.grounded&&Math.abs(r.player.x+r.player.w/2-x)<=2);
 }
 assert.equal(run.deaths,0);
 assert.equal(run.player.h,17);
 assert.deepEqual(run.troll.finalTaken,[]);
});

test('Eating the first finale mushroom lets Jiajia walk through the opening spikes',()=>{
 const run=createRun(49),spikes=scenes[49].spikes.find(b=>b.id==='approach-spikes');
 navigate(run,112,160,false,r=>r.troll.size==='big');
 assert.deepEqual(run.troll.finalTaken,['final-question-0']);
 let touchedSpikes=false;
 for(let i=0;i<160&&run.phase==='playing'&&run.player.x<=spikes.x+spikes.w;i++){
  tick(run,run.troll.reverse?-1:1);
  touchedSpikes ||= hit(run.player,spikes);
 }
 assert.ok(touchedSpikes);
 assert.ok(run.player.x>spikes.x+spikes.w);
 assert.equal(run.deaths,0);

 const normal=createRun(49);
 hold(normal,250,1);
 assert.equal(normal.lastThreat,spikes.id);
 assert.equal(normal.deaths,1);
});

test('Normal Jiajia reveals both bricks, takes the roof past living slimes and fits the clearance',()=>{
 const run=createRun(49),scene=scenes[49];
 const landings=[];
 const doorStages=new Set<number>();
 let unopened;
 observeInputs(run,r=>{
  if(r.troll.doorShow.stage)doorStages.add(r.troll.doorShow.stage);
  if(!unopened&&r.troll.door.y===scene.exit.y&&!r.troll.open)unopened=structuredClone(r);
  if(!r.player.grounded)return;
  for(const brick of scene.hidden.filter(b=>b.id.startsWith('final-head-'))){
   if(r.revealed.has(brick.id)&&on(r.player,brick)&&!landings.includes(brick.id))landings.push(brick.id);
  }
 });
 solveFinale(run);
 assert.equal(run.phase,'won');
 assert.equal(run.deaths,0);
 assert.ok(run.troll.monsters.filter(m=>m.behaviour==='switch').every(m=>m.alive));
 assert.deepEqual(landings,['final-head-left','final-head-right']);
 assert.deepEqual(run.troll.finalTaken,[]);
 assert.ok(scene.hidden.every(b=>b.id!=='final-question-6'));
 assert.ok(scene.levers.every(lever=>run.troll.at[lever.id]!==undefined));
 assert.ok(run.player.x>scene.finalClearance.x+scene.finalClearance.w);
 assert.ok(run.troll.drag.bridge);
 assert.equal(run.player.h,17);
 assert.deepEqual([...doorStages],[1,2,3,4]);
 assert.ok(run.sceneTime-run.troll.openAt>=.4);
 hold(unopened,100,unopened.troll.reverse?-1:1);
 assert.notEqual(unopened.troll.slamAt,undefined);
 assert.equal(unopened.phase,'dead');
});

test('The late growth mushroom clears the fast swarm but the exit beam physically blocks giant Jiajia',()=>{
 const run=createRun(49),scene=scenes[49],limit=scene.finalClearance;
 solveFinale(run,true,'midpoint');
 navigate(run,1167,160,false,r=>r.troll.finalTaken.includes('final-question-5'));
 for(const x of [1180,1240,1300,1375,1426,1474,1530])navigate(run,x,160);
 const swarm=run.troll.monsters.filter(m=>m.behaviour==='switch');
 assert.ok(swarm.length>=8&&swarm.every(m=>!m.alive&&m.knock===1));
 navigate(run,limit.x-run.player.w/2,160,false,r=>r.troll.at.clearance!==undefined);
 assert.equal(run.player.x+run.player.w,limit.x);
 const forward=run.troll.reverse?-1:1;
 hold(run,90,forward);
 hold(run,90,forward,true);
 assert.equal(run.phase,'playing');
 assert.equal(run.player.x+run.player.w,limit.x);
 assert.match(run.message,/太高/);
 retryRun(run);
 assert.equal(run.checkpoint?.id,'final-mid');
 assert.equal(run.player.h,17);
});

test('Both finale flags spring immediately for all sizes and preserve only the true checkpoint',()=>{
 const scene=scenes[49];
 for(const [i,flag] of scene.falseFlags.entries())for(const [size,w,h] of [['normal',12,17],['small',7,10],['big',25,35]] as const){
  const run=createRun(49);
  if(i)run.checkpoint={id:'final-mid',start:[1140,160],flags:[]};
  Object.assign(run.troll,{size});
  Object.assign(run.player,{x:flag.x-w,y:flag.y+flag.h-h,w,h,grounded:true});
  tick(run);
  assert.equal(run.deaths,0);
  tick(run,1);
  assert.equal(run.deaths,1);
  assert.equal(run.troll.sprungFlag,flag);
  assert.match(run.message,/假的/);
  retryRun(run);
  assert.equal(run.player.x,i?1140:scene.start[0]);
  assert.equal(run.deaths,1);
  assert.equal(run.troll.sprungFlag,undefined);
 }
});

test('Both finale boards return to their original boarding area after missed departures',()=>{
 const run=createRun(49),scene=scenes[49];
 solveFinale(run,true,'boarding');
 navigate(run,621,160,false,q=>q.player.x>604&&q.player.grounded&&q.player.y+q.player.h===160);
 navigate(run,584,122,false,q=>q.player.grounded&&q.player.x<590&&q.player.y+q.player.h===122);
 const seen=new Map();
 const docks=trollSolids(createRun(49),scene).filter(b=>b.id?.startsWith('final-ride'));
 const visitedEnd=new Set();
 for(let i=0;i<3800&&run.phase==='playing';i++){
  const boards=trollSolids(run,scene).filter(b=>b.id?.startsWith('final-ride'));
  for(const [j,board] of boards.entries()){
   const positions=seen.get(board.id)||[];
   positions.push(board.x);
   seen.set(board.id,positions);
   if(board.x-docks[j].x>395)visitedEnd.add(board.id);
  }
  if(visitedEnd.size===docks.length&&boards.every((b,j)=>b.x-docks[j].x<5))break;
  tick(run);
 }
 assert.equal(run.deaths,0);
 for(const [id,positions] of seen){
  const dock=docks.find(b=>b.id===id);
  assert.ok(Math.max(...positions)-dock.x>395,id);
  const turnaround=positions.indexOf(Math.max(...positions));
  assert.ok(positions.slice(turnaround).some(x=>x<dock.x+25),id);
 }
 navigate(run,625,127,false,q=>q.player.grounded&&on(q.player,trollSolids(q,scene).find(b=>b.id==='final-ride-a')));
 assert.equal(run.deaths,0);
});

test('The first ferry rains on a standing rider, allows a dodge and carries a rider into the spikes',()=>{
 const run=createRun(49),scene=scenes[49];
 const onFirst=q=>q.player.grounded&&on(q.player,trollSolids(q,scene).find(b=>b.id==='final-ride-a'));
 solveFinale(run,true,'first-ferry');
 assert.equal(run.troll.reverse,false);
 assert.ok(onFirst(run));
 const oldDirection=structuredClone(run);
 hold(oldDirection,210,-1);
 assert.equal(oldDirection.phase,'dead');
 assert.ok(oldDirection.player.x<645);
 for(let i=0;i<200&&!run.troll.finalShowers[0].volley;i++)tick(run);
 assert.ok(run.troll.finalShowers[0].volley);
 assert.equal(run.troll.finalShowers[1].volley,undefined);
 const standing=structuredClone(run);
 hold(standing,150);
 assert.equal(standing.lastThreat,'ferry-shower');
 assert.ok(onFirst(standing));
 assert.ok(trollHazards(standing,scene).some(b=>b.id===standing.lastThreat&&hit(standing.player,b)));
 hold(run,24,-1);
 hold(run,160);
 assert.equal(run.deaths,0);
 assert.ok(onFirst(run));
 for(const x of [773,823,852,877,922,953,971])navigate(run,x,127,false,
  q=>onFirst(q)&&Math.abs(q.player.x-x)<4,q=>!q.troll.swapRide);
 hold(run,350);
 assert.equal(run.lastThreat,'wrong-ferry-spikes');
 assert.ok(onFirst(run));
 assert.equal(run.troll.swapRide,false);
});

test('Normal input branches can hit independently aimed finale hazards',()=>{
 const run=createRun(49),scene=scenes[49],samples=[],leverCrossings=new Map();
 let frame=0;
 observeInputs(run,r=>{
  if(++frame%6===0)samples.push(structuredClone(r));
  for(const lever of scene.levers)if(r.troll.at[lever.id]!==undefined&&!leverCrossings.has(lever.id)){
   leverCrossings.set(lever.id,structuredClone(r));
  }
 });
 solveFinale(run);
 for(const [lever,spike] of [['final-lever-1','approach-spikes']]){
  const branch=leverCrossings.get(lever);
  for(let i=0;i<100&&!branch.player.grounded&&branch.phase==='playing';i++)tick(branch);
  hold(branch,145,1);
  assert.equal(branch.lastThreat,spike);
 }
 const pending=new Map([
  ['approach-spikes',[10,179]],['landing-spikes',[438,502]],['transfer-shower',[718,820]],
  ['drop-door',[775,850]],['rising-umbrella',[805,930]],['side-door',[1070,1240]],
  ['rise-door',[1470,1520]],['clearance-shower',[1599,1690]],
 ]);
 for(const sample of samples){
  if(![...pending.values()].some(([left,right])=>sample.player.x>=left&&sample.player.x<=right))continue;
  for(const direction of [-1,0,1])for(const jump of [false,true]){
   const branch=structuredClone(sample);
   hold(branch,180,direction,jump);
   if(branch.phase!=='dead'||!pending.has(branch.lastThreat))continue;
   assert.ok(trollHazards(branch,scene).some(b=>b.id===branch.lastThreat&&hit(branch.player,b)),branch.lastThreat);
   pending.delete(branch.lastThreat);
  }
  if(!pending.size)break;
 }
 assert.deepEqual([...pending.keys()],[]);

 for(const [id,x,y] of [['final-vanish',1044,133],['combo-1',1108,160]] as const){
  const branch=structuredClone(samples.find(r=>r.player.x>x-75&&r.player.x<x-30));
  navigate(branch,x,y,false,r=>{
   const board=trollSolids(r,scene).find(b=>b.id===id);
   return board&&r.player.grounded&&Math.abs(r.player.x-x)<3&&on(r.player,board);
  });
  hold(branch,65);
  assert.ok(!trollSolids(branch,scene).some(b=>b.id===id),id);
  assert.ok(branch.player.y+branch.player.h>y+10,id);
 }
});

test('The two roof bricks reveal only when a normal-size jump starts on the matching question block',()=>{
 const scene=scenes[49];
 for(const brick of scene.hidden.filter(b=>b.launchFrom)){
  const source=scene.hidden.find(b=>b.id===brick.launchFrom);
  assert.equal(brick.kind,'green');
  assert.equal(source.y-brick.y,35);
  assert.ok(brick.w<=29);
  const onFloor=createRun(49);
  Object.assign(onFloor.player,{x:brick.x+3,y:143,grounded:true});
  hold(onFloor,55,0,true);
  assert.equal(onFloor.revealed.has(brick.id),false);

  const launched=createRun(49);
  Object.assign(launched.player,{x:source.x+source.w-4,y:source.y-17,grounded:true});
  hold(launched,15,0,true);
  assert.ok(launched.revealed.has(brick.id),brick.id);
  assert.deepEqual(launched.troll.finalTaken,[]);
 }
});

test('Finale signs, checkpoint flags and question blocks have independent visible space',()=>{
 const scene=scenes[49],run=createRun(49),view=cameraFor(scene,run);
 const sign=scene.finaleSign,[hiddenSign]=scene.finalSigns;
 assert.equal(sign.lines.join(''),'有的时候路不一定一直向前');
 assert.equal(hiddenSign.lines.join(''),'你以为你很聪明吗？');
 assert.ok(sign.x>=view.x&&sign.x+sign.w<=view.x+view.width&&sign.y>=view.y&&sign.y+sign.h<=view.y+view.height);
 assert.ok(hiddenSign.x+hiddenSign.w<view.x);
 const flags=[...scene.checkpoints.map(p=>p.box),...scene.falseFlags];
 for(const box of [...scene.hidden,...flags])assert.ok(!hit(sign,box));
 for(const flag of flags)for(const block of scene.hidden)assert.ok(!hit({...flag,x:flag.x-9,w:flag.w+18},block));
 assert.ok(!scene.hidden.some(b=>b.x>=1192&&b.x+b.w<=1230),'the gap contains no question block');
 assert.equal(leverBodies(run,scene).length,3);
});

test('The finale placard stays where it was dragged after death and R and cannot support a jump early',()=>{
 const run=createRun(49),scene=scenes[49],sign=run.troll.drag;
 event(run,'click',sign.x+sign.w/2,sign.y+sign.h/2);
 simulate(run,{direction:0,jump:false,event:{type:'place',x:1200,y:120}});
 assert.equal(run.troll.drag.x,sign.x);
 event(run,'click',sign.x+sign.w/2,sign.y+sign.h/2);
 event(run,'place',210,125);
 const moved=structuredClone(run.troll.drag);
 assert.ok(moved.x>sign.x);
 assert.ok(!trollSolids(run,scene).some(b=>b.id===sign.id));
 hold(run,250,1);
 assert.equal(run.phase,'dead');
 wait(run,75);
 assert.deepEqual(run.troll.drag,moved);
 retryRun(run);
 assert.deepEqual(run.troll.drag,moved);
});

test('Returning to collect a forgotten placard leaves it at its last drop position',()=>{
 const run=createRun(49),scene=scenes[49];
 run.checkpoint={id:'final-mid',start:[1140,160],flags:[]};
 run.player.x=1140;
 run.troll.drag.x=410;
 const moved=structuredClone(run.troll.drag);
 event(run,'clear');
 assert.equal(run.player.x,scene.start[0]);
 assert.equal(run.checkpoint,null);
 assert.deepEqual(run.troll.drag,moved);
});

test('The final pit requires the placard, and the installed bridge survives retries',()=>{
 const run=createRun(49),scene=scenes[49],pit=scene.finalePit;
 solveFinale(run,true,'pit',true);
 const unbridged=structuredClone(run);
 navigate(unbridged,pit.left,160,false,r=>r.player.grounded&&r.player.x>=pit.left-5);
 const direction=unbridged.troll.reverse?-1:1;
 hold(unbridged,165,direction,true);
 assert.equal(unbridged.phase,'dead');
 assert.ok(unbridged.player.x<pit.right);
 const d=run.troll.drag,center=(pit.left+pit.right)/2;
 assert.ok(!d.bridge);
 event(run,'click',d.x+d.w/2,d.y+d.h/2);
 event(run,'place',center,pit.top);
 const installed=structuredClone(run.troll.drag);
 assert.equal(installed.bridge,true);
 assert.ok(trollSolids(run,scene).some(b=>b.id===d.id&&b.y===pit.top));
 retryRun(run);
 assert.deepEqual(run.troll.drag,installed);
 assert.equal(run.checkpoint?.id,'final-mid');
});

test('Finale input inversions compose and temporary effects leave the lever latched',()=>{
 const run=createRun(49),scene=scenes[49],[lever]=scene.levers;
 run.player.x=lever.x;
 tick(run,1);
 const first=run.troll.at[lever.id];
 assert.equal(run.troll.reverse,true);
 assert.equal(run.direction,-1);
 wait(run,20);
 assert.equal(run.troll.at[lever.id],first);
 run.troll.finalEffects.reverse=run.sceneTime+.035;
 tick(run,1);
 assert.equal(run.direction,1);
 run.troll.screenFlip=true;
 run.troll.finalEffects.flip=run.sceneTime+.07;
 tick(run,1);
 assert.equal(run.direction,-1);
 wait(run,4);
 tick(run,1);
 assert.equal(run.direction,1);
 wait(run,6);
 tick(run,1);
 assert.equal(run.direction,-1);
 assert.equal(run.troll.at[lever.id],first);
});
