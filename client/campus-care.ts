const campusTasks=[
 {name:'认证卡在半路',q:'学信网认证不了',href:'/guides/chsi',note:'从注册到核验，按页面提示找对应步骤。'},
 {name:'我想领学生优惠',q:'海底捞学生认证失败',href:'/guides/haidilao',note:'先确认具体平台，再查支持的认证材料。'},
 {name:'第一次在武汉就医',q:'港澳台学生医保怎么办',href:'/guides/healthcare',note:'查挂号、参保与报销的办理入口。'},
];
function campusStart(){
 return '<section class="section campusStart"><div class="sectionhead"><h2>这件事，从哪里开始？</h2><a class="textlink" href="/guides">全部指南 ›</a></div><div class="campusTaskGrid">'+campusTasks.map(t=>
 '<article><h3>'+h(t.name)+'</h3><p>'+h(t.note)+'</p><div class="actions"><a class="smallbtn" href="'+t.href+'">看图文步骤</a><a class="smallbtn" href="/assistant?q='+enc(t.q)+'">问珈珈</a></div></article>').join('')+
 '<div class="careInvitation"><img src="/assets/jiajia-neutral.webp" alt="" width="70" height="125" loading="lazy"><div><h3>一句报错，也可以从这里开始</h3><p>我是珈珈。告诉我卡住的页面，我陪你找到下一步。</p><a class="button" href="/assistant">和珈珈说说</a></div></div></section>';
}
