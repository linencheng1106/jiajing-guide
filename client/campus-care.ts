const campusTasks=[
 {name:'认证卡在半路',q:'学信网认证不了',href:'/guides/chsi',note:'从注册到核验，按页面提示找对应步骤。'},
 {name:'我想领学生优惠',q:'海底捞学生认证失败',href:'/guides/haidilao',note:'先确认具体平台，再查支持的认证材料。'},
 {name:'第一次在武汉就医',q:'港澳台学生医保怎么办',href:'/guides/healthcare',note:'查挂号、参保与报销的办理入口。'},
];
function campusStart(){
 return '<section class="section campusStart"><div class="sectionhead"><h2>这件事，从哪里开始？</h2><a class="textlink" href="/guides">全部指南 ›</a></div><div class="campusTaskGrid">'+campusTasks.map(t=>
 '<article><h3>'+h(t.name)+'</h3><p>'+h(t.note)+'</p><div class="actions"><a class="smallbtn" href="'+t.href+'">看图文步骤</a><a class="smallbtn" href="/assistant?q='+enc(t.q)+'">问珈珈</a></div></article>').join('')+
 '</div><div class="careInvitation"><img src="/assets/jiajia-neutral.webp" alt="" width="70" height="125" loading="lazy"><div><h3>一句报错，也可以从这里开始</h3><p>我是珈珈。告诉我卡住的页面，我陪你找到下一步。</p><a class="button" href="/assistant">和珈珈说说</a></div></div></section>';
}
function careReadingTools(e:Entry){
 return '<div class="careReading"><strong>办这件事前，先核对三样</strong><ul><li>当前是哪个平台、哪一个办理环节</li><li>学校登记的证件和姓名写法</li><li>屏幕上的原始提示，分享前隐去个人资料</li></ul><div class="actions"><button class="smallbtn" type="button" data-care="remember" data-slug="'+h(e.slug)+'">记住阅读位置</button><button class="smallbtn" type="button" data-care="resume" data-slug="'+h(e.slug)+'">回到上次位置</button><a class="smallbtn" href="/assistant?q='+enc(e.title)+'">请珈珈带路</a></div></div>';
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
   const section=sections.findLast(s=>s.getBoundingClientRect().top<innerHeight*.5)||sections[0];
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
