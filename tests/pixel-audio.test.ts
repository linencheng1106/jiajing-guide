import assert from 'node:assert/strict';
import test from 'node:test';
import {pixelAudioCues,pixelAudioFrame,pixelTrack} from '../public/assets/jiajia-pixel-audio.js';
import {createRun,scenes,simulate} from '../public/assets/jiajia-pixel-world.js';

function step(run,input={direction:0,jump:false}){
 const before=pixelAudioFrame(run,scenes[run.index]);
 simulate(run,input);
 return pixelAudioCues(before,run,scenes[run.index]);
}

test('The score follows the chapter and preserves the real behavior of fake pause',()=>{
 assert.equal(pixelTrack('intro'),'menu');
 assert.equal(pixelTrack('play',0),'explore');
 assert.equal(pixelTrack('play',25),'quiet');
 assert.equal(pixelTrack('fake-pause',42),'finale');
 assert.equal(pixelTrack('pause',42),null);
 assert.equal(pixelTrack('suspend',42),null);
 assert.equal(pixelTrack('won',49),'ending');
});

test('Jump, death and respawn sound once per actual transition, including under novice help',()=>{
 const jump=createRun(49);
 assert.deepEqual(step(jump,{direction:0,jump:true}),['jump']);
 assert.deepEqual(step(jump,{direction:0,jump:true}),[]);

 for(const novice of [false,true]){
  const run=createRun(49);
  if(novice)for(let i=0;i<2;i++)simulate(run,{direction:0,jump:false,event:{type:'novice'}});
  Object.assign(run.player,{x:160,y:143,grounded:true});
  assert.deepEqual(step(run),novice?[]:['death']);
  if(novice){
   run.player.y=scenes[49].bottom+5;
   assert.deepEqual(step(run),['death']);
  }
  const audible=[];
  for(let i=0;i<90;i++)audible.push(...step(run));
  assert.deepEqual(audible,['respawn']);
  assert.equal(run.deaths,1);
 }
});

test('The real door plays once when clicked, with its own subsequent win cue',()=>{
 const run=createRun(49),door=scenes[49].exit;
 Object.assign(run.troll.doorShow,{stage:4,age:2});
 run.troll.swapRide=true;
 Object.assign(run.player,{x:door.x-18,y:143,grounded:true});
 step(run);
 const click={direction:0,jump:false,event:{type:'click',x:door.x+5,y:door.y+8}};
 assert.deepEqual(step(run,click),['door']);
 assert.deepEqual(step(run,click),[]);
 Object.assign(run.player,{x:door.x,y:143,grounded:true});
 const audible=[];
 for(let i=0;i<60;i++)audible.push(...step(run));
 assert.deepEqual(audible,['win']);
});
