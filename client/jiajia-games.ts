const jiajiaWalks=[
 {id:'new-library',mood:'quiet',task:'找一个不打扰别人的位置，翻一本从没看过的书。'},
 {id:'wanlin',mood:'quiet',task:'看看这座建筑的轮廓，试着用三笔画下来。'},
 {id:'library',mood:'quiet',task:'在公共通行区找个远处视角，看看屋檐投下的影子。'},
 {id:'sakura-road',mood:'walk',task:'散步时留意路两边的树，数数你认识几种。'},
 {id:'campus-stairs',mood:'walk',task:'走一段不赶时间的台阶，看看回头时景色有什么变化。'},
 {id:'sakura',mood:'photo',task:'试着拍一张只有屋顶和天空的照片，看看绿色与背景的对比。'},
 {id:'club',mood:'photo',task:'相机往上挪一点，拍下一处你喜欢的屋檐弧线。'},
 {id:'old-paifang',mood:'photo',task:'找一个安全的公共步行位置，拍一张只留柱和横梁的构图。'},
];
const jiajiaSymbols=[
 {id:'petal',label:'樱花',emoji:'🌸'},{id:'book',label:'书本',emoji:'📕'},
 {id:'moon',label:'月亮',emoji:'🌙'},{id:'leaf',label:'绿叶',emoji:'🍃'},
 {id:'key',label:'钥匙',emoji:'🗝️'},{id:'star',label:'星星',emoji:'⭐'},
];
let jiajiaGame='beat';
let beatStage:'idle'|'waiting'|'ready'|'result'='idle';
let beatTimer=0;
let beatStarted=0;
let beatResult='';
let walkCard='';
let memoryStage:'idle'|'study'|'play'|'result'='idle';
let memorySequence:string[]=[];
let memoryIndex=0;
let memoryResult='';
let stopwatchTarget=0;
let stopwatchStarted:number|null=null;
let stopwatchElapsed:number|null=null;
function resetJiajiaStopwatch(){
 stopwatchTarget=1+Math.floor(Math.random()*5);
 stopwatchStarted=null;
 stopwatchElapsed=null;
}
function formatJiajiaStopwatch(centiseconds:number){
 return Math.floor(centiseconds/100)+':'+String(centiseconds%100).padStart(2,'0');
}
function cancelJiajiaBeat(){
 clearTimeout(beatTimer);
 if(beatStage==='waiting'||beatStage==='ready')beatStage='idle';
}
function cancelJiajiaTimedGames(){
 cancelJiajiaBeat();
 stopwatchStarted=null;
}
function jiajiaGamesView(progress:PlayState){
 const menu=[['beat','默契拍手'],['walk','漫游盲盒'],['memory','卷轴记忆'],['stopwatch','掐秒挑战']];
 return `<nav class="jiajia-quiz-mode" aria-label="休闲小游戏">${menu.map(([id,label])=>
  `<button type="button" class="smallbtn" data-jiajia-play="game-select" data-play-id="${id}" aria-pressed="${jiajiaGame===id}">${label}</button>`).join('')}</nav>
  <section class="jiajia-game-card">${jiajiaGame==='beat'?jiajiaBeatView(progress):jiajiaGame==='walk'?jiajiaWalkView(progress):jiajiaGame==='memory'?jiajiaMemoryView():jiajiaStopwatchView()}</section>
  <a class="jiajia-pixel-entry" href="/games/leaderboards"><span aria-hidden="true">🏆</span><span><strong>双游排行榜</strong><small>首次游玩 · 历史最佳 · 看看你排第几</small></span><span aria-hidden="true">›</span></a>
  <a class="jiajia-pixel-entry" href="/games/jiajia-pixel"><span aria-hidden="true">▦</span>
   <span><strong>关于珈珈转生到像素异世界的这档事</strong><small>40 关 · 四章校园谜题 · 首通解锁新贴纸「地图改写者」</small></span><span aria-hidden="true">›</span></a>
  <a class="jiajia-pixel-entry" href="/games/jiajia-doodle"><span aria-hidden="true">✎</span><span><strong>珈珈的云端涂鸦</strong><small>倾斜操控 · 点击射击 · 一次赠送复活</small></span><span aria-hidden="true">›</span></a>`;
}
function jiajiaStopwatchView(){
 const target=formatJiajiaStopwatch(stopwatchTarget*100);
 const result=stopwatchElapsed===null?'':formatJiajiaStopwatch(stopwatchElapsed);
 const label=result?'再来一题':stopwatchStarted===null?'开始计时':'停止计时';
 return `<h3>掐秒挑战</h3><p>按下开始，在心里数秒，再按同一个按钮停表。成绩和目标完全一致即可获胜。</p>
  <div class="jiajia-stopwatch-readout">
   <div><span>目标（秒:百分秒）</span><strong>${target}</strong></div>
   <div><span>停表成绩</span><strong>${result||'—'}</strong></div>
  </div>
  <button type="button" class="button jiajia-beat-hit" data-jiajia-play="game-stopwatch" data-play-id="">${label}</button>`;
}
function jiajiaBeatView(progress:PlayState){
 return `<h3>默契拍手</h3><p>等按钮写出「现在拍手」再按。拍早了可以重来。</p>
  ${beatStage==='waiting'||beatStage==='ready'?
   `<button type="button" class="button jiajia-beat-hit" data-jiajia-play="game-beat-hit">${beatStage==='ready'?'现在拍手！':'等一下…'}</button>`:
   jiajiaPlayButton('game-beat-start',beatStage==='result'?'再来一轮':'准备好了')}
  <p role="status">${h(beatResult)}</p><small>本机最好成绩 ${progress.bestBeat===null?'暂无':progress.bestBeat+' 毫秒'} · ${jiajiaBeatStickerLimit} 毫秒内解锁贴纸</small>`;
}
function jiajiaWalkView(progress:PlayState){
 const walk=jiajiaWalks.find(w=>w.id===walkCard);
 const card=walk?jiajiaLandmarks.find(place=>place.id===walk.id):undefined;
 return `<h3>漫游盲盒</h3><p>挑一种心情，抽一个地点和一件小事。</p>
  <div class="jiajia-play-actions">${[['quiet','想安静'],['walk','想走走'],['photo','想拍照']].map(([id,label])=>jiajiaPlayButton('game-walk-draw',label,id)).join('')}</div>
  ${walk&&card?`<figure class="jiajia-walk-card"><img src="${card.src}" alt="${h(card.name)}"><figcaption><strong>${h(card.name)}</strong>
   <p>${h(walk.task)}</p><small>${jiajiaPhotoCredit(card)}</small></figcaption></figure>
   ${jiajiaPlayButton('game-walk-save',progress.walks.includes(walk.id)?'已存入漫游记录':'保存这张漫游卡',walk.id,progress.walks.includes(walk.id))}`:''}
  <details class="jiajia-walk-record"><summary>漫游记录（${progress.walks.length}）</summary>
   ${progress.walks.length?`<ul>${progress.walks.map(id=>`<li>${h(jiajiaLandmarks.find(card=>card.id===id)?.name||'')}</li>`).join('')}</ul>`:'<p>保存三张不同的卡可以解锁贴纸。</p>'}</details>`;
}
function jiajiaMemoryView(){
 return `<h3>卷轴记忆</h3><p>记住珈珈展示的五个符号，盖住后按原顺序选出来。</p>
  ${memoryStage==='study'?`<ol class="jiajia-memory-row" aria-label="要记住的顺序">${memorySequence.map(id=>{
   const item=jiajiaSymbols.find(s=>s.id===id)!;
   return `<li><span aria-hidden="true">${item.emoji}</span><small>${item.label}</small></li>`;
  }).join('')}</ol>${jiajiaPlayButton('game-memory-hide','我记好了')}`:memoryStage==='play'?
   `<p>已选对 ${memoryIndex} / 5</p><div class="jiajia-memory-buttons">${jiajiaSymbols.map(s=>jiajiaPlayButton('game-memory-guess',s.emoji+' '+s.label,s.id)).join('')}</div>`:
   `${memoryResult?`<p role="status">${h(memoryResult)}</p>`:''}${jiajiaPlayButton('game-memory-start',memoryResult?'再试一轮':'看符号')}`}`;
}
function handleJiajiaGame(action:string,id:string,progress:PlayState){
 if(action==='game-select'){
  if(!['beat','walk','memory','stopwatch'].includes(id))return false;
  if(id!==jiajiaGame)cancelJiajiaTimedGames();
  if(id==='stopwatch'&&!stopwatchTarget)resetJiajiaStopwatch();
  jiajiaGame=id;return true;
 }
 if(action==='game-beat-start'){
  cancelJiajiaBeat();beatStage='waiting';beatResult='';
  beatTimer=window.setTimeout(()=>{
   if(!document.querySelector('#modal[open]')||playTab!=='games'||jiajiaGame!=='beat'){cancelJiajiaBeat();return}
   beatStage='ready';beatStarted=performance.now();repaintJiajiaPlay('game-beat-hit','');
  },950+Math.random()*1450);
 }else if(action==='game-beat-hit'){
  if(beatStage==='waiting'){cancelJiajiaBeat();beatStage='result';beatResult='拍早了，等到信号亮起再按。'}
  else if(beatStage==='ready'){
   const elapsed=Math.max(1,Math.round(performance.now()-beatStarted));
   beatStage='result';beatResult='用时 '+elapsed+' 毫秒。';
   if(progress.bestBeat===null||elapsed<progress.bestBeat)progress.bestBeat=elapsed;
   if(rewardJiajia(progress).includes('quick')){beatResult+=' 解锁闪电默契贴纸。';jiajiaPlayMotion('heart')}
   persistJiajiaPlay(progress);
  }
 }else if(action==='game-stopwatch'&&jiajiaGame==='stopwatch'){
  if(stopwatchElapsed!==null)resetJiajiaStopwatch();
  else if(stopwatchStarted===null)stopwatchStarted=performance.now();
  else{
   stopwatchElapsed=Math.round((performance.now()-stopwatchStarted)/10);
   stopwatchStarted=null;
   const difference=stopwatchElapsed-stopwatchTarget*100;
   if(difference===0){
    playNotice='正中目标！';
    if(!progress.earned.includes('stopwatch')){
     progress.earned.push('stopwatch');
     if(persistJiajiaPlay(progress))playNotice+=' 已解锁「分秒不差」贴纸。';
    }
    jiajiaPlayMotion('proud');
   }else playNotice='差了 '+(Math.abs(difference)/100).toFixed(2)+' 秒，停得'+(difference<0?'早':'晚')+'了一点。';
  }
 }else if(action==='game-walk-draw'){
  const choices=jiajiaWalks.filter(w=>w.mood===id&&w.id!==walkCard);
  if(choices.length)walkCard=shuffleJiajia(choices)[0].id;
 }else if(action==='game-walk-save'&&id===walkCard&&!progress.walks.includes(id)){
  progress.walks.push(id);
  const added=rewardJiajia(progress);
  if(persistJiajiaPlay(progress))playNotice=added.includes('rover')?'已保存，解锁校园漫游家贴纸。':'已保存漫游卡。';
 }else if(action==='game-memory-start'){
  memorySequence=shuffleJiajia(jiajiaSymbols).slice(0,5).map(symbol=>symbol.id);
  memoryIndex=0;memoryResult='';memoryStage='study';
 }else if(action==='game-memory-hide'&&memoryStage==='study')memoryStage='play';
 else if(action==='game-memory-guess'&&memoryStage==='play'){
  if(memorySequence[memoryIndex]!==id){memoryStage='result';memoryResult='这次记对了 '+memoryIndex+' 个，再来一轮？'}
  else if(++memoryIndex===memorySequence.length){
   memoryStage='result';memoryResult='五个符号都记对了！';
   if(!progress.earned.includes('memory')){progress.earned.push('memory');persistJiajiaPlay(progress);memoryResult+=' 解锁卷轴记忆贴纸。'}
   jiajiaPlayMotion('proud');
  }
 }else return false;
 return true;
}
document.querySelector('#modal')?.addEventListener('close',cancelJiajiaTimedGames);
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)return;
 const resetAction=stopwatchStarted!==null?'game-stopwatch':
  beatStage==='waiting'||beatStage==='ready'?'game-beat-start':'';
 if(!resetAction)return;
 cancelJiajiaTimedGames();
 if(playTab==='games'&&document.querySelector('#modal[open]'))repaintJiajiaPlay(resetAction,'');
});
