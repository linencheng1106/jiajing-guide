// Non-interactive HTML snapshots. This does not launch or control a browser.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {stripTypeScriptTypes} from 'node:module';
import {readSeed} from '../lib/manuals.ts';
import {createAssistant} from '../lib/assistant.ts';
const seed=readSeed(),out=new URL('../docs/preview/companion/',import.meta.url);mkdirSync(out,{recursive:true});
const service=createAssistant({} as any,{db:null,entries:async()=>seed,digest:(s:string)=>s} as any);
const missing=await service.answer({question:'学信网已经登录，没有途径3'},'review',new AbortController().signal);
const award=await service.answer({question:'台湾学生奖学金本科生'},'review',new AbortController().signal);
function render(before:boolean,result:any,view:string){
 const files=['app','panels','manuals','assistant-progress',...(before?[]:['companion']),'screenshot-ocr'];
 const source=files.map(f=>before?execFileSync('git',['show','0b73454:client/'+f+'.ts'],{encoding:'utf8'}):readFileSync(new URL('../client/'+f+'.ts',import.meta.url),'utf8')).join('\n');
 const shared=before?'':readFileSync(new URL('../lib/companion.ts',import.meta.url),'utf8').replace(/^export /gm,'');
 const element={addEventListener(){},querySelector(){return null}};
 const context=vm.createContext({document:{querySelector(){return element},addEventListener(){}},location:{pathname:'/assistant',search:'',origin:'http://127.0.0.1:4317'},URLSearchParams,AbortController,localStorage:{getItem(){return null}},setTimeout(){},fixture:{entries:seed,result,view}});
 vm.runInContext(stripTypeScriptTypes(shared+'\n'+source),context);
 vm.runInContext("state={name:'珈境指南',modelReady:false};docs=fixture.entries;chat=[{role:'user',text:fixture.result.journey.startsWith('award:')?'台湾学生奖学金，本科生':'学信网已经登录，没有途径3'},{role:'assistant',...fixture.result}];"+(before?'':'companionCapture(fixture.result);companionView=fixture.view;'),context);
 return vm.runInContext('assistant()',context).replace('<div class="assistant-character" id="jiajia-inline-slot"></div>','<div class="assistant-character"><img src="http://127.0.0.1:4317/assets/jiajia-neutral.webp" width="120" alt="珈珈"></div>');
}
for(const [name,before,result,view] of [['before',true,missing,'chat'],['after-verification',false,missing,'chat'],['after-award',false,award,'task']] as const){
 const styles=['style','assistant','manuals',...(before?[]:['companion'])].map(n=>readFileSync(new URL('../public/'+n+'.css',import.meta.url),'utf8')).join('\n');
 const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>陪办台布局审阅 · ${name}</title><style>${styles}</style><body><p class="wrap">静态布局审阅：真实数据、当前模板；本文件不执行交互。图片需本地预览服务 4317。</p><main>${render(before,result,view)}</main></body></html>`;
 writeFileSync(new URL(name+'.html',out),html);
}
console.log('Wrote three non-interactive review pages to docs/preview/companion/');
