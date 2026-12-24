type Entry={slug:string,kind:string,title:string,summary:string,category:string,sections:{title:string,text:string,blocks?:any[]}[],sources:{title:string,url:string}[],[k:string]:any};
const $=(s:string)=>document.querySelector(s) as HTMLElement;
const h=(v:any)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const enc=encodeURIComponent;
const paths:Record<string,string>={book:'M3 4c4 0 6 1 9 3 3-2 5-3 9-3v14c-4 0-6 1-9 3-3-2-5-3-9-3z M12 7v14',search:'M20 20l-5-5 M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',spark:'m12 3 2.4 6.5L21 12l-6.6 2.5L12 21l-2.4-6.5L3 12l6.6-2.5z M19 2v4 M17 4h4',cap:'m2 9 10-5 10 5-10 5z M6 12v5q6 5 12 0v-5 M22 9v7',card:'M3 5h18v14H3z M3 9h18 M6 15h5',bike:'M6 13a4 4 0 1 1-.1 0 M18 13a4 4 0 1 1-.1 0 M6 16l4-8 4 8H6 M10 8h6l2 8 M15 5h3 M7 8h4',award:'M8 3h8v5a4 4 0 1 1-8 0z M8 5H4v2q0 4 5 4 M16 5h4v2q0 4-5 4 M12 13v5 M8 21h8 M9 18h6',compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M15.8 8.2l-2.3 5.3-5.3 2.3 2.3-5.3z',pin:'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0z M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',menu:'M3 6h18 M3 12h18 M3 18h18',chat:'M3 4h18v13H9l-5 4v-4H3z M7 9h10 M7 13h7',file:'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h5',leaf:'M20 3C9 3 3 7 4 14c1 6 11 8 14 0 1-3 2-7 2-11z M5 20l10-12',user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2',calendar:'M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18',staff:'M3 20h18 M5 20V9m5 11V9m5 11V9m4 11V9 M2 8l10-5 10 5z'};
const icon=(id:string)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]||paths.book}"/></svg>`;
const kindLabel:Record<string,string>={guide:'办事指南',manual:'图文手册',help:'组织与求助',scholarship:'奖助学金',event:'比赛与活动',community:'同学经验'};
const bases:Record<string,string>={guide:'/guides',manual:'/manuals',help:'/help',scholarship:'/scholarships',event:'/events',community:'/community'};
const link=(e:any)=>resourcePaths[e.slug]||taskPaths[e.slug]||bases[e.kind]+'/'+enc(String(e.slug));
const sourceLink=(s:any)=>/^https?:\/\//.test(s.url)?`<a href="${h(s.url)}" target="_blank" rel="noopener noreferrer">${h(s.title||'来源原文')} ↗</a>`:'';
const nav=[['/','首页'],['/guides','办事指南'],['/new-students','新生清单'],['/scholarships','奖助学金'],['/events','比赛与活动'],['/help','组织与求助']];
const fullnav=[...nav,['/community','学生互助'],['/assistant','珈珈助手'],['/search','全站搜索']];
let state:any, docs:Entry[]=[],posts:any[]=[],searchResults:Entry[]=[],adminData:any,chat:any[]=[],busy=false,askCtrl:AbortController|null=null;
const params=()=>new URLSearchParams(location.search);
const path=()=>decodeURI(location.pathname).replace(/\/$/,'')||'/';
const main=$('#main');
const publicReads=new Map<string,{time:number,value:any}>(),pendingReads=new Map<string,Promise<any>>();
async function api(p:string,data?:any,signal?:AbortSignal){
 const r=await fetch('/api/'+p,{method:data===undefined?'GET':'POST',...(data===undefined?{}:{headers:{'Content-Type':'application/json','X-Jiajing-Request':'1'},body:JSON.stringify(data)}),signal});
 const j=await r.json();if(!r.ok)throw Error(j.error||'请求失败，请稍后重试。');
 if(data!==undefined){publicReads.clear();communityFetchedAt=0;reviewsFetchedAt=0}
 return j;
}
function publicRead(p:string){
 const cached=publicReads.get(p);if(cached&&Date.now()-cached.time<30000)return Promise.resolve(cached.value);
 let request=pendingReads.get(p);if(!request){request=api(p).then(value=>{if(publicReads.size>=20)publicReads.delete(publicReads.keys().next().value!);publicReads.set(p,{time:Date.now(),value});return value}).finally(()=>pendingReads.delete(p));pendingReads.set(p,request)}return request;
}
let communityLoaded=false,communityFetchedAt=0,communityRequest:Promise<any[]>|null=null;
function fetchCommunity(){
 if(!communityRequest)communityRequest=api('community').then(rows=>{posts=rows;communityLoaded=true;communityFetchedAt=Date.now();return rows}).finally(()=>{communityRequest=null});
 return communityRequest;
}

function normalizeClientEvents(list:Entry[]){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
 return list.map(raw=>{
  const e={...raw};
  if(e.kind==='event'&&e.status==='可报名'&&(!e.verified||!e.signupUrl||!e.deadline||e.deadline<today)){
   const ended=Boolean(e.eventDate&&e.eventDate<today);
   const expired=Boolean(e.deadline&&e.deadline<today);
   e.signupUrl=null;
   e.status=ended?'往期':expired&&e.verified&&e.eventDate>=today?'即将举行':expired&&!e.eventDate?'往期':'待确认';
  }
  return e;
 });
}
async function syncSession(){
 try{
  const s=await api('session');
  const prevUser=state.user?.id||0,prevAuth=state.authMode,prevModel=state.modelReady;
  state.name=s.name||state.name;state.subtitle=s.subtitle||state.subtitle;
  state.user=s.user??null;state.authMode=s.authMode;state.modelReady=Boolean(s.modelReady);
  let changed=prevUser!==(state.user?.id||0)||(path()==='/login'&&prevAuth!==state.authMode)||(path()==='/assistant'&&prevModel!==state.modelReady);
  const hidden=new Set<string>(s.overrides?.hidden||[]),updated:Entry[]=s.overrides?.updated||[];
  if(hidden.size||updated.length){
   const bySlug=new Map<string,Entry>(docs.filter(d=>!hidden.has(d.slug)).map(d=>[d.slug,d]));
   for(const u of updated)bySlug.set(u.slug,u);
   docs=[...bySlug.values()];state.entries=docs;changed=true;
  }
  chrome();
  const p=path(),typing=document.activeElement?.matches('input,textarea,select');
  if(!typing&&!(p==='/assistant'&&(chat.length||busy))&&(changed||['/login','/me','/admin','/assistant'].includes(p))){
   await render();if(p==='/assistant')openJiajiaFromLink();
  }
 }catch{}
}
async function boot(forceFresh=false){
 if(!forceFresh){
  try{
   const preloaded=(globalThis as any).__jiajingSeed;
   const seed=preloaded?await preloaded:await fetch('/assets/seed-catalog.json?v=manuals-20261223').then(r=>r.ok?r.json():null);
   if(seed){
    if(Array.isArray(seed?.entries)){
     state={name:seed.name||'珈境指南',subtitle:seed.subtitle||'武汉大学港澳台学生事务指南',user:null,authMode:'password',modelReady:false,entries:normalizeClientEvents(seed.entries),checklist:seed.checklist||[]};
     docs=state.entries;
     void syncSession();
     return;
    }
   }
  }catch{}
 }
 state=await api('bootstrap');docs=state.entries;
}
function notice(t:string){$('#notice').textContent=t;setTimeout(()=>{if($('#notice').textContent===t)$('#notice').textContent=''},4300)}
const brand=()=>`<a class="brand" href="/"><span class="brandmark">${icon('book')}</span>${h(state.name)}</a>`;
let chromeKey='';
function chrome(){const p=path(),tc=isTradScript(),key=JSON.stringify([p,tc,state.name,state.user]);if(chromeKey===key)return;chromeKey=key;$('#header').innerHTML=`<div class="mast wrap">${brand()}<nav aria-label="主导航">${nav.map(([url,t])=>`<a class="${(url==='/'?p==='/':p.startsWith(url))?'on':''}" href="${url}">${t}</a>`).join('')}</nav><div class="controls"><a class="tool topSearch" aria-label="全站搜索" href="/search">${icon('search')}</a><button type="button" class="tool scriptToggle" data-act="toggle-script" data-no-trad aria-label="切换繁体或简体中文">${tc?'简体':'繁體'}</button><a class="utilityCommunity" href="/community">学生互助</a><a class="pill" href="/assistant">${icon('spark')} 珈珈助手</a><a class="pill solid" href="${state.user?'/me':'/login?next='+enc(location.pathname+location.search)}">${h(state.user?'个人中心':'登录')}</a><button class="tool mobile-nav" data-act="menu" aria-label="展开导航" aria-expanded="false">${icon('menu')}</button></div></div><div class="wrap menu hidden" id="menu">${fullnav.map(([p,t])=>`<a href="${p}">${t}</a>`).join('')}<button type="button" class="tool scriptToggle" data-act="toggle-script" data-no-trad>${tc?'切换简体':'切換繁體'}</button></div>`;$('#footer').innerHTML=`<div class="wrap foot"><div>${brand()}<span class="sub">武汉大学港澳台学生事务指南 · ${teamName}</span></div><div class="line"><a href="/community">学生互助</a><a href="/help">组织与求助</a><a href="/feedback">投稿与纠错</a><a href="/about">关于本站</a><a href="/about#privacy">隐私与使用说明</a>${state.user?.admin?'<a href="/admin">编辑后台</a>':''}</div></div>`;applyScriptTo($('#header'));applyScriptTo($('#footer'))}
const wrap=(s:string)=>`<div class="wrap">${s}</div>`;
const searchForm=(q='')=>`<form class="searchForm" action="/search" role="search">${icon('search')}<input type="search" name="q" aria-label="搜索校园事务" placeholder="例如：学信网查不到学籍" value="${h(q)}" maxlength="160" required><button class="button" type="submit">搜索</button></form>`;
const tag=(t:string)=>`<span class="tag">${h(t)}</span>`;
const empty=(t:string)=>`<p class="empty">${h(t)}</p>`;
const head=(title:string,desc='',parent='')=>`<div class="bread"><a href="/">首页</a> / ${parent?h(parent)+' / ':''}${h(title)}</div><div class="pageHead"><h1>${h(title)}</h1>${desc?`<p>${h(desc)}</p>`:''}</div>`;
const sec=(t:string,url='',more='查看全部')=>`<div class="sectionhead"><h2>${h(t)}</h2>${url?`<a class="textlink" href="${h(url)}">${h(more)} ›</a>`:''}</div>`;
const tile=(i:string,n=0)=>`<span class="tileicon tone${n}">${icon(i)}</span>`;

function home(){
 const quick=[
  {href:'/guides/chsi',label:'学信网认证'},
  {href:'/guides?cat='+enc('消费优惠'),label:'学生优惠'},
  {href:'/guides/healthcare',label:'医保就医'},
  {href:'/new-students#part-2-2',label:'校园卡'}
 ];
 return wrap(`<div class="hero compactHero"><div class="heroCopy"><h1>${h(state.name)}</h1><p>${h(state.subtitle)}</p>${searchForm()}
 <div class="hot">${quick.map(({href,label})=>`<a href="${h(href)}">${h(label)}</a>`).join('')}</div></div>
 <figure class="heroPhoto"><img src="/assets/campus.webp" alt="武汉大学樱园的绿色屋顶与秋日林木" fetchpriority="high"><figcaption>${icon('pin')} <a href="/about#photo-credit">武汉大学 · 樱园</a></figcaption></figure></div>
 <div id="home-triage-preview" aria-live="polite"></div>
 ${renderHomeRegionBar()}
 <section class="section homeRoutes" aria-label="首页快捷入口">
  ${homeDoor('/new-students','compass','新生清单','从报到准备到开学第一个月。')}
  ${homeDoor('/help','staff','组织与求助','查学校部门和港澳台学生组织。')}
  ${homeDoor('/scholarships','award','奖助学金','查适用对象、通知和申请材料。')}
  ${homeDoor('/games/jiajia-pixel','compass','关于珈珈转生到像素异世界的这档事','50 关像素冒险，点击进入游戏。')}
  ${homeDoor('/reviews','chat','网站评价与建议','分享使用感受、提出建议，查看团队回复。')}
  ${homeDoor('/events','calendar','近期截止事项',deadlineSummary())}
 </section>
 <section class="companion-home"><div><small>你的情况，值得单独说清楚</small><h2>来到珞珈，办事也有人陪。</h2><p>学信网没有同样的选项？想申请的奖学金要看哪份通知？让珈珈陪你对照资料，把已试的方法和下一步留在任务单。</p></div><a class="smallbtn" href="/assistant">去珈珈陪办台 →</a></section>
 ${campusStart()}
`);
}
function homeDoor(url:string,i:string,title:string,summary:string){
 return `<a class="qcard" href="${h(url)}">${tile(i)}<span><strong>${h(title)}</strong><small>${h(summary)}</small></span></a>`;
}
function card(e:any){return `<a class="item" href="${link(e)}"><div class="meta">${tag(e.category||kindLabel[e.kind])} ${h(e.status||'')}</div><h3>${h(e.title)}</h3><p>${h(e.summary)}</p>${e.kind==='event'&&e.eventDate?`<small class="sub">${h(e.eventDate)} · 北京时间</small>`:''}</a>`}
const chip=(base:string,key:string,t:string,v:string,current:string,other='')=>`<a class="filter ${current===v?'active':''}" ${current===v?'aria-current="true"':''} href="${base}?${other}${key}=${enc(v)}">${h(t)}</a>`;
const chsiQuick=()=>'<div class="featured"><a class="inlink" href="/guides/chsi">打开学信网认证图文教程</a></div>';
function catalogue(kind:string){
 if(kind==='guide')return guideDirectory();
 if(['help','event','scholarship'].includes(kind))return resourceLanding(kind);
 return wrap(head('图文手册')+'<div class="grid">'+docs.filter(d=>d.kind==='manual').map(card).join('')+'</div>');
}
const helpTemplate='我在办理【事项】时，使用【设备／应用】，在【步骤】看到【报错原文】。我已尝试【步骤】，请问下一步应通过哪个入口办理？';
function copyHelp(){return `<details class="featured"><summary>怎样向老师或客服描述问题？</summary><p>${h(helpTemplate)}</p><button class="smallbtn" data-act="copy">复制求助模板</button></details>`}
function article(e:Entry){return readingPage(e)}
function checklist(){
 let checked:string[]=[];try{const saved=JSON.parse(localStorage.getItem('jiajing.checks')||'[]');if(Array.isArray(saved))checked=saved}catch{}
 const n=state.checklist.reduce((s:number,g:any)=>s+g.items.length,0);
  return `${renderChecklistProfileBanner()}<p><span id="checklist-progress-text">本机进度 · ${checked.length} / ${n}</span>　<span class="small muted">仅保存在此浏览器</span></p><progress class="progress" max="${n}" value="${checked.length}"></progress><div class="grid">${state.checklist.map((g:any)=>`<section class="item${checklistStageMatches(g.stage)?' is-current-stage':''}"><h2>${h(g.stage)}${checklistStageMatches(g.stage)?' <span class="tag">当前阶段</span>':''}</h2>${g.items.map((t:any)=>`<div class="stepcheck"><input type="checkbox" data-check="${h(t.title)}" aria-label="完成${h(t.title)}" ${checked.includes(t.title)?'checked':''}><div><strong>${h(t.title)}</strong><p>${h(t.text)}</p>${checklistPermitHint(t.slug)}${docs.find(d=>d.slug===t.slug)?`<a class="inlink small" href="${link(docs.find(d=>d.slug===t.slug))}">查看相关指南</a>`:''}</div></div>`).join('')}</section>`).join('')}</div>`
}

function searchPage(failed=false){
 const q=params().get('q')||'',selection=params().get('kind')||'';
 const filters:Record<string,string>={guide:'办事指南',newcomer:'新生清单',help:'组织与求助',scholarship:'奖助学金',event:'比赛与活动',community:'同学经验'};
 const area=(e:Entry)=>({'newcomer-handbook':'newcomer','aid-handbook':'scholarship','events-handbook':'event','help-handbook':'help'} as Record<string,string>)[e.slug]||e.kind;
 const rows=searchResults.filter(e=>!selection||area(e)===selection||(selection==='manual'&&e.kind==='manual'));
 const results=!q?chsiQuick():failed?empty('搜索暂时无法加载。可重新搜索或直接打开办事指南。'):rows.length?
  `<div class="cardlist searchResults">${rows.map(e=>`<article class="item">
     <span class="tag">${h(filters[area(e)]||'指南')}</span>
     <h3><a class="inlink" href="${h(link(e))}">${h(e.title)}</a></h3>
     <p>${h(e.summary.slice(0,105))}</p>
     ${e.searchSection&&!link(e).includes('#')?`<a class="small matchLink" href="${h(link(e).split('#')[0]+'#'+e.searchSection.id)}">直达：${h(e.searchSection.title)}</a>`:''}
   </article>`).join('')}</div>`:empty('没有找到符合条件的条目。试试更短的关键词，例如「校园卡」或「学信网」。');
 return wrap(head('站内搜索','查校园办事指南、活动、奖助和组织。')+
  `<div class="sbox">${searchForm(q)}</div>
  <div class="chips">${['',...Object.keys(filters)].map(x=>chip('/search','kind',filters[x]||'全部',x,selection,'q='+enc(q)+'&amp;')).join('')}</div>
  ${q&&!failed?`<p class="small muted">“${h(q)}” · ${rows.length} 条结果</p>${buildTriageCard(q)}`:''}${results}
  ${q?sectionLinks([{label:'浏览办事指南',href:'/guides'},{label:'找相关组织',href:'/help'},{label:'问 AI 助手',href:'/assistant?q='+enc(q)},{label:'向同学提问',href:'/community/new?topic='+enc(q)}]):''}`);
}



function deadlineSummary(){
 const next=docs.filter(d=>d.kind==='event'&&d.status==='可报名'&&d.deadline).sort((a,b)=>String(a.deadline).localeCompare(String(b.deadline)))[0];
 return next?next.title+' · '+next.deadline+' 截止':'查看活动与报名安排，留意最新截止日期。';
}
let reviewRows:any[]=[],reviewsLoaded=false,reviewsFetchedAt=0,reviewsRequest:Promise<any[]>|null=null;
function fetchReviews(){
 if(!reviewsRequest)reviewsRequest=api('reviews').then(rows=>{reviewRows=rows;reviewsLoaded=true;reviewsFetchedAt=Date.now();return rows}).finally(()=>{reviewsRequest=null});
 return reviewsRequest;
}
function reviewForm(parent?:number){
 if(!state.user)return parent?'':loginLink('/reviews','登录后留下评价');
 if(parent&&!state.user.admin)return '';
 const label=parent?'回复这条评价':'写下你的网站评价或建议';
 return `<form class="review-form" data-review-form ${parent?'data-parent="'+parent+'"':''}><label class="field">${label}<textarea name="body" minlength="2" maxlength="4000" rows="${parent?2:3}" required placeholder="${parent?'和这位同学聊一聊':'哪份攻略帮到了你？还有哪些地方可以改进？'}"></textarea></label><p class="small muted">内容与昵称会公开展示，请省略私人信息。</p><button class="button" type="submit">${parent?'发布团队回复':'发表评价'}</button><p data-review-status role="status"></p></form>`;
}
function reviewList(rows:any[],compact=false){
 const roots=rows.filter(p=>!p.parent),shown=compact?roots.slice(0,3):roots;
 const replies=new Map<number,any[]>();for(const row of rows)if(row.parent){const list=replies.get(row.parent)||[];list.push(row);replies.set(row.parent,list)}
 return shown.map(p=>`<article class="box review-card" id="review-${p.id}"><div class="meta"><strong>${h(p.nickname)}</strong><time datetime="${h(p.created)}">${h(p.created.slice(0,10))}</time></div><p class="posttext">${h(p.body)}</p>${(replies.get(p.id)||[]).slice().reverse().map(a=>`<div class="review-reply"><div class="meta"><strong>${a.isTeam?'珈境团队回复':h(a.nickname)}</strong><time datetime="${h(a.created)}">${h(a.created.slice(0,10))}</time></div><p class="posttext">${h(a.body)}</p></div>`).join('')}${!compact?reviewForm(p.id):''}</article>`).join('')||'<p class="muted">还没有公开评价，欢迎留下第一条建议。</p>';
}

function reviewsPage(){
 const expanded=!!state.user&&params().get('write')==='1';
 const action=state.user?`<button type="button" class="button" data-act="review-compose" data-review-compose aria-expanded="${expanded}" aria-controls="review-composer">写评价</button>`:`<a class="button" href="/login?next=${enc('/reviews?write=1')}">写评价</a>`;
 return wrap(`<div class="bread"><a href="/">首页</a> / 网站评价与建议</div><div class="reviews-heading"><div class="pageHead"><h1>网站评价与建议</h1><p>欢迎评价网站、提出改进意见与建议。留言会公开展示，团队会在评价下回复。校园事务提问与同学交流，请前往「学生互助」。</p></div>${action}</div>${state.user?`<section id="review-composer" class="box review-composer" ${expanded?'':'hidden'}>${reviewForm()}<button type="button" class="smallbtn" data-act="review-compose">收起填写区</button></section>`:''}<p class="review-community-link"><a class="textlink" href="/community">去学生互助交流与提问 →</a></p><div class="stack reviews-list">${reviewsLoaded?reviewList(reviewRows):'<p role="status">正在加载评价…</p>'}</div>`);
}
