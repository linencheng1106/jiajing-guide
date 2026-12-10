import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,scenes,simulate,retryRun} from '../public/assets/jiajia-pixel-world.js';
import {trollBefore,trollSolids,stepBodies} from '../public/assets/jiajia-pixel-fifty.js';
import {cameraFor} from '../public/assets/jiajia-pixel-detail.js';
import {comboSolids} from '../public/assets/jiajia-pixel-combinations.js';
const tick=(r,d=0,jump=false)=>simulate(r,{direction:d,jump});

test('The removed universal continuation cannot silently return',()=>{
 for(const s of scenes)assert.ok(!s.hidden.some(b=>/^(long-head|chain-head)/.test(b.id)),s.number+' repeated surprise');
 const routes=scenes.filter(s=>s.identity).map(s=>s.platforms.filter(b=>b.x>=375).map(b=>[b.y,b.w,b.h]));
 assert.equal(new Set(routes.map(a=>JSON.stringify(a))).size,routes.length);
 assert.ok(scenes.filter(s=>s.hidden.some(b=>b.id.startsWith('combo-head'))).length<=3);
 const chain=[19,38,44,48,49].map(n=>JSON.stringify(stepBodies(scenes[n-1])));
 assert.equal(new Set(chain).size,chain.length);
});
test('Level 5 closes all four sides around the actual contact point, including a corner hit',()=>{
 for(const x of [82,96,106]){
 const r=createRun(4);Object.assign(r.player,{x,y:118,vy:0});r.revealed.add('question');tick(r);const c=r.troll.cage;assert.ok(c);
 for(let f=0;f<360;f++){tick(r,f%60<30?-1:1,f%17===0);assert.ok(r.player.x>=c.x-.01&&r.player.x+r.player.w<=c.x+c.w+.01);assert.ok(r.player.y-10>=c.y-.01&&r.player.y+r.player.h<=c.y+c.h+.01)}
 assert.equal(r.phase,'playing');assert.equal(trollSolids(r,scenes[4]).filter(b=>b.x===c.x-5||b.x===c.x+c.w).length,4);retryRun(r);assert.equal(r.troll.cage,undefined);assert.equal(r.deaths,1);
 }
});
test('Level 7 restores normal controls only at the final approach, and does not invert again',()=>{
 const r=createRun(6),s=scenes[6];r.player.x=s.restoreAt-1;
 assert.equal(trollBefore(r,s,{direction:1},1/120).direction,-1);
 r.player.x=s.restoreAt;assert.equal(trollBefore(r,s,{direction:1},1/120).direction,1);assert.ok(r.message.includes('恢复正常'));
 r.player.x=s.restoreAt-20;assert.equal(trollBefore(r,s,{direction:1},1/120).direction,1);
 retryRun(r);assert.equal(r.troll.reverse,true);
});
test('Level 8 gives a long invincible run before the late height restriction',()=>{
 const r=createRun(7),s=scenes[7];assert.equal(s.billboard.text,'吃了变大蘑菇不再惧怕任何怪物和陷阱！');
 const tunnel=trollSolids(r,s).find(b=>b.id==='low-tunnel');assert.ok(tunnel.x>s.right*.8);assert.ok(r.troll.monsters.length>=4);
 r.troll.size='big';Object.assign(r.player,{x:20,y:125,w:25,h:35});
 for(const kind of ['poop','spike','cloud','king','door','flag']){r.troll.shots=[{x:20,y:125,w:25,h:35,vx:0,vy:0,kind}];tick(r);assert.equal(r.phase,'playing',kind);}
 const m=r.troll.monsters[0];Object.assign(r.player,{x:m.x,y:m.y,w:25,h:35});tick(r);assert.equal(m.alive,false);
 r.troll.shots=[];Object.assign(r.player,{x:690,y:125,vy:0,grounded:true});for(let f=0;f<60;f++)tick(r,1);assert.ok(r.player.x+r.player.w<=tunnel.x+.01);
});
test('The dark exploration route extends beyond one view and keeps the camera with Jiajia',()=>{
 const r=createRun(10),s=scenes[10],v=cameraFor(s,r);assert.ok(s.right>v.width*2);assert.ok(s.exit.x>v.x+v.width);assert.ok(s.combo.length>=4);
 Object.assign(r.player,{x:900,y:143});r.sceneTime=5;const moved=cameraFor(s,r);assert.ok(moved.x>v.x+v.width);assert.ok(r.player.x>=moved.x&&r.player.x<moved.x+moved.width);assert.equal(s.lightRadius,34);
});

test('A dodge really vacates the expected landing, then returns for another attempt',()=>{
 const r=createRun(18),s=scenes[18],base=stepBodies(s)[1];r.troll.at.p1=0;r.sceneTime=.3;
 const moved=trollSolids(r,s).find(b=>b.id==='p1');assert.ok(moved.x>=base.x+base.w);
 const habitual={x:base.x+base.w/2-6,w:12};assert.ok(habitual.x+habitual.w<moved.x);
 r.sceneTime=1.5;assert.equal(trollSolids(r,s).find(b=>b.id==='p1').x,base.x);
 for(const scene of scenes)for(const c of scene.combo||[])if(c.kind==='slide')assert.ok(Math.abs(c.dx)>=25||Math.abs(c.dy)>=23);
});
test('Level 48 removes departed platforms and sinks only its last landing',()=>{
 const r=createRun(47),s=scenes[47];const last=stepBodies(s).length-1;r.troll.at['land'+last]=0;r.sceneTime=.4;
 assert.ok(trollSolids(r,s).find(b=>b.id==='p'+last).y>stepBodies(s)[last].y+20);
 assert.equal(trollSolids(r,s).find(b=>b.id==='p0').y,stepBodies(s)[0].y);
});
import {fiftyScenes} from '../public/assets/jiajia-pixel-fifty.js';
import {legacyScenes} from '../public/assets/jiajia-pixel-world.js';
test('Rebuilding the campaign does not append another copy of a continuation',()=>{
 const a=fiftyScenes(legacyScenes),b=fiftyScenes(legacyScenes);assert.deepEqual(a,b);assert.deepEqual(a,scenes);
});
