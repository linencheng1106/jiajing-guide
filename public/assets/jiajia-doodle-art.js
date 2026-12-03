import {rules,tools,platformX,platformAlive,wrap} from './jiajia-doodle-world.js';
const ink='#36554b',gold='#dfae55',pink='#e4a3aa';
function line(c,points,color=ink,width=1.8){c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
function ellipse(c,x,y,rx,ry,fill,stroke=ink){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function box(c,x,y,w,h,fill,r=5){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();c.lineWidth=1.6;c.strokeStyle=ink;c.stroke()}
export function drawTool(c,type,x,y,size=22){
 c.save();c.translate(x,y);c.scale(size/22,size/22);
 if(type==='rocket'){
  box(c,-7,-10,14,23,'#e9d8ad');line(c,[[-7,-5],[0,-16],[7,-5]],gold,3);line(c,[[-7,4],[-13,10],[-7,10]]);line(c,[[7,4],[13,10],[7,10]]);line(c,[[-4,15],[0,24],[4,15]],'#d9876e',3);
 }else if(type==='rotor'){
  ellipse(c,0,0,6,6,'#cde0c5');line(c,[[0,0],[0,-13]]);ellipse(c,-8,-14,9,3,'#e8c479');ellipse(c,8,-14,9,3,'#e8c479');
 }else if(type==='umbrella'){
  c.beginPath();c.arc(0,-1,15,Math.PI,0);c.closePath();c.fillStyle='#f2c3cb';c.fill();c.strokeStyle=ink;c.stroke();line(c,[[0,-15],[0,15],[5,17],[8,13]]);line(c,[[-13,-1],[0,-4],[13,-1]],'#bf7b8c');
 }else if(type==='shield'){
  ellipse(c,0,0,12,15,'#e9cf7c');line(c,[[-6,-7],[0,0],[7,-7]]);line(c,[[0,0],[0,17]],'#998149');
 }else if(type==='rescue'){
  c.rotate(-.3);box(c,-13,-8,26,17,'#edb4bb');box(c,-12,-7,11,15,'#f9f1da');line(c,[[-17,-7],[-24,-13],[-24,-2],[-17,3]],'#9cb9b4');line(c,[[17,-7],[24,-13],[24,-2],[17,3]],'#9cb9b4');
 }else if(type==='brush'||type==='redpen'){
  c.rotate(.45);box(c,-4,-12,8,23,type==='redpen'?'#c96971':'#8cb6b2',2);line(c,[[-4,11],[0,20],[4,11]],type==='redpen'?'#bb525d':ink,3);line(c,[[-5,-13],[5,-13]],gold,3);
 }else if(type==='shoes'){
  box(c,-13,-5,12,12,'#b9d4c0',3);box(c,2,-9,12,12,'#b9d4c0',3);line(c,[[-13,9],[-4,9],[-10,13],[-2,13]],gold,2);line(c,[[2,6],[12,6],[5,10],[14,10]],gold,2);
 }else if(type==='bookmark'){
  box(c,-10,-14,20,28,'#ece2b5',2);line(c,[[-5,-6],[0,-10],[5,-6],[5,2],[-5,2],[-5,-6]]);line(c,[[-6,8],[6,8]],'#a09162');
 }else if(type==='plane'){
  line(c,[[-18,-7],[19,-14],[0,16],[-3,1],[-18,-7]],ink,2);line(c,[[-3,1],[19,-14]],ink,1);c.fillStyle='#dde7d6';c.beginPath();c.moveTo(-16,-7);c.lineTo(19,-14);c.lineTo(-3,1);c.closePath();c.fill();line(c,[[-3,1],[19,-14]]);
 }
 c.restore();
}
function cloud(c,x,y,w){
 c.beginPath();c.moveTo(x-w/2,y+7);c.bezierCurveTo(x-w*.7,y-5,x-w*.25,y-18,x-w*.15,y-7);c.bezierCurveTo(x,y-24,x+w*.3,y-20,x+w*.3,y-7);c.bezierCurveTo(x+w*.6,y-11,x+w*.65,y+7,x+w/2,y+7);c.closePath();c.fillStyle='#dcecee';c.fill();c.strokeStyle=ink;c.lineWidth=1.7;c.stroke();
}
function platform(c,p,t,reduced){
 const x=platformX(p,t),y=p.y,w=p.w;
 const warning=p.kind==='fade'&&p.touched!==null;
 c.save();if(warning)c.globalAlpha=Math.max(.2,1-(t-p.touched)/1.2);
 if(p.kind==='cloud')cloud(c,x,y,w);
 else{
  box(c,x-w/2,y,w,12,p.kind==='spring'?'#f2dca5':p.kind==='fade'?'#ece8df':p.kind==='moving'?'#d7e7d0':'#f1e7c9',3);
  line(c,[[x-w/2+3,y+2],[x+w/2-3,y+2]],p.kind==='fragile'?'#a66f6b':ink,2);
  if(p.kind==='moving'){
   for(let i=8;i<w-5;i+=9)line(c,[[x-w/2+i,y+5],[x-w/2+i,y+9]],ink,1);
   line(c,[[x-13,y-6],[x+13,y-6],[x+9,y-9]]);line(c,[[x-13,y-6],[x-9,y-3]]);
  }else if(p.kind==='fragile')line(c,[[x-10,y],[x-3,y+4],[x-8,y+8],[x+5,y+12],[x+12,y+5]],'#ab6e77',2);
  else if(p.kind==='spring')line(c,[[x-10,y-1],[x+7,y-5],[x-7,y-10],[x+7,y-14],[x-7,y-18],[x+10,y-21]],'#a68046',2.5);
  else if(p.kind==='fade')for(let i=-1;i<=1;i++)ellipse(c,x+i*10,y+6,2,2,'#82978c',null);
  else line(c,[[x+w/2-8,y+4],[x+w/2-8,y+10]],'#a99877',1);
 }
 if(p.revised){c.strokeStyle='#bd6e76';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y+5,w*.55,12,-.03,0,Math.PI*2);c.stroke()}
 c.restore();
}
function character(c,run,reduced){
 const p=run.player;
 c.save();c.translate(p.x,p.y+p.h);
 const squash=run.poseUntil>run.time;
 const lean=reduced?0:p.vx/2200;
 c.rotate(lean);c.scale(squash?1.08:1,squash?.9:1);
 if(p.vx<0)c.scale(-1,1);
 const flying=!!run.flight;
 // Original ink-and-watercolour chibi: bun, cloud hairpin, robe and scroll.
 ellipse(c,-2,-48,19,18,'#49465f');ellipse(c,-8,-65,10,8,'#514b67');
 ellipse(c,0,-43,15,15,'#f9d9bd');
 c.beginPath();c.moveTo(-17,-46);c.bezierCurveTo(-22,-70,18,-68,18,-44);c.lineTo(10,-48);c.lineTo(6,-40);c.lineTo(1,-48);c.lineTo(-5,-42);c.lineTo(-8,-49);c.closePath();c.fillStyle='#49465f';c.fill();c.strokeStyle=ink;c.stroke();
 ellipse(c,-14,-49,4,7,'#49465f');
 line(c,[[-22,-59],[-5,-60]],gold,3);ellipse(c,-23,-59,4,3,'#f3d38e');
 const sway=reduced?0:Math.sin(run.time*7)*2;
 line(c,[[-21,-55],[-23+sway,-43]],'#c08089',2.5);line(c,[[-24+sway,-44],[-20+sway,-44]],'#c08089',3);
 const hurt=run.phase==='dead';
 if(hurt){line(c,[[-7,-45],[-3,-42],[-7,-39]],'#68524a');line(c,[[7,-45],[3,-42],[7,-39]],'#68524a')}
 else if(run.celebrateUntil>run.time){line(c,[[-8,-42],[-6,-44],[-3,-42]],'#68524a');line(c,[[3,-42],[6,-44],[8,-42]],'#68524a')}
 else{ellipse(c,-6,-43,2.3,3.5,'#5a423c');ellipse(c,6,-43,2.3,3.5,'#5a423c');ellipse(c,-6,-44,1,1,'#fff',null);ellipse(c,6,-44,1,1,'#fff',null)}
 ellipse(c,-10,-38,3,1.5,'#e7a39e',null);ellipse(c,10,-38,3,1.5,'#e7a39e',null);
 line(c,[[-2,-36],[0,-34],[3,-36]],'#a16c66',1);
 c.beginPath();c.moveTo(-8,-28);c.lineTo(8,-28);c.lineTo(17,-8);c.quadraticCurveTo(0,-2,-17,-8);c.closePath();c.fillStyle='#8aa894';c.fill();c.strokeStyle=ink;c.stroke();
 c.beginPath();c.moveTo(-10,-29);c.lineTo(-20,-15);c.lineTo(-13,-8);c.lineTo(-5,-20);c.lineTo(0,-13);c.lineTo(7,-29);c.lineTo(18,-17);c.lineTo(12,-10);c.lineTo(5,-20);c.closePath();c.fillStyle='#f6ebd6';c.fill();c.stroke();
 line(c,[[-6,-28],[0,-21],[6,-28]],ink,2);ellipse(c,0,-19,3,3,'#e5c883');
 line(c,[[-3,-14],[-3,-5]],pink,3);ellipse(c,-7,-3,5,3,'#466d59');ellipse(c,8,-3,5,3,'#466d59');
 c.save();c.translate(14,flying||p.vy<0||run.celebrateUntil>run.time?-24:-16);c.rotate(.22);box(c,-4,-7,9,18,'#ecd49f',2);line(c,[[-6,-7],[7,-7]],'#9d7651',3);line(c,[[-6,11],[7,11]],'#9d7651',3);c.restore();
 if(run.shield){c.setLineDash([4,4]);c.strokeStyle='#c29e44';c.beginPath();c.ellipse(0,-35,28,40,0,0,Math.PI*2);c.stroke();c.setLineDash([])}
 if(run.invincible>0){c.strokeStyle='#73a5a5';c.lineWidth=2;c.beginPath();c.ellipse(0,-35,29,41,0,0,Math.PI*2);c.stroke()}
 if(run.umbrella&&!flying&&p.vy>0)drawTool(c,'umbrella',0,-87,27);
 if(run.flight){
  drawTool(c,run.flight.type,-23,-22,run.flight.type==='plane'?34:25);
  if(!reduced)for(let i=0;i<3;i++){c.fillStyle=i%2?'#efb892':'#e4c771';c.fillText('✧',-20+(i-1)*9,10+((run.time*100+i*9)%23))}
 }
 c.restore();
}
export function createPaper(){
 const paper=document.createElement('canvas');paper.width=360;paper.height=600;
 const c=paper.getContext('2d');c.fillStyle='#fffbee';c.fillRect(0,0,360,600);
 c.strokeStyle='#e4e9df';c.lineWidth=.65;
 for(let y=18;y<600;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(360,y);c.stroke()}
 line(c,[[33,0],[33,600]],'#eedbd4',1);
 // Quiet campus roof sketch in the margin.
 c.globalAlpha=.2;line(c,[[8,171],[27,159],[48,171],[42,173],[42,195],[14,195],[14,173],[8,171]]);line(c,[[17,178],[17,189],[22,189],[22,178],[17,178]]);line(c,[[29,178],[29,189],[34,189],[34,178],[29,178]]);c.globalAlpha=1;
 c.font='12px serif';c.fillStyle='#9da99b';c.fillText('珞珈 · 云上笔记',238,30);
 return paper;
}
export function draw(c,run,paper,reduced){
 c.drawImage(paper,0,0);
 const tier=Math.floor(run.highest/400);
 c.fillStyle=['#c6d9c3','#ead0d4','#c7dce4'][tier%3];c.globalAlpha=.16;c.beginPath();c.ellipse(307,130,74,65,-.4,0,Math.PI*2);c.fill();c.globalAlpha=1;
 c.save();c.translate(0,-run.camera);
 if(run.bookmark>0){
  c.strokeStyle='#adbe96';c.setLineDash([3,7]);c.beginPath();c.moveTo(run.player.x,run.player.y+run.player.h);
  const targets=run.platforms.filter(b=>b.main&&b.y<run.player.y+36&&b.y>run.camera-70).sort((a,b)=>b.y-a.y).slice(0,6);
  for(const b of targets)c.lineTo(b.x,b.y);c.stroke();c.setLineDash([]);
 }
 for(const b of run.platforms)if(b.y>run.camera-40&&b.y<run.camera+630&&platformAlive(b,run.time)){
  for(const shift of [-360,0,360]){c.save();c.translate(shift,0);platform(c,b,run.time,reduced);c.restore()}
 }
 for(const item of run.items){
  if(item.taken||item.y<run.camera-40||item.y>run.camera+620)continue;
  const p=run.platforms.find(b=>b.id===item.platform),x=p?platformX(p,run.time):item.x;
  ellipse(c,x,item.y,19,19,'#fffdf4','#c9d5c5');drawTool(c,item.type,x,item.y,17);
 }
 for(const e of run.enemies){
  const x=wrap(e.x+Math.sin(run.time*1.1+e.phase)*28);
  ellipse(c,x,e.y,e.r,e.r,'#e3ac9f','#985d5d');line(c,[[x-5,e.y-4],[x+5,e.y+4]],'#985d5d',2);line(c,[[x+5,e.y-4],[x-5,e.y+4]],'#985d5d',2);
 }
 for(const shift of [-360,0,360]){c.save();c.translate(shift,0);character(c,run,reduced);c.restore()}
 if(!reduced&&run.combo>0&&run.poseUntil>run.time){c.font='17px serif';c.fillStyle=gold;c.fillText('✧',run.player.x-29,run.player.y+8);c.fillText('✦',run.player.x+23,run.player.y-3)}
 c.restore();
 c.font='12px sans-serif';c.fillStyle='#647b70';c.fillText('‹ 穿边',3,305);c.fillText('穿边 ›',315,305);
}
