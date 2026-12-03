const companionTaskKey='jiajing.companion.tasks.v1';
const companionConditionKey='jiajing.companion.conditions.v1';
const companionLanguageKey='jiajing.companion.language.v1';
function companionRead(key:string,fallback:any){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
let myConditions=companionConditions(companionRead(companionConditionKey,{}));
let myLanguage=companionLanguage(companionRead(companionLanguageKey,{}));
let companionTasks:CompanionTask[]=(Array.isArray(companionRead(companionTaskKey,[]))?companionRead(companionTaskKey,[]):[]).filter(validCompanionTask).slice(0,8);
let currentCompanion:CompanionTask|undefined=companionTasks.find(t=>t.status!=='用户确认完成');
let companionView=params().get('resume')==='1'?'task':'chat';
function companionStore(key:string,value:any){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{notice('当前浏览器无法保存。请查看任务单后复制需要的内容。');return false}}
function companionLabel(text:string){
 const traditional:Record<string,string>={'珈珈陪办台':'珈珈陪辦台','按我的情况':'按我的情況','对话':'對話','任务单':'任務單','先记下来':'先記下來','已经试过':'已經試過','这里不一样':'這裡不一樣','整理问题给老师':'整理問題給老師','我已办完':'我已辦完','继续办理':'繼續辦理','清除这项任务':'清除這項任務'};
 return myLanguage.script==='traditional'?traditional[text]||text:text;
}
function companionConditionsText(c:CompanionConditions){
 const labels:Record<string,string>={hk:'香港',mo:'澳门',tw:'台湾',overseas:'华侨',ug:'本科生',pg:'研究生',new:'新生',current:'在读',graduate:'毕业阶段'};
 return Object.values(c).filter(Boolean).map(v=>labels[v]).join(' · ')||'尚未填写，可跳过';
}
function companionPreferences(){
 const select=(name:string,label:string,value:string,options:string[][])=>`<label>${label}<select name="${name}" ${busy?'disabled':''}>${options.map(([v,t])=>`<option value="${v}" ${v===value?'selected':''}>${t}</option>`).join('')}</select></label>`;
 return `<details class="companion-preferences"><summary>${companionLabel('按我的情况')} <small>${h(companionConditionsText(myConditions))}</small></summary>
  <form id="companion-preferences"><p>可不填；只在影响办理路径时使用。更改奖学金条件，会重新整理当前任务。条件和语言分别存在这台设备，不进入账号资料。</p><div class="companion-fields">
  ${select('region','身份类别',myConditions.region,[['','暂不填写'],['hk','香港'],['mo','澳门'],['tw','台湾'],['overseas','华侨']])}
  ${select('level','培养层次',myConditions.level,[['','暂不填写'],['ug','本科生'],['pg','研究生']])}
  ${select('stage','在校阶段',myConditions.stage,[['','暂不填写'],['new','新生'],['current','在读'],['graduate','毕业阶段']])}
  ${select('script','陪办按钮文字',myLanguage.script,[['simplified','简体'],['traditional','繁體']])}
  ${select('tone','聊天表达',myLanguage.tone,[['mandarin','普通话'],['cantonese','粤语文字 · 待同学审阅']])}</div>
  <p>正式通知和指南原文保持原样；简繁输入都可检索。粤语表达不替换材料名称与日期。</p><div class="actions"><button class="smallbtn" ${busy?'disabled':''}>保存偏好并更新</button><button type="button" class="textlink" data-companion="forget-preferences">清除偏好</button></div></form></details>`;
}
function companionCapture(result:any){
 if(!result.task)return;
 currentCompanion=companionFromStep(result.task,myConditions,currentCompanion);
 if(result.requiresConfirmation)currentCompanion.status='等待外部确认';
 const at=companionTasks.findIndex(t=>t.id===currentCompanion!.id);
 if(at>=0){companionTasks[at]=currentCompanion;companionStore(companionTaskKey,companionTasks)}
 else if(assistantProgress().some(t=>t.id===currentCompanion!.id))companionPersistCurrent();
}
function companionHref(task:CompanionTask){return assistantStepHref(task.slug,task.anchor)}
function companionTaskPane(){
 const task=currentCompanion;
 const saved=companionTasks.map(t=>`<li><button type="button" class="textlink" data-companion="resume" data-id="${h(t.id)}">${h(t.title)}</button><small>${h(t.status)}</small></li>`).join('');
 if(!task)return `<aside class="companion-desk"><span class="companion-paper-label">${companionLabel('任务单')}</span><h2>下一步，写在这里</h2><p>说说卡在哪一步。找到对应事项后，珈珈会把办理步骤和资料放在这里；聊校园日常也可以，不会自动存成任务。</p><div class="companion-examples"><button class="filter" data-act="ask" data-q="学信网已经登录，没有途径3">身份核验没有途径3</button><button class="filter" data-act="ask" data-q="新生校园卡怎么领">新生领校园卡</button></div>${saved?`<h3>这台设备上的任务</h3><ul class="companion-saved">${saved}</ul>`:''}<p class="sub">旧版办事手账仍在对话下方，可以继续打开。</p></aside>`;
 const link=companionHref(task),isSaved=companionTasks.some(t=>t.id===task.id);
 return `<aside class="companion-desk" aria-label="办理任务单"><span class="companion-paper-label">${companionLabel('任务单')} · ${isSaved?'已保存':'尚未保存'}</span>
  <div class="companion-task-title"><h2>${h(task.title)}</h2><span class="tag">${h(task.status)}</span></div><p class="companion-condition">${h(task.condition)}</p>
  <details class="companion-why"><summary>为什么给我这条建议？</summary><p>已选择：${h(companionConditionsText(task.conditions))}</p><p>${task.id.startsWith('award:')?'奖学金路径使用类别与培养层次；在校阶段不用于判断资格。学年、学院通知和其他资格仍需核对。':'这条建议依据当前对话确认的办理环节；地区和培养层次没有用于推断页面状态。'}</p><p>查阅章节：${h(task.anchor)}${task.verified?' · 资料复核 '+h(task.verified):''}</p></details>
  <h3>下一步</h3><p class="companion-next">${h(task.steps[task.cursor])}</p>
  <div class="companion-task-actions"><button class="smallbtn" data-companion="tried" ${busy?'disabled':''}>${companionLabel('已经试过')}</button><button class="smallbtn" data-companion="different" ${busy?'disabled':''}>${companionLabel('这里不一样')}</button></div>
  <details><summary>完整任务单 · ${task.checked.length}/${task.steps.length} 项已勾选</summary><ul class="companion-checks">${task.steps.map((s,i)=>`<li><label><input type="checkbox" data-companion-check="${i}" ${task.checked.includes(i)?'checked':''}>${h(s)}</label></li>`).join('')}</ul><p>勾选只作记录，不代表第三方办理成功。</p></details>
  ${task.tried.length?`<details><summary>已经尝试 ${task.tried.length} 项</summary><ul>${task.tried.map(s=>`<li>${h(s)}</li>`).join('')}</ul></details>`:''}
  ${task.questions.length?`<h3>待确认</h3><ul>${task.questions.map(s=>`<li>${h(s)}</li>`).join('')}</ul>`:''}
  <form id="companion-note"><label for="companion-note-text">补一条办理备注（不写个人号码）</label><textarea id="companion-note-text" name="note" maxlength="250" rows="2"></textarea><button class="smallbtn" ${busy?'disabled':''}>添加备注</button></form>
  ${task.comparison?`<label>想核对哪个学年？<select data-companion-year ${busy?'disabled':''}>${[...new Set([task.comparison.actualCurrentYear||task.comparison.currentYear,task.comparison.currentYear,...task.comparison.examples.map((n:any)=>n.year)])].map(year=>`<option value="${h(year)}" ${year===task.comparison.currentYear?'selected':''}>${h(year)} 学年</option>`).join('')}</select></label>${awardComparisonCard(task.comparison)}`:''}
  <details class="companion-evidence"><summary>查看依据与适用范围 · ${task.evidence.length} 项</summary>${task.evidence.map(e=>`<article><small>${h(e.kind)}</small><h4>${h(e.title)}</h4><blockquote>${h(e.text)}</blockquote>${e.url&&/^https:\/\//.test(e.url)?sourceLink(e):e.anchor?`<a class="inlink" href="${h(link)}">回到这一段 →</a>`:''}</article>`).join('')||'<p>目前没有可显示的原文片段，请打开完整指南核对。</p>'}</details>
  <div class="companion-task-actions"><a class="smallbtn" href="${h(link)}">查看完整攻略</a><button class="smallbtn" data-companion="save">${companionLabel('先记下来')}</button><button class="smallbtn" data-companion="help">${companionLabel('整理问题给老师')}</button><button class="smallbtn" data-companion="waiting">等老师回复</button><button class="smallbtn" data-companion="${task.status==='用户确认完成'?'reopen':'complete'}">${companionLabel(task.status==='用户确认完成'?'继续办理':'我已办完')}</button></div>
  <p class="sub">完成由你确认；打开指南不会自动算办完。任务保存在当前浏览器，清理浏览器数据会移除记录。</p>
  <button class="textlink" data-companion="clear">${companionLabel('清除这项任务')}</button>
  ${saved?`<details><summary>继续其他任务</summary><ul class="companion-saved">${saved}</ul></details>`:''}</aside>`;
}
function companionRefresh(){
 const pane=main.querySelector('.companion-desk');if(pane)pane.outerHTML=companionTaskPane();
}
function companionPersistCurrent(){
 if(!currentCompanion)return false;
 const items=[currentCompanion,...companionTasks.filter(t=>t.id!==currentCompanion!.id)].slice(0,8);
 if(!companionStore(companionTaskKey,items))return false;
 companionTasks=items;return true;
}
function companionHelp(){
 const t=currentCompanion;if(!t)return;
 const text=['咨询事项：'+t.title,'办理环节：'+t.condition,'已选择的情况：'+companionConditionsText(t.conditions),'已尝试：',...(t.tried.length?t.tried:['尚未记录']),'待确认：',...t.questions,'想咨询：页面与指南不同时，下一步应如何处理？','参考指南：'+location.origin+companionHref(t)].join('\n');
 openModal(`<section class="companion-help"><h2>先看一遍，再复制给老师</h2><p>没有发送给任何人。请补充真实情况，删去不适用的句子。</p><label>求助内容<textarea id="companion-help-text" rows="12">${h(text)}</textarea></label><div class="actions"><button class="smallbtn" data-companion="copy-help">复制这段文字</button><button class="smallbtn" data-companion="print-help">打印任务摘要</button>${t.help?.slug&&docs.some(d=>d.slug===t.help!.slug)?`<a class="smallbtn" href="${h(link(docs.find(d=>d.slug===t.help!.slug)))}">${h(t.help.title)}</a>`:t.help?.url&&/^https:\/\//.test(t.help.url)?sourceLink(t.help):''}</div><p role="status" id="companion-copy-status"></p></section>`);
}
document.addEventListener('submit',async event=>{
 const form=event.target as HTMLFormElement;
 if(form.id==='companion-preferences'){
  event.preventDefault();if(busy)return;
  const value=Object.fromEntries(new FormData(form));myConditions=companionConditions(value);myLanguage=companionLanguage(value);
  const conditionSaved=companionStore(companionConditionKey,myConditions),languageSaved=companionStore(companionLanguageKey,myLanguage);
  if(currentCompanion?.id.startsWith('award:')){activeAssistantJourney=currentCompanion.id;await ask('按我当前选择的条件更新奖学金任务',true)}
  else{show(assistant());if(conditionSaved&&languageSaved)notice('已保存偏好。正式通知和原始指南保持原文。')}
 }
 if(form.id==='companion-note'){
  event.preventDefault();const note=String(new FormData(form).get('note')||'').trim();
  if(!currentCompanion||!note)return;
  if(sensitive(note)){notice('请删去个人号码和凭据。');return}
  currentCompanion=companionTransition(currentCompanion,'note',note);companionAutoSave();companionRefresh();
 }
});
function companionAutoSave(){if(currentCompanion&&companionTasks.some(t=>t.id===currentCompanion!.id))companionPersistCurrent()}
document.addEventListener('change',async event=>{
 const input=event.target as HTMLInputElement;
 if(input.hasAttribute('data-companion-year')&&currentCompanion&&!busy){activeAssistantJourney=currentCompanion.id;await ask('查看'+input.value+'学年的奖学金通知');return}
 if(input.dataset.companionCheck!==undefined&&currentCompanion){currentCompanion=companionTransition(currentCompanion,'check',input.dataset.companionCheck);companionAutoSave();companionRefresh()}
});
document.addEventListener('click',async event=>{
 const button=(event.target as HTMLElement).closest<HTMLElement>('[data-companion]');if(!button)return;
 const action=button.dataset.companion!;
 if(action==='view-chat'||action==='view-task'){companionView=action.slice(5);const layout=main.querySelector<HTMLElement>('.companion-layout');if(layout)layout.dataset.view=companionView;main.querySelectorAll('[data-companion^="view-"]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));return}
 if(action==='copy-help'){
  const field=document.querySelector<HTMLTextAreaElement>('#companion-help-text')!;
  try{await navigator.clipboard.writeText(field.value);$('#companion-copy-status').textContent='已复制；请自行确认收件人后发送。'}catch{field.select();$('#companion-copy-status').textContent='复制未完成，请选中文字手动复制。'}return;
 }
 if(action==='print-help'){document.body.classList.add('companion-printing');window.print();document.body.classList.remove('companion-printing');return}
 if(busy)return;
 if(action==='forget-preferences'){
  myConditions=companionConditions({});myLanguage=companionLanguage({});
  try{localStorage.removeItem(companionConditionKey);localStorage.removeItem(companionLanguageKey)}catch{}
  if(currentCompanion){currentCompanion.conditions=companionConditions({});companionAutoSave()}
  show(assistant());notice('已清除偏好。已有任务的办理路径保留，可换话题重新选择。');return;
 }
 if(action==='resume'){
  const task=companionTasks.find(t=>t.id===button.dataset.id);if(!task)return;
  currentCompanion=task;activeAssistantJourney=task.id;chat=[];show(assistant());notice('已恢复任务和已试方法。可直接说哪里不一样。');return;
 }
 if(!currentCompanion)return;
 if(action==='save'){if(companionPersistCurrent())notice('已保存。下次从陪办台继续。');companionRefresh();return}
 if(action==='help'){companionHelp();return}
 if(action==='clear'){
  const items=companionTasks.filter(t=>t.id!==currentCompanion!.id);if(!companionStore(companionTaskKey,items))return;
  companionTasks=items;currentCompanion=undefined;activeAssistantJourney='';chat=[];show(assistant());notice('已清除这项任务。');return;
 }
 if(['tried','different','waiting','complete','reopen'].includes(action)){
  currentCompanion=companionTransition(currentCompanion,action);companionAutoSave();companionRefresh();
  if(action==='different'){activeAssistantJourney=currentCompanion.id;await ask('这里不一样，没有这个选项');if(currentCompanion){currentCompanion.status='等待补充';companionAutoSave();companionRefresh()}}
  if(action==='complete')jiajiaPlayMotion('proud');
  main.dispatchEvent(new CustomEvent('jiajia:assistant-state',{detail:action==='complete'?'found':action==='different'?'clarify':action==='waiting'?'limited':'idle'}));
 }
});
