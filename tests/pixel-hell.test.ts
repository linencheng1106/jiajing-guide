import {createHellRun,sceneFor,simulate,retryRun} from '../public/assets/jiajia-pixel-world.js';
import {hellHazards,hellLevers,hellSolids} from '../public/assets/jiajia-pixel-hell.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {navigate,advance,observeInputs,recordInputs} from './helpers/campaign-pilot.ts';
test('Hell clears with normal inputs and every real flag survives reload and death',()=>{
 const r=createHellRun(),s=sceneFor(r),log=recordInputs(r),marks=new Map();
 observeInputs(r,q=>{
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
 for(const [x,y] of [[75,160],[143,160],[183,146],[223,133],[270,160],[322,160],[372,160],[452,160],[482,160],[525,143],[566,126],[609,145],[657,124],[702,144],[746,120],[800,143],[855,160],[953,160],[1008,160],[1037,139],[1089,160],[1136,160],[1195,129],[1230,160]])go(x,y);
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
 for(const [x,y] of [[2720,160],[2749,160],[2799,145],[2850,129],[2905,128],[2950,160],[2978,160],[3073,160],[3157,160],[3200,160]])go(x,y);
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
 for(const [x,y] of [[3747,141],[3827,141],[3885,160],[3954,160],[4003,160],[4035,143],[4078,124],[4124,142],[4169,124],[4215,142],[4259,130],[4290,160],[4334,160],[4412,160],[4462,160],[4524,160],[4563,160],[4600,142],[4638,123],[4684,140],[4748,160],[4792,160],[4858,160],[4891,143],[4933,126],[4973,142],[5041,160],[5096,160],[5138,148],[5179,134],[5224,123],[5255,140],[5284,160],[5345,160],[5375,160],[5440,144],[5486,132],[5522,146],[5567,160],[5640,160],[5674,160],[5693,143],[5741,127],[5795,140],[5845,160],[5911,160],[5971,160],[6003,140],[6055,123],[6119,160],[6203,160],[6251,160],[6302,160],[6355,160]])go(x,y);
 go(6415,160,q=>q.troll.at.doorReady!==undefined&&q.player.x>6400&&q.player.grounded);
 click('click',s.exit.x+8,s.exit.y+11);
 navigate(r,s.exit.x+6,160,true);
 assert.equal(r.phase,'won');
 assert.equal(r.deaths,0);
 assert.equal(marks.size,7);
 assert.equal(s.levers.length,13);
 assert.ok(Object.keys(r.troll.used).length>=8);
 for(const id of [1,4,5,10,11,13])assert.ok(r.troll.used['hell-lever-'+id],'main lever '+id+' was skipped');
 assert.ok(r.elapsed>=87);
 const replay=createHellRun();
 for(const [count,direction,action,x,y] of log){
  for(let i=0;i<count;i++)simulate(replay,{direction,jump:action===1,event:action===16||action===32?{type:action===16?'click':'place',x,y}:undefined});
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
