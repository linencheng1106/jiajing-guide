import {norm,privateData,type Entry} from './data.ts';

export function readingContext(input:unknown,entries:Entry[]){
 if(!input||typeof input!=='object')return;
 const {slug,anchor,quote}=input as Record<string,unknown>;
 const found=entries.find(e=>e.slug===slug&&['guide','manual','scholarship','help','event'].includes(e.kind));
 if(!found||typeof anchor!=='string')return;
 const step=/^step-([1-9]\d?)$/.exec(anchor);
 if(!step)return;
 const section=found.sections[Number(step[1])-1];
 if(!section)return;
 const selection=typeof quote==='string'?quote.trim().slice(0,180):'';
 const copied=selection.length>2&&!privateData(selection)&&norm(section.text).includes(norm(selection))?selection:'';
 return {slug:found.slug,title:found.title,kind:found.kind,anchor,step:section.title,excerpt:copied};
}
