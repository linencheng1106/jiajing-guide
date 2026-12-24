const resourcePaths:Record<string,string>={
  'newcomer-handbook':'/new-students','aid-handbook':'/scholarships/examples',
  'events-handbook':'/events','help-handbook':'/help'
};
const taskPaths:Record<string,string>={
  'campus-card':'/new-students#part-2-2','tuition':'/new-students#part-1-4',
  'dormitory':'/new-students#part-1-5','library':'/new-students#part-4-6',
  'campus-network':'/new-students#part-3-1','arrival':'/new-students#step-1'
};
const guideShelves=[
  {name:'学籍与认证',icon:'cap',items:[['学信网认证','chsi'],['换证后更新学籍信息','id-update']]},
  {name:'账户与支付',icon:'card',items:[['支付宝大学生认证','alipay-student'],['校园卡与支付绑定','campus-card'],['智慧珞珈账号','campus-account']]},
  {name:'校园教务',icon:'book',items:[['退课、替换课与转专业','course-credit'],['国情课参考名单','course-catalog']]},
  {name:'医保就医',icon:'leaf',items:[['大学生医保与校医院挂号','healthcare']]},
  {name:'交通住宿',icon:'bike',items:[['电动车实名认证','campus-ride'],['查询宿舍与报到','dormitory']]},
  {name:'消费优惠',icon:'award',items:[['微信学生认证','wechat-student'],['海底捞学生认证','haidilao'],['美团、大众点评学生认证','student-ticket']]}
];
function guideDirectory(){
  const selected=params().get('cat')||'',shelves=guideShelves.filter(g=>!selected||g.name===selected);
  return wrap(head('办事指南','选择要办的事项，按教程中的文字和截图操作。')+
    (selected?`<p class="section"><a class="inlink" href="/guides">查看全部分类</a></p>`:'')+
    `<div class="guideShelves">${shelves.map((g,i)=>`<section class="shelf">
      <h2>${tile(g.icon,i%4)}${h(g.name)}</h2>
      <ul>${g.items.map(([title,slug])=>{const e=docs.find(d=>d.slug===slug);return e?`<li><a href="${h(link(e))}"><span>${h(title)}</span><span aria-hidden="true">›</span></a></li>`:''}).join('')}</ul>
    </section>`).join('')||empty('请返回全部分类选择事项。')}</div>`);
}

function upcoming(){
  const listed=docs.filter(d=>d.kind==='event'&&d.status==='可报名'&&d.deadline)
    .sort((a,b)=>String(a.deadline).localeCompare(String(b.deadline))).slice(0,3);
  return listed.length?`<div class="agenda">${listed.map(d=>`<a href="${link(d)}"><time>${h(d.deadline)}</time><strong>${h(d.title)}</strong><span>报名截止</span></a>`).join('')}</div>`:empty('目前没有已核实的近期报名截止事项。');
}
const resourceIndex:Record<string,[string,string]> = {
  scholarship:['aid-handbook','奖助学金'],event:['events-handbook','比赛与活动'],
  help:['help-handbook','组织与求助'],newcomer:['newcomer-handbook','新生清单']
};
function resourceLanding(kind:string){
  if(kind==='help')return helpDirectory();
  if(kind==='scholarship')return scholarshipLanding();
  const [slug,title]=resourceIndex[kind],e=docs.find(d=>d.slug===slug);
  if(kind==='event')return eventsLanding(e);
  if(!e) return wrap(head(title)+empty('这份图文手册暂未发布。'));
  return readingPage(e,title,newcomerIntro());
}

function inlineText(text:string,emphasis:string[]=[]){
 const ranges:{start:number,end:number}[]=[];
 for(const phrase of emphasis){
  if(typeof phrase!=='string'||!phrase)continue;
  let start=text.indexOf(phrase);
  while(start>=0){ranges.push({start,end:start+phrase.length});start=text.indexOf(phrase,start+phrase.length)}
 }
 ranges.sort((a,b)=>a.start-b.start);
 const merged:{start:number,end:number}[]=[];
 for(const range of ranges){const last=merged.at(-1);if(last&&range.start<=last.end)last.end=Math.max(last.end,range.end);else merged.push({...range})}
 let output='',cursor=0;
 for(const range of merged){output+=h(text.slice(cursor,range.start))+'<strong>'+h(text.slice(range.start,range.end))+'</strong>';cursor=range.end}
 output+=h(text.slice(cursor));
 return output.replace(/https?:\/\/[a-zA-Z0-9./?=%#&;_~:+-]+/g,url=>`<a href="${url}" rel="noopener noreferrer" target="_blank" class="inlink">${url}</a>`);
}
function renderBlock(b:any){
 const id=typeof b.anchor==='string'&&/^[a-zA-Z0-9_-]+$/.test(b.anchor)?` id="${b.anchor}"`:'';
 if(b.type==='image'&&/^\/assets\/manuals\/[a-zA-Z0-9_-]+\.webp$/.test(b.src)){
    const figureId=id||` id="figure-${b.src.split('/').at(-1).replace(/\.webp$/,'')}"`;
    return `<figure class="sourceFigure"${figureId}><button type="button" data-act="zoom" data-src="${h(b.src)}" aria-label="放大图片：${h(b.alt||b.caption)}"><img src="${h(b.src)}" alt="${h(b.alt||b.caption)}" width="${Number(b.width)||640}" height="${Number(b.height)||480}" loading="lazy" decoding="async"></button>${b.caption?`<figcaption>${h(b.caption)}</figcaption>`:''}</figure>`;
 }
 if(b.type==='link'&&/^\/(?!\/)|^https?:\/\//.test(b.href||''))return `<p${id}><a class="inlink" href="${h(b.href)}">${h(b.label||b.href)}</a></p>`;
 if(b.type==='table'){
    const row=(cells:any[],head=false)=>`<tr>${cells.map(c=>head?`<th scope="col">${h(c)}</th>`:`<td>${h(c)}</td>`).join('')}</tr>`;
    return `<div class="sourceTable"${id} tabindex="0" role="region" aria-label="课程与事项表格，可横向查看"><table><thead>${row(b.headers||[],true)}</thead><tbody>${(b.rows||[]).map((cells:any[])=>row(cells)).join('')}</tbody></table></div>`;
 }
 return `<p${id}>${inlineText(b.text||'',b.emphasis||[]).replace(/^(\d+(?:\.\d+)+[.\s　]+)/,'<strong>$1</strong>')}</p>`;
}
function officialNotes(e:Entry){
  if(!e.officialNotes?.length)return '';
  return `<details class="resourceTool officialNotes"><summary>补充查询 · 学信网官方说明与在线验证报告</summary><div>${e.officialNotes.map((n:any)=>`<section id="note-${h(n.key)}"><h3>${h(n.title)}</h3>${n.sections.map((s:any,i:number)=>`<p id="note-${h(n.key)}-${i+1}"><strong>${h(s.title)}</strong>　${h(s.text)}</p>`).join('')}<div class="sources">${n.sources.map(sourceLink).join(' · ')}</div></section>`).join('')}</div></details>`;
}
function eventInfo(e:Entry){
 if(e.kind!=='event')return '';
 return `<dl class="eventFacts">${[['主办或负责单位',e.organizer],['活动日期',e.eventDate],['报名截止',e.deadline],['校内遴选',e.selection]].map(([l,v])=>`<div><dt>${h(l)}</dt><dd>${h(v||'待核实')}</dd></div>`).join('')}</dl>${e.status==='可报名'&&e.signupUrl?sourceLink({title:'查看报名入口',url:e.signupUrl}):''}`;
}

function documentChapters(e:Entry){
 return e.sections.map((s,i)=>`<section class="docSection" id="step-${i+1}"><div class="docSecHead"><h2>${h(s.title)}</h2><button type="button" class="stepAskLink" data-guide-ask="step-${i+1}">问这一步</button></div>${s.blocks?.length?s.blocks.map(renderBlock).join(''):`<p>${inlineText(s.text,(s as any).emphasis||[])}</p>`}</section>`).join('');
}

const regionalHint:Record<string,string>={
 chsi:'内地教育部官方学籍学历核验平台（与武大教务系统各自独立），港澳台同学需留意学校上报的证件号与姓名繁简字形。',
 'campus-card':'武大校园卡相当于校内版八达通 / 悠游卡，集中了食堂消费、宿舍门禁、图书借阅与校巴乘车功能。',
 healthcare:'武汉市大学生医保已覆盖港澳台学生；普通门诊先赴校医院首诊，需转往中南医院等三甲医院时先开转诊单报销比例更高。',
 'alipay-student':'部分内地 App 校园认证默认校验 18 位居住证，持回乡证或台胞证的同学可先完成学信网认证再走人工核验通道。',
 haidilao:'海底捞学生优惠需先通过支付宝校园认证；暂未持居住证时可留意人工上传学籍证明通道。',
 'student-ticket':'12306 火车票学生优惠每学年限 4 次单程，首次购票前须带通行证原件与贴有优惠磁条的学生证到车站窗口或指定自助机核验。'
};
function guideIntro(e:Entry){
 const hint=regionalHint[e.slug]?`<p><strong>三地对照</strong>　${h(regionalHint[e.slug])}</p>`:'';
 if(e.slug==='chsi')return `<div class="taskIntro">
   <p><strong>先确认</strong>　先向学校教务处核对学籍登记证件和姓名繁简写法。原稿第1.3步要求“证件类型”务必选择“其他”。</p>
   ${hint}
   ${sectionLinks([{label:'还没注册',href:'#step-1'},{label:'已经注册',href:'#step-2'},{label:'找不到途径3',href:'#step-4'},{label:'打开学信档案',href:'https://my.chsi.com.cn/archive/index.jsp'}])}
 </div>`;
 if(e.kind!=='guide'||e.sections.length<2)return '';
 const chapters=e.sections.slice(0,4).map((s,i)=>({label:s.title.replace(/^\d+[\s.　]+/,''),href:'#step-'+(i+1)}));
 return `<div class="taskIntro"><p><strong>适用对象</strong>　${h(e.audience)}</p>${hint}${sectionLinks(chapters)}</div>`;
}

function readingPage(e:Entry,title=e.title,utility=''){
 const chsiLabels=['还没注册','已经注册','如何注销账号','找不到途径3'];
 const chapters=e.sections.map((s,i)=>`<a href="#step-${i+1}">${h(e.slug==='chsi'?chsiLabels[i]||s.title:s.title)}</a>`).join('');
 const toc=`${chapters}${e.sources.length?'<a href="#sources">来源与办理入口</a>':''}`;
 const intro=utility||guideIntro(e)||(e.kind==='help'?organizationIntro(e):'')||(e.kind==='scholarship'?scholarshipIntro(e):'');
 const back=e.kind==='event'?`<p><a class="inlink" href="/events?status=${enc(e.status)}&amp;cat=${enc(e.category)}">返回活动列表</a></p>`:'';
 const readingProgressBtns=e.sections.length>=2?`<button class="smallbtn" type="button" data-care="remember" data-slug="${h(e.slug)}">记住阅读位置</button><button class="smallbtn" type="button" data-care="resume" data-slug="${h(e.slug)}">回到上次位置</button>`:'';
 return wrap(head(title,e.summary,e.kind==='manual'?'':kindLabel[e.kind])+
    `${intro}<div class="reading manualReading"><article class="paper docPaper" data-guide-slug="${h(e.slug)}">${back}${eventInfo(e)}${eventIllustration(e)}${e.courseRows?courseTable(e):''}${documentChapters(e)}${officialNotes(e)}<section class="companion-empty-experience"><h2>这一步，我也遇到过</h2><p>有些差异，只有亲自操作才会发现。如果你的页面不同，欢迎留下发生日期、提示和已试方法。投稿先由编辑核对，不会直接变成珈珈的答案。</p><a class="inlink" href="/feedback?target=${enc(e.title+' · 实操经验投稿')}&amp;note=${enc('发生日期：\n适用情况：\n具体章节：\n页面提示（请脱敏）：\n试过什么：\n最后如何处理：\n可核对的公开来源：')}">分享真实经验 →</a></section>
    ${e.sources.length?`<section id="sources" class="sources"><h2>来源与办理入口</h2>${e.sources.map(s=>`<p>${sourceLink(s)}</p>`).join('')}</section>`:''}
    ${careEvidence(e)}
    <div class="readmeta small muted">${h(e.status)}${e.verified?' · 核对日期 '+h(e.verified):''}${e.audience?' · '+h(e.audience):''}</div>
    </article><aside class="box aside docAside"><details ${matchMedia('(min-width:971px)').matches?'open':''}><summary>本页目录</summary><nav class="toc" aria-label="本页目录">${toc}</nav></details><div class="asideTools">${readingProgressBtns}<button type="button" class="smallbtn" data-care="handoff">整理求助卡</button><a class="smallbtn" href="/assistant?q=${enc(title)}">问珈珈</a><a class="smallbtn" href="/community/new?topic=${enc(title)}">向同学提问</a><a class="smallbtn" href="/feedback?target=${enc(e.slug)}">纠错</a></div></aside></div>`);
}

