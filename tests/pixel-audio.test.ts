import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {pixelAudioCues,pixelAudioFrame,pixelTrack} from '../public/assets/jiajia-pixel-audio.js';
import {createRun,createHellRun,sceneFor,scenes,simulate} from '../public/assets/jiajia-pixel-world.js';

function step(run,input={direction:0,jump:false}){
 const before=pixelAudioFrame(run,sceneFor(run));
 simulate(run,input);
 return pixelAudioCues(before,run,sceneFor(run));
}

test('The score follows the chapter and preserves the real behavior of fake pause',()=>{
 assert.equal(pixelTrack('intro'),'menu');
 assert.equal(pixelTrack('play',0),'explore');
 assert.equal(pixelTrack('play',25),'quiet');
 assert.equal(pixelTrack('fake-pause',42),'finale');
 assert.equal(pixelTrack('pause',42),null);
 assert.equal(pixelTrack('suspend',42),null);
 assert.equal(pixelTrack('won',49),'ending');
});

test('Hell uses existing soundtrack assets for ten distinct picks across four gameplay phases',()=>{
 const root=new URL('../public/assets/jiajia-pixel-soundtrack/',import.meta.url);
 const playlist=JSON.parse(readFileSync(new URL('playlist.json',root),'utf8'));
 const keys=['hell-route','hell-relay','hell-boss','hell-heart'];
 const tracks=keys.flatMap(key=>playlist[key]);
 assert.equal(new Set(tracks).size,10);
 for(const id of tracks)assert.ok(statSync(new URL(id+'.mp3',root)).size>1024);

 const run=createHellRun({point:'hell-rest-1'});
 const music=(mode='play')=>pixelTrack(mode,run.index,run);
 assert.equal(music(),'hell-route');
 run.player.x=3944;
 assert.equal(music(),'hell-relay');
 run.player.x=7306;
 assert.equal(music(),'hell-boss');
 run.troll.combat.heart={};
 assert.equal(music(),'hell-heart');
 assert.equal(music('pause'),null);
 run.troll.combat.heart=null;
 run.troll.combat.finished=true;
 assert.equal(music(),'ending');
 assert.equal(music('won'),'ending');
 assert.equal(pixelTrack('play',50,createHellRun(undefined,true)),'quiet');
});

test('Jump, death and respawn sound once per actual transition, including under novice help',()=>{
 const jump=createRun(49);
 assert.deepEqual(step(jump,{direction:0,jump:true}),['jump']);
 assert.deepEqual(step(jump,{direction:0,jump:true}),[]);

 for(const novice of [false,true]){
  const run=createRun(49);
  if(novice)for(let i=0;i<2;i++)simulate(run,{direction:0,jump:false,event:{type:'novice'}});
  Object.assign(run.player,{x:160,y:143,grounded:true});
  assert.deepEqual(step(run),novice?[]:['death']);
  if(novice){
   run.player.y=scenes[49].bottom+5;
   assert.deepEqual(step(run),['death']);
  }
  const audible=[];
  for(let i=0;i<90;i++)audible.push(...step(run));
  assert.deepEqual(audible,['respawn']);
  assert.equal(run.deaths,1);
 }
});

test('The real door plays once when clicked, with its own subsequent win cue',()=>{
 const run=createRun(49),door=scenes[49].exit;
 Object.assign(run.troll.doorShow,{stage:4,age:2});
 run.troll.swapRide=true;
 Object.assign(run.player,{x:door.x-18,y:143,grounded:true});
 step(run);
 const click={direction:0,jump:false,event:{type:'click',x:door.x+5,y:door.y+8}};
 assert.deepEqual(step(run,click),['door']);
 assert.deepEqual(step(run,click),[]);
 Object.assign(run.player,{x:door.x,y:143,grounded:true});
 const audible=[];
 for(let i=0;i<60;i++)audible.push(...step(run));
 assert.deepEqual(audible,['win']);
});


test('Hell attacks distinguish misses, shield blocks, armour hits and armour breaks',()=>{
 const attack=(run)=>{
  const heard=step(run,{direction:0,attack:'forward'});
  for(let i=0;i<45;i++)heard.push(...step(run));
  return heard;
 };
 const run=createHellRun();
 Object.assign(run.player,{x:30,y:143,grounded:true,facing:1});
 assert.deepEqual(attack(run),['slash']);
 const target={id:'sound-test-armour',x:55,y:145,w:16,h:12,kind:'shell',hp:2,alive:true,flight:true,
  home:55,flightHeight:145,flightRange:0,flightRise:0,vx:-30};
 run.troll.monsters=[target];
 assert.deepEqual(attack(run),['slash','guard-block']);
 assert.equal(target.hp,2);
 target.vx=30;
 assert.deepEqual(attack(run),['slash','armour-hit']);
 assert.deepEqual(attack(run),['slash','armour-break']);
 assert.equal(target.alive,false);
});

test('A gold shot charges, launches and is parried once each; a pause-time event cannot play it twice',()=>{
 const run=createHellRun({point:'hell-rest-7'});
 Object.assign(run.player,{x:5565,y:143,grounded:true,vy:0});
 const heard=step(run);
 const gold=run.troll.combat.bolts.find(b=>b.parry);
 assert.ok(gold);
 assert.deepEqual(heard,['gold-charge']);
 while(gold.x-run.player.x>34)heard.push(...step(run));
 heard.push(...step(run,{direction:0,attack:'forward'}));
 for(let i=0;i<48;i++)heard.push(...step(run));
 assert.deepEqual(heard,['gold-charge','gold-release','slash','parry','enemy-down']);
 assert.deepEqual(step(run,{direction:0,event:{type:'cancel-sign'}}),[]);
});


test('A Hell jump and a slash in the same step both have feedback',()=>{
 const run=createHellRun();
 assert.deepEqual(step(run,{direction:0,jump:true,attack:'forward'}),['jump','slash']);
 assert.deepEqual(step(run),[]);
});


test('A reflected gold shot produces a separate Boss break cue on impact',()=>{
 const run=createHellRun({point:'hell-boss-entry'});
 Object.assign(run.player,{x:7360,y:143,facing:1,grounded:true});
 const combat=run.troll.combat;
 combat.boss={id:'hell-boss',x:7418,y:125,w:36,h:35,hp:7,phase:3,mode:'attack',move:'shield',age:0,stun:0,facing:-1,turn:3};
 combat.bolts.push({id:'test-boss-gold',x:7396,y:141,w:10,h:10,vx:-120,vy:0,warning:0,parry:true,owner:'enemy',life:1,source:'hell-boss'});
 const heard=step(run,{direction:0,attack:'forward'});
 for(let i=0;i<65;i++)heard.push(...step(run));
 assert.deepEqual(heard,['slash','parry','boss-break']);
 assert.equal(combat.boss.hp,4);
});
