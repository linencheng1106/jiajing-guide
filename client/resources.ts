type SectionLink={label:string,href:string};
const helpGroups=[
 {id:'step-1',label:'校级办事部门',group:'school'},
 {id:'step-2',label:'学院与校园服务',group:'campus'},
 {id:'step-3',label:'港澳台学生组织',group:'regional'},
 {id:'student-organizations',label:'校级与院系学生组织',group:'student'}
];
const teamName='我有豆包队';
const authorWeChat='lecbushihanhan';
const teamMembers=['林恩丞','黄骏瑜','周善呈','蒋志豪','刘骐恺'];

function sectionLinks(items:SectionLink[],className='jumpLinks'){
 return `<div class="${className}">${items.map(({label,href})=>`<a href="${h(href)}">${h(label)}</a>`).join('')}</div>`;
}
const orgRegionBadges:Record<string,string>={
 'org-ipca':'HK · MO · TW',
 'org-hong-kong':'HK · 香港同学',
 'org-macao':'MO · 澳门同学',
 'org-taiwan':'TW · 台湾同学',
 'scholarship-hkmo':'HK · MO · 华侨',
 'scholarship-tw':'TW · 台湾学生',
 'scholarship-other':'HK · MO · TW'
};
function directoryCard(e:Entry){
 const badge=orgRegionBadges[e.slug]?`<span class="regionBadge">${h(orgRegionBadges[e.slug])}</span>`:'';
 return `<a class="directoryCard" href="${h(link(e))}">${badge}<strong>${h(e.title)}</strong><span>${h(e.summary)}</span></a>`;
}
function helpDirectory(){
 const links=[
  {label:'核对学籍或证件',href:'/help/office-college'},
  {label:'咨询奖助',href:'/help/office-aid'},
  {label:'补办校园卡',href:'/help/office-service'},
  {label:'加入学生组织',href:'#step-3'}
 ];
 return wrap(head('组织与求助','按要办的事找部门，或直接选择一个组织。')+
  `<section class="directoryQuick"><h2>你要找谁？</h2>${sectionLinks(links)}</section>
  ${helpGroups.map(g=>{
    const organizations=docs.filter(d=>d.organizationGroup===g.group);
    return organizations.length?`<section class="directoryGroup" id="${g.id}"><h2>${h(g.label)}</h2><div class="directoryGrid">${organizations.map(directoryCard).join('')}</div></section>`:'';
  }).join('')}
  <section class="directoryGroup" id="sources"><h2>常用校方入口</h2>${sourceLink({title:'武汉大学官网',url:'https://www.whu.edu.cn/'})}</section>
  ${copyHelp()}`);
}
function organizationIntro(e:Entry){
 const group=helpGroups.find(g=>g.group===e.organizationGroup);
 if(!group&&e.slug!=='org-peers')return '';
 const related=e.slug==='office-service'?`<p>校园卡服务和学籍证明的受理窗口不同。请先核对办事事项、窗口和公开电话。 ${sourceLink({title:'查看现行窗口与电话',url:'https://service.whu.edu.cn/info/1012/17611.htm'})}</p>`:'';
 return `<div class="taskIntro"><a class="inlink" href="/help${group?'#'+group.id:''}">返回组织目录</a>
  ${e.contact?`<p>${sourceLink(e.contact)}</p>`:''}${e.channel?`<p>${h(e.channel)}</p>`:''}
  ${related}${!e.contact&&!e.channel?`<p>建议先向年级辅导员核对当期公开联络方式。</p>`:''}
  ${e.verified?`<small>核对日期 ${h(e.verified)}</small>`:''}</div>`;
}
function newcomerIntro(){
 const phases=['入学前','报到当天','军训期间','开学第一个月'];
 return sectionLinks(phases.map((label,i)=>({label,href:'#step-'+(i+1)})),'phaseLinks')+
  `<details class="resourceTool"><summary>勾选我的入学进度</summary><div>${checklist()}</div></details>`;
}
function scholarshipLanding(){
 const options=docs.filter(d=>d.kind==='scholarship');
 return wrap(head('奖助学金','先选奖项，再按本科或研究生身份查通知和填表资料。')+
  `<div class="directoryGrid">${options.map(e=>`<a class="directoryCard scholarshipCard" href="${link(e)}">${orgRegionBadges[e.slug]?`<span class="regionBadge">${h(orgRegionBadges[e.slug])}</span>`:''}<strong>${h(e.title)}</strong><span>${h(e.summary)}</span><small>${h(scholarshipStatus(e))}</small></a>`).join('')}</div>
  <section class="directoryGroup" id="sources"><h2>往期填表示例</h2><p>2025–2026 学年原稿、截图和填表步骤。申请时请对照当期通知。</p><a class="inlink" href="/scholarships/examples">查看完整申请说明和表格截图</a></section>`);
}
function scholarshipStatus(e:Entry){
 return e.slug==='scholarship-other'?e.status:'本期通知待核实';
}
function scholarshipIntro(e:Entry){
 const undergrad=e.sources.find(s=>s.title.includes('评审通知'));
 const postgraduate=e.sources.find(s=>s.title.includes('研究生'));
 return `<div class="taskIntro"><strong>${h(scholarshipStatus(e))}</strong>
  <p>请先让学院或培养单位确认你的申请资格、所属学年和提交期限。</p>
  ${sectionLinks([{label:'本科生',href:'#undergraduate'},{label:'研究生',href:'#graduate'},{label:'申请材料',href:'#step-2'},{label:'往期填表示例',href:'/scholarships/examples'}])}
  <section id="undergraduate"><h2>本科生</h2><p>按学院通知核对本轮申报资格和校内截止日。${undergrad?sourceLink({...undergrad,title:'查看往期本科评审通知'}):''}</p></section>
  <section id="graduate"><h2>研究生</h2><p>向培养单位或研究生辅导员确认本轮通知与材料。${postgraduate?sourceLink(postgraduate):''}</p></section>
 </div>`;
}
function eventsLanding(archive:Entry|undefined){
 const available=docs.filter(d=>d.kind==='event');
 const states=['可报名','即将举行','待确认','往期'];
 const category=params().get('cat')||'';
 const suggested=available.some(d=>d.status==='可报名')?'可报名':available.some(d=>d.status==='即将举行')?'即将举行':'往期';
 const chosen=params().get('status')||'';
 const status=states.includes(chosen)?chosen:suggested;
 const direction=status==='往期'?-1:1;
 const dateFor=(e:Entry)=>e.eventDate||e.deadline||'';
 const results=available.filter(e=>e.status===status&&(!category||category===e.category))
  .sort((a,b)=>direction*String(dateFor(a)).localeCompare(String(dateFor(b))));
 const categories=[...new Set(available.map(e=>e.category))];
 return wrap(head('比赛与活动','按报名状态和活动类型筛选。日期采用北京时间。')+
  `<div class="eventFilters" aria-label="活动筛选"><div class="chips">${states.map(s=>chip('/events','status',s==='待确认'?'待核实':s,s,status,'cat='+enc(category)+'&amp;')).join('')}</div>
  <div class="chips">${['',...categories].map(c=>chip('/events','cat',c||'全部类型',c,category,'status='+enc(status)+'&amp;')).join('')}</div></div>
  ${results.length?`<div class="eventList">${results.map(e=>`<a class="eventRow" href="${link(e)}"><time>${h(dateFor(e)||'日期待核实')}</time><span><strong>${h(e.title)}</strong><small>${h(e.audience)}${e.deadline?' · 报名截止 '+h(e.deadline):''}</small></span>${tag(e.status==='待确认'?'待核实':e.status)}</a>`).join('')}</div>`:empty('目前没有符合条件的活动。可换一个状态或查看往期档案。')}
  ${archive?`<details id="event-archive" class="resourceTool eventArchive"><summary>展开 2026 年活动档案、海报与原表</summary><div>${documentChapters(archive)}</div></details>`:''}`);
}
const eventImage:Record<string,string>={
 'tongxin-essay':'res-events-01.webp','culture-campus':'res-events-02.webp',
 'macao-aigc':'res-events-03.webp','family-letters':'res-events-04.webp',
 'yingcai-anniversary':'res-events-05.webp','xiangxi-field':'res-events-06.webp'
};
function eventIllustration(e:Entry){
 const file=e.kind==='event'?eventImage[e.slug]:undefined;
 if(!file)return '';
 const archive=docs.find(d=>d.slug==='events-handbook');
 const block=archive?.sections.flatMap(s=>s.blocks||[]).find(b=>b.type==='image'&&b.src.endsWith('/'+file));
 return block?renderBlock(block):'';
}
function authorSection(){
 return `<section id="team" class="teamIntro"><p>${teamName}</p><h2>制作人员</h2><ul class="teamList">${teamMembers.map(name=>`<li>${h(name)}</li>`).join('')}</ul></section>
 <section id="author" class="authorNote"><h2>作者的话</h2>
 <p>很感谢大家使用我们开发的网站！我们是“我有豆包队”。当时按比赛要求，队名里不能出现国外 AI 的名字，我们原本还想叫“我有 ChatGPT 队”，哈哈哈哈。也不知道这个网站能维持多久 hh。</p>
 <p>我来到 WHU 后发现，很多港澳台学生用得上的信息，都是靠学长学姐口口相传。有些事情问了一圈也找不到明确的答复。上次半夜，我想着自己有大学生优惠，就跑去吃海底捞。坐下才发现，我的学生身份验证没通过。海底捞不打折真的死贵！于是我只好逃离海底捞，到别处觅食。</p>
 <p>于是，我们秉持着“为天地立心，为生民立命，为往圣继绝学，为万世开太平。”的初衷，做了这个网站，希望帮大家解决学信网、海底捞认证等一系列难题。之前我很少能找到把港澳台学生学信网办理流程讲清楚的攻略，所以我们把完整步骤和截图都放在了这里。</p>
 <p>我们的技术还在进步，网页做得比较简陋，还请大家多包涵。有任何问题或优化意见，可以联系微信 <strong>${authorWeChat}</strong>。谢谢大家！</p>
 <div class="actions"><button type="button" class="smallbtn" data-act="copy-wechat">复制微信号</button><a class="smallbtn" href="/feedback">投稿与纠错</a></div>
 <button type="button" class="jiajia-hidden-paper" data-jiajia-play="secret">翻翻这里的夹页</button></section>`;
}

