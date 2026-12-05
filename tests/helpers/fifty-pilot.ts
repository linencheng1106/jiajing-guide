import {stepBodies} from '../../public/assets/jiajia-pixel-fifty.js';
import {cameraFor} from '../../public/assets/jiajia-pixel-detail.js';
import {createRun,scenes,simulate} from '../../public/assets/jiajia-pixel-world.js';import {navigate,advance,solveOld} from './campaign-pilot.ts';
export function event(r,type,x=0,y=0){if(['click','place'].includes(type)){const v=cameraFor(scenes[r.index],r);if(x<v.x||x>v.x+v.width||y<v.y||y>v.y+v.height)throw Error('Offscreen pointer target '+r.index+': '+x+','+y)}advance(r,{direction:0,jump:false,event:{type,x,y}})}
export function solve(r){const n=r.index+1,s=scenes[r.index];
 if([2,10,18,22].includes(n)){solveOld(r);return}
 if(n===36){navigate(r,100,160);for(let k=0;k<140;k++)advance(r,{direction:0,jump:false});}
 if(n===8)navigate(r,110,160);

 if(n===28)event(r,'lec');

 if(n===12||n===50){event(r,'click',n===50?50:160,40);event(r,'place',180,148)}
 if(n===50){navigate(r,160,130);navigate(r,160,70);}
 if(n===43){event(r,'click',150,50);event(r,'click',150,100);event(r,'place',150,145)}
 if(n===13){for(let i=0;i<5;i++){navigate(r,252,244-i*9);advance(r,{direction:0,jump:false,retry:true})}navigate(r,260,199);}
 if(n===33){navigate(r,110,125);advance(r,{direction:1,jump:true});for(let i=0;i<32;i++)advance(r,{direction:1,jump:false});navigate(r,183,148);navigate(r,191,148);navigate(r,257,160);}
 if(n===32){navigate(r,80);navigate(r,160,130);navigate(r,155,70);navigate(r,170,-15);navigate(r,300,-15);navigate(r,337,160,true);return;}

 if([11,17,19,21,37,38,44,48,49].includes(n)){if(n===37){for(const [x,y] of s.secretRoute)navigate(r,x,y);navigate(r,s.exit.x,160,true);return}for(const [k,b] of stepBodies(s).entries()){if(n===21&&b.x+48<s.right-110&&b.x+96>=s.right-110)continue;navigate(r,b.x+b.w/2+(n===21&&b.x+48<s.right-110?27:0),b.y)}}
 if(s.route)for(const [x,y] of s.route){if(n===24&&y===120){while(r.player.x<125)advance(r,{direction:1,jump:false});for(let i=0;i<220;i++)advance(r,{direction:0,jump:false});}if(n===24&&x===213){navigate(r,207,160);for(let i=0;i<220;i++)advance(r,{direction:0,jump:false});navigate(r,250,160);continue;}navigate(r,n===39&&x===156?185:x,y);if(n===47&&x===606)for(let k=0;k<220;k++)advance(r,{direction:0,jump:false});}
 if(n===23){navigate(r,180,185);}
 if(n===30)navigate(r,910,125);
 if(n===29){navigate(r,s.exit.x-45,160);event(r,'click',s.exit.x-7,110);event(r,'place',s.exit.x-70,30)}
 if(n===4){navigate(r,s.exit.x-32,160);event(r,'click',s.exit.x+7,145)}
 navigate(r,s.exit.x,s.exit.y+26,true);
}
if(false)for(let n=1;n<=50;n++){const r=createRun(n-1);try{solve(r);console.log(n,r.index!==n-1||r.phase==='won'?'PASS':'NOT CLEARED')}catch(e){console.log(n,'FAIL',e.message.slice(0,140))}}
