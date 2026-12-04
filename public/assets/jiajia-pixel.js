import {characterReady,characterLoaded} from './jiajia-pixel-character.js';
import {artSize,cameraFor} from './jiajia-pixel-detail.js';
import {actionPrompt,actionCaption} from './jiajia-pixel-remaster.js';
import {createChallenge,mountRankings} from './jiajia-rankings.js';
import {puzzlePrompt} from './jiajia-pixel-puzzles.js';
import {createRun,legacyIndex,notes,scenes,simulate,startScene,stepTime,worldFrame} from './jiajia-pixel-world.js';
import {drawWorld} from './jiajia-pixel-art.js';
import {clearTunes} from './jiajia-pixel-levels.js';

const root=document.querySelector('#pixel-game');
const canvasPanel=`<section class="pixel-console" aria-label="像素异世界游戏">
 <div class="pixel-hud"><div><strong id="pixel-scene">${scenes[0].name}</strong><span id="pixel-deaths">倒下 0 次</span></div>
  <button type="button" data-pixel-action="notes" disabled>卷轴</button>
  <button type="button" data-pixel-action="pause" disabled>暂停</button>
 </div>
 <div class="pixel-stage" tabindex="0" role="region" aria-label="游戏区" aria-describedby="pixel-controls-help">
  <canvas width="${artSize.width}" height="${artSize.height}" aria-hidden="true">珈珈的像素异世界</canvas>
  <div class="pixel-world-label" hidden></div><div class="pixel-overlay" hidden></div>
 </div>
 <p class="pixel-speech" role="status" aria-live="polite" aria-atomic="true"></p>
 <div class="pixel-controls"><div class="pixel-pad" aria-label="游戏方向和跳跃">
  <div><button type="button" data-pixel-key="left" aria-label="向左" disabled>◀</button>
   <button type="button" data-pixel-key="right" aria-label="向右" disabled>▶</button></div>
  <button type="button" data-pixel-key="interact" disabled>互动 E</button><button type="button" data-pixel-key="jump" disabled>跳跃</button>
 </div>
 <div class="pixel-settings">
  <label><input type="checkbox" data-pixel-option="sound"> 音效</label>
  <label><input type="checkbox" data-pixel-option="motion"> 减少动画</label>
 </div></div>
 <span class="pixel-character-status" role="status">珈珈正在换上冒险装…</span><p class="pixel-help" id="pixel-controls-help">方向键或 A / D 移动，空格、W 或 ↑ 跳。E 互动，R 重试，Esc 暂停。触屏可同时按方向和跳跃。</p>
</section>`;

root.querySelector('#pixel-loading').outerHTML=canvasPanel;
const challenge=createChallenge('pixel');root.querySelector('.pixel-settings').append(challenge.status);mountRankings(root.querySelector('.pixel-hud'),'pixel');challenge.retryPending();
const canvas=root.querySelector('canvas');
const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=artSize.width*dpr;canvas.height=artSize.height*dpr;
const ctx=canvas.getContext('2d',{alpha:false});
const stage=root.querySelector('.pixel-stage');
const overlay=root.querySelector('.pixel-overlay');
const message=root.querySelector('.pixel-speech');
const controls=[...root.querySelectorAll('[data-pixel-key]')];
const pauseButton=root.querySelector('[data-pixel-action="pause"]');
const notesButton=root.querySelector('[data-pixel-action="notes"]');
const motion=root.querySelector('[data-pixel-option="motion"]');
let run=null, mode='intro', sound=false, audio=null, previous=null, accumulator=0;
const playingTones=new Set();
function stopSounds(){for(const o of playingTones){try{o.stop()}catch{}}playingTones.clear()}
let savedPrize=false, pendingJump=false,pendingInteract=false;
const progressKey='jiajia.pixel.campaign-40-r2';
let savedRun=readProgress();
function readProgress(){
 try{
  let saved=JSON.parse(localStorage.getItem(progressKey)||'null');
  if(!saved){const prior=JSON.parse(localStorage.getItem('jiajia.pixel.campaign-40')||'null');if(prior&&!prior.finished&&Number.isInteger(prior.index)&&prior.index>=0&&prior.index<40)saved=prior;}
  if(!saved){const old=JSON.parse(localStorage.getItem('jiajia.pixel.campaign-15')||'null');if(old&&!old.finished&&Number.isInteger(old.index)&&old.index>=0&&old.index<15)saved={...old,index:legacyIndex(old.index+1)}}
  if(!saved||saved.finished||!Number.isInteger(saved.index)||saved.index<1||saved.index>=scenes.length)return null;
  if(!Number.isFinite(saved.elapsed)||saved.elapsed<0||!Number.isInteger(saved.deaths)||saved.deaths<0)return null;
  return saved;
 }catch{return null}
}
function storeProgress(){
 try{
  localStorage.setItem(progressKey,JSON.stringify({
   index:run.index,elapsed:run.elapsed,deaths:run.deaths,found:[...run.found],finished:run.phase==='won',
  }));
 }catch{/* Campaign remains playable without storage. */}
}
const held=new Map();
const keys=new Map([
 ['ArrowLeft','left'],['KeyA','left'],['ArrowRight','right'],['KeyD','right'],
 ['KeyE','interact'],['ArrowUp','jump'],['KeyW','jump'],['Space','jump'],
]);
motion.checked=matchMedia('(prefers-reduced-motion: reduce)').matches;

function clearInput(){
 held.clear();
 pendingJump=false;pendingInteract=false;
 for(const button of controls)button.classList.remove('is-held');
}
function press(id,key){
 if(key==='jump'&&!held.has(id))pendingJump=true;if(key==='interact'&&!held.has(id))pendingInteract=true;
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
  overlay.innerHTML=`<div class="pixel-dialog"><h2>卷轴里有个传送阵</h2><p>我写的是新生指南，谁在最后一页加了传送阵？</p>
  <div class="pixel-actions">${savedRun?button('continue','继续第 '+(savedRun.index+1)+' 关',true):''}${button('official','正式挑战 · 40 关入榜',true)}${button('start',savedRun?'从第 1 关练习':'练习模式')}</div><details><summary>选关练习（不入榜）</summary><label>关卡 <select id="pixel-practice-level">${scenes.map((s,i)=>`<option value="${i}">${i+1} · ${s.name}</option>`).join('')}</select></label>${button('practice','练这一关')}</details></div>`;
 }else if(next==='pause'){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>游戏暂停</h2><div class="pixel-actions">${button('resume','继续',true)}${button('retry','重试本关')}${button('notes','看卷轴')}</div></div>`;
 }else if(next==='notes'){
  const rows=Array.from(run.found,([id,entry])=>{
   entry.views=(entry.views||0)+1;
   const reveal=entry.failures>=2||entry.views>=2;
   return `<li><strong>${notes[id]?.[0]||id}</strong>${reveal?`<span>${notes[id]?.[1]||'观察机关改变后的路线。'}</span>`:''}</li>`;
  });
  overlay.innerHTML=`<div class="pixel-dialog"><h2>珈珈的卷轴</h2>${rows.length?`<ul>${rows.join('')}</ul>`:'<p>还没有发现机关。</p>'}${button('resume','继续游戏',true)}</div>`;
 }else if(next==='won'){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>珈珈回来了！</h2><p>卷轴修订完成。遇到过不去的路，也可以先回头看看。</p>
   <p>通关 ${scenes.length} / ${scenes.length} · 倒下 ${run.deaths} 次 · 用时 ${secondsLabel(run.elapsed)} · 发现 ${run.found.size} 个机关</p>
   <p>${savedPrize?'首通贴纸「像素珈珈」与「地图改写者」已加入贴纸册。':'已通关。当前浏览器无法保存贴纸。'}</p>
   <div class="pixel-actions">${button('official','再开正式挑战',true)}${button('start','再练习一局')}<a href="/assistant?scroll=games">回珈珈的卷轴</a><a href="/assistant?scroll=stickers">去贴纸册</a></div></div>`;
 }
 if(focus)(next==='play'?stage:overlay.querySelector('button'))?.focus({preventScroll:true});
}
function soundFor(event,clearedStage){
 if(!sound||!audio||audio.state!=='running')return;
 const victory=event==='stage'||event==='win';
 const chapter=Math.floor(clearedStage/10);
 const [pitches,beat]=victory?[(clearedStage+1)%10===0?[392,494,587,784,988+chapter*110,1175+chapter*110]:clearTunes[clearedStage%15][0].map(hz=>hz+chapter*22),.09]:[{jump:[380],bump:[155],hurt:[175,117]}[event],.08];
 if(!pitches)return;
 for(const [i,hz] of pitches.entries()){
  const oscillator=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime+i*beat;
  const length=victory&&i===pitches.length-1?.24:.13;
  oscillator.type='triangle';oscillator.frequency.value=hz;
  gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(.12,time+.012);
  gain.gain.exponentialRampToValueAtTime(.001,time+length);
  oscillator.connect(gain);gain.connect(audio.destination);
  playingTones.add(oscillator);oscillator.onended=()=>{playingTones.delete(oscillator);oscillator.disconnect();gain.disconnect()};oscillator.start(time);oscillator.stop(time+length+.01);
 }
}
const sceneLabel=root.querySelector('#pixel-scene');
const deathsLabel=root.querySelector('#pixel-deaths');
function paint(){
 const scene=scenes[run?.index||0];
 const sceneName=run?`第 ${Math.floor(run.index/10)+1} 章 · ${['看清脚下','先骗过机关','借用规则','读懂这座校园'][Math.floor(run.index/10)]}｜${run.index+1} / ${scenes.length} · ${scene.name}`:scene.name;
 if(sceneLabel.textContent!==sceneName)sceneLabel.textContent=sceneName;
 const deaths='倒下 '+(run?.deaths||0)+' 次';
 if(deathsLabel.textContent!==deaths)deathsLabel.textContent=deaths;
 const prompt=run?(scene.remastered?actionPrompt(run,scene):scene.puzzle?puzzlePrompt(run,scene):''):'';
 const label=root.querySelector('.pixel-world-label');const caption=run&&scene.remastered?actionCaption(run,scene):'';label.hidden=!(prompt||caption)||mode!=='play';label.textContent=prompt?'E / 互动 · '+prompt:caption;
 root.querySelector('[data-pixel-key="interact"]').hidden=!prompt;
 if((prompt||caption)&&run){const view=cameraFor(scene,run),width=stage.clientWidth,height=stage.clientHeight,half=label.offsetWidth/2,top=label.offsetHeight;label.style.left=Math.max(half+8,Math.min(width-half-8,(run.player.x-view.x+6)/view.width*width))+'px';label.style.top=Math.max(top+8,Math.min(height-8,(run.player.y-view.y-12)/view.height*height))+'px';}
 const speech=run?.message||'';
 root.querySelector('[data-pixel-key="interact"]').setAttribute('aria-label',prompt?'互动：'+prompt:'互动');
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
   const direction=Number(active.includes('right'))-Number(active.includes('left'));
   challenge.record(direction,(pendingJump?1:0)|(pendingInteract?2:0));
   simulate(run,{direction,jump:pendingJump,interact:pendingInteract});
   pendingJump=false;pendingInteract=false;
   if(run.event){
    soundFor(run.event,run.event==='stage'?run.index-1:run.index);
    if(run.event==='stage'||run.event==='win')storeProgress();
    run.event='';
   }
   if(run.phase==='won'){
    savedPrize=document.dispatchEvent(new Event('jiajia:pixel-cleared',{cancelable:true}));savedPrize=document.dispatchEvent(new Event('jiajia:pixel40-cleared',{cancelable:true}))&&savedPrize;
    setOverlay('won');challenge.finish(overlay.querySelector('.pixel-dialog'));
   }
  }
  paint();
 }else accumulator=0;
 requestAnimationFrame(frame);
}
let starting=false;
async function start(saved=null,official=false){
 stopSounds();
 if(starting)return;starting=true;const ticket=await challenge.begin(official);starting=false;if(official&&!ticket)return;
 run=createRun(saved?.index||0);
 if(saved){
  run.elapsed=saved.elapsed;
  run.deaths=saved.deaths;
  if(Array.isArray(saved.found))for(const row of saved.found){
   if(!Array.isArray(row)||!Object.hasOwn(notes,row[0])||!Number.isInteger(row[1]?.failures)||row[1].failures<0)continue;
   const views=Number.isInteger(row[1].views)?Math.max(0,Math.min(2,row[1].views)):0;
   run.found.set(row[0],{failures:row[1].failures,views});
  }
 }else storeProgress();
 accumulator=0;setOverlay('play');paint();
}
function retry(){
 stopSounds();
 challenge.record(0,8);run.deaths++;startScene(run,true);accumulator=0;setOverlay('play');paint();
}
root.addEventListener('click',event=>{
 const action=event.target.closest('[data-pixel-action]')?.dataset.pixelAction;
 if(action==='official')start(null,true);
 else if(action==='practice')start({index:Number(root.querySelector('#pixel-practice-level').value),elapsed:0,deaths:0});
 else if(action==='start')start();
 else if(action==='continue'&&savedRun)start(savedRun);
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
  if(event.detail===0&&mode==='play'){if(control.dataset.pixelKey==='jump')pendingJump=true;if(control.dataset.pixelKey==='interact')pendingInteract=true;}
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
root.addEventListener('jiajia:game-pause',pauseWhenAway);
window.addEventListener('blur',pauseWhenAway);window.addEventListener('resize',pauseWhenAway);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseWhenAway()});
root.addEventListener('focusout',event=>{
 if(event.relatedTarget&&!root.contains(event.relatedTarget))pauseWhenAway();
});

setOverlay('intro',false);
paint();
requestAnimationFrame(frame);

characterReady.then(()=>{root.querySelector('.pixel-character-status').textContent=characterLoaded()?'':'角色图片暂未载入，请刷新重试。'});
