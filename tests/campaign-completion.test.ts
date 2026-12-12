import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,scenes,noviceHelpAction} from '../public/assets/jiajia-pixel-world.js';
import {recordInputs} from './helpers/campaign-pilot.ts';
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
