type TriageRule={
 test:(q:string)=>boolean,
 topic:string,
 summary:string,
 href:string,
 stepLabel:string
};
const triageRules:TriageRule[]=[
 {
  test:q=>/(?:途径[3三]|客服协助)/.test(q)||(/学信/.test(q)&&/没有|找不到|不见/.test(q)&&/途径|按钮/.test(q)),
  topic:'学信网 · 身份核验找不到途径 3',
  summary:'App 没有途径3时先登录网页版学信档案。两端都没有时请看常见问题2。建议改用网页版学信档案核对可选核验方式，并查看第 4 节截图说明。',
  href:'/guides/chsi#step-4',
  stepLabel:'打开第 4 节图解'
 },
 {
  test:q=>/学信/.test(q)&&/(?:查不到|找不到|没有显示|为空|学籍)/.test(q),
  topic:'学信网 · 登录后查不到武大学籍',
  summary:'常见原因是学校上报使用的证件号（如 8 位台胞证 / 9 位回乡证）或姓名繁简字形与注册账号不一致。先向学院教务核对底账再核验。',
  href:'/guides/chsi#note-chsi-record-1',
  stepLabel:'查看官方排查说明'
 },
 {
  test:q=>/学信/.test(q)&&/(?:不支持|不匹配|注册|证件)/.test(q),
  topic:'学信网 · 证件类型不支持 / 注册异常',
  summary:'按原稿第1.3步，“证件类型”务必选择“其他”。登录后按第1.5步选“途径3客服协助验证”。',
  href:'/guides/chsi#step-1',
  stepLabel:'看注册与核验步骤'
 },
 {
  test:q=>/微信学生|微信.*认证/.test(q),topic:'微信学生认证',summary:'请朋友转发小程序，或从餐饮小程序进入。身份证号须填居住证号码。',href:'/guides/wechat-student',stepLabel:'看微信学生认证'
 },
 {
  test:q=>/海底捞/.test(q),topic:'海底捞学生认证',summary:'先完成支付宝学生认证，再搜索海底捞学生认证。',href:'/guides/haidilao',stepLabel:'看认证步骤'
 },
 {
  test:q=>/美团|大众点评/.test(q),topic:'景区学生票',summary:'查看原稿以携程购买北京环球影城学生票的示例。',href:'/guides/student-ticket',stepLabel:'看购票步骤'
 },
 {
  test:q=>/支付宝|学生优惠/.test(q),topic:'支付宝大学生认证',summary:'先注册学信网。新生选新生专属验证，老生选自主验证。',href:'/guides/alipay-student',stepLabel:'看支付宝学生认证'
 },
 {
  test:q=>/(?:医保|校医院|看病|挂号|转诊|中南医院)/.test(q),
  topic:'大学生医保与校医院就医',
  summary:'校医院自助机可用校园卡挂号。医保缴费方式请以学院辅导员通知为准。',
  href:'/guides/healthcare#step-1',
  stepLabel:'看挂号与报销攻略'
 },
 {
  test:q=>/(?:国情课|专设课|思政|免修|替代课程|退课)/.test(q),
  topic:'国情课替代与选课退课',
  summary:'港澳台生可对照学院培养方案申请思政课替代。先查「国情课参考名单」中的专设课，再按当期教务通知办理认定。',
  href:'/guides/course-catalog#courses',
  stepLabel:'筛选国情课名单'
 },
 {
  test:q=>/(?:换证|新回乡证|新台胞证|居住证|更新学籍)/.test(q),
  topic:'换证后更新学籍与绑定信息',
  summary:'公安户籍系统、学校学籍系统和学信网不会同步更新。需要修改时，由本人提供合法性证明。',
  href:'/guides/id-update#step-1',
  stepLabel:'看换证同步步骤'
 },
 {
  test:q=>/(?:奖学金|助学金|奖助)/.test(q),
  topic:'港澳台专项奖助学金',
  summary:'注意区分「港澳及华侨学生奖学金」与「台湾学生奖学金」两类通道，当期资格、绩点要求与截止日以所在学院最新通知为准。',
  href:'/scholarships',
  stepLabel:'看奖项对比与示例'
 },
 {
  test:q=>/学信/.test(q),
  topic:'学信网认证与学籍核验',
  summary:'首次使用请先确认学校上报学籍使用的证件类型与姓名繁简字形，再按注册、身份核验或注销步骤操作。',
  href:'/guides/chsi#step-1',
  stepLabel:'打开学信网图文教程'
 },
 {
  test:q=>/(?:校园卡|挂失|补卡|珞珈e卡)/.test(q),
  topic:'校园卡充值、绑卡与挂失',
  summary:'校园卡可在智慧珞珈「珞珈e卡」绑定微信或支付宝并在食堂刷码；若不慎遗失可先线上挂失，再带证件到中心补办。',
  href:'/new-students#part-2-2',
  stepLabel:'看校园卡指南'
 },
 {
  test:q=>/(?:电动车|电单车|芒果|知音|骑行)/.test(q),
  topic:'校内共享电动车实名认证',
  summary:'先参加校内骑行考核并在小程序内绑定学号；若因回乡证或台胞证无法直接实名，可在客服中心联系人工审核通道。',
  href:'/guides/campus-ride',
  stepLabel:'看骑行实名步骤'
 }
];
function detectTriageSignals(q:string){
 const chips:string[]=[];
 if(/回乡证/.test(q))chips.push('证件：回乡证');
 if(/台胞证/.test(q))chips.push('证件：台胞证');
 if(/居住证/.test(q))chips.push('证件：18 位居住证');
 if(/繁体|简体/.test(q))chips.push('排查：姓名繁简');
 if(/报错|失败|不支持|查不到|找不到|唔到/.test(q))chips.push('状态：页面报错');
 return chips;
}
function buildTriageCard(rawQuery:string,compact=false){
 const orig=rawQuery.trim();
 const q=toSimplifiedText(orig.normalize('NFKC'));
 if(q.length<3)return '';
 const matched=triageRules.find(r=>r.test(q));
 if(!matched)return '';
 const chips=detectTriageSignals(q);
 return `<aside class="triageCard${compact?' is-compact':''}" aria-label="珈珈智能分诊">
  <div class="triageHead"><strong>珈珈智能分诊 · ${h(matched.topic)}</strong>
   ${chips.length?`<div class="meta">${chips.map(tag).join('')}</div>`:''}</div>
  <p>${h(matched.summary)}</p>
  <div class="actions">
   <a class="button" href="${matched.href}">${h(matched.stepLabel)}</a>
   <a class="smallbtn" href="/assistant?q=${enc(orig.slice(0,200))}">让珈珈结合我的情况继续查</a>
   ${compact?'':'<button type="button" class="smallbtn" data-care="handoff">整理求助卡问老师</button>'}
  </div>
 </aside>`;
}
