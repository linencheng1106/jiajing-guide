import test from 'node:test';import assert from 'node:assert/strict';
import {createRun,scenes,simulate,retryRun} from '../public/assets/jiajia-pixel-world.js';
import {trollSolids} from '../public/assets/jiajia-pixel-fifty.js';
import {cameraFor} from '../public/assets/jiajia-pixel-detail.js';
import {drawDarkness} from '../public/assets/jiajia-pixel-fifty-art.js';
const tick=r=>simulate(r,{direction:0,jump:false});
test('Darkness follows the player with a small transparent core and an opaque outer field',()=>{
 const s=scenes[10],r=createRun(10),calls=[],stops=[];const ctx={save(){},restore(){},createRadialGradient(...args){calls.push(args);return {addColorStop(...stop){stops.push(stop)}}},fillRect(...args){calls.push(args)}};
 drawDarkness(ctx,s,r,cameraFor(s,r));assert.equal(calls.length,0);
 r.sceneTime=5;Object.assign(r.player,{x:880,y:103});const v=cameraFor(s,r);assert.ok(v.x>600);assert.ok(r.player.x>v.x&&r.player.x<v.x+v.width);
 drawDarkness(ctx,s,r,v);assert.deepEqual(calls[0],[r.player.x+r.player.w/2,r.player.y+r.player.h*.55,s.lightRadius*.58,r.player.x+r.player.w/2,r.player.y+r.player.h*.55,s.lightRadius]);assert.ok(s.lightRadius>=28&&s.lightRadius<=36);assert.equal(stops[0][1],'rgba(6,11,19,0)');assert.equal(stops.at(-1)[1],'#060b13');
});
test('The extended dark route has working surprise movement and real collapsing supports',()=>{
 const s=scenes[10],r=createRun(10);assert.ok(s.right>1000);assert.equal(r.troll.monsters.length,3);assert.ok(s.hidden.length>=3);assert.ok(s.spikes.length>=4);
 const original=trollSolids(r,s).find(b=>b.id==='combo-0');Object.assign(r.player,{x:306,y:143,vy:0,grounded:true});for(let i=0;i<20;i++)tick(r);assert.notEqual(trollSolids(r,s).find(b=>b.id==='combo-0').x,original.x);
 const b=s.combo[1].box;Object.assign(r.player,{x:b.x+6,y:b.y-17,vy:0,grounded:true});for(let i=0;i<50;i++)tick(r);assert.ok(!trollSolids(r,s).some(b=>b.id==='combo-1'));retryRun(r);assert.ok(trollSolids(r,s).some(b=>b.id==='combo-1'));assert.ok(r.troll.monsters.every(m=>m.alive));
});
test('Dark-room ground spikes kill and its mid-route checkpoint restores safely',()=>{
 const r=createRun(10);Object.assign(r.player,{x:287,y:143,vy:0,grounded:true});tick(r);assert.equal(r.phase,'dead');
 retryRun(r);Object.assign(r.player,{x:478,y:143,vy:0,grounded:true});tick(r);assert.equal(r.checkpoint.id,'dark-rest');retryRun(r);assert.equal(r.player.x,478);for(let i=0;i<600;i++)tick(r);assert.equal(r.phase,'playing');assert.equal(r.deaths,2);
});
