const campusTasks=[
 {name:'认证卡在半路',q:'学信网认证不了',href:'/guides/chsi',note:'从注册到核验，按页面提示找对应步骤。'},
 {name:'我想领学生优惠',q:'海底捞学生认证失败',href:'/guides/haidilao',note:'先确认具体平台，再查支持的认证材料。'},
 {name:'第一次在武汉就医',q:'港澳台学生医保怎么办',href:'/guides/healthcare',note:'查挂号、参保与报销的办理入口。'},
];
function campusStart(){
 return '<section class="section campusStart"><div class="sectionhead"><h2>常用事务直达</h2><a class="textlink" href="/guides">全部指南 ›</a></div><div class="campusTaskGrid">'+campusTasks.map(t=>
 '<article><h3>'+h(t.name)+'</h3><p>'+h(t.note)+'</p><div class="actions"><a class="smallbtn" href="'+t.href+'">看图文步骤</a><a class="smallbtn" href="/assistant?q='+enc(t.q)+'">问珈珈</a></div></article>').join('')+
 '</div><div class="careInvitation"><img src="/assets/jiajia-neutral.webp" alt="" width="56" height="100" loading="lazy"><div><h3>卡在某个步骤？直接问珈珈</h3><p>输入页面报错，或上传截图核对下一步。</p><div class="actions"><a class="button" href="/assistant">和珈珈说说</a><a class="smallbtn" href="/assistant#assistant-ocr">看报错截图</a><a class="inlink small" href="/experience">三分钟了解用法</a></div></div></div></section>';
}
function careReadingTools(e:Entry){
 const checks=e.slug==='healthcare'?
 ['这次要挂号、确认参保，还是询问费用报销','就诊机构、就诊日期与已有的收费凭证','当前政策请向学校或医保受理窗口确认']:
 e.kind==='scholarship'?['本次通知的学年、所在培养单位','你属于哪类申请对象和培养层次','所在单位公布的材料清单与截止日']:
 e.slug==='chsi'?['当前是注册、登录，还是学籍查询','学校登记的证件和姓名写法','屏幕上的原始提示，分享前隐去个人资料']:
 ['当前是哪个平台、哪一个办理环节','这份指南的适用对象和当前页面要求','已有材料和已经尝试的方法'];
 return '<div class="careReading"><strong>办这件事前，先核对三样</strong><ul>'+checks.map(t=>'<li>'+h(t)+'</li>').join('')+'</ul><div class="actions"><button class="smallbtn" type="button" data-care="remember" data-slug="'+h(e.slug)+'">记住阅读位置</button><button class="smallbtn" type="button" data-care="resume" data-slug="'+h(e.slug)+'">回到上次位置</button><a class="smallbtn" href="/assistant?q='+enc(e.title)+'">请珈珈带路</a><button type="button" class="smallbtn" data-care="handoff">整理求助卡</button></div></div>';
}
document.addEventListener('click',event=>{
 const button=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-care]');
 if(!button)return;
 const slug=button.dataset.slug||'';
 if(!docs.some(d=>d.slug===slug))return;
 const key='jiajing.read.'+slug;
 try{
  if(button.dataset.care==='remember'){
   const sections=[...main.querySelectorAll<HTMLElement>('.docSection')];
   const section=sections.find(s=>s.id===button.dataset.anchor)||
    sections.findLast(s=>s.getBoundingClientRect().top<innerHeight*.5)||sections[0];
   if(section){localStorage.setItem(key,section.id);notice('已记住这一节，下次可回来接着看。');jiajiaPlayMotion('proud')}
  }else if(button.dataset.care==='resume'){
   const id=localStorage.getItem(key)||'';
   const target=main.querySelector<HTMLElement>('#'+CSS.escape(id||'care-no-position'));
   if(target){location.hash=id;target.scrollIntoView({block:'start'})}else notice('还没有保存位置，读到需要的章节时点「记住阅读位置」。');
  }
 }catch{notice('当前浏览器无法保存阅读位置。')}
});
function careEvidence(e:Entry){
 const notes=e.slug==='chsi'?'教程保留同学实际操作的截图。页面中的官方补充另附来源，请按自己账号提供的方式办理。':
 e.kind==='scholarship'?'申报资格、材料和截止日请以所在单位当期通知为准。往期范例仅用于了解填写过程。':
 '操作图用于定位步骤。入口、资格或材料变化时，请核对来源页，并通过纠错入口告诉我们。';
 return '<details class="careEvidence"><summary>这篇资料怎么用 · '+h(e.verified?'资料标注日期 '+e.verified:'日期待核对')+'</summary><p>'+notes+'</p><div class="actions">'+e.sources.slice(0,3).map(sourceLink).join(' ')+'</div><a class="inlink" href="/feedback?target='+enc(e.slug)+'">这一步变了，告诉编辑</a></details>';
}
let careFocusUntil=0;
let careFocusTimer=0;
function careCompanion(){
 return '<section class="careCompanion"><img src="/assets/jiajia-scroll.webp" alt="珈珈展开卷轴" width="120" height="200"><div><h2>这会儿，珈珈陪你</h2><p>选一个小目标，专心把眼前这一步办好。</p><div class="actions"><button class="smallbtn" type="button" data-care="focus" data-minutes="5">专心 5 分钟</button><button class="smallbtn" type="button" data-care="focus" data-minutes="15">专心 15 分钟</button><button class="smallbtn" type="button" data-care="focus-stop">结束陪读</button></div><p id="care-focus-status" role="status"></p><a class="inlink" href="/new-students">打开新生清单</a></div></section>';
}
function careFocusTick(){
 const output=document.getElementById('care-focus-status');
 if(!careFocusUntil){if(output)output.textContent='先挑一个小目标吧。';return}
 const remaining=Math.max(0,Math.ceil((careFocusUntil-Date.now())/1000));
 if(output)output.textContent=remaining?'还剩 '+Math.floor(remaining/60)+' 分 '+remaining%60+' 秒':'完成啦，伸个懒腰。';
 if(!remaining){careFocusUntil=0;clearInterval(careFocusTimer);notice('珈珈的陪读时间到了。休息一下，再看看下一步。');jiajiaPlayMotion('heart')}
}
document.addEventListener('click',event=>{
 const control=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-care]');
 const action=control?.dataset.care;
 if(action==='companion'){openModal(careCompanion(),'珈珈陪读',control!);careFocusTick()}
 if(action==='focus'){
  const minutes=Number(control?.dataset.minutes);
  if(![5,15].includes(minutes))return;
  careFocusUntil=Date.now()+minutes*60000;
  clearInterval(careFocusTimer);careFocusTimer=window.setInterval(careFocusTick,1000);
  careFocusTick();jiajiaPlayMotion('scroll');
 }
 if(action==='focus-stop'){careFocusUntil=0;clearInterval(careFocusTimer);careFocusTick()}
});
function careHandoff(){
 return '<section><h2>把卡住的地方说清楚</h2><p>先准备公开可描述的信息，再联系对应单位。请隐去姓名、号码和账号。</p><form id="care-handoff-form">'+
 [['platform','在哪个平台或页面','例如：学信档案网页版'],['problem','页面提示和卡住的步骤','例如：身份核验提示证件类型不支持'],['tried','已经尝试了什么','例如：查看过网页版可用的核验方式']].map(([name,label,placeholder])=>
 '<label class="field">'+label+'<textarea name="'+name+'" maxlength="160" rows="2" required placeholder="'+placeholder+'"></textarea></label>').join('')+
 '<button class="button" type="submit">生成求助卡</button></form><div id="care-handoff-output" role="status"></div></section>';
}
document.addEventListener('click',event=>{
 const control=(event.target as HTMLElement).closest<HTMLElement>('[data-care="handoff"]');
 if(control)openModal(careHandoff(),'求助卡',control);
});
document.addEventListener('submit',event=>{
 const form=event.target as HTMLFormElement;
 if(form.id!=='care-handoff-form')return;
 event.preventDefault();
 const values=Object.fromEntries(new FormData(form));
 const text='老师/客服您好，我在 '+values.platform+' 办理时遇到问题。\n页面提示及所处步骤：'+values.problem+
 '\n已经尝试：'+values.tried+'\n请问下一步应该如何处理，或应联系哪一个受理单位？谢谢。';
 if(sensitive(text)){notice('请隐去个人号码和凭据，再生成求助卡。');return}
 const output=document.getElementById('care-handoff-output')!;
 output.innerHTML='<label class="field">求助卡（可选中复制）<textarea rows="7" readonly>'+h(text)+'</textarea></label><p>仅在本页面生成。确认内容后，通过对应单位公布的渠道发送。</p><a class="smallbtn" href="/help">找对应部门</a>';
 jiajiaPlayMotion('salute');
});
function careExperience(){
 const examples=[
 ['00:00—01:20 · 一句追问，接着办','输入「学信网已经登录，没有途径3」，再点「这里不一样」。看任务单留在身份核验，记录已试方法，不从注册重来。','/assistant?q='+enc('学信网已经登录，没有途径3')],
 ['01:20—02:00 · 看图，对照原步骤','在「看报错截图」中裁剪并确认文字。框线只标 OCR 识别到的提示；再打开任务里的指南原段与参考图。','/assistant#assistant-ocr'],
 ['02:00—02:35 · 换个条件，路径就变','在「按我的情况」选台湾、本科，询问奖学金；再把层次改为研究生并保存。对照任务、培养单位与年度。没有当期证据时保留待核对项。','/assistant?q='+enc('我想申请奖学金')],
 ['02:35—03:00 · 先存好，下次继续','点「先记下来」，刷新后从任务单继续；预览整理给老师的文字，确认没有个人号码。最后再去卷轴歇一会儿。','/assistant?resume=1'],
 ];
 return wrap(head('三分钟认识珈珈','从一个真实困扰开始，沿着答案找到下一步。')+
 '<section class="careExperience"><img src="/assets/jiajia-scroll.webp" width="100" height="170" alt="珈珈展开她的卷轴"><p>为在武汉大学就读的港澳台同学，整理身份认证、校园办事和生活指南。珈珈把问答、图文步骤和有出处的资料接在一起。</p></section>'+
 '<div class="campusTaskGrid">'+examples.map(([title,body,url])=>'<article><h2>'+title+'</h2><p>'+body+'</p><div class="actions"><a class="button" href="'+url+'">亲自试试</a></div></article>').join('')+'</div>'+
 '<section class="careEvidence"><h2>回答与资料从哪里来</h2><p>图文手册标明来源，官方补充单独展示。截图先在设备上识别，确认文字后再提问。无法核对的当期条件需要联系相应单位。</p><p>外部模型可用时，答复需引用站内摘录。模型不可用时仍可使用站内检索和部分固定流程指引。</p><a class="inlink" href="/about#privacy">了解数据使用与团队</a></section>');
}
