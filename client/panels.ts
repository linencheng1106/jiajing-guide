const filterNames=['全部','待回答','已解决'];
const courseChips:[string,string][]=[['','全部'],['special','港澳台专设'],['humanities','历史人文'],['law','法社政经'],['arts','艺术建筑'],['c1','1 学分']];
function courseTable(entry:Entry){
 const rows=entry.courseRows.map((r:any)=>`<tr data-course data-special="${r.special?'1':'0'}" data-credits="${h(r.credits)}"><th scope="row">${h(r.name)}${r.special?' <small class="tag">专设</small>':''}</th><td>${h(r.unit)}</td><td>${h(r.credits)}</td></tr>`).join('');
 return `<section id="courses"><h2>国情课参考名单</h2><p>下表来自 12 月 2 日版学生资料。专设标记对应原表星号，选课前请核对本人年级、学院培养方案和当期通知。</p><label class="field">查找课程或开课单位<input id="course-query" type="search" placeholder="例如：中国传统文化、法学院"></label><div class="chips" role="group" aria-label="课程方向快筛">${courseChips.map(([id,label],i)=>`<button type="button" class="filter${i===0?' active':''}" data-course-chip="${id}" aria-pressed="${i===0}">${label}</button>`).join('')}</div><label><input type="checkbox" id="course-special"> 只看港澳台生专设课</label><p class="small muted" id="course-count" aria-live="polite">共 ${entry.courseRows.length} 门</p><table class="courses"><thead><tr><th scope="col">课程</th><th scope="col">开课单位</th><th scope="col">学分</th></tr></thead><tbody>${rows}</tbody></table></section>`
}
function filterCourses(){
 const q=($('#course-query') as HTMLInputElement).value.trim().toLowerCase(),special=($('#course-special') as HTMLInputElement).checked;
 const chip=main.querySelector<HTMLElement>('[data-course-chip][aria-pressed="true"]')?.dataset.courseChip||'';
 let n=0;document.querySelectorAll<HTMLElement>('[data-course]').forEach(row=>{
  const txt=(row.textContent||'').toLowerCase();
  const matchChip=!chip||(chip==='special'&&row.dataset.special==='1')||(chip==='c1'&&row.dataset.credits==='1')||(chip==='humanities'&&/历史|文学|哲学|国学|考古|新闻/.test(txt))||(chip==='law'&&/法学|政治|经济|社会|马克思/.test(txt))||(chip==='arts'&&/艺术|建筑|设计|音乐|美学|电影/.test(txt));
  row.hidden=!txt.includes(q)||(special&&row.dataset.special!=='1')||!matchChip;
  if(!row.hidden)n++;
 });
 $('#course-count').textContent=n?'显示 '+n+' 门课程':'暂无匹配课程，请调整筛选。'
}
function community(){
 const f=params().get('filter')||'全部',c=params().get('cat')||'';
 const visibleIds=new Set(posts.map(p=>p.id));
 const questions=posts.filter(p=>!p.parent),rows=questions.filter(p=>(!c||p.category===c)&&(f!=='待回答'||!p.replies)&&(f!=='已解决'||visibleIds.has(p.accepted)));
 return wrap(head('学生互助','同学之间交流、提问与分享办理经验。网站使用感受与改进建议，请前往「网站评价与建议」。')+`<div class="sectionhead"><div class="chips">${filterNames.map(x=>chip('/community','filter',x,x,f,'cat='+enc(c)+'&amp;')).join('')}</div><div class="actions"><a class="textlink" href="/reviews">网站评价与建议</a><a class="button" href="/community/new">发布提问</a></div></div><div class="chips">${['',...new Set(questions.map(x=>x.category))].map(x=>chip('/community','cat',x||'全部主题',x,c,'filter='+enc(f)+'&amp;')).join('')}</div>`+(rows.length?`<div class="cardlist">${rows.map(p=>`<a class="item" href="/community/${p.id}"><div class="meta">${tag(p.category)} ${h(p.nickname)} · ${h(p.created.slice(0,10))}</div><h3>${h(p.title)}</h3><p>${h(p.body.slice(0,140))}</p><small>${p.replies} 个回答 ${visibleIds.has(p.accepted)?'· 已解决':''}</small></a>`).join('')}</div>`:empty('这里暂时没有符合条件的问题。可以换个筛选，或从下面的入口继续。')+`<details class="resourceTool"><summary>常见提问方向参考</summary><div><p>不确定怎么开头时，可以先看看这些港澳台同学常问的问题，或点上方「发布提问」：</p>${sectionLinks([{label:'学信网查不到学籍，简繁体姓名怎么核对？',href:'/community/new?topic='+enc('学信网查不到学籍')},{label:'没有居住证，回乡证/台胞证怎么绑卡？',href:'/community/new?topic='+enc('回乡证/台胞证绑卡')},{label:'第一次去校医院或中南医院看病怎么报销？',href:'/community/new?topic='+enc('校医院转诊报销')}])}</div></details>`+sectionLinks([{label:'浏览办事指南',href:'/guides'},{label:'查找对应部门',href:'/help'},{label:'发布提问',href:'/community/new'}])))
}
const cats=['学籍与证件','教务与课程','校园服务','消费权益','校园出行','就医医保','其他'];
const loginLink=(dest:string,t='登录账号')=>`<a class="button" href="/login?next=${enc(dest)}">${t}</a>`;
function draft(key:string){try{const d=JSON.parse(sessionStorage.getItem('draft:'+key)||'null');return d&&Date.now()-d.time<1800000?d:{}}catch{return {}}}
function newPost(){
 const d=draft('new');
 return wrap(head('向同学提问','写清办理环节、页面提示和已经试过的办法，方便大家给出具体建议。')+`<form class="box narrow" id="post-form"><label class="field">问题标题<input name="title" minlength="3" maxlength="100" required value="${h(d.title||params().get('topic')||'')}"></label><div id="post-precheck" class="postPrecheck" hidden aria-live="polite"></div><label class="field">主题<select name="category">${cats.map(c=>`<option ${d.category===c?'selected':''}>${h(c)}</option>`).join('')}</select></label><label class="field">问题详情<textarea name="body" minlength="2" maxlength="4000" required>${h(d.body||'')}</textarea></label><p class="small muted">请隐去证件号、手机号、验证码和账号信息。内容将公开显示。</p><div class="actions"><button class="button">${state.user?'发布问题':'登录后发布问题'}</button></div></form>`)
}
function postActions(p:any){return `<div class="actions">${p.author===state.user?.id?`<button class="smallbtn" data-act="edit" data-id="${p.id}">编辑</button><button class="smallbtn" data-act="withdraw" data-id="${p.id}">撤下</button>`:''}<a class="smallbtn" href="/feedback?target=post-${p.id}">举报</a></div>`}
function thread(p:any){const replies=posts.filter(x=>x.parent===p.id).reverse(),d=draft(String(p.id));
 return wrap(head(p.title,'','学生互助')+`<div class="narrow stack"><article class="box"><div class="meta">${tag(p.category)} ${h(p.nickname)} · ${h(p.created.slice(0,10))}</div><p class="posttext">${h(p.body)}</p>${postActions(p)}</article><h2>回答（${replies.length}）</h2>${replies.map(a=>`<article class="item" id="answer-${a.id}"><div class="meta">${h(a.nickname)} · ${h(a.created.slice(0,10))} ${a.id===p.accepted?tag('已采纳'):''}</div><p class="posttext">${h(a.body)}</p>${postActions(a)}${state.user?.id===p.author&&a.id!==p.accepted?`<button class="smallbtn" data-act="accept" data-id="${p.id}" data-answer="${a.id}">采纳回答</button>`:''}</article>`).join('')||empty('还没有回答。了解这个流程的同学可以分享经验。')}<form class="box" id="post-form" data-parent="${p.id}"><label class="field">写下你的回答<textarea name="body" minlength="2" maxlength="4000" required>${h(d.body||'')}</textarea></label><p class="small muted">回答将以昵称公开，请隐去私人资料。</p><button class="button">${state.user?'发布回答':'登录后回答'}</button></form></div>`)}
function login(){
 const register=params().get('mode')==='register';
 const next=enc(params().get('next')||'/me');
 if(state.user)return wrap(head('账号')+`<div class="narrow box"><p>已登录为 ${h(state.user.nickname)}</p><a class="button" href="/me">进入个人中心</a></div>`);
 if(state.authMode==='off')return wrap(head('账号')+empty('暂时无法注册或登录。你仍可浏览指南、搜索和阅读社区。'));
 const title=register?'注册账号':'登录账号';
 return wrap(head(title,register?'任选一种登录账号。学生互助区只公开显示你的昵称。':'输入注册时使用的用户名、邮箱或手机号。')+`
 <form method="post" class="narrow box" id="login-form" data-mode="${register?'register':'login'}">
  <label class="field">用户名、邮箱或手机号<input autocomplete="username" autocapitalize="none" spellcheck="false" name="identifier" maxlength="254" required></label>
  ${register?'<p class="small muted">用户名用 3 至 32 个字符，须含字母或汉字。港澳台手机号请加区号，例如 +852。</p>':''}
  <label class="field">密码<input type="password" autocomplete="${register?'new-password':'current-password'}" name="password" required></label>
  ${register?`<p class="small muted">请妥善保存密码。</p>
  ${securityQuestionFields()}<label class="field">昵称（选填）<input name="nickname" maxlength="20" autocomplete="nickname"></label>
  <p class="small">注册前请阅读 <a class="inlink" href="/about#privacy">隐私与使用说明</a>。</p>`:''}
  <div class="actions"><a class="inlink" href="/forgot-password">忘记密码？</a><button type="submit" class="button">${register?'注册并登录':'登录'}</button><a class="inlink" href="/login?next=${next}${register?'':'&amp;mode=register'}">${register?'已有账号，去登录':'还没有账号？注册'}</a></div>
 </form>`);
}
function me(){if(!state.user)return wrap(head('个人中心')+loginLink('/me'));const own=posts.filter(p=>p.author===state.user.id);
 return wrap(head('个人中心',state.user.nickname)+`<button class="smallbtn" data-act="logout">退出登录</button><section class="section"><h2>设置或修改密保问题</h2><p>密保用于找回密码。选择你记得住、其他人不容易猜到的答案。</p><form class="box narrow" id="recovery-settings-form"><label class="field">当前密码<input type="password" name="currentPassword" autocomplete="current-password" required></label>${securityQuestionFields()}<button class="button" type="submit">保存密保</button><p data-recovery-status role="status"></p></form></section><section class="section">${sec('我的问题与回答')}<div class="cardlist">${own.map(p=>`<a class="item" href="/community/${p.parent||p.id}${p.parent?'#answer-'+p.id:''}">${tag(p.parent?'回答':'问题')} ${h(p.title||p.body.slice(0,90))}</a>`).join('')||empty('你尚未发布内容。')}</div></section>`)}
function assistantMessage(m:any){
 if(m.role==='user')return `<div class="bubble mine"><span class="chat-name">你</span><div class="chat-text">${h(m.text)}</div></div>`;
 const sources=(m.items||[]).map((x:any)=>{
  const [slug,anchor]=String(x.source||'').split('#');
  const entry=docs.find(e=>e.slug===slug);
  return `<div class="chat-source"><p>${h(x.text)}</p>${x.excerpt?`<details><summary>对照站内资料摘录</summary><blockquote>${h(x.excerpt)}</blockquote></details>`:''}${entry?`<a class="answerref" href="${h(link(entry))}${anchor?'#'+enc(anchor):''}">${h(x.title)}</a>`:''}`+
   `<span class="chat-source-meta">${h([x.verified,x.audience].filter(Boolean).join(' · '))}</span></div>`;
 }).join('');
 const related=(m.links||[]).map((x:any)=>`<a class="answerref" href="${h(link(x))}${x.anchor?'#'+enc(x.anchor):''}">${h(x.title)}</a>`).join('');
 const traceBadge=m.trace?`<div class="chat-trace"><span>依据：已核对站内 ${Number(m.trace.docsChecked)||1} 份资料${m.trace.citedCount?` · 附 ${Number(m.trace.citedCount)} 处原文出处`:m.trace.verified?' · 已定位对应章节':''}</span></div>`:'';
 return `<div class="bubble" tabindex="-1"><span class="chat-name">珈珈</span><div class="chat-text">${h(m.message||'')}</div>${m.languageNote?`<small class="sub">${h(m.languageNote)}</small>`:''}${traceBadge}
  ${m.task?(m.task.id?.startsWith('award:')?`<details class="assistant-task-details"><summary>查看申请步骤与通知对照</summary>${assistantStepCard(m.task)}</details>`:assistantStepCard(m.task)):''}
  ${sources||related?(m.message&&m.mode==='model'?`<details class="assistant-evidence"><summary>查看回答依据</summary><div class="chat-references">${sources}${related}</div></details>`:`<div class="chat-references"><strong>相关指南</strong>${sources}${related}</div>`):''}
  ${m.retry?`<div class="actions"><button type="button" class="smallbtn" data-act="draft-ask" data-q="${h(m.retry)}">保留问题，再试一次</button><a class="smallbtn" href="/search?q=${enc(m.retry)}">搜索图文指南</a></div>`:''}
  ${m.choices?.length?`<div class="chips chat-followups">${m.choices.map((x:string)=>`<button type="button" class="filter" data-act="ask" data-q="${h(x)}">${h(x)}</button>`).join('')}</div>`:''}</div>`;
}
function assistant(){
 const initial=(params().get('q')||'').slice(0,450),last=chat.filter(m=>m.role==='user').at(-1)?.text||initial;
 const activity=assistantActivity();
 const activityLabels={idle:'等你提问',reading:'正在想怎么帮你',chatting:'我在听呢',clarify:'等你补充信息',found:'已经整理好了',limited:'需要进一步核对'};
 const starters=[
  ['file','学信网认证卡住了','珈珈，港澳台学生在学信网认证失败，应该先核对什么？'],
  ['card','页面说证件不支持','珈珈，学信网提示证件类型不支持，我可以怎么核对？'],
  ['award','我想申请奖学金','珈珈，港澳台学生可以申请哪些专项奖学金？'],
  ['leaf','校医院与医保报销','港澳台学生在武大校医院看病和转诊中南医院怎么报销？'],
  ['spark','海底捞/支付宝认证','回乡证或台胞证怎么通过支付宝大学生认证领优惠？'],
  ['book','国情课怎么替代','港澳台学生的国情课和思政课怎么替代或申请免修？'],
 ];
 return wrap(`<div class="assistant-page">
  <div class="bread"><a href="/">首页</a> / 珈珈 · AI 助手</div>
  <section class="assistant-welcome" aria-labelledby="jiajia-welcome-title">
   <div><span class="assistant-kicker">${icon('spark')} 珈境指南</span>
    <h1 id="jiajia-welcome-title">珈珈<span class="assistant-title-role"> · 陪你办</span></h1>
    <p>${myLanguage.tone==='cantonese'?'唔使急，你而家卡喺邊一步？我陪你睇下。':'事情办到一半，不用下次从头讲。你说情况，我陪你找下一步。'}</p>
    <div class="assistant-status"><span class="assistant-mode">${state.modelReady?'办事有依据，日常也能聊':'当前使用站内资料检索'}</span>
     <span class="assistant-activity" data-activity="${activity}" role="status">${activityLabels[activity]}</span></div>
   </div><div class="assistant-character" id="jiajia-inline-slot"></div>
  </section>
  ${companionPreferences()}
  <div class="companion-mobile-tabs" aria-label="切换陪办视图"><button class="smallbtn" data-companion="view-chat" aria-pressed="${companionView==='chat'}">${companionLabel('对话')}</button><button class="smallbtn" data-companion="view-task" aria-pressed="${companionView==='task'}">${companionLabel('任务单')}</button></div>
  <div class="companion-layout" data-view="${companionView}">
  <section class="assistant-chat" aria-label="和珈珈对话">
   <div class="assistant-chat-head"><h2>和珈珈聊聊</h2>
   ${chat.length&&!busy?'<button type="button" class="smallbtn" data-act="clear-chat">换个话题</button>':''}</div>
   ${chat.length?`<div class="conversation assistant-thread" aria-label="对话记录">${chat.map(assistantMessage).join('')}${busy?'<p class="chat-pending" tabindex="-1" role="status" data-assistant-pending>珈珈正在识别环节、检索站内已核实指南并校验引用…</p>':''}</div>`:
   `<div class="assistant-starters" aria-label="常见问题">${starters.map(([glyph,label,question])=>`<button type="button" data-act="draft-ask" data-q="${h(question)}">${icon(glyph)}<span>${h(label)}</span></button>`).join('')}</div>`}
   <form id="ask-form" class="assistant-compose">
    <label for="assistant-question">想问珈珈什么？</label>
    <textarea id="assistant-question" name="question" required minlength="2" maxlength="450" ${busy?'readonly':''} aria-describedby="assistant-privacy" placeholder="珈珈，我能登录学信档案，但看不到武大的学籍。">${h(chat.length?'':initial)}</textarea>
    ${!busy?screenshotOcrPanel():''}
    ${renderAssistantProfilePill()}
    <div class="assistant-submit"><p id="assistant-privacy">请省略证件号、学号、密码和验证码。</p>
     ${busy?'<button type="button" class="smallbtn" data-act="cancel">先不查了</button>':''}
     <button type="submit" class="button" ${busy?'disabled':''}>${busy?'珈珈在翻指南…':'发给珈珈'}</button></div>
   </form>
   <div class="assistant-more"><a href="/search">站内搜索</a><a href="${last?'/community/new?topic='+enc(last.slice(0,100)):'/community'}">${last?'编辑后向同学提问':'去学生互助'}</a></div>
   <details id="assistant-ledger" class="assistant-ledger" ${assistantProgress().length&&!chat.length?'open':''}>${assistantLedgerContents()}</details>
  </section>${companionTaskPane()}</div></div>`);
}
function feedback(){return wrap(head('指南投稿、纠错与举报','编辑会核对来源后处理。适合分享公开办理入口、补充步骤或说明已经变化的内容。')+`<form id="feedback-form" class="box narrow"><label class="field">相关条目或事项<input name="target" value="${h(params().get('target')||'指南投稿')}" required maxlength="120"></label><label class="field">具体说明与公开来源<textarea name="note" required minlength="2" maxlength="1000">${h((params().get('note')||'').slice(0,1000))}</textarea></label><button class="button">提交给编辑</button></form>`)}
function about(){return wrap(head('关于本站')+`<article class="paper narrow rules">${authorSection()}
<section id="originality">
<h2>原创与内容使用声明</h2>
<p>珈境指南的办事攻略、操作说明及专题资料，由本站学生团队投入时间搜集资料、梳理流程、撰写和编辑。本站依法保留对原创内容及具有独创性的整理成果所享有的权利。文中引用的官方通知、第三方图片及其他资料，相关权利归原权利人所有，使用时请遵守相应的授权条件。</p>
<p>欢迎直接分享本站或具体攻略的原始链接，方便读者查阅完整内容及后续更新。除法律允许或本站明确授权的情形外，请勿擅自转载、整篇复制、搬运图文、删改署名或将本站成果冒充为自己的原创。需要转载、改编或作其他使用时，请通过<a class="inlink" href="/feedback?target=原创内容使用与授权">本站反馈</a>说明拟使用的内容、用途及发布渠道，事先取得相应授权。</p>
<p>对于抄袭、剽窃、冒用署名及其他涉嫌侵权的行为，本站将保留相关证据，视情况要求停止传播、删除侵权内容或更正署名，并保留通过平台投诉、诉讼等途径依法追究相关责任的权利。</p>
</section>
<section id="privacy"><h2>隐私与使用说明</h2><p>本站由学生团队整理校园办事资料。当前指南会标明来源、适用对象和复核情况。当期资格、期限和具体材料请核对原通知。</p><h2>账号和公开内容</h2><p>用户名、邮箱或手机号用于登录。本站保存登录名的带密钥摘要、密码的加盐哈希、昵称与有效期内的会话。设置密保后，本站还会保存自定义问题和答案的加盐哈希，用于验证找回密码的请求。提问和回答公开展示昵称、内容与日期，作者可在个人中心编辑或撤下内容。</p><p>请只分享可公开的经验。涉及他人隐私或错误信息，可使用条目上的举报或纠错入口。新生清单存在当前浏览器；登录前的合规草稿保留在本次浏览器会话，最长半小时。</p><h2>AI 与数据使用</h2><p>配置外部模型后，提问及必要的上文与检索到的公开资料会发送给配置的模型服务。对话保留在当前页面内存。你主动保存的办理任务、备注和偏好保留在当前浏览器，可以在陪办台清除；不在设备之间同步。截图只在本机裁剪和识别，确认后的文字才用于提问，原截图不上传。请避免输入身份证明、验证码和其他个人资料。</p></section><h2 id="photo-credit">校园影像</h2><p>樱园照片 © <a class="inlink" href="https://commons.wikimedia.org/wiki/File:Wuhan_University_Sakura_Castle_2.jpg">Howchou</a>，使用 <a class="inlink" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> 许可，已缩放并调色。教程流程示意由项目绘制。</p>${jiajiaLandmarkCredits()}<a class="inlink" href="/feedback">提交反馈</a></article>`)}
function admin(){
 if(!state.user?.admin)return wrap(head('编辑后台')+empty('本页面需要具备编辑权限的已验证账号。'));
 return wrap(head('编辑后台','更新来源、发布状态、审核反馈和社区内容。')+`<div class="stack"><details class="box" open><summary>资料维护</summary><label class="field">选择条目<select id="admin-slug"><option value="">新增条目</option>${adminData.entries.map((d:Entry)=>`<option value="${h(d.slug)}">${h(d.title)}</option>`).join('')}</select></label><form id="entry-form"><label class="field">结构化内容 JSON<textarea name="entry" rows="14" required></textarea></label><label><input type="checkbox" name="published"> 公开发布</label><button class="smallbtn">保存</button></form></details><section class="box"><h2>投稿、举报与纠错</h2>${adminData.feedback.filter((x:any)=>!x.closed).map((x:any)=>`<p>${h(x.target)} · ${h(x.note)} <button class="smallbtn" data-act="resolve" data-id="${x.id}">标为已处理</button></p>`).join('')||'<p>暂无待处理反馈</p>'}</section><section class="box"><h2>社区管理</h2>${adminData.moderation.map((p:any)=>`<p>${h(p.title||p.body)} <button class="smallbtn" data-act="moderate" data-id="${p.id}" data-hide="${p.hidden?0:1}">${p.hidden?'恢复':'隐藏'}</button></p>`).join('')}</section></div>`)}



function securityQuestionFields(){
 return `<label class="field">自定义密保问题<input name="securityQuestion" minlength="2" maxlength="160" placeholder="例如：我给第一盆植物取的名字是什么？" required autocomplete="off"></label><label class="field">密保答案<input type="password" name="securityAnswer" maxlength="500" required autocomplete="off"></label><p class="small muted">找回密码时需回答此问题。答案开头和结尾的空格不计，请记住准确写法。</p>`;
}
function forgotPassword(){
 return wrap(head('找回密码','输入注册时的用户名、邮箱或手机号，通过密保问题重设密码。')+`<div class="narrow box" id="password-recovery"><form id="recovery-question-form"><label class="field">用户名、邮箱或手机号<input name="identifier" autocomplete="username" required maxlength="254"></label><button class="button" type="submit">查看密保问题</button></form><div data-recovery-step></div><p data-recovery-status role="status"></p><p><a class="inlink" href="/login">返回登录</a></p></div>`);
}
