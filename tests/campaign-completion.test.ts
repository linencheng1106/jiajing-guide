import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,scenes,noviceHelpAction,simulate} from '../public/assets/jiajia-pixel-world.js';
import {observeInputs,recordInputs} from './helpers/campaign-pilot.ts';
import {solve,solveFinale} from './helpers/fifty-pilot.ts';
import {replayGame} from '../lib/game-rankings.ts';

test('All 50 rooms complete with recorded legal inputs and server replay',()=>{
 const run=createRun(),log=recordInputs(run);
 for(let i=0;i<49;i++){
  assert.equal(run.index,i);
  const before=run.deaths;
  solve(run);
  assert.equal(run.deaths-before,i===12?5:0,'unexpected route death in '+(i+1));
  assert.equal(run.index,i+1);
 }
 assert.equal(new Set(scenes.map(s=>s.id)).size,50);
 const finale=structuredClone(run),finaleLog=recordInputs(finale);
 solveFinale(finale);
 assert.equal(finale.phase,'won');
 assert.equal(finale.deaths,run.deaths);
 const result=replayGame('pixel',0,[...log,...finaleLog]);
 assert.equal(result.deaths,finale.deaths);
 assert.equal(result.duration,Math.round(finale.elapsed*1000));
 const help=[1,0,noviceHelpAction,0,0];
 const assisted=replayGame('pixel',0,[help,help,...log,...finaleLog]);
 assert.equal(assisted.deaths,result.deaths);
 assert.equal(assisted.duration,result.duration);
 const assistedFinale=replayGame('pixel',0,[...log,help,help,...finaleLog]);
 assert.equal(assistedFinale.deaths,result.deaths);
 assert.equal(assistedFinale.duration,result.duration);
});

test('Level 30 rewards linked jumps and the slime catches a late takeoff',()=>{
 const fast=createRun(29),log=recordInputs(fast);
 solve(fast);
 assert.equal(fast.index,30);
 assert.equal(fast.deaths,0);

 const delayed=createRun(29);
 for(const [duration,direction,action] of log){
  const jump=action===1;
  if(jump&&delayed.player.x>830&&delayed.player.grounded){
   for(let i=0;i<42&&delayed.phase==='playing';i++)simulate(delayed,{direction:0,jump:false});
   break;
  }
  for(let i=0;i<duration;i++)simulate(delayed,{direction,jump:jump&&i===0});
 }
 assert.equal(delayed.phase,'dead');
 assert.equal(delayed.message,'被史莱姆大王追上了。');
 assert.equal(delayed.deaths,1);
});

test('Levels 40 and 41 require their last jump or gravity change',()=>{
 for(const [level,approach] of [[40,785],[41,1415]]){
  const run=createRun(level-1);
  let approachRun;
  observeInputs(run,state=>{
   if(!approachRun&&state.index===level-1&&state.player.x>=approach&&state.player.grounded){
    approachRun=structuredClone(state);
   }
  });
  solve(run);
  assert.equal(run.index,level);
  assert.equal(run.deaths,0);
  assert.ok(approachRun);
  for(let i=0;i<150&&approachRun.phase==='playing'&&approachRun.index===level-1;i++){
   simulate(approachRun,{direction:1,jump:false});
  }
  assert.equal(approachRun.phase,'dead','level '+level+' let the player run through the final traps');
 }
});
