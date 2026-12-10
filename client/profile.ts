type LocalProfile={region:''|'hk'|'mo'|'tw',level:''|'ug'|'pg',stage:''|'before'|'arrival'|'studying',permit:''|'no'|'yes',sendToAi:boolean};
const profileStoreKey='jiajing.profile';
const defaultProfile:LocalProfile={region:'',level:'',stage:'',permit:'',sendToAi:true};

function readProfile():LocalProfile{
 try{
  const raw=JSON.parse(localStorage.getItem(profileStoreKey)||'{}');
  return {
   region:raw?.region==='hk'||raw?.region==='mo'||raw?.region==='tw'?raw.region:'',
   level:raw?.level==='ug'||raw?.level==='pg'?raw.level:'',
   stage:raw?.stage==='before'||raw?.stage==='arrival'||raw?.stage==='studying'?raw.stage:'',
   permit:raw?.permit==='no'||raw?.permit==='yes'?raw.permit:'',
   sendToAi:raw?.sendToAi!==false
  };
 }catch{return {...defaultProfile}}
}
function saveProfile(next:LocalProfile){
 try{localStorage.setItem(profileStoreKey,JSON.stringify(next))}catch{}
}
function activeProfileCount(p=readProfile()){
 return [p.region,p.level,p.stage,p.permit].filter(Boolean).length;
}
function profileSummaryLabels(p=readProfile()){
 const map:Record<string,string>={
  hk:'香港同学',mo:'澳门同学',tw:'台湾同学',
  ug:'本科生',pg:'研究生',
  before:'入学前',arrival:'刚报到',studying:'在读',
  no:'暂未办18位居住证',yes:'已有18位居住证'
 };
 return [p.region,p.level,p.stage,p.permit].filter(Boolean).map(k=>map[k]).filter(Boolean);
}
function assistantProfilePayload(){
 const p=readProfile();
 if(!p.sendToAi)return undefined;
 const out:Record<string,string>={};
 if(p.region)out.region=p.region;
 if(p.level)out.level=p.level;
 if(p.permit)out.permit=p.permit;
 return Object.keys(out).length?out:undefined;
}
function renderRegionSpotlight(p:LocalProfile){
 if(!p.region)return '';
 const data:Record<'hk'|'mo'|'tw',{greeting:string,links:[string,string][]}>={
  hk:{
   greeting:'香港同学常用对照：校园卡相当于校内八达通；若尚未申领 18 位居住证，绑定支付宝优惠或核验学信网时需注意回乡证尾两位换证次数码。',
   links:[
    ['回乡证学信网核验','/guides/chsi'],
    ['港澳及华侨奖学金','/scholarships/scholarship-hkmo'],
    ['武大港生会联络说明','/help/org-hong-kong'],
    ['海底捞与学生优惠','/guides/haidilao']
   ]
  },
  mo:{
   greeting:'澳门同学常用对照：学信网实名请以学校上报的姓名繁简字形为准；近期若有横琴实习或港澳交流项目，可在比赛与活动按状态筛选。',
   links:[
    ['学信网认证步骤','/guides/chsi'],
    ['港澳及华侨奖学金','/scholarships/scholarship-hkmo'],
    ['武大澳生会联络说明','/help/org-macao'],
    ['校园卡与校医院就医','/guides/healthcare']
   ]
  },
  tw:{
   greeting:'台湾同学常用对照：刚入学建议先核对学校登记姓名是繁体还是简体字形，以及是否用 8 位台胞证上报；就医如需回台核退，记得保留诊断证明与收据正本。',
   links:[
    ['台胞证学信网核验','/guides/chsi'],
    ['台湾学生专项奖学金','/scholarships/scholarship-tw'],
    ['武大台生会联络说明','/help/org-taiwan'],
    ['医保与校医院转诊','/guides/healthcare']
   ]
  }
 }[p.region];
 return `<div class="regionSpotlight"><p>${h(data.greeting)}</p><div class="jumpLinks">${data.links.map(([label,href])=>`<a href="${href}">${h(label)}</a>`).join('')}</div></div>`;
}
function renderHomeRegionBar(){
 const p=readProfile(),count=activeProfileCount(p);
 const btn=(key:string,val:string,label:string,active:boolean)=>
  `<button type="button" class="filter${active?' active':''}" aria-pressed="${active}" data-profile-set="${key}:${val}">${label}</button>`;
 return `<section class="regionBar" aria-label="按身份高亮">
  <div class="regionRow">
   <span class="regionLabel">按身份高亮</span>
   <div class="chips">${btn('region','','全部',!p.region)}${btn('region','hk','香港同学',p.region==='hk')}${btn('region','mo','澳门同学',p.region==='mo')}${btn('region','tw','台湾同学',p.region==='tw')}</div>
   <details class="profileDrawer"><summary>个人情况${count?` · ${count}`:''}</summary>
    <div class="profileOptions">
     <div class="profileRow"><span>培养层次</span><div class="chips">${btn('level','ug','本科生',p.level==='ug')}${btn('level','pg','研究生',p.level==='pg')}</div></div>
     <div class="profileRow"><span>所处阶段</span><div class="chips">${btn('stage','before','入学前',p.stage==='before')}${btn('stage','arrival','刚报到',p.stage==='arrival')}${btn('stage','studying','在读',p.stage==='studying')}</div></div>
     <div class="profileRow"><span>居住证</span><div class="chips">${btn('permit','no','暂未办 18 位居住证',p.permit==='no')}${btn('permit','yes','已有 18 位居住证',p.permit==='yes')}</div></div>
     <p class="small muted">仅保存在此浏览器，不会上传。设定后将同步高亮新生清单，并在问珈珈时省去重复确认。</p>
    </div>
   </details>
  </div>
  ${renderRegionSpotlight(p)}
 </section>`;
}
function renderChecklistProfileBanner(){
 const p=readProfile(),labels=profileSummaryLabels(p);
 const btn=(key:string,val:string,label:string,active:boolean)=>
  `<button type="button" class="smallbtn${active?' activeFilter':''}" aria-pressed="${active}" data-profile-set="${key}:${val}">${label}</button>`;
 return `<div class="profileBanner">
  <div><strong>按个人情况标注提示</strong>${labels.length?`　<span class="small muted">${labels.join(' · ')}</span>`:''}</div>
  <div class="actions">${btn('permit','no','暂未办 18 位居住证',p.permit==='no')}${btn('permit','yes','已有 18 位居住证',p.permit==='yes')}${btn('stage','before','入学前',p.stage==='before')}${btn('stage','arrival','报到初期',p.stage==='arrival')}${btn('stage','studying','在读',p.stage==='studying')}</div>
 </div>`;
}
function checklistPermitHint(slug:string){
 const p=readProfile();
 if(p.permit!=='no')return '';
 const hints:Record<string,string>={
  'campus-card':'未办 18 位居住证时，如线上绑卡被身份证校验拦截，可持校园卡与通行证到校内网点窗口处理。',
  tuition:'缴费系统如未同步新证号，先核对学院上报时使用的回乡证或台胞证号。',
  'campus-ride':'共享电动车实名若不支持 8–11 位通行证，请联系对应运营商人工审核通道。',
  healthcare:'校外就诊若自助机暂不支持通行证号，可直接前往医院人工建档挂号窗口。'
 };
 return hints[slug]?`<p class="permitHint small">${h(hints[slug])}</p>`:'';
}
function checklistStageMatches(stageName:string){
 const s=readProfile().stage;
 if(!s)return false;
 if(s==='before')return stageName.includes('到校前');
 if(s==='arrival')return stageName.includes('报到')||stageName.includes('军训');
 return stageName.includes('第一个月');
}
function renderAssistantProfilePill(){
 const p=readProfile(),labels=profileSummaryLabels(p);
 if(!labels.length)return '';
 return `<div class="assistant-profile-bar"><span class="small">已关联：${h(labels.join(' · '))}</span>
  <button type="button" class="smallbtn" data-profile-set="sendToAi:${p.sendToAi?'0':'1'}">${p.sendToAi?'问珈珈时附带此背景（点此关闭）':'已暂停附带背景（点此开启）'}</button></div>`;
}
document.addEventListener('click',event=>{
 const control=(event.target as HTMLElement).closest<HTMLElement>('[data-profile-set]');
 if(!control)return;
 const [key,val]=(control.dataset.profileSet||'').split(':');
 const p=readProfile();
 if(key==='region'&&(val===''||val==='hk'||val==='mo'||val==='tw'))p.region=p.region===val&&val!==''?'':val;
 else if(key==='level'&&(val==='ug'||val==='pg'))p.level=p.level===val?'':val;
 else if(key==='stage'&&(val==='before'||val==='arrival'||val==='studying'))p.stage=p.stage===val?'':val;
 else if(key==='permit'&&(val==='no'||val==='yes'))p.permit=p.permit===val?'':val;
 else if(key==='sendToAi')p.sendToAi=val==='1';
 saveProfile(p);
 void render();
});
