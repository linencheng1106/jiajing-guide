const ocrRoot='/assets/ocr';
let ocrLibrary:Promise<void>|undefined;
function loadScreenshotOcr(){
 if(ocrLibrary)return ocrLibrary;
 ocrLibrary=new Promise<void>((resolve,reject)=>{
  const script=document.createElement('script');
  script.src=ocrRoot+'/tesseract.min.js';
  script.onload=()=>resolve();
  script.onerror=()=>{script.remove();ocrLibrary=undefined;reject(Error('无法加载截图识别组件。'))};
  document.head.append(script);
 });
 return ocrLibrary;
}
function screenshotOcrPanel(){
 return `<details id="assistant-ocr" class="assistant-ocr">
  <summary>看报错截图</summary>
  <p>选择图片，或展开后粘贴截图。框选报错区域，避开姓名、号码和二维码。截图只在此设备识别，识别后请核对文字再提问。</p>
  <div class="ocr-actions-bar"><label>选择截图 <input type="file" accept="image/png,image/jpeg,image/webp"></label>
   <button type="button" class="smallbtn ocr-demo">填入示例报错体验</button></div>
  <div class="ocr-editor" hidden>
   <canvas aria-label="截图裁剪预览"></canvas>
   <div class="ocr-crop" aria-label="调整裁剪边缘">
    ${['左边','上边','右边','下边'].map((label,i)=>`<label>${label}<input type="range" min="0" max="100" value="${i<2?0:100}" aria-label="裁剪${label}"></label>`).join('')}
   </div>
   <div class="ocr-actions"><label>文字语言 <select aria-label="截图文字语言"><option value="chi_sim">简体中文</option><option value="chi_tra">繁體中文</option><option value="eng">English</option></select></label>
    <button type="button" class="smallbtn ocr-run">识别裁剪区域</button><button type="button" class="smallbtn ocr-clear">清除截图</button></div>
   <div class="ocr-result" hidden><label>确认识别文字
    <textarea class="ocr-text" rows="4" maxlength="410"></textarea></label>
    <div class="ocr-mark-panel" hidden><p>你的裁剪图 · 框线仅表示 OCR 找到的提示文字位置，不是按钮操作指引。</p><label><input type="checkbox" class="ocr-mark-toggle" checked> 显示提示位置</label><canvas class="ocr-marked" aria-label="裁剪截图中的提示文字位置"></canvas><p class="ocr-mark-note"></p></div>
    <p>发送前请再检查一次，删除个人信息或识别错误的文字。</p>
    <div class="actions"><button type="button" class="smallbtn ocr-apply">填入提问框</button><button type="button" class="button ocr-ask-now">填入并直接问珈珈</button></div>
    <div class="ocr-diagnosis" hidden></div></div>
  </div>
  <p class="ocr-status" role="status"></p></details>`;
}
function redactScreenshotText(text:string){
 return text.normalize('NFKC')
  .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,'[邮箱已隐藏]')
  .replace(/(?:\d[\s-]?){7,}[xX]?/g,'[号码已隐藏]')
  .replace(/((?:姓名|學生姓名|学生姓名|姓名拼音|证件号(?:码)?|證件號(?:碼)?|学号|學號|密码|密碼|验证码|驗證碼|手机号|手機號)\s*[：:]\s*)[^\r\n]{1,60}/g,'$1[已隐藏]')
  .replace(/([\p{Script=Han}]) +(?=[\p{Script=Han}])/gu,'$1')
  .replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,410);
}
function diagnoseOcrText(text:string){
 const q=text.normalize('NFKC');
 if(/途径[三3]|只有途径|实名信息/.test(q)&&/核验|学信/.test(q)){
  return {title:'识别为：学信档案身份核验（缺少途径 3）',tip:'建议改用网页版学信档案核对当前可用的学历核验通道，可与下方第 4 节原图对照。',image:'/assets/manuals/chsi-10.webp',href:'/guides/chsi#step-4'};
 }
 if(/证件类型不支持|不支持该证件|高等教育.*学业信息/.test(q)){
  return {title:'识别为：学信网证件类型拦截',tip:'请先核对是在注册页还是登录后身份核验页出现该提示，再对照下方教程界面核验。',image:'/assets/manuals/chsi-03.webp',href:'/guides/chsi#step-1'};
 }
 if(/查不到|未查询到.*学籍|没有显示.*学籍/.test(q)){
  return {title:'识别为：已登录但未显示武大学籍',tip:'多因学校上报的证件号或姓名繁简字形与注册账号不一致所致，对照下方核查表排查。',image:'/assets/manuals/chsi-06.webp',href:'/guides/chsi#note-chsi-record-1'};
 }
 if(/支付宝|海底捞|校园认证|学生身份/.test(q)){
  return {title:'识别为：支付宝 / 消费平台学生认证提示',tip:'如提示仅支持内地身份证刷脸，请先完成学信网认证并切换平台人工核验通道。',image:'/assets/alipay.webp',href:'/guides/alipay-student'};
 }
 if(/电动车|电单车|芒果|实名/.test(q)){
  return {title:'识别为：校内共享电动车实名核验',tip:'请核对运营商是否开放港澳台证件人工审核入口，对照下方指引处理。',image:'/assets/ride.webp',href:'/guides/campus-ride'};
 }
 return null;
}
function mountScreenshotOcr(){
 const panel=main.querySelector<HTMLDetailsElement>('#assistant-ocr');
 if(!panel)return;
 if(location.hash==='#assistant-ocr')panel.open=true;
 const file=panel.querySelector<HTMLInputElement>('input[type=file]')!;
 const editor=panel.querySelector<HTMLElement>('.ocr-editor')!;
 const canvas=editor.querySelector('canvas')!;
 const ctx=canvas.getContext('2d')!;
 const ranges=[...editor.querySelectorAll<HTMLInputElement>('input[type=range]')];
 const lang=editor.querySelector('select')!;
 const status=panel.querySelector<HTMLElement>('.ocr-status')!;
 const result=editor.querySelector<HTMLElement>('.ocr-result')!;
 const output=editor.querySelector<HTMLTextAreaElement>('.ocr-text')!;
 const markPanel=editor.querySelector<HTMLElement>('.ocr-mark-panel')!;
 const marked=editor.querySelector<HTMLCanvasElement>('.ocr-marked')!;
 const markToggle=editor.querySelector<HTMLInputElement>('.ocr-mark-toggle')!;
 const diagnosis=editor.querySelector<HTMLElement>('.ocr-diagnosis')!;
 const run=editor.querySelector<HTMLButtonElement>('.ocr-run')!;
 let bitmap:ImageBitmap|null=null;
 let version=0;
 let worker:any;
 let start:{x:number,y:number,id:number}|null=null;

 function pixels(){
  const [l,t,r,b]=ranges.map(input=>Number(input.value)/100);
  return {x:l*canvas.width,y:t*canvas.height,width:(r-l)*canvas.width,height:(b-t)*canvas.height};
 }
 function paint(){
  if(!bitmap)return;
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  const {x,y,width,height}=pixels();
  ctx.fillStyle='#10251cc0';
  ctx.fillRect(0,0,canvas.width,y);
  ctx.fillRect(0,y+height,canvas.width,canvas.height-y-height);
  ctx.fillRect(0,y,x,height);
  ctx.fillRect(x+width,y,canvas.width-x-width,height);
  ctx.strokeStyle='#2b7653';ctx.lineWidth=3;ctx.strokeRect(x,y,width,height);
 }
 function clear(){
  version++;
  bitmap?.close();bitmap=null;
  if(worker){void worker.terminate();worker=undefined}
  start=null;
  canvas.width=1;canvas.height=1;
  output.value='';result.hidden=true;diagnosis.hidden=true;diagnosis.innerHTML='';editor.hidden=true;editor.classList.remove('is-text-demo');status.textContent='';run.disabled=false;
  marked.width=1;marked.height=1;markPanel.hidden=true;
 }
 async function choose(image:File){
  clear();
  const request=version;
  if(!/^image\/(png|jpeg|webp)$/.test(image.type)||image.size>12*1024*1024){status.textContent='请选择 12 MB 以内的 PNG、JPEG 或 WebP 截图。';return}
  try{
   const decoded=await createImageBitmap(image);
   if(request!==version||!panel.isConnected){decoded.close();return}
   if(decoded.width*decoded.height>30_000_000){decoded.close();status.textContent='截图尺寸太大，请先在设备上缩小或裁剪。';return}
   bitmap=decoded;
   const scale=Math.min(1,900/Math.max(decoded.width,decoded.height));
   canvas.width=Math.max(1,Math.round(decoded.width*scale));canvas.height=Math.max(1,Math.round(decoded.height*scale));
   ranges.forEach((input,i)=>{input.value=i<2?'0':'100'});
   editor.hidden=false;paint();
   status.textContent='拖动截图框选，或用滑块调整四条边。';
  }catch{if(version===request)status.textContent='打开图片失败，请换一张截图。'}
 }
 file.addEventListener('change',()=>{if(file.files?.[0])void choose(file.files[0]);file.value=''});
 document.addEventListener('paste',event=>{
  if(!panel.isConnected||!panel.open||document.activeElement instanceof HTMLTextAreaElement)return;
  const image=[...(event.clipboardData?.files||[])].find(item=>item.type.startsWith('image/'));
  if(image){event.preventDefault();void choose(image)}
 },{signal:ocrMount.signal});
 editor.querySelector('.ocr-clear')!.addEventListener('click',clear);
 ranges.forEach((input,i)=>input.addEventListener('input',()=>{
  const adjacent=Number(ranges[(i+2)%4].value);
  input.value=String(i<2?Math.min(Number(input.value),adjacent-2):Math.max(Number(input.value),adjacent+2));
  paint();
 }));
 function cropPoint(event:PointerEvent){
  const rect=canvas.getBoundingClientRect();
  return {x:Math.max(0,Math.min(100,Math.round((event.clientX-rect.left)/rect.width*100))),y:Math.max(0,Math.min(100,Math.round((event.clientY-rect.top)/rect.height*100)))};
 }
 canvas.addEventListener('pointerdown',event=>{
  if(!bitmap||!event.isPrimary||event.button!==0)return;
  start={...cropPoint(event),id:event.pointerId};canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!start||event.pointerId!==start.id)return;
  const end=cropPoint(event);
  if(Math.abs(end.x-start.x)<2||Math.abs(end.y-start.y)<2)return;
  const next=[Math.min(start.x,end.x),Math.min(start.y,end.y),Math.max(start.x,end.x),Math.max(start.y,end.y)];
  ranges.forEach((input,i)=>{input.value=String(next[i])});paint();
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{start=null});
 run.addEventListener('click',async()=>{
  if(!bitmap)return;
  const scaleX=bitmap.width/canvas.width,scaleY=bitmap.height/canvas.height;
  const area=pixels(),width=area.width*scaleX,height=area.height*scaleY;
  if(width<18||height<18){status.textContent='所选范围太小，请多保留一些报错文字。';return}
  const crop=document.createElement('canvas'),scale=Math.min(2,2200/Math.max(width,height));
  crop.width=Math.round(width*scale);crop.height=Math.round(height*scale);
  crop.getContext('2d')!.drawImage(bitmap,area.x*scaleX,area.y*scaleY,width,height,0,0,crop.width,crop.height);
  const request=version;
  const language=lang.value;
  run.disabled=true;result.hidden=true;output.value='';status.textContent='正在加载本机文字识别组件…';
  let current:any;
  try{
   await loadScreenshotOcr();
   if(request!==version||!panel.isConnected)return;
   const root=location.origin+ocrRoot;
   current=await (window as any).Tesseract.createWorker(language,1,{
    workerPath:root+'/worker.min.js',corePath:root+'/tesseract-core-lstm.wasm.js',langPath:root,workerBlobURL:false,
    logger:(message:{status:string})=>{if(request===version&&message.status==='recognizing text')status.textContent='正在识别裁剪区域…'}
   });
   if(request!==version||!panel.isConnected)return;
   worker=current;
   const {data}=await current.recognize(crop,{}, {text:true,blocks:true});
   if(request!==version||!panel.isConnected)return;
   output.value=redactScreenshotText(data.text);
   const marks=companionOcrMarks(data,crop.width,crop.height);
   marked.width=crop.width;marked.height=crop.height;markPanel.hidden=false;
   const paintMarks=()=>{const markCtx=marked.getContext('2d')!;markCtx.drawImage(crop,0,0);if(markToggle.checked){markCtx.strokeStyle='#bf6237';markCtx.lineWidth=Math.max(2,crop.width/300);for(const box of marks)markCtx.strokeRect(box.x,box.y,box.right-box.x,box.bottom-box.y)}};
   markToggle.onchange=paintMarks;paintMarks();
   markPanel.querySelector('.ocr-mark-note')!.textContent=marks.length?'请核对框中的文字，识别不准时直接修改下方文字。':'没有足够把握的位置可标注；可以手动填写报错，不会猜测按钮位置。';
   result.hidden=false;
   renderDiagnosis(output.value);
   status.textContent=output.value?'识别完成。请核对并编辑文字。':'未能读出文字。可以重新选区，也可以手动填写页面提示。';
  }catch{if(request===version&&panel.isConnected)status.textContent='截图识别未完成。可换一个清晰区域，或直接输入报错文字。'}
  finally{
   if(worker===current)worker=undefined;
   if(current)await current.terminate().catch(()=>{});
   if(request===version)run.disabled=false;
  }
 });
 function renderDiagnosis(text:string){
  const match=diagnoseOcrText(text);
  if(!match){diagnosis.hidden=true;diagnosis.innerHTML='';return}
  diagnosis.hidden=false;
  diagnosis.innerHTML=`<div class="ocr-match-card"><div><strong>${h(match.title)}</strong><p>${h(match.tip)}</p><a class="inlink small" href="${match.href}">打开对应图文章节</a></div><img src="${match.image}" alt="${h(match.title)}" loading="lazy" decoding="async"></div>`;
  if(isTradScript())applyScriptTo(diagnosis);
 }
 output.addEventListener('input',()=>renderDiagnosis(output.value));
 panel.querySelector('.ocr-demo')?.addEventListener('click',()=>{
  editor.classList.add('is-text-demo');
  editor.hidden=false;
  result.hidden=false;
  output.value='学信档案身份核验：证件类型不支持，输入高等教育的学业信息进行核验（[号码已隐藏]）';
  renderDiagnosis(output.value);
  status.textContent='已填入示例报错文字，可直接点下方按钮对照原图或提问。';
 });
 editor.querySelector('.ocr-apply')!.addEventListener('click',()=>{
  const text=output.value.trim();
  if(!text){status.textContent='请先填写要交给珈珈的报错文字。';return}
  const input=main.querySelector<HTMLTextAreaElement>('#assistant-question')!;
  input.value='这是报错截图里的提示：'+text.slice(0,410);
  clear();panel.open=false;input.focus();
 });
 editor.querySelector('.ocr-ask-now')?.addEventListener('click',()=>{
  const text=output.value.trim();
  if(!text){status.textContent='请先填写要交给珈珈的报错文字。';return}
  const q='这是报错截图里的提示：'+text.slice(0,410);
  clear();panel.open=false;
  void ask(q);
 });
 ocrMount.signal.addEventListener('abort',clear,{once:true});
}
let ocrMount=new AbortController();
main.addEventListener('jiajing:render',()=>{
 ocrMount.abort();ocrMount=new AbortController();mountScreenshotOcr();
});
