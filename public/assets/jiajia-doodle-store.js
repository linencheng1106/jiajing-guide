import {rules} from './jiajia-doodle-world.js';
export const saveKey='jiajia.doodle.v1';
export function load(storage){
 try{
  const value=JSON.parse(storage.getItem(saveKey)||'{}');
  const count=x=>Number.isFinite(x)&&x>=0?Math.floor(Math.min(x,1e8)):0;
  return {best:count(value.best),saves:count(value.saves),sound:value.sound===true,reduced:value.reduced===true};
 }catch{return {best:0,saves:0,sound:false,reduced:false}}
}
export function write(storage,value){try{storage.setItem(saveKey,JSON.stringify(value));return true}catch{return false}}
export function earned(progress){return [progress.best>=rules.firstGoal?'doodle-cloud':'',progress.best>=rules.highGoal?'doodle-sky':'',progress.saves>=3?'doodle-brush':''].filter(Boolean)}
