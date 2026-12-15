import {advanceHeartTrial,heartThreatDistance} from '../../public/assets/jiajia-pixel-heart.js';
import {uiActions} from '../../public/assets/jiajia-pixel-fifty.js';
import {scenes,sceneFor,simulate,legacyIndex} from '../../public/assets/jiajia-pixel-world.js';
const recordings=new WeakMap(),observers=new WeakMap();
export function observeInputs(run,fn){observers.set(run,fn)}
export function recordInputs(run){const log=[];recordings.set(run,log);return log}
export function advance(run,input){
 const log=recordings.get(run);if(log){const action=input.retry?8:input.event?({click:16,place:32,lec:64,answer:128,clear:256,...uiActions}[input.event.type]):(input.jump?1:0)|(input.interact?2:0)|(input.dash?65536:0)|(input.vertical<0?16384:input.vertical>0?32768:0)|(input.attack?({'forward':2048,'up':4096,'down':8192}[input.attack]||0):0),prev=log.at(-1);if(action<8&&prev&&prev[0]<1200&&prev[1]===input.direction&&prev[2]===action)prev[0]++;else log.push(input.event?[1,0,action,input.event.x||0,input.event.y||0]:[1,input.direction,action])}
 simulate(run,input);observers.get(run)?.(run);
}
// Navigation searches only legal key presses. Never modifies player or puzzle state.
export function navigate(run:any,x:number,y=160,finish=false,condition?:(r:any)=>boolean,accept?:(r:any)=>boolean){
 const index=run.index;
 let beam=[{r:structuredClone(run),path:[] as any[]}];
 const startDeaths=run.deaths;
 const goal=(r:any)=>condition?condition(r):finish?r.index!==index||r.phase==='won':r.index===index&&Math.abs(r.player.x+r.player.w/2-x)<6&&Math.abs(r.player.y+r.player.h-y)<21&&r.player.grounded;
 if(goal(run))return;
 const seen=new Map();
 for(let depth=0;depth<100;depth++){
  const choices:any[]=[];
  for(const node of beam)for(const direction of [-1,0,1])for(const jump of [false,true])for(const attack of (node.r.hell&&node.r.sceneTime>=node.r.troll.combat.next-.09&&node.r.troll.monsters.some(m=>m.alive&&!m.pogo&&Math.abs(m.x-node.r.player.x)<70&&Math.abs(m.y-node.r.player.y)<44)?[undefined,'forward']: [undefined])){

   const r=structuredClone(node.r);const actions=[];
   for(let i=0;i<12;i++){
    const input={direction,jump:jump&&i===0,attack:i===0?attack:undefined};simulate(r,input);actions.push(input);
    if(r.deaths>startDeaths||r.index!==index||r.phase==='won'||goal(r)||(accept&&!accept(r)))break;
   }
   if(r.deaths>startDeaths||(accept&&!accept(r)))continue;
   const path=[...node.path,...actions];
   if(goal(r)){for(const action of path)advance(run,action);return}
   if(r.index!==index||r.phase!=='playing')continue;
   const p=r.player,key=[Math.round(p.x/4),Math.round(p.y/4),Math.round(p.vy/30),p.grounded,Math.round(r.sceneTime*(condition?10:2)),[...r.revealed].join(':'),[...r.flags].join(':'),r.action?.mode,r.action?.on,Math.round((r.action?.charge||0)*5),r.hell?Math.round(Math.max(0,r.troll.combat.next-r.sceneTime)*10):'',r.hell?r.troll.monsters.filter(m=>m.alive&&!m.pogo&&Math.abs(m.x-p.x)<80).length:''].join(',');
   if(seen.has(key))continue;seen.set(key,true);
   const score=Math.abs(p.x+p.w/2-x)+Math.abs(p.y+p.h-y)*.65+depth*.4;
   choices.push({r,path,score});
  }
  beam=choices.sort((a,b)=>a.score-b.score).slice(0,24);if(!beam.length)break;
 }
 throw Error('No normal-input path to '+x+','+y+' in '+sceneFor(run).name+' at '+JSON.stringify(run.player));
}
function wait(r:any,seconds:number){for(let i=0;i<seconds*120;i++)advance(r,{direction:0,jump:false})}
function interact(r:any,index:number){const s=scenes[r.index].stations[index];navigate(r,s.x,s.y);advance(r,{direction:0,jump:false,interact:true})}


export function solvePuzzle(r){
 const s=scenes[r.index],key=s.puzzle;
 const press=()=>advance(r,{direction:0,jump:false,interact:true});
 switch(key){
 case 'book':navigate(r,72);while(!r.action.triggered)advance(r,{direction:1,jump:false});for(let i=0;i<40;i++)advance(r,{direction:-1,jump:false});wait(r,.4);navigate(r,97,151);navigate(r,160,115);break;
 case 'shadow':navigate(r,64);press();break;
 case 'wind':navigate(r,65);press();break;
 case 'magnet':navigate(r,130,139);press();wait(r,1.5);press();break;
 case 'erase':navigate(r,110);press();wait(r,.8);break;
 case 'echo':navigate(r,49);press();navigate(r,196);navigate(r,80);wait(r,3);break;
 case 'plane':navigate(r,80);press();wait(r,2.1);break;
 case 'mirror':press();navigate(r,190,131);press();break;
 case 'phase':wait(r,.5);press();break;
 case 'library':navigate(r,120,150);wait(r,1);break;
 case 'ticket':navigate(r,134);navigate(r,255);press();break;
 case 'laststep':navigate(r,190,141);advance(r,{direction:-1,jump:true});wait(r,.5);break;
 case 'footprints':case 'noise':navigate(r,60);press();wait(r,2);break;
 case 'lights':navigate(r,190,134);press();break;
 case 'rewrite':navigate(r,64);press();navigate(r,196,133);press();navigate(r,65);break;
 }
 navigate(r,s.exit.x+6,s.exit.y+s.exit.h,true);
}
const oldRoutes={
  3:[4,4,4,4,4,5,4,4,4,4,4,5,4,4,4,4,5,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4],
  5:[0,0,2,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,4],
  6:[4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4],
  9:[0,0,0,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4],
  10:[4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,4,5,4,4,4,4,4,2,4,4,4,4,2,5,0,4,2,4,4,4,4,5,4,4,4,4,4,4,4,4,4],
  13:[4,4,4,4,4,4,4,4,4,4,4,4,0,0,0,0,0,0,4,5,4,4,4,0,0,4,4,4,4,4,4,4,4,4,4,4,4,5,4,4,4,4,4,4,0,1,0,0,0,0,0,0,5,4,4,4,4,4,4,5,4,4,4,4,4,4,4,4],
  14:[4,4,5,4,4,4,4,4,4,5,0,0,3,0,2,2,2,2,4,5,2,4,4,4,5,0,1,4,4,4,4,4,5,4,4,4,4,4,4,4,4,4,5,4,5,4,4,4,4,5,4,4,4,4,4,5,4,4,4,4,4,5,2,2,4,4,4,4],
 };
export function solveOld(r){
 const scene=scenes[r.index],old=Number(scene.id.split('-')[1]),index=r.index;
 if(oldRoutes[old-1]){
 const actions=[[-1,false],[-1,true],[0,false],[0,true],[1,false],[1,true]];
 for(const code of oldRoutes[old-1]){const [direction,jump]=actions[code];for(let f=0;f<12&&r.index===index&&r.phase==='playing';f++)advance(r,{direction,jump:jump&&f===0})}
 return;
 }
 if(old===2){navigate(r,116,160);advance(r,{direction:0,jump:true});wait(r,.75);navigate(r,88,146);navigate(r,122,119)}
 if(old===3){navigate(r,120,145);navigate(r,170,126);navigate(r,198,126);for(let i=0;i<20&&!r.revealed.has('sakura-brick');i++)advance(r,{direction:0,jump:i===0});navigate(r,158,126);navigate(r,200,90)}
 if(old===9){for(let i=0;i<160&&!r.flags.has('entered');i++)advance(r,{direction:-1,jump:false});navigate(r,130,262);navigate(r,215,254);navigate(r,286,270);navigate(r,325,270);for(let i=0;i<800&&r.player.y+r.player.h>170;i++)wait(r,1/120)}
 navigate(r,scene.exit.x+6,scene.exit.y+scene.exit.h,true);
}

const stepToward=(r,x,extra={})=>{
 const error=x-r.player.x-r.player.w/2;
 const direction=(Math.abs(error)>.5?Math.sign(error):0)*(r.troll.reverse?-1:1);
 return {direction,...extra};
};

export function crossPogo(run){
 navigate(run,6475,160);
 advance(run,stepToward(run,6515,{jump:true}));
 let routes=[{run:structuredClone(run),path:[]}];
 for(let index=0;index<14;index++){
  const nextRoutes=[],seen=new Set(),failures=new Set();
  for(const node of routes){
   const from=node.run,initial=from.troll.combat.bounces;
   for(const delay of [0,17,29,42])for(const offset of [-8,3,12])for(const height of [24,30,17]){
    const state=structuredClone(from),path=[];
    for(let frame=0;frame<140&&state.phase==='playing';frame++){
     const target=state.troll.monsters.find(m=>m.id==='hell-helmet-'+index),p=state.player;
     const gap=target.y-p.y-p.h;
     const inRange=Math.abs(target.x+target.w/2-p.x-p.w/2)<16;
     const attack=p.vy>0&&gap<height&&inRange?'down':undefined;
     const x=frame<delay?from.player.x+from.player.w/2-18:target.x+target.w/2+offset;
     const next=stepToward(state,x,{attack});
     path.push(next);simulate(state,next);
     if(state.troll.combat.bounces>initial&&state.phase==='playing'){
      const key=[Math.round(p.x/4),Math.round(p.y/3),Math.round(state.sceneTime*15)].join();
      if(!seen.has(key)){
       seen.add(key);
       nextRoutes.push({run:state,path:[...node.path,...path]});
      }
      break;
     }
    }
    failures.add(state.lastThreat??state.message);
   }
  }
  if(!nextRoutes.length)throw Error('Pogo '+index+' '+[...failures]);
  routes=nextRoutes.sort((a,b)=>a.run.sceneTime-b.run.sceneTime).slice(0,7);
 }
 for(const command of routes[0].path)advance(run,command);
 navigate(run,7193,160);
}

export function fightBoss(actual,useParry=true){
 let run=structuredClone(actual);
 const plan=[],history=[];
 const banned=new Set();
 const commit=input=>{plan.push(input);simulate(run,input)};
 navigate(actual,7360,160);run=structuredClone(actual);
 for(let i=0;i<24&&!run.troll.combat.boss;i++)commit({direction:1});
 const startingDeaths=run.deaths;
 for(let exchange=0;exchange<110&&!run.troll.combat.heart;exchange++){
  const startingHP=run.troll.combat.boss.hp,startingPlayerHP=run.troll.combat.playerHp;
  let hit;
  for(const breadth of [15,50]){
  let beam=[{run:structuredClone(run),path:[],score:0}];
  for(let step=0;step<95&&!hit;step++){
   const seen=new Set(),next=[];
   search: for(const node of beam){
    const p=node.run.player,c=node.run.troll.combat,b=c.boss,center=p.x+p.w/2;
    const active=b.mode==='recover'||b.stun;
    const dx=b.x+b.w/2-center,dy=b.y+b.h/2-p.y-p.h/2;
    const nearGold=useParry&&c.bolts.some(q=>q.parry&&q.owner==='enemy'&&q.warning<.11&&Math.hypot(q.x-center,q.y-p.y)<69);
    const aim=dy<-17?'up':dy>22?'down':'forward';
    const mayAttack=(active&&Math.abs(dx)<54&&Math.abs(dy)<55||nearGold)&&node.run.sceneTime>=c.next-.045;
    const attacks=mayAttack?nearGold?[undefined,aim,'forward','up','down']:[undefined,aim]:[undefined];
    const dashes=(b.mode==='attack'||breadth>15)&&Math.abs(dx)<83&&node.run.sceneTime-c.dash.startedAt>=.62&&(!c.dash.airUsed||p.grounded)?[false,true]:[false];
    for(const direction of [-1,0,1])for(const jump of p.grounded?[false,true]:[false])for(const dash of dashes)for(const attack of new Set(attacks)){
     const branch=structuredClone(node.run);
     if(!useParry&&attack){
      const gold=c.bolts.some(q=>q.parry&&q.owner==='enemy'&&q.warning<.16&&Math.hypot(q.x-center,q.y-p.y)<60);
      if(gold)continue;
     }
     for(let tick=0;tick<12&&branch.phase==='playing';tick++){
      simulate(branch,{direction,jump:jump&&tick===0,dash:dash&&tick===0,attack:tick===0?attack:undefined});
     }
     const out=branch.troll.combat;
     if(branch.deaths!==startingDeaths||out.playerHp<startingPlayerHP)continue;
     const path=[...node.path,{direction,jump,dash,attack}];
     if(!useParry&&out.parries)continue;
     if(out.boss.hp<startingHP){
      // Don't commit a greedy hit if all immediate escapes already fail.
      const escape=[-1,1,0].some(direction=>{
       const trial=structuredClone(branch);
       for(let tick=0;tick<14;tick++)simulate(trial,{direction,jump:tick===0&&trial.player.grounded});
       return trial.deaths===startingDeaths&&trial.troll.combat.playerHp>=startingPlayerHP;
      });
      if(escape&&!banned.has(JSON.stringify([plan.length,path]))){hit=path;break search;}
      continue;
     }
     const q=branch.player,newBoss=out.boss;
     const x=q.x+q.w/2,y=q.y+q.h/2;
     const key=[Math.round(x/5),Math.round(y/5),Math.round(q.vy/32),Math.sign(q.facing),Math.round((out.next-branch.sceneTime)*8),Math.round(newBoss.x/9)].join(',');
     if(seen.has(key))continue;
     seen.add(key);
     const exposed=newBoss.mode==='recover'||newBoss.stun;
     const targetX=exposed?newBoss.x:newBoss.rest?.x??newBoss.x,targetY=exposed?newBoss.y:newBoss.rest?.y??newBoss.y;
     const distance=Math.hypot(x-targetX-newBoss.w/2,y-targetY-newBoss.h/2);
     const separation=Math.min(42,...out.bolts.filter(a=>a.owner==='enemy'&&a.warning<.18).map(a=>Math.hypot(x-a.x-a.vx*.10,y-a.y-a.vy*.10)));
     const goldNearby=useParry?Math.min(100,...out.bolts.filter(a=>a.owner==='enemy'&&a.parry).map(a=>Math.hypot(x-a.x,y-a.y))):100;
     const floorPenalty=newBoss.phase===2&&newBoss.mode!=='transition'?Math.max(0,y-119)*.7:0;
     const score=Math.abs(distance-(exposed?20:59))*.82-separation*.95+goldNearby*.11+floorPenalty;
     next.push({run:branch,path,score});
    }
   }
   beam=next.sort((a,b)=>a.score-b.score).slice(0,breadth);
   if(!beam.length&&!hit)break;
  }
  if(hit)break;
  }
  if(!hit&&history.length&&banned.size<12){
   const previous=history.pop();
   plan.length=previous.start;
   run=previous.run;
   banned.add(JSON.stringify([plan.length,previous.path]));
   continue;
  }
  if(!hit)throw Error('No legal boss hit at '+JSON.stringify({p:run.player,b:run.troll.combat.boss}));
  history.push({start:plan.length,run:structuredClone(run),path:hit});
  for(const input of hit)for(let tick=0;tick<12;tick++){
    commit({...input,jump:input.jump&&tick===0,dash:input.dash&&tick===0,attack:tick===0?input.attack:undefined});
  }
 }
 if(!run.troll.combat.heart)throw Error('Boss did not reach the heart arena');
 for(const input of plan)advance(actual,input);
 surviveHeart(actual);
}

export function surviveHeart(run){
 // Align the 12-tick planning grid before the first warning.
 while(run.troll.combat.heart.time<.1-1e-6)advance(run,{direction:0,vertical:0});
 const choices=[-1,0,1].flatMap(direction=>[-1,0,1].map(vertical=>({direction,vertical})));
 const hitPoints=run.troll.combat.heart.hp;
 let beam=[{heart:structuredClone(run.troll.combat.heart),path:[]}];
 for(let step=0;step<920;step++){
  const next=[],seen=new Set();
  for(const node of beam)for(const input of choices){
   const heart=structuredClone(node.heart);
   let result;
   for(let tick=0;tick<12;tick++){
    result=advanceHeartTrial(heart,input,1/120);
    if(result.cleared||heart.hp<hitPoints)break;
   }
   if(heart.hp<hitPoints)continue;
   if(result?.cleared){
    for(const command of [...node.path,input]){
     for(let tick=0;tick<12&&run.troll.combat.heart;tick++)advance(run,command);
    }
    return;
   }
   const key=Math.round(heart.x/7)+','+Math.round(heart.y/7)+','+Math.round((heart.vy||0)/25);
   if(seen.has(key))continue;
   seen.add(key);
   const distance=Math.abs(heart.x-102)*.36+Math.abs(heart.y-56)*.50;
   const separation=Math.min(heart.x,204-heart.x,heart.y,112-heart.y,heartThreatDistance(heart));
   next.push({heart,path:[...node.path,input],score:heart.gravity?Math.abs(heart.x-102)*.15-heartThreatDistance(heart)*1.5:distance-separation*1.7});
  }
  if(!next.length)throw Error('No unharmed heart route at '+beam[0]?.heart.time);
  beam=next.sort((a,b)=>a.score-b.score).slice(0,beam[0].heart.gravity?100:32);
 }
 throw Error('No heart pattern completion');
}
