const campusGlossary:{term:string,equiv:string,note:string}[]=[
 {term:'学信档案',equiv:'教育部学信网个人学籍平台',note:'内地查验大学学籍、打印学籍在线验证报告的唯一官方平台，与武大校内教务系统账号分开注册。'},
 {term:'辅导员',equiv:'类似港台高校的 Academic Advisor / 舍监导师',note:'负责年级日常事务、学籍证件核对、请假审批、奖助初审及困难沟通，是最直接的学院联络人。'},
 {term:'智慧珞珈',equiv:'武汉大学统一门户 App / 微信号',note:'集成课表查询、校园卡充值、电费缴纳、校巴乘车码与校医院挂号的校内综合入口。'},
 {term:'国情课',equiv:'港澳台生思想政治理论替代课程',note:'根据规定，港澳台学生可申请免修部分公共思政必修课，改从学校公布的「专设课」或认可清单中修读替代学分。'},
 {term:'转诊单',equiv:'类似公立医疗专科转介信（Referral）',note:'参加武汉市大学生医保后，普通门诊先到校医院首诊；前往中南医院等三甲医院前先由校医院开转诊单，报销比例更高。'},
 {term:'一类卡',equiv:'无日常转账限额的主力银行储蓄账户',note:'内地银行卡分为一/二/三类。学校发放奖助学金与大额缴费需使用一类储蓄卡，办理时需带通行证与在读证明到柜台。'},
 {term:'居住证',equiv:'18 位港澳台居民居住证',note:'在内地居住半年以上可向辖区派出所/政务中心申领，号码格式与内地身份证一致，买高铁票、挂号和各种 App 实名最顺畅。'},
 {term:'在线验证报告',equiv:'带二维码的官方电子在学证明',note:'在学信档案生成后可用于支付宝学生优惠、海底捞折扣、实习或升学核验，一般需先确保学籍记录可查。'},
 {term:'培养方案',equiv:'本科/研究生毕业学分修读蓝图（Curriculum）',note:'规定了本专业各学期必修、选修与通识学分结构，申请港澳台免修或替换课程前必须对照所在年级方案。'},
 {term:'信息门户',equiv:'武汉大学统一身份认证网页大厅',note:'登录后可直达教务系统、财务缴费与校园邮箱；首次使用需凭录取通知书信息激活账号。'}
];
const glossaryRegex=new RegExp(campusGlossary.map(x=>x.term).join('|'));
let activeGlossaryPopover:HTMLElement|null=null;

function closeGlossaryPopover(){
 if(activeGlossaryPopover){activeGlossaryPopover.remove();activeGlossaryPopover=null}
}
function enhanceGlossaryTerms(root:HTMLElement){
 const seen=new Set<string>();
 const paras=root.querySelectorAll<HTMLElement>('.docPaper p, .taskIntro p');
 paras.forEach(p=>{
  const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
  const textNodes:Text[]=[];
  for(let n=walker.nextNode() as Text|null;n;n=walker.nextNode() as Text|null){
   const parent=n.parentElement;
   if(!parent||parent.closest('a,button,code,pre,[data-no-trad]'))continue;
   if(n.nodeValue&&glossaryRegex.test(n.nodeValue))textNodes.push(n);
  }
  for(const node of textNodes){
   const val=node.nodeValue||'';
   let matched='';
   let matchIdx=-1;
   for(const item of campusGlossary){
    if(seen.has(item.term))continue;
    const display=isTradScript()?toTraditionalText(item.term):item.term;
    const idx=val.indexOf(display);
    if(idx>=0&&(matchIdx<0||idx<matchIdx)){matchIdx=idx;matched=item.term}
   }
   if(!matched)continue;
   seen.add(matched);
   const display=isTradScript()?toTraditionalText(matched):matched;
   const frag=document.createDocumentFragment();
   if(matchIdx>0)frag.append(document.createTextNode(val.slice(0,matchIdx)));
   const btn=document.createElement('button');
   btn.type='button';
   btn.className='glossaryTerm';
   btn.dataset.glossary=matched;
   btn.textContent=display;
   btn.setAttribute('aria-label',`${display}：点击查看三地对照释义`);
   frag.append(btn);
   const rest=val.slice(matchIdx+display.length);
   if(rest)frag.append(document.createTextNode(rest));
   node.replaceWith(frag);
  }
 });
}
main.addEventListener('jiajing:render',()=>{
 closeGlossaryPopover();
 const article=main.querySelector<HTMLElement>('.docPaper');
 if(article)enhanceGlossaryTerms(main);
});
document.addEventListener('click',event=>{
 const trigger=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-glossary]');
 if(trigger){
  const item=campusGlossary.find(x=>x.term===trigger.dataset.glossary);
  if(!item)return;
  closeGlossaryPopover();
  const pop=document.createElement('aside');
  pop.className='glossaryPopover';
  pop.setAttribute('role','dialog');
  pop.setAttribute('aria-label',item.term+' 释义');
  pop.innerHTML=`<div class="glossaryHead"><strong>${h(item.term)}</strong><button type="button" class="smallbtn" data-glossary-close aria-label="关闭释义">关闭</button></div>
   <p class="glossaryEquiv">${h(item.equiv)}</p><p class="glossaryNote">${h(item.note)}</p>`;
  document.body.append(pop);
  if(isTradScript())applyScriptTo(pop);
  activeGlossaryPopover=pop;
  return;
 }
 if((event.target as HTMLElement).closest('[data-glossary-close]')){closeGlossaryPopover();return}
 if(activeGlossaryPopover&&!activeGlossaryPopover.contains(event.target as Node))closeGlossaryPopover();
});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeGlossaryPopover()});
