import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,scenes} from '../public/assets/jiajia-pixel-world.js';
import {recordInputs} from './helpers/campaign-pilot.ts';
import {solve,solveFinale} from './helpers/fifty-pilot.ts';
import {replayGame} from '../lib/game-rankings.ts';

test('50 action rooms and both finale routes complete with recorded legal inputs and server replay',()=>{
 const run=createRun(),log=recordInputs(run);
 for(let i=0;i<49;i++){
  assert.equal(run.index,i);
  const before=run.deaths;
  solve(run);
  assert.equal(run.deaths-before,i===12?5:0,'unexpected route death in '+(i+1));
  assert.equal(run.index,i+1);
 }
 assert.equal(new Set(scenes.map(s=>s.id)).size,50);
 for(const skipMushrooms of [false,true]){
  const finale=structuredClone(run),finaleLog=recordInputs(finale);
  solveFinale(finale,skipMushrooms);
  assert.equal(finale.phase,'won');
  assert.equal(finale.deaths,run.deaths);
  const result=replayGame('pixel',0,[...log,...finaleLog]);
  assert.equal(result.deaths,finale.deaths);
  assert.equal(result.duration,Math.round(finale.elapsed*1000));
 }
});
