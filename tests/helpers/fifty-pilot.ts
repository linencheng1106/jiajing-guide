import {on,stepBodies,trollSolids} from '../../public/assets/jiajia-pixel-fifty.js';
import {cameraFor} from '../../public/assets/jiajia-pixel-detail.js';
import {createRun,scenes,simulate} from '../../public/assets/jiajia-pixel-world.js';import {navigate,advance,solveOld} from './campaign-pilot.ts';
export function event(r,type,x=0,y=0){if(['click','place'].includes(type)){const v=cameraFor(scenes[r.index],r);if(x<v.x||x>v.x+v.width||y<v.y||y>v.y+v.height)throw Error('Offscreen pointer target '+r.index+': '+x+','+y)}advance(r,{direction:0,jump:false,event:{type,x,y}})}
export function solveFinale(r,withoutMushrooms=false,through='exit'){
 const accept=withoutMushrooms?q=>q.troll.finalTaken.length===0:undefined;
 const go=(x,y=160,condition?)=>navigate(r,x,y,false,condition,accept);
 if(!r.checkpoint){
  while(r.player.x<145&&r.phase==='playing')advance(r,{direction:1,jump:false});
  go(188,160,q=>q.troll.at['final-lever-1']!==undefined);
  for(const x of [230,300,390,450])go(x);
  go(470,135);
  go(554,146);
  go(584,122,q=>q.checkpoint?.id==='final-boarding');
 }
 if(through==='boarding')return;
 if(r.checkpoint?.id!=='final-mid'){
  const onFirstFerry=q=>q.player.grounded&&on(q.player,trollSolids(q,scenes[49]).find(b=>b.id==='final-ride-a'));
  const beforeTransfer=q=>!q.troll.swapRide&&(!accept||accept(q));
  navigate(r,614,127,false,q=>q.troll.at.rideStart!==undefined&&onFirstFerry(q),beforeTransfer);
  navigate(r,689,127,false,q=>q.troll.at['final-lever-2']!==undefined&&onFirstFerry(q),beforeTransfer);
  if(through==='first-ferry')return;
  go(746,106,q=>q.troll.swapRide&&q.player.x>720&&q.player.x<755&&q.player.grounded);
  for(const [x,y] of [[780,106],[823,106],[900,106],[1040,106],[1090,160]])go(x,y);
  go(1146,160,q=>q.checkpoint?.id==='final-mid');
 }
 if(through==='midpoint')return;
 go(1167,160,q=>q.troll.size==='big');
 for(const x of [1180,1240,1300,1375])go(x);
 go(1382,160,q=>q.troll.finalSwarmCleared);
 for(const x of [1260,1240,1180])go(x);
 go(1178,160,q=>q.revealed.has('final-head-right'));
 go(1140);
 go(1091,160,q=>q.revealed.has('final-head-left'));
 go(1059,132,q=>q.player.grounded&&Math.abs(q.player.y+q.player.h-132)<.1);
 go(1078,103,q=>q.player.grounded&&on(q.player,scenes[49].hidden[4]));
 go(1108,76,q=>q.player.grounded&&on(q.player,scenes[49].hidden.find(b=>b.id==='final-head-left')));
 go(1168,100,q=>q.player.grounded&&on(q.player,scenes[49].hidden[5]));
 go(1196,76,q=>q.player.grounded&&on(q.player,scenes[49].hidden.find(b=>b.id==='final-head-right')));
 go(1275,76);
 go(1404,76);
 go(1474,160,q=>q.troll.at['final-lever-3']!==undefined);
 for(const x of [1515,1548,1598])go(x);
 navigate(r,scenes[49].exit.x,160,true,undefined,accept);
}
export function solve(r){const n=r.index+1,s=scenes[r.index];
 if([2,10,18,22].includes(n)){solveOld(r);return}
 if(n===23||n===34){
  navigate(r,105,147);const wall=n===23?490:530;
  navigate(r,267,147,false,q=>q.player.x>259&&q.player.grounded&&Math.abs(q.player.y+q.player.h-147)<.1);
  if(n===34)navigate(r,433,147,false,q=>q.player.x>430&&q.player.grounded&&Math.abs(q.player.y+q.player.h-147)<.1);
  navigate(r,wall-45,147,false,q=>q.player.x>wall-48&&q.player.grounded&&Math.abs(q.player.y+q.player.h-147)<.1);
  navigate(r,wall+4,124,false,q=>q.player.x>wall-10&&q.player.grounded&&Math.abs(q.player.y+q.player.h-124)<.1);
  navigate(r,wall+24,147,false,q=>q.player.x>wall+14&&q.player.grounded&&Math.abs(q.player.y+q.player.h-147)<.1);
  if(n===34){
   navigate(r,573,147,false,q=>q.player.x>568&&q.player.grounded);
   navigate(r,635,147,false,q=>q.player.x>620&&q.player.grounded);
  }
  for(let i=0;i<1600;i++)advance(r,{direction:0,jump:false});
  navigate(r,s.exit.x,160,true);return;
 }
 if(n===41){for(const [x,y] of [[330,160],[650,160],[969,71],[1080,160],[1166,95],[1240,160],[1323,115],[1430,160]])navigate(r,x,y);navigate(r,s.exit.x,160,true);return}
 if(n===50){solveFinale(r);return;}
 if(n===36){navigate(r,100,160);for(let k=0;k<140;k++)advance(r,{direction:0,jump:false});}
 if(n===8)navigate(r,110,160);

 if(n===28)event(r,'lec');

 if(n===12){event(r,'click',160,40);event(r,'place',180,148)}
 if(n===43){event(r,'click',150,50);event(r,'click',150,100);event(r,'place',150,145)}
 if(n===13){for(let i=0;i<5;i++){navigate(r,252,244-i*9);advance(r,{direction:0,jump:false,retry:true})}navigate(r,260,199);}
 if(n===33){navigate(r,110,125);advance(r,{direction:1,jump:true});for(let i=0;i<32;i++)advance(r,{direction:1,jump:false});navigate(r,183,148);navigate(r,191,148);navigate(r,257,160);}
 if(n===31)navigate(r,82,160);
 if(n===32){navigate(r,80);navigate(r,160,130);navigate(r,155,70);navigate(r,170,-15);navigate(r,300,-15);navigate(r,337,160,true);return;}

 if([11,17,19,21,37,38,44,48,49].includes(n)){if(n===37){for(const [x,y] of s.secretRoute)navigate(r,x,y);navigate(r,s.exit.x,160,true);return}for(const [k,b] of stepBodies(s).entries()){if(n===21&&b.x+48<s.right-110&&b.x+96>=s.right-110)continue;navigate(r,b.x+b.w/2+(n===21&&b.x+48<s.right-110?27:0),b.y)}}
 if(s.route)for(const [x,y] of s.route){if(n===24&&y===120){while(r.player.x<125)advance(r,{direction:1,jump:false});for(let i=0;i<220;i++)advance(r,{direction:0,jump:false});}if(n===24&&x===213){navigate(r,207,160);for(let i=0;i<220;i++)advance(r,{direction:0,jump:false});navigate(r,250,160);continue;}if(n===36&&x===342)navigate(r,291,160);navigate(r,n===39&&x===156?185:x,y);if(n===47&&x===186)navigate(r,204,160,false,q=>q.checkpoint?.id==='wheel');if(n===47&&x===606)for(let k=0;k<220;k++)advance(r,{direction:0,jump:false});}
 if(n===30){navigate(r,910,125);for(let i=0;i<2200&&r.troll.king.x<r.troll.door.x+21;i++)advance(r,{direction:0,jump:false});}
 if(n===20){
  navigate(r,473,160);
  for(let stage=2;stage<=4;stage++)navigate(r,478,160,false,q=>q.troll.doorShow.stage===stage);
  for(let i=0;i<144;i++)advance(r,{direction:0,jump:false});
  event(r,'click',s.exit.x+6,145);
 }
 if(n===29){navigate(r,s.exit.x-45,160);event(r,'click',s.exit.x-7,110);event(r,'place',s.exit.x-70,30)}
 if(n===4){navigate(r,s.exit.x-32,160);event(r,'click',s.exit.x+7,145)}
 navigate(r,s.exit.x,s.exit.y+26,true);
}
if(false)for(let n=1;n<=50;n++){const r=createRun(n-1);try{solve(r);console.log(n,r.index!==n-1||r.phase==='won'?'PASS':'NOT CLEARED')}catch(e){console.log(n,'FAIL',e.message.slice(0,140))}}
