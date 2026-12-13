function show(s:string){
 main.innerHTML=s;
 applyScriptTo(main);
 main.dispatchEvent(new Event('jiajing:render'));
}
async function navigateSpa(href:string,push=true){
 const dest=new URL(href,location.origin);
 if(dest.pathname.startsWith('/games/')||path().startsWith('/games/')){location.href=dest.href;return}
 const menu=document.getElementById('menu'),menuBtn=document.querySelector<HTMLElement>('[data-act="menu"]');
 if(menu&&!menu.classList.contains('hidden')){menu.classList.add('hidden');menuBtn?.setAttribute('aria-expanded','false')}
 if(push)history.pushState(null,'',dest.pathname+dest.search+dest.hash);
 await render();
 if(path()==='/assistant')openJiajiaFromLink();
 if(!dest.hash)window.scrollTo({top:0,left:0,behavior:'instant'});
}
let renderVersion=0;
async function render(){const version=++renderVersion,p=path();const current=()=>version===renderVersion;chrome();let page:string;
 if(p==='/')page=home();
 else if(p==='/search'){
  try{show(wrap(head('全站搜索')+'<p role="status">正在搜索…</p>'));const query=params().get('q');const results=query?await publicRead('search?q='+enc(query)):[];if(!current())return;searchResults=results;page=searchPage()}
  catch{if(!current())return;searchResults=[];page=searchPage(true)}
 }
 else if(p==='/new-students')page=resourceLanding('newcomer');
 else if(p==='/assistant')page=assistant();
 else if(p==='/experience')page=careExperience();
 else if(p==='/games/jiajia-pixel')page=pixelGamePage();
 else if(p==='/games/jiajia-doodle')page=doodleGamePage();
 else if(p==='/reviews'){
  page=reviewsPage();
  if(!reviewsLoaded||Date.now()-reviewsFetchedAt>30000)void fetchReviews().then(()=>{
   if(current()){const list=main.querySelector('.reviews-list');if(list){list.innerHTML=reviewList(reviewRows);applyScriptTo(list)}}
  }).catch(()=>{if(current()&&!reviewsLoaded){const list=main.querySelector('.reviews-list');if(list)list.innerHTML=empty('评价暂时无法加载，请稍后重试。')}});
 }
 else if(p==='/forgot-password')page=forgotPassword();
 else if(p==='/login')page=login();
 else if(p==='/about')page=about();
 else if(p==='/scholarships/examples'){
  const e=docs.find(d=>d.slug==='aid-handbook');
  page=e?readingPage(e,'2025–2026 学年奖助填表示例','<p class="jumpLinks"><a href="/scholarships">返回奖助学金</a></p>'):wrap(head('往期填表示例')+empty('当前示例暂未发布。'));
 }
 else if(p==='/feedback')page=feedback();
 else if(p==='/admin'){show(wrap(head('编辑后台')+'<p role="status">正在加载…</p>'));if(state.user?.admin)adminData=await api('admin');if(!current())return;page=admin()}
 else if(p==='/me'||p.startsWith('/community')){
  if(!communityLoaded||Date.now()-communityFetchedAt>30000)void fetchCommunity().then(()=>{
   if(current()&&!document.activeElement?.matches('input,textarea,select'))void render();
  }).catch(()=>{if(current()&&!communityLoaded)show(wrap(head(p==='/me'?'个人中心':'学生互助')+empty('暂时无法加载，请稍后重试。')))});
  const id=Number(p.split('/')[2]),post=posts.find(x=>x.id===id&&!x.parent);
  page=p==='/me'?me():p==='/community/new'?newPost():p==='/community'?(communityLoaded?community():wrap(head('学生互助')+'<p role="status">正在加载互助内容…</p>')):post?thread(post):wrap(head(communityLoaded?'问题暂不可见':'学生互助')+empty(communityLoaded?'这篇问题尚未发布或已被撤下。':'正在加载问题…'));
 }
 else{const parts=p.slice(1).split('/'),kind=Object.keys(bases).find(k=>bases[k]==='/'+parts[0]);const e=docs.find(d=>d.kind===kind&&d.slug===parts[1]);page=kind&&parts.length===1?catalogue(kind):e&&parts.length===2?article(e):wrap(head('没有找到这个页面')+'<a class="button" href="/search">搜索站内资料</a>')}
 if(!current())return;
 show(page);document.title=(main.querySelector('h1')?.textContent||state.name)+(p==='/'?'':' · '+state.name);
 if(isTradScript())document.title=toTraditionalText(document.title);
 followHash();markReadingPosition();
}
let modalTrigger:HTMLElement|null=null;
const modal=$('#modal') as HTMLDialogElement;
function openModal(html:string,label='详情',trigger=document.activeElement as HTMLElement){
 modalTrigger=trigger;
 modal.setAttribute('aria-label',label);
 $('#dialog-body').innerHTML=html;
 modal.showModal();
}
const composingSearch=new WeakSet<EventTarget>();
const compositionEnter=new WeakSet<EventTarget>();
const searchEasterEggs=new Map([
 ['林恩丞',{id:'lin',message:'大帅哥'}],
 ['黄骏瑜',{id:'huang',message:'帅哥'}],
]);
document.addEventListener('compositionstart',e=>{
 const input=e.target as HTMLElement;
 if(input.matches('.searchForm input'))composingSearch.add(input);
});
document.addEventListener('compositionend',e=>{
 if(e.target)composingSearch.delete(e.target);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&(e.isComposing||e.keyCode===229)&&(e.target as HTMLElement).matches('.searchForm input')){
  // The input method handles Enter first. Prevent only an implicit form submission.
  compositionEnter.add(e.target!);
  setTimeout(()=>compositionEnter.delete(e.target!),0);
 }
});
function followHash(){
 let id:string;
 try{id=decodeURIComponent(location.hash.slice(1))}catch{return}
 const target=document.getElementById(id);
 if(!target)return;
 let panel=target.closest('details');
 while(panel){panel.open=true;panel=panel.parentElement?.closest('details')||null}
 if(target instanceof HTMLDetailsElement)target.open=true;
 requestAnimationFrame(()=>{target.scrollIntoView({behavior:'instant',block:'start'});markReadingPosition()});
}
function markReadingPosition(){
 const links=Array.from(main.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]'));
 const sections=links.map(link=>({link,target:document.getElementById(link.hash.slice(1))})).filter(row=>row.target);
 const current=sections.findLast(row=>row.target!.getBoundingClientRect().top<=128)||sections[0];
 for(const {link} of sections){
  if(link===current?.link)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 }
}
let positionFrame=0;
window.addEventListener('scroll',()=>{
 if(positionFrame)return;
 positionFrame=requestAnimationFrame(()=>{positionFrame=0;markReadingPosition()});
},{passive:true});
window.addEventListener('hashchange',followHash);
window.addEventListener('pageshow',markReadingPosition);
$('#close').onclick=()=>modal.close();modal.addEventListener('close',()=>modalTrigger?.focus());
const dataForm=(form:HTMLFormElement)=>Object.fromEntries(new FormData(form).entries()) as Record<string,string>;
const sensitive=(s:string)=>/(?:\d[ -]?){7,}|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:验证码|密码|證件號|证件号|学号|手機號)\s*[:：=]?\s*[A-Za-z0-9]{3,}/i.test(s);
function saveDraft(f:HTMLFormElement){const d=dataForm(f),key='draft:'+(f.dataset.parent||'new');if(sensitive(Object.values(d).join(' '))){sessionStorage.removeItem(key);return false}sessionStorage.setItem(key,JSON.stringify({...d,time:Date.now()}));return true}
async function ask(q:string,refreshConditions=false){
 q=companionAcademicText(q.trim());
 if(busy)return;
 if(q.length<2){notice('请多写一点，方便珈珈理解。');return}
 if(sensitive(q)){notice('请先删去个人号码、凭据和验证码。');return}
 if(!activeAssistantJourney&&currentCompanion&&/继续|这里不一样|这个选项|还是不行/.test(q))activeAssistantJourney=currentCompanion.id;
 const secret=jiajiaSecretReply(q);
 if(secret){
  chat.push({role:'user',text:q},{role:'assistant',mode:'message',message:secret.message});
  show(assistant());
  jiajiaPlayMotion(secret.move);
  main.querySelector<HTMLElement>('.assistant-thread > .bubble:last-child')?.focus();
  return;
 }
 const previous=chat.filter((m,i)=>m.role==='user'&&['clarify','model','search','limit','step','conversation','message'].includes(chat[i+1]?.mode)).slice(-6).map(m=>m.text.replace(/\s+/g,' ').slice(0,250)).join('\n');
 const dialogue=chat.slice(-8).map(m=>({role:m.role,text:(m.text||m.message||(m.items||[]).map((item:any)=>item.text).join('\n')).slice(0,300)}));
 chat.push({role:'user',text:q});busy=true;askCtrl=new AbortController();show(assistant());
 main.dispatchEvent(new CustomEvent('jiajia:assistant-state',{detail:'reading'}));
 const pending=main.querySelector<HTMLElement>('[data-assistant-pending]');
 pending?.focus();
 try{
  const year=currentCompanion?.id===activeAssistantJourney&&!/本学年|今年|当期|本期/.test(q)?currentCompanion?.comparison?.currentYear:undefined;
  const result=await api('ask',{question:q,previous,dialogue,journey:activeAssistantJourney,conditions:myConditions,language:myLanguage,refreshConditions,year,profile:assistantProfilePayload()},askCtrl.signal);
  if(typeof result.journey==='string')activeAssistantJourney=result.journey;
  companionCapture(result);
  chat.push({role:'assistant',...result});
 }
 catch(e:any){chat.push({role:'assistant',mode:e.name==='AbortError'?'message':'search',message:e.name==='AbortError'?'已停止本次询问。':e instanceof TypeError?'暂时连不上助手。可以保留问题，或直接查看图文指南。':e.message,retry:e.name!=='AbortError'?q:undefined})}
 finally{
  const followAnswer=document.activeElement===pending||document.activeElement===document.body||document.activeElement?.matches('[data-act="cancel"]');
  busy=false;askCtrl=null;show(assistant());
  main.dispatchEvent(new CustomEvent('jiajia:assistant-state',{detail:assistantActivity()}));
  if(followAnswer)main.querySelector<HTMLElement>('.assistant-thread > .bubble:last-child')?.focus();
 }
}
document.addEventListener('submit',async ev=>{
 const f=ev.target as HTMLFormElement;
 if(f.matches('.searchForm')){
  const input=f.elements.namedItem('q') as HTMLInputElement;
  if(composingSearch.has(input)||compositionEnter.has(input)){ev.preventDefault();return}
  const egg=searchEasterEggs.get(input.value.trim());
  if(egg){
   ev.preventDefault();
   const sticker=jiajiaFindSearchEgg(egg.id);
   openModal(`<p class="easterMessage">${h(egg.message)}</p>${sticker?'<p role="status">两枚彩蛋都找到了！已解锁「双人彩蛋」贴纸。</p>':''}`,'彩蛋',document.activeElement instanceof HTMLElement&&f.contains(document.activeElement)?document.activeElement:input);
   return;
  }
  ev.preventDefault();
  void navigateSpa('/search?q='+enc(input.value.trim()));
  return;
 }
 if(f.matches('[data-review-form]')){
  ev.preventDefault();const button=f.querySelector<HTMLButtonElement>('button[type=submit]')!,status=f.querySelector<HTMLElement>('[data-review-status]')!;
  if(button.disabled)return;button.disabled=true;
  try{
   f.dataset.nonce??=crypto.randomUUID();
   await api('posts',{...dataForm(f),parent:f.dataset.parent||null,title:'网站评价与建议',category:'网站评价',nonce:f.dataset.nonce});
   reviewsFetchedAt=0;await fetchReviews();await navigateSpa('/reviews');notice('已公开发表，谢谢你的留言。');
  }catch(e:any){status.textContent=e.message;button.disabled=false}
  return;
 }
 if(!f.id)return;
 ev.preventDefault();const b=dataForm(f),btn=f.querySelector('button[type=submit],button:not([type])') as HTMLButtonElement; if(btn?.disabled)return;if(btn)btn.disabled=true;
 try{
 if(f.id==='post-form'){
 if(!saveDraft(f))throw Error('请隐去个人号码和凭据。');
 if(!state.user){location.href='/login?next='+enc(location.pathname+location.search);return}
 const parent=f.dataset.parent||null;const nonce=f.dataset.nonce||crypto.randomUUID();f.dataset.nonce=nonce;
 const v=await api('posts',{...b,nonce,parent});sessionStorage.removeItem('draft:'+(parent||'new'));location.href='/community/'+(parent||v.id)+(parent?'#answer-'+v.id:'')
 }else if(f.id==='login-form'){
 await api(f.dataset.mode==='register'?'auth/register':'auth/login',{identifier:b.identifier,password:b.password,nickname:b.nickname,securityQuestion:b.securityQuestion,securityAnswer:b.securityAnswer});let next=params().get('next')||'/me';
 const dest=new URL(next,location.origin);location.href=dest.origin===location.origin&&!dest.pathname.startsWith('/login')?dest.href:'/me'
 }else if(f.id==='recovery-question-form'){
 const result=await api('auth/recovery-question',{identifier:b.identifier});
 const container=main.querySelector<HTMLElement>('[data-recovery-step]')!;
 container.innerHTML=`<form id="reset-password-form"><input type="hidden" name="identifier" value="${h(b.identifier)}"><input type="hidden" name="securityQuestion" value="${h(result.question)}"><p><strong>密保问题</strong>　${h(result.question)}</p><label class="field">密保答案<input type="password" name="securityAnswer" maxlength="500" autocomplete="off" required></label><label class="field">新密码<input type="password" name="newPassword" autocomplete="new-password" required></label><label class="field">确认新密码<input type="password" name="confirmPassword" autocomplete="new-password" required></label><button class="button" type="submit">验证并重设密码</button><a class="inlink" href="/forgot-password">更换账号</a></form>`;
 f.hidden=true;main.querySelector<HTMLElement>('[data-recovery-status]')!.textContent='';applyScriptTo(container);container.querySelector<HTMLInputElement>('[name=securityAnswer]')?.focus();
 }else if(f.id==='reset-password-form'){
 if(b.newPassword!==b.confirmPassword)throw Error('两次输入的新密码不一致。');
 await api('auth/reset-password',b);await syncSession();
 main.querySelector('#password-recovery')!.innerHTML='<p role="status">密码已重设，请使用新密码登录。</p><a class="button" href="/login">去登录</a>';
 }else if(f.id==='recovery-settings-form'){
 await api('auth/recovery-settings',b);f.reset();f.querySelector<HTMLElement>('[data-recovery-status]')!.textContent='密保已保存，可以用它找回密码。';
 }else if(f.id==='ask-form'){await ask(b.question)}
 else if(f.id==='feedback-form'){await api('feedback',b);f.innerHTML='<p role="status">已收到反馈，编辑可在后台查看。</p><a class="inlink" href="/">返回首页</a>'}
 else if(f.id==='edit-form'){await api('post-action',{...b,action:'edit',id:Number(f.dataset.id)});modal.close();await render()}
 else if(f.id==='entry-form'){await api('admin',{action:'entry',entry:JSON.parse(b.entry),published:b.published==='on'});await boot(true);await render();notice('已保存，搜索及 AI 资料同步生效。')}
 }catch(e:any){const status=f.querySelector<HTMLElement>('[data-recovery-status]')||main.querySelector<HTMLElement>('#password-recovery [data-recovery-status]');if(status)status.textContent=e.message;else notice(e.message)}finally{if(btn)btn.disabled=false}
});
document.addEventListener('input',e=>{
 const target=e.target as HTMLElement;
 if(target.matches('#course-query,#course-special'))filterCourses();
 if(target.matches('.hero .searchForm input')){
  const preview=document.getElementById('home-triage-preview');
  if(preview){
   preview.innerHTML=buildTriageCard((target as HTMLInputElement).value,true);
   if(isTradScript())applyScriptTo(preview);
  }
 }
 if(target.matches('#post-form input[name="title"]')){
  const box=document.getElementById('post-precheck');
  if(box){
   const val=(target as HTMLInputElement).value.trim().toLowerCase();
   const grams=val.length>=2?Array.from({length:val.length-1},(_,i)=>val.slice(i,i+2)):[];
   const hits=grams.length?docs.filter(d=>d.slug!=='help-handbook'&&['guide','manual','scholarship','help'].includes(d.kind)).map(d=>{
    const txt=(d.title+' '+(d.keywords||[]).join(' ')+' '+d.summary).toLowerCase();
    const score=grams.reduce((n,g)=>n+(txt.includes(g)?1:0),0)+(txt.includes(val)?4:0);
    return {d,score};
   }).filter(x=>x.score>=2).sort((a,b)=>b.score-a.score).slice(0,2):[];
   if(hits.length){
    box.hidden=false;
    box.innerHTML=`<strong>站内指南可能已有现成步骤：</strong>${hits.map(x=>`<a class="inlink" href="${h(link(x.d))}">${h(x.d.title)}</a>`).join(' · ')} <span class="small muted">（如果仍未解决，请继续发帖）</span>`;
    if(isTradScript())applyScriptTo(box);
   }else{box.hidden=true;box.innerHTML=''}
  }
 }
 const f=target.closest('#post-form') as HTMLFormElement;if(f){delete f.dataset.nonce;saveDraft(f)}
});
document.addEventListener('change',e=>{const el=e.target as HTMLInputElement;
 if(el.dataset.check){
  let values:string[]=[];
  try{const saved=JSON.parse(localStorage.getItem('jiajing.checks')||'[]');if(Array.isArray(saved))values=saved}catch{}
  const checked=new Set(values);
  if(el.checked)checked.add(el.dataset.check);else checked.delete(el.dataset.check);
  try{localStorage.setItem('jiajing.checks',JSON.stringify([...checked]))}catch{}
  const progress=main.querySelector<HTMLProgressElement>('.progress');
  if(progress){
   progress.value=main.querySelectorAll('[data-check]:checked').length;$('#checklist-progress-text').textContent='本机进度 · '+progress.value+' / '+progress.max;
   if(progress.value===progress.max)persistJiajiaPlay(jiajiaPlayState());
  }
 }
 if(el.id==='admin-slug'){const d=adminData.entries.find((x:any)=>x.slug===el.value);const f=$('#entry-form') as HTMLFormElement;f.elements.namedItem('entry').value=JSON.stringify(d||{},null,2);f.elements.namedItem('published').checked=!!d?.published}
});
document.addEventListener('click',async ev=>{
 const chip=(ev.target as HTMLElement).closest<HTMLElement>('[data-course-chip]');
 if(chip){
  main.querySelectorAll<HTMLElement>('[data-course-chip]').forEach(b=>{
   const on=b===chip;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));
  });
  filterCourses();
  return;
 }
 const el=(ev.target as HTMLElement).closest<HTMLElement>('[data-act]');if(!el)return;
 const act=el.dataset.act,id=Number(el.dataset.id);
 try{
 if(act==='review-compose'){
  const composer=document.getElementById('review-composer');if(!composer)return;
  composer.hidden=!composer.hidden;
  const trigger=main.querySelector<HTMLElement>('[data-review-compose]');trigger?.setAttribute('aria-expanded',String(!composer.hidden));
  if(!composer.hidden)composer.querySelector<HTMLTextAreaElement>('textarea')?.focus();else trigger?.focus();
  return;
 }
 if(act==='toggle-script'){toggleScriptMode();await render();applyScriptTo(document.querySelector('.jiajia-pet'));return}
 if(act==='menu'){const m=$('#menu');m.classList.toggle('hidden');el.setAttribute('aria-expanded',String(!m.classList.contains('hidden')))}
 if(act==='copy-wechat'){await navigator.clipboard.writeText(authorWeChat);notice('微信号已复制。')}
 if(act==='copy'){await navigator.clipboard.writeText(helpTemplate);notice('求助模板已复制。')}
 if(act==='zoom'){
   const img=el.querySelector('img');
   if(img&&img.src.startsWith(location.origin+'/assets/manuals/'))openModal(`<div class="imageViewer"><img src="${h(img.src)}" alt="${h(img.alt)}"></div><div class="actions"><button class="smallbtn" data-act="image-size" aria-pressed="false">原始尺寸</button><a class="smallbtn" href="${h(img.src)}" target="_blank" rel="noopener">单独打开原图</a></div><p>${h(img.alt)}</p>`);
 }
 if(act==='image-size'){const viewer=$('#dialog-body .imageViewer');const enlarged=viewer.classList.toggle('nativeSize');el.textContent=enlarged?'适应屏幕':'原始尺寸';el.setAttribute('aria-pressed',String(enlarged))}
 if(act==='logout'){await api('logout',{});location.href='/'}
 if(act==='draft-ask'){
  const field=main.querySelector<HTMLTextAreaElement>('#ask-form textarea');
  if(field&&!busy){field.value=el.dataset.q||'';field.focus()}
 }
 if(act==='ask')await ask(el.dataset.q!);
 if(act==='save-assistant-task'){
  const task=chat.findLast(m=>m.task?.id===el.dataset.id)?.task;
  if(task&&saveAssistantProgress(task)){
   if(currentCompanion?.id!==task.id)companionCapture({task});
   const saved=companionPersistCurrent();refreshAssistantLedger(true);companionRefresh();
   if(saved)notice('办理进度和指南入口已保存到这台设备。');
  }
 }
 if(act==='resume-assistant-task'&&!busy){
  const saved=assistantProgress().find(item=>item.id===el.dataset.id);
  if(saved){chat=[];currentCompanion=companionTasks.find(t=>t.id===saved.id);activeAssistantJourney=saved.id;await ask('继续办理')}
 }
 if(act==='remove-assistant-task'){
  if(writeAssistantProgress(assistantProgress().filter(item=>item.id!==el.dataset.id))){
   refreshAssistantLedger();
   main.querySelector<HTMLElement>('#assistant-ledger summary')?.focus();
  }
 }
 if(act==='cancel')askCtrl?.abort();
 if(act==='clear-chat'&&!busy){
  chat=[];activeAssistantJourney='';history.replaceState(null,'','/assistant');show(assistant());
  main.dispatchEvent(new CustomEvent('jiajia:assistant-state',{detail:'idle'}));
  main.querySelector<HTMLTextAreaElement>('#ask-form textarea')?.focus();
 }
 if(act==='edit'){const p=posts.find(x=>x.id===id);openModal(`<h2>编辑内容</h2><form id="edit-form" data-id="${id}">${!p.parent?`<label class="field">标题<input name="title" maxlength="100" required value="${h(p.title)}"></label>`:''}<label class="field">正文<textarea name="body" required maxlength="4000">${h(p.body)}</textarea></label><button class="button">保存修改</button></form>`)}
 if(act==='withdraw')openModal(`<h2>撤下这条内容？</h2><p>撤下后，其他同学将无法浏览这条内容。</p><button class="button" data-act="confirm-withdraw" data-id="${id}">确认撤下</button>`);
 if(act==='confirm-withdraw'){await api('post-action',{action:'withdraw',id});modal.close();if(posts.find(x=>x.id===id)?.parent)await render();else location.href='/community'}
 if(act==='accept'){await api('post-action',{action:'accept',id,answer:Number(el.dataset.answer)});await render()}
 if(act==='resolve'||act==='moderate'){await api('admin',{action:act,id,hide:el.dataset.hide==='1'});await render()}
 }catch(e:any){notice(e.message)}
});
function openPixelGame(){
 state={name:'珈境指南'};
 document.body.classList.add('pixel-game-page');
 show(pixelGamePage());
 document.title='关于珈珈转生到像素异世界的这档事 · 珈境指南';
 const stylesheet=document.createElement('link');
 stylesheet.rel='stylesheet';stylesheet.href='/assets/jiajia-pixel.css?v=hell-three-hearts-12';
 document.head.append(stylesheet);
 const script=document.createElement('script');
 script.type='module';script.src='/assets/jiajia-pixel.js?board=hell-three-hearts-12';
 script.addEventListener('error',()=>{main.querySelector('#pixel-loading')!.textContent='游戏未能加载，请刷新重试。'});
 document.head.append(script);
}
function pixelGamePage(){
 return `<section class="pixel-page" id="pixel-game" aria-labelledby="pixel-title">
 <div class="pixel-page-heading"><a href="/assistant?scroll=games">‹ 珈珈的卷轴</a>
 <h1 id="pixel-title">关于珈珈转生到像素异世界的这档事</h1></div>
 <p id="pixel-loading" role="status">正在打开像素异世界…</p></section>`;
}
function doodleGamePage(){
 return '<section class="doodle-page" id="doodle-game" aria-label="珈珈的云端涂鸦"><p id="doodle-loading" role="status">正在展开云端涂鸦…</p></section>';
}
function openDoodleGame(){
 state={name:'珈境指南'};document.body.classList.add('doodle-game-page');show(doodleGamePage());
 document.title='珈珈的云端涂鸦 · 珈境指南';
 const css=document.createElement('link');css.rel='stylesheet';css.href='/assets/jiajia-doodle.css';document.head.append(css);
 const script=document.createElement('script');script.type='module';script.src='/assets/jiajia-doodle.js?board=rework-1';
 script.addEventListener('error',()=>{main.querySelector('#doodle-loading')!.textContent='游戏未能加载，请刷新重试。'});document.head.append(script);
}
document.addEventListener('click',ev=>{
 if(ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
 const anchor=(ev.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
 if(!anchor||anchor.target||anchor.hasAttribute('download')||anchor.closest('[data-act]'))return;
 const raw=anchor.getAttribute('href')||'';
 if(!raw||raw.startsWith('#'))return;
 let dest:URL;
 try{dest=new URL(anchor.href,location.origin)}catch{return}
 if(dest.origin!==location.origin||dest.pathname.startsWith('/api/')||dest.pathname.startsWith('/assets/')||dest.pathname.startsWith('/games/'))return;
 if(dest.pathname===location.pathname&&dest.search===location.search&&dest.hash)return;
 ev.preventDefault();
 void navigateSpa(dest.pathname+dest.search+dest.hash);
});
window.addEventListener('popstate',()=>{
 if(path().startsWith('/games/')){location.reload();return}
 void render().then(()=>{if(path()==='/assistant')openJiajiaFromLink()});
});
async function openGameRankings(){state={name:'珈境指南'};show(wrap(head('珈珈的挑战榜','两个游戏，首次游玩与历史最佳分别记录。')+'<div id="game-rankings-entry"></div><p><a href="/games/jiajia-doodle">去云端涂鸦</a> · <a href="/games/jiajia-pixel">去像素异世界</a> · <a href="/assistant?scroll=games">回珈珈的卷轴</a></p>'));const mod=await import('/assets/jiajia-challenge-board.js');mod.mountRankings(main.querySelector('#game-rankings-entry'),'doodle',true);}
if(path()==='/games/leaderboards')openGameRankings();
else if(path()==='/games/jiajia-doodle')openDoodleGame();
else if(path()==='/games/jiajia-pixel')openPixelGame();
else boot().then(async()=>{await render();if(path()==='/assistant')openJiajiaFromLink()}).catch((e:any)=>{main.innerHTML=wrap(empty(e.message)+'<a href="/" class="button">重新打开首页</a>')});

// Warm only the destination the visitor points to; keep expensive game code out of guide pages.
const warmedDestinations=new Set<string>();
function warmDestination(event:Event){
 const target=event.target;if(!(target instanceof Element))return;
 const anchor=target.closest<HTMLAnchorElement>('a[href]');if(!anchor)return;
 const url=new URL(anchor.href,location.origin);if(url.origin!==location.origin)return;
 const connection=(navigator as any).connection;if(connection?.saveData||/2g/.test(connection?.effectiveType||''))return;
 if(url.pathname==='/community'){if(!communityLoaded||Date.now()-communityFetchedAt>30000)void fetchCommunity().catch(()=>{});return}
 if(url.pathname==='/reviews'){if(!reviewsLoaded||Date.now()-reviewsFetchedAt>30000)void fetchReviews().catch(()=>{});return}
 const game=url.pathname==='/games/jiajia-pixel'?'pixel':url.pathname==='/games/jiajia-doodle'?'doodle':null;
 if(!game||warmedDestinations.has(game))return;warmedDestinations.add(game);
 const module=document.createElement('link');module.rel='modulepreload';module.href='/assets/jiajia-'+game+'.js?board='+(game==='pixel'?'hell-three-hearts-12':'rework-1');document.head.append(module);
 const css=document.createElement('link');css.rel='prefetch';css.href='/assets/jiajia-'+game+'.css'+(game==='pixel'?'?v=hell-three-hearts-12':'');document.head.append(css);
 if(game==='pixel'){const sprite=document.createElement('link');sprite.rel='prefetch';sprite.as='image';sprite.href='/assets/jiajia-pixel-character-v2.webp';document.head.append(sprite)}
}
document.addEventListener('pointerover',warmDestination,{passive:true});
document.addEventListener('focusin',warmDestination);

applyScriptTo(document.querySelector('#author-note'));
