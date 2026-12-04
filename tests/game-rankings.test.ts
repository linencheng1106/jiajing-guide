import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openSqlite} from '../lib/db-sqlite.ts';
import {createGameRankings,replayGame} from '../lib/game-rankings.ts';
import {makeRun,step,developerRevive} from '../public/assets/jiajia-doodle-world.js';
import {createRun,scenes} from '../public/assets/jiajia-pixel-world.js';
import {recordInputs,solveOld,solvePuzzle} from './helpers/campaign-pilot.ts';

import {solve} from './helpers/fifty-pilot.ts';
function finish(seed:number,revive=false){
 const r=makeRun(seed),log:any[]=[];
 for(let i=0;i<20000;i++){
  if(r.phase==='dead'){
   if(revive&&!r.developerRevived){developerRevive(r);log.push([1,0,8]);continue}break;
  }
  step(r,1);const last=log.at(-1);if(last&&last[2]===0&&last[0]<1200)last[0]++;else log.push([1,1,0]);
 }
 assert.equal(r.phase,'dead');return {r,log};
}
test('Server replay derives real score, checks terminal state and rejects forged controls',()=>{
 const {r,log}=finish(73,true),result=replayGame('doodle',73,log);
 assert.equal(result.score,r.highest);assert.equal(result.revived,1);
 assert.throws(()=>replayGame('doodle',73,[[2,0,8]]));
 assert.throws(()=>replayGame('doodle',73,[[1,0,0]]));
 assert.throws(()=>replayGame('doodle',73,[[900000,0,0]]));
 assert.throws(()=>replayGame('doodle',73,[[1,2,0]]));
 assert.throws(()=>replayGame('pixel',73,[[1,0,0]]));
});
test('First record is immutable, best improves, ties share ranks, retries are idempotent',async()=>{
 const folder=mkdtempSync(join(tmpdir(),'jiajing-ranks-'));
 // Kept inside the OS temporary directory; SQLite is closed by process exit.
 const db=openSqlite(folder),ranks=await createGameRankings(db);
 await db.query('INSERT INTO jiajing.users VALUES(?,?,?)',1,'test-a','同名');
 await db.query('INSERT INTO jiajing.users VALUES(?,?,?)',2,'test-b','同名');
 const submit=async(user:number,seed:number)=>{
  const ticket=await ranks.begin(user,'doodle');
  // Deterministic fixture seeds and elapsed wall time, never exposed by the API.
  await db.query('UPDATE jiajing.game_runs SET seed=?,created=? WHERE id=?',seed,Date.now()-3600000,ticket.id);
  const {log}=finish(seed);return {ticket,log,result:await ranks.settle(user,ticket.id,log)};
 };
 const first=await submit(1,73);const mine=(await ranks.board('doodle','first',1)).mine;
 const repeat=await ranks.settle(1,first.ticket.id,first.log);assert.equal(repeat.first.rank,mine.rank);
 const second=await submit(2,73);assert.equal(second.result.best.rank,1);assert.equal(repeat.best.rank,1);
 const rows=(await ranks.board('doodle','best')).rows;assert.equal(rows.length,2);assert.ok(rows.every(r=>r.rank===1));
 const ticket=await ranks.begin(1,'doodle');await db.query('UPDATE jiajing.game_runs SET created=? WHERE id=?',Date.now()-3600000,ticket.id);
 const log=finish(ticket.seed).log;await Promise.all([ranks.settle(1,ticket.id,log),ranks.settle(1,ticket.id,log)]);
 assert.equal((await db.query('SELECT COUNT(*) AS n FROM jiajing.game_records')).rows[0].n,2);
 assert.equal((await db.query('SELECT first_id FROM jiajing.game_records WHERE user_id=?',1)).rows[0].first_id,first.ticket.id);
 assert.equal((await ranks.board('pixel','best')).rows.length,0);
 assert.equal((await createGameRankings(null)).board instanceof Function,true);
 assert.equal((await (await createGameRankings(null)).board('doodle','best')).available,false);
 const campaign=createRun(),campaignLog=recordInputs(campaign);
 for(let i=0;i<50;i++)solve(campaign);
 const pixelSubmit=async(user:number,log:any[])=>{
  const t=await ranks.begin(user,'pixel');await db.query('UPDATE jiajing.game_runs SET created=? WHERE id=?',Date.now()-3600000,t.id);return ranks.settle(user,t.id,log);
 };
 const weaker=await pixelSubmit(1,[[1,0,8],...campaignLog]);assert.equal(weaker.deaths,campaign.deaths+1);
 const improved=await pixelSubmit(1,campaignLog);assert.equal(improved.fresh,true);assert.equal(improved.best.deaths,campaign.deaths);assert.equal(improved.first.deaths,campaign.deaths+1);
 const tied=await pixelSubmit(2,campaignLog);assert.equal(tied.best.rank,1);assert.equal(improved.best.rank,1);
 const slow=await pixelSubmit(1,[[120,0,0],...campaignLog]);assert.equal(slow.fresh,false);
 assert.equal(slow.best.duration,improved.duration);
 await db.query('INSERT INTO jiajing.game_runs(id,user_id,game,version,seed,created,settled,score,duration,deaths,revived) VALUES(?,?,?,?,?,?,?,?,?,?,?)','legacy-fixture',1,'pixel','pixel-40-v1',1,1,2,-7,500000,7,0);
 await db.query('INSERT INTO jiajing.game_records(user_id,game,version,first_id,best_id) VALUES(?,?,?,?,?)',1,'pixel','pixel-40-v1','legacy-fixture','legacy-fixture');
 assert.equal((await ranks.board('pixel','best',1,'pixel-50-audit-v5')).version,'pixel-50-audit-v5');
 const legacy=await ranks.board('pixel','best',1,'pixel-40-v1');assert.equal(legacy.mine.deaths,7);
 assert.equal((await ranks.board('pixel','best',1)).mine.deaths,campaign.deaths);
 assert.equal((await ranks.board('pixel','first',1)).mine.deaths,campaign.deaths+1);
});
