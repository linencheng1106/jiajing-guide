import {formLife,guardLimit} from './jiajia-pixel-foreman.js?v=foreman-4';
import {heartRounds,heartTrialDuration,bossHeartLimit} from './jiajia-pixel-heart.js?v=foreman-melee-17';
import {trollHint,uiActions,canReturnForFinaleSign} from './jiajia-pixel-fifty.js?v=foreman-melee-17';
import {characterReady,characterLoaded} from './jiajia-pixel-character.js?v=soft-footsteps-1';
import {artSize,cameraFor,landscapeCameraFor,isWorldFlipped,signScreenBox,dragSignTo} from './jiajia-pixel-detail.js?v=roof-door-1';
import {actionPrompt,actionCaption} from './jiajia-pixel-remaster.js?v=soft-footsteps-1';
import {createChallenge} from './jiajia-challenge-board.js';
import {puzzlePrompt} from './jiajia-pixel-puzzles.js?v=soft-footsteps-1';
import {createRun,createHellRun,sceneFor,notes,scenes,simulate,retryRun,stepTime,noviceHelpAction,cancelSignAction,novicePrompts} from './jiajia-pixel-world.js?v=foreman-melee-17';
import {hellScene,hellSection,canRecoverHellSign,canOpenHellExit} from './jiajia-pixel-hell.js?v=foreman-melee-17';
import {practiceLessons,hellKeyboardAction,hellAttackAim,hellDashReady,foremanPhases} from './jiajia-pixel-combat.js?v=foreman-melee-17';
import {drawWorld} from './jiajia-pixel-art.js?v=foreman-melee-17';

const root=document.querySelector('#pixel-game');
const canvasPanel=`<section class="pixel-console" aria-label="像素异世界游戏">
 <div class="pixel-hud"><div><strong id="pixel-scene">${scenes[0].name}</strong><span class="pixel-scene-compact"></span><span id="pixel-deaths">倒下 0 次</span></div>
  <button type="button" data-pixel-action="hint" aria-label="开发者的提示" disabled><span class="pixel-hint-full">开发者的提示</span><span class="pixel-hint-compact" aria-hidden="true">提示</span></button>
  <button type="button" data-pixel-action="pause" disabled>暂停</button>
  <button type="button" data-pixel-action="menu" disabled>菜单</button>
  <button type="button" data-pixel-action="novice" disabled>我是菜鸟</button>
  <button type="button" class="pixel-fullscreen-toggle" data-pixel-action="fullscreen" aria-pressed="false">横屏全屏</button>
 </div>
 <p class="pixel-rotate-tip" role="status">把手机横过来，画面会自动放大。</p>
 <div class="pixel-stage" tabindex="0" role="region" aria-label="游戏区" aria-describedby="pixel-controls-help">
  <canvas width="${artSize.width}" height="${artSize.height}" aria-hidden="true">珈珈的像素异世界</canvas>
  <div class="pixel-boss-hud" hidden><strong></strong><progress max="${3*formLife}" value="${3*formLife}" aria-label="卷轴监工血量"></progress><div class="pixel-guard" role="meter" aria-label="破防积累" aria-valuemin="0" style="height:4px;margin-top:3px;background:#53465c"><div style="height:100%;background:#ffe4a1"></div></div></div>
  <div class="pixel-player-hearts" role="img" hidden></div>
  <div class="pixel-world-label" hidden></div><div class="pixel-overlay" hidden></div>
 </div>
 <p class="pixel-speech" role="status" aria-live="polite" aria-atomic="true"></p>
 <div class="pixel-controls"><div class="pixel-pad" aria-label="游戏方向和跳跃">
  <div><button type="button" data-pixel-key="left" aria-label="向左" disabled>◀</button>
   <button type="button" data-pixel-key="right" aria-label="向右" disabled>▶</button></div>
  <button type="button" data-pixel-key="interact" disabled>互动 E</button><button type="button" data-pixel-key="jump" disabled>跳跃</button>
  <div class="pixel-combat-pad" hidden><button type="button" data-pixel-key="attack" disabled>攻击</button><button type="button" data-pixel-key="attack-up" disabled>上劈</button><button type="button" data-pixel-key="attack-down" disabled>下劈</button><button type="button" data-pixel-key="dash" aria-label="短冲刺 L" disabled>冲刺</button></div>
  <div class="pixel-heart-pad" hidden><button type="button" data-pixel-key="heart-up" aria-label="爱心向上" disabled>▲</button><button type="button" data-pixel-key="heart-down" aria-label="爱心向下" disabled>▼</button></div>
  <button type="button" class="pixel-heart-parry" data-pixel-key="attack" hidden disabled>弹反</button>
 </div>
 <button type="button" data-pixel-action="retry">重生 R</button><div class="pixel-settings"></div></div>
 <span class="pixel-character-status" role="status">珈珈正在换上冒险装…</span><p class="pixel-help" id="pixel-controls-help">方向键或 A / D 移动，空格、W 或 ↑ 跳。E 互动，R 重试，Esc 暂停。触屏可同时按方向和跳跃。</p>
</section>`;

root.querySelector('#pixel-loading').outerHTML=canvasPanel;
const challenge=createChallenge('pixel');root.querySelector('.pixel-settings').append(challenge.status);challenge.retryPending();
const gameConsole=root.querySelector('.pixel-console');
const hud=root.querySelector('.pixel-hud');
const fullscreenButton=root.querySelector('.pixel-fullscreen-toggle');
const retryButton=root.querySelector('.pixel-controls [data-pixel-action="retry"]');
const retryHome=retryButton.parentElement;
const retryAnchor=retryButton.nextElementSibling;
hud.append(fullscreenButton);
const canvas=root.querySelector('canvas');
const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=artSize.width*dpr;canvas.height=artSize.height*dpr;
const ctx=canvas.getContext('2d',{alpha:false});
const stage=root.querySelector('.pixel-stage');
const bossHud=stage.querySelector('.pixel-boss-hud');
const bossPhase=bossHud.querySelector('strong');
const playerHearts=stage.querySelector('.pixel-player-hearts');
const guardBar=stage.querySelector('.pixel-guard');
guardBar.setAttribute('aria-valuemax',String(guardLimit));
const bossBar=bossHud.querySelector('progress');
const overlay=root.querySelector('.pixel-overlay');
const message=root.querySelector('.pixel-speech');
const controls=[...root.querySelectorAll('[data-pixel-key]')];
const pauseButton=root.querySelector('[data-pixel-action="pause"]');
const menuButton=root.querySelector('[data-pixel-action="menu"]');
const noviceButton=root.querySelector('[data-pixel-action="novice"]');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const landscapeTouch=matchMedia('(orientation: landscape) and (any-pointer: coarse)');
const AudioContextClass=window.AudioContext??window.webkitAudioContext;
let audio,audioTools,earlyAudioContext,audioLoadFailed=false;
let audioForeground=!document.hidden;
let run=null, mode='intro', previous=null, accumulator=0;
const gait={phase:.2,moving:false};
let officialRun=false,selectedPractice=false;
let savedPrize=false, pendingJump=false,pendingInteract=false,pendingAttack=null,pendingDash=false;
const progressKey='jiajia.pixel.campaign-50-v4';
const finaleDiscoveryKey='jiajia.pixel.finale-discovery';
const finaleAchievement='开发者很高兴有人发现了这个彩蛋';
let finaleDiscovery={},claimingFinale=false,finaleRetryAt=0;
try{finaleDiscovery=JSON.parse(localStorage.getItem(finaleDiscoveryKey)||'{}')||{}}catch{}
function saveFinaleDiscovery(){
 try{localStorage.setItem(finaleDiscoveryKey,JSON.stringify(finaleDiscovery))}catch{}
}
function discoveryText(){
 const ordinal=finaleDiscovery.ordinal;
 return '获得成就「'+finaleAchievement+'」 · '+(Number.isSafeInteger(ordinal)&&ordinal>0?'你是第 '+ordinal+' 位发现者':claimingFinale?'正在查询发现顺序…':'发现者编号待同步');
}
async function claimFinaleDiscovery(){
 if(claimingFinale||finaleDiscovery.ordinal||Date.now()<finaleRetryAt)return;
 claimingFinale=true;
 try{
  finaleDiscovery.browser ||= crypto.randomUUID();
  saveFinaleDiscovery();
  const response=await fetch('/api/games/finale-discovery',{
   method:'POST',headers:{'Content-Type':'application/json','X-Jiajing-Request':'1'},
   body:JSON.stringify({browser:finaleDiscovery.browser}),signal:AbortSignal.timeout(10000),
  });
  const {ordinal}=await response.json();
  if(!response.ok||!Number.isSafeInteger(ordinal)||ordinal<1)throw Error();
  finaleDiscovery.ordinal=ordinal;
  saveFinaleDiscovery();
 }catch{finaleRetryAt=Date.now()+30000}
 finally{
  claimingFinale=false;
  const result=overlay.querySelector('[data-finale-discovery]');
  if(result)result.textContent=discoveryText();
 }
}
function historicalProgress(){try{return ['jiajia.pixel.campaign-40-r2','jiajia.pixel.campaign-40','jiajia.pixel.campaign-15'].map(key=>{const p=JSON.parse(localStorage.getItem(key)||'null');return p&&Number.isInteger(p.index)&&p.index>=0&&p.index<40?'<p>'+ (key.endsWith('15')?'十五关':'四十关')+'旧版：第 '+(p.index+1)+' 关'+(p.finished?' · 已完成':'')+'（历史记录，不计入新版榜）</p>':''}).join('')}catch{return ''}}

let savedRun=readProgress();
const hellProgressKey='jiajia.pixel.hell-2.progress';
const hellResultsKey='jiajia.pixel.hell-2.results';
const hellTutorialKey='jiajia.pixel.hell-2.trained';
function hellUpgradeNote(){
 try{
  return !readHell()&&localStorage.getItem('jiajia.pixel.hell-1.progress')?'<p>地狱挑战已更新。新版从战斗教学开始，旧版进度保留在本机。</p>':'';
 }catch{return ''}
}
function knowsCombat(){try{return localStorage.getItem(hellTutorialKey)==='yes'}catch{return false}}
function readHell(){
 try{
  const value=JSON.parse(localStorage.getItem(hellProgressKey)||'null');
  if(!value||!Number.isFinite(value.elapsed)||value.elapsed<0||!Number.isSafeInteger(value.deaths)||value.deaths<0)return null;
  const state=value.state,sign=state?.sign;
  if(value.point!=null&&!hellScene.checkpoints.some(point=>point.id===value.point))return null;
  if(!sign||!Number.isFinite(sign.x)||!Number.isFinite(sign.y)||sign.x<0||sign.x+hellScene.sign.w>hellScene.right||sign.y<0||sign.y>160)return null;
  if(sign.bridge&&(sign.x!==(hellScene.pit.left+hellScene.pit.right-hellScene.sign.w)/2||sign.y!==hellScene.pit.top))return null;
  return {elapsed:value.elapsed,deaths:value.deaths,point:value.point,assisted:value.assisted===true,invulnerable:(value.invulnerable??value.assisted)===true,state:{reverse:state.reverse===true,roofDone:state.roofDone===true,heads:Array.isArray(state.heads)?state.heads.filter(id=>hellScene.hidden.some(b=>id===b.id)):[],used:Object.fromEntries(hellScene.levers.filter(lever=>state.used?.[lever.id]===true).map(lever=>[lever.id,true])),sign:{x:sign.x,y:sign.y,bridge:sign.bridge===true}}};
 }catch{return null}
}
function storeHell(){
 if(run.hellTraining||run.trainingOnly)return;
 try{
  if(run.phase==='won'){
   const key=run.hellAssisted?'assisted':'standard';
   const records=JSON.parse(localStorage.getItem(hellResultsKey)||'{}')||{};
   const result={elapsed:run.elapsed,deaths:run.deaths};
   const previous=records[key];
   if(!Number.isSafeInteger(previous?.deaths)||!Number.isFinite(previous.elapsed)||result.deaths<previous.deaths||result.deaths===previous.deaths&&result.elapsed<previous.elapsed)records[key]=result;
   localStorage.setItem(hellResultsKey,JSON.stringify(records));
   localStorage.removeItem(hellProgressKey);
  }else{
   localStorage.setItem(hellProgressKey,JSON.stringify({elapsed:run.elapsed,deaths:run.deaths,assisted:run.hellAssisted,invulnerable:run.noviceStep===2,point:run.checkpoint?.id,state:{...run.checkpoint?.hell,sign:run.troll.drag}}));
  }
 }catch{}
}
function hellRecords(){
 try{
  const records=JSON.parse(localStorage.getItem(hellResultsKey)||'{}');
  return [['standard','标准'],['assisted','辅助']].map(([key,label])=>{
   const entry=records?.[key];
   return Number.isFinite(entry?.elapsed)&&Number.isSafeInteger(entry.deaths)?'<p>'+label+'纪录 · '+secondsLabel(entry.elapsed)+' · 倒下 '+entry.deaths+' 次</p>':'';
  }).join('');
 }catch{return ''}
}
function readProgress(){
 try{
  let saved=JSON.parse(localStorage.getItem(progressKey)||localStorage.getItem('jiajia.pixel.campaign-50-v3')||'null');
  if(!saved||saved.finished||!Number.isInteger(saved.index)||saved.index<1||saved.index>=scenes.length)return null;
  if(!Number.isFinite(saved.elapsed)||saved.elapsed<0||!Number.isInteger(saved.deaths)||saved.deaths<0)return null;
  return saved;
 }catch{return null}
}
function storeProgress(){
 if(run?.hell){storeHell();return;}
 if(selectedPractice)return;
 try{
  localStorage.setItem(progressKey,JSON.stringify({
   index:run.index,elapsed:run.elapsed,deaths:run.deaths,found:[...run.found],finished:run.phase==='won',
  }));
 }catch{/* Campaign remains playable without storage. */}
}
const held=new Map();
let signGesture=null;
const eventQueue=[],eventBits={click:16,place:32,lec:64,answer:128,clear:256,'cancel-sign':cancelSignAction,...uiActions};
function queueEvent(e){eventQueue.push({...e,x:Number.isFinite(e.x)?Math.round(e.x*100)/100:e.x,y:Number.isFinite(e.y)?Math.round(e.y*100)/100:e.y})}

const keys=new Map([
 ['ArrowLeft','left'],['KeyA','left'],['ArrowRight','right'],['KeyD','right'],
 ['KeyE','interact'],['ArrowUp','jump'],['KeyW','jump'],['Space','jump'],
]);

function clearInput(){
 held.clear();eventQueue.length=0;
 pendingJump=false;pendingInteract=false;pendingAttack=null;pendingDash=false;
 for(const button of controls)button.classList.remove('is-held');
}
let changingFullscreen=false;
let lockedOrientation=false;
let nativeFullscreen=false;
function setImmersive(active){
 if(gameConsole.classList.contains('is-immersive')===active)return;
 clearInput();
 gameConsole.classList.toggle('is-immersive',active);
 if(active)hud.insertBefore(retryButton,fullscreenButton);
 else retryHome.insertBefore(retryButton,retryAnchor);
 fullscreenButton.textContent=active?'退出全屏':'横屏全屏';
 fullscreenButton.setAttribute('aria-pressed',String(active));
 paint();
}
async function toggleFullscreen(){
 if(changingFullscreen)return;
 changingFullscreen=true;
 try{
  if(gameConsole.classList.contains('is-immersive')){
   if(document.fullscreenElement===gameConsole){
    try{await document.exitFullscreen();}catch{return;}
   }
   setImmersive(false);
   return;
  }
  setImmersive(true);
  try{
   await gameConsole.requestFullscreen?.();
  }catch{/* The fixed viewport still works when the browser declines native fullscreen. */}
  if(document.fullscreenElement===gameConsole&&screen.orientation?.lock){
   try{
    await screen.orientation.lock('landscape');
    lockedOrientation=document.fullscreenElement===gameConsole;
    if(!lockedOrientation)screen.orientation.unlock?.();
   }catch{/* The phone can still be rotated by hand. */}
  }
 }finally{changingFullscreen=false;}
}
document.addEventListener('fullscreenchange',()=>{
 if(document.fullscreenElement===gameConsole){nativeFullscreen=true;return;}
 if(!nativeFullscreen)return;
 nativeFullscreen=false;
 if(lockedOrientation){screen.orientation.unlock?.();lockedOrientation=false;}
 setImmersive(false);
});
matchMedia('(orientation: landscape)').addEventListener?.('change',()=>{
 if(gameConsole.classList.contains('is-immersive'))clearInput();
});
landscapeTouch.addEventListener?.('change',paint);
function press(id,key){
 if(key.startsWith('attack')&&run?.hell&&!held.has(id)){
  pendingAttack={direction:key==='attack'?hellAttackAim(held)??'forward':key.slice(7),keyboard:id==='KeyJ'};
 }
 if(key==='dash'&&!held.has(id))pendingDash=true;
 if(key==='jump'&&!held.has(id))pendingJump=true;if(key==='interact'&&!held.has(id))pendingInteract=true;
 held.set(id,key);
}
const secondsLabel=value=>{
 const total=Math.floor(value);
 return Math.floor(total/60)+':'+String(total%60).padStart(2,'0');
};
const button=(action,label,primary=false)=>`<button type="button" ${primary?'class="pixel-primary" ':''}data-pixel-action="${action}">${label}</button>`;
function isRunning(){return mode==='play'||mode==='fake-pause'}
function updateAudioTrack(){
 audio?.setTrack(audioTools.pixelTrack(mode,run?.index,run));
}
function setOverlay(next,focus=true){
 if(signGesture&&run&&next!=='play'&&next!=='fake-pause'){
  signGesture=null;
  challenge.record(0,cancelSignAction,{x:0,y:0});
  simulate(run,{direction:0,jump:false,event:{type:'cancel-sign'}});
 }
 if(next==='pause'&&run&&sceneFor(run).troll===43)next='fake-pause';
 const spawnPause=next==='fake-pause'&&!run.troll.drag;
 if(next!=='play'&&run?.hell){
  run.troll.combat.queued=null;
  run.troll.combat.swing=null;
 }
 mode=next;
 updateAudioTrack();
 if(next==='play')audio?.unlock();
 overlay.hidden=next==='play';stage.classList.toggle('fake-paused',next==='fake-pause');overlay.classList.toggle('fake-pause',next==='fake-pause');
 pauseButton.disabled=next==='intro'||next==='won';
 menuButton.disabled=next==='intro';
 pauseButton.textContent=next==='play'||next==='intro'?'暂停':'继续';
 paintNoviceButton();
 for(const control of controls)control.disabled=next!=='play'&&next!=='fake-pause';
 if(next!=='play')clearInput();
 if(spawnPause)queueEvent({type:'click',x:150,y:50});
 root.querySelector('[data-pixel-action=hint]').disabled=next==='intro'||next==='won';
 if(next==='hint'){overlay.innerHTML=`<div class="pixel-dialog"><p><button type="button" data-pixel-action="lec" class="lec-name">LEC</button>小声说：${run.hell?(run.hellTraining?run.message:hellScene.markers[hellSection(run.player.x)].hint):trollHint(sceneFor(run))}</p>${button('resume','知道啦，继续',true)}${sceneFor(run).troll===13?button('clear','清空本关重来'):''}</div>`;}
 else if(next==='intro'){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>主菜单</h2>
  <div class="pixel-actions">${savedRun?button('continue','继续第 '+(savedRun.index+1)+' 关',true):''}${button('official','正式挑战 · 50 关入榜',true)}${button('start',savedRun?'从第 1 关练习':'练习模式')}</div><div class="pixel-actions">${button('hell-start','地狱挑战 · 开发者的最后一次加班',true)}${readHell()?button('hell-continue','继续地狱挑战'):''}${button('hell-tutorial','战斗教学')}</div>${hellUpgradeNote()}${hellRecords()}<details><summary>选关练习（不入榜）</summary><label>关卡 <select id="pixel-practice-level">${scenes.map((s,i)=>`<option value="${i}">${i+1} · ${s.name}</option>`).join('')}</select></label>${button('practice','练这一关')}</details><details><summary>旧版进度（历史）</summary>${historicalProgress()||'<p>本机暂无旧版进度。</p>'}</details><p><a class="pixel-music-credits" href="/assets/jiajia-pixel-soundtrack/credits.txt" target="_blank" rel="noopener">配乐署名</a></p></div>`;
 }else if(next==='fake-pause'){overlay.innerHTML='';
 }else if(next==='pause'||next==='suspend'||next==='menu'){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>${next==='menu'?'游戏菜单':'游戏暂停'}</h2><div class="pixel-actions">${button('resume','继续游戏',true)}${button('retry','重试本关')}${run&&canReturnForFinaleSign(run,sceneFor(run))?button('fetch-sign','回起点找牌子') : ''}${run?.hell&&!run.hellTraining?button('hell-tutorial','复习战斗教学'):''}${button('leave','退出到主菜单')}</div></div>`;
 }else if(next==='confirm-exit'){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>退出正式挑战？</h2><p>退出后，本次正式挑战将结束，成绩不会入榜。</p><div class="pixel-actions">${button('menu','取消',true)}${button('leave','确认退出')}</div></div>`;
 }else if(next==='won'&&run.hell){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>地狱挑战通关</h2><p>${run.hellAssisted?'辅助通关':'标准通关'} · 倒下 ${run.deaths} 次 · 用时 ${secondsLabel(run.elapsed)}</p><div class="pixel-actions">${button('leave','返回主菜单',true)}${button('hell-start','再挑战一次')}</div></div>`;
 }else if(next==='won'){
  overlay.innerHTML=`<div class="pixel-dialog"><h2>珈珈回来了！</h2><p>卷轴修订完成。遇到过不去的路，也可以先回头看看。</p>
   <p>通关 ${scenes.length} / ${scenes.length} · 倒下 ${run.deaths} 次 · 用时 ${secondsLabel(run.elapsed)} · 发现 ${run.found.size} 个机关</p>
   <p>${savedPrize?'首通贴纸「像素珈珈」与「开发者也服了」已加入贴纸册。':'已通关。当前浏览器无法保存贴纸。'}</p>
   ${run.finaleDiscovery?`<p role="status" data-finale-discovery>${discoveryText()}</p>`:''}
   <div class="pixel-actions">${button('leave','返回主菜单',true)}${button('official','再开正式挑战')}${button('start','再练习一局')}<a href="/assistant?scroll=games">回珈珈的卷轴</a><a href="/assistant?scroll=stickers">去贴纸册</a></div></div>`;
 }
 if(next!=='play'&&next!=='fake-pause'&&run)root.querySelectorAll('.pixel-object-ui .pixel-sign-caption,.pixel-hud-projectile').forEach(e=>e.remove());
 if(focus)(next==='play'||next==='fake-pause'?stage:overlay.querySelector('button'))?.focus({preventScroll:true});
}
function playStep(input){
 const before=audio&&audioTools.pixelAudioFrame(run,sceneFor(run));
 const mark=run.hell?run.checkpoint:null,sign=run.hell?[run.troll.drag.x,run.troll.drag.y]:null;
 const player=run.player,previousX=player.x;
 simulate(run,input);
 if(run.hell&&run.phase!=='won'&&(mark!==run.checkpoint||sign[0]!==run.troll.drag.x||sign[1]!==run.troll.drag.y||input.event?.type==='novice'))storeHell();
 const distance=run.player.x-previousX;
 gait.moving=run.player===player&&run.player.grounded&&Math.abs(distance)>.004
  &&Math.abs(distance)<8&&Math.sign(distance)===run.direction;
 if(gait.moving)gait.phase=(gait.phase+Math.abs(distance)/(run.player.h*1.12))%1;
 if(!before)return;
 for(const cue of audioTools.pixelAudioCues(before,run,sceneFor(run)))audio.play(cue);
 if(before.index!==run.index||run.hell)updateAudioTrack();
}
const sceneLabel=root.querySelector('#pixel-scene');
const compactSceneLabel=root.querySelector('.pixel-scene-compact');
const deathsLabel=root.querySelector('#pixel-deaths');
function paintNoviceButton(){
 const step=run?.noviceStep??0;
 const label=step===0?'我是菜鸟':step===1?'我真的是菜鸟我求你了':'关闭无敌';
 if(noviceButton.textContent!==label)noviceButton.textContent=label;
 noviceButton.disabled=!isRunning()||run?.phase!=='playing'||Boolean(run?.hellTraining);
}
function paintBossHud(){
 const combat=run?.troll?.combat,boss=combat?.boss,heart=combat?.heart;
 bossHud.hidden=!isRunning()||!boss||combat.finished;
 playerHearts.hidden=bossHud.hidden;
 if(bossHud.hidden)return;
 guardBar.hidden=Boolean(heart);
 const guard=boss.broken?guardLimit:boss.guard||0;
 if(guardBar.getAttribute('aria-valuenow')!==String(guard)){
  guardBar.setAttribute('aria-valuenow',String(guard));
  guardBar.firstElementChild.style.width=100*guard/guardLimit+'%';
 }
 const phase=boss.broken?'核心破防':foremanPhases[boss.phase-1];
 const progress=heart?(heart.round+1)+' / '+heartRounds.length:boss.hp+' / '+boss.maxHp;
 const title='阶段 '+boss.phase+' · '+phase+' · '+progress;
 if(bossPhase.textContent!==title)bossPhase.textContent=title;
 const hp=Math.max(0,heart?.hp??combat.playerHp);
 const hearts='♥'.repeat(hp)+'♡'.repeat(bossHeartLimit-hp);
 if(playerHearts.textContent!==hearts){
  playerHearts.textContent=hearts;
  playerHearts.setAttribute('aria-label','珈珈血量 '+hp+' / '+bossHeartLimit);
 }
 const maximum=heart?heartTrialDuration:boss.maxHp;
 if(bossBar.max!==maximum){
  bossBar.setAttribute('aria-label',heart?'弹幕阶段进度':'卷轴监工血量');
  bossBar.max=maximum;
 }
 const value=heart?Math.min(heart.time,maximum):boss.hp;
 if(bossBar.value!==value)bossBar.value=value;
}
function screenCamera(scene){
 return landscapeTouch.matches&&gameConsole.classList.contains('is-immersive')
  ?landscapeCameraFor(scene,run):cameraFor(scene,run);
}
function paint(){
 const scene=sceneFor(run);
 const view=screenCamera(scene),heart=run?.troll?.combat?.heart;
 gameConsole.classList.toggle('is-heart-trial',Boolean(heart));
 paintBossHud();
 const sceneName=heart?'卷轴监工 · 最后阶段 · 躲避弹幕':run?.hell?'地狱挑战 · '+(run.hellTraining?'战斗教学 · '+(run.hellLesson+1)+' / '+practiceLessons.length:scene.markers[hellSection(run.player.x)].name):run?`第 ${Math.floor(run.index/10)+1} 章 · ${['先别相信地板','云也会记仇','这门不太礼貌','先让大王过去','开发者还没下班'][Math.floor(run.index/10)]}｜${run.index+1} / ${scenes.length} · ${scene.name}`:scene.name;
 if(sceneLabel.textContent!==sceneName)sceneLabel.textContent=sceneName;
 const compactName=heart?'终局 '+(heart.round+1)+' / '+heartRounds.length:run?.hellTraining?'教学 '+(run.hellLesson+1)+' / '+practiceLessons.length:run?.hell?'地狱 '+(hellSection(run.player.x)+1)+' / '+sceneFor(run).markers.length:run?`${run.index+1} / ${scenes.length}`:'';
 if(compactSceneLabel.textContent!==compactName)compactSceneLabel.textContent=compactName;
 const deaths='倒下 '+(run?.deaths||0)+' 次';
 if(deathsLabel.textContent!==deaths)deathsLabel.textContent=deaths;
 const prompt=run?(run.hell&&canOpenHellExit(run)?'打开真门':scene.remastered?actionPrompt(run,scene):scene.puzzle?puzzlePrompt(run,scene):''):'';
 const label=root.querySelector('.pixel-world-label');const caption=run&&scene.remastered?actionCaption(run,scene):'';label.hidden=!(prompt||caption)||!isRunning();label.textContent=prompt?'E / 互动 · '+prompt:caption;
 root.querySelector('[data-pixel-key="interact"]').hidden=!prompt;
 if((prompt||caption)&&run){const width=stage.clientWidth,height=stage.clientHeight,half=label.offsetWidth/2,top=label.offsetHeight;label.style.left=Math.max(half+8,Math.min(width-half-8,(run.player.x-view.x+6)/view.width*width))+'px';label.style.top=Math.max(top+8,Math.min(height-8,(run.player.y-view.y-12)/view.height*height))+'px';}
 root.querySelector('.pixel-combat-pad').hidden=!run?.hell||Boolean(heart);
 root.querySelector('.pixel-heart-pad').hidden=!heart;
 root.querySelector('.pixel-heart-parry').hidden=!heart;
 root.querySelector('[data-pixel-key="dash"]').classList.toggle('is-cooling',Boolean(run?.hell&&!hellDashReady(run)));
 paintNoviceButton();
 const speech=run&&run.elapsed-(run.noviceAt??-Infinity)<4?novicePrompts[run.noviceStep]:run?.message||'';
 root.querySelector('.pixel-help').textContent=heart?'方向键或 WASD 移动爱心。按 J 或点「弹反」，接住靠近的金弹。':run?.hell?'A / D 移动，空格或 K 跳。J 攻击，W＋J 上劈，S＋J 下劈，L 短冲刺。':'方向键或 A / D 移动，空格、W 或 ↑ 跳。E 互动，R 重试，Esc 暂停。触屏可同时按方向和跳跃。';
 root.querySelector('[data-pixel-key="interact"]').setAttribute('aria-label',prompt?'互动：'+prompt:'互动');
 if(message.textContent!==speech)message.textContent=speech;
 drawWorld(ctx,scene,run,motion.matches,view,gait);
 paintObjects(scene);
}
function frame(now){
 const incoming=previous===null?0:Math.min(.10,(now-previous)/1000);
 previous=now;
 if(isRunning()){
  accumulator+=incoming;
  while(accumulator>=stepTime&&isRunning()){
   accumulator-=stepTime;
   const active=[...held.values()];
   const direction=Number(active.includes('right'))-Number(active.includes('left'));
   const heart=run.troll?.combat?.heart;
   const vertical=heart?Number(active.includes('heart-down')||held.has('KeyS')||held.has('ArrowDown'))
    -Number(active.includes('heart-up')||held.has('KeyW')||held.has('ArrowUp')):0;
   const ev=eventQueue.shift();
   if(!run.hell){
    if(ev){challenge.record(0,eventBits[ev.type],{x:ev.x||0,y:ev.y||0});playStep({direction:0,jump:false,event:ev});}
    challenge.record(direction,(pendingJump?1:0)|(pendingInteract?2:0));
   }
   if(run.hell&&ev?.type==='cancel-sign')playStep({direction:0,event:ev});
   playStep({direction,vertical,jump:pendingJump,interact:pendingInteract,dash:pendingDash,attack:pendingAttack?.keyboard?hellAttackAim(held)??pendingAttack.direction:pendingAttack?.direction,event:run.hell&&ev?.type!=='cancel-sign'?ev:undefined});
   pendingJump=false;pendingInteract=false;pendingAttack=null;pendingDash=false;
   if(run.event==='training-end'){
    try{localStorage.setItem(hellTutorialKey,'yes')}catch{}
    if(run.trainingOnly){returnToMenu();break;}
    storeHell();
   }
   if(run.event){
    if(run.event==='stage'||run.event==='win'){storeProgress();if(run.event==='stage'&&mode==='fake-pause')setOverlay('play');}
    run.event='';
   }
   if(run.phase==='won'&&run.hell){setOverlay('won');}
   else if(run.phase==='won'){
    savedPrize=document.dispatchEvent(new Event('jiajia:pixel-cleared',{cancelable:true}));savedPrize=document.dispatchEvent(new Event('jiajia:pixel50-cleared',{cancelable:true}))&&savedPrize;
    setOverlay('won');challenge.finish(overlay.querySelector('.pixel-dialog'));
   }
  }
  paint();
 }else accumulator=0;
 if((run?.finaleDiscovery||finaleDiscovery.browser)&&!finaleDiscovery.ordinal&&!claimingFinale&&Date.now()>=finaleRetryAt)claimFinaleDiscovery();
 requestAnimationFrame(frame);
}
let starting=false;
async function start(saved=null,official=false,practice=false,hell=false,trainingOnly=false){
 if(starting)return;starting=true;const ticket=await challenge.begin(official);starting=false;if(official&&!ticket)return;
 audio?.clearEffects();
 officialRun=official;
 selectedPractice=practice;
 run=hell?createHellRun(saved,trainingOnly||!saved&&!knowsCombat()):createRun(saved?.index||0);
 run.trainingOnly=trainingOnly;
 gait.phase=.2;gait.moving=false;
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
function returnToMenu(){
 if(officialRun&&run.phase!=='won'&&mode!=='confirm-exit'){
  setOverlay('confirm-exit');
  return;
 }
 if(run.phase!=='won')storeProgress();
 savedRun=readProgress();
 audio?.clearEffects();
 challenge.begin(false);
 signGesture=null;
 dragging=false;
 run=null;
 accumulator=0;
 setOverlay('intro');
 paint();
}
function retry(){
 signGesture=null;dragging=false;
 clearInput();
 audio?.clearEffects();
 gait.phase=.2;gait.moving=false;
 challenge.record(0,8);retryRun(run);accumulator=0;setOverlay('play');audio?.play('respawn');paint();
}
root.addEventListener('click',event=>{
 const action=event.target.closest('[data-pixel-action]')?.dataset.pixelAction;
 if(action==='fullscreen')toggleFullscreen();
 else if(action==='official')start(null,true);
 else if(action==='hell-start')start(null,false,false,true);
 else if(action==='hell-tutorial'){
  if(run?.hell)storeHell();
  start(null,false,false,true,true);
 }
 else if(action==='hell-continue'){const saved=readHell();if(saved)start(saved,false,false,true);}
 else if(action==='hell-sign'&&run?.hell&&isRunning()){queueEvent({type:'sign-recover'});stage.focus({preventScroll:true});paint();}
 else if(action==='practice')start({index:Number(root.querySelector('#pixel-practice-level').value),elapsed:0,deaths:0},false,true);
 else if(action==='start')start();
 else if(action==='continue'&&savedRun)start(savedRun);
 else if(action==='menu'&&run){if(mode==='won')returnToMenu();else setOverlay('menu');}
 else if(action==='leave'&&run)returnToMenu();
 else if(action==='retry'&&run)retry();
 else if(action==='hint'&&run)setOverlay('hint');
 else if(action==='novice'&&run&&isRunning()&&run.phase==='playing'&&!run.hellTraining){
  challenge.record(0,noviceHelpAction,{x:0,y:0});
  playStep({direction:0,jump:false,event:{type:'novice'}});
  paint();
 }
 else if(action==='lec'&&run){queueEvent({type:'lec'});setOverlay('play')}
 else if(action==='fetch-sign'&&run){queueEvent({type:'clear',x:0,y:0});setOverlay('play')}
 else if(action==='clear'&&run){challenge.record(0,256,{x:0,y:0});simulate(run,{direction:0,jump:false,event:{type:'clear'}});retry();}
 else if(action==='pause'&&run){if(mode==='fake-pause'){setOverlay('play');}else if(isRunning()&&sceneFor(run).troll===43){setOverlay('fake-pause');}else setOverlay(isRunning()?'pause':'play');}
 else if(action==='resume'&&run)setOverlay('play');
});
motion.addEventListener?.('change',paint);
for(const control of controls){
 control.addEventListener('pointerdown',event=>{
  if(!isRunning()||event.button!==0)return;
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
  if(event.detail===0&&isRunning()){if(run?.hell&&control.dataset.pixelKey==='dash')pendingDash=true;if(control.dataset.pixelKey==='jump')pendingJump=true;if(control.dataset.pixelKey==='interact')pendingInteract=true;if(run?.hell&&control.dataset.pixelKey.startsWith('attack'))pendingAttack={direction:control.dataset.pixelKey.slice(7)||'forward',keyboard:false};}
 });
}
document.addEventListener('keydown',event=>{
 if(event.code==='Escape'&&!event.repeat&&gameConsole.classList.contains('is-immersive')&&document.fullscreenElement!==gameConsole&&(!run||!isRunning())){
  event.preventDefault();toggleFullscreen();return;
 }
 if(!run||mode==='won'||!root.contains(document.activeElement)||event.altKey||event.ctrlKey||event.metaKey)return;
 if(event.code==='Escape'){
  event.preventDefault();
  if(!event.repeat)setOverlay(mode==='confirm-exit'?'menu':mode==='fake-pause'?'play':isRunning()?'pause':'play');
  return;
 }
 if(!isRunning())return;
 if(event.code==='KeyR'){
  event.preventDefault();if(!event.repeat)retry();
  return;
 }
 const verticalKey=run.troll?.combat?.heart&&(['KeyW','ArrowUp'].includes(event.code)?'heart-up':
  ['KeyS','ArrowDown'].includes(event.code)?'heart-down':null);
 const key=verticalKey||(run.hell?hellKeyboardAction(event.code):undefined)||keys.get(event.code);
 if(!key||(event.code==='Space'&&document.activeElement.matches('button,input,a')))return;
 event.preventDefault();
 if(!event.repeat)press(event.code,key);
});
document.addEventListener('keyup',event=>held.delete(event.code));
const pauseWhenAway=()=>{
 clearInput();
 if(isRunning())setOverlay('suspend',false);
};
root.addEventListener('jiajia:game-pause',pauseWhenAway);
function setAudioForeground(active){
 audioForeground=active;
 audio?.setForeground(active);
}
window.addEventListener('blur',()=>{pauseWhenAway();setAudioForeground(false)});
window.addEventListener('focus',()=>setAudioForeground(!document.hidden));
window.addEventListener('pagehide',()=>{if(run?.hell)storeHell();setAudioForeground(false);});
window.addEventListener('pageshow',()=>setAudioForeground(!document.hidden));
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)pauseWhenAway();
 setAudioForeground(!document.hidden&&document.hasFocus());
});
root.addEventListener('focusout',event=>{
 if(event.relatedTarget&&!root.contains(event.relatedTarget))pauseWhenAway();
});

function unlockOnGameGesture(event){
 if(event.target instanceof Element&&event.target.closest('[data-pixel-action="fullscreen"]'))return;
 if(event.type==='keydown'&&(event.code==='Escape'||event.repeat||event.altKey||event.ctrlKey||event.metaKey))return;
 if(!document.hidden)setAudioForeground(true);
 if(audio){audio.unlock();return}
 if(audioLoadFailed||earlyAudioContext||!AudioContextClass||document.hidden)return;
 try{
  earlyAudioContext=new AudioContextClass();
  earlyAudioContext.resume().catch(()=>{});
 }catch{}
}
root.addEventListener('click',unlockOnGameGesture,true);
root.addEventListener('pointerup',unlockOnGameGesture,true);
document.addEventListener('keydown',unlockOnGameGesture,true);
setOverlay('intro',false);
import('./jiajia-pixel-audio.js?v=foreman-melee-17').then(module=>{
 audioTools=module;
 audio=module.createPixelAudio(AudioContextClass&&(()=>earlyAudioContext??new AudioContextClass()));
 audio.setForeground(audioForeground);
 updateAudioTrack();
 audio.unlock();
}).catch(()=>{
 audioLoadFailed=true;
 earlyAudioContext?.close().catch(()=>{});
});
requestAnimationFrame(()=>{paint();requestAnimationFrame(frame)});

characterReady.then(()=>{root.querySelector('.pixel-character-status').textContent=characterLoaded()?'':'角色图片暂未载入，请刷新重试。'});

const objects=document.createElement('div');objects.className='pixel-object-ui';stage.append(objects);
let uiScene=-1,achievementSent=false,suppressSignClick=false;
function abandonSignDrag(pointer){
 const gesture=signGesture;
 if(!gesture||(pointer!==undefined&&pointer!==gesture.pointer))return;
 signGesture=null;
 if(run?.phase==='playing'&&isRunning())queueEvent({type:'cancel-sign'});
}
function signPreview(gesture,scene){
 const view=screenCamera(scene);
 const position=dragSignTo(gesture.box,gesture.start,worldPoint(gesture.point));
 const bounds=scene.troll===50||scene.hell?cameraFor(scene,run):view;
 position.x=Math.max(Math.max(scene.offscreenLeft??-25,view.x+2,bounds.x),
  Math.min(scene.right-gesture.box.w,view.x+view.width-gesture.box.w-2,bounds.x+bounds.width-gesture.box.w,position.x));
 position.y=Math.max(view.y+2,bounds.y,Math.min(200,view.y+view.height-gesture.box.h-2,bounds.y+bounds.height-gesture.box.h-3,position.y));
 return position;
}
function paintObjects(scene){
 if(run?.phase!=='playing')abandonSignDrag();
 if(!run||!isRunning()||run.troll?.combat?.heart){abandonSignDrag();paintHudAttacks();root.querySelector('.pixel-sign-caption')?.remove();objects.replaceChildren();uiScene=-1;return}
 if(uiScene!==run.index){root.querySelector('.pixel-sign-caption')?.remove();objects.replaceChildren();signGesture=null;uiScene=run.index;if(scene.troll===28){for(const name of ['吴彦祖','彭于晏','玩家自己','陈冠希']){const b=document.createElement('button');b.textContent=name;b.dataset.quiz='1';b.onclick=()=>queueEvent({type:'answer'});objects.append(b)}}}
 paintHudAttacks();
 for(const b of objects.querySelectorAll('[data-quiz]'))b.hidden=run.player.x<scene.exit.x-160||run.troll.open;
 let notice=objects.querySelector('.pixel-notice');if(scene.billboard){if(!notice){notice=document.createElement('p');notice.className='pixel-notice troll-status';objects.append(notice)}notice.textContent=scene.billboard.text;notice.classList.toggle('pixel-quiz-question',scene.troll===28);notice.style.top=scene.troll===28?'35%':'8px';notice.hidden=run.player.x>210;}else notice?.remove();
 if(scene.hell){
  const recover=canRecoverHellSign(run);
  let control=objects.querySelector('[data-pixel-action=hell-sign]');
  if(recover&&!control){control=document.createElement('button');control.className='troll-status';control.style.pointerEvents='auto';control.dataset.pixelAction='hell-sign';control.textContent='取回遗落的告示牌';objects.append(control);}
  if(!recover)control?.remove();
 }
 const drag=run.troll?.drag;let caption=root.querySelector('.pixel-sign-caption');
 if(drag){
  if(!caption){
   caption=document.createElement(drag.pausePanel?'div':'button');caption.className='pixel-sign-caption';if(drag.pausePanel){caption.classList.add('pixel-pause-platform');caption.innerHTML='<h2>游戏暂停</h2><div class="pixel-actions">'+button('resume','继续',true)+button('retry','重试本关')+'</div>';}objects.append(caption);
   caption.addEventListener('pointerdown',e=>{
    if(!isRunning()||e.button!==0||signGesture||run.troll.drag.bridge)return;
    e.preventDefault();e.stopPropagation();stage.focus({preventScroll:true});
    const d=run.troll.drag;
    signGesture={pointer:e.pointerId,start:worldPoint(e),point:{clientX:e.clientX,clientY:e.clientY},box:{...d},action:e.target.closest('[data-pixel-action]')?.dataset.pixelAction};
    queueEvent({type:'click',x:d.x+d.w/2,y:d.y+d.h/2});if(e.isTrusted)caption.setPointerCapture(e.pointerId);
   });
   caption.addEventListener('pointermove',e=>{
    if(signGesture?.pointer!==e.pointerId)return;
    signGesture.point={clientX:e.clientX,clientY:e.clientY};
    signGesture.moved=true;
    paintObjects(sceneFor(run));
   });
   caption.addEventListener('pointerup',e=>{
    const g=signGesture;
    if(g?.pointer!==e.pointerId)return;
    signGesture=null;
    if(g.moved){
     g.point={clientX:e.clientX,clientY:e.clientY};
     const p=signPreview(g,sceneFor(run));
     suppressSignClick=true;
     queueEvent({type:'place',x:p.x+p.w/2,y:p.y});
     setTimeout(()=>{suppressSignClick=false},0);
    }else if(g.action){
     suppressSignClick=true;
     if(g.action==='resume')setOverlay('play');
     else if(g.action==='retry')retry();
     setTimeout(()=>{suppressSignClick=false},0);
    }
    paintObjects(sceneFor(run));
   });
   for(const event of ['pointercancel','lostpointercapture'])caption.addEventListener(event,e=>abandonSignDrag(e.pointerId));
   caption.addEventListener('click',e=>{if(!run?.troll?.drag){e.stopPropagation();return}if(suppressSignClick){e.preventDefault();e.stopPropagation();return}if(run.troll.drag.pausePanel||run.troll.drag.bridge)return;if(e.detail===0){const d=run.troll.drag;queueEvent({type:'click',x:d.x+d.w/2,y:d.y+d.h/2})}});
  }
  const d=signGesture?.moved?signPreview(signGesture,scene):drag,v=screenCamera(scene),box=signScreenBox(d,v,stage.clientWidth,stage.clientHeight);
  if(scene.troll===50&&isWorldFlipped(scene,run)){box.left=stage.clientWidth-box.left;box.top=stage.clientHeight-box.top;}
  if(drag.bridge){box.width=d.w/v.width*stage.clientWidth;box.height=d.h/v.height*stage.clientHeight;}
  if(!drag.pausePanel)caption.textContent=drag.lines?.join('\n')||drag.text;
  caption.setAttribute('aria-label',drag.bridge?drag.text+'，已架在坑中':drag.text+'，拖动移动，或点选后点击空位放置');
  caption.classList.toggle('pixel-finale-sign',scene.troll===50||scene.hell);
  caption.classList.toggle('pixel-hell-sign',Boolean(scene.hell));
  caption.classList.toggle('is-bridge',Boolean(drag.bridge));
  caption.style.width=box.width+'px';caption.style.setProperty('min-height',box.height+'px','important');
  caption.style.left=box.left+'px';caption.style.top=box.top+'px';
  caption.hidden=!box.visible;
  const meta=drag.meta&&!signGesture?.moved;caption.classList.toggle('pixel-meta-sign',!!meta);if(meta){root.querySelector('.pixel-hud').insertBefore(caption,root.querySelector('[data-pixel-action=hint]'));caption.hidden=false;}else if(caption.parentElement!==objects)objects.append(caption);
  caption.classList.toggle('is-dragging',!!signGesture);
 }else{caption?.remove();signGesture=null;}
 let status=objects.querySelector('p.troll-status:not(.pixel-notice)');if(!status){status=document.createElement('p');status.className='troll-status';objects.append(status)}
 if(run.troll?.achievement&&!achievementSent){achievementSent=document.dispatchEvent(new Event('jiajia:actually-jumped',{cancelable:true}));}
 status.classList.toggle('pixel-quiz-question',scene.troll===28&&run.player.x>=scene.exit.x-160&&!run.troll.open);
 status.classList.toggle('pixel-decoy-progress',scene.troll===37&&!run.troll.secret);
 if(scene.troll===50&&run.troll.secretExit){
  const announcement=discoveryText();
  if(status.textContent!==announcement)status.textContent=announcement;
  return;
 }
 const statusText=scene.hell?'左右'+(run.troll.reverse?'对调':'正常')+(run.player.x>=scene.gravityZone[0]&&run.player.x<scene.gravityZone[1]?' · 重力'+(run.troll.gravity<0?'向上':'向下'):''):scene.troll===28&&run.player.x>=scene.exit.x-160&&!run.troll.open?'谁是世界上最帅的人？':scene.troll===46&&run.troll.at.confetti!==undefined&&run.sceneTime-run.troll.at.confetti<3?'通关啦！……怎么还有东西掉下来？':scene.troll===37&&run.troll.secret?'隐藏房间：别急着相信下一块砖。':scene.troll===37?'完成进度 '+(run.troll.progress||0)+'%'+(run.troll.achievement?' · 获得成就：不是吧你真跳啊':''):scene.troll===11?'熄灯前 '+Math.max(0,Math.ceil(4-run.sceneTime))+' 秒':run.troll?.selected?'拖到空位后松手，或点目标位置放下':'';
 if(status.textContent!==statusText)status.textContent=statusText;
 for(const b of root.querySelectorAll('[data-pixel-key=left],[data-pixel-key=right],[data-pixel-key=jump]'))b.hidden=scene.troll===41;
}
function worldPoint(e){const b=canvas.getBoundingClientRect(),s=sceneFor(run),v=screenCamera(s);let x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;if(isWorldFlipped(s,run)){x=1-x;y=1-y}return {x:v.x+x*v.width,y:v.y+y*v.height}}
let dragging=false;
canvas.addEventListener('pointerdown',e=>{if(!isRunning()||e.button!==0)return;e.preventDefault();stage.focus({preventScroll:true});const p=worldPoint(e),t=run.troll;if(t?.selected){queueEvent({type:'place',...p});return}queueEvent({type:'click',...p});dragging=!!(t?.drag&&p.x>=t.drag.x&&p.x<=t.drag.x+t.drag.w&&p.y>=t.drag.y&&p.y<=t.drag.y+t.drag.h);if(dragging)canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointerup',e=>{if(dragging){queueEvent({type:'place',...worldPoint(e)});dragging=false}});
canvas.addEventListener('pointercancel',()=>{dragging=false});

function hudAttackSources(){return [root.querySelector('.pixel-hud > div'),...['hint','menu','pause','novice'].map(a=>root.querySelector('[data-pixel-action='+a+']')),...['left','right','jump'].map(a=>root.querySelector('[data-pixel-key='+a+']')),retryButton];}
let hudAttackVisible=false;
function paintHudAttacks(){
 const active=run&&isRunning()&&sceneFor(run).troll===35;
 if(!active&&!hudAttackVisible)return;
 hudAttackVisible=Boolean(active);
 const sources=hudAttackSources();for(const source of sources)if(source)source.style.visibility='';
 for(const old of objects.querySelectorAll('.pixel-hud-projectile'))old.remove();
 if(!active)return;
 const v=screenCamera(sceneFor(run)),stageBox=canvas.getBoundingClientRect();
 for(const actor of run.troll.hudActors||[]){if(actor.age>=1.8)continue;const source=sources[actor.source];if(!source)continue;
 if(!source.getClientRects().length)continue;
 if(!actor.measured&&!eventQueue.some(e=>e.type==='ui-size-'+actor.source)){const b=source.getBoundingClientRect();queueEvent({type:'ui-origin-'+actor.source,x:v.x+(b.left-stageBox.left)/stageBox.width*v.width,y:v.y+(b.top-stageBox.top)/stageBox.height*v.height});queueEvent({type:'ui-size-'+actor.source,x:b.width/stageBox.width*v.width,y:b.height/stageBox.height*v.height});}
 const clone=source.cloneNode(true),originals=[source,...source.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
 for(let i=0;i<copies.length;i++){const css=getComputedStyle(originals[i]);for(const key of css)copies[i].style.setProperty(key,css.getPropertyValue(key));copies[i].removeAttribute('id');copies[i].removeAttribute('data-pixel-action');copies[i].removeAttribute('data-pixel-key');copies[i].removeAttribute('disabled');}
 if(actor.source===1)clone.textContent=source.innerText;
 clone.inert=true;clone.classList.add('pixel-hud-projectile');clone.setAttribute('aria-hidden','true');Object.assign(clone.style,{position:'absolute',margin:'0',visibility:'visible',pointerEvents:'none',left:(actor.x-v.x)/v.width*stage.clientWidth+'px',top:(actor.y-v.y)/v.height*stage.clientHeight+'px',width:actor.measured?actor.w/v.width*stage.clientWidth+'px':source.getBoundingClientRect().width+'px',height:actor.measured?actor.h/v.height*stage.clientHeight+'px':source.getBoundingClientRect().height+'px'});objects.append(clone);source.style.visibility='hidden';}
}
