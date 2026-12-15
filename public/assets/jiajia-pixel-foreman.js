const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const mix=(a,b,t)=>a+(b-a)*clamp(t,0,1);
export const foremanArena={approach:7306,left:7310,right:7705,trigger:7354,center:7535,sweepMin:7388,sweepMax:7614};
const {left,right,sweepMin,sweepMax}=foremanArena;
const move=(name,windup,attack,recover,pose,events)=>({name,windup,attack,recover,pose,events});
export const foremanMoves={
 'double-sweep':move('折返横扫',.72,1.34,.76,'sweep',[[.64,'return']]),
 'paper-tide':move('双层纸潮',.62,1.18,.85,'ground',[[0,'low'],[.25,'high'],[.54,'gold']]),
 'three-pens':move('三笔锁位',.65,1.44,.76,'ground',[[0,'pen'],[.33,'pen'],[.68,'pen']]),
 'heel-stamp':move('拖拍踏击',.82,.93,.79,'stamp',[[.22,'ring']]),
 'scroll-guard':move('封卷护身',.70,1.22,.68,'ground',[[0,'high'],[.23,'low'],[.53,'gold']]),
 'turning-page':move('反身追纸',.56,1.18,.75,'ground',[[0,'high'],[.38,'reverse-gold'],[.79,'pen']]),
 'air-dive':move('俯冲剪线',.73,1.42,.86,'dive',[[.55,'angled-gold'],[.70,'pen']]),
 'air-seals':move('金印回旋',.63,1.36,.87,'air',[[0,'fan'],[.34,'angled-gold'],[.86,'reverse-gold']]),
 'air-door':move('纸门横切',.69,1.28,.85,'air',[[0,'wall'],[.52,'pen']]),
 'high-seal':move('顶空露印',.56,1.12,.88,'crest',[[0,'fan'],[.42,'angled-gold']]),
 'ink-cord':move('墨绳回转',.62,1.32,.78,'arc',[[0,'cord'],[.59,'angled-gold']]),
 'board-rain':move('落板雨',.63,1.36,.78,'air',[[0,'pen'],[.32,'pen'],[.70,'angled-gold']]),
 'scroll-vault':move('悬卷借力',.62,1.20,.9,'crest',[[0,'low'],[.32,'angled-gold']]),
 'track-change':move('分栏换轨',.77,1.46,.82,'air',[[0,'rewrite'],[.34,'fan'],[.74,'angled-gold']]),
 'cutline':move('裁纸封线',.74,1.45,.78,'crest',[[0,'wall'],[.56,'angled-gold'],[.9,'pen']]),
 'floor-seal':move('落款追击',.78,1.38,.82,'dive',[[.44,'ring'],[.77,'reverse-gold']]),
 'folded-page':move('逆折金页',.65,1.36,.77,'arc',[[0,'high'],[.36,'angled-gold'],[.85,'reverse-gold']]),
 'three-seals':move('三印护壳',.67,1.45,.70,'crest',[[0,'fan'],[.34,'pen'],[.69,'angled-gold'],[1.05,'reverse-gold']]),
 'scroll-rise':move('翻卷踏空',.72,1.39,.85,'rise',[[0,'wall'],[.55,'angled-gold'],[.93,'pen']]),
 'final-fold':move('合卷收场',.83,1.54,.84,'dive',[[0,'rewrite'],[.30,'wall'],[.62,'pen'],[.95,'angled-gold']]),
};

const additions=[
 [['点名追印','stamp','rain gold'],['交叉核对','ground','fork pen'],['三级签收','ground','ladder ring'],['全员加班','sweep','high fork gold pen']],
 [['空中罚单','crest','rain angled-gold'],['孔雀开卷','arc','iris pen'],['翼下截击','dive','ladder fan reverse-gold']],
 [['审校分栏','rise','rewrite fork rain'],['双翼裁纸','arc','iris wall angled-gold'],['终审连签','crest','ladder rewrite rain iris reverse-gold']]
];
const extras=additions.map((group,phase)=>group.map(([name,pose,list],i)=>{
 const events=list.split(' ').map((kind,j)=>[j*.56,kind]);
 const key='audit-'+phase+'-'+i;
 foremanMoves[key]=move(name,.68,.63+events.at(-1)[0],.78,pose,events);
 return key;
}));
const cycles=[
 ['double-sweep','paper-tide','three-pens','heel-stamp','turning-page','scroll-guard'],
 ['air-dive','board-rain','high-seal','ink-cord','air-seals','air-door','scroll-vault'],
 ['track-change','cutline','floor-seal','folded-page','three-seals','scroll-rise','final-fold'],
];
export const foremanPhases=['地面监工','飞天监工','展卷监工','爱心弹幕'];
export const guardLimit=12;
export const formLife=32;
export function foremanMove(b,player,bolts=[]){
 const index=b.phase-1, base=cycles[index], extra=extras[index];
 const damage=b.phaseStartHp-b.hp;
 if(damage>=formLife*.65&&!b.finisher)return extra.at(-1);
 const sequence=damage<formLife*.32?base:[...extra.slice(0,-1),...base.slice(3),...base.slice(0,3)];
 const turn=b.turn-(b.middleAt??0);
 // Score the current situation only once, before telegraphing. Stable ties preserve replays.
 if(player){
  const distance=Math.abs(player.x-b.x),corner=player.x<left+42||player.x>right-54;
  const busy=bolts.filter(q=>q.owner==='enemy'&&Math.abs(q.x-player.x)<120).length>=3;
  const recent=b.history??[];
  let best,top=-Infinity;
  for(let i=0;i<sequence.length;i++){
   const key=sequence[(turn+i)%sequence.length],spec=foremanMoves[key];
   if(key===b.move||recent.slice(-2).includes(key))continue;
   const rush=['sweep','dive'].includes(spec.pose);
   const heavy=spec.events.some(([,k])=>['iris','wall','rain','rewrite'].includes(k));
   if(corner&&rush||busy&&heavy)continue;
   let score=-i*.36-(recent.includes(key)?3:0);
   if(distance>100&&rush)score+=2;
   if(distance<45&&spec.pose==='stamp')score+=2;
   if(player.y<100&&spec.pose==='crest')score+=1.5;
   if(corner&&spec.events.some(([,k])=>k==='pen'))score+=1;
   if(score>top){best=key;top=score;}
  }
  if(best)return best;
 }
 const choice=sequence[turn%sequence.length];
 return choice===b.move?sequence[(turn+1)%sequence.length]:choice;
}
export function foremanWindup(b){
 return foremanMoves[b.move].windup-(b.enraged?.10:0);
}
export function foremanSweepPoints(b){
 const start=b.origin??b.x;
 const end=clamp(start+b.facing*150,sweepMin,sweepMax);
 return [end,clamp(end-b.facing*112,sweepMin,sweepMax)];
}
export function foremanPosition(b,h){
 const spec=foremanMoves[b.move],t=clamp(b.age/spec.attack,0,1),start=b.origin,altitude=b.originY;
 if(spec.pose==='sweep'){
  const [first,last]=foremanSweepPoints(b);
  if(t<.44)return [mix(start,first,t/.44),125];
  return [mix(first,last,(t-.53)/.37),125];
 }
 if(spec.pose==='stamp')return [start,125-Math.sin(t*Math.PI)*16];
 if(spec.pose==='ground')return [start,125];
 if(spec.pose==='dive'){
  const impact=clamp(b.target,sweepMin,sweepMax);
  return [t<.53?mix(start,impact,t/.53):mix(impact,h.x,(t-.53)/.47),
   t<.53?mix(altitude,b.phase===3?125:109,t/.53):mix(b.phase===3?125:109,h.y,(t-.53)/.47)];
 }
 if(spec.pose==='rise')return [mix(start,h.x,t),mix(altitude,h.y,t)];
 return [mix(start,h.x,t),mix(altitude,h.y,t)-Math.sin(t*Math.PI)*(spec.pose==='crest'?14:spec.pose==='arc'?23:5)];
}
export function foremanRestPoint(b,player){
 const x=clamp(player.x+(player.x<b.x?27:-55),left+48,right-77);
 const y=b.phase===1?125:b.phase===2?clamp(player.y-35,76,110):['floor-seal','final-fold'].includes(b.move)?125:clamp(player.y-35,60,107);
 return {x,y};
}
const bases=[
 [7345,137,68,17,0],[7410,117,73,21,3],[7483,93,71,23,5],
 [7551,72,65,19,7],[7618,114,59,15,3],[7511,140,84,15,0],
];
export function foremanBoards(b,time){
 if(!b?.form||!b.hp||b.phase<2)return [];
 const age=Math.max(0,time-b.phaseAt);
 return bases.map(([x,y,w,dx,dy],i)=>{
  const change=b.rewrites?.[i];
  const progress=change?clamp((time-change.at)/.85,0,1):0;
  const shift=change?mix(change.from,change.to,progress):0;
  const angle=age*(.87+i*.065)+i*.85;
  return {x:x+Math.sin(angle)*dx+(i%2?-1:1)*24*shift,
   y:y+Math.sin(angle*.8)*dy-10*shift,
   w,h:7,id:'foreman-board-'+i,oneway:true,moving:true,kind:'foreman-board',rewriting:Boolean(change&&progress<1)};
 });
}
