import test from 'node:test';import assert from 'node:assert/strict';
import {createRun,scenes,simulate} from '../public/assets/jiajia-pixel-world.js';
import {trollEvent,trollSolids,trollHazards,stepBodies} from '../public/assets/jiajia-pixel-fifty.js';
import {cameraFor,drawSkyCloud,drawCheckpointFlag} from '../public/assets/jiajia-pixel-detail.js';
import {navigate} from './helpers/campaign-pilot.ts';
import {solveRoofExit} from './helpers/fifty-pilot.ts';
const tick=(r,d=0,j=false)=>simulate(r,{direction:d,jump:j});
test('The level 26 mimic stays on its arena and obstructs an unchecked forward run',()=>{
 const r=createRun(25),m=r.troll.monsters[0];Object.assign(r.player,{x:180,y:143,grounded:true,vy:0});for(let k=0;k<250&&r.phase==='playing';k++){tick(r,1);assert.equal(m.alive,true);assert.ok(m.x>=m.left&&m.x<=m.right);}assert.equal(r.phase,'dead');
});
test('Retreating over the old cloud trigger never resets or teleports the active cloud',()=>{
 const r=createRun(26);Object.assign(r.player,{x:180,y:102});tick(r);assert.notEqual(r.troll.ambushCloud.phase,'dormant');for(let k=0;k<30;k++)tick(r);assert.equal(r.troll.ambushCloud.phase,'chase');
 for(const x of [10,90,10,130,10,180]){Object.assign(r.player,{x,y:143,vy:0});const before={...r.troll.ambushCloud};tick(r);const after=r.troll.ambushCloud;assert.ok(Math.hypot(after.x-before.x,after.y-before.y)<2);assert.equal(after.trigger,before.trigger);}
});
test('Cloud traps use the background cloud shape and palette before they grow spikes',()=>{
 const s=scenes[26],rects=[],r=(...a)=>rects.push(a);drawSkyCloud(r,{x:0,y:0,w:38,h:16},s);assert.deepEqual(rects,[['#536b87',0,5,38,7],['#536b87',7,0,22,16],['#536b87',29,7,8,5]]);const normal=rects.length;drawSkyCloud(r,{x:0,y:0,w:38,h:16},s,true);assert.ok(rects.length>normal*2);
});
test('Level 32 can be cleared after baiting the door off the ledge without a restart',()=>{
 const r=createRun(31),s=scenes[31];
 navigate(r,210,153,false,q=>q.player.x>=201&&q.player.grounded&&q.player.y>125);
 navigate(r,320,160,false,q=>q.troll.at.doorFell!==undefined&&q.player.x>298&&q.player.grounded);
 for(let i=0;i<90;i++)tick(r);
 assert.ok(r.troll.door.y>s.bottom);
 navigate(r,214,153);
 navigate(r,161,160);
 solveRoofExit(r);
 assert.equal(r.index,32);
 assert.equal(r.deaths,0);
});
test('The left exit is now a hidden obstacle room rather than an instant finish',()=>{
 const r=createRun(36),s=scenes[36],v=cameraFor(s,r);assert.ok(s.exit.x<-600);assert.ok(s.exit.x<v.x);for(let k=0;k<90;k++)tick(r,-1);assert.equal(r.index,36);assert.equal(r.phase,'playing');assert.ok(r.troll.secret);assert.ok(s.secretRoute.length>=8);assert.ok(s.hidden.filter(b=>b.id.startsWith('secret-head')).length>=3);assert.ok(r.troll.monsters.length);
});
test('Level 17 cracks are tied to landing and actually remove their support',()=>{
 const r=createRun(16),s=scenes[16],b=stepBodies(s)[0];Object.assign(r.player,{x:b.x+4,y:b.y-17,vy:0,grounded:true});for(let k=0;k<48;k++)tick(r);assert.ok(r.troll.broken.includes(0));assert.ok(!trollSolids(r,s).some(b=>b.id==='p0'));
});
test('All nine interface groups launch in order, including the bottom controls',()=>{
 const r=createRun(34),s=scenes[34];Object.assign(r.player,{x:530,y:40,grounded:false});tick(r);assert.equal(r.troll.hudActors.length,9);assert.deepEqual(r.troll.hudActors.map(a=>a.label),['关卡与倒下次数','开发者的提示','菜单','暂停','我是菜鸟','◀','▶','跳跃','重生 R']);for(const a of r.troll.hudActors)assert.ok(a.source<5?a.origin.y<cameraFor(s,r).y:a.origin.y>cameraFor(s,r).y+216);assert.ok(trollHazards(r,s).some(b=>b.type==='ui'));
});
test('The fake checkpoint looks normal until contact, then sprouts real spikes',()=>{
 const rects=[];drawCheckpointFlag((...a)=>rects.push(a),156,160,false);assert.equal(rects[0][0],'#80bda9');const r=createRun(38),s=scenes[38];Object.assign(r.player,{x:155,y:143,grounded:true});tick(r);assert.ok(r.troll.at.fakeFlag!==undefined);for(let k=0;k<14&&r.phase==='playing';k++)tick(r);assert.ok(trollHazards(r,s).some(b=>b.x===154&&b.type==='spike'));assert.equal(r.phase,'dead');
});
test('The pause gameplay object is the full pause menu and supports live movement',()=>{
 const r=createRun(42),s=scenes[42];assert.equal(r.troll.drag,null);trollEvent(r,s,{type:'click',x:150,y:50});assert.equal(r.troll.drag.pausePanel,true);const x=r.player.x;tick(r,1);assert.ok(r.player.x>x);trollEvent(r,s,{type:'click',x:150,y:65});trollEvent(r,s,{type:'place',x:150,y:130});const panel=trollSolids(r,s).find(b=>b.id==='sign');assert.equal(panel.y,130);Object.assign(r.player,{x:145,y:113,vy:0,grounded:true});for(let k=0;k<20;k++)tick(r);assert.equal(r.player.y+r.player.h,130);
});
test('Wild slimes have separate hop, dash, and flight behaviours',()=>{
 const r=createRun(44);assert.equal(r.troll.monsters.length,6);assert.ok(r.troll.monsters.some(m=>m.flight));Object.assign(r.player,{x:230,y:100});tick(r);assert.ok(r.troll.monsters.some(m=>m.behaviour==='jump'&&m.vy<0));Object.assign(r.player,{x:300,y:40});tick(r);assert.ok(r.troll.monsters.some(m=>m.dashed&&Math.abs(m.vx)>=100));
});
test('Confetti appears in the current doorway view instead of the start of the level',()=>{
 const r=createRun(45),s=scenes[45];Object.assign(r.player,{x:s.exit.x-50,y:143,grounded:true});for(let k=0;k<70;k++)tick(r);const v=cameraFor(s,r),shots=r.troll.shots.filter(a=>a.kind==='confetti');assert.ok(shots.length);assert.ok(shots.every(a=>a.x>=v.x&&a.x<=v.x+v.width&&a.y>=v.y&&a.y<v.y+v.height));
});
test('The expanded vanishing route has timed-collapse boards and an aerial obstruction',()=>{
 const r=createRun(47),s=scenes[47];assert.ok(stepBodies(s).length>=12);assert.ok(r.troll.monsters.some(m=>m.flight));const b=stepBodies(s)[2];Object.assign(r.player,{x:b.x+3,y:b.y-17,vy:0,grounded:true});for(let k=0;k<40;k++)tick(r);assert.ok(r.troll.broken.includes(2));assert.ok(!trollSolids(r,s).some(b=>b.id==='p2'));
});
test('The finale has six question blocks, two roof-route bricks and two transfer platforms',()=>{
 const r=createRun(49),s=scenes[49];
 assert.equal(r.troll.drag.text,'有的时候路不一定一直向前');
 assert.equal(s.hidden.filter(b=>b.id.startsWith('final-question-')).length,6);
 assert.equal(s.hidden.filter(b=>b.id.startsWith('final-head-')&&!b.effect).length,2);
 assert.ok(s.right>=4*352);
 assert.ok(trollSolids(r,s).some(b=>b.id==='final-ride-a'));
 assert.ok(trollSolids(r,s).some(b=>b.id==='final-ride-b'));
});
test('About three quarters of the rooms have a deliberately placed head surprise',()=>{
 const count=scenes.filter(s=>s.hidden.length||[17,19].includes(s.troll)).length;assert.ok(count>=39);
});
