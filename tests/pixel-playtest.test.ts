import test from 'node:test';import assert from 'node:assert/strict';
import {createRun,scenes,simulate,retryRun} from '../public/assets/jiajia-pixel-world.js';
import {stepBodies,trollSolids,trollHazards} from '../public/assets/jiajia-pixel-fifty.js';
import {signScreenBox} from '../public/assets/jiajia-pixel-detail.js';
const tick=(r,d=0,j=false)=>simulate(r,{direction:d,jump:j});
test('Habitual final jumps reveal the late head bricks; earlier takeoffs have a route',()=>{
 for(const [n,x,early] of [[17,820,805],[19,490,478]]){
  const s=scenes[n-1],last=stepBodies(s).at(-1),r=createRun(n-1);tick(r);Object.assign(r.player,{x,y:last.y-17,vy:0,grounded:true});tick(r,1,true);let bumped=false;for(let k=0;k<150&&r.phase==='playing';k++){tick(r,1);bumped||=r.revealed.has('last-head')}assert.ok(bumped,n+' missed head');assert.equal(r.phase,'dead',n+' late jump did not punish momentum');
  const safe=createRun(n-1);tick(safe);Object.assign(safe.player,{x:early,y:last.y-17,vy:0,grounded:true});tick(safe,1,true);for(let k=0;k<240&&safe.phase==='playing'&&safe.index===n-1;k++)tick(safe,1);assert.equal(safe.deaths,0,n+' early jump failed');assert.equal(safe.index,n,n+' early jump did not reach exit');
 }
});
test('Level 23 has a moving ride and a wall that blocks an unchecked passenger',()=>{
 const r=createRun(22),s=scenes[22],wall=s.platforms.find(b=>b.y===124);assert.ok(wall);const a=trollSolids(r,s).find(b=>b.id==='gauntlet-ride');for(let k=0;k<120;k++)tick(r);const next=trollSolids(r,s).find(b=>b.id==='gauntlet-ride');assert.ok(next.x>a.x);assert.ok(wall.y<next.y&&wall.y+wall.h>next.y);
});
test('Different stationary supports cannot teleport the rider between them',()=>{
 for(const n of [13,26,33]){const r=createRun(n-1),s=scenes[n-1];if(n===13)r.troll.corpses=[{x:170,y:220,w:27,h:9},{x:252,y:211,w:27,h:9}];const supports=trollSolids(r,s).filter(a=>a.id&&a.y<230);const last=supports.at(-1);Object.assign(r.player,{x:last.x+2,y:last.y-17,grounded:true,vy:0});const x=r.player.x,y=r.player.y;tick(r);assert.ok(Math.abs(r.player.x-x)<1,n+' horizontal teleport');assert.ok(Math.abs(r.player.y-y)<1,n+' vertical teleport');}
});
test('A lift wrapping to the bottom leaves its rider instead of teleporting them',()=>{
 const r=createRun(30),s=scenes[30];r.troll.flag=true;r.sceneTime=195/28-.002;const lift=trollSolids(r,s).find(a=>a.id==='lift0');Object.assign(r.player,{x:155,y:lift.y-17,vy:0,grounded:true});const y=r.player.y;tick(r);assert.ok(Math.abs(r.player.y-y)<1);assert.equal(r.phase,'playing');
});
test('Corpses form stable deep-pit steps, with unique support identities',()=>{
 const r=createRun(12);assert.ok(scenes[12].platforms.find(a=>a.x===73).y>=240);Object.assign(r.player,{x:250,y:227});retryRun(r);const c=trollSolids(r,scenes[12]).find(a=>a.corpse);assert.equal(c.id,'corpse-0');assert.equal(c.h,9);assert.ok(c.y>230);
});
test('The penultimate invisible blank is gone, leaving the final visible board',()=>{
 const r=createRun(20),s=scenes[20],steps=stepBodies(s),last=steps.at(-1),before=steps.at(-2),bodies=trollSolids(r,s);assert.ok(!bodies.some(b=>b.id==='p'+(steps.length-2)));assert.ok(bodies.some(b=>b.id==='p'+(steps.length-1)&&b.x===last.x));assert.ok(!bodies.some(b=>b.x===before.x+27));
});
test('Mirroring slimes keep the same horizontal speed as their player',()=>{
 for(const n of [26,33]){const r=createRun(n-1),m=r.troll.monsters[0],p=r.player;const gap=m.x-p.x;for(let k=0;k<25;k++)tick(r,1);assert.ok(Math.abs(m.x-p.x-gap)<.01,n+' changed gap');}
});
test('The level 32 door moves with the lower approach and stops when the player stops',()=>{
 const r=createRun(31),s=scenes[31];
 Object.assign(r.player,{x:270,y:143,grounded:true});
 for(let k=0;k<60;k++)tick(r);
 assert.equal(r.troll.door.x,s.exit.x,'walking around the back at ground level must not win');
 Object.assign(r.player,{x:247,y:143,grounded:true});
 r.troll.door.x=260;
 tick(r,1);
 assert.ok(r.troll.door.x>260);
 const x=r.troll.door.x;
 for(let k=0;k<30;k++)tick(r);
 assert.equal(r.troll.door.x,x);
 for(let k=0;k<125&&r.player.x<338;k++)tick(r,1);
 assert.ok(r.troll.at.doorFell!==undefined);
 for(let k=0;k<100;k++)tick(r);
 assert.ok(r.troll.door.y>s.bottom);
 assert.equal(r.index,31);
 assert.equal(r.deaths,0);
});
test('World signs scroll offscreen rather than clamping to the screen edge',()=>{
 const d={x:520,y:80,w:48,h:80},v={x:-32,y:-36,width:384,height:216},a=signScreenBox(d,v,960,540);assert.equal(a.visible,false);assert.ok(a.left>960);const b=signScreenBox(d,{...v,x:300},960,540);assert.equal(b.visible,true);assert.equal(a.left-b.left,332/384*960);assert.equal(signScreenBox({x:138,y:35,w:125,h:12},v,960,540).width,312.5);
});
import {dragSignTo} from '../public/assets/jiajia-pixel-detail.js';
test('Dragging keeps the grabbed corner under the pointer instead of snapping the sign center',()=>{
 const box={x:100,y:80,w:48,h:80},moved=dragSignTo(box,{x:105,y:85},{x:110,y:95});assert.deepEqual(moved,{x:105,y:90,w:48,h:80});assert.equal(moved.x+5,110);assert.equal(moved.y+5,95);
});
test('Restoring controls arms a spike behind the player to punish holding the old forward key',()=>{
 const r=createRun(6);Object.assign(r.player,{x:470,y:143,grounded:true});for(let k=0;k<40&&r.phase==='playing';k++)tick(r,-1);assert.equal(r.phase,'dead');
 const safe=createRun(6);Object.assign(safe.player,{x:470,y:143,grounded:true});for(let k=0;k<18;k++)tick(safe,1);assert.equal(safe.deaths,0);assert.ok(trollHazards(safe,scenes[6]).some(h=>h.x===449));
});
import {cameraFor} from '../public/assets/jiajia-pixel-detail.js';
test('The moving ride in level 23 is visible from the start',()=>{
 const r=createRun(22),s=scenes[22],view=cameraFor(s,r),step=trollSolids(r,s).find(b=>b.id==='gauntlet-ride');assert.ok(step.y>=view.y&&step.y+step.h<=view.y+view.height);
});
test('The leftward secret route in level 37 keeps a steady camera pace',()=>{
 const r=createRun(36),s=scenes[36],views=[];
 assert.ok(cameraFor(s,r).x>=-112);
 for(const x of [-100,-150,-200]){r.player.x=x;views.push(cameraFor(s,r).x)}
 for(let i=1;i<views.length;i++)assert.ok(Math.abs(views[i]-views[i-1]+50)<.01);
});
