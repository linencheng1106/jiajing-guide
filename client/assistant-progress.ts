type AssistantStep = {
 id:string,topic:string,title:string,slug:string,anchor:string,condition:string,steps:string[],
 verified?:string,image?:string,imageCaption?:string,source?:{title:string,url:string},
 example?:{slug:string,anchor:string},help?:{slug?:string,title:string,url?:string},
 comparison?:{currentYear:string,actualCurrentYear?:string,current:ScholarshipNoticeCard[],examples:ScholarshipNoticeCard[]},
};
type ScholarshipNoticeCard = {
 year:string,unit:string,state:string,eligibility:string,materials:string,deadlineLabel:string,source:{title:string,url:string},
};
type AssistantProgress = Pick<AssistantStep,'id'|'topic'|'title'|'slug'|'anchor'>;
let activeAssistantJourney='';
const assistantProgressKey='jiajing.assistant.progress';

function assistantStepHref(slug:string,anchor=''){
 const entry=docs.find(e=>e.slug===slug);
 return entry?link(entry)+(anchor?'#'+enc(anchor):''):'';
}
function assistantProgress():AssistantProgress[]{
 try{
  const items=JSON.parse(localStorage.getItem(assistantProgressKey)||'[]');
  if(Array.isArray(items))return items.filter((item:AssistantProgress)=>
   item&&/^(?:chsi:(?:missing|verify)|award:(?:hkmo|tw):(?:ug|pg)|care:healthcare|verify:alipay|course:national|id:update)$/.test(item.id)&&
   ['topic','title','slug','anchor'].every(key=>typeof item[key as keyof AssistantProgress]==='string')&&
   assistantStepHref(item.slug,item.anchor)).slice(0,5);
 }catch{}
 return [];
}
function writeAssistantProgress(items:AssistantProgress[]){
 try{localStorage.setItem(assistantProgressKey,JSON.stringify(items));return true}
 catch{notice('当前浏览器无法保存手账。');return false}
}
function saveAssistantProgress({id,topic,title,slug,anchor}:AssistantStep){
 return writeAssistantProgress([{id,topic,title,slug,anchor},...assistantProgress().filter(item=>item.id!==id)].slice(0,5));
}
function assistantLedgerContents(){
 const items=assistantProgress();
 return `<summary>珈珈的办事手账${items.length?` <span class="ledger-count">${items.length}</span>`:''}</summary>
  <p>仅保存在这个浏览器。手账只记录事项和步骤。</p>
  ${items.length?`<ul>${items.map(item=>`<li><div><small>${h(item.topic)}</small><strong>${h(item.title)}</strong></div>
   <div class="ledger-actions"><button type="button" class="smallbtn" data-act="resume-assistant-task" data-id="${h(item.id)}" ${busy?'disabled':''}>接着问珈珈</button>
   <a class="smallbtn" href="${h(assistantStepHref(item.slug,item.anchor))}">查看步骤</a>
   <button type="button" class="smallbtn" data-act="remove-assistant-task" data-id="${h(item.id)}" aria-label="移除${h(item.title)}">移除</button></div></li>`).join('')}</ul>`:'<p>查到办理步骤后，点「记下这一步」，下次回来可以继续。</p>'}`;
}
function refreshAssistantLedger(open=false){
 const ledger=main.querySelector<HTMLDetailsElement>('#assistant-ledger');
 if(ledger){
  ledger.innerHTML=assistantLedgerContents();
  if(open)ledger.open=true;
 }
 const saved=new Set(assistantProgress().map(item=>item.id));
 main.querySelectorAll<HTMLButtonElement>('[data-act="save-assistant-task"]').forEach(button=>{
  button.disabled=saved.has(button.dataset.id||'');
  button.textContent=button.disabled?'已记入手账':'记下这一步';
 });
}
function assistantActivity(){
 if(busy)return 'reading';
 const reply=chat.at(-1);
 if(!reply)return 'idle';
 if(reply.mode==='conversation')return 'chatting';
 if(reply.mode==='clarify')return 'clarify';
 if(reply.requiresConfirmation)return 'limited';
 if(reply.mode==='step'||reply.mode==='model')return 'found';
 if(reply.mode==='search'||reply.mode==='limit'||reply.mode==='scope')return 'limited';
 return 'idle';
}
function awardComparisonCard(comparison:NonNullable<AssistantStep['comparison']>){
 const notice=(record:ScholarshipNoticeCard)=>`<div class="award-notice">
  <strong>${h(record.year)} 学年 · ${h(record.unit)}</strong><span class="award-state">${h(record.state)}</span>
  <dl><dt>资格</dt><dd>${h(record.eligibility)}</dd><dt>材料</dt><dd>${h(record.materials)}</dd>
  <dt>申报截止</dt><dd>${h(record.deadlineLabel)}</dd></dl>${sourceLink(record.source)}</div>`;
 return `<section class="award-comparison" aria-label="当期与往期通知对照">
  <section><h4>${comparison.actualCurrentYear&&comparison.actualCurrentYear!==comparison.currentYear?'所选学年':'当期'} · ${h(comparison.currentYear)} 学年</h4>
  ${comparison.current.length?comparison.current.map(notice).join(''):`<span class="award-state">待核对</span><dl>
   <dt>资格</dt><dd>向所在学院核对申报对象及学年。</dd><dt>材料</dt><dd>查所在单位当期通知及附件。</dd><dt>申报截止</dt><dd>本站尚未核实，向所在学院或培养单位确认。</dd></dl>`}</section>
  <section><h4>其他学年资料参考</h4>${comparison.examples.map(notice).join('')||'<p>暂无已核对的其他学年样例。</p>'}</section></section>`;
}
function assistantStepCard(task:AssistantStep){
 const href=assistantStepHref(task.slug,task.anchor);
 if(!href)return '';
 const image=task.image&&/^\/assets\/manuals\/[a-z0-9_-]+\.webp$/i.test(task.image)?task.image:'';
 const imageHref=image?assistantStepHref(task.slug,'figure-'+image.split('/').at(-1)!.replace(/\.webp$/,'')):'';
 const example=task.example?assistantStepHref(task.example.slug,task.example.anchor):'';
 const help=task.help?.slug?assistantStepHref(task.help.slug):'';
 const saved=assistantProgress().some(item=>item.id===task.id);
 return `<section class="assistant-step" aria-label="下一步办理卡片">
  <span class="assistant-step-label">下一步 · ${h(task.topic)}</span><h3>${h(task.title)}</h3>
  <p>${h(task.condition)}</p><ol>${task.steps.map(step=>`<li>${h(step)}</li>`).join('')}</ol>
  ${task.comparison?awardComparisonCard(task.comparison):''}
  ${image?`<figure><a href="${h(imageHref)}"><img src="${h(image)}" loading="lazy" decoding="async" alt="${h(task.imageCaption)}"></a>
   <figcaption>指南中的操作截图，界面以你当前页面为准。</figcaption></figure>`:''}
  <div class="assistant-step-links"><a class="inlink" href="${h(href)}">打开对应章节</a>
  ${imageHref?`<a class="inlink" href="${h(imageHref)}">看这一步的截图</a>`:''}
  ${example?`<a class="inlink" href="${h(example)}">看往期本科填表示例</a>`:''}${help?`<a class="inlink" href="${h(help)}">查校内咨询入口</a>`:task.help?.url?sourceLink(task.help):''}</div>
  <div class="assistant-step-foot">${task.verified?`<span>官方说明核对于 ${h(task.verified)}</span>`:''}
  ${task.source?sourceLink(task.source):''}
  <button type="button" class="smallbtn" data-act="save-assistant-task" data-id="${h(task.id)}" ${saved?'disabled':''}>${saved?'已记入手账':'记下这一步'}</button></div></section>`;
}
