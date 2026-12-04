import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,scenes} from '../public/assets/jiajia-pixel-world.js';
import {recordInputs,solveOld,solvePuzzle} from './helpers/campaign-pilot.ts';
import {replayGame} from '../lib/game-rankings.ts';
test('A single 40-stage campaign completes through normal inputs and validates on the server',()=>{
 const run=createRun(),log=recordInputs(run),visited=[];
 for(let i=0;i<40;i++){
  assert.equal(run.index,i);const scene=scenes[i];visited.push(scene.id);
  if(scene.puzzle)solvePuzzle(run);else solveOld(run);
  assert.equal(run.deaths,0,scene.name);
  assert.ok(run.index===i+1||i===39&&run.phase==='won',scene.name);
 }
 assert.equal(new Set(visited).size,40);assert.equal(run.phase,'won');
 const result=replayGame('pixel',0,log);assert.equal(result.deaths,0);assert.equal(result.duration,Math.round(run.elapsed*1000));
});
