import test from 'node:test';
import assert from 'node:assert/strict';
import {makeRun,step,rules,tools,collect,useBrush,generate,platformAlive,platformX,distance} from '../public/assets/jiajia-doodle-world.js';
import {earned,load,write,saveKey} from '../public/assets/jiajia-doodle-store.js';

function landing(kind='normal',x=180){
 const r=makeRun(47);r.items=[];r.enemies=[];
 r.platforms=[{id:900,x,y:300,w:80,kind,main:true,range:20,touched:null,broken:false}];
 Object.assign(r.player,{x,y:263,vy:220,vx:0});return r;
}
function pilot(r:any){
 const p=r.player,feet=p.y+p.h,apex=feet-(p.vy<0?p.vy*p.vy/(2*rules.gravity):0);
 const choices=r.platforms.filter((b:any)=>b.main&&platformAlive(b,r.time)&&b.y>=apex+5&&b.y>feet-130).sort((a:any,b:any)=>a.y-b.y);
 const target=choices[0];
 const error=target?distance(platformX(target,r.time),p.x)-p.vx*Math.abs(p.vx)/(2*rules.drag):0;
 return Math.abs(error)<4?0:Math.sign(error);
}
test('One-way landing, moving platform, edge wrap and friction use real crossing positions',()=>{
 const down=landing();step(down);assert.equal(down.landings,1);assert.equal(down.player.y+down.player.h,300);assert.equal(down.player.vy,-rules.jump);
 step(down);assert.equal(down.landings,1);
 const up=landing();up.player.y=267;up.player.vy=-220;step(up);assert.equal(up.landings,0);
 const side=landing();side.player.y=273;step(side,1);assert.equal(side.landings,0);
 const edge=landing('normal',358);edge.player.x=1;step(edge);assert.equal(edge.landings,1);
 const moving=landing('moving');moving.player.x=platformX(moving.platforms[0],rules.step);step(moving);assert.equal(moving.landings,1);
 const wrap=makeRun(1);wrap.player.x=.2;wrap.player.vx=-190;step(wrap,-1);assert.ok(wrap.player.x>350);
 for(let i=0;i<40;i++)step(wrap,0);assert.equal(wrap.player.vx,0);
});
test('Five platform types bounce once; temporary paper expires only after contact',()=>{
 const fragile=landing('fragile');step(fragile);assert.equal(fragile.landings,1);assert.equal(fragile.platforms.some(b=>b.id===900),false);
 const fade=landing('fade');assert.equal(platformAlive(fade.platforms[0],9000),true);step(fade);const tile=fade.platforms.find(b=>b.id===900)!;assert.equal(platformAlive(tile,fade.time+1.2),false);
 const spring=landing('spring');spring.shoes=3;step(spring);assert.equal(spring.player.vy,-rules.jump*1.5);assert.equal(spring.shoes,3);
 const shoes=landing();shoes.shoes=3;step(shoes);assert.equal(shoes.shoes,2);assert.equal(shoes.player.vy,-rules.jump*1.22);
});
test('All ten tools work, movement tools replace rather than stack, and flight ends safely',()=>{
 assert.equal(Object.keys(tools).length,10);
 for(const type of ['rocket','rotor','plane']){
  const r=makeRun(8);collect(r,type);assert.equal(r.flight?.type,type);
  collect(r,'rocket');assert.equal(r.flight?.left,3);collect(r,type);
  const seconds=r.flight!.left;
  const frozen=structuredClone(r);r.phase='paused';step(r,1,true);assert.deepEqual(r,{...frozen,phase:'paused',events:[]});r.phase='playing';
  for(let i=0;i<seconds*120+1;i++)step(r,0);
  assert.equal(r.flight,null);assert.equal(r.phase,'playing');assert.ok(r.invincible>0);
  assert.ok(r.platforms.some(b=>!b.main&&b.y>r.player.y&&b.y<r.player.y+150));
 }
 const r=makeRun(8);
 const plane=makeRun(8);const from=plane.player.x;collect(plane,'plane');for(let i=0;i<60;i++)step(plane,0);assert.ok(distance(plane.player.x,from)>20);
 collect(r,'umbrella');assert.equal(r.umbrella,true);r.player.vy=300;step(r);assert.ok(r.player.vy<=95);
 collect(r,'shield');collect(r,'rescue');collect(r,'brush');collect(r,'shoes');collect(r,'bookmark');
 assert.ok(r.shield&&r.rescue&&r.brush&&r.shoes===3&&r.bookmark===8);
 const tile={id:900,x:r.player.x,y:r.player.y-20,w:60,kind:'fade',touched:0,broken:false};r.platforms.push(tile);collect(r,'redpen');assert.equal(tile.kind,'normal');assert.equal(tile.touched,null);
});
test('Shield prevents one body collision, its grace period prevents instant repeat damage',()=>{
 const r=makeRun(8);r.items=[];r.enemies=[{id:9,x:r.player.x,y:r.player.y+18,r:12,phase:-rules.step*1.1}];
 collect(r,'shield');step(r);assert.equal(r.phase,'playing');assert.equal(r.shield,false);assert.ok(r.invincible>0);step(r);assert.equal(r.phase,'playing');
 r.invincible=0;r.enemies[0].y=r.player.y+18;step(r);assert.equal(r.phase,'dead');
});
test('Eraser saves once, and a brush reward requires an actual unrecoverable low fall',()=>{
 const r=makeRun(2);r.items=[];r.enemies=[];r.platforms=[];r.player.y=r.camera+620;r.player.vy=200;collect(r,'rescue');step(r);
 assert.equal(r.phase,'playing');assert.equal(r.rescue,false);assert.ok(r.player.y<r.camera+600);assert.ok(r.platforms.some(b=>b.kind==='cloud'));
 r.player.y=r.camera+620;step(r);assert.equal(r.phase,'dead');
 const b=makeRun(2);b.items=[];b.enemies=[];collect(b,'brush');assert.equal(useBrush(b),true);assert.equal(b.brushSaves,0);assert.equal(useBrush(b),false);
 b.platforms=[];b.player.y=b.camera+460;b.player.vy=180;collect(b,'brush');assert.equal(useBrush(b),true);assert.equal(b.brushSaves,1);assert.equal(useBrush(b),false);
 collect(b,'rocket');collect(b,'brush');assert.equal(useBrush(b),false);assert.equal(b.brush,true);
});
test('Generated main routes are reproducible and physically playable without random tools',()=>{
 assert.deepEqual(makeRun(47),makeRun(47));
 for(let seed=1;seed<=48;seed++){
  const r=makeRun(seed);
  for(let frame=0;frame<19000&&r.phase==='playing'&&r.highest<1300;frame++){
   r.items=[];r.enemies=[];step(r,pilot(r));
  }
  assert.equal(r.phase,'playing','seed '+seed);assert.ok(r.highest>=1300,'seed '+seed);
  assert.ok(r.platforms.length<70);
 }
});
test('High-altitude extreme seeds remain bounded; score and camera never move backwards',()=>{
 for(const seed of [0,1,0xffffffff]){
  const r=makeRun(seed);let score=0,camera=0;
  for(let i=0;i<10000;i++){
   if(i%300===0)collect(r,'rocket');step(r,0);
   assert.ok(r.highest>=score);assert.ok(r.camera<=camera);score=r.highest;camera=r.camera;
   assert.equal(r.phase,'playing');assert.ok(r.platforms.length<100);assert.ok(r.items.length<25);assert.ok(r.enemies.length<15);
  }
 }
 const r=makeRun(3);generate(r,-50000);const main=r.platforms.filter(b=>b.main).sort((a,b)=>b.y-a.y);
 for(let i=1;i<main.length;i++){
  assert.ok(main[i-1].y-main[i].y<rules.jump**2/(2*rules.gravity));
  assert.ok(Math.abs(distance(main[i].x,main[i-1].x))<61);
 }
});
test('Versioned progress preserves unrelated storage and rewards do not duplicate',()=>{
 const map=new Map([['old-game','keep']]);const storage={getItem:(k:string)=>map.get(k)||null,setItem:(k:string,v:string)=>map.set(k,v)};
 assert.deepEqual(earned({best:399,saves:2}),[]);
 const progress={best:1200,saves:3,sound:true,reduced:false};assert.equal(write(storage,progress),true);assert.deepEqual(load(storage),progress);assert.equal(map.get('old-game'),'keep');
 assert.deepEqual(earned(progress),['doodle-cloud','doodle-sky','doodle-brush']);assert.equal(new Set(earned(progress)).size,3);
 storage.setItem(saveKey,'broken');assert.equal(load(storage).best,0);assert.equal(write({setItem:()=>{throw Error()}},progress),false);
});
