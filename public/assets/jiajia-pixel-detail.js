import {drawSprite} from './jiajia-pixel-character.js';
export const artSize={width:960,height:540};
export function cameraFor(scene,run){
 const p=run?.player||{x:scene.start[0],y:scene.start[1]-17};
 const width=384,height=216;
 let x=Math.max(scene.offscreenLeft||-32,Math.min((scene.right||352)-width,p.x-width*.4));
 let y=Math.min(-36,p.y-15);if(p.y+(p.h||17)>180)y=p.y+(p.h||17)-200;
 // Keep the entire original final room and its lower landing area in view.
 if(scene.number===10){y=-36;return {x,y,width:384,height:216}}
 if(scene.number===18&&!run?.flags.has('entered'))y=-36;
 return {x,y,width,height};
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
 if(brick){rect('#ffe3a0',x+w/2-3,y+3,6,.7);rect('#ffe3a0',x+w/2-.7,y+3.7,1.4,3)}
 if(crack){const mid=x+w*.55;rect('#203e39',mid,y+1,.6,3);rect('#203e39',mid-1.7,y+3,2.2,.6);rect('#203e39',mid-1.7,y+3,.6,2.5)}
}
export function drawCampus(rect,scene,view,time=0){
 const c=Math.min(4,Math.floor(((scene.number||1)-1)/10)),sky=['#dff3fa','#ffeadc','#182d4c','#e6f7ff','#f2eafa'][c];
 rect(sky,view.x,view.y,view.width,view.height);
 for(let k=0;k<5;k++){const x=((k*109+time*2)%650)-90,y=2+k%3*19;rect(c===2?'#526a8b':'#ffffff',x,y+5,40,8);rect(c===2?'#526a8b':'#ffffff',x+8,y,21,18);}
 rect(c===2?'#d8e5c4':'#ffd988',view.x+view.width-45,-12,12,12);
 for(let x=Math.floor(view.x/4)*4;x<view.x+view.width;x+=4){const y=155+Math.sin(x/90)*7;rect(c===2?'#294a57':'#c7dfcf',x,y,4,30);const z=163+Math.sin(x/53)*5;rect(c===2?'#355765':'#aecaaf',x,z,4,25)}
 const x=40-Math.floor(view.x*.08);rect('#9caa9b',x,135,1,18);rect('#f5d99b',x-3,132,7,4);rect('#c4b698',x+34,149,20,2);rect('#ad9b82',x+36,151,1,5);rect('#ad9b82',x+50,151,1,5);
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
