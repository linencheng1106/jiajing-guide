import {createRun,notes,scenes,simulate,startScene,stepTime,worldFrame} from './jiajia-pixel-world.js';
import {drawWorld} from './jiajia-pixel-art.js';

const root=document.querySelector('#pixel-game');
const canvasPanel=`<section class="pixel-console" aria-label="像素异世界游戏">
 <div class="pixel-hud"><div><strong id="pixel-scene">${scenes[0].name}</strong><span id="pixel-deaths">倒下 0 次</span></div>
  <button type="button" data-pixel-action="notes" disabled>卷轴</button>
  <button type="button" data-pixel-action="pause" disabled>暂停</button>
 </div>
 <div class="pixel-stage" tabindex="0" role="region" aria-label="游戏区" aria-describedby="pixel-controls-help">
  <canvas width="${worldFrame.width}" height="${worldFrame.height}" aria-hidden="true">珈珈的像素异世界</canvas>
  <div class="pixel-overlay" hidden></div>
 </div>
 <p class="pixel-speech" role="status" aria-live="polite" aria-atomic="true"></p>
 <div class="pixel-controls"><div class="pixel-pad" aria-label="游戏方向和跳跃">
  <div><button type="button" data-pixel-key="left" aria-label="向左" disabled>◀</button>
   <button type="button" data-pixel-key="right" aria-label="向右" disabled>▶</button></div>
  <button type="button" data-pixel-key="jump" disabled>跳跃</button>
 </div>
 <div class="pixel-settings">
  <label><input type="checkbox" data-pixel-option="sound"> 音效</label>
  <label><input type="checkbox" data-pixel-option="motion"> 减少动画</label>
 </div></div>
 <p class="pixel-help" id="pixel-controls-help">方向键或 A / D 移动，空格、W 或 ↑ 跳。R 重试，Esc 暂停。触屏可同时按方向和跳跃。</p>
</section>`;

root.querySelector('#pixel-loading').outerHTML=canvasPanel;
const canvas=root.querySelector('canvas');
const ctx=canvas.getContext('2d',{alpha:false});
const stage=root.querySelector('.pixel-stage');
const overlay=root.querySelector('.pixel-overlay');
const message=root.querySelector('.pixel-speech');
const controls=[...root.querySelectorAll('[data-pixel-key]')];
const pauseButton=root.querySelector('[data-pixel-action="pause"]');
const notesButton=root.querySelector('[data-pixel-action="notes"]');
const motion=root.querySelector('[data-pixel-option="motion"]');
let run=null, mode='intro', sound=false, audio=null, previous=null, accumulator=0;
let savedPrize=false, pendingJump=false;
const held=new Map();
const keys=new Map([
 ['ArrowLeft','left'],['KeyA','left'],['ArrowRight','right'],['KeyD','right'],
 ['ArrowUp','jump'],['KeyW','jump'],['Space','jump'],
]);
motion.checked=matchMedia('(prefers-reduced-motion: reduce)').matches;

function clearInput(){
 held.clear();
 pendingJump=false;
 for(const button of controls)button.classList.remove('is-held');
}
function press(id,key){
 if(key==='jump'&&!held.has(id))pendingJump=true;
 held.set(id,key);
}
const secondsLabel=value=>{
 const total=Math.floor(value);
 return Math.floor(total/60)+':'+String(total%60).padStart(2,'0');
};
const button=(action,label,primary=false)=>`<button type="button" ${primary?'class="pixel-primary" ':''}data-pixel-action="${action}">${label}</button>`;
function setOverlay(next,focus=true){
 mode=next;
 overlay.hidden=next==='play';
 pauseButton.disabled=next==='intro'||next==='won';
 pauseButton.textContent=next==='play'?'暂停':'继续';
 notesButton.disabled=next==='intro'||next==='won';
 for(const control of controls)control.disabled=next!=='play';
 if(next!=='play')clearInput();
 if(next==='intro'){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>卷轴里有个传送阵</h2><p>我写的是新生指南，谁在最后一页加了传送阵？</p>${button('start','开始游戏',true)}</div>`;
 }else if(next==='pause'){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>游戏暂停</h2><div class="pixel-actions">${button('resume','继续',true)}${button('retry','重试本段')}${button('notes','看卷轴')}</div></div>`;
 }else if(next==='notes'){
  const rows=Array.from(run.found,([id,{failures}])=>`<li><strong>${notes[id][0]}</strong>${failures>=2?`<span>${notes[id][1]}</span>`:''}</li>`);
  overlay.innerHTML=`<div class="pixel-dialog"><h2>珈珈的卷轴</h2>${rows.length?`<ul>${rows.join('')}</ul>`:'<p>还没有发现机关。</p>'}${button('resume','继续游戏',true)}</div>`;
 }else if(next==='won'){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>珈珈回来了！</h2><p>已修订第零条。看到「沿着指示走」，先看看是谁写的。</p>
   <p>倒下 ${run.deaths} 次 · 用时 ${secondsLabel(run.elapsed)} · 发现 ${run.found.size} 个机关</p>
   <p>${savedPrize?'首通贴纸「像素珈珈」已加入贴纸册。':'已通关。当前浏览器无法保存贴纸。'}</p>
   <div class="pixel-actions">${button('start','再玩一局',true)}<a href="/assistant?scroll=games">回珈珈的卷轴</a><a href="/assistant?scroll=stickers">去贴纸册</a></div></div>`;
 }
 if(focus)(next==='play'?stage:overlay.querySelector('button'))?.focus({preventScroll:true});
}
const clearTunes=[
 {notes:[523,659,784],beat:.095},
 {notes:[392,523,494,659],beat:.105},
 {notes:[587,740,880,1175],beat:.085},
 {notes:[330,440,523,494,659],beat:.1},
 {notes:[392,523,659,784,1047,1319],beat:.11},
];
function soundFor(event,clearedStage){
 if(!sound||!audio||audio.state!=='running')return;
 const victory=event==='stage'||event==='win';
 const tune=victory?clearTunes[clearedStage]:null;
 const pitches=tune?.notes||{jump:[380],bump:[155],hurt:[175,117]}[event];
 if(!pitches)return;
 for(const [i,hz] of pitches.entries()){
  const oscillator=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime+i*(tune?.beat||.08);
  const length=victory&&i===pitches.length-1?.24:.13;
  oscillator.type='triangle';oscillator.frequency.value=hz;
  gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(.12,time+.012);
  gain.gain.exponentialRampToValueAtTime(.001,time+length);
  oscillator.connect(gain);gain.connect(audio.destination);
  oscillator.start(time);oscillator.stop(time+length+.01);
 }
}
const sceneLabel=root.querySelector('#pixel-scene');
const deathsLabel=root.querySelector('#pixel-deaths');
function paint(){
 const scene=scenes[run?.index||0];
 const sceneName=run?`${run.index+1} / ${scenes.length} · ${scene.name}`:scene.name;
 if(sceneLabel.textContent!==sceneName)sceneLabel.textContent=sceneName;
 const deaths='倒下 '+(run?.deaths||0)+' 次';
 if(deathsLabel.textContent!==deaths)deathsLabel.textContent=deaths;
 const speech=run?.message||'';
 if(message.textContent!==speech)message.textContent=speech;
 drawWorld(ctx,scene,run,motion.checked);
}
function frame(now){
 const incoming=previous===null?0:Math.min(.10,(now-previous)/1000);
 previous=now;
 if(mode==='play'){
  accumulator+=incoming;
  while(accumulator>=stepTime&&mode==='play'){
   accumulator-=stepTime;
   const active=[...held.values()];
   simulate(run,{direction:Number(active.includes('right'))-Number(active.includes('left')),jump:pendingJump});
   pendingJump=false;
   if(run.event){
    soundFor(run.event,run.event==='stage'?run.index-1:run.index);
    run.event='';
   }
   if(run.phase==='won'){
    savedPrize=document.dispatchEvent(new Event('jiajia:pixel-cleared',{cancelable:true}));
    setOverlay('won');
   }
  }
  paint();
 }else accumulator=0;
 requestAnimationFrame(frame);
}
function start(){
 run=createRun();accumulator=0;setOverlay('play');paint();
}
function retry(){
 startScene(run);accumulator=0;setOverlay('play');paint();
}
root.addEventListener('click',event=>{
 const action=event.target.closest('[data-pixel-action]')?.dataset.pixelAction;
 if(action==='start')start();
 else if(action==='retry'&&run)retry();
 else if(action==='pause'&&run)setOverlay(mode==='play'?'pause':'play');
 else if(action==='resume'&&run)setOverlay('play');
 else if(action==='notes'&&run)setOverlay('notes');
});
root.addEventListener('change',async event=>{
 const option=event.target.dataset.pixelOption;
 if(option==='motion'){paint();return}
 if(option!=='sound')return;
 sound=event.target.checked;
 if(sound){
  try{audio??=new AudioContext();await audio.resume()}
  catch{sound=false;event.target.checked=false}
 }
});
for(const control of controls){
 control.addEventListener('pointerdown',event=>{
  if(mode!=='play'||event.button!==0)return;
  event.preventDefault();
  stage.focus({preventScroll:true});
  control.setPointerCapture(event.pointerId);
  press(event.pointerId,control.dataset.pixelKey);
  control.classList.add('is-held');
 });
 const release=event=>{
  held.delete(event.pointerId);
  if(![...held.values()].includes(control.dataset.pixelKey))control.classList.remove('is-held');
 };
 for(const type of ['pointerup','pointercancel','lostpointercapture'])control.addEventListener(type,release);
 control.addEventListener('click',event=>{
  if(event.detail===0&&mode==='play'&&control.dataset.pixelKey==='jump')pendingJump=true;
 });
}
document.addEventListener('keydown',event=>{
 if(!run||mode==='won'||!root.contains(document.activeElement)||event.altKey||event.ctrlKey||event.metaKey)return;
 if(event.code==='Escape'){
  event.preventDefault();
  if(!event.repeat)setOverlay(mode==='play'?'pause':'play');
  return;
 }
 if(mode!=='play')return;
 if(event.code==='KeyR'){
  event.preventDefault();if(!event.repeat)retry();
  return;
 }
 const key=keys.get(event.code);
 if(!key||(event.code==='Space'&&document.activeElement.matches('button,input,a')))return;
 event.preventDefault();
 if(!event.repeat)press(event.code,key);
});
document.addEventListener('keyup',event=>held.delete(event.code));
const pauseWhenAway=()=>{
 clearInput();
 if(mode==='play')setOverlay('pause',false);
};
window.addEventListener('blur',pauseWhenAway);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseWhenAway()});
root.addEventListener('focusout',event=>{
 if(event.relatedTarget&&!root.contains(event.relatedTarget))pauseWhenAway();
});

setOverlay('intro',false);
paint();
requestAnimationFrame(frame);
