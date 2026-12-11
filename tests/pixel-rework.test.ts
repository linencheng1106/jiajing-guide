import assert from 'node:assert/strict';
import test from 'node:test';
import {createRun, retryRun, scenes, simulate} from '../public/assets/jiajia-pixel-world.js';
import {trollEvent, trollHazards, trollSolids} from '../public/assets/jiajia-pixel-fifty.js';
import {cameraFor} from '../public/assets/jiajia-pixel-detail.js';
import {navigate} from './helpers/campaign-pilot.ts';

const tick = (run, direction=0, jump=false) => simulate(run, {direction,jump});
const wait = (run, ticks) => {for(let i=0;i<ticks;i++)tick(run)};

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
  navigate(run,82,160,false,q=>q.troll.flag);
  assert.equal(run.troll.flag,true);
  assert.deepEqual(scene.upperSpikes,cloned);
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

test('The first level 44 board only counts a new approach and remembers its order on retry',()=>{
 const run=createRun(43),scene=scenes[43];
 function approach(){
  for(let i=0;i<130&&run.player.x+run.player.w<88;i++)tick(run,1);
  return trollSolids(run,scene).find(b=>b.id==='p0');
 }
 assert.ok(approach().x>92);
 assert.equal(run.troll.boardAttempts,1);
 wait(run,8);
 assert.equal(run.troll.boardAttempts,1);
 retryRun(run);
 approach();
 assert.equal(run.troll.boardAttempts,2);
 retryRun(run);
 approach();
 wait(run,14);
 assert.equal(run.troll.boardAttempts,3);
 assert.ok(trollSolids(run,scene).find(b=>b.id==='p0').y>143);
});

test('The back half of level 41 requires the player to observe the obstacle timing',()=>{
 const run=createRun(40);
 for(const [x,y] of [[330,160],[650,160],[969,20],[1080,160]])navigate(run,x,y);
 const unchanged=structuredClone(run);
 for(let i=0;i<400&&unchanged.phase==='playing';i++)tick(unchanged);
 assert.equal(unchanged.deaths,1);
 for(const [x,y] of [[1166,20],[1240,160],[1323,20],[1430,160]])navigate(run,x,y);
 navigate(run,scenes[40].exit.x,160,true);
 assert.equal(run.deaths,0);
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
 while(run.player.x<171)tick(run,1);
 for(const x of [230,300,390,470])navigate(run,x,160);
 navigate(run,539,160,false,q=>q.player.grounded&&q.player.x>=531&&q.player.x<=537);
 const seen=new Map();
 for(let i=0;i<3800&&run.phase==='playing';i++){
  for(const board of trollSolids(run,scene).filter(b=>b.id?.startsWith('final-ride'))){
   const positions=seen.get(board.id)||[];
   positions.push(board.x);
   seen.set(board.id,positions);
  }
  tick(run);
 }
 assert.equal(run.deaths,0);
 for(const positions of seen.values()){
  assert.ok(Math.max(...positions)-positions[0]>395);
  const turnaround=positions.indexOf(Math.max(...positions));
  assert.ok(positions.slice(turnaround).some(x=>x<positions[0]+25));
 }
});
