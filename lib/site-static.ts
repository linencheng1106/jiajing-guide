import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';

export const root=new URL('../',import.meta.url);

export function renderShell(siteName:string){
 const escaped=siteName.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
 return readFileSync(new URL('public/index.html',root),'utf8').replaceAll('@@SITE@@',escaped);
}

export function browserScript(){
 const files=['app','panels','manuals','resources','assistant-progress','screenshot-ocr','guide-ask','jiajia-landmarks','jiajia-play','jiajia-games','campus-care','actions','mascot'];
 return stripTypeScriptTypes(files.map(name=>readFileSync(new URL('client/'+name+'.ts',root),'utf8')).join('\n'));
}
