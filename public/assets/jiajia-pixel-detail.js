const skyGradientCache=new Map();
import {drawSprite} from './jiajia-pixel-character.js?v=soft-footsteps-1';
export const artSize={width:960,height:540};
export function isWorldFlipped(scene,run){
 return Boolean((scene.flipped&&!run?.troll?.unflipped)||run?.troll?.screenFlip);
}
export function cameraFor(scene,run){
 const p=run?.player||{x:scene.start[0],y:scene.start[1]-17};
 const width=384,height=216;
 let x=Math.max((scene.offscreenLeft||-32)-8,Math.min((scene.right||352)-width+8,p.x-width*.4));
 if(scene.number===37){
  const leftEntrance=-112;
  x=p.x>=-90?Math.max(leftEntrance,x):Math.max((scene.offscreenLeft??-710)-8,leftEntrance+p.x+90);
 }
 if(scene.number===50&&run?.troll?.leftFinale&&!run.troll.secretExit){
  const edge=scene.leftRoomEdge;
  const reveal=run.troll.leftPassage?Math.max(0,edge-p.x-(p.w||12)):0;
  x=Math.max(edge-reveal,x);
 }else if(scene.number===50)x=Math.max(-40,x);
 let y=Math.min(-36,p.y-Math.max(15,(p.h||17)*.65));if(p.y+(p.h||17)>180)y=p.y+(p.h||17)-200;
 // Keep the entire original final room and its lower landing area in view.
 if(scene.number===10){y=-36;return {x,y,width:384,height:216}}
 if(scene.number===18&&!run?.flags.has('entered'))y=-36;
 if(scene.number===23&&p.y+(p.h||17)<=198)y=-18;
 if(scene.number===31)y=Math.min(0,p.y-65);
 if(scene.number===32)y=Math.min(-52,p.y-12);
 if(scene.number===36)y=Math.max(-18,Math.min(22,p.y-138));
 return {x,y,width,height};
}
export function landscapeCameraFor(scene,run){
 const view=cameraFor(scene,run);
 if(!run||scene.number===32||isWorldFlipped(scene,run))return view;
 const ground=Math.max(160,scene.start[1]);
 // Frame ordinary ground around three quarters down the view, with room above high platforms.
 const lowestTop=Math.min(view.y+32,ground-view.height*.76,run.player.y-14);
 return {...view,y:Math.max(view.y,lowestTop)};
}
export function detailTile(rect,b,crack=0){
 const {x,y,w,h}=b,brick=b.kind==='brick';
 if(b.kind==='book'){rect('#70533f',x,y,w,h);rect('#f8e6bb',x,y,w,1);for(let n=2;n<h-1;n+=1.5)rect('#c2aa7e',x+.5,y+n,w-1,.35);return}
 if(b.kind==='iron'){rect('#435f65',x,y,w,h);rect('#b8d0cd',x,y,w,1);for(let n=3;n<w-2;n+=7){rect('#90aaa8',x+n,y+2,2,2);rect('#283f46',x+n,y+3,1,1)}return}
 if(b.gate){rect('#38594f',x,y,w,3);for(let n=1;n<w;n+=2)rect('#bd9a5c',x+n,y+3,.65,h-3);return}
 if(b.kind==='cyan'||b.kind==='amber'){rect('#36554f',x,y,w,h);rect(b.kind==='cyan'?'#7fb3af':'#bca171',x+.5,y+1,w-1,h-1);rect(b.kind==='cyan'?'#bcdfd3':'#eed29a',x,y,w,1);for(let n=4;n<w;n+=8)rect('#3b5c56',x+n,y+3,.5,h-3);return}
 const edge=brick?'#594341':'#263f3d',fill=brick?'#ac7757':'#527768',top=brick?'#f1c685':'#b3ce97';
 rect(edge,x,y,w,h);rect(fill,x+.5,y+1,w-1,Math.max(0,h-1));rect(top,x,y,w,1.3);
 rect(brick?'#ffe4ad':'#d4e6b8',x+.5,y+.25,Math.max(0,w-1),.35);
 for(let row=0;row<h-1.5;row+=7){
  if(row+7<h)rect(edge,x,y+7+row,w,.4);
  for(let col=(Math.floor(row/7)%2)*4;col<w;col+=9){
   rect(edge,x+col,y+1.5+row,.4,Math.min(5.5,h-1.5-row));
   if(col+2<w)rect(brick?'#bb8b66':'#648b77',x+col+1,y+2.2+row,Math.min(6,w-col-1),.5);
  }
 }
 if(brick||b.launchFrom){
  const mark=brick?'#ffe3a0':'#d4e6b8';
  rect(mark,x+w/2-3,y+3,6,.7);rect(mark,x+w/2-.7,y+3.7,1.4,3);
 }
 if(crack){const mid=x+w*.55;rect('#203e39',mid,y+1,.6,3);rect('#203e39',mid-1.7,y+3,2.2,.6);rect('#203e39',mid-1.7,y+3,.6,2.5)}
}
export function drawCampus(rect,scene,view,time=0){
 const c=Math.min(4,Math.floor(((scene.number||1)-1)/10));
 const skies=[['#def1f6','#edf8fa'],['#f9e6d9','#fff0de'],['#1c304a','#273d58'],['#e2f2f7','#f0f9fa'],['#eae4f4','#f5eef8']][c];
 rect(skies[0],view.x,view.y,view.width,view.height);if(!skyGradientCache.has(c)){const a=parseInt(skies[0].slice(1),16),b=parseInt(skies[1].slice(1),16);skyGradientCache.set(c,Array.from({length:18},(_,i)=>'#'+[16,8,0].map(k=>Math.round(((a>>k)&255)*(1-i/17)+((b>>k)&255)*i/17).toString(16).padStart(2,'0')).join('')))}for(const [i,color]of skyGradientCache.get(c).entries())rect(color,view.x,-36+i*12,view.width,12);
 const base=Math.floor((view.x*.25-time*.8)/118);
 for(let k=-1;k<5;k++){const id=base+k,x=id*118+time*.8+view.x*.75,y=2+((id%3+3)%3)*17;const ink=c===2?'#536b87':'#fffdf6';rect(ink,x,y+5,38,7);rect(ink,x+7,y,22,16);rect(ink,x+29,y+7,8,5)}
 const sun=view.x+view.width-45;rect(c===2?'#e6e8c9':'#f3d69a',sun,-12,12,12);if(c===2){rect(skies[0],sun+5,-13,8,9);for(let k=0;k<9;k++)rect('#b4c3d2',view.x+25+k*43,15+(k*19)%51,.6,.6)}
 for(let x=Math.floor(view.x/4)*4;x<view.x+view.width;x+=4){const y=155+Math.sin(x/90)*7;rect(c===2?'#294a57':'#c7dfcf',x,y,4,30);const z=163+Math.sin(x/53)*5;rect(c===2?'#355765':'#aecaaf',x,z,4,25)}
 // Decorations are tied to wide ground surfaces, never suspended over a gap.
 for(const [i,p] of scene.platforms.filter(p=>p.h>=30&&p.w>=70&&p.y===160).entries()){
  const x=p.x+22;const wood=c===2?'#617577':'#a9b9a7',leaf=c===2?'#3c6663':'#b4cba7';
  if((i+scene.number)%3===0){rect(wood,x,142,1.3,17);rect(leaf,x-6,132,13,12);rect(leaf,x-4,128,9,7)}
  else if((i+scene.number)%3===1){rect(wood,x,148,18,1.5);rect(wood,x+2,150,1,9);rect(wood,x+15,150,1,9);rect(wood,x,144,18,1)}
  else{rect(wood,x,136,1,23);rect(c===2?'#b9bd94':'#ddd0a7',x-2,133,5,3);rect(leaf,x+23,155,8,3);rect(wood,x+24,158,6,2)}
 }
 if(scene.number===37&&view.x<-100){
  rect('#233e43',-710,-70,598,330);rect('#385258',-710,-20,598,3);
  for(let y=0;y<250;y+=20)rect('#2b484c',-710,y,598,.4);
  for(let x=-700;x<-120;x+=50){rect('#2c484c',x,10,7,230);rect('#435958',x+1,10,1,230);rect('#9b8159',x+2,65,4,2);rect('#efd79a',x+2,68,4,5);}
  rect('#66766a',-116,90,4,70);rect('#a1ad8d',-120,88,8,3);
 }
 if(scene.number===18){rect('#a4b4ad',view.x,184,view.width,Math.max(0,view.y+view.height-184));for(let y=192;y<view.y+view.height;y+=18)rect('#96a8a0',view.x,y,view.width,.4);for(let x=Math.floor(view.x/72)*72;x<view.x+view.width;x+=72){rect('#c2cdc2',x+12,204,1,38);rect('#8b9e96',x+13,204,12,1);rect('#dce0ba',x+13,240,5,2)}}
}
export function drawCharacter(rect,p,pose,time,ctx){if(ctx)drawSprite(ctx,p,pose,time)}
export function drawProp(rect,o,time=0){
 const {x,y,w=16,h=16,type}=o,c='#284c46',gold='#d5aa63',cream='#f2dfb3';
 if(type==='weight'){
  rect('#738679',x+w/2,48,.5,Math.max(0,y-48));rect(c,x+3,y-3,w-6,4);rect('#9b755b',x,y,w,h);rect(gold,x+.5,y+.5,w-1,2);rect(cream,x+3,y+5,w-6,.7);rect(cream,x+w/2-.5,y+5,1,h-8);return;
 }
 if(type==='book'){
  const q=o.charge||0;
  for(const [bx,by,bw] of [[81,155+q*11,37],[137,155-q*40,50]]){rect('#70533f',bx,by,bw,8);rect(cream,bx,by,bw,1);for(let n=2;n<7;n+=1.5)rect('#c3aa7a',bx+.5,by+n,bw-1,.4)}
  rect('#806443',119,156,16,1);rect('#557161',123,157,6,8);
  return;
 }
 if(type==='lamp'){
  rect(c,x+w/2-.75,y+5,1.5,h-6);rect(c,x+4,y+h-1,w-8,1);
  rect('#d3ac6e',x+3,y,w-6,5);rect('#f4e2ab',x+5,y+1,w-10,3);
  rect('#815f45',x+2,y+5,w-4,.7);rect(o.on?'#ffd788':'#aa9d72',x+7,y+5,w-14,2);
  return;
 }
 if(type==='beam'){if(o.on)for(const end of o.targets)for(let k=0;k<1;k+=.025)rect('#e3c58160',x+(end[0]-x)*k,y+(end[1]-y)*k,1.1,.35);return}
 if(type==='outline'){if(!o.on)for(let i=0;i<w;i+=3)rect('#719289',x+i,y,1.5,.5);return}
 if(type==='bus'){
  rect('#284c46',x,y,w,h);rect('#d9d3a0',x+.5,y+.5,w-1,h-1);
  for(let n=3;n<w-3;n+=8)rect('#86b4ae',x+n,y+2,5,4);
  rect('#384d49',x+4,y+h-1,4,2);rect('#384d49',x+w-8,y+h-1,4,2);return;
 }
 if(type==='float'){
  rect('#896b4f',x,y,w,3);rect(cream,x,y,w,1);
  for(let n=6;n<w-10;n+=w-19){rect('#4f7778',x+n,y+3,9,12);rect('#87b7b4',x+n+.5,y+4,8,1);rect('#2e5659',x+n,y+11,9,.6)}return;
 }
 if(type==='crate'){
  rect('#614e3c',x,y,w,h);rect('#bc9869',x+.5,y+.5,w-1,h-1);rect(cream,x+1,y+1,w-2,1);rect('#785d43',x+w/2-.4,y+2,.8,h-3);
  for(let i=3;i<w-2;i+=5)rect('#a27d55',x+i,y+3,.5,h-5);rect('#f3e5c2',x+5,y+4,9,4);rect('#688f7a',x+6,y+5,6,.4);return;
 }
 if(type==='wind'){if(o.on)for(let n=0;n<9;n++){const a=x+((time*29+n*19)%w),b=y+((n*13)%h);rect('#93ad76',a,b,1.2,.4);rect('#cfb67d',a+.5,b+.3,.7,.4)}return}
 if(type==='window'){rect(c,x,y,w,h);rect('#98c8c3',x+1,y+1,w-2,h-2);rect(cream,x+1,y+1,o.on?w/3:w*.8,h-2);rect(gold,x,y,w,1);return}
 if(type==='magnet'){rect('#b87574',x,y,2,h);rect('#b87574',x+w-2,y,2,h);rect('#b87574',x,y+h-2,w,2);rect(cream,x,y,2,2);rect(cream,x+w-2,y,2,2);return}
 if(type==='key'){rect(gold,x,y,4,4);rect(c,x+1,y+1,2,2);rect(gold,x+4,y+1,w-4,1);rect(gold,x+w-2,y+2,1,2);return}
 if(type==='robot'){rect(c,x,y,w,h);rect('#b5c9a4',x+1,y+1,w-2,h-3);rect(c,x+3,y+4,2,2);rect(c,x+w-5,y+4,2,2);rect(c,x+1,y+h,3,2);rect(c,x+w-4,y+h,3,2);return}
 if(type==='ghost'){rect('#88bfa9',x,y,w,5);rect('#8fbaa8',x+2,y+5,w-4,h-5);rect('#e2e9c9',x+3,y+1,2,2);rect('#e2e9c9',x+w-5,y+1,2,2);return}
 if(type==='rain'){for(let i=0;i<9;i++){const yy=y+((i*11+time*40)%h);rect('#659fa8',x+3+(i*13)%Math.max(1,w-6),yy,.35,2)}return}
 if(type==='left-mark'){rect(o.on?'#e9c17c':'#e9e0bd',x+6,y+2,w-7,1);rect('#e9e0bd',x+3,y+1,5,3);rect('#e9e0bd',x+1,y+2,3,1);return}
 if(type==='plate'){rect(c,x,y,w,h);rect(o.on?'#e4b16c':'#8abb9d',x+1,y+.25,w-2,.6);return}
 if(type==='bracket'){if(!o.on){rect('#f8edcd',x,y,1.2,h);rect('#f8edcd',x+w-1.2,y,1.2,h);rect('#f8edcd',x,y,w,1.2);rect('#bcaa85',x+1.2,y+1.2,w-2.4,.3)}else{rect('#f8edcd',x,y+h-1,3,1);rect('#f8edcd',x+w-3,y+h-1,2,1)}return}
 if(type==='chalk'){if(!o.on)for(let n=0;n<w;n+=2)rect('#faf0cc',x+n,y,1.5,.5);return}
 if(type==='iron'){detailTile(rect,{...o,kind:'iron'});return}
 if(type==='ceiling'){detailTile(rect,{...o,kind:'brick'});return}
 if(type==='map'){rect('#7b6249',x,y,w,h);rect(cream,x+1,y+1,w-2,h-2);rect('#6b9a7e',x+3,y+h-5,5,1);rect('#6b9a7e',x+10,y+h-9,7,1);if(o.on)rect('#c28b6c',x+w-6,y+3,3,3);return}
 if(type==='mirror'){rect(gold,x,y,w,h);rect('#81aaa9',x+1,y+1,w-2,h-2);rect('#d0e4d7',x+3,y+3,1,h-7);return}
 if(type==='plane'){for(let row=0;row<5;row++){const inset=Math.abs(2-row)*2;rect(cream,x+inset,y+row*.7,Math.max(1,w-inset),.7)}rect('#bba37b',x+3,y+1.8,w-4,.35);rect(cream,x+3,y+3.4,1.4,1.8);return}
 if(type==='clock'){rect(c,x+2,y,w-4,h);rect(c,x,y+2,w,h-4);rect(cream,x+1,y+3,w-2,h-6);rect(cream,x+3,y+1,w-6,h-2);rect(c,x+w/2,y+3,.6,h/2-2);rect(c,x+w/2,y+h/2,w/3-1,.6);rect(gold,x+1,y-1,3,2);rect(gold,x+w-4,y-1,3,2);rect(c,x+1,y+h-1,2,2);rect(c,x+w-3,y+h-1,2,2);return}
 rect(c,x,y,w,h);rect(cream,x+1,y+1,w-2,h-2);rect(gold,x+3,y+3,w-6,1);rect(gold,x+3,y+6,w-6,.5);
}

export function signScreenBox(d,v,width,height){return {left:(d.x+d.w/2-v.x)/v.width*width,top:(d.y+d.h/2-v.y)/v.height*height,width:Math.max(72,d.w/v.width*width),height:Math.max(44,d.h/v.height*height),visible:d.x+d.w>=v.x&&d.x<=v.x+v.width&&d.y+d.h>=v.y&&d.y<=v.y+v.height};}

export function dragSignTo(box,start,point){return {...box,x:box.x+point.x-start.x,y:box.y+point.y-start.y};}
export function drawSkyCloud(rect,b,scene,spiked=false){
 const ink=Math.floor(((scene.number||1)-1)/10)===2?'#536b87':'#fffdf6';
 const one=(x,y,w=38)=>{const sx=w/38;rect(ink,x,y+5,w,7);rect(ink,x+7*sx,y,22*sx,16);rect(ink,x+29*sx,y+7,8*sx,5);};
 if(b.w>80){for(let x=0;x<b.w-20;x+=27)one(b.x+x,b.y+(Math.floor(x/27)%2)*2,Math.min(38,b.w-x));}else one(b.x,b.y,b.w);
 if(spiked)for(let x=b.x+3;x<b.x+b.w-2;x+=6){rect('#b9506c',x,b.y-3,3,5);rect('#ffd3b6',x+1,b.y-5,1,4);rect('#b9506c',x,b.y+13,3,6);}
}
export function drawCheckpointFlag(rect,x,y,active=false){rect(active?'#eee3a2':'#80bda9',x,y-17,3,17);rect('#bedfc1',x+3,y-17,7,5);}
