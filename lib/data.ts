import { createHash,createHmac,randomBytes } from 'node:crypto';
import type {Database,SqlRow} from './db.ts';
import {aliases,readSeed} from './manuals.ts';
import {organizationEntries} from './organizations.ts';
export type Entry={slug:string,kind:string,title:string,category:string,summary:string,audience:string,keywords:string[],status:string,verified:string|null,sources:{title:string,url:string}[],sections:{title:string,text:string}[],ai:boolean,[key:string]:any};
export function catalogSeedEntries(){
 return catalogEntries(readSeed().map(e=>({slug:e.slug,data:JSON.stringify(e),published:1,edited:0})),false);
}
export async function createData(db:Database|null){
 const catalog=readSeed().map(e=>({slug:e.slug,data:JSON.stringify(e),published:1,edited:0}));
 const seedHash=createHash('sha256').update(JSON.stringify(catalog)).digest('hex');
 const salt=db?await db.transaction(async sql=>{
  await sql.query("INSERT INTO jiajing.secrets VALUES('salt',?) ON CONFLICT(key) DO NOTHING",randomBytes(40).toString('hex'));
  const salt=(await sql.query("SELECT value FROM jiajing.secrets WHERE key='salt'")).rows[0].value as string;
  const existingSeed=(await sql.query("SELECT value FROM jiajing.secrets WHERE key='seed_hash'")).rows[0]?.value;
  if(existingSeed!==seedHash){
   const params=catalog.flatMap(e=>[e.slug,e.data]);
   await sql.query(`INSERT INTO jiajing.entries(slug,data) VALUES ${catalog.map(()=>'(?,?)').join(',')} ON CONFLICT(slug) DO UPDATE SET data=excluded.data WHERE entries.edited=0 AND entries.data<>excluded.data`,...params);
   await sql.query("INSERT INTO jiajing.secrets(key,value) VALUES('seed_hash',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",seedHash);
  }
  return salt;
 }):'';
 const digest=(value:string)=>createHmac('sha256',salt).update(value).digest('hex');
 const cacheTtl=60000;
 let cachedRows:SqlRow[]|null=null,cachedAt=0;
 let cachedEditedRows:SqlRow[]|null=null,cachedEditedAt=0;
 const invalidateEntriesCache=()=>{cachedRows=null;cachedAt=0;cachedEditedRows=null;cachedEditedAt=0};
 return {
  db,digest,invalidateEntriesCache,
  async entries(all=false){
   if(!db)return catalogEntries(catalog,all);
   if(all)return catalogEntries((await db.query('SELECT slug,data,published,edited FROM jiajing.entries ORDER BY slug')).rows,true);
   if(!cachedRows||Date.now()-cachedAt>=cacheTtl){
    cachedRows=(await db.query('SELECT slug,data,published,edited FROM jiajing.entries ORDER BY slug')).rows;
    cachedAt=Date.now();
   }
   return catalogEntries(cachedRows,false);
  },
  async editedEntries(){
   if(!db)return {updated:[] as Entry[],hidden:[] as string[]};
   if(!cachedEditedRows||Date.now()-cachedEditedAt>=cacheTtl){
    cachedEditedRows=(await db.query('SELECT slug,data,published,edited FROM jiajing.entries WHERE edited=1 OR published=0 ORDER BY slug')).rows;
    cachedEditedAt=Date.now();
   }
   const hidden=cachedEditedRows.filter(row=>!aliases[String(row.slug)]&&!row.published).map(row=>String(row.slug));
   const updated=catalogEntries(cachedEditedRows.filter(row=>row.published),false);
   return {updated,hidden};
  },
  async limit(key:string,max:number,ms:number){
   if(!db)fail(503,'数据库尚未配置。');
   const now=Date.now();
   const {rows}=await db.query(`INSERT INTO jiajing.rates VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET
    n=CASE WHEN rates.until<=? THEN 1 ELSE rates.n+1 END,until=CASE WHEN rates.until<=? THEN excluded.until ELSE rates.until END RETURNING n`,digest(key),now+ms,now,now);
   if(Number(rows[0]?.n)>max)fail(429,'操作较频繁，请稍后再试。');
  },
  async reviewRows(){return db?(await db.query(`SELECT p.id,p.parent,p.author,p.title,p.body,p.category,p.created,p.accepted,u.nickname,q.title AS topic_title,0 AS replies,a.login_key
   FROM jiajing.posts p JOIN jiajing.users u ON u.id=p.author
   LEFT JOIN jiajing.posts q ON q.id=p.parent LEFT JOIN jiajing.password_accounts a ON a.user_id=p.author
   WHERE p.hidden=0 AND p.withdrawn=0 AND ((p.parent IS NULL AND p.category='网站评价') OR (q.category='网站评价' AND q.parent IS NULL AND q.hidden=0 AND q.withdrawn=0))
   ORDER BY p.id DESC`)).rows:[]},
  async communityRows(){return db?(await db.query(`SELECT p.id,p.parent,p.author,p.title,p.body,p.category,p.created,p.accepted,u.nickname,q.title AS topic_title,
   CAST(COALESCE(counts.n,0) AS INTEGER) replies
   FROM jiajing.posts p JOIN jiajing.users u ON u.id=p.author LEFT JOIN jiajing.posts q ON q.id=p.parent
   LEFT JOIN (SELECT parent,COUNT(*) n FROM jiajing.posts WHERE parent IS NOT NULL AND hidden=0 AND withdrawn=0 GROUP BY parent) counts ON counts.parent=p.id
   WHERE p.hidden=0 AND p.withdrawn=0 AND ((p.parent IS NULL AND p.category<>'网站评价') OR (q.parent IS NULL AND q.category<>'网站评价' AND q.hidden=0 AND q.withdrawn=0)) ORDER BY p.id DESC`)).rows:[]}
 };
}
export type SiteData=Awaited<ReturnType<typeof createData>>;

function catalogEntries(input:SqlRow[],all:boolean):Entry[]{
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
 const rows=input.filter(row=>!aliases[String(row.slug)]);
 const result:Entry[]=rows.filter(row=>all||row.published).map(row=>{
  const e=JSON.parse(String(row.data));
  if(!all&&e.kind==='event'&&e.status==='可报名'&&(!e.verified||!e.signupUrl||!e.deadline||e.deadline<today)){
   const ended=Boolean(e.eventDate&&e.eventDate<today);
   const expired=Boolean(e.deadline&&e.deadline<today);
   e.signupUrl=null;
   e.status=ended?'往期':expired&&e.verified&&e.eventDate>=today?'即将举行':expired&&!e.eventDate?'往期':'待确认';
  }
  if(e.slug==='chsi')for(const section of e.sections){
   section.text=removeChsiByline(section.text);
   for(const block of section.blocks||[])if(block.type==='text')block.text=removeChsiByline(block.text);
  }
  return {...e,published:!!row.published,edited:!!row.edited}
 });
 return all?result:organizationEntries(result,new Set(rows.filter(row=>!row.published).map(row=>String(row.slug))));
}
function removeChsiByline(text:string){
 return text.replace(/图文整理[：:]\s*我有豆包队\s*Enson[。.]\s*/gi,'');
}
const toSimple:Record<string,string>=Object.fromEntries([... '學網證臺灣歸鄉獎補實資訊優電動車點團認驗過報單務辦無顯錄冊號種沒徑寫達繳費醫療選課詢麼時獲換問與圖購個聯絡廣撈獨開檔案'].map((c,i)=>[c,'学网证台湾归乡奖补实资讯优电动车点团认验过报单务办无显录册号种没径写达缴费医疗选课询么时获换问与图购个联络广捞独开档案'[i]]));
export function norm(s:string){return [...s.normalize('NFKC').toLowerCase()].map(c=>toSimple[c]||c).join('').replace(/\s+/g,'').replace(/芒果电动车/g,'芒果电单车').replace(/回鄉證/g,'回乡证')}
export function rank(q:string,docs:Entry[]){
 const query=norm(q).replace(/学信網|学讯网|學信網/g,'学信网').replace(/海底撈/g,'海底捞'); if(!query)return [];
 const words=[...new Set(Array.from({length:Math.max(0,query.length-1)},(_,i)=>query.slice(i,i+2)))];
 const candidates=docs.map(d=>{const title=norm(d.title),keys=(d.keywords||[]).map(norm),summary=norm(d.summary),body=norm(d.sections.map(s=>s.title+s.text).join(' '));
 let score=title.includes(query)?40:0;
 for(const k of keys){if(k===query)score+=60;else if(k.length>1 && query.includes(k))score+=4*Math.min(k.length,8)}
 if(summary.includes(query))score+=9;
 for(const w of words){if(title.includes(w))score+=5;else if(keys.some(k=>k.includes(w)))score+=3;else if(summary.includes(w))score+=1.5;else if(body.includes(w))score+=0.5}
 if(!words.length&&!score&&keys.some(k=>k.includes(query)))score+=2;
 return {d,score}
 }).sort((a,b)=>b.score-a.score);
 const minimum=Math.max(Math.min(3,query.length),(candidates[0]?.score||0)*0.16);
 return candidates.filter(x=>x.score>=minimum).map(x=>x.d)
}
export function searchEntries(query:string,items:Entry[]){
 const normalized=norm(query);
 if(!normalized)return [];
 const seen=new Set<string>();
 return rank(query,items).flatMap(e=>{
  const key=e.kind+'/'+e.slug;
  if(seen.has(key))return [];
  seen.add(key);
  let index=normalized.length>2?e.sections.findIndex(s=>norm(s.title).includes(normalized)):-1;
  if(index<0&&e.slug==='chsi'&&/途径[3三]|客服协助/.test(normalized))index=3;
  if(index<0&&normalized.length>=4)index=e.sections.findIndex(s=>norm(s.text).includes(normalized));
  const chapter=e.sections[index];
  const notes=normalized.replace(/學/g,'学');
  const noteKey=e.slug==='chsi'?(notes.includes('查不到学籍')?'chsi-record':notes.includes('在线验证报告')?'chsi-report':''):'';
  const note=e.officialNotes?.find((n:any)=>n.key===noteKey);
  return [{
   kind:e.kind,slug:e.slug,title:e.title,summary:e.summary,
   searchSection:note?{id:'note-'+note.key+'-1',title:note.title}:chapter?{id:'step-'+(index+1),title:e.slug==='chsi'&&index===3?'找不到途径3':chapter.title}:undefined
  }];
 });
}
export function fail(status:number,msg:string):never{throw Object.assign(new Error(msg),{status})}
export function safeText(s:unknown,min:number,max:number){if(typeof s!=='string'||s.trim().length<min||s.trim().length>max)fail(400,'请检查输入内容和长度。');return s.trim()}
export function privateData(s:string){return /(?:\d[ -]?){7,}|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:验证码|密码|證件號|证件号|学号|手機號)\s*[:：=]?\s*[A-Za-z0-9]{3,}/i.test(s)}

