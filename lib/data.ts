import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHmac,randomBytes } from 'node:crypto';
import {aliases,readSeed} from './manuals.ts';
import {organizationEntries} from './organizations.ts';
export const root=new URL('../',import.meta.url);
const folder=resolve(process.env.DATA_DIR || fileURLToPath(new URL('../runtime/',import.meta.url)));
mkdirSync(folder,{recursive:true});
export const db=new DatabaseSync(resolve(folder,'guide.sqlite'));
db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000');
db.exec(readFileSync(new URL('migrations/001.sql',root),'utf8'));
db.prepare("INSERT OR IGNORE INTO secrets VALUES('salt',?)").run(randomBytes(40).toString('hex'));
const salt=db.prepare("SELECT value FROM secrets WHERE key='salt'").get()!.value as string;
export function digest(v:string){return createHmac('sha256',salt).update(v).digest('hex')}
export type Entry={slug:string,kind:string,title:string,category:string,summary:string,audience:string,keywords:string[],status:string,verified:string|null,sources:{title:string,url:string}[],sections:{title:string,text:string}[],ai:boolean,[key:string]:any};
export function seed(){
 const put=db.prepare('INSERT INTO entries(slug,data) VALUES(?,?) ON CONFLICT(slug) DO UPDATE SET data=excluded.data WHERE entries.edited=0');
 db.exec('BEGIN');
 try{
  for(const entry of readSeed(root))put.run(entry.slug,JSON.stringify(entry));
  db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
}
export function entries(all=false):Entry[]{
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
 const rows=db.prepare('SELECT slug,data,published,edited FROM entries').all().filter(row=>!aliases[String(row.slug)]);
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
 const query=norm(q); if(!query)return [];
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
export function limit(key:string,max:number,ms:number){
 const now=Date.now();db.prepare('DELETE FROM rates WHERE until<=?').run(now);
 const row=db.prepare('INSERT INTO rates VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET n=n+1 RETURNING n').get(digest(key),now+ms);
 if(Number(row?.n)>max)fail(429,'操作较频繁，请稍后再试。')
}
export function fail(status:number,msg:string):never{throw Object.assign(new Error(msg),{status})}
export function safeText(s:unknown,min:number,max:number){if(typeof s!=='string'||s.trim().length<min||s.trim().length>max)fail(400,'请检查输入内容和长度。');return s.trim()}
export function privateData(s:string){return /(?:\d[ -]?){7,}|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:验证码|密码|證件號|证件号|学号|手機號)\s*[:：=]?\s*[A-Za-z0-9]{3,}/i.test(s)}
export const communityRows=()=>db.prepare(`SELECT p.id,p.parent,p.author,p.title,p.body,p.category,p.created,p.accepted,u.nickname,
 (SELECT COUNT(*) FROM posts a WHERE a.parent=p.id AND a.hidden=0 AND a.withdrawn=0) replies
 FROM posts p JOIN users u ON u.id=p.author WHERE p.hidden=0 AND p.withdrawn=0 AND (p.parent IS NULL OR EXISTS (SELECT 1 FROM posts q WHERE q.id=p.parent AND q.hidden=0 AND q.withdrawn=0)) ORDER BY p.id DESC`).all();

