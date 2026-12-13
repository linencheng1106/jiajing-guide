import assert from 'node:assert/strict';
import test from 'node:test';
import {createHellRun,createRun,novicePrompts,retryRun,scenes,simulate} from '../public/assets/jiajia-pixel-world.js';

const tick=run=>simulate(run,{direction:0,jump:false});
const ask=run=>simulate(run,{direction:0,jump:false,event:{type:'novice'}});

test('Closing novice help restores damage and keeps the Hell result assisted after reload',()=>{
 const run=createHellRun({point:'hell-gravity-entry'});
 ask(run);
 ask(run);
 ask(run);
 assert.equal(run.noviceStep,0);
 assert.equal(run.hellAssisted,true);
 assert.equal(novicePrompts[run.noviceStep],'已关闭本关无敌。');
 const saved={point:run.checkpoint.id,assisted:run.hellAssisted,invulnerable:run.noviceStep===2};
 assert.equal(createHellRun({point:saved.point,assisted:true}).noviceStep,2);
 const resumed=createHellRun(saved);
 assert.equal(resumed.noviceStep,0);
 assert.equal(resumed.hellAssisted,true);
 Object.assign(resumed.player,{x:1706,y:143,grounded:true});
 tick(resumed);
 assert.equal(resumed.phase,'dead');
 retryRun(resumed);
 assert.equal(resumed.noviceStep,0);
 assert.equal(resumed.player.x,1750);
 ask(resumed);
 ask(resumed);
 assert.equal(resumed.noviceStep,2);
});

test('The first novice click changes the prompt and still lets spikes kill',()=>{
 const run=createRun(49);
 ask(run);
 assert.equal(novicePrompts[run.noviceStep],'你以为你是菜鸟你就能跳关了吗？菜就多练！');
 Object.assign(run.player,{x:160,y:143,grounded:true});
 tick(run);
 assert.equal(run.phase,'dead');
 assert.equal(run.deaths,1);
});

test('The second novice click blocks spikes, poop, slimes and the fake checkpoint',()=>{
 const run=createRun(49),scene=scenes[49];
 ask(run);
 ask(run);
 assert.equal(novicePrompts[run.noviceStep],'开发者大发慈悲可怜可怜你，本关获得无敌效果');
 Object.assign(run.player,{x:160,y:143,grounded:true});
 run.troll.shots.push({x:160,y:143,w:12,h:13,vx:0,vy:0,kind:'poop'});
 const slime=run.troll.monsters.find(m=>!m.flight);
 Object.assign(slime,{x:160,y:148,left:160,right:160,vx:0,vy:0,behaviour:'patrol'});
 tick(run);
 assert.equal(run.phase,'playing');
 assert.equal(run.deaths,0);
 const flag=scene.falseFlags[0];
 Object.assign(run.player,{x:flag.x,y:flag.y,vy:0,grounded:true});
 tick(run);
 assert.equal(run.troll.sprungFlag,flag);
 assert.equal(run.phase,'playing');
});

test('Moving doors do not knock an invulnerable player back',()=>{
 const run=createRun(19),door=scenes[19].exit;
 ask(run);
 ask(run);
 Object.assign(run.troll.doorShow,{stage:4,age:2});
 Object.assign(run.player,{x:door.x,y:143,grounded:true});
 tick(run);
 assert.equal(run.troll.door.y,door.y);
 assert.equal(run.troll.slamAt,undefined);
 assert.equal(run.player.vy,0);
 assert.equal(run.phase,'playing');
});

test('The opened finale door accepts novice help without a recorded ferry transfer',()=>{
 const run=createRun(49),door=scenes[49].exit;
 ask(run);
 ask(run);
 Object.assign(run.troll.doorShow,{stage:4,age:2});
 Object.assign(run.player,{x:door.x-18,y:143,grounded:true});
 tick(run);
 const click={type:'click',x:door.x+6,y:door.y+11};
 simulate(run,{direction:0,jump:false,event:click});
 assert.equal(run.troll.open,true);
 assert.equal(run.troll.swapRide,false);
 assert.equal(run.checkpoint,null);
 Object.assign(run.player,{x:door.x,y:143,grounded:true});
 const unassisted=structuredClone(run);
 unassisted.noviceStep=0;
 tick(run);
 assert.equal(run.phase,'playing','opening animation must still finish');
 for(let i=0;i<55;i++){
  tick(run);
  tick(unassisted);
 }
 assert.equal(run.phase,'won');
 assert.equal(run.deaths,0);
 assert.equal(unassisted.phase,'playing');
});

test('An old falling trap still completes its movement through the shield',()=>{
 const run=createRun(1),trap=run.traps[0];
 ask(run);
 ask(run);
 Object.assign(run.player,{x:249,y:143,grounded:true});
 for(let i=0;i<60;i++)tick(run);
 assert.equal(trap.y,trap.end);
 assert.equal(trap.fallStep,1);
 assert.equal(run.phase,'playing');
 assert.equal(run.deaths,0);
});

test('Falling and R still reset the player, and novice help ends at the next room',()=>{
 const run=createRun(0),scene=scenes[0];
 ask(run);
 ask(run);
 run.player.y=scene.bottom+5;
 tick(run);
 assert.equal(run.phase,'dead');
 assert.equal(run.deaths,1);
 for(let i=0;i<75;i++)tick(run);
 assert.equal(run.phase,'playing');
 assert.equal(run.noviceStep,2);
 retryRun(run);
 assert.equal(run.noviceStep,2);
 assert.equal(run.deaths,2);
 Object.assign(run.player,{x:scene.exit.x,y:scene.exit.y,grounded:true});
 tick(run);
 assert.equal(run.index,1);
 assert.equal(run.noviceStep,0);
});
