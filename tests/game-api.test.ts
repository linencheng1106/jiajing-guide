import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openSqlite} from '../lib/db-sqlite.ts';
import {createApi} from '../lib/api.ts';
import {makeRun,step} from '../public/assets/jiajia-doodle-world.js';
import {randomUUID} from 'node:crypto';

test('Game API requires a real session and same origin; score comes from replay',async()=>{
 const db=openSqlite(mkdtempSync(join(tmpdir(),'jiajing-game-api-'))),origin='http://127.0.0.1:4388';
 const send=await createApi({},db,{local:true,origin,storage:'sqlite'});
 const request=(path:string,body?:unknown,cookie='',source=origin)=>send(new Request(origin+'/api/'+path,body?{method:'POST',headers:{Origin:source,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body)}:{headers:{Cookie:cookie}}),'fixture-ip');
 assert.equal((await request('games/start',{game:'doodle'})).status,401);
 const auth=await request('auth/register',{identifier:'game-api-fixture',password:'fixture-only-test-password',nickname:'榜单测试'});
 const cookie=auth.headers.get('set-cookie')!.split(';')[0];assert.equal(auth.status,200);
 assert.equal((await request('games/start',{game:'doodle'},cookie,'https://elsewhere.example')).status,403);
 const ticket=await (await request('games/start',{game:'doodle'},cookie)).json();
 await db.query('UPDATE jiajing.game_runs SET created=? WHERE id=?',Date.now()-3600000,ticket.id);
 const r=makeRun(ticket.seed),log:any[]=[];
 for(let i=0;i<20000&&r.phase==='playing';i++){step(r,1);const last=log.at(-1);if(last&&last[0]<1200)last[0]++;else log.push([1,1,0])}
 const result=await request('games/settle',{id:ticket.id,log,score:999999999},cookie);
 assert.equal(result.status,200);const settled=await result.json();assert.equal(settled.score,r.highest);assert.equal(settled.best.rank,1);
 const board=await (await request('games/rankings?game=doodle&kind=best')).json();assert.equal(board.rows.length,1);
 assert.deepEqual(Object.keys(board.rows[0]).sort(),['nickname','score','duration','deaths','revived','rank','mine'].sort());
 assert.equal((await request('games/settle',{id:ticket.id,log})).status,401);
 assert.equal((await request('games/rankings?game=other')).status,400);
});

test('Finale discoverers receive a global ordinal that stays fixed on retry',async()=>{
 const db=openSqlite(mkdtempSync(join(tmpdir(),'jiajing-finale-discovery-'))),origin='http://127.0.0.1:4388';
 const send=await createApi({},db,{local:true,origin,storage:'sqlite'});
 const claim=(browser:string,source=origin)=>send(new Request(origin+'/api/games/finale-discovery',{
  method:'POST',headers:{Origin:source,'Content-Type':'application/json'},body:JSON.stringify({browser}),
 }),'discovery-fixture-ip');
 const first=randomUUID(),second=randomUUID();
 const results=await Promise.all([claim(first),claim(second),claim(first)]);
 const [one,two,retry]=await Promise.all(results.map(r=>r.json()));
 assert.deepEqual([one.ordinal,two.ordinal].sort(),[1,2]);
 assert.equal(retry.ordinal,one.ordinal);
 assert.equal((await claim('invalid')).status,400);
 assert.equal((await claim(randomUUID(),'https://elsewhere.example')).status,403);
});
