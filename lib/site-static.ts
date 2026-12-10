import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {catalogSeedEntries} from './data.ts';
import {checklistData} from './manuals.ts';

export const root=new URL('../',import.meta.url);

export function renderShell(siteName:string){
 const escaped=siteName.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
 return readFileSync(new URL('public/index.html',root),'utf8').replaceAll('@@SITE@@',escaped);
}

export function seedCatalogJson(siteName:string,subtitle='武汉大学港澳台学生事务指南'){
 return JSON.stringify({name:siteName,subtitle,entries:catalogSeedEntries(),checklist:checklistData()});
}

export function browserScript(){
 const files=['app','trad','profile','glossary','triage','panels','manuals','resources','assistant-progress','companion','screenshot-ocr','guide-ask','jiajia-landmarks','jiajia-play','jiajia-games','campus-care','actions','mascot'];
 const shared=readFileSync(new URL('lib/companion.ts',root),'utf8').replace(/^export /gm,'');
 return stripTypeScriptTypes(shared+'\n'+files.map(name=>readFileSync(new URL('client/'+name+'.ts',root),'utf8')).join('\n'));
}
