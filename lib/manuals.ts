import content from '../data/content.json' with {type:'json'};
import events from '../data/events.json' with {type:'json'};
import chsi from '../data/manual-chsi.json' with {type:'json'};
import services from '../data/manual-services.json' with {type:'json'};
import resources from '../data/manual-resources.json' with {type:'json'};
import checklist from '../data/checklist.json' with {type:'json'};
import type {Entry} from './data.ts';

export const aliases: Record<string,string> = {
  'chsi-start':'chsi', 'chsi-record':'chsi', 'chsi-report':'chsi',
  'chsi-verify':'chsi', 'chsi-account':'chsi',
  'alipay-new':'alipay-student','student-dining':'student-ticket',
  'course-select':'course-credit','transfer-major':'course-credit'
};

export const categoryFor: Record<string,string> = {
  'chsi':'学籍与认证','id-update':'学籍与认证',
  'alipay-student':'账户与支付','campus-account':'账户与支付','campus-card':'账户与支付','tuition':'账户与支付',
  'course-credit':'校园教务','course-catalog':'校园教务','course-policy':'校园教务','library':'校园教务',
  'healthcare':'医保就医','campus-ride':'交通住宿','arrival':'交通住宿','dormitory':'交通住宿','campus-network':'交通住宿',
  'haidilao':'消费优惠','student-ticket':'消费优惠','wechat-student':'消费优惠'
};

export function readSeed():Entry[]{
  const source:Entry[]=structuredClone(content);
  const manuals:Entry[]=structuredClone([...chsi,...services,...resources]);
  const library=new Map(source.filter(e=>!aliases[e.slug]).map(e=>[e.slug,e]));
  const newcomer=manuals.find(e=>e.slug==='newcomer-handbook');
  for(const manual of manuals){
    const originals=source.filter(e=>(aliases[e.slug]||e.slug)===manual.slug);
    manual.keywords=[...new Set([...manual.keywords,...originals.flatMap(e=>[e.title,...e.keywords])])];
    // The original walkthrough and the separately sourced official notes serve different purposes.
    if(manual.slug==='chsi'){
      manual.officialNotes=originals.filter(e=>e.ai&&e.verified&&e.sources.length).map(e=>({
        key:e.slug,title:e.title,verified:e.verified,sources:e.sources,sections:e.sections,audience:e.audience,keywords:e.keywords
      }));
    }
    if(manual.slug==='healthcare'&&newcomer){
      const section=newcomer.sections.find((s:any)=>s.blocks?.some((b:any)=>b.anchor==='part-4-2')) as any;
      if(section){
        const first=section.blocks.findIndex((b:any)=>b.anchor==='part-4-2');
        const next=section.blocks.findIndex((b:any)=>b.anchor==='part-4-3');
        const blocks=section.blocks.slice(first,next<0?undefined:next);
        manual.sections.push({title:'办理大学生医保与智慧珞珈医疗业务',text:blocks.map((b:any)=>b.text||'').filter(Boolean).join('\n'),blocks} as any);
      }
    }
    library.set(manual.slug,manual);
  }
  for(const e of library.values())if(categoryFor[e.slug])e.category=categoryFor[e.slug];
  return [...library.values(),...structuredClone(events)];
}

export function checklistData(){
  const stages=structuredClone(checklist);
  for(const stage of stages)for(const item of stage.items)item.slug=aliases[item.slug]||item.slug;
  return stages;
}
