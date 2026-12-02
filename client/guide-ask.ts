let guideAskMount:AbortController|undefined;
main.addEventListener('jiajing:render',()=>{
 guideAskMount?.abort();
 const article=main.querySelector<HTMLElement>('.docPaper[data-guide-slug]');
 if(!article)return;
 guideAskMount=new AbortController();
 const mount=guideAskMount.signal;
 const highlight=document.createElement('button');
 highlight.className='smallbtn guide-ask-selection';
 highlight.textContent='问珈珈这一步';
 highlight.type='button';highlight.hidden=true;
 const panel=document.createElement('section');
 panel.className='guide-ask-panel';panel.hidden=true;panel.setAttribute('aria-label','问珈珈这一步');
 panel.innerHTML=`<div class="guide-ask-header"><strong>问珈珈这一步</strong><button type="button" class="smallbtn guide-ask-close">关闭</button></div>
  <p class="guide-ask-context"></p><blockquote class="guide-ask-quote" hidden></blockquote>
  <div class="guide-ask-replies" aria-live="polite"></div>
  <form class="guide-ask-form"><label>你在这一步遇到什么问题？
  <textarea rows="2" minlength="2" maxlength="450" required placeholder="例如：我手机上没有这个按钮怎么办？"></textarea></label>
  <div class="guide-ask-submit"><span role="status"></span><button type="submit" class="button">发给珈珈</button></div></form>`;
 main.append(highlight,panel);
 const question=panel.querySelector('textarea')!;
 const quoteBox=panel.querySelector<HTMLElement>('.guide-ask-quote')!;
 const caption=panel.querySelector<HTMLElement>('.guide-ask-context')!;
 const replies=panel.querySelector<HTMLElement>('.guide-ask-replies')!;
 const form=panel.querySelector('form')!;
 const submit=form.querySelector('button')!;
 const status=form.querySelector('span')!;
 type SelectionContext={anchor:string,quote:string,section:HTMLElement};
 let selected:SelectionContext|null=null;
 let context:SelectionContext|null=null;
 let trigger:HTMLElement|null=null;
 let request:AbortController|null=null;
 let journey='';
 let exchanges:{question:string,reply:any}[]=[];
 const slug=article.dataset.guideSlug!;
 const original=docs.find(entry=>entry.slug===slug);
 function hideSelection(){selected=null;highlight.hidden=true}
 document.addEventListener('selectionchange',()=>{
  const selection=window.getSelection();
  if(!selection||selection.isCollapsed){hideSelection();return}
  const start=selection.anchorNode?.parentElement?.closest<HTMLElement>('.docSection');
  const end=selection.focusNode?.parentElement?.closest('.docSection');
  const quote=selection.toString().trim().slice(0,180);
  if(!start||start!==end||!article.contains(start)||quote.length<3||sensitive(quote)){hideSelection();return}
  const rect=selection.getRangeAt(0).getBoundingClientRect();
  if(!rect.width||rect.bottom<0||rect.bottom>innerHeight-44){hideSelection();return}
  selected={anchor:start.id,quote,section:start};
  highlight.hidden=false;
  highlight.style.left=Math.max(8,Math.min(rect.left,innerWidth-highlight.offsetWidth-8))+'px';
  highlight.style.top=rect.bottom+5+'px';
 },{signal:mount});
 window.addEventListener('scroll',hideSelection,{passive:true,signal:mount});
 window.addEventListener('resize',hideSelection,{signal:mount});
 highlight.addEventListener('pointerdown',event=>event.preventDefault());
 function begin(next:SelectionContext,from:HTMLElement){
  request?.abort();request=null;
  context=next;trigger=from;exchanges=[];journey='';
  caption.textContent=[original?.title,next.section.querySelector('h2')?.textContent].filter(Boolean).join(' · ');
  quoteBox.textContent=next.quote;quoteBox.hidden=!next.quote;
  question.value='';status.textContent='';replies.replaceChildren();submit.disabled=false;
  panel.hidden=false;hideSelection();question.focus({preventScroll:true});
 }
 highlight.addEventListener('click',()=>{
  if(selected)begin(selected,selected.section.querySelector<HTMLElement>('[data-guide-ask]')||highlight);
 });
 article.addEventListener('click',event=>{
  const button=(event.target as HTMLElement).closest<HTMLElement>('[data-guide-ask]');
  const section=button?.closest<HTMLElement>('.docSection');
  if(button&&section)begin({anchor:section.id,quote:'',section},button);
 });
 function close(){
  request?.abort();request=null;panel.hidden=true;trigger?.focus({preventScroll:true});
 }
 panel.querySelector('.guide-ask-close')!.addEventListener('click',close);
 panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.stopPropagation();close()}});
 mount.addEventListener('abort',()=>request?.abort(),{once:true});
 async function send(text:string){
  const value=text.trim();
  if(request||!context||value.length<2)return;
  if(sensitive(value)){status.textContent='请先删去个人号码、凭据和验证码。';return}
  const current=new AbortController();request=current;
  const reading={slug,anchor:context.anchor,quote:context.quote};
  const previous=exchanges.slice(-3).map(x=>x.question.replace(/\s+/g,' ').slice(0,200)).join('\n');
  submit.disabled=true;status.textContent='珈珈正在查看这一节…';
  try{
   const secret=jiajiaSecretReply(value);
   const reply=secret?{mode:'message',message:secret.message}:await api('ask',{question:value,reading,previous,journey},current.signal);
   if(request!==current)return;
   journey=typeof reply.journey==='string'?reply.journey:journey;
   exchanges.push({question:value,reply});question.value='';
   replies.innerHTML=exchanges.map(x=>assistantMessage({role:'user',text:x.question})+assistantMessage(x.reply)).join('');
   status.textContent='';
   replies.scrollTop=replies.scrollHeight;
   if(secret)jiajiaPlayMotion(secret.move);
  }catch(error:any){if(request===current)status.textContent=error.message||'暂时无法查询，请稍后重试。'}
  finally{if(request===current){request=null;submit.disabled=false}}
 }
 form.addEventListener('submit',event=>{event.preventDefault();event.stopPropagation();void send(question.value)});
 replies.addEventListener('click',event=>{
  const action=(event.target as HTMLElement).closest<HTMLButtonElement>('button[data-act]');
  if(!action)return;
  event.stopPropagation();
  if(action.dataset.act==='ask')void send(action.dataset.q||'');
  if(action.dataset.act==='save-assistant-task'){
   const task=exchanges.findLast(x=>x.reply.task?.id===action.dataset.id)?.reply.task;
   if(task&&saveAssistantProgress(task)){
    for(const button of replies.querySelectorAll<HTMLButtonElement>('[data-act="save-assistant-task"]')){
     if(button.dataset.id===task.id){button.disabled=true;button.textContent='已记入手账'}
    }
   }
  }
 });
});
