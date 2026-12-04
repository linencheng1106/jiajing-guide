import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import type {Database,SqlRunner} from './db.ts';

export function openSqlite(dataDir?:string):Database{
 const folder=resolve(dataDir||fileURLToPath(new URL('../runtime/',import.meta.url)));
 mkdirSync(folder,{recursive:true});
 const sqlite=new DatabaseSync(resolve(folder,'guide.sqlite'));
 sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000');
 sqlite.exec(readFileSync(new URL('../migrations/001.sql',import.meta.url),'utf8'));
 const raw:SqlRunner={async query(text,...values){
  const statement=sqlite.prepare(text.replaceAll('jiajing.','main.').replace(/REFERENCES main\./g,'REFERENCES '));
  if(statement.columns().length){const rows=statement.all(...values);return {rows,changes:rows.length}}
  return {rows:[],changes:Number(statement.run(...values).changes)};
 }};
 // SQLite transactions share one connection, so no concurrent request can interleave with them.
 let tail:Promise<unknown>=Promise.resolve();
 function enqueue<T>(work:()=>Promise<T>){
  const next=tail.then(work,work);
  tail=next.catch(()=>{});
  return next;
 }
 return {
  query:(text,...values)=>enqueue(()=>raw.query(text,...values)),
  transaction:work=>enqueue(async()=>{
   sqlite.exec('BEGIN IMMEDIATE');
   try{const result=await work(raw);sqlite.exec('COMMIT');return result}
   catch(error){sqlite.exec('ROLLBACK');throw error}
  })
 };
}
