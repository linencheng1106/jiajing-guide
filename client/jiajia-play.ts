const jiajiaPapers=[
 {id:'library-seat',kind:'校园吐槽',text:'今天适合去图书馆。先找到座位，再给这句建议打分。'},
 {id:'route',kind:'小挑战',text:'找一个不赶时间的下午，试试用一条没走过的路去食堂。'},
 {id:'roof',kind:'观察题',text:'下次经过一栋老建筑，抬头看看屋檐。你能发现几个重复的图案？'},
 {id:'umbrella',kind:'校园吐槽',text:'今天的校园导航只有两个选项：带伞，和走到一半想起没带伞。'},
 {id:'snap',kind:'小挑战',text:'拍一张没有人脸的校园照片，用它跟朋友玩一局「这是武大哪里」。'},
 {id:'steps',kind:'校园吐槽',text:'落在教室里的水杯，可能是我今天走过最长一段路的起点。'},
 {id:'look-up',kind:'小挑战',text:'路过一棵你每天都会见到的树，看看今天的叶子跟上周有什么不同。'},
 {id:'old-engineering',kind:'校园冷知识',text:'现在的武汉大学行政楼曾是国立武汉大学工学院旧址。',url:'https://commons.wikimedia.org/wiki/File:Administrative_Building_of_Wuhan_University.jpg'},
 {id:'compliment',kind:'卷轴夹页',text:'有句夸人的暗号。去问答框里说「珈珈你真厉害」，看看我的卷轴会举多高。'},
 {id:'hidden-author',kind:'隐藏纸条',text:'你居然翻完了作者的话。把这片银杏叶夹进卷轴吧，下次也带它来。'},
];
const jiajiaLandmarks=[
 {id:'sakura',name:'樱园',src:'/assets/campus.webp',hint:'照片里是一片熟悉的绿色屋顶，春天常和樱花一起入镜。',
  author:'Howchou',license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',source:'https://commons.wikimedia.org/wiki/File:Wuhan_University_Sakura_Castle_2.jpg'},
 {id:'gate',name:'武汉大学校门',src:'/assets/jiajia-landmark-gate.webp',hint:'来到校园时，你可能会从这座刻有校名的入口经过。',
  author:'Fumikas Sagisavas',license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',source:'https://commons.wikimedia.org/wiki/File:Gate_of_the_Wuhan_University.jpg'},
 {id:'library',name:'老图书馆',src:'/assets/jiajia-landmark-library.webp',hint:'这栋建筑过去用来藏书。题目要猜的是老馆。',
  author:'Howchou',license:'CC BY-SA 3.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',source:'https://commons.wikimedia.org/wiki/File:Wuhan_University_Old_Library.jpg'},
 {id:'office',name:'行政楼',src:'/assets/jiajia-landmark-office.webp',hint:'它过去曾是工学院的建筑，现在的名称和校务行政有关。',
  author:'Howchou',license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',source:'https://commons.wikimedia.org/wiki/File:Wuhan_University_Administration_Building.jpg'},
];
const jiajiaStickers=[
 {id:'sakura',label:'樱花',symbol:'🌸',rule:'勾完新生清单的全部事项'},
 {id:'ginkgo',label:'银杏叶',symbol:'叶',rule:'找到藏在「作者的话」附近的纸条'},
 {id:'seal',label:'珞珈印章',symbol:'珞珈',rule:'猜对任意一道校园地标题'},
];
const playStore='jiajing.jiajia.play';
type PlayState={drawn:string[],saved:string[],solved:string[],earned:string[],decoration:string[]};
const playFocusSelector='.jiajia-play button:not([disabled]),.jiajia-play a[href]';

function jiajiaPlayState():PlayState{
 const list=(value:unknown,allow:string[])=>Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&allow.includes(id)))]:[];
 let old:any={};
 try{old=JSON.parse(localStorage.getItem(playStore)||'{}')||{}}catch{}
 const papers=jiajiaPapers.map(p=>p.id),stickers=jiajiaStickers.map(s=>s.id);
 const state={drawn:list(old.drawn,papers),saved:list(old.saved,papers),solved:list(old.solved,jiajiaLandmarks.map(r=>r.id)),
  earned:list(old.earned,stickers),decoration:list(old.decoration,stickers)};
 if(state.drawn.includes('hidden-author')&&!state.earned.includes('ginkgo'))state.earned.push('ginkgo');
 if(state.solved.length&&!state.earned.includes('seal'))state.earned.push('seal');
 try{
  const checked=JSON.parse(localStorage.getItem('jiajing.checks')||'[]');
  const titles=siteChecklistTitles();
  if(titles.length&&Array.isArray(checked)&&titles.every(title=>checked.includes(title))&&!state.earned.includes('sakura'))state.earned.push('sakura');
 }catch{}
 state.decoration=state.decoration.filter(id=>state.earned.includes(id));
 return state;
}
function siteChecklistTitles():string[]{
 const groups=state?.checklist;
 return Array.isArray(groups)?groups.flatMap(group=>group.items.map((item:any)=>item.title)):[];
}
function persistJiajiaPlay(state:PlayState){
 try{localStorage.setItem(playStore,JSON.stringify(state));return true}
 catch{notice('当前浏览器无法保存珈珈的收藏。');return false}
}
function jiajiaDecoration(){
 const ids=jiajiaPlayState().decoration;
 return jiajiaStickers.filter(sticker=>ids.includes(sticker.id)).map(sticker=>
  `<span class="jiajia-sticker jiajia-sticker-${sticker.id}" aria-hidden="true">${sticker.symbol}</span>`).join('');
}
function jiajiaPhotoCredit(card:typeof jiajiaLandmarks[number]){
 return `<a href="${card.source}" target="_blank" rel="noopener noreferrer">${h(card.author)} · 原图</a>
  <a href="${card.licenseUrl}" target="_blank" rel="noopener noreferrer">${h(card.license)}</a> · 网页缩放及局部取景`;
}
function jiajiaLandmarkCredits(){
 return `<ul>${jiajiaLandmarks.slice(1).map(card=>`<li>${h(card.name)} · ${jiajiaPhotoCredit(card)}</li>`).join('')}</ul>`;
}
function jiajiaPlayMotion(move:string){
 document.dispatchEvent(new CustomEvent('jiajia:play-motion',{detail:move}));
}
function jiajiaSecretReply(question:string){
 const phrase=question.normalize('NFKC').replace(/[\s\p{P}]/gu,'');
 const bare=phrase.startsWith('珈珈')?phrase.slice(2):phrase;
 if(phrase==='珈珈你真厉害'||phrase==='珈珈你真厲害')return {message:'那当然！这卷可是我亲自翻出来的。',move:'proud'};
 if(bare==='别装睡'||bare==='別裝睡')return {message:'……我只是在闭目查资料。',move:'wink'};
 if(bare==='你是不是害羞了')return {message:'你看错了。',move:'shy'};
}

let playTab='papers';
let currentPaper='';
let quizIndex=-1;
let quizOptions:number[]=[];
let quizHint=false;
let quizRevealed=false;
let quizWrong=new Set<string>();
let playNotice='';
let decorationPreview=false;
function nextJiajiaQuiz(){
 quizIndex=quizIndex<0?Math.floor(Math.random()*jiajiaLandmarks.length):(quizIndex+1)%jiajiaLandmarks.length;
 quizOptions=jiajiaLandmarks.map((_,i)=>i);
 for(let i=quizOptions.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[quizOptions[i],quizOptions[j]]=[quizOptions[j],quizOptions[i]];
 }
 quizHint=false;quizRevealed=false;quizWrong=new Set();
}
function jiajiaPlayButton(act:string,label:string,id='',disabled=false){
 return `<button type="button" class="smallbtn" data-jiajia-play="${act}" data-play-id="${h(id)}"${disabled?' disabled':''}>${h(label)}</button>`;
}
function jiajiaPapersView(progress:PlayState){
 const paper=jiajiaPapers.find(p=>p.id===currentPaper);
 const render=(p:typeof jiajiaPapers[number])=>`<span>${h(p.kind)}</span><p>${h(p.text)}</p>${p.url?sourceLink({title:'纸条出处',url:p.url}):''}`;
 return `<p>打开卷轴，抽一张校园小纸条。</p><div class="jiajia-paper">${paper?render(paper):'<p>卷轴里还有没看过的纸条。</p>'}</div>
  <div class="jiajia-play-actions">${jiajiaPlayButton('draw',paper?'再抽一张':'抽一张纸条')}
   ${paper?jiajiaPlayButton('collect',progress.saved.includes(paper.id)?'已收藏':'收藏这张',paper.id,progress.saved.includes(paper.id)):''}</div>
  <details class="jiajia-paper-collection"><summary>我的收藏（${progress.saved.length}）</summary>
   ${progress.saved.length?`<ul>${progress.saved.map(id=>`<li>${render(jiajiaPapers.find(p=>p.id===id)!)}${jiajiaPlayButton('uncollect','取消收藏',id)}</li>`).join('')}</ul>`:'<p>收藏后，下次打开还能看。</p>'}</details>`;
}
function jiajiaQuizView(){
 if(quizIndex<0)nextJiajiaQuiz();
 const card=jiajiaLandmarks[quizIndex];
 return `<p>猜猜这张照片拍的是武大的哪个地方。</p>
  <figure class="jiajia-landmark">
   <div class="jiajia-landmark-photo ${quizRevealed?'is-revealed':quizHint?'has-hint':''}">
    <img src="${card.src}" alt="${quizRevealed?h(card.name):'校园照片的局部'}"></div>
   ${quizRevealed?`<figcaption><strong>${h(card.name)}</strong><span>${jiajiaPhotoCredit(card)}</span></figcaption>`:''}
  </figure>
  ${quizHint&&!quizRevealed?`<p class="jiajia-hint">${h(card.hint)}</p>`:''}
  ${quizRevealed?jiajiaPlayButton('next-quiz','再猜一题'):`<div class="jiajia-quiz-answers">
   ${quizOptions.map(index=>jiajiaPlayButton('guess',jiajiaLandmarks[index].name,jiajiaLandmarks[index].id,quizWrong.has(jiajiaLandmarks[index].id))).join('')}</div>
   <div class="jiajia-play-actions">${jiajiaPlayButton('hint','给个提示','',quizHint)}${jiajiaPlayButton('reveal','看答案')}</div>`}`;
}
function jiajiaStickersView(progress:PlayState){
 return `<p>点亮贴纸后，选它贴进珈珈的卷轴。再点一次可以取下。</p>
  <ul class="jiajia-sticker-list">${jiajiaStickers.map(s=>{
   const earned=progress.earned.includes(s.id),selected=progress.decoration.includes(s.id);
   return `<li><span class="jiajia-sticker jiajia-sticker-${s.id}" aria-hidden="true">${s.symbol}</span>
    <div><strong>${s.label}</strong><small>${h(s.rule)}</small></div>
    ${jiajiaPlayButton('decorate',earned?(selected?'取下':'贴上'):'未解锁',s.id,!earned)}</li>`;
  }).join('')}</ul>
  ${jiajiaPlayButton('preview-scroll','请珈珈展开卷轴')}
  ${decorationPreview?`<figure class="jiajia-play-scroll"><div><img src="/assets/jiajia-scroll.webp" alt="珈珈展示展开的校园卷轴">
   <span class="jiajia-scroll-decorations">${jiajiaDecoration()}</span></div>
   <figcaption>${progress.decoration.length?'这些贴纸会跟着珈珈的卷轴一起出现。':'卷轴现在还是空的。'}</figcaption></figure>`:''}
  <p class="jiajia-local-note">收藏、解锁和装饰保存在当前浏览器。</p>`;
}
function jiajiaPlayView(){
 const progress=jiajiaPlayState();
 return `<div class="jiajia-play"><h2>珈珈的卷轴</h2>
  <nav class="jiajia-play-tabs" aria-label="珈珈的小游戏">${[['papers','小纸条'],['quiz','猜地标'],['stickers','贴纸册']].map(([id,label])=>
   `<button type="button" class="smallbtn" data-jiajia-play="tab" data-play-id="${id}" aria-pressed="${id===playTab}">${label}</button>`).join('')}</nav>
  ${playTab==='quiz'?jiajiaQuizView():playTab==='stickers'?jiajiaStickersView(progress):jiajiaPapersView(progress)}
  <p class="jiajia-play-status" role="status">${h(playNotice)}</p></div>`;
}
function repaintJiajiaPlay(act:string,id:string){
 const content=$('#dialog-body');
 const collectionOpen=content.querySelector<HTMLDetailsElement>('.jiajia-paper-collection')?.open||act==='collect';
 content.innerHTML=jiajiaPlayView();
 const collection=content.querySelector<HTMLDetailsElement>('.jiajia-paper-collection');
 if(collection&&collectionOpen)collection.open=true;
 const buttons=[...content.querySelectorAll<HTMLButtonElement>('[data-jiajia-play]')];
 (buttons.find(button=>!button.disabled&&button.dataset.jiajiaPlay===act&&button.dataset.playId===id)||
  content.querySelector<HTMLElement>(playFocusSelector))?.focus({preventScroll:true});
}
document.addEventListener('click',event=>{
 const button=(event.target as HTMLElement).closest<HTMLButtonElement>('button[data-jiajia-play]');
 if(!button)return;
 const act=button.dataset.jiajiaPlay,id=button.dataset.playId||'';
 const progress=jiajiaPlayState();
 playNotice='';
 if(act==='open'||act==='secret'){
  if(act==='secret'){
   currentPaper='hidden-author';playTab='papers';
   if(!progress.drawn.includes(currentPaper)){
    progress.drawn.push(currentPaper);progress.earned.push('ginkgo');
    playNotice='找到隐藏纸条，解锁银杏叶。';
   }else playNotice='这张隐藏纸条已经找到过啦。';
  }
  if(persistJiajiaPlay(progress))document.dispatchEvent(new Event('jiajia:decoration'));
  const trigger=button.closest('.jiajia-pet')?.querySelector<HTMLElement>('.jiajia-toggle')||button;
  openModal(jiajiaPlayView(),'珈珈的卷轴',trigger);return;
 }
 if(act==='tab'){
  if(!['papers','quiz','stickers'].includes(id))return;
  playTab=id;
 }else if(act==='draw'){
  const deck=jiajiaPapers.filter(p=>p.id!=='hidden-author');
  const unread=deck.filter(p=>!progress.drawn.includes(p.id));
  const choices=unread.length?unread:deck.filter(p=>p.id!==currentPaper);
  currentPaper=choices[Math.floor(Math.random()*choices.length)].id;
  if(!progress.drawn.includes(currentPaper)){progress.drawn.push(currentPaper);persistJiajiaPlay(progress)}
 }else if(act==='collect'&&progress.drawn.includes(id)&&!progress.saved.includes(id)){
  progress.saved.push(id);if(persistJiajiaPlay(progress))playNotice='已收藏这张纸条。';
 }else if(act==='uncollect'){
  progress.saved=progress.saved.filter(saved=>saved!==id);if(persistJiajiaPlay(progress))playNotice='已从收藏移除。';
 }else if(act==='next-quiz')nextJiajiaQuiz();
 else if(act==='hint')quizHint=true;
 else if(act==='reveal'){quizRevealed=true;playNotice='答案揭晓。'}
 else if(act==='guess'&&!quizRevealed&&jiajiaLandmarks.some(card=>card.id===id)){
  if(id===jiajiaLandmarks[quizIndex].id){
   quizRevealed=true;playNotice='猜对啦！';
   if(!progress.solved.includes(id))progress.solved.push(id);
   if(!progress.earned.includes('seal')){progress.earned.push('seal');playNotice='猜对啦！解锁珞珈印章。'}
   persistJiajiaPlay(progress);
  }else{quizWrong.add(id);playNotice='还差一点，再看看照片或要个提示。'}
 }else if(act==='decorate'&&progress.earned.includes(id)){
  progress.decoration=progress.decoration.includes(id)?progress.decoration.filter(s=>s!==id):[...progress.decoration,id];
  if(persistJiajiaPlay(progress)){decorationPreview=true;document.dispatchEvent(new Event('jiajia:decoration'))}
 }else if(act==='preview-scroll'){
  decorationPreview=true;jiajiaPlayMotion('scroll');
 }
 repaintJiajiaPlay(act||'',id);
});
