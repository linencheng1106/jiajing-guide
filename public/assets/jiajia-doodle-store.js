import {rules} from './jiajia-doodle-world.js';
export const saveKey='jiajia.doodle.v2';
export function load(storage){
 const read=key=>{try{const v=JSON.parse(storage.getItem(key)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}};
 const value=read(saveKey),old=read('jiajia.doodle.v1');
 const count=x=>Number.isFinite(x)&&x>=0?Math.floor(Math.min(x,1e8)):0;
 return {best:count(value.best),legacyBest:Math.max(count(old.best),count(value.legacyBest)),saves:Math.max(count(old.saves),count(value.saves)),sound:typeof value.sound==='boolean'?value.sound:old.sound===true,reduced:typeof value.reduced==='boolean'?value.reduced:old.reduced===true};
}
export function write(storage,value){try{storage.setItem(saveKey,JSON.stringify(value));return true}catch{return false}}
export function earned(progress){return [progress.best>=rules.firstGoal?'doodle-cloud':'',progress.best>=rules.highGoal?'doodle-sky':'',progress.saves>=3?'doodle-brush':''].filter(Boolean)}
