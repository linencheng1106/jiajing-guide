import test from 'node:test';
import assert from 'node:assert/strict';
import {seedCatalogJson} from '../lib/site-static.ts';
const pages=new Map<string,any>(JSON.parse(seedCatalogJson('珈境指南')).entries.map((e:any)=>[e.slug,e]));
function text(slug:string){
 const parts=pages.get(slug).sections;
 return parts.flatMap((s:any)=>s.blocks?.map((b:any)=>b.text)||[s.text]).join('\n');
}
test('WHU registration wording stays identical in the guide and the newcomer checklist',()=>{
 const line='根据武汉大学的教务处与本科生院，港澳学生统一使用回乡证，台湾学生使用台胞证，姓名统一使用简体，故注册账号时务必填入对应证件号码与简体姓名！';
 for(const slug of ['chsi','newcomer-handbook'])assert.ok(text(slug).includes(line));
});
test('Preserve student verification prerequisites and recovery steps',()=>{
 assert.match(text('alipay-student'),/以下操作均需要完成注册学信网.*新生专属验证.*自主验证.*截图验证.*需要联系支付宝客服处理/s);
 assert.match(text('wechat-student'),/朋友转发.*居住证的号码.*信息不用改动.*多次尝试.*发起验证/s);
 assert.match(text('haidilao'),/以下步骤需要完成支付宝学生认证.*检查自己是否已经完成学信网和支付宝学生验证/s);
 assert.match(text('student-ticket'),/携程.*证件.*新增/s);
 assert.match(text('campus-ride'),/需要通过学校设立的电动车考试/);
});
