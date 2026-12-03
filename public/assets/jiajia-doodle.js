import {shoot,aimForSources} from './jiajia-doodle-combat.js';
import {rules,tools,makeRun,step} from './jiajia-doodle-world.js';
import {createPaper,draw,drawTool} from './jiajia-doodle-art.js';
import {load,write,earned} from './jiajia-doodle-store.js';

const root=document.querySelector('#doodle-game');
root.innerHTML=`<header class="doodle-heading"><a href="/assistant?scroll=games">‹ 珈珈的卷轴</a><h1>珈珈的云端涂鸦 <span>在笔记的空白处，往上跳。</span></h1><button type="button" data-do="guide">玩法与道具</button></header>
 <div class="doodle-layout"><aside class="doodle-margin"><span class="doodle-stamp">珞珈手绘研究所</span><h2>今天，也往上<br>一点点。</h2><p>左右找落点，弹跳交给珈珈。</p><p>← A / D → 移动<br>空格 · 使用云朵画笔<br>鼠标点击 / J · 射击<br>Esc · 暂停　R · 重试</p><div class="doodle-note">找准落点，再向上。<br>裂纸会碎，怪物可以射击。</div><small>原创 Canvas 插画与合成音效<br>无需登录 · 不使用 AI 额度</small></aside>
 <section class="doodle-console" aria-label="云端涂鸦游戏"><div class="doodle-hud"><div><span>本次高度</span><strong id="doodle-height">0 米</strong></div><div><span>本机最佳</span><strong id="doodle-best">0 米</strong></div><div><span>击败</span><strong id="doodle-kills">0</strong></div><button type="button" data-do="pause" disabled>暂停</button></div>
 <div class="doodle-stage" tabindex="0" role="region" aria-label="涂鸦跳跃游戏区，使用左右键移动"><canvas aria-hidden="true"></canvas><div class="doodle-overlay"></div><div class="doodle-toast" aria-hidden="true"></div></div>
 <div class="doodle-inventory" aria-live="off"></div><p class="doodle-speech" role="status" aria-live="polite">卷轴里有一页会长高的纸。</p>
 <div class="doodle-controls"><button type="button" data-key="left" aria-label="向左移动" disabled>← 左边</button><button type="button" data-do="skill" hidden>画云台 <small>空格</small></button><button type="button" data-fire aria-label="向上射击" disabled>↑ 射击</button><button type="button" data-key="right" aria-label="向右移动" disabled>右边 →</button></div>
 <div class="doodle-settings"><label><input type="checkbox" id="doodle-sound"> 音效</label><label><input type="checkbox" id="doodle-motion"> 减少动画</label><span id="doodle-storage"></span></div></section>
 <aside class="doodle-margin doodle-right"><div class="doodle-note"><strong>卷轴上的新印章</strong><p>${rules.firstGoal} 米 · 云端珈珈<br>${rules.highGoal} 米 · 卷轴冲上天<br>有效画笔救场 3 次 · 这台阶是我画的</p><a href="/assistant?scroll=stickers">去贴纸册 ›</a></div><p>‹ 从一边出去，<br>就从另一边回来 ›</p><span class="doodle-flower" aria-hidden="true">✿</span></aside></div>`;
const stage=root.querySelector('.doodle-stage'),canvas=root.querySelector('canvas'),overlay=root.querySelector('.doodle-overlay');
const ctx=canvas.getContext('2d'),paper=createPaper();
const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=rules.width*dpr;canvas.height=rules.height*dpr;ctx.scale(dpr,dpr);
const height=root.querySelector('#doodle-height'),best=root.querySelector('#doodle-best'),inventory=root.querySelector('.doodle-inventory'),speech=root.querySelector('.doodle-speech'),toast=root.querySelector('.doodle-toast');
const pauseButton=root.querySelector('[data-do="pause"]'),skillButton=root.querySelector('[data-do="skill"]'),soundBox=root.querySelector('#doodle-sound'),motionBox=root.querySelector('#doodle-motion'),directions=[...root.querySelectorAll('[data-key]')];
let storage;try{storage=localStorage}catch{}
const progress=load(storage),sessionRewards=new Set(earned(progress));
motionBox.checked=progress.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;soundBox.checked=progress.sound;
let run=makeRun(47),mode='intro',last=null,accumulator=0,skill=false,audio=null,voices=0,lastTone=0,round=0,baseSaves=progress.saves,savedBand=-1,hadRecord=false,recordToBeat=progress.best,toastUntil=-1,lastText=0;
const held=new Map(),fireHeld=new Map();
const fireButton=root.querySelector('[data-fire]');
function store(){
 const ok=write(storage,progress);
 root.querySelector('#doodle-storage').textContent=ok?('新版纪录'+(progress.legacyBest?' · 旧版 '+progress.legacyBest+' 米':'')):'无法保存纪录，仍可继续游玩';
 return ok;
}
function sync(){
 progress.best=Math.max(progress.best,run.highest);progress.saves=baseSaves+run.brushSaves;
 const ok=store();best.textContent=progress.best+' 米';
 const ids=earned(progress),fresh=ids.filter(id=>!sessionRewards.has(id));
 if(ids.length){
  const event=new CustomEvent('jiajia:doodle-reward',{detail:ids,cancelable:true});
  const awarded=document.dispatchEvent(event);
  for(const id of fresh)sessionRewards.add(id);
  if(ok&&awarded&&fresh.length){run.celebrateUntil=run.time+1.5;say('卷轴上多了一枚新贴纸！继续跳，回去就能贴。',true);tone('prize')}
  else if(!ok||!awarded)root.querySelector('#doodle-storage').textContent='奖励暂未保存，请保留本页并检查浏览器存储';
 }
}
function say(text,important=false){if(text&&(important||run.time-lastText>2)){speech.textContent=text;lastText=run.time;if(important){toast.textContent=text;toastUntil=run.time+3}}}
function clear(){held.clear();fireHeld.clear();skill=false;for(const b of directions)b.classList.remove('held');last=null;accumulator=0}
const button=(act,text)=>`<button type="button" data-do="${act}">${text}</button>`;
function setMode(next){
 mode=next;clear();overlay.hidden=next==='play';
 for(const b of directions)b.disabled=next!=='play';
 fireButton.disabled=next!=='play';
 pauseButton.disabled=next==='intro'||next==='end';pauseButton.textContent=next==='play'?'暂停':'继续';
 if(next==='intro')overlay.innerHTML=`<div class="doodle-dialog"><span class="doodle-eyebrow">一页纸，一场冒险</span><h2>往云上，<br>画一点勇气。</h2><p>这页指南怎么越翻越高？等一下，我的脚还没落地呢！</p><p class="doodle-hint">左右选落点，点画面射击怪物。珈珈会自己跳。</p>${button('start','开始向上跳 ↟')}<small>首枚贴纸目标 ${rules.firstGoal} 米 · 无需登录</small><details class="doodle-seed"><summary>指定纸张编号（可选）</summary><label>纸张编号<input id="doodle-seed" type="text" inputmode="numeric" maxlength="10" pattern="[0-9]{1,10}" placeholder="留空，随机生成"></label></details></div>`;
 if(next==='pause')overlay.innerHTML=`<div class="doodle-dialog"><span class="doodle-eyebrow">卷轴先夹个书签</span><h2>歇一小会儿</h2><p>时间、道具与机关都暂停了。</p>${button('resume','继续向上')}${button('retry','重新跳一次')}${button('guide','看看道具')}</div>`;
 if(next==='guide')overlay.innerHTML=`<div class="doodle-dialog doodle-guide"><h2>珈珈的涂鸦小抄</h2><p>方向键 / A、D，或按住下方左右按钮。穿过屏幕边缘会从另一边回来。空格或技能键使用画笔；点击画布瞄准射击，J 或射击键默认向上。</p><p>普通书本稳稳接住你；尺子会移动，裂纸不能承重，弹簧跳得高，三点便笺踩后会淡出。</p><ul>${Object.entries(tools).map(([id,t])=>`<li><canvas data-tool="${id}" width="54" height="54" aria-hidden="true"></canvas><div><strong>${t.name}</strong><span>${t.help}</span></div></li>`).join('')}</ul><p>纸团可射击或从上面踩败；橡皮幽灵、涂改液怪头顶带尖，只能射击或绕开。后两者需要多次命中。火箭、竹蜻蜓、纸飞机互相替换，不叠加；护符不防摔，橡皮只救一次。效果到期前会提示。</p><p>有效画笔救场：下落到画面下方三分之一，且已没有可达的落脚点时使用。累计 3 次得贴纸。</p><p>最高高度记分，目标 ${rules.firstGoal} / ${rules.highGoal} 米。纪录仅存本机。角色、纸台、道具为本站原创 Canvas 绘图；音效由 Web Audio 合成。</p>${button(run.phase==='dead'?'end':round?'resume':'intro','知道啦，回去')}</div>`;
 if(next==='end'){
  const lines=['刚才那块台阶，画得也太敷衍了。','卷轴没摔坏，再把这页画高一点。','云上风有点大。下一次我抱紧卷轴。'];
  overlay.innerHTML=`<div class="doodle-dialog"><span class="doodle-eyebrow">${hadRecord?'盖章 · 新纪录！':'落笔，休息一下'}</span><h2>这次跳了 ${run.highest} 米</h2><p>${lines[(round-1)%lines.length]}</p><p>本机最佳 ${progress.best} 米 · 击败 ${run.kills} 只怪物<br>有效画笔救场 ${progress.saves} 次 · 纸张编号 ${run.originalSeed}</p><p>${earned(progress).length?'已达成 '+earned(progress).length+' 项贴纸条件':'首枚贴纸还差 '+Math.max(0,rules.firstGoal-progress.best)+' 米'}</p>${button('retry','再跳一次 ↟')}${button('same','同一张纸再跳')}<a href="/assistant?scroll=stickers">去贴纸册</a><a href="/assistant?scroll=games">回珈珈的卷轴</a></div>`;
 }
 if(next==='guide')for(const icon of overlay.querySelectorAll('canvas'))drawTool(icon.getContext('2d'),icon.dataset.tool,27,26,22);
 if(next==='play')stage.focus({preventScroll:true});else overlay.querySelector('button')?.focus({preventScroll:true});
}
function pause(){if(mode==='play'){sync();setMode('pause')}}
function start(sameSeed){
 const requested=root.querySelector('#doodle-seed')?.value||'';
 const seed=Number.isInteger(sameSeed)?sameSeed:/^\d{1,10}$/.test(requested)&&Number(requested)<=4294967295?Number(requested):crypto.getRandomValues(new Uint32Array(1))[0];
 baseSaves=progress.saves;recordToBeat=progress.best;run=makeRun(seed);round++;savedBand=-1;hadRecord=false;lastText=-10;setMode('play');say('左右找落点，点画面发射墨点。',true);
}
async function enableAudio(){
 if(!soundBox.checked)return;
 try{audio??=new AudioContext();await audio.resume()}catch{soundBox.checked=false;progress.sound=false}
}
function tone(type){
 if(!soundBox.checked||!audio||audio.state!=='running'||voices>=6||audio.currentTime-lastTone<.045)return;
 lastTone=audio.currentTime;
 const notes={shoot:[800],hit:[300],defeat:[523,784],bounce:[440],crack:[170],spring:[460,690],pickup:[587,784],shield:[330,660],rescue:[392,587,784],brush:[523,659],prize:[523,659,784,1047],hurt:[220,146],fall:[220,146]};
 for(const [i,hz] of (notes[type]||[]).entries()){
  if(voices>=6)break;
  const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+i*.065;voices++;
  o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(.06,at+.008);g.gain.exponentialRampToValueAtTime(.001,at+.12);o.connect(g);g.connect(audio.destination);o.onended=()=>{voices--;o.disconnect();g.disconnect()};o.start(at);o.stop(at+.13);
 }
}
function refresh(){
 height.textContent=run.highest+' 米';root.querySelector('#doodle-kills').textContent=String(run.kills);
 best.textContent=Math.max(progress.best,run.highest)+' 米';
 const list=[];
 if(run.flight)list.push(tools[run.flight.type].name+' '+Math.ceil(run.flight.left)+'s'+(run.flight.left<1?' · 即将收起':''));
 if(run.shield)list.push('银杏护符 ×1');if(run.rescue)list.push('橡皮救援 ×1');if(run.umbrella)list.push('纸伞就绪');if(run.shoes)list.push('弹力鞋 '+'★'.repeat(run.shoes));if(run.bookmark>0)list.push('书签 '+Math.ceil(run.bookmark)+'s');
 const text=list.join(' · ')||'点击画面 / J 射击 · 裂纸不能承重';if(inventory.textContent!==text)inventory.textContent=text;
 skillButton.hidden=!run.brush;skillButton.disabled=mode!=='play'||!!run.flight;
 toast.hidden=run.time>toastUntil;
}
function frame(now){
 if(mode==='play'){
  accumulator+=last===null?0:Math.min((now-last)/1000,.08);
  while(accumulator>=rules.step&&mode==='play'){
   const values=[...held.values()],direction=(values.includes(1)?1:0)-(values.includes(-1)?1:0);
   step(run,direction,skill);if(fireHeld.size)fire();skill=false;accumulator-=rules.step;
   for(const event of run.events){if(event.type!=='shoot')tone(event.type);say(event.text,['pickup','rescue','save','flight-end'].includes(event.type))}
   if(run.highest>recordToBeat&&!hadRecord){hadRecord=true;if(recordToBeat>0)say('比上次更高了一点，盖个新纪录章！',true)}
   const band=Math.floor(run.highest/10)+run.brushSaves*100000;
   if(band!==savedBand){sync();savedBand=band}
   if(run.phase==='dead'){sync();setMode('end')}
  }
 }
 last=now;draw(ctx,run,paper,motionBox.checked,new URLSearchParams(location.search).get('debug')==='1');refresh();requestAnimationFrame(frame);
}
root.addEventListener('click',async e=>{
 const act=e.target.closest('[data-do]')?.dataset.do;if(!act)return;
 if(act==='start'||act==='retry'){await enableAudio();start()}
 if(act==='same'){await enableAudio();start(run.originalSeed)}
 if(act==='pause'){if(mode==='play')pause();else if(mode==='pause')setMode('play')}
 if(act==='resume')setMode('play');
 if(act==='guide'){if(mode==='play')sync();setMode('guide')}
 if(act==='intro'||act==='end')setMode(act);
 if(act==='skill'&&mode==='play')skill=true;
});
for(const b of directions){
 b.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.key==='left'?-1:1);b.classList.add('held')});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,e=>{held.delete(e.pointerId);if(![...held.values()].includes(b.dataset.key==='left'?-1:1))b.classList.remove('held')});
}
function fire(){
 // Each input owns its aim: keyboard repeat and a second finger cannot erase
 // a canvas pointer's target. Recompute CSS/world coordinates at shot time.
 const aim=aimForSources(fireHeld,canvas.getBoundingClientRect(),run.camera);
 if(shoot(run,aim))tone('shoot');
}
canvas.addEventListener('pointermove',e=>{if(fireHeld.has(e.pointerId))fireHeld.set(e.pointerId,{x:e.clientX,y:e.clientY})});
canvas.addEventListener('pointerdown',e=>{if(mode!=='play'||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();fireHeld.set(e.pointerId,{x:e.clientX,y:e.clientY});fire();canvas.setPointerCapture(e.pointerId);stage.focus({preventScroll:true});enableAudio()});
for(const name of ['pointerup','pointercancel','lostpointercapture','pointerleave'])canvas.addEventListener(name,e=>fireHeld.delete(e.pointerId));
fireButton.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();fireButton.setPointerCapture(e.pointerId);fireHeld.set('button'+e.pointerId,null);fire();stage.focus({preventScroll:true});enableAudio()});
for(const name of ['pointerup','pointercancel','lostpointercapture'])fireButton.addEventListener(name,e=>fireHeld.delete('button'+e.pointerId));
window.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,select'))return;
 const direction={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}[e.code];
 if(direction&&mode==='play'){e.preventDefault();held.set(e.code,direction)}
 if(e.code==='KeyJ'&&mode==='play'){e.preventDefault();fireHeld.set('keyboard',null);if(!e.repeat)fire()}
 if(e.code==='Space'&&mode==='play'){e.preventDefault();if(!e.repeat)skill=true}
 if(e.code==='Escape'){e.preventDefault();if(mode==='play')pause();else if(mode==='pause')setMode('play')}
 if(e.code==='KeyR'&&mode==='end'){e.preventDefault();start()}
});
window.addEventListener('keyup',e=>{held.delete(e.code);if(e.code==='KeyJ')fireHeld.delete('keyboard')});
window.addEventListener('blur',pause);window.addEventListener('resize',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',()=>{if(round)sync();audio?.close()});
soundBox.addEventListener('change',async()=>{await enableAudio();progress.sound=soundBox.checked;store()});
motionBox.addEventListener('change',()=>{progress.reduced=motionBox.checked;store()});
best.textContent=progress.best+' 米';store();setMode('intro');requestAnimationFrame(frame);
