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
