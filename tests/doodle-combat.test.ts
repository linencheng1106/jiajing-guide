import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRun,step,rules} from '../public/assets/jiajia-doodle-world.js';
import {shoot,advanceCombat,aimFromClient,aimForSources,muzzle} from '../public/assets/jiajia-doodle-combat.js';
import {load,saveKey} from '../public/assets/jiajia-doodle-store.js';

function arena(){const r=makeRun(1);r.items=[];r.enemies=[];r.platforms=[];Object.assign(r.player,{x:180,y:300,vx:0,vy:0});return r}
const enemy=(kind='paper',y=200)=>({id:1,kind,hp:kind==='ink'?3:kind==='ghost'?2:1,x:188,y,r:13,phase:0});
test('Aim maps CSS coordinates and scroll into world coordinates independently of DPR',()=>{
 assert.deepEqual(aimFromClient(190,290,{left:10,top:20,width:360,height:540},-100),{x:180,y:170});
 assert.deepEqual(aimFromClient(100,155,{left:10,top:20,width:180,height:270},-100),{x:180,y:170});
 const r=arena();shoot(r,{x:0,y:500});assert.ok(r.bullets[0].vx<0);assert.ok(r.bullets[0].vy>0);
 assert.equal(shoot(r),false);r.time=.21;assert.equal(shoot(r,{x:300,y:0}),true);assert.ok(r.bullets[1].vx>0);
 r.player.vx=-20;assert.equal(muzzle(r).x,172);
});

test('Aimed bullets follow the actual pointer in every quadrant without angle snapping',()=>{
 for(const [dx,dy] of [[200,-10],[-200,-10],[200,10],[-200,10],[0,100],[1,-200]]){
  const r=arena(),origin=muzzle(r),target={x:origin.x+dx,y:origin.y+dy};
  shoot(r,target);const b=r.bullets[0];
  assert.ok(Math.abs(b.vx*dy-b.vy*dx)<1e-7);
  assert.ok(b.vx*dx+b.vy*dy>0);
 }
 const r=arena();shoot(r);assert.equal(r.bullets[0].vx,0);assert.ok(r.bullets[0].vy<0);
});

test('Keyboard and backup fire do not erase a pointer aim; each shot uses current bounds and camera',()=>{
 const inputs=new Map<any,any>([[7,{x:100,y:155}],['keyboard',null],['button8',null]]);
 assert.deepEqual(aimForSources(inputs,{left:10,top:20,width:180,height:270},-100),{x:180,y:170});
 inputs.set(7,{x:190,y:290});
 assert.deepEqual(aimForSources(inputs,{left:10,top:20,width:360,height:540},-200),{x:180,y:70});
 inputs.delete(7);assert.equal(aimForSources(inputs,{left:10,top:20,width:360,height:540},-200),undefined);
 inputs.clear();assert.equal(inputs.size,0);
});
test('Swept bullets hit the first body, never tunnel or hurt two targets',()=>{
 const r=arena();r.enemies=[enemy(),{...enemy('paper',100),id:2}];shoot(r);r.time=.5;advanceCombat(r,.5);
 assert.equal(r.kills,1);assert.equal(r.enemies.length,1);assert.equal(r.enemies[0].id,2);assert.equal(r.bullets.length,0);
 advanceCombat(r,.5);assert.equal(r.kills,1);
 const boss=arena();boss.enemies=[enemy('ink')];
 for(let hit=0;hit<3;hit++){boss.time+=.3;shoot(boss);advanceCombat(boss,.2);if(hit<2)assert.equal(boss.enemies[0].hp,2-hit)}
 assert.equal(boss.kills,1);assert.equal(boss.enemies.length,0);
 const miss=arena();miss.enemies=[{...enemy(),x:240}];shoot(miss);advanceCombat(miss,.5);assert.equal(miss.enemies[0].hp,1);
});
test('Only paper monsters can be stomped; dead monsters cannot hurt the player',()=>{
 const r=arena();r.enemies=[{...enemy('paper',300),x:180}];Object.assign(r.player,{y:287-r.player.h-1,vy:220});step(r);
 assert.equal(r.kills,1);assert.equal(r.phase,'playing');assert.ok(r.player.vy<0);assert.equal(r.enemies.length,0);step(r);assert.equal(r.phase,'playing');
 for(const kind of ['ghost','ink']){
  const r=arena();r.enemies=[{...enemy(kind,300),x:180}];Object.assign(r.player,{y:287-r.player.h-1,vy:220});for(let i=0;i<4&&r.phase==='playing';i++)step(r);assert.equal(r.phase,'dead');assert.equal(r.kills,0);
 }
 const side=arena();side.enemies=[{...enemy('paper',300),x:180}];side.player.y=290;step(side);assert.equal(side.phase,'dead');
});
test('Pause freezes bullets, retry clears combat, and v1 records remain historical',()=>{
 const r=arena();shoot(r);r.phase='paused';const snapshot=JSON.stringify(r.bullets);step(r);assert.equal(JSON.stringify(r.bullets),snapshot);assert.equal(shoot(r),false);
 const fresh=makeRun(1);assert.equal(fresh.bullets.length,0);assert.equal(fresh.kills,0);assert.equal(fresh.nextShot,0);
 const store=new Map([['jiajia.doodle.v1',JSON.stringify({best:967,saves:2,sound:true})]]);
 const progress=load({getItem:k=>store.get(k)||null});assert.equal(saveKey,'jiajia.doodle.v2');assert.equal(progress.best,0);assert.equal(progress.legacyBest,967);assert.equal(progress.saves,2);assert.equal(progress.sound,true);
});
test('Measured bounce reaches roughly 39 percent of the 540 high viewport',()=>{
 const r=arena();r.player.y=rules.start-r.player.h;r.player.vy=-rules.jump;let highest=r.player.y,at=0;
 for(let i=0;i<125;i++){step(r);if(r.player.y<highest){highest=r.player.y;at=r.time}}
 const rise=rules.start-r.player.h-highest;
 assert.ok(rise/rules.height>.37&&rise/rules.height<.40);assert.ok(at>.47&&at<.53);
});
