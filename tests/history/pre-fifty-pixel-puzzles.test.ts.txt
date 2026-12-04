import test from 'node:test';
import assert from 'node:assert/strict';
import {createRun,scenes,simulate,startScene} from '../public/assets/jiajia-pixel-world.js';
import {actionSolids} from '../public/assets/jiajia-pixel-remaster.js';
import {navigate,advance,solvePuzzle} from './helpers/campaign-pilot.ts';
const make=key=>createRun(scenes.findIndex(s=>s.puzzle===key));
test('All 25 replacement rooms complete using normal movement and physical interactions',()=>{
 const rooms=scenes.filter(s=>s.remastered);assert.equal(rooms.length,25);assert.equal(new Set(scenes.map(s=>s.id)).size,40);
 for(const scene of rooms){const r=createRun(scene.number-1);solvePuzzle(r);assert.equal(r.deaths,0,scene.name);assert.ok(r.index!==scene.number-1||r.phase==='won',scene.name)}
});
test('The book weight punishes a blind charge, but a bait and retreat has a safe route',()=>{
 const blind=make('book');for(let i=0;i<300&&blind.phase==='playing';i++)simulate(blind,{direction:1,jump:false});assert.equal(blind.phase,'dead');
 const safe=make('book');solvePuzzle(safe);assert.equal(safe.deaths,0);
});
test('A moving parcel carries a standing character horizontally with the visible body',()=>{
 const r=make('parcel'),s=scenes[r.index];navigate(r,138,148);const before=r.player.x,platform=actionSolids(r,s)[0].x;
 for(let i=0;i<60;i++)advance(r,{direction:0,jump:false});
 assert.ok(Math.abs(r.player.x-before)>3);assert.ok(Math.abs((r.player.x-before)-(actionSolids(r,s)[0].x-platform))<.01);assert.equal(r.deaths,0);
});
test('Lamp and mirror change real collision surfaces, and retries reset the objects',()=>{
 for(const key of ['shadow','mirror']){const r=make(key),s=scenes[r.index],before=actionSolids(r,s).map(p=>p.id).join();if(key==='shadow')navigate(r,64);advance(r,{direction:0,jump:false,interact:true});assert.notEqual(actionSolids(r,s).map(p=>p.id).join(),before);startScene(r);assert.equal(actionSolids(r,s).map(p=>p.id).join(),before)}
});
test('The no-jump room reacts to actual ceiling contact, not a global jump detector',()=>{
 const r=make('flow');for(let i=0;i<30;i++)advance(r,{direction:0,jump:i===0});
 assert.equal(r.phase,'playing');assert.equal(r.action.mode,0);
 for(let i=0;i<70;i++)advance(r,{direction:0,jump:false});navigate(r,114,155);
 for(let i=0;i<25&&r.action.mode===0;i++)advance(r,{direction:0,jump:i===0});
 assert.equal(r.action.mode,1);
});
test('A magnet used from the left bank brings an out-of-reach plate back',()=>{
 const r=make('magnet'),s=scenes[r.index];advance(r,{direction:0,jump:false,interact:true});
 for(let i=0;i<240;i++)advance(r,{direction:0,jump:false});
 assert.ok(actionSolids(r,s)[0].x<110);assert.equal(r.deaths,0);
});

