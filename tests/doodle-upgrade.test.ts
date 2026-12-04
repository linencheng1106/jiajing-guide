import test from 'node:test';
import assert from 'node:assert/strict';
import {createTilt,tiltAxis,tiltMovement} from '../public/assets/jiajia-doodle-input.js';
import {makeRun,developerRevive,step} from '../public/assets/jiajia-doodle-world.js';

test('Tilt calibration handles screen rotation, dead zone and stale input',()=>{
 assert.equal(tiltMovement(12,10),0);assert.equal(tiltMovement(30,10),1);
 assert.ok(Math.abs(tiltAxis(20,0,90)-20)<1e-8);
 const t=createTilt();assert.equal(t.sample(null,0,0,10),false);
 t.sample(0,10,0,100);assert.equal(t.value(100),0);
 for(let i=1;i<30;i++)t.sample(0,-15,0,100+i*16);
 assert.equal(t.value(570),-1);assert.equal(t.value(2000),0);
 t.reset();t.sample(20,20,90,2100);assert.equal(t.value(2100),0);
});
test('Developer revive keeps the same run and score and cannot be claimed twice',()=>{
 const r=makeRun(42);r.phase='dead';r.highest=567;r.camera=-2000;
 r.items=[];r.platforms=[];r.enemies=[];const seed=r.seed,time=r.time;
 assert.equal(developerRevive(r),true);assert.equal(r.highest,567);
 assert.equal(r.seed,seed);assert.equal(r.time,time);assert.equal(r.invincible,2);
 assert.equal(r.platforms.length,1);assert.equal(r.items.length,0);
 step(r);assert.equal(r.phase,'playing');r.phase='dead';
 assert.equal(developerRevive(r),false);
});
