import {uiActions} from '../public/assets/jiajia-pixel-fifty.js';
import {randomBytes,randomInt} from 'node:crypto';
import type {Database} from './db.ts';
import {fail} from './data.ts';
import {makeRun,step,developerRevive} from '../public/assets/jiajia-doodle-world.js';
import {shoot} from '../public/assets/jiajia-doodle-combat.js';
import {createRun,simulate,startScene,retryRun,noviceHelpAction,cancelSignAction} from '../public/assets/jiajia-pixel-world.js';

export const gameRules={doodle:'doodle-tilt-v1',pixel:'pixel-50-traps-v26'};
export function replayGame(game:string,seed:number,log:any[]){
 if(!Object.hasOwn(gameRules,game))fail(400,'未知游戏。');
 if(!Array.isArray(log)||!log.length||log.length>18000)fail(400,'操作记录长度无效。');
 const run=game==='doodle'?makeRun(seed):createRun();let frames=0;
 for(const row of log){
  if(!Array.isArray(row)||row.length<3||row.length>5)fail(400,'操作记录格式无效。');
  const [count,direction,action,ax,ay]=row;
  if(!Number.isInteger(count)||count<1||count>1200||!Number.isFinite(direction)||Math.abs(direction)>1||!Number.isInteger(action)||action<0||(game==='doodle'?(action>3&&action!==8):![0,1,2,3,8,16,32,64,128,256,noviceHelpAction,cancelSignAction,...Object.values(uiActions)].includes(action)))fail(400,'操作记录无效。');
  frames+=count;if(frames>432000)fail(400,'本局超过正式挑战的一小时时限。');
  if(action&8){
   if(count!==1)fail(400,'重试记录无效。');
   if(game==='doodle'){if(!developerRevive(run))fail(400,'本局不能再次复活。')}
   else{retryRun(run)}
   continue;
  }
  if(game==='pixel'&&action>=16){if(count!==1)fail(400,'交互记录必须是单帧。');const type=({...Object.fromEntries(Object.entries(uiActions).map(([k,v])=>[v,k])),16:'click',32:'place',64:'lec',128:'answer',256:'clear',[noviceHelpAction]:'novice',[cancelSignAction]:'cancel-sign'} as any)[action];if(!Number.isFinite(ax)||!Number.isFinite(ay)||Math.abs(ax)>2000||Math.abs(ay)>1000)fail(400,'交互坐标无效。');simulate(run,{direction:0,jump:false,event:{type,x:ax,y:ay}});continue;}
  if(ax!==undefined&&(!Number.isFinite(ax)||!Number.isFinite(ay)||Math.abs(ax)>10000000||Math.abs(ay)>10000000))fail(400,'射击方向无效。');
  for(let i=0;i<count;i++){
   if(game==='doodle'){
    if(run.phase!=='playing')fail(400,'失败后的操作记录无效。');
    step(run,direction,!!(action&1));
    if(action&2)shoot(run,ax===undefined?undefined:{x:ax,y:ay});
   }else{
    if(run.phase==='won')fail(400,'通关后的操作记录无效。');
    simulate(run,{direction,jump:!!(action&1),interact:!!(action&2)});
   }
  }
 }
 if(game==='doodle'&&run.phase!=='dead'||game==='pixel'&&run.phase!=='won')fail(400,'本局尚未达到有效结算。');
 return {score:game==='doodle'?run.highest:-run.deaths,duration:game==='doodle'?0:Math.round(run.elapsed*1000),deaths:game==='pixel'?run.deaths:0,revived:run.developerRevived?1:0,frames};
}
export async function createGameRankings(db:Database|null){
 if(db){
  await db.query(`CREATE TABLE IF NOT EXISTS jiajing.game_runs(id TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES jiajing.users(id),game TEXT NOT NULL,version TEXT NOT NULL,seed INTEGER NOT NULL,created BIGINT NOT NULL,settled BIGINT,score INTEGER,duration INTEGER,deaths INTEGER,revived INTEGER)`);
  await db.query(`CREATE TABLE IF NOT EXISTS jiajing.game_records(user_id INTEGER NOT NULL REFERENCES jiajing.users(id),game TEXT NOT NULL,version TEXT NOT NULL,first_id TEXT NOT NULL,best_id TEXT NOT NULL,PRIMARY KEY(user_id,game,version))`);
  await db.query('CREATE TABLE IF NOT EXISTS jiajing.finale_discoveries(player TEXT PRIMARY KEY,ordinal INTEGER NOT NULL UNIQUE)');
  await db.query("INSERT INTO jiajing.finale_discoveries(player,ordinal) VALUES('sequence',0) ON CONFLICT(player) DO NOTHING");
 }
 const check=(game:string)=>{if(!Object.hasOwn(gameRules,game))fail(400,'未知游戏。');return gameRules[game as keyof typeof gameRules]};
 async function board(game:string,kind:string,userId?:number,requestedVersion?:string){
  const current=check(game),version=requestedVersion||current;if(version!==current)fail(400,'排行榜仅提供当前规则版本。');if(!['first','best'].includes(kind))fail(400,'未知榜单。');
  if(!db)return {available:false,rows:[],mine:null,version};
  const field=kind==='first'?'first_id':'best_id';
  const cte=`WITH ranked AS (SELECT u.id AS player,u.nickname,r.score,r.duration,r.deaths,r.revived,RANK() OVER(ORDER BY r.score DESC,r.duration ASC) AS rank FROM jiajing.game_records g JOIN jiajing.game_runs r ON r.id=g.${field} JOIN jiajing.users u ON u.id=g.user_id WHERE g.game=? AND g.version=?)`;
  const rows=(await db.query(cte+' SELECT nickname,score,duration,deaths,revived,rank,player FROM ranked ORDER BY rank,player LIMIT 50',game,version)).rows;
  const own=userId?(await db.query(cte+' SELECT nickname,score,duration,deaths,revived,rank FROM ranked WHERE player=?',game,version,userId)).rows[0]:null;
  return {available:true,version,rows:rows.map(({player,...r})=>({...r,mine:player===userId})),mine:own||null};
 }
 async function begin(userId:number,game:string){
  const version=check(game);if(!db)fail(503,'排行榜暂不可用，可先进行练习。');
  await db.query('DELETE FROM jiajing.game_runs WHERE settled IS NULL AND created<?',Date.now()-7*86400000);
  const id=randomBytes(20).toString('hex'),seed=randomInt(0,2147483647);
  await db.query('INSERT INTO jiajing.game_runs(id,user_id,game,version,seed,created) VALUES(?,?,?,?,?,?)',id,userId,game,version,seed,Date.now());
  return {id,seed,version};
 }
 async function settle(userId:number,id:string,log:any[]){
  if(!db)fail(503,'排行榜暂不可用，请稍后重试。');
  const row=(await db.query('SELECT * FROM jiajing.game_runs WHERE id=? AND user_id=?',String(id).slice(0,40),userId)).rows[0];
  if(!row)fail(404,'找不到这局正式挑战。');
  if(!row.settled&&Date.now()-Number(row.created)>7*86400000)fail(410,'本局已超过七天入榜期限，本机成绩仍保留。');
  const version=check(row.game);if(row.version!==version)fail(409,'本局使用旧规则，只保留本机成绩。');
  let fresh=false;
  if(!row.settled){
   const result=replayGame(row.game,Number(row.seed),log);
   if(Date.now()-Number(row.created)+5000<result.frames/120*1000)fail(400,'操作时长与开局时间不符。');
   await db.transaction(async sql=>{
    // Lock the account row on PostgreSQL; SQLite serializes the whole transaction.
    await sql.query('UPDATE jiajing.users SET nickname=nickname WHERE id=?',userId);
    const current=(await sql.query('SELECT settled FROM jiajing.game_runs WHERE id=?',id)).rows[0];if(current.settled)return;
    await sql.query('UPDATE jiajing.game_runs SET settled=?,score=?,duration=?,deaths=?,revived=? WHERE id=?',Date.now(),result.score,result.duration,result.deaths,result.revived,id);
    const record=(await sql.query('SELECT r.score,r.duration FROM jiajing.game_records g JOIN jiajing.game_runs r ON r.id=g.best_id WHERE g.user_id=? AND g.game=? AND g.version=?',userId,row.game,version)).rows[0];
    fresh=!record||result.score>record.score||result.score===record.score&&result.duration<record.duration;
    await sql.query('INSERT INTO jiajing.game_records(user_id,game,version,first_id,best_id) VALUES(?,?,?,?,?) ON CONFLICT(user_id,game,version) DO NOTHING',userId,row.game,version,id,id);
    if(fresh)await sql.query('UPDATE jiajing.game_records SET best_id=? WHERE user_id=? AND game=? AND version=?',id,userId,row.game,version);
   });
  }
  const first=await board(row.game,'first',userId),best=await board(row.game,'best',userId);
  const result=(await db.query('SELECT score,duration,deaths,revived FROM jiajing.game_runs WHERE id=?',id)).rows[0];
  const {rows:[{n}]}=await db.query('SELECT COUNT(*) AS n FROM jiajing.game_records g JOIN jiajing.game_runs r ON r.id=g.best_id WHERE g.game=? AND g.version=? AND (r.score<? OR (r.score=? AND r.duration>?))',row.game,version,result.score,result.score,result.duration);
  return {ok:true,...result,first:first.mine,best:best.mine,fresh,exceeded:Number(n),version};
 }
 async function discoverFinale(browser:unknown,userId?:number){
  if(!db)fail(503,'发现者编号暂不可用。');
  if(typeof browser!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(browser))fail(400,'发现者标识无效。');
  const player=userId?'account:'+userId:'browser:'+browser;
  return db.transaction(async sql=>{
   // Serialize first discoveries across workers while keeping repeat claims idempotent.
   await sql.query("UPDATE jiajing.finale_discoveries SET ordinal=0 WHERE player='sequence'");
   const {rows:[existing]}=await sql.query('SELECT ordinal FROM jiajing.finale_discoveries WHERE player=?',player);
   if(existing)return {ordinal:Number(existing.ordinal)};
   const {rows:[next]}=await sql.query('INSERT INTO jiajing.finale_discoveries(player,ordinal) SELECT ?,MAX(ordinal)+1 FROM jiajing.finale_discoveries RETURNING ordinal',player);
   return {ordinal:Number(next.ordinal)};
  });
 }
 return {board,begin,settle,discoverFinale};
}
